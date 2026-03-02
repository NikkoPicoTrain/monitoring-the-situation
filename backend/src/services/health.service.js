/**
 * Health & Pandemic Monitoring Service
 * Fetches disease outbreak data from WHO and health-related news.
 *
 * Sources:
 *   - WHO Disease Outbreak News (DON) JSON API (official WHO data)
 *   - NewsData.io / Google News RSS / GDELT (3-tier) for pandemic/health news
 *
 * Cache: 30 minutes (health alerts don't change minute-by-minute)
 */

import { cacheService } from './cache.service.js';
import { fetchNews } from './news.client.js';

const CACHE_KEY = 'health:combined';
const CACHE_TTL = 1800; // 30 minutes

const WHO_DON_API = 'https://www.who.int/api/hubs/diseaseoutbreaknews?$orderby=PublicationDate%20desc&$top=30';

const HEALTH_QUERIES = [
  'H5N1 bird flu pandemic human transmission',
  'WHO disease outbreak emergency declaration',
  'pandemic preparedness global health threat',
  'drug shortage hospital crisis',
];

// Diseases considered high-severity when detected in DON reports
const CRITICAL_DISEASES = new Set([
  'ebola', 'marburg', 'nipah', 'plague', 'mers', 'sars',
]);
const ELEVATED_DISEASES = new Set([
  'h5n1', 'h7n9', 'bird flu', 'avian influenza', 'cholera',
  'mpox', 'monkeypox', 'yellow fever', 'lassa', 'dengue',
]);

class HealthService {
  async getCombinedData() {
    const cached = await cacheService.get(CACHE_KEY);
    if (cached) return cached;

    console.log('[Health] Fetching health & pandemic data...');

    const [whoResult, newsResult] = await Promise.allSettled([
      this.fetchWHOOutbreaks(),
      this.fetchHealthArticles(),
    ]);

    const outbreaks = whoResult.status === 'fulfilled' ? whoResult.value : [];
    const news = newsResult.status === 'fulfilled' ? newsResult.value : [];

    // Compute threat-level counts
    let criticalThreats = 0;
    let elevatedThreats = 0;
    let monitoringThreats = 0;
    for (const o of outbreaks) {
      if (o.threatLevel === 'critical') criticalThreats++;
      else if (o.threatLevel === 'elevated') elevatedThreats++;
      else monitoringThreats++;
    }

    // Top threats = unique diseases from critical + elevated outbreaks
    const topThreats = [
      ...new Set(
        outbreaks
          .filter(o => o.threatLevel === 'critical' || o.threatLevel === 'elevated')
          .map(o => o.disease)
      ),
    ].slice(0, 5);

    const result = {
      outbreaks,
      news,
      summary: {
        totalOutbreaks: outbreaks.length,
        totalArticles: news.length,
        criticalThreats,
        elevatedThreats,
        monitoringThreats,
        topThreats,
      },
      dataSource: {
        outbreaks: 'WHO Disease Outbreak News API',
        articles: 'NewsData.io / Google News RSS / GDELT (3-tier)',
      },
      lastUpdated: new Date().toISOString(),
    };

    await cacheService.set(CACHE_KEY, result, CACHE_TTL);
    console.log(`[Health] ${outbreaks.length} outbreaks, ${news.length} news articles`);

    return result;
  }

  async fetchWHOOutbreaks() {
    try {
      const resp = await fetch(WHO_DON_API, {
        headers: { 'User-Agent': 'HealthMonitor/1.0', Accept: 'application/json' },
        signal: AbortSignal.timeout(15000),
      });
      if (!resp.ok) throw new Error(`WHO API HTTP ${resp.status}`);
      const data = await resp.json();
      const items = data.value || [];

      return items.map((item, i) => {
        const title = item.UseOverrideTitle ? item.OverrideTitle : item.Title || '';
        const disease = this.extractDisease(title);
        const region = this.extractRegion(title);
        const summary = (item.Summary || '')
          .replace(/<[^>]*>/g, '')
          .substring(0, 400);

        return {
          id: item.DonId || `who-${i}`,
          title,
          link: item.ItemDefaultUrl
            ? `https://www.who.int${item.ItemDefaultUrl}`
            : `https://www.who.int/emergencies/disease-outbreak-news/item/${item.UrlName || item.DonId}`,
          summary,
          publishedAt: item.PublicationDate || new Date().toISOString(),
          source: 'WHO',
          type: 'outbreak',
          disease,
          region,
          threatLevel: this.assessThreatLevel(disease, summary),
        };
      });
    } catch (err) {
      console.error('[Health] WHO DON fetch error:', err.message);
      return [];
    }
  }

  async fetchHealthArticles() {
    const allArticles = [];

    const results = await Promise.allSettled(
      HEALTH_QUERIES.map(query =>
        fetchNews(query, { maxResults: 25, timespan: '7d', caller: 'Health' })
      )
    );

    results.forEach(r => {
      if (r.status === 'fulfilled') allArticles.push(...r.value);
    });

    // Deduplicate by URL
    const seen = new Set();
    return allArticles
      .filter(article => {
        if (seen.has(article.url)) return false;
        seen.add(article.url);
        return true;
      })
      .slice(0, 50)
      .map((a, i) => ({
        id: a.id || `health-news-${i}`,
        title: a.title || '',
        link: a.url || '',
        summary: a.summary || '',
        publishedAt: a.date || new Date().toISOString(),
        source: a.source || 'News',
      }));
  }

  assessThreatLevel(disease, summary) {
    const lower = disease.toLowerCase();
    if (CRITICAL_DISEASES.has(lower)) return 'critical';
    if (ELEVATED_DISEASES.has(lower)) return 'elevated';

    // Check summary text for severity signals
    const summaryLower = (summary || '').toLowerCase();
    if (summaryLower.includes('death') || summaryLower.includes('fatal') || summaryLower.includes('emergency')) {
      return 'elevated';
    }
    return 'monitoring';
  }

  extractDisease(title) {
    const diseases = [
      'H5N1', 'H7N9', 'bird flu', 'avian influenza', 'COVID', 'SARS',
      'Ebola', 'Marburg', 'mpox', 'monkeypox', 'cholera', 'dengue',
      'Zika', 'malaria', 'measles', 'polio', 'plague', 'Nipah',
      'Lassa', 'MERS', 'yellow fever', 'typhoid', 'hepatitis',
    ];
    const lower = title.toLowerCase();
    for (const d of diseases) {
      if (lower.includes(d.toLowerCase())) return d;
    }
    return 'Other';
  }

  extractRegion(title) {
    const regions = {
      Africa: ['africa', 'congo', 'nigeria', 'kenya', 'sudan', 'ethiopia', 'ghana', 'tanzania', 'uganda', 'mozambique', 'cameroon', 'mali', 'niger', 'zambia', 'zimbabwe', 'south africa'],
      'Middle East': ['iran', 'iraq', 'syria', 'yemen', 'saudi', 'jordan', 'lebanon', 'qatar', 'oman', 'kuwait'],
      Asia: ['china', 'india', 'indonesia', 'bangladesh', 'vietnam', 'thailand', 'myanmar', 'japan', 'korea', 'philippines', 'pakistan', 'cambodia', 'nepal'],
      Europe: ['europe', 'france', 'germany', 'united kingdom', 'italy', 'spain', 'poland', 'romania', 'ukraine'],
      Americas: ['brazil', 'mexico', 'usa', 'united states', 'colombia', 'argentina', 'peru', 'chile', 'canada'],
    };
    const lower = title.toLowerCase();
    for (const [region, keywords] of Object.entries(regions)) {
      if (keywords.some(k => lower.includes(k))) return region;
    }
    return 'Global';
  }
}

export const healthService = new HealthService();
export default healthService;
