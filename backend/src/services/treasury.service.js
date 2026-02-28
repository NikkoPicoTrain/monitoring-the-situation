/**
 * US Treasury Service
 * Treasury yields, national debt, and fiscal data from Treasury.gov.
 *
 * APIs:
 *   FiscalData: https://fiscaldata.treasury.gov/api-documentation/  (no key, JSON)
 *   Treasury Yields: https://home.treasury.gov/resource-center/data-chart-center/interest-rates/
 *
 * License: Public domain (US Government) — free for all uses.
 *
 * Data tracked:
 *   - Daily Treasury yield curve rates (all maturities)
 *   - Total public debt outstanding
 *   - Debt to the penny (daily)
 *   - Treasury auction results
 *
 * Cache: 1 hour
 */

import { cacheService } from './cache.service.js';

const FISCAL_BASE = 'https://api.fiscaldata.treasury.gov/services/api/fiscal_service';
const CACHE_KEY = 'treasury:dashboard';
const CACHE_TTL = 3600; // 1 hour

const MATURITIES = ['1 Mo', '2 Mo', '3 Mo', '4 Mo', '6 Mo', '1 Yr', '2 Yr', '3 Yr', '5 Yr', '7 Yr', '10 Yr', '20 Yr', '30 Yr'];
const MATURITY_FIELDS = {
  '1 Mo': 'bc_1month', '2 Mo': 'bc_2month', '3 Mo': 'bc_3month',
  '4 Mo': 'bc_4month', '6 Mo': 'bc_6month', '1 Yr': 'bc_1year',
  '2 Yr': 'bc_2year', '3 Yr': 'bc_3year', '5 Yr': 'bc_5year',
  '7 Yr': 'bc_7year', '10 Yr': 'bc_10year', '20 Yr': 'bc_20year',
  '30 Yr': 'bc_30year',
};

class TreasuryService {
  /**
   * Fetch from FiscalData API.
   */
  async fetchFiscalData(endpoint, params = {}) {
    const url = new URL(`${FISCAL_BASE}${endpoint}`);
    for (const [k, v] of Object.entries(params)) {
      url.searchParams.set(k, v);
    }

    try {
      const res = await fetch(url.toString(), {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(12000),
      });
      if (!res.ok) {
        console.warn(`[Treasury] ${endpoint} returned ${res.status}`);
        return null;
      }
      return await res.json();
    } catch (err) {
      console.warn(`[Treasury] Error fetching ${endpoint}:`, err.message);
      return null;
    }
  }

  /**
   * Fetch daily Treasury yield curve rates.
   */
  async getYieldCurve() {
    // Fetch last 90 days of yield curve data
    const ninetyDaysAgo = new Date(Date.now() - 90 * 86400000).toISOString().split('T')[0];
    const fields = ['record_date', ...Object.values(MATURITY_FIELDS)].join(',');

    const json = await this.fetchFiscalData(
      '/v2/accounting/od/avg_interest_rates',
      {
        fields: 'record_date,security_desc,avg_interest_rate_amt',
        'filter': `record_date:gte:${ninetyDaysAgo}`,
        sort: '-record_date',
        'page[size]': '100',
      }
    );

    // Fallback: try Treasury direct yield CSV/XML or use the interest rates endpoint
    // The FiscalData API may not have daily yield curves — use the interest rates endpoint instead
    const yieldUrl = `https://home.treasury.gov/resource-center/data-chart-center/interest-rates/daily-treasury-rates.csv/all/${new Date().getFullYear()}?type=daily_treasury_yield_curve&field_tdr_date_value=${new Date().getFullYear()}&page&_format=csv`;

    try {
      const res = await fetch(yieldUrl, {
        signal: AbortSignal.timeout(12000),
      });
      if (!res.ok) return null;

      const text = await res.text();
      const lines = text.trim().split('\n');
      if (lines.length < 2) return null;

      const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
      const rows = [];

      // Parse last 60 rows (most recent days)
      const startIdx = Math.max(1, lines.length - 60);
      for (let i = startIdx; i < lines.length; i++) {
        const vals = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
        const row = {};
        headers.forEach((h, idx) => { row[h] = vals[idx]; });
        rows.push(row);
      }

      if (rows.length === 0) return null;

      // Get latest day's yield curve
      const latest = rows[rows.length - 1];
      const previous = rows.length >= 2 ? rows[rows.length - 2] : null;

      const curve = {};
      const curveChanges = {};
      for (const [label, field] of Object.entries(MATURITY_FIELDS)) {
        // CSV headers use different naming — try common variations
        const csvField = label.replace(' ', ' ');
        const val = parseFloat(latest[csvField] || latest[field] || latest[label]);
        if (!isNaN(val)) {
          curve[label] = val;
          if (previous) {
            const prevVal = parseFloat(previous[csvField] || previous[field] || previous[label]);
            if (!isNaN(prevVal)) {
              curveChanges[label] = Math.round((val - prevVal) * 1000) / 1000;
            }
          }
        }
      }

      // Build trend data for 2yr and 10yr
      const trend2yr = rows.map(r => parseFloat(r['2 Yr'])).filter(v => !isNaN(v));
      const trend10yr = rows.map(r => parseFloat(r['10 Yr'])).filter(v => !isNaN(v));

      const spread2s10s = curve['10 Yr'] != null && curve['2 Yr'] != null
        ? Math.round((curve['10 Yr'] - curve['2 Yr']) * 1000) / 1000
        : null;

      return {
        date: latest['Date'] || latest['record_date'],
        curve,
        curveChanges,
        spread2s10s,
        inverted: spread2s10s != null && spread2s10s < 0,
        trend2yr: trend2yr.slice(-30),
        trend10yr: trend10yr.slice(-30),
      };
    } catch (err) {
      console.warn('[Treasury] Yield curve fetch error:', err.message);
      return null;
    }
  }

  /**
   * Fetch total public debt outstanding.
   */
  async getDebtData() {
    const json = await this.fetchFiscalData(
      '/v2/accounting/od/debt_to_penny',
      {
        sort: '-record_date',
        'page[size]': '30',
        fields: 'record_date,tot_pub_debt_out_amt,intragov_hold_amt,debt_held_public_amt',
      }
    );

    if (!json?.data?.length) return null;

    const latest = json.data[0];
    const previous = json.data.length >= 2 ? json.data[1] : null;

    const totalDebt = parseFloat(latest.tot_pub_debt_out_amt);
    const publicDebt = parseFloat(latest.debt_held_public_amt);
    const intragovDebt = parseFloat(latest.intragov_hold_amt);

    const trend = json.data
      .map(d => parseFloat(d.tot_pub_debt_out_amt))
      .filter(v => !isNaN(v))
      .reverse();

    const dailyChange = previous
      ? Math.round((totalDebt - parseFloat(previous.tot_pub_debt_out_amt)) / 1e9 * 10) / 10
      : null;

    return {
      date: latest.record_date,
      totalDebt: Math.round(totalDebt / 1e12 * 100) / 100, // trillions
      publicDebt: Math.round(publicDebt / 1e12 * 100) / 100,
      intragovDebt: Math.round(intragovDebt / 1e12 * 100) / 100,
      dailyChangeBillions: dailyChange,
      trend: trend.map(v => Math.round(v / 1e12 * 100) / 100),
    };
  }

  /**
   * Fetch average interest rates on Treasury securities.
   */
  async getAverageRates() {
    const json = await this.fetchFiscalData(
      '/v2/accounting/od/avg_interest_rates',
      {
        sort: '-record_date',
        'page[size]': '20',
        fields: 'record_date,security_desc,avg_interest_rate_amt',
        filter: 'security_type_desc:eq:Marketable',
      }
    );

    if (!json?.data?.length) return null;

    // Group by most recent date
    const latestDate = json.data[0].record_date;
    const rates = json.data
      .filter(d => d.record_date === latestDate)
      .map(d => ({
        security: d.security_desc,
        rate: parseFloat(d.avg_interest_rate_amt),
      }))
      .filter(d => !isNaN(d.rate));

    return { date: latestDate, rates };
  }

  /**
   * Get combined Treasury dashboard data.
   */
  async getCombinedData() {
    const cached = await cacheService.get(CACHE_KEY);
    if (cached) return cached;

    console.log('[Treasury] Fetching Treasury and debt data...');

    const [yieldCurve, debt, avgRates] = await Promise.all([
      this.getYieldCurve(),
      this.getDebtData(),
      this.getAverageRates(),
    ]);

    if (!yieldCurve && !debt) return null;

    const data = {
      yieldCurve,
      debt,
      avgRates,
      summary: {
        tenYearYield: yieldCurve?.curve?.['10 Yr'],
        twoYearYield: yieldCurve?.curve?.['2 Yr'],
        spread2s10s: yieldCurve?.spread2s10s,
        curveInverted: yieldCurve?.inverted || false,
        totalDebtTrillions: debt?.totalDebt,
        debtDailyChangeBillions: debt?.dailyChangeBillions,
      },
      source: 'U.S. Department of the Treasury',
      updatedAt: new Date().toISOString(),
    };

    await cacheService.set(CACHE_KEY, data, CACHE_TTL);
    console.log('[Treasury] Dashboard cached');
    return data;
  }
}

export const treasuryService = new TreasuryService();
export default treasuryService;
