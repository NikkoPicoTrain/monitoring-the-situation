/**
 * Bureau of Labor Statistics (BLS) Service
 * Fetches US employment, inflation (CPI), and wage data.
 *
 * API: https://www.bls.gov/developers/  (v2 requires free key)
 * License: Public domain (US Government) — free for all uses.
 *
 * Series tracked:
 *   CES0000000001  — Total Nonfarm Payrolls (monthly)
 *   LNS14000000    — Unemployment Rate (monthly)
 *   LNS11300000    — Labor Force Participation Rate (monthly)
 *   LNS14000003    — Unemployment Rate - Men (20+)
 *   LNS14000006    — Unemployment Rate - Women (20+)
 *   LNS14000009    — Unemployment Rate - Black/African American
 *   LNS14000012    — Unemployment Rate - Hispanic/Latino
 *   CES0500000003  — Average Hourly Earnings (private)
 *   CES0500000002  — Average Weekly Hours (private)
 *   CUUR0000SA0    — CPI-U All Items (urban consumers)
 *   CUUR0000SA0L1E — CPI-U All Items Less Food and Energy (Core CPI)
 *   CUUR0000SAF1   — CPI-U Food
 *   CUUR0000SEHE01 — CPI-U Shelter
 *   CUUR0000SETB01 — CPI-U Gasoline
 *   CUUR0000SAM    — CPI-U Medical Care
 *
 * Cache: 6 hours (data is monthly/weekly releases)
 */

import { cacheService } from './cache.service.js';

const BLS_BASE = 'https://api.bls.gov/publicAPI/v2/timeseries/data/';
const CACHE_KEY = 'bls:dashboard';
const CACHE_TTL = 21600; // 6 hours

const EMPLOYMENT_SERIES = [
  { id: 'CES0000000001', name: 'Total Nonfarm Payrolls', unit: '000s', category: 'employment' },
  { id: 'LNS14000000',   name: 'Unemployment Rate', unit: '%', category: 'employment' },
  { id: 'LNS11300000',   name: 'Labor Force Participation', unit: '%', category: 'employment' },
  { id: 'LNS14000003',   name: 'Unemployment - Men 20+', unit: '%', category: 'demographics' },
  { id: 'LNS14000006',   name: 'Unemployment - Women 20+', unit: '%', category: 'demographics' },
  { id: 'LNS14000009',   name: 'Unemployment - Black', unit: '%', category: 'demographics' },
  { id: 'LNS14000012',   name: 'Unemployment - Hispanic', unit: '%', category: 'demographics' },
  { id: 'CES0500000003', name: 'Avg Hourly Earnings', unit: '$', category: 'wages' },
  { id: 'CES0500000002', name: 'Avg Weekly Hours', unit: 'hours', category: 'wages' },
];

const CPI_SERIES = [
  { id: 'CUUR0000SA0',    name: 'CPI All Items', unit: 'index', category: 'cpi' },
  { id: 'CUUR0000SA0L1E', name: 'CPI Core (ex Food & Energy)', unit: 'index', category: 'cpi' },
  { id: 'CUUR0000SAF1',   name: 'CPI Food', unit: 'index', category: 'cpi-component' },
  { id: 'CUUR0000SEHE01', name: 'CPI Shelter', unit: 'index', category: 'cpi-component' },
  { id: 'CUUR0000SETB01', name: 'CPI Gasoline', unit: 'index', category: 'cpi-component' },
  { id: 'CUUR0000SAM',    name: 'CPI Medical Care', unit: 'index', category: 'cpi-component' },
];

const ALL_SERIES = [...EMPLOYMENT_SERIES, ...CPI_SERIES];

class BLSService {
  constructor() {
    this.apiKey = process.env.BLS_API_KEY || '';
  }

  /**
   * Fetch multiple BLS series in a single request (v2 supports up to 50).
   * Returns map of seriesId → observations.
   */
  async fetchSeries(seriesIds) {
    const currentYear = new Date().getFullYear();
    const startYear = currentYear - 2;

    const body = {
      seriesid: seriesIds,
      startyear: String(startYear),
      endyear: String(currentYear),
      calculations: true,
      annualaverage: false,
    };

    // Use v2 if key available, v1 otherwise
    const url = this.apiKey
      ? BLS_BASE
      : 'https://api.bls.gov/publicAPI/v1/timeseries/data/';

    if (this.apiKey) {
      body.registrationkey = this.apiKey;
    }

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(15000),
      });

      if (!res.ok) {
        console.warn(`[BLS] API returned ${res.status}`);
        return {};
      }

      const json = await res.json();
      if (json.status !== 'REQUEST_SUCCEEDED') {
        console.warn(`[BLS] Request status: ${json.status}`, json.message);
        return {};
      }

      const results = {};
      for (const series of (json.Results?.series || [])) {
        const data = (series.data || [])
          .map(d => ({
            date: `${d.year}-${d.period.replace('M', '')}`,
            value: parseFloat(d.value),
            year: d.year,
            period: d.period,
            footnotes: d.footnotes?.map(f => f.text).filter(Boolean),
            // Net change and percent change calculations (from v2)
            netChange1m: d.calculations?.net_changes?.['1']
              ? parseFloat(d.calculations.net_changes['1'])
              : null,
            pctChange12m: d.calculations?.pct_changes?.['12']
              ? parseFloat(d.calculations.pct_changes['12'])
              : null,
          }))
          .filter(d => !isNaN(d.value) && d.period !== 'M13') // exclude annual averages
          .sort((a, b) => a.date.localeCompare(b.date));

        results[series.seriesID] = data;
      }

      return results;
    } catch (err) {
      console.warn('[BLS] Error:', err.message);
      return {};
    }
  }

  /**
   * Process raw BLS data into a dashboard-ready format.
   */
  processSeries(seriesDef, rawData) {
    const data = rawData[seriesDef.id];
    if (!data || data.length === 0) return null;

    const latest = data[data.length - 1];
    const previous = data.length >= 2 ? data[data.length - 2] : null;
    const yearAgo = data.length >= 13 ? data[data.length - 13] : null;

    const change = previous ? Math.round((latest.value - previous.value) * 1000) / 1000 : null;
    const yoyChange = yearAgo ? Math.round((latest.value - yearAgo.value) * 1000) / 1000 : null;
    const yoyPct = latest.pctChange12m;

    // Trend: last 13 values (roughly 1 year)
    const trend = data.slice(-13).map(d => d.value);

    return {
      ...seriesDef,
      value: latest.value,
      date: latest.date,
      change,
      yoyChange,
      yoyPct,
      trend,
    };
  }

  /**
   * Compute CPI year-over-year inflation rate from index values.
   */
  computeInflationRate(rawData) {
    const cpiData = rawData['CUUR0000SA0'];
    if (!cpiData || cpiData.length < 13) return null;

    const latest = cpiData[cpiData.length - 1];
    const yearAgo = cpiData[cpiData.length - 13];
    if (!latest || !yearAgo || yearAgo.value === 0) return null;

    return Math.round(((latest.value - yearAgo.value) / yearAgo.value) * 1000) / 10;
  }

  /**
   * Get combined BLS dashboard data.
   */
  async getCombinedData() {
    const cached = await cacheService.get(CACHE_KEY);
    if (cached) return cached;

    console.log('[BLS] Fetching employment and inflation data...');

    const seriesIds = ALL_SERIES.map(s => s.id);

    // BLS v2 supports up to 50 series per request
    const rawData = await this.fetchSeries(seriesIds);
    if (Object.keys(rawData).length === 0) return null;

    // Process each series
    const results = {};
    for (const s of ALL_SERIES) {
      const processed = this.processSeries(s, rawData);
      if (processed) {
        results[s.id] = processed;
      }
    }

    const inflationRate = this.computeInflationRate(rawData);

    // Group by category
    const employment = Object.values(results).filter(r => r.category === 'employment');
    const demographics = Object.values(results).filter(r => r.category === 'demographics');
    const wages = Object.values(results).filter(r => r.category === 'wages');
    const cpi = Object.values(results).filter(r => r.category === 'cpi');
    const cpiComponents = Object.values(results).filter(r => r.category === 'cpi-component');

    const data = {
      series: results,
      employment,
      demographics,
      wages,
      cpi,
      cpiComponents,
      summary: {
        seriesCount: Object.keys(results).length,
        unemploymentRate: results['LNS14000000']?.value,
        nonfarmPayrolls: results['CES0000000001']?.value,
        payrollsChange: results['CES0000000001']?.change,
        laborForceParticipation: results['LNS11300000']?.value,
        avgHourlyEarnings: results['CES0500000003']?.value,
        inflationRate,
        coreInflationRate: results['CUUR0000SA0L1E']?.yoyPct,
      },
      source: 'Bureau of Labor Statistics',
      updatedAt: new Date().toISOString(),
    };

    await cacheService.set(CACHE_KEY, data, CACHE_TTL);
    console.log(`[BLS] Dashboard cached with ${Object.keys(results).length} series`);
    return data;
  }
}

export const blsService = new BLSService();
export default blsService;
