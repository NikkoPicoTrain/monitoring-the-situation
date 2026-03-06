/**
 * Commodities & Supply Shocks Service
 * Sources: Yahoo Finance for commodity prices (free, no API key)
 *          FMP as fallback if available
 *          Google News RSS for supply disruption news
 */

import { cacheService } from './cache.service.js';
import config from '../config/index.js';
import Parser from 'rss-parser';

const parser = new Parser({ timeout: 10000 });
const CACHE_KEY = 'commodities:combined';
const CACHE_TTL = 300; // 5 minutes

const YAHOO_CHART_BASE = 'https://query1.finance.yahoo.com/v8/finance/chart';

// Yahoo Finance futures symbols
const COMMODITY_TICKERS = [
  { symbol: 'CL=F', name: 'Crude Oil (WTI)', category: 'energy', unit: '$/bbl' },
  { symbol: 'BZ=F', name: 'Brent Crude', category: 'energy', unit: '$/bbl' },
  { symbol: 'NG=F', name: 'Natural Gas', category: 'energy', unit: '$/MMBtu' },
  { symbol: 'GC=F', name: 'Gold', category: 'metals', unit: '$/oz' },
  { symbol: 'SI=F', name: 'Silver', category: 'metals', unit: '$/oz' },
  { symbol: 'HG=F', name: 'Copper', category: 'metals', unit: '$/lb' },
  { symbol: 'PL=F', name: 'Platinum', category: 'metals', unit: '$/oz' },
  { symbol: 'ZW=F', name: 'Wheat', category: 'agriculture', unit: '$/bu' },
  { symbol: 'ZC=F', name: 'Corn', category: 'agriculture', unit: '$/bu' },
  { symbol: 'ZS=F', name: 'Soybeans', category: 'agriculture', unit: '$/bu' },
  { symbol: 'KC=F', name: 'Coffee', category: 'agriculture', unit: '$/lb' },
  { symbol: 'CT=F', name: 'Cotton', category: 'agriculture', unit: '$/lb' },
  { symbol: 'SB=F', name: 'Sugar', category: 'agriculture', unit: '$/lb' },
  { symbol: 'LBS=F', name: 'Lumber', category: 'materials', unit: '$/mbf' },
];

async function fetchYahooCommodity(symbol) {
  try {
    const url = `${YAHOO_CHART_BASE}/${encodeURIComponent(symbol)}?range=2d&interval=1d`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'MonitoringTheSituation/1.0' },
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) {
      console.warn(`[Commodities] Yahoo HTTP ${res.status} for ${symbol}`);
      return null;
    }
    const json = await res.json();
    const result = json?.chart?.result?.[0];
    if (!result) return null;

    const meta = result.meta || {};
    const quotes = result.indicators?.quote?.[0] || {};
    const price = meta.regularMarketPrice;
    if (price == null) return null;

    const prevClose = meta.chartPreviousClose ?? null;
    const change = prevClose ? parseFloat(((price - prevClose) / prevClose * 100).toFixed(2)) : null;

    return {
      price,
      prevClose,
      change,
      currency: meta.currency || 'USD',
      dayHigh: meta.regularMarketDayHigh ?? quotes.high?.[0] ?? null,
      dayLow: meta.regularMarketDayLow ?? quotes.low?.[0] ?? null,
      open: quotes.open?.[0] ?? null,
      volume: meta.regularMarketVolume ?? quotes.volume?.[0] ?? null,
    };
  } catch (err) {
    console.warn(`[Commodities] Yahoo fetch failed for ${symbol}:`, err.message);
    return null;
  }
}

async function fetchCommodityPrices() {
  console.log('[Commodities] Fetching prices from Yahoo Finance...');
  const results = [];

  // Fetch in batches to avoid rate limiting
  for (let i = 0; i < COMMODITY_TICKERS.length; i += 5) {
    const batch = COMMODITY_TICKERS.slice(i, i + 5);
    const batchResults = await Promise.allSettled(
      batch.map(async (ticker) => {
        const data = await fetchYahooCommodity(ticker.symbol);
        return { ...ticker, ...data, dataSource: 'Yahoo Finance' };
      })
    );
    batchResults.forEach(r => {
      if (r.status === 'fulfilled' && r.value.price) {
        results.push(r.value);
      }
    });
  }
  console.log(`[Commodities] ${results.length}/${COMMODITY_TICKERS.length} commodity prices fetched`);
  return results;
}

async function fetchSupplyNews() {
  try {
    const url = 'https://news.google.com/rss/search?q=%22supply+chain%22+disruption+OR+shortage+OR+%22shipping+crisis%22+OR+%22commodity+prices%22&hl=en-US&gl=US&ceid=US:en';
    const feed = await parser.parseURL(url);
    return (feed.items || []).slice(0, 15).map(item => ({
      title: item.title,
      link: item.link,
      date: item.pubDate || item.isoDate,
      source: 'Google News',
    }));
  } catch (err) {
    console.error('[Commodities] News fetch error:', err.message);
    return [];
  }
}

export const commoditiesService = {
  async getCombinedData() {
    const cached = await cacheService.get(CACHE_KEY);
    if (cached) return cached;

    const [prices, news] = await Promise.allSettled([
      fetchCommodityPrices(),
      fetchSupplyNews(),
    ]);

    const commodities = prices.status === 'fulfilled' ? prices.value : [];

    const result = {
      commodities,
      supplyNews: news.status === 'fulfilled' ? news.value : [],
      summary: {
        totalTracked: commodities.length,
        gainers: commodities.filter(c => c.change > 0).length,
        losers: commodities.filter(c => c.change < 0).length,
        bigMovers: commodities.filter(c => Math.abs(c.change) > 3).length,
      },
      dataSource: 'Yahoo Finance',
    };

    await cacheService.set(CACHE_KEY, result, CACHE_TTL);
    return result;
  },
};
