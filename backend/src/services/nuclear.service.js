/**
 * Nuclear News Monitoring Service + Blast Simulator Support
 * Fetches nuclear-related articles from GDELT and returns raw article data
 * with GDELT tone scores. Also provides weapon yield data and population
 * estimates for the nuclear blast simulator.
 *
 * Data sources:
 *   - GDELT Project API (article feeds with tone metadata)
 *   - NUCLEAR_STATES reference data
 *   - GeoNames API (population data for blast simulator)
 *
 * API: https://api.gdeltproject.org/api/v2/doc/doc (no key required)
 * Cache: 30 minutes
 */

import { cacheService } from './cache.service.js';
import { fetchNews } from './news.client.js';
import { computeTone } from '../utils/sentiment.js';

const CACHE_KEY = 'nuclear:combined';
const CACHE_TTL = 1800; // 30 minutes
const POP_CACHE_TTL = 3600; // 1 hour for population queries

const GEONAMES_USERNAME = process.env.GEONAMES_USERNAME || 'demo';

/**
 * Publicly documented weapon yields from FAS/SIPRI open sources.
 * Served via API so the frontend has no hardcoded data.
 */
const WEAPON_YIELDS = [
  { name: 'Little Boy (Hiroshima)', yieldKt: 15, country: 'US' },
  { name: 'Fat Man (Nagasaki)', yieldKt: 21, country: 'US' },
  { name: 'B61-12 (low yield)', yieldKt: 0.3, country: 'US' },
  { name: 'B61-12 (max yield)', yieldKt: 50, country: 'US' },
  { name: 'W76-1 (Trident II)', yieldKt: 100, country: 'US' },
  { name: 'W88 (Trident II)', yieldKt: 455, country: 'US' },
  { name: 'W87 (Minuteman III)', yieldKt: 300, country: 'US' },
  { name: 'Topol-M (SS-27)', yieldKt: 800, country: 'RU' },
  { name: 'RS-28 Sarmat (SS-X-30)', yieldKt: 800, country: 'RU' },
  { name: 'R-36M2 Satan (SS-18)', yieldKt: 20000, country: 'RU' },
  { name: 'DF-41 (CSS-X-20)', yieldKt: 250, country: 'CN' },
  { name: 'DF-5B (CSS-4 Mod 3)', yieldKt: 5000, country: 'CN' },
  { name: 'Agni-V', yieldKt: 150, country: 'IN' },
  { name: 'Shaheen-III', yieldKt: 40, country: 'PK' },
  { name: 'Hwasong-15', yieldKt: 150, country: 'KP' },
  { name: 'Tsar Bomba (historic)', yieldKt: 50000, country: 'RU' },
  { name: 'Custom', yieldKt: null, country: null },
];

const NUCLEAR_QUERIES = [
  'nuclear weapon threat',
  'nuclear proliferation treaty',
  'ICBM missile test launch',
];

const NUCLEAR_STATES = [
  { name: 'United States', code: 'US', estimatedWarheads: 5500, status: 'declared' },
  { name: 'Russia', code: 'RU', estimatedWarheads: 6257, status: 'declared' },
  { name: 'China', code: 'CN', estimatedWarheads: 500, status: 'declared' },
  { name: 'United Kingdom', code: 'GB', estimatedWarheads: 225, status: 'declared' },
  { name: 'France', code: 'FR', estimatedWarheads: 290, status: 'declared' },
  { name: 'India', code: 'IN', estimatedWarheads: 172, status: 'declared' },
  { name: 'Pakistan', code: 'PK', estimatedWarheads: 170, status: 'declared' },
  { name: 'Israel', code: 'IL', estimatedWarheads: 90, status: 'undeclared' },
  { name: 'North Korea', code: 'KP', estimatedWarheads: 50, status: 'declared' },
  { name: 'Iran', code: 'IR', estimatedWarheads: 0, status: 'suspected-program' },
];

// (tone now computed locally via computeTone)

/**
 * Generate a deterministic short ID from a string.
 */
function hashString(str) {
  let hash = 0;
  for (let i = 0; i < (str || '').length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash = hash & hash;
  }
  return `nuclear-${Math.abs(hash).toString(36)}`;
}

/**
 * Check if an article mentions a given nuclear state.
 */
function mentionsState(article, state) {
  const text = `${article.title} ${article.source}`.toLowerCase();
  const searchTerms = [state.name.toLowerCase(), state.code.toLowerCase()];

  const aliases = {
    'United States': ['usa', 'u.s.', 'american', 'pentagon'],
    'Russia': ['russian', 'moscow', 'kremlin', 'putin'],
    'China': ['chinese', 'beijing', 'prc'],
    'United Kingdom': ['uk', 'british', 'britain'],
    'France': ['french', 'paris'],
    'India': ['indian', 'delhi'],
    'Pakistan': ['pakistani', 'islamabad'],
    'Israel': ['israeli', 'tel aviv'],
    'North Korea': ['pyongyang', 'dprk', 'kim jong'],
    'Iran': ['iranian', 'tehran'],
  };

  if (aliases[state.name]) {
    searchTerms.push(...aliases[state.name]);
  }

  return searchTerms.some(t => text.includes(t));
}

class NuclearService {
  async getCombinedData() {
    const cached = await cacheService.get(CACHE_KEY);
    if (cached) return cached;

    console.log('[Nuclear] Fetching nuclear-related articles...');

    const [articlesResult] = await Promise.allSettled([
      this.fetchNuclearArticles(),
    ]);

    const articles = articlesResult.status === 'fulfilled' ? articlesResult.value : [];

    // Annotate nuclear states with mention counts from raw articles
    const nuclearStates = NUCLEAR_STATES.map(state => ({
      ...state,
      mentionCount: articles.filter(a => mentionsState(a, state)).length,
    }));

    // Compute risk score from article tone
    const tones = articles.map(a => a.tone).filter(t => typeof t === 'number');
    const avgTone = tones.length > 0 ? tones.reduce((a, b) => a + b, 0) / tones.length : 0;
    // More negative tone + more articles = higher risk
    const volumeSignal = Math.min(30, articles.length * 1.5);
    const toneSignal = Math.min(50, Math.max(0, (-avgTone) * 8));
    const riskScore = Math.round(Math.min(100, Math.max(5, 20 + volumeSignal + toneSignal)));
    const riskLabel = riskScore >= 80 ? 'CRITICAL' : riskScore >= 60 ? 'HIGH' : riskScore >= 40 ? 'ELEVATED' : riskScore >= 20 ? 'GUARDED' : 'LOW';

    // Map articles to the news shape the panel expects
    const news = articles.map(a => {
      const sev = a.tone <= -4 ? 'critical' : a.tone <= -2 ? 'high' : 'medium';
      return {
        id: a.id,
        title: a.title,
        link: a.url,
        source: a.source,
        summary: '',
        severity: sev,
        publishedAt: a.date,
      };
    });

    const result = {
      riskScore,
      riskLabel,
      news,
      nuclearStates,
      weaponYields: WEAPON_YIELDS,
      summary: {
        totalArticles: articles.length,
        queriesUsed: NUCLEAR_QUERIES,
      },
      dataSource: 'NewsData.io / Google News RSS / GDELT (3-tier)',
      lastUpdated: new Date().toISOString(),
    };

    await cacheService.set(CACHE_KEY, result, CACHE_TTL);
    console.log(`[Nuclear] ${articles.length} articles fetched`);

    return result;
  }

  /**
   * Fetch nuclear-related articles via the 3-tier news client.
   * Returns articles with locally computed tone data.
   */
  async fetchNuclearArticles() {
    const allArticles = [];

    const results = await Promise.allSettled(
      NUCLEAR_QUERIES.map(async (query) => {
        try {
          const articles = await fetchNews(query, { maxResults: 15, timespan: '7d', caller: 'Nuclear' });
          return articles.map(article => ({
            id: hashString(article.url || article.title),
            title: article.title || 'Untitled',
            url: article.url || '',
            source: article.source || 'Unknown',
            sourceCountry: article.sourcecountry || 'Unknown',
            date: article.date || null,
            language: article.language || 'English',
            tone: computeTone(article.title || ''),
            query,
          }));
        } catch (err) {
          console.error(`[Nuclear] Fetch error (${query}):`, err.message);
          return [];
        }
      })
    );

    results.forEach(r => {
      if (r.status === 'fulfilled') allArticles.push(...r.value);
    });

    // Deduplicate by URL and sort by date
    const seen = new Set();
    return allArticles
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .filter(article => {
        if (seen.has(article.url)) return false;
        seen.add(article.url);
        return true;
      })
      .slice(0, 30);
  }

  /**
   * Fetch population data near a coordinate using GeoNames API.
   * Returns populated places within radiusKm with distance from center.
   * @param {number} lat - Latitude
   * @param {number} lon - Longitude
   * @param {number} radiusKm - Search radius in kilometers (max 300)
   * @param {Array} zones - Blast zones with { id, label, radiusKm, fatalityRate }
   * @returns {object} Population breakdown by zone
   */
  async getPopulationEstimate(lat, lon, radiusKm, zones = []) {
    const cacheKey = `nuclear:pop:${lat.toFixed(3)}:${lon.toFixed(3)}:${radiusKm.toFixed(0)}`;
    const cached = await cacheService.get(cacheKey);
    if (cached) return this._assignToZones(cached, zones);

    const clampedRadius = Math.min(radiusKm, 300);
    const url = `http://api.geonames.org/findNearbyPlaceNameJSON?lat=${lat}&lng=${lon}&radius=${clampedRadius}&maxRows=500&cities=cities1000&username=${GEONAMES_USERNAME}`;

    console.log(`[Nuclear] Fetching population data near ${lat.toFixed(3)},${lon.toFixed(3)} r=${clampedRadius}km`);

    try {
      const response = await fetch(url);
      const data = await response.json();

      if (data.status) {
        console.error('[Nuclear] GeoNames error:', data.status.message);
        return { zones: [], totalPopulation: 0, totalEstimatedFatalities: 0, source: 'GeoNames (error)' };
      }

      const places = (data.geonames || []).map(p => ({
        name: p.name,
        population: parseInt(p.population, 10) || 0,
        lat: parseFloat(p.lat),
        lon: parseFloat(p.lng),
        distanceKm: parseFloat(p.distance) || 0,
        countryCode: p.countryCode,
      }));

      await cacheService.set(cacheKey, places, POP_CACHE_TTL);
      return this._assignToZones(places, zones);
    } catch (err) {
      console.error('[Nuclear] Population fetch error:', err.message);
      return { zones: [], totalPopulation: 0, totalEstimatedFatalities: 0, source: 'GeoNames (error)' };
    }
  }

  /**
   * Assign populated places to blast zones and compute casualties.
   */
  _assignToZones(places, zones) {
    if (!zones || zones.length === 0) {
      const totalPop = places.reduce((sum, p) => sum + p.population, 0);
      return { zones: [], totalPopulation: totalPop, totalEstimatedFatalities: 0, source: 'GeoNames', places };
    }

    // Sort zones by radius ascending so we assign each place to the smallest zone that contains it
    const sortedZones = [...zones].sort((a, b) => a.radiusKm - b.radiusKm);

    const zoneResults = sortedZones.map(z => ({
      id: z.id,
      label: z.label,
      radiusKm: z.radiusKm,
      population: 0,
      estimatedFatalities: 0,
      fatalityRate: z.fatalityRate || 0,
    }));

    for (const place of places) {
      // Find the innermost zone this place falls into
      for (let i = 0; i < sortedZones.length; i++) {
        if (place.distanceKm <= sortedZones[i].radiusKm) {
          zoneResults[i].population += place.population;
          zoneResults[i].estimatedFatalities += Math.round(place.population * (sortedZones[i].fatalityRate || 0));
          break;
        }
      }
    }

    const totalPopulation = zoneResults.reduce((s, z) => s + z.population, 0);
    const totalEstimatedFatalities = zoneResults.reduce((s, z) => s + z.estimatedFatalities, 0);

    return {
      zones: zoneResults,
      totalPopulation,
      totalEstimatedFatalities,
      source: 'GeoNames',
    };
  }
}

export const nuclearService = new NuclearService();
export default nuclearService;
