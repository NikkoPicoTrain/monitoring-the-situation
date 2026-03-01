/**
 * Election News Service
 * Fetches live election-related news via Google News RSS (primary)
 * with GDELT as fallback.
 * Provides per-state election coverage, candidate mentions, and trending topics.
 *
 * Refreshes every 10 minutes. Cache TTL: 600s.
 */

import { cacheService } from './cache.service.js';
import { fetchGoogleNews } from './googleNews.client.js';
import { fetchGDELTRaw } from './gdelt.client.js';
import { computeTone } from '../utils/sentiment.js';

const GDELT_BASE = 'https://api.gdeltproject.org/api/v2/doc/doc';
const CACHE_KEY_PREFIX = 'election-news';
const CACHE_TTL = 600; // 10 minutes

// Key Senate battleground states to track
const BATTLEGROUND_STATES = [
  'Maine', 'Michigan', 'North Carolina', 'Ohio', 'Texas', 'Georgia',
  'Arizona', 'Nevada', 'New Hampshire', 'Iowa', 'Alaska', 'Minnesota',
  'Nebraska', 'Pennsylvania', 'Wisconsin', 'Florida', 'Colorado', 'Virginia',
];

// Senate candidates to track (most competitive races)
const KEY_CANDIDATES = {
  'Maine': ['Susan Collins', 'Janet Mills'],
  'Michigan': ['Mike Rogers', 'Mallory McMorrow', 'Haley Stevens'],
  'North Carolina': ['Roy Cooper', 'Michael Whatley'],
  'Ohio': ['Jon Husted', 'Sherrod Brown'],
  'Texas': ['Ken Paxton', 'John Cornyn', 'Jasmine Crockett'],
  'Georgia': ['Jon Ossoff', 'Buddy Carter'],
  'Arizona': ['Katie Hobbs'],
  'Iowa': ['Ashley Hinson', 'Zach Wahls'],
  'Alaska': ['Dan Sullivan', 'Mary Peltola'],
  'Minnesota': ['Peggy Flanagan', 'Michele Tafoya'],
  'Florida': ['Ashley Moody', 'Alexander Vindman'],
  'New Hampshire': ['Maggie Goodlander', 'Chuck Morse'],
  'Nebraska': ['Pete Ricketts', 'Dan Osborn'],
};

class ElectionNewsService {
  constructor() {
    this._memCache = {};
    this._memCacheTime = {};
  }

  /**
   * Fetch articles: Google News RSS primary, GDELT fallback.
   */
  async _fetchArticles(query, maxResults = 20, timespan = '14d') {
    let articles = await fetchGoogleNews(query, {
      maxResults,
      timespan,
      caller: 'ElectionNews',
    });

    // Fallback to GDELT
    if (articles.length === 0) {
      try {
        const params = new URLSearchParams({
          query: `${query} sourcelang:english`,
          mode: 'ArtList',
          maxrecords: String(maxResults),
          timespan,
          format: 'json',
          sort: 'DateDesc',
        });
        const data = await fetchGDELTRaw(`${GDELT_BASE}?${params}`, 'ElectionNews');
        if (data?.articles) {
          articles = data.articles
            .filter(a => a.url && a.title)
            .map(a => ({
              title: a.title,
              url: a.url,
              source: a.domain || null,
              date: a.seendate ? this._parseGdeltDate(a.seendate) : null,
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
   * Fetch top election news articles.
   * Returns articles about 2026 midterms, Senate races, key candidates.
   */
  async getTopElectionNews() {
    const cacheKey = `${CACHE_KEY_PREFIX}:top`;
    const cached = await cacheService.get(cacheKey);
    if (cached) return cached;

    if (this._memCache[cacheKey] && (Date.now() - (this._memCacheTime[cacheKey] || 0)) < 10 * 60 * 1000) {
      return this._memCache[cacheKey];
    }

    const articles = await this._fetchArticles(
      '(midterm OR "2026 election" OR "senate race" OR "governor race" OR "house race") (republican OR democrat OR candidate OR poll)',
      50,
      '14d'
    );

    const parsed = this._normalizeArticles(articles);

    const result = {
      articles: parsed.slice(0, 30),
      count: parsed.length,
      fetchedAt: new Date().toISOString(),
    };

    await cacheService.set(cacheKey, result, CACHE_TTL);
    this._memCache[cacheKey] = result;
    this._memCacheTime[cacheKey] = Date.now();

    return result;
  }

  /**
   * Fetch election news for a specific state.
   */
  async getStateElectionNews(stateName) {
    if (!stateName) return null;

    const cacheKey = `${CACHE_KEY_PREFIX}:state:${stateName}`;
    const cached = await cacheService.get(cacheKey);
    if (cached) return cached;

    if (this._memCache[cacheKey] && (Date.now() - (this._memCacheTime[cacheKey] || 0)) < 10 * 60 * 1000) {
      return this._memCache[cacheKey];
    }

    // State-specific election query
    const candidates = KEY_CANDIDATES[stateName] || [];
    const candidateQuery = candidates.length > 0
      ? ` OR ${candidates.map(c => `"${c}"`).join(' OR ')}`
      : '';

    const query = `"${stateName}" election OR senate OR governor OR campaign${candidateQuery}`;

    const articles = await this._fetchArticles(query, 25, '14d');
    const parsed = this._normalizeArticles(articles);

    // Compute tone from article titles
    const tone = this._computeLocalTone(parsed);

    const result = {
      state: stateName,
      articles: parsed.slice(0, 15),
      articleCount: parsed.length,
      tone,
      fetchedAt: new Date().toISOString(),
    };

    await cacheService.set(cacheKey, result, CACHE_TTL);
    this._memCache[cacheKey] = result;
    this._memCacheTime[cacheKey] = Date.now();

    return result;
  }

  /**
   * Fetch news coverage volume for all battleground states at once.
   * Returns a map of state -> { articleCount, topArticle }
   */
  async getBattlegroundOverview() {
    const cacheKey = `${CACHE_KEY_PREFIX}:battleground`;
    const cached = await cacheService.get(cacheKey);
    if (cached) return cached;

    if (this._memCache[cacheKey] && (Date.now() - (this._memCacheTime[cacheKey] || 0)) < 10 * 60 * 1000) {
      return this._memCache[cacheKey];
    }

    // Batch fetch — 3 states at a time
    const results = {};
    const batches = [];
    for (let i = 0; i < BATTLEGROUND_STATES.length; i += 3) {
      batches.push(BATTLEGROUND_STATES.slice(i, i + 3));
    }

    for (const batch of batches) {
      const promises = batch.map(async (state) => {
        const query = `"${state}" election OR senate OR governor OR campaign OR candidate`;
        const articles = await this._fetchArticles(query, 10, '7d');
        const parsed = this._normalizeArticles(articles);

        results[state] = {
          articleCount: parsed.length,
          topArticle: parsed[0] || null,
        };
      });

      await Promise.allSettled(promises);
      await new Promise(r => setTimeout(r, 100));
    }

    const result = {
      states: results,
      battlegroundStates: BATTLEGROUND_STATES,
      fetchedAt: new Date().toISOString(),
    };

    await cacheService.set(cacheKey, result, CACHE_TTL);
    this._memCache[cacheKey] = result;
    this._memCacheTime[cacheKey] = Date.now();

    return result;
  }

  /**
   * Normalize articles from either Google News RSS or GDELT into uniform shape.
   */
  _normalizeArticles(articles) {
    if (!Array.isArray(articles)) return [];

    return articles
      .filter(a => (a.url || a.link) && a.title)
      .map(a => ({
        title: a.title,
        url: a.url || a.link,
        source: a.source || a.domain || null,
        date: a.date || null,
        image: a.image || null,
        language: a.language || 'English',
        sourceCountry: a.sourceCountry || null,
      }))
      .filter((a, i, arr) => {
        // Deduplicate by URL
        const seen = new Set();
        for (let j = 0; j < i; j++) {
          seen.add(arr[j].url);
        }
        return !seen.has(a.url);
      });
  }

  /**
   * Compute local tone analysis from article titles.
   * Replaces GDELT TimelineTone with keyword-based sentiment.
   */
  _computeLocalTone(articles) {
    if (!articles || articles.length === 0) return null;

    const avgTone = computeTone(articles.map(a => a.title).join(' '));
    const recentTone = articles.length >= 3
      ? computeTone(articles.slice(0, 3).map(a => a.title).join(' '))
      : avgTone;

    const trend = Math.abs(recentTone - avgTone) < 0.5 ? 'stable'
      : recentTone > avgTone ? 'improving' : 'declining';

    return {
      avgTone,
      recentTone,
      trend,
      points: [], // No time-series data from RSS — frontend handles gracefully
    };
  }

  _parseGdeltDate(dateStr) {
    if (!dateStr || dateStr.length < 8) return null;
    const y = dateStr.slice(0, 4);
    const m = dateStr.slice(4, 6);
    const d = dateStr.slice(6, 8);
    return `${y}-${m}-${d}`;
  }
}

export const electionNewsService = new ElectionNewsService();
export default electionNewsService;
