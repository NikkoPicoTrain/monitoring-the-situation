/**
 * Finnhub Market Intelligence Service
 * Earnings calendar, IPO calendar, economic calendar, and social sentiment.
 *
 * API: https://finnhub.io/docs/api  (free key required)
 * License: Free tier — 60 API calls/minute, commercial use OK.
 *
 * Endpoints used:
 *   /calendar/earnings       — Upcoming earnings reports
 *   /calendar/ipo            — Upcoming IPOs
 *   /calendar/economic       — Economic data releases
 *   /news?category=general   — Market news with sentiment
 *   /stock/social-sentiment  — Social sentiment for symbols
 *
 * Cache: 15 minutes (calendars), 5 minutes (sentiment/news)
 */

import { cacheService } from './cache.service.js';

const FINNHUB_BASE = 'https://finnhub.io/api/v1';
const CACHE_KEY_CALENDAR = 'finnhub:calendar';
const CACHE_KEY_SENTIMENT = 'finnhub:sentiment';
const CACHE_TTL_CALENDAR = 900;  // 15 minutes
const CACHE_TTL_SENTIMENT = 300; // 5 minutes

class FinnhubService {
  constructor() {
    this.apiKey = process.env.FINNHUB_API_KEY || '';
  }

  /**
   * Generic fetch with API key.
   */
  async apiFetch(endpoint, params = {}) {
    if (!this.apiKey) return null;

    const url = new URL(`${FINNHUB_BASE}${endpoint}`);
    url.searchParams.set('token', this.apiKey);
    for (const [k, v] of Object.entries(params)) {
      url.searchParams.set(k, v);
    }

    try {
      const res = await fetch(url.toString(), {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(12000),
      });
      if (!res.ok) {
        console.warn(`[Finnhub] ${endpoint} returned ${res.status}`);
        return null;
      }
      return await res.json();
    } catch (err) {
      console.warn(`[Finnhub] Error fetching ${endpoint}:`, err.message);
      return null;
    }
  }

  /**
   * Get upcoming earnings reports for the next 7 days.
   */
  async getEarningsCalendar() {
    const from = new Date().toISOString().split('T')[0];
    const to = new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0];
    const data = await this.apiFetch('/calendar/earnings', { from, to });
    if (!data?.earningsCalendar) return [];

    return data.earningsCalendar
      .map(e => ({
        symbol: e.symbol,
        date: e.date,
        hour: e.hour, // bmo = before market open, amc = after market close
        epsEstimate: e.epsEstimate,
        epsActual: e.epsActual,
        revenueEstimate: e.revenueEstimate,
        revenueActual: e.revenueActual,
        quarter: e.quarter,
        year: e.year,
        surprise: e.epsActual != null && e.epsEstimate != null
          ? Math.round((e.epsActual - e.epsEstimate) * 100) / 100
          : null,
      }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }

  /**
   * Get upcoming IPOs for the next 30 days.
   */
  async getIPOCalendar() {
    const from = new Date().toISOString().split('T')[0];
    const to = new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0];
    const data = await this.apiFetch('/calendar/ipo', { from, to });
    if (!data?.ipoCalendar) return [];

    return data.ipoCalendar
      .map(ipo => ({
        symbol: ipo.symbol,
        name: ipo.name,
        date: ipo.date,
        exchange: ipo.exchange,
        priceRangeLow: ipo.price?.low,
        priceRangeHigh: ipo.price?.high,
        shares: ipo.numberOfShares,
        status: ipo.status,
      }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }

  /**
   * Get upcoming economic data releases for the next 7 days.
   */
  async getEconomicCalendar() {
    const from = new Date().toISOString().split('T')[0];
    const to = new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0];
    const data = await this.apiFetch('/calendar/economic', { from, to });
    if (!data?.economicCalendar) return [];

    return data.economicCalendar
      .map(e => ({
        event: e.event,
        date: e.time || e.date,
        country: e.country,
        impact: e.impact, // 1 = low, 2 = medium, 3 = high
        actual: e.actual,
        estimate: e.estimate,
        previous: e.prev,
        unit: e.unit,
      }))
      .sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  }

  /**
   * Get general market news.
   */
  async getMarketNews() {
    const data = await this.apiFetch('/news', { category: 'general', minId: 0 });
    if (!Array.isArray(data)) return [];

    return data.slice(0, 20).map(n => ({
      id: n.id,
      headline: n.headline,
      summary: n.summary,
      source: n.source,
      url: n.url,
      image: n.image,
      datetime: new Date(n.datetime * 1000).toISOString(),
      category: n.category,
      related: n.related, // ticker symbols
    }));
  }

  /**
   * Get social sentiment for key market symbols.
   */
  async getSocialSentiment() {
    const symbols = ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA', 'NVDA', 'META', 'SPY'];
    const results = [];

    // Fetch in series to respect rate limits
    for (const symbol of symbols) {
      const data = await this.apiFetch('/stock/social-sentiment', { symbol });
      if (data?.reddit || data?.twitter) {
        const redditMentions = data.reddit?.reduce((sum, d) => sum + (d.mention || 0), 0) || 0;
        const redditScore = data.reddit?.reduce((sum, d) => sum + (d.positiveScore || 0) - (d.negativeScore || 0), 0) || 0;
        const twitterMentions = data.twitter?.reduce((sum, d) => sum + (d.mention || 0), 0) || 0;
        const twitterScore = data.twitter?.reduce((sum, d) => sum + (d.positiveScore || 0) - (d.negativeScore || 0), 0) || 0;

        results.push({
          symbol,
          reddit: { mentions: redditMentions, score: Math.round(redditScore * 100) / 100 },
          twitter: { mentions: twitterMentions, score: Math.round(twitterScore * 100) / 100 },
          totalMentions: redditMentions + twitterMentions,
          netSentiment: Math.round((redditScore + twitterScore) * 100) / 100,
        });
      }
      // Brief delay between requests
      await new Promise(r => setTimeout(r, 200));
    }

    return results.sort((a, b) => b.totalMentions - a.totalMentions);
  }

  /**
   * Get combined calendar and sentiment data.
   */
  async getCombinedData() {
    // Check both caches
    const cachedCalendar = await cacheService.get(CACHE_KEY_CALENDAR);
    const cachedSentiment = await cacheService.get(CACHE_KEY_SENTIMENT);
    if (cachedCalendar && cachedSentiment) {
      return { ...cachedCalendar, sentiment: cachedSentiment.sentiment, news: cachedSentiment.news };
    }

    if (!this.apiKey) {
      console.warn('[Finnhub] No FINNHUB_API_KEY set — Finnhub service disabled');
      return null;
    }

    console.log('[Finnhub] Fetching market intelligence data...');

    // Fetch calendars (lower rate) and sentiment (higher rate) in parallel batches
    const [earnings, ipos, economic, news] = await Promise.all([
      this.getEarningsCalendar(),
      this.getIPOCalendar(),
      this.getEconomicCalendar(),
      this.getMarketNews(),
    ]);

    // Sentiment is more expensive — fetch after calendars
    const sentiment = await this.getSocialSentiment();

    // Upcoming high-impact events
    const highImpactEconomic = economic.filter(e => e.impact >= 3);

    const calendarData = {
      earnings: earnings.slice(0, 50),
      ipos: ipos.slice(0, 20),
      economic: economic.slice(0, 50),
      highImpactEconomic,
      summary: {
        earningsThisWeek: earnings.length,
        iposUpcoming: ipos.length,
        economicReleases: economic.length,
        highImpactEvents: highImpactEconomic.length,
      },
      source: 'Finnhub',
      updatedAt: new Date().toISOString(),
    };

    const sentimentData = {
      sentiment,
      news: news.slice(0, 20),
    };

    await cacheService.set(CACHE_KEY_CALENDAR, calendarData, CACHE_TTL_CALENDAR);
    await cacheService.set(CACHE_KEY_SENTIMENT, sentimentData, CACHE_TTL_SENTIMENT);

    console.log(`[Finnhub] Cached: ${earnings.length} earnings, ${ipos.length} IPOs, ${economic.length} economic events, ${sentiment.length} sentiment`);
    return { ...calendarData, ...sentimentData };
  }
}

export const finnhubService = new FinnhubService();
export default finnhubService;
