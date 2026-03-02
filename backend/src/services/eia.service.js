/**
 * EIA (Energy Information Administration) Service
 * US energy production, consumption, inventories, and pricing data.
 *
 * API: https://www.eia.gov/opendata/  (free key required)
 * License: Public domain (US Government) — free for all uses.
 *
 * Data categories:
 *   Petroleum  — crude oil inventories, production, imports/exports, SPR
 *   Natural Gas — storage, production, prices
 *   Electricity — generation mix, consumption
 *
 * Cache: 30 minutes (most data updates weekly)
 */

import { cacheService } from './cache.service.js';

const EIA_BASE = 'https://api.eia.gov/v2';
const CACHE_KEY = 'eia:energy';
const CACHE_TTL = 1800; // 30 minutes

/**
 * Key EIA series to track.
 * route: v2 API route path
 * frequency: w = weekly, m = monthly
 * facets: additional query parameters
 */
const SERIES_CONFIG = [
  // Petroleum
  { key: 'crude_inventory', name: 'US Crude Oil Inventories', unit: 'thousand barrels',
    route: '/petroleum/sum/sndw/data/', params: { frequency: 'weekly', 'data[]': 'value', sort: [{ column: 'period', direction: 'desc' }], length: 20, facets: { product: ['EPC0'], process: ['SAE'], duoarea: ['NUS'] } }, category: 'petroleum' },
  { key: 'crude_production', name: 'US Crude Oil Production', unit: 'thousand barrels/day',
    route: '/petroleum/crd/crpdn/data/', params: { frequency: 'monthly', 'data[]': 'value', sort: [{ column: 'period', direction: 'desc' }], length: 13, facets: { duoarea: ['NUS'] } }, category: 'petroleum' },
  { key: 'spr_level', name: 'Strategic Petroleum Reserve', unit: 'thousand barrels',
    route: '/petroleum/stoc/wstk/data/', params: { frequency: 'weekly', 'data[]': 'value', sort: [{ column: 'period', direction: 'desc' }], length: 20, facets: { product: ['EPC0'], process: ['SAR'], duoarea: ['NUS'] } }, category: 'petroleum' },

  // Natural Gas
  { key: 'ng_storage', name: 'Natural Gas Working Storage', unit: 'billion cubic feet',
    route: '/natural-gas/stor/wkly/data/', params: { frequency: 'weekly', 'data[]': 'value', sort: [{ column: 'period', direction: 'desc' }], length: 20, facets: { process: ['SAW'] } }, category: 'natural-gas' },
  { key: 'ng_price', name: 'Henry Hub NG Spot Price', unit: '$/MMBtu',
    route: '/natural-gas/pri/fut/data/', params: { frequency: 'daily', 'data[]': 'value', sort: [{ column: 'period', direction: 'desc' }], length: 30, facets: { series: ['RNGC1'] } }, category: 'natural-gas' },

  // Electricity
  { key: 'elec_generation', name: 'Total Electricity Generation', unit: 'thousand MWh',
    route: '/electricity/electric-power-operational-data/data/', params: { frequency: 'monthly', 'data[]': 'generation', sort: [{ column: 'period', direction: 'desc' }], length: 13, facets: { sectorid: ['99'], location: ['US'], fueltypeid: ['ALL'] } }, category: 'electricity' },
];

class EIAService {
  /**
   * Read API key fresh each time (not cached in constructor)
   * so .env changes take effect without restart.
   */
  get apiKey() {
    return process.env.EIA_API_KEY || '';
  }

  /**
   * Fetch a single EIA v2 series.
   */
  async fetchSeries(config) {
    if (!this.apiKey) return null;

    const url = new URL(`${EIA_BASE}${config.route}`);
    url.searchParams.set('api_key', this.apiKey);

    // Add standard params
    for (const [k, v] of Object.entries(config.params || {})) {
      if (k === 'facets' || k === 'sort') continue;
      url.searchParams.set(k, String(v));
    }

    // Add sort with bracket notation: sort[0][column]=period&sort[0][direction]=desc
    if (config.params?.sort) {
      config.params.sort.forEach((s, i) => {
        url.searchParams.append(`sort[${i}][column]`, s.column);
        url.searchParams.append(`sort[${i}][direction]`, s.direction);
      });
    }

    // Add facets
    if (config.params?.facets) {
      for (const [facetKey, facetValues] of Object.entries(config.params.facets)) {
        for (const val of facetValues) {
          url.searchParams.append(`facets[${facetKey}][]`, val);
        }
      }
    }

    // Retry up to 2 times with backoff
    for (let attempt = 0; attempt < 3; attempt++) {
      if (attempt > 0) await new Promise(r => setTimeout(r, 1000 * attempt));
    try {
      const res = await fetch(url.toString(), {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(20000),
      });
      if (!res.ok) {
        if (attempt < 2) { console.warn(`[EIA] ${config.key} returned ${res.status}, retrying...`); continue; }
        console.warn(`[EIA] ${config.key} returned ${res.status}`);
        return null;
      }

      const json = await res.json();

      // EIA returns error objects for invalid keys or bad requests
      if (json?.error) {
        console.warn(`[EIA] API error for ${config.key}: ${json.error}`);
        return null;
      }

      const data = json?.response?.data;
      if (!Array.isArray(data) || data.length === 0) {
        console.warn(`[EIA] No data returned for ${config.key}`);
        return null;
      }

      // Extract time series
      const points = data
        .map(d => ({
          period: d.period,
          value: parseFloat(d.value || d.generation || 0),
        }))
        .filter(d => !isNaN(d.value))
        .reverse(); // oldest → newest

      if (points.length === 0) return null;

      const latest = points[points.length - 1];
      const previous = points.length >= 2 ? points[points.length - 2] : null;
      const change = previous ? Math.round((latest.value - previous.value) * 10) / 10 : null;
      const changePct = previous && previous.value !== 0
        ? Math.round(((latest.value - previous.value) / Math.abs(previous.value)) * 1000) / 10
        : null;

      const trend = points.slice(-13).map(p => p.value);

      return {
        key: config.key,
        name: config.name,
        unit: config.unit,
        category: config.category,
        value: Math.round(latest.value * 10) / 10,
        period: latest.period,
        change,
        changePct,
        trend,
      };
    } catch (err) {
      if (attempt < 2) { console.warn(`[EIA] ${config.key} attempt ${attempt + 1} failed: ${err.message}`); continue; }
      console.warn(`[EIA] Error fetching ${config.key}:`, err.message);
      return null;
    }
    } // end retry loop
  }

  /**
   * Get combined energy dashboard data.
   */
  async getCombinedData() {
    const cached = await cacheService.get(CACHE_KEY);
    if (cached) return cached;

    if (!this.apiKey) {
      console.warn('[EIA] No EIA_API_KEY set — EIA service disabled');
      return null;
    }

    console.log('[EIA] Fetching energy data...');

    // Fetch all series (sequentially to respect rate limits)
    const results = {};
    for (const seriesConfig of SERIES_CONFIG) {
      const result = await this.fetchSeries(seriesConfig);
      if (result) {
        results[seriesConfig.key] = result;
      }
      await new Promise(r => setTimeout(r, 300));
    }

    const seriesCount = Object.keys(results).length;
    console.log(`[EIA] ${seriesCount}/${SERIES_CONFIG.length} series fetched`);
    if (seriesCount === 0) return null;

    // Group by category
    const petroleum = Object.values(results).filter(r => r.category === 'petroleum');
    const naturalGas = Object.values(results).filter(r => r.category === 'natural-gas');
    const electricity = Object.values(results).filter(r => r.category === 'electricity');

    const data = {
      series: results,
      petroleum,
      naturalGas,
      electricity,
      summary: {
        seriesCount,
        crudeInventory: results.crude_inventory?.value,
        crudeInventoryChange: results.crude_inventory?.change,
        crudeProduction: results.crude_production?.value,
        sprLevel: results.spr_level?.value,
        ngStorage: results.ng_storage?.value,
        ngStorageChange: results.ng_storage?.change,
        ngPrice: results.ng_price?.value,
        ngPriceChange: results.ng_price?.change,
      },
      source: 'U.S. Energy Information Administration',
      updatedAt: new Date().toISOString(),
    };

    await cacheService.set(CACHE_KEY, data, CACHE_TTL);
    console.log(`[EIA] Energy dashboard cached with ${seriesCount} series`);
    return data;
  }
}

export const eiaService = new EIAService();
export default eiaService;
