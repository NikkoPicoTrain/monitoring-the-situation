/**
 * FRED (Federal Reserve Economic Data) Service
 * Fetches high-frequency US economic indicators from the St. Louis Fed.
 *
 * API: https://api.stlouisfed.org/fred/  (free key required)
 * License: Public domain — free for all uses.
 *
 * Key series tracked:
 *   DFF          — Federal Funds Effective Rate (daily)
 *   DGS2         — 2-Year Treasury Constant Maturity Rate (daily)
 *   DGS10        — 10-Year Treasury Constant Maturity Rate (daily)
 *   T10Y2Y       — 10-Year minus 2-Year Treasury Spread (daily)
 *   CPIAUCSL     — CPI for All Urban Consumers (monthly)
 *   PCEPILFE     — Core PCE Price Index (monthly, Fed's preferred measure)
 *   M2SL         — M2 Money Supply (monthly)
 *   ICSA         — Initial Jobless Claims (weekly)
 *   STLFSI2      — St. Louis Fed Financial Stress Index (weekly)
 *   UMCSENT      — U of Michigan Consumer Sentiment (monthly)
 *   T10YIE       — 10-Year Breakeven Inflation Rate (daily)
 *   UNRATE       — Unemployment Rate (monthly)
 *   PAYEMS       — Total Nonfarm Payrolls (monthly)
 *   HOUST        — Housing Starts (monthly)
 *   RSAFS        — Advance Retail Sales (monthly)
 *   INDPRO       — Industrial Production Index (monthly)
 *   CFNAI        — Chicago Fed National Activity Index (monthly)
 *   VIXCLS       — CBOE Volatility Index VIX (daily)
 *
 * Cache: 30 minutes (high-frequency data)
 */

import { cacheService } from './cache.service.js';

const FRED_BASE = 'https://api.stlouisfed.org/fred/series/observations';
const CACHE_KEY = 'fred:dashboard';
const CACHE_TTL = 1800; // 30 minutes

/**
 * Series definitions with display metadata.
 * frequency: d = daily, w = weekly, m = monthly
 */
const SERIES = [
  { id: 'DFF',      name: 'Federal Funds Rate',            unit: '%',     category: 'rates',     frequency: 'd' },
  { id: 'DGS2',     name: '2-Year Treasury Yield',         unit: '%',     category: 'rates',     frequency: 'd' },
  { id: 'DGS10',    name: '10-Year Treasury Yield',        unit: '%',     category: 'rates',     frequency: 'd' },
  { id: 'T10Y2Y',   name: '10Y-2Y Yield Spread',           unit: '%',     category: 'rates',     frequency: 'd' },
  { id: 'T10YIE',   name: '10Y Breakeven Inflation',       unit: '%',     category: 'inflation', frequency: 'd' },
  { id: 'VIXCLS',   name: 'VIX Volatility Index',          unit: 'index', category: 'markets',   frequency: 'd' },
  { id: 'CPIAUCSL', name: 'CPI (All Urban Consumers)',     unit: 'index', category: 'inflation', frequency: 'm' },
  { id: 'PCEPILFE', name: 'Core PCE Price Index',          unit: 'index', category: 'inflation', frequency: 'm' },
  { id: 'UNRATE',   name: 'Unemployment Rate',             unit: '%',     category: 'labor',     frequency: 'm' },
  { id: 'PAYEMS',   name: 'Nonfarm Payrolls',              unit: '000s',  category: 'labor',     frequency: 'm' },
  { id: 'ICSA',     name: 'Initial Jobless Claims',        unit: 'claims', category: 'labor',    frequency: 'w' },
  { id: 'M2SL',     name: 'M2 Money Supply',               unit: 'B$',    category: 'monetary',  frequency: 'm' },
  { id: 'UMCSENT',  name: 'Consumer Sentiment',            unit: 'index', category: 'sentiment', frequency: 'm' },
  { id: 'STLFSI2',  name: 'Financial Stress Index',        unit: 'index', category: 'stress',    frequency: 'w' },
  { id: 'HOUST',    name: 'Housing Starts',                unit: '000s',  category: 'housing',   frequency: 'm' },
  { id: 'RSAFS',    name: 'Retail Sales',                  unit: 'M$',    category: 'consumer',  frequency: 'm' },
  { id: 'INDPRO',   name: 'Industrial Production',         unit: 'index', category: 'output',    frequency: 'm' },
  { id: 'CFNAI',    name: 'Chicago Fed Activity Index',    unit: 'index', category: 'composite', frequency: 'm' },
];

class FredService {
  constructor() {
    this.apiKey = process.env.FRED_API_KEY || '';
  }

  /**
   * Fetch a single FRED series — returns the last `count` observations.
   */
  async fetchSeries(seriesId, count = 30) {
    if (!this.apiKey) return null;

    const url = `${FRED_BASE}?series_id=${seriesId}&api_key=${this.apiKey}` +
      `&file_type=json&sort_order=desc&limit=${count}`;

    try {
      const res = await fetch(url, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(12000),
      });
      if (!res.ok) {
        console.warn(`[FRED] ${seriesId} returned ${res.status}`);
        return null;
      }

      const json = await res.json();
      const obs = json?.observations;
      if (!Array.isArray(obs) || obs.length === 0) return null;

      // Filter out missing values ('.') and convert to numbers
      const points = obs
        .filter(o => o.value !== '.')
        .map(o => ({ date: o.date, value: parseFloat(o.value) }))
        .reverse(); // oldest → newest

      if (points.length === 0) return null;

      const latest = points[points.length - 1];
      const previous = points.length >= 2 ? points[points.length - 2] : null;
      const change = previous ? latest.value - previous.value : null;
      const changePercent = previous && previous.value !== 0
        ? ((latest.value - previous.value) / Math.abs(previous.value)) * 100
        : null;

      // Trend: last 20 values for sparkline
      const trend = points.slice(-20).map(p => p.value);

      return {
        value: latest.value,
        date: latest.date,
        change: change != null ? Math.round(change * 1000) / 1000 : null,
        changePercent: changePercent != null ? Math.round(changePercent * 100) / 100 : null,
        trend,
      };
    } catch (err) {
      console.warn(`[FRED] Error fetching ${seriesId}:`, err.message);
      return null;
    }
  }

  /**
   * Fetch all tracked series and return a combined dashboard object.
   */
  async getCombinedData() {
    const cached = await cacheService.get(CACHE_KEY);
    if (cached) return cached;

    if (!this.apiKey) {
      console.warn('[FRED] No FRED_API_KEY set — FRED service disabled');
      return null;
    }

    console.log('[FRED] Fetching economic dashboard data...');

    // Fetch in batches of 6 to respect rate limits (120 req/min)
    const results = {};
    for (let i = 0; i < SERIES.length; i += 6) {
      const batch = SERIES.slice(i, i + 6);
      const batchResults = await Promise.all(
        batch.map(s => this.fetchSeries(s.id))
      );
      batch.forEach((s, idx) => {
        if (batchResults[idx]) {
          results[s.id] = {
            ...s,
            ...batchResults[idx],
          };
        }
      });
      // Small delay between batches
      if (i + 6 < SERIES.length) {
        await new Promise(r => setTimeout(r, 600));
      }
    }

    const seriesCount = Object.keys(results).length;
    if (seriesCount === 0) return null;

    // Compute yield curve inversion status
    const dgs2 = results.DGS2?.value;
    const dgs10 = results.DGS10?.value;
    const yieldCurveInverted = dgs2 != null && dgs10 != null && dgs2 > dgs10;
    const yieldSpread = results.T10Y2Y?.value;

    // Compute stress level summary
    const stressIndex = results.STLFSI2?.value;
    let stressLevel = 'normal';
    if (stressIndex != null) {
      if (stressIndex > 1.5) stressLevel = 'extreme';
      else if (stressIndex > 0.5) stressLevel = 'elevated';
      else if (stressIndex > 0) stressLevel = 'above-average';
      else if (stressIndex < -1) stressLevel = 'low';
    }

    // Group by category
    const categories = {};
    for (const s of Object.values(results)) {
      if (!categories[s.category]) categories[s.category] = [];
      categories[s.category].push(s);
    }

    const data = {
      series: results,
      categories,
      summary: {
        seriesCount,
        yieldCurveInverted,
        yieldSpread,
        stressLevel,
        stressIndex,
        fedFundsRate: results.DFF?.value,
        cpiLatest: results.CPIAUCSL?.value,
        unemploymentRate: results.UNRATE?.value,
        vix: results.VIXCLS?.value,
      },
      source: 'Federal Reserve Economic Data (FRED)',
      updatedAt: new Date().toISOString(),
    };

    await cacheService.set(CACHE_KEY, data, CACHE_TTL);
    console.log(`[FRED] Dashboard cached with ${seriesCount} series`);
    return data;
  }
}

export const fredService = new FredService();
export default fredService;
