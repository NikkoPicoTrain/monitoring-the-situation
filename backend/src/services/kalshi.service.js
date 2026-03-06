/**
 * Kalshi Service
 * Fetches prediction markets from Kalshi public API (free, no auth)
 * Uses in-memory fallback cache when Redis is unavailable
 */

import { cacheService } from './cache.service.js';
import { SENATE_STATES, GOVERNOR_STATES } from '../utils/electionConstants.js';

const CACHE_KEY_PREFIX = 'kalshi:markets';
const CACHE_TTL = 900; // 15 minutes – avoids 429 rate-limit errors
const KALSHI_API_BASE = 'https://api.elections.kalshi.com/trade-api/v2';
const MIN_VOLUME = 1000; // $1k minimum
const BATCH_DELAY_MS = 1500; // delay between API batches to respect rate limits

// State name → 2-letter code mapping for Kalshi series tickers
const STATE_CODES = {
  'Alabama': 'AL', 'Alaska': 'AK', 'Arizona': 'AZ', 'Arkansas': 'AR',
  'California': 'CA', 'Colorado': 'CO', 'Connecticut': 'CT', 'Delaware': 'DE',
  'Florida': 'FL', 'Georgia': 'GA', 'Hawaii': 'HI', 'Idaho': 'ID',
  'Illinois': 'IL', 'Indiana': 'IN', 'Iowa': 'IA', 'Kansas': 'KS',
  'Kentucky': 'KY', 'Louisiana': 'LA', 'Maine': 'ME', 'Maryland': 'MD',
  'Massachusetts': 'MA', 'Michigan': 'MI', 'Minnesota': 'MN', 'Mississippi': 'MS',
  'Missouri': 'MO', 'Montana': 'MT', 'Nebraska': 'NE', 'Nevada': 'NV',
  'New Hampshire': 'NH', 'New Jersey': 'NJ', 'New Mexico': 'NM', 'New York': 'NY',
  'North Carolina': 'NC', 'North Dakota': 'ND', 'Ohio': 'OH', 'Oklahoma': 'OK',
  'Oregon': 'OR', 'Pennsylvania': 'PA', 'Rhode Island': 'RI', 'South Carolina': 'SC',
  'South Dakota': 'SD', 'Tennessee': 'TN', 'Texas': 'TX', 'Utah': 'UT',
  'Vermont': 'VT', 'Virginia': 'VA', 'Washington': 'WA', 'West Virginia': 'WV',
  'Wisconsin': 'WI', 'Wyoming': 'WY',
};

function normalizeText(value) {
  if (!value) return '';
  return value.toString().normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .toLowerCase().replace(/\s+/g, ' ').trim();
}

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Detect bracket/margin-of-victory style outcomes that produce cluttered
 * cards instead of clean head-to-head displays.
 */
function isBracketMarket(outcomes) {
  if (!outcomes || outcomes.length === 0) return false;
  const bracketPatterns = [
    /[≥≤><]\s*\d/,
    /\d+\.?\d*\s*%?\s*[-–—]\s*\d+\.?\d*\s*%/,
    /\d+\.?\d*\s*[-–—]\s*\d+\.?\d*\s*%/,
    /\bor more\b/i,
    /\bor fewer\b/i,
    /\bor less\b/i,
    /\bmargin\b/i,
  ];
  const bracketCount = outcomes.filter(o => {
    const name = (o.name || o || '').toString();
    return bracketPatterns.some(p => p.test(name));
  }).length;
  return bracketCount >= Math.max(1, Math.ceil(outcomes.length / 3));
}

class KalshiService {
  constructor() {
    this.baseUrl = KALSHI_API_BASE;
    this._memCache = null;
    this._memCacheTime = 0;
    this._pendingFetch = null; // deduplicates concurrent getAllMarkets calls
  }

  async fetchEvents(limit = 200, { cursor = null, seriesTicker = null } = {}) {
    let url = `${this.baseUrl}/events?limit=${limit}&status=open&with_nested_markets=true`;
    if (cursor) url += `&cursor=${encodeURIComponent(cursor)}`;
    if (seriesTicker) url += `&series_ticker=${encodeURIComponent(seriesTicker)}`;

    const maxRetries = 3;
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);

      try {
        const response = await fetch(url, {
          headers: { 'Accept': 'application/json', 'User-Agent': 'MonitoringTheSituation/1.0' },
          signal: controller.signal,
        });
        clearTimeout(timeout);

        if (response.status === 429) {
          const backoff = Math.pow(2, attempt + 1) * 1000; // 2s, 4s, 8s, 16s
          console.warn(`[Kalshi] Rate limited (429), retrying in ${backoff / 1000}s (attempt ${attempt + 1}/${maxRetries})`);
          if (attempt < maxRetries) {
            await new Promise(r => setTimeout(r, backoff));
            continue;
          }
          throw new Error(`Kalshi API 429 after ${maxRetries} retries`);
        }

        if (!response.ok) throw new Error(`Kalshi API ${response.status}`);

        const data = await response.json();
        return { events: data.events || [], cursor: data.cursor || '' };
      } catch (error) {
        clearTimeout(timeout);
        if (error.message?.includes('429') && attempt < maxRetries) continue;
        console.error('[Kalshi] Fetch failed:', error.message);
        throw error;
      }
    }
  }

  /**
   * Paginate through ALL Kalshi events (follows cursor until exhausted).
   * Caps at 5 pages (1000 events) to avoid runaway requests.
   */
  async fetchAllEvents() {
    const allEvents = [];
    let cursor = null;
    const maxPages = 3;

    for (let page = 0; page < maxPages; page++) {
      if (page > 0) await new Promise(r => setTimeout(r, BATCH_DELAY_MS));
      const result = await this.fetchEvents(200, { cursor });
      allEvents.push(...result.events);
      if (!result.cursor) break;
      cursor = result.cursor;
    }

    console.log(`[Kalshi] Paginated fetch: ${allEvents.length} events across ${Math.min(maxPages, Math.ceil(allEvents.length / 200))} pages`);
    return allEvents;
  }

  /**
   * Generate all known Kalshi election series tickers for 2026.
   * Confirmed via live API testing: CONTROLS, CONTROLH, KXHOUSERACE,
   * SENATE{ST} (per-state), GOVPARTY{ST} (per-state), KXRHOUSESEATS.
   */
  _getElectionSeriesTickers() {
    // Start with high-level tickers that aggregate election markets.
    // Per-state tickers (SENATE{ST}, GOVPARTY{ST}) are omitted for now —
    // most 2026 state-level markets aren't listed yet, and the ~70 extra
    // API calls burn rate-limit budget for empty responses.
    return [
      'CONTROLS',       // Senate control
      'CONTROLH',       // House control
      'KXHOUSERACE',    // Individual House races
      'KXRHOUSESEATS',  // Republican House seat count
    ];
  }

  /**
   * Fetch events from known election series tickers.
   * Runs in batches to avoid overwhelming the API.
   */
  async fetchElectionSeries() {
    const allTickers = this._getElectionSeriesTickers();

    // Batch into groups of 4 with delays to avoid 429 rate-limit errors
    const batchSize = 4;
    const events = [];
    const seen = new Set();

    for (let i = 0; i < allTickers.length; i += batchSize) {
      if (i > 0) await new Promise(r => setTimeout(r, BATCH_DELAY_MS));
      const batch = allTickers.slice(i, i + batchSize);
      const results = await Promise.allSettled(
        batch.map(ticker => this.fetchEvents(200, { seriesTicker: ticker }))
      );

      let batchHasEvents = false;
      for (const r of results) {
        if (r.status !== 'fulfilled') continue;
        for (const event of r.value.events) {
          batchHasEvents = true;
          if (!seen.has(event.event_ticker)) {
            seen.add(event.event_ticker);
            events.push(event);
          }
        }
      }

      // If the first batch returned nothing, Kalshi likely hasn't listed
      // these election markets yet — skip remaining batches.
      if (i === 0 && !batchHasEvents) {
        console.log('[Kalshi] Election series: first batch returned 0 events, skipping remaining tickers');
        break;
      }
    }

    console.log(`[Kalshi] Election series fetch: ${events.length} events from ${allTickers.length} series tickers`);
    return events;
  }

  normalizeMarkets(events) {
    const normalized = [];

    for (const event of events) {
      const markets = event.markets || [];
      const totalVolume = markets.reduce((sum, m) => sum + (m.volume || 0), 0);
      if (totalVolume < MIN_VOLUME) continue;

      function extractPrice(m) {
        if (m.last_price_dollars != null) return parseFloat(m.last_price_dollars);
        if (m.yes_ask_dollars != null) return parseFloat(m.yes_ask_dollars);
        if (m.last_price != null) return m.last_price / 100;
        if (m.yes_ask != null) return m.yes_ask / 100;
        return null;
      }

      // Sort by open interest/volume so the most active candidates come first, then take top 20
      const activeMarkets = markets.filter(m => m.status === 'open' || m.status === 'active');
      const sorted = [...activeMarkets].sort((a, b) => {
        const aOI = a.open_interest || 0;
        const bOI = b.open_interest || 0;
        if (bOI !== aOI) return bOI - aOI;
        return (b.volume || 0) - (a.volume || 0);
      });
      let outcomes = sorted.slice(0, 20).map(m => ({
        name: m.title || m.subtitle || m.ticker || 'Yes',
        price: extractPrice(m),
      }));

      // For simple yes/no with single sub-market
      if (markets.length === 1 && outcomes.length === 1) {
        const yesPrice = extractPrice(markets[0]) ?? 0.5;
        outcomes = [
          { name: 'Yes', price: yesPrice },
          { name: 'No', price: 1 - yesPrice },
        ];
      }

      // Skip bracket/margin-of-victory style markets
      if (isBracketMarket(outcomes)) continue;

      const searchParts = [
        event.title, event.sub_title, event.category, event.series_ticker,
        ...markets.map(m => m.title || m.subtitle || ''),
      ].filter(Boolean);

      normalized.push({
        id: `kalshi-${event.event_ticker}`,
        question: event.title || 'Untitled Market',
        description: event.sub_title || '',
        volume: totalVolume,
        liquidity: markets.reduce((sum, m) => sum + (m.open_interest || 0), 0),
        outcomes,
        category: event.category || 'Other',
        active: true,
        closed: false,
        endDate: event.close_date || event.expected_expiration_time || markets[0]?.close_time || null,
        url: `https://kalshi.com/markets/${event.event_ticker}`,
        source: 'kalshi',
        searchText: normalizeText(searchParts.join(' ')),
        rawSearchText: searchParts.join(' '),
      });
    }

    return normalized.sort((a, b) => b.volume - a.volume);
  }

  scoreMarket(market, requiredKeywords, boostKeywords = [], matchAll = false) {
    const text = market.searchText || normalizeText(`${market.question} ${market.description}`);
    const rawText = market.rawSearchText || `${market.question} ${market.description}`;
    const titleText = normalizeText(market.question || '');

    function matches(kw) {
      const regex = new RegExp(`\\b${escapeRegex(kw)}\\b`, 'i');
      return regex.test(text) || regex.test(rawText);
    }
    function matchesTitle(kw) {
      return new RegExp(`\\b${escapeRegex(kw)}\\b`, 'i').test(titleText);
    }

    const reqMatches = requiredKeywords.filter(k => matches(normalizeText(k)));
    if (reqMatches.length === 0) return 0;
    if (matchAll && reqMatches.length < requiredKeywords.length) return 0;

    let score = 0;
    for (const k of reqMatches) score += matchesTitle(normalizeText(k)) ? 3 : 2;
    for (const k of boostKeywords) {
      if (matches(normalizeText(k))) score += matchesTitle(normalizeText(k)) ? 1.5 : 1;
    }
    return score;
  }

  filterByTopic(markets, requiredKeywords, boostKeywords = [], matchAll = false) {
    if (!requiredKeywords?.length) return [];
    return markets
      .map(m => ({ ...m, _score: this.scoreMarket(m, requiredKeywords, boostKeywords, matchAll) }))
      .filter(m => m._score > 0)
      .sort((a, b) => b._score - a._score || b.volume - a.volume)
      .map(({ _score, ...m }) => m);
  }

  async getAllMarkets() {
    const cacheKey = `${CACHE_KEY_PREFIX}:all`;
    const cached = await cacheService.get(cacheKey);
    if (cached) return cached;

    // Check in-memory cache (valid for 5 minutes)
    if (this._memCache && (Date.now() - this._memCacheTime) < CACHE_TTL * 1000) {
      return this._memCache;
    }

    // Deduplicate concurrent requests — share a single API call
    if (this._pendingFetch) return this._pendingFetch;

    this._pendingFetch = this._fetchAndCache(cacheKey);
    try {
      return await this._pendingFetch;
    } finally {
      this._pendingFetch = null;
    }
  }

  async _fetchAndCache(cacheKey) {
    try {
      // Fetch all events via pagination + election series in parallel
      const [allEvents, seriesEvents] = await Promise.allSettled([
        this.fetchAllEvents(),
        this.fetchElectionSeries(),
      ]).then(results => results.map(r => r.status === 'fulfilled' ? r.value : []));

      // Merge and deduplicate by event_ticker
      const seen = new Set();
      const mergedEvents = [];
      for (const event of [...allEvents, ...seriesEvents]) {
        const ticker = event.event_ticker;
        if (ticker && !seen.has(ticker)) {
          seen.add(ticker);
          mergedEvents.push(event);
        }
      }

      const normalized = this.normalizeMarkets(mergedEvents);

      if (normalized.length > 0) {
        await cacheService.set(cacheKey, normalized, CACHE_TTL);
        this._memCache = normalized;
        this._memCacheTime = Date.now();
      }

      return normalized;
    } catch (error) {
      // Return stale in-memory cache if API fails (up to 30 min)
      if (this._memCache && (Date.now() - this._memCacheTime) < 30 * 60 * 1000) {
        console.warn('[Kalshi] Using stale cache (' + Math.round((Date.now() - this._memCacheTime) / 60000) + 'm old)');
        return this._memCache;
      }
      return [];
    }
  }

  async getMarketsByTopic(requiredKeywords, boostKeywords = [], matchAll = false) {
    const allMarkets = await this.getAllMarkets();
    return this.filterByTopic(allMarkets, requiredKeywords, boostKeywords, matchAll);
  }

  async getTopMarkets(limit = 50) {
    const markets = await this.getAllMarkets();
    return markets.slice(0, limit);
  }
}

export const kalshiService = new KalshiService();
export default kalshiService;
