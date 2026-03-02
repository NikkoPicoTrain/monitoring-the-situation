/**
 * Narrative & Tone Tracking Service
 *
 * Tracks global narratives using Google News RSS (primary) with GDELT fallback.
 * Returns average tone, article count, and tone distribution per topic.
 * Tone computed locally from article titles using keyword-based sentiment.
 *
 * Data sources:
 *   - Google News RSS (primary)
 *   - GDELT Project (fallback)
 *   - Local sentiment analysis (replaces GDELT ToneChart)
 */

import { cacheService } from './cache.service.js';
import { fetchGoogleNews } from './googleNews.client.js';
import { fetchGDELTRaw } from './gdelt.client.js';
import { computeTone, toneToSentiment } from '../utils/sentiment.js';

const CACHE_TTL = 600; // 10 minutes

const GDELT_BASE = 'https://api.gdeltproject.org/api/v2/doc/doc';

// ─── Tracked geopolitical narratives ───────────────────────────────────────────

const TRACKED_TOPICS = [
  { query: 'Ukraine Russia war',        label: 'Ukraine-Russia War' },
  { query: 'China Taiwan',              label: 'China-Taiwan Tensions' },
  { query: 'Israel Palestine',          label: 'Israel-Palestine Conflict' },
  { query: 'North Korea nuclear',       label: 'North Korea Nuclear Program' },
  { query: 'Iran sanctions',            label: 'Iran Sanctions' },
  { query: 'NATO expansion',            label: 'NATO Expansion' },
  { query: 'climate crisis',            label: 'Climate Crisis' },
  { query: 'AI regulation',             label: 'AI Regulation' },
  { query: 'global economy recession',  label: 'Global Economic Recession' },
  { query: 'Sudan conflict',            label: 'Sudan Conflict' },
];

// ─── Countries for tone mapping ───────────────────────────────────────────────

const TONE_COUNTRIES = [
  // North America
  { code: 'US', name: 'United States' },
  { code: 'CA', name: 'Canada' },
  { code: 'MX', name: 'Mexico' },
  // Europe
  { code: 'GB', name: 'United Kingdom' },
  { code: 'FR', name: 'France' },
  { code: 'DE', name: 'Germany' },
  { code: 'IT', name: 'Italy' },
  { code: 'ES', name: 'Spain' },
  { code: 'PL', name: 'Poland' },
  { code: 'UA', name: 'Ukraine' },
  { code: 'NL', name: 'Netherlands' },
  { code: 'SE', name: 'Sweden' },
  // Eurasia
  { code: 'RU', name: 'Russia' },
  { code: 'TR', name: 'Turkey' },
  // Middle East
  { code: 'IL', name: 'Israel' },
  { code: 'SA', name: 'Saudi Arabia' },
  { code: 'IR', name: 'Iran' },
  { code: 'AE', name: 'UAE' },
  { code: 'QA', name: 'Qatar' },
  // Asia
  { code: 'CN', name: 'China' },
  { code: 'JP', name: 'Japan' },
  { code: 'IN', name: 'India' },
  { code: 'KR', name: 'South Korea' },
  { code: 'PK', name: 'Pakistan' },
  { code: 'ID', name: 'Indonesia' },
  { code: 'PH', name: 'Philippines' },
  // Africa
  { code: 'NG', name: 'Nigeria' },
  { code: 'ZA', name: 'South Africa' },
  { code: 'EG', name: 'Egypt' },
  { code: 'KE', name: 'Kenya' },
  { code: 'ET', name: 'Ethiopia' },
  // South America
  { code: 'BR', name: 'Brazil' },
  { code: 'AR', name: 'Argentina' },
  { code: 'CO', name: 'Colombia' },
  // Oceania
  { code: 'AU', name: 'Australia' },
  { code: 'NZ', name: 'New Zealand' },
];

// Countries used for cross-country tone comparison
const COMPARISON_SOURCES = ['US', 'GB', 'RU', 'CN', 'IN'];

// ─── Helpers ───────────────────────────────────────────────────────────────────

/**
 * Fetch articles from Google News RSS with GDELT fallback.
 */
async function fetchArticles(query, maxResults = 50, timespan = '7d') {
  let articles = await fetchGoogleNews(query, {
    maxResults,
    timespan,
    caller: 'Narrative',
  });

  // Fallback: GDELT ArtList
  if (articles.length === 0) {
    try {
      const params = new URLSearchParams({
        query, mode: 'ArtList', maxrecords: String(maxResults),
        timespan, format: 'json', sort: 'DateDesc',
      });
      const data = await fetchGDELTRaw(`${GDELT_BASE}?${params}`, 'Narrative');
      if (data?.articles) {
        articles = data.articles
          .filter(a => a.url && a.title)
          .map(a => ({
            title: a.title || 'Untitled',
            url: a.url || '',
            source: a.domain || a.sourcecountry || 'Unknown',
            date: a.seendate || null,
            summary: '',
          }));
      }
    } catch {
      // GDELT fallback failed
    }
  }

  return articles;
}

/**
 * Build tone distribution from article titles.
 * Mimics GDELT's ToneChart histogram format: { bin, count }
 */
function buildToneDistribution(articles) {
  if (!articles || articles.length === 0) return [];

  const bins = {};
  for (const a of articles) {
    const tone = computeTone(a.title || '');
    const bin = Math.round(tone); // integer bins
    bins[bin] = (bins[bin] || 0) + 1;
  }

  return Object.entries(bins)
    .map(([bin, count]) => ({ bin: parseInt(bin), count }))
    .sort((a, b) => a.bin - b.bin);
}

/**
 * Hash a string into a short deterministic id.
 */
function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash = hash & hash;
  }
  return `nar-${Math.abs(hash).toString(36)}`;
}

// ─── Service class ─────────────────────────────────────────────────────────────

class NarrativeService {
  constructor() {
    this.lastFetchTime = null;
    this.lastError = null;
  }

  // ─── 1. Fetch Narrative Tone ─────────────────────────────────────────────────

  /**
   * Fetch tone data for a given topic.
   * Returns { avgTone, totalArticles, toneDistribution, toneHistory }
   */
  async fetchNarrativeTone(topic) {
    const cacheKey = `narrative:tone:${topic.replace(/\s+/g, '_').toLowerCase()}`;
    const cached = await cacheService.get(cacheKey);
    if (cached) return cached;

    console.log(`[Narrative] Fetching tone for "${topic}"...`);

    const articles = await fetchArticles(topic, 100, '30d');

    const avgTone = articles.length > 0
      ? computeTone(articles.map(a => a.title).join(' '))
      : 0;
    const totalArticles = articles.length;
    const toneDistribution = buildToneDistribution(articles);
    const toneHistory = []; // No time-series from RSS

    const result = { avgTone, totalArticles, toneDistribution, toneHistory };
    await cacheService.set(cacheKey, result, CACHE_TTL);
    return result;
  }

  // ─── 2. Fetch Top Narratives ─────────────────────────────────────────────────

  /**
   * Query for tone data across all tracked topics.
   * For each topic: average tone, article count, tone distribution, top articles.
   */
  async fetchTopNarratives() {
    const cacheKey = 'narrative:top_narratives';
    const cached = await cacheService.get(cacheKey);
    if (cached) return cached;

    console.log('[Narrative] Fetching top narratives across tracked topics...');

    const narrativePromises = TRACKED_TOPICS.map(async (topicDef) => {
      try {
        const articles = await fetchArticles(topicDef.query, 50, '7d');

        const avgTone = articles.length > 0
          ? computeTone(articles.map(a => a.title).join(' '))
          : 0;

        const articleCount = articles.length;
        const toneDistribution = buildToneDistribution(articles);

        const topArticles = articles
          .slice(0, 5)
          .map((a) => ({
            title: a.title,
            url: a.url,
            source: a.source,
            date: a.date,
          }));

        return {
          id: hashString(topicDef.query),
          topic: topicDef.query,
          label: topicDef.label,
          articleCount,
          avgTone,
          toneDistribution,
          toneHistory: [],
          volumeHistory: [],
          topArticles,
        };
      } catch (err) {
        console.error(`[Narrative] Error processing topic "${topicDef.query}":`, err.message);
        return {
          id: hashString(topicDef.query),
          topic: topicDef.query,
          label: topicDef.label,
          articleCount: 0,
          avgTone: 0,
          toneDistribution: [],
          toneHistory: [],
          volumeHistory: [],
          topArticles: [],
          error: err.message,
        };
      }
    });

    const results = await Promise.allSettled(narrativePromises);
    const narratives = results
      .filter((r) => r.status === 'fulfilled' && r.value)
      .map((r) => r.value)
      .sort((a, b) => b.articleCount - a.articleCount);

    console.log(`[Narrative] Fetched ${narratives.length} narratives`);
    await cacheService.set(cacheKey, narratives, CACHE_TTL);
    return narratives;
  }

  // ─── 3. Fetch Tone by Country ──────────────────────────────────────────

  /**
   * Fetch tone data per source country.
   * Uses country name as search context to approximate per-country tone.
   */
  async fetchToneByCountry() {
    const cacheKey = 'narrative:tone_by_country';
    const cached = await cacheService.get(cacheKey);
    if (cached) return cached;

    console.log('[Narrative] Fetching tone by country...');

    const batchSize = 6;
    const toneMap = {};

    for (let i = 0; i < TONE_COUNTRIES.length; i += batchSize) {
      const batch = TONE_COUNTRIES.slice(i, i + batchSize);

      const batchPromises = batch.map(async (country) => {
        try {
          // Use country name as search context for general news tone
          const articles = await fetchArticles(
            `${country.name} news politics`,
            50,
            '14d'
          );

          const avgTone = articles.length > 0
            ? computeTone(articles.map(a => a.title).join(' '))
            : 0;

          return {
            code: country.code,
            name: country.name,
            avgTone,
            articleCount: articles.length,
            toneHistory: [],
          };
        } catch (err) {
          console.warn(`[Narrative] Error fetching tone for ${country.code}:`, err.message);
          return {
            code: country.code,
            name: country.name,
            avgTone: 0,
            articleCount: 0,
            toneHistory: [],
            error: err.message,
          };
        }
      });

      const batchResults = await Promise.allSettled(batchPromises);
      batchResults.forEach((r) => {
        if (r.status === 'fulfilled' && r.value) {
          toneMap[r.value.code] = r.value;
        }
      });

      // Small delay between batches
      if (i + batchSize < TONE_COUNTRIES.length) {
        await new Promise((resolve) => setTimeout(resolve, 100));
      }
    }

    console.log(`[Narrative] Tone map built for ${Object.keys(toneMap).length} countries`);
    await cacheService.set(cacheKey, toneMap, CACHE_TTL);
    return toneMap;
  }

  // ─── 4. Cross-Country Tone Comparison ──────────────────────────────────

  /**
   * Compare tone for the same topic across different source countries.
   * Returns tone per country per topic.
   */
  async fetchCrossCountryTone() {
    const cacheKey = 'narrative:cross_country_tone';
    const cached = await cacheService.get(cacheKey);
    if (cached) return cached;

    console.log('[Narrative] Fetching cross-country tone comparison...');

    const topTopics = TRACKED_TOPICS.slice(0, 5);
    const comparisons = [];

    for (const topicDef of topTopics) {
      const countryTones = {};

      const sourcePromises = COMPARISON_SOURCES.map(async (countryCode) => {
        try {
          const countryName = TONE_COUNTRIES.find(c => c.code === countryCode)?.name || countryCode;
          const articles = await fetchArticles(
            `${topicDef.query} ${countryName}`,
            30,
            '14d'
          );

          const avgTone = articles.length > 0
            ? computeTone(articles.map(a => a.title).join(' '))
            : 0;

          return {
            countryCode,
            avgTone,
            articleCount: articles.length,
          };
        } catch (err) {
          console.warn(`[Narrative] Cross-country error for ${topicDef.query}/${countryCode}:`, err.message);
          return { countryCode, avgTone: 0, articleCount: 0 };
        }
      });

      const sourceResults = await Promise.allSettled(sourcePromises);
      sourceResults.forEach((r) => {
        if (r.status === 'fulfilled' && r.value) {
          countryTones[r.value.countryCode] = r.value;
        }
      });

      comparisons.push({
        id: hashString(`cross-${topicDef.query}`),
        topic: topicDef.query,
        label: topicDef.label,
        toneByCountry: countryTones,
      });
    }

    console.log(`[Narrative] Cross-country tone comparison complete for ${comparisons.length} topics`);

    await cacheService.set(cacheKey, comparisons, CACHE_TTL);
    return comparisons;
  }

  // ─── 5. Get Combined Data ────────────────────────────────────────────────────

  /**
   * Main method: calls all sub-methods and returns a combined result.
   */
  async getCombinedData() {
    const cacheKey = 'narrative:combined';
    const cached = await cacheService.get(cacheKey);
    if (cached) return cached;

    console.log('[Narrative] Building combined narrative tone data...');
    this.lastFetchTime = Date.now();

    try {
      // Use fallback topic shells if narrative fetch fails or returns empty
      const fallbackTopics = TRACKED_TOPICS.map((topicDef) => ({
        id: hashString(topicDef.query),
        topic: topicDef.query,
        label: topicDef.label,
        articleCount: 0,
        avgTone: 0,
        toneDistribution: [],
        toneHistory: [],
        volumeHistory: [],
        topArticles: [],
      }));

      const [rawNarratives, crossCountryTone, toneMap] = await Promise.all([
        this.fetchTopNarratives().catch((err) => {
          console.error('[Narrative] fetchTopNarratives failed:', err.message);
          return fallbackTopics;
        }),
        this.fetchCrossCountryTone().catch((err) => {
          console.error('[Narrative] fetchCrossCountryTone failed:', err.message);
          return [];
        }),
        this.fetchToneByCountry().catch((err) => {
          console.error('[Narrative] fetchToneByCountry failed:', err.message);
          return {};
        }),
      ]);

      // Ensure we always have the 10 topic shells
      const narratives = (rawNarratives.length > 0 ? rawNarratives : fallbackTopics).map(n => ({
        ...n,
        sentiment: n.avgTone > 1.5 ? 'positive' : n.avgTone < -1.5 ? 'negative' : 'neutral',
        momentum: n.articleCount > 10 ? 'increasing' : n.articleCount > 0 ? 'stable' : 'decreasing',
      }));

      // Compute global average tone
      const totalArticles = narratives.reduce((sum, n) => sum + n.articleCount, 0);
      const allTones = narratives.filter((n) => n.articleCount > 0).map((n) => n.avgTone);
      const avgGlobalTone = allTones.length > 0
        ? Math.round((allTones.reduce((s, t) => s + t, 0) / allTones.length) * 100) / 100
        : 0;

      // Build sentimentMap (country code → { code, name, avgTone, articleCount })
      const sentimentMap = {};
      for (const [code, entry] of Object.entries(toneMap)) {
        const tone = entry.avgTone || 0;
        sentimentMap[code] = {
          code,
          name: entry.name || code,
          avgTone: tone,
          articleCount: entry.articleCount || 0,
          sentiment: tone > 1.5 ? 'positive' : tone < -1.5 ? 'negative' : 'neutral',
        };
      }

      // Build divergences from crossCountryTone
      const divergences = crossCountryTone.map(cct => {
        const countryTones = Object.values(cct.toneByCountry || {});
        if (countryTones.length < 2) return null;
        const toneValues = countryTones.map(c => c.avgTone || 0);
        const maxTone = Math.max(...toneValues);
        const minTone = Math.min(...toneValues);
        const divergence = Math.abs(maxTone - minTone);
        const isDiverging = divergence > 3;
        return {
          id: cct.id,
          topic: cct.topic || cct.label,
          label: cct.label,
          isDiverging,
          maxDivergence: Math.round(divergence * 100) / 100,
          sources: countryTones.map(c => ({
            country: c.countryCode || c.code,
            tone: c.avgTone || 0,
            articles: c.articleCount || 0,
          })),
        };
      }).filter(Boolean);

      const divergenceCount = divergences.filter(d => d.isDiverging).length;

      const result = {
        narratives,
        sentimentMap,
        divergences,
        toneByCountry: toneMap,
        crossCountryTone,
        summary: {
          totalNarratives: narratives.length,
          totalArticles,
          avgGlobalTone,
          countriesTracked: Object.keys(toneMap).length,
          divergenceCount,
        },
        dataSource: 'Google News RSS (primary), GDELT Project API v2 (fallback)',
        updatedAt: new Date().toISOString(),
      };

      await cacheService.set(cacheKey, result, CACHE_TTL);
      this.lastError = null;

      console.log(
        `[Narrative] Combined data ready: ${narratives.length} narratives, ` +
        `${Object.keys(toneMap).length} countries, ${totalArticles} articles`
      );

      return result;
    } catch (err) {
      console.error('[Narrative] getCombinedData failed:', err.message);
      this.lastError = err.message;
      return this.getFallbackData(err.message);
    }
  }

  // ─── Fallback & Utilities ────────────────────────────────────────────────────

  getFallbackData(errorMessage) {
    const fallbackNarratives = TRACKED_TOPICS.map((topicDef) => ({
      id: hashString(topicDef.query),
      topic: topicDef.query,
      label: topicDef.label,
      articleCount: 0,
      avgTone: 0,
      toneDistribution: [],
      toneHistory: [],
      volumeHistory: [],
      topArticles: [],
      error: errorMessage || 'Data unavailable',
    }));

    return {
      narratives: fallbackNarratives,
      sentimentMap: {},
      divergences: [],
      toneByCountry: {},
      crossCountryTone: [],
      summary: {
        totalNarratives: fallbackNarratives.length,
        totalArticles: 0,
        avgGlobalTone: 0,
        countriesTracked: 0,
        divergenceCount: 0,
      },
      dataSource: 'Google News RSS (primary), GDELT Project API v2 (fallback)',
      updatedAt: new Date().toISOString(),
      error: errorMessage || 'Data temporarily unavailable',
    };
  }

  getHealthStatus() {
    return {
      service: 'NarrativeService',
      lastFetch: this.lastFetchTime ? new Date(this.lastFetchTime).toISOString() : null,
      lastError: this.lastError,
      trackedTopics: TRACKED_TOPICS.length,
      trackedCountries: TONE_COUNTRIES.length,
      comparisonSources: COMPARISON_SOURCES.length,
      cacheTtl: CACHE_TTL,
    };
  }
}

export const narrativeService = new NarrativeService();
export default narrativeService;
