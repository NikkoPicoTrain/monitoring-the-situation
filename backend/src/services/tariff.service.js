/**
 * Tariff Service
 * Fetches live US tariff news and updates via GDELT Doc API and the
 * Federal Register API for executive orders / proclamations on tariffs.
 *
 * Sources:
 *   - GDELT Doc API (tariff/trade keywords)
 *   - Federal Register API (no API key required — free, public, government data)
 *     Tracks presidential documents, executive orders, and proclamations
 *     related to tariffs, duties, and trade policy in real-time.
 *
 * Provides a live feed of tariff-related articles and official government
 * documents that the frontend can merge with its static baseline tariff data.
 */

import { cacheService } from './cache.service.js';
import { fetchGDELT } from './gdelt.client.js';

const CACHE_KEYS = {
  tariffNews: 'tariff:news',
  tariffUpdates: 'tariff:updates',
  federalRegister: 'tariff:federal-register',
};

const CACHE_TTL = {
  tariffNews: 600,         // 10 min — news updates frequently
  tariffUpdates: 1800,     // 30 min — rate overrides change less often
  federalRegister: 900,    // 15 min — check for new executive orders
};

const TARIFF_QUERIES = [
  'US tariffs trade',
  'trump tariffs',
  'tariffs site:reuters.com OR site:apnews.com',
];

// Federal Register API — free, no API key required
// Docs: https://www.federalregister.gov/developers/documentation/api/v1
const FEDERAL_REGISTER_BASE = 'https://www.federalregister.gov/api/v1';

/**
 * Known tariff rate overrides.
 * These represent the latest confirmed tariff changes that may differ
 * from the static baseline in tariffData.js.
 * The backend periodically refreshes these from news analysis.
 */
const RATE_OVERRIDES = {
  // Format: countryName -> { universal, goods: { sector: rate }, effectiveDate, source }
  // Populated at runtime from parsed news / executive orders
};

class TariffService {
  constructor() {
    this.rateOverrides = { ...RATE_OVERRIDES };
  }

  // ─── Federal Register API ───

  /**
   * Fetch tariff-related presidential documents from the Federal Register API.
   * This includes executive orders, proclamations, and presidential memoranda
   * on tariffs and trade. No API key required.
   *
   * This is the most authoritative source for tariff changes since all
   * tariff modifications must be published in the Federal Register.
   */
  async getFederalRegisterDocs() {
    const cached = await cacheService.get(CACHE_KEYS.federalRegister);
    if (cached) return cached;

    console.log('[Tariff] Fetching tariff documents from Federal Register API...');

    const documents = [];

    try {
      // Search for tariff-related presidential documents
      const searches = [
        // Executive orders and proclamations mentioning tariffs
        {
          url: `${FEDERAL_REGISTER_BASE}/articles.json?` + new URLSearchParams({
            'conditions[term]': 'tariff OR tariffs OR duties OR import duty',
            'conditions[type][]': 'PRESDOCU',
            'conditions[publication_date][gte]': '2025-01-01',
            'fields[]': ['title', 'publication_date', 'html_url', 'abstract',
                         'executive_order_number', 'presidential_document_type',
                         'signing_date', 'document_number', 'type'].join(','),
            'per_page': '50',
            'order': 'newest',
          }).toString().replace(/%2C/g, '&fields[]='),
          label: 'Presidential Documents on Tariffs',
        },
        // Section 122 / Section 232 / Section 301 specific
        {
          url: `${FEDERAL_REGISTER_BASE}/articles.json?` + new URLSearchParams({
            'conditions[term]': 'Section 122 OR Section 232 OR Section 301 trade',
            'conditions[type][]': 'PRESDOCU',
            'conditions[publication_date][gte]': '2025-01-01',
            'fields[]': ['title', 'publication_date', 'html_url', 'abstract',
                         'executive_order_number', 'presidential_document_type',
                         'signing_date', 'document_number', 'type'].join(','),
            'per_page': '25',
            'order': 'newest',
          }).toString().replace(/%2C/g, '&fields[]='),
          label: 'Section 122/232/301 Documents',
        },
        // IEEPA tariff-related documents (historical context)
        {
          url: `${FEDERAL_REGISTER_BASE}/articles.json?` + new URLSearchParams({
            'conditions[term]': 'IEEPA tariff OR reciprocal tariff',
            'conditions[type][]': 'PRESDOCU',
            'conditions[publication_date][gte]': '2025-01-01',
            'fields[]': ['title', 'publication_date', 'html_url', 'abstract',
                         'executive_order_number', 'presidential_document_type',
                         'signing_date', 'document_number', 'type'].join(','),
            'per_page': '25',
            'order': 'newest',
          }).toString().replace(/%2C/g, '&fields[]='),
          label: 'IEEPA Tariff Documents',
        },
      ];

      const results = await Promise.allSettled(
        searches.map(async ({ url, label }) => {
          const response = await fetch(url, {
            headers: { 'Accept': 'application/json' },
            signal: AbortSignal.timeout(15000),
          });
          if (!response.ok) {
            console.warn(`[Tariff] Federal Register ${label} failed: ${response.status}`);
            return [];
          }
          const data = await response.json();
          return (data.results || []).map(doc => ({
            id: doc.document_number,
            title: doc.title,
            date: doc.signing_date || doc.publication_date,
            publicationDate: doc.publication_date,
            url: doc.html_url,
            abstract: doc.abstract,
            type: doc.presidential_document_type || doc.type,
            executiveOrderNumber: doc.executive_order_number,
            source: 'Federal Register',
            category: label,
          }));
        })
      );

      results.forEach(r => {
        if (r.status === 'fulfilled') documents.push(...r.value);
      });
    } catch (err) {
      console.error('[Tariff] Federal Register API error:', err.message);
    }

    // Deduplicate by document number
    const seen = new Set();
    const unique = documents.filter(doc => {
      if (!doc.id || seen.has(doc.id)) return false;
      seen.add(doc.id);
      return true;
    });

    // Sort by date (newest first)
    unique.sort((a, b) => new Date(b.date) - new Date(a.date));

    const result = {
      documents: unique,
      total: unique.length,
      fetchedAt: new Date().toISOString(),
      dataSource: 'Federal Register API (federalregister.gov)',
      note: 'Official US government data — no API key required',
    };

    await cacheService.set(CACHE_KEYS.federalRegister, result, CACHE_TTL.federalRegister);
    console.log(`[Tariff] Federal Register documents fetched: ${unique.length} documents`);

    return result;
  }

  // ─── Tariff News (GDELT) ───

  /**
   * Fetch latest tariff-related articles from GDELT
   */
  async getTariffNews(limit = 30) {
    const cached = await cacheService.get(CACHE_KEYS.tariffNews);
    if (cached) return { ...cached, articles: cached.articles.slice(0, limit) };

    console.log('[Tariff] Fetching tariff news from GDELT...');

    const allArticles = [];

    const results = await Promise.allSettled(
      TARIFF_QUERIES.map(query =>
        fetchGDELT(query, { maxRecords: 25, timespan: '7d', caller: 'Tariff' })
      )
    );

    results.forEach(r => {
      if (r.status === 'fulfilled') allArticles.push(...r.value);
    });

    // Deduplicate by URL
    const seen = new Set();
    const unique = allArticles.filter(article => {
      if (seen.has(article.url)) return false;
      seen.add(article.url);
      return true;
    });

    const result = {
      articles: unique,
      totalQueries: TARIFF_QUERIES.length,
      fetchedAt: new Date().toISOString(),
      dataSource: 'GDELT Doc API',
    };

    await cacheService.set(CACHE_KEYS.tariffNews, result, CACHE_TTL.tariffNews);
    console.log(`[Tariff] Tariff news fetched: ${unique.length} articles`);

    return { ...result, articles: result.articles.slice(0, limit) };
  }

  // ─── Rate Overrides ───

  /**
   * Get any live tariff rate overrides.
   * These are changes detected since the static baseline was compiled.
   */
  async getRateOverrides() {
    const cached = await cacheService.get(CACHE_KEYS.tariffUpdates);
    if (cached) return cached;

    // Return current in-memory overrides
    const result = {
      overrides: this.rateOverrides,
      lastChecked: new Date().toISOString(),
    };

    await cacheService.set(CACHE_KEYS.tariffUpdates, result, CACHE_TTL.tariffUpdates);
    return result;
  }

  /**
   * Apply a tariff rate override (called when new tariff changes are detected)
   */
  applyOverride(country, { universal, goods, effectiveDate, source }) {
    this.rateOverrides[country] = {
      ...(this.rateOverrides[country] || {}),
      ...(universal != null ? { universal } : {}),
      goods: {
        ...(this.rateOverrides[country]?.goods || {}),
        ...(goods || {}),
      },
      effectiveDate: effectiveDate || new Date().toISOString(),
      source: source || 'manual',
      updatedAt: new Date().toISOString(),
    };
    // Bust cache so next request picks up the change
    cacheService.del(CACHE_KEYS.tariffUpdates).catch(() => {});
  }

  // ─── Combined endpoint ───

  /**
   * Get all live tariff data in one call
   */
  async getLiveData() {
    const [news, overrides, fedRegister] = await Promise.all([
      this.getTariffNews(20),
      this.getRateOverrides(),
      this.getFederalRegisterDocs().catch(err => {
        console.error('[Tariff] Federal Register fetch failed:', err.message);
        return { documents: [], total: 0 };
      }),
    ]);

    return {
      articles: news?.articles || [],
      newsFetchedAt: news?.fetchedAt || null,
      overrides: overrides?.overrides || {},
      lastChecked: overrides?.lastChecked || null,
      federalRegister: {
        documents: fedRegister?.documents || [],
        total: fedRegister?.total || 0,
        fetchedAt: fedRegister?.fetchedAt || null,
      },
      dataSources: [
        'GDELT Doc API',
        'Federal Register API (federalregister.gov)',
      ],
      fetchedAt: new Date().toISOString(),
    };
  }
}

export const tariffService = new TariffService();
export default tariffService;
