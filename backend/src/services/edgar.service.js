/**
 * SEC EDGAR Service
 * Insider trading (Form 4), material events (8-K), and filing monitoring.
 *
 * API: https://efts.sec.gov/LATEST/  (no key required)
 * Rate limit: 10 requests/second (identified by User-Agent)
 * License: Public domain (US Government) — free for all uses.
 *
 * Endpoints:
 *   EDGAR Full-Text Search: https://efts.sec.gov/LATEST/search-index
 *   Company filings: https://data.sec.gov/submissions/CIK{cik}.json
 *   RSS feeds: https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&type=4&dateb=&owner=include&count=40&output=atom
 *
 * Focus: Geopolitically relevant sectors (defense, energy, critical minerals, tech)
 *
 * Cache: 15 minutes
 */

import { cacheService } from './cache.service.js';

const EDGAR_SEARCH = 'https://efts.sec.gov/LATEST/search-index';
const EDGAR_FULL_TEXT = 'https://efts.sec.gov/LATEST/search-index';
const EDGAR_SUBMISSIONS = 'https://data.sec.gov/submissions';
const CACHE_KEY = 'edgar:filings';
const CACHE_TTL = 900; // 15 minutes

const USER_AGENT = 'Monitr/1.0 (monitoring-platform; contact@monitr.app)';

/**
 * Geopolitically significant companies to monitor (CIK numbers).
 */
const WATCHLIST = [
  // Defense
  { cik: '936468',  name: 'Lockheed Martin', ticker: 'LMT', sector: 'defense' },
  { cik: '1047122', name: 'Raytheon (RTX)', ticker: 'RTX', sector: 'defense' },
  { cik: '1133421', name: 'Northrop Grumman', ticker: 'NOC', sector: 'defense' },
  { cik: '60714',   name: 'General Dynamics', ticker: 'GD', sector: 'defense' },
  { cik: '104169',  name: 'L3Harris', ticker: 'LHX', sector: 'defense' },
  // Energy
  { cik: '34088',   name: 'Exxon Mobil', ticker: 'XOM', sector: 'energy' },
  { cik: '93410',   name: 'Chevron', ticker: 'CVX', sector: 'energy' },
  { cik: '1090727', name: 'ConocoPhillips', ticker: 'COP', sector: 'energy' },
  // Tech (geopolitical exposure)
  { cik: '1318605', name: 'Tesla', ticker: 'TSLA', sector: 'tech' },
  { cik: '789019',  name: 'Microsoft', ticker: 'MSFT', sector: 'tech' },
  { cik: '1045810', name: 'NVIDIA', ticker: 'NVDA', sector: 'tech' },
  // Critical minerals
  { cik: '1541309', name: 'MP Materials', ticker: 'MP', sector: 'minerals' },
  { cik: '1737927', name: 'Lithium Americas', ticker: 'LAC', sector: 'minerals' },
];

class EdgarService {
  /**
   * Fetch recent filings for a company via the submissions endpoint.
   */
  async fetchCompanyFilings(cik, formType = null) {
    const paddedCik = cik.padStart(10, '0');
    const url = `${EDGAR_SUBMISSIONS}/CIK${paddedCik}.json`;

    try {
      const res = await fetch(url, {
        headers: {
          Accept: 'application/json',
          'User-Agent': USER_AGENT,
        },
        signal: AbortSignal.timeout(10000),
      });
      if (!res.ok) return null;

      const json = await res.json();
      const recent = json?.filings?.recent;
      if (!recent) return null;

      const filings = [];
      const len = Math.min(recent.accessionNumber?.length || 0, 20);

      for (let i = 0; i < len; i++) {
        const form = recent.form?.[i];
        if (formType && form !== formType) continue;

        filings.push({
          accession: recent.accessionNumber?.[i],
          form,
          date: recent.filingDate?.[i],
          description: recent.primaryDocDescription?.[i] || '',
          document: recent.primaryDocument?.[i],
          acceptanceDateTime: recent.acceptanceDatetime?.[i],
        });
      }

      return {
        name: json.name,
        cik: json.cik,
        tickers: json.tickers || [],
        filings,
      };
    } catch (err) {
      console.warn(`[EDGAR] Error fetching CIK ${cik}:`, err.message);
      return null;
    }
  }

  /**
   * Search EDGAR full-text index for recent filings matching a query.
   */
  async searchFilings(query, formType = null, limit = 20) {
    const url = new URL('https://efts.sec.gov/LATEST/search-index');
    url.searchParams.set('q', query);
    url.searchParams.set('dateRange', 'custom');
    // Last 7 days
    const from = new Date(Date.now() - 7 * 86400000).toISOString().split('T')[0];
    const to = new Date().toISOString().split('T')[0];
    url.searchParams.set('startdt', from);
    url.searchParams.set('enddt', to);
    if (formType) url.searchParams.set('forms', formType);

    try {
      const res = await fetch(url.toString(), {
        headers: {
          Accept: 'application/json',
          'User-Agent': USER_AGENT,
        },
        signal: AbortSignal.timeout(10000),
      });
      if (!res.ok) return [];

      const json = await res.json();
      return (json?.hits?.hits || []).slice(0, limit).map(hit => ({
        id: hit._id,
        form: hit._source?.form_type,
        company: hit._source?.display_names?.[0],
        date: hit._source?.file_date,
        description: hit._source?.display_description,
      }));
    } catch (err) {
      console.warn(`[EDGAR] Search error:`, err.message);
      return [];
    }
  }

  /**
   * Get insider trading activity (Form 4) for watchlist companies.
   */
  async getInsiderTrading() {
    const allFilings = [];

    for (const company of WATCHLIST.slice(0, 8)) { // limit to avoid rate limiting
      const result = await this.fetchCompanyFilings(company.cik, '4');
      if (result?.filings) {
        for (const filing of result.filings.slice(0, 3)) {
          allFilings.push({
            ...filing,
            company: company.name,
            ticker: company.ticker,
            sector: company.sector,
          });
        }
      }
      // Respect 10 req/sec rate limit
      await new Promise(r => setTimeout(r, 150));
    }

    return allFilings
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
      .slice(0, 30);
  }

  /**
   * Get material events (8-K filings) for watchlist companies.
   */
  async getMaterialEvents() {
    const allFilings = [];

    for (const company of WATCHLIST.slice(0, 8)) {
      const result = await this.fetchCompanyFilings(company.cik, '8-K');
      if (result?.filings) {
        for (const filing of result.filings.slice(0, 3)) {
          allFilings.push({
            ...filing,
            company: company.name,
            ticker: company.ticker,
            sector: company.sector,
          });
        }
      }
      await new Promise(r => setTimeout(r, 150));
    }

    return allFilings
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
      .slice(0, 20);
  }

  /**
   * Search for geopolitically relevant filings.
   */
  async getGeopoliticalFilings() {
    const queries = ['sanctions', 'export controls', 'government contract', 'cybersecurity incident'];
    const results = [];

    for (const query of queries) {
      const hits = await this.searchFilings(query, '8-K', 5);
      results.push(...hits.map(h => ({ ...h, searchQuery: query })));
      await new Promise(r => setTimeout(r, 200));
    }

    return results
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
      .slice(0, 20);
  }

  /**
   * Get combined EDGAR data.
   */
  async getCombinedData() {
    const cached = await cacheService.get(CACHE_KEY);
    if (cached) return cached;

    console.log('[EDGAR] Fetching SEC filing data...');

    const [insiderTrades, materialEvents, geopoliticalFilings] = await Promise.all([
      this.getInsiderTrading(),
      this.getMaterialEvents(),
      this.getGeopoliticalFilings(),
    ]);

    // Sector summary of insider activity
    const sectorActivity = {};
    for (const trade of insiderTrades) {
      if (!sectorActivity[trade.sector]) {
        sectorActivity[trade.sector] = { filings: 0, companies: new Set() };
      }
      sectorActivity[trade.sector].filings++;
      sectorActivity[trade.sector].companies.add(trade.ticker);
    }

    const sectorSummary = Object.entries(sectorActivity).map(([sector, data]) => ({
      sector,
      filings: data.filings,
      companies: [...data.companies],
    }));

    const data = {
      insiderTrades,
      materialEvents,
      geopoliticalFilings,
      sectorSummary,
      watchlist: WATCHLIST.map(w => ({ name: w.name, ticker: w.ticker, sector: w.sector })),
      summary: {
        totalInsiderFilings: insiderTrades.length,
        totalMaterialEvents: materialEvents.length,
        totalGeopolitical: geopoliticalFilings.length,
        sectorsActive: sectorSummary.length,
      },
      source: 'SEC EDGAR',
      updatedAt: new Date().toISOString(),
    };

    await cacheService.set(CACHE_KEY, data, CACHE_TTL);
    console.log(`[EDGAR] Cached: ${insiderTrades.length} insider trades, ${materialEvents.length} 8-Ks, ${geopoliticalFilings.length} geopolitical filings`);
    return data;
  }
}

export const edgarService = new EdgarService();
export default edgarService;
