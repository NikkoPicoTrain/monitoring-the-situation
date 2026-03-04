/**
 * Unified News Client — 3-tier article fetcher
 *
 * Tries sources in order:
 *   1. NewsData.io  — best data (sentiment, entities), 200 credits/day free
 *   2. Google News RSS — unlimited, no API key, proven reliable
 *   3. GDELT          — last-resort fallback, rate-limited
 *
 * All tiers return the same normalized article shape:
 *   { id, title, url, source, date, summary, sentiment }
 *
 * If NewsData.io has no API key or is out of credits, it's silently skipped.
 * Services should import fetchNews() from this module instead of calling
 * individual clients directly.
 */

import { fetchNewsData } from './newsdata.client.js';
import { fetchGoogleNews } from './googleNews.client.js';
import { fetchGDELT } from './gdelt.client.js';
import { computeTone, toneToSentiment } from '../utils/sentiment.js';

/**
 * Fetch articles through the 3-tier chain.
 *
 * @param {string} query - Search query
 * @param {object} [opts]
 * @param {number} [opts.maxResults=25] - Max articles to return
 * @param {string} [opts.timespan='7d'] - Time window (Google News / GDELT)
 * @param {string} [opts.language='en'] - Language filter (NewsData.io)
 * @param {string} [opts.caller='unknown'] - Service name for logging
 * @returns {Promise<Array>} - Normalized article array
 */
export async function fetchNews(query, opts = {}) {
  const {
    maxResults = 25,
    timespan = '7d',
    language = 'en',
    caller = 'unknown',
  } = opts;

  const shortQuery = query.substring(0, 50);

  // ── Tier 1: NewsData.io ──
  try {
    const articles = await fetchNewsData(query, { maxResults, language, caller });
    if (articles.length > 0) {
      console.log(`[News:${caller}] Tier1 (NewsData) returned ${articles.length} articles for "${shortQuery}"`);
      return articles;
    }
  } catch (err) {
    console.warn(`[News:${caller}] Tier1 (NewsData) error: ${err.message}`);
  }

  // ── Tier 2: Google News RSS ──
  try {
    const articles = await fetchGoogleNews(query, { maxResults, timespan, caller });
    if (articles.length > 0) {
      console.log(`[News:${caller}] Tier2 (GoogleNews) returned ${articles.length} articles for "${shortQuery}"`);
      // Enrich with local sentiment (Google News has no sentiment)
      return articles.map(a => ({
        ...a,
        sentiment: a.sentiment || toneToSentiment(computeTone(a.title || '')),
      }));
    }
    console.warn(`[News:${caller}] Tier2 (GoogleNews) returned 0 articles for "${shortQuery}"`);
  } catch (err) {
    console.warn(`[News:${caller}] Tier2 (GoogleNews) error: ${err.message}`);
  }

  // ── Tier 3: GDELT fallback ──
  try {
    const articles = await fetchGDELT(query, {
      maxRecords: maxResults,
      timespan,
      caller,
    });
    if (Array.isArray(articles) && articles.length > 0) {
      console.log(`[News:${caller}] Tier3 (GDELT) returned ${articles.length} articles for "${shortQuery}"`);
      return articles.map(a => ({
        id: a.id || `gdelt-${a.url || a.title}`,
        title: a.title || '',
        url: a.url || '',
        source: a.source || '',
        date: a.date || '',
        summary: '',
        image: a.image || null,
        language: a.language || null,
        sourcecountry: a.sourcecountry || null,
        sentiment: toneToSentiment(computeTone(a.title || '')),
      }));
    }
  } catch (err) {
    console.warn(`[News:${caller}] Tier3 (GDELT) error: ${err.message}`);
  }

  console.warn(`[News:${caller}] All tiers returned 0 articles for "${shortQuery}"`);
  return [];
}

/**
 * Convenience: fetch articles and compute aggregate tone.
 * Returns { articles, avgTone, articleCount, sentiment }.
 */
export async function fetchNewsWithTone(query, opts = {}) {
  const articles = await fetchNews(query, opts);
  const articleCount = articles.length;

  if (articleCount === 0) {
    return { articles: [], avgTone: 0, articleCount: 0, sentiment: 'neutral' };
  }

  const avgTone = computeTone(articles.map(a => a.title).join(' '));
  const sentiment = toneToSentiment(avgTone);

  return { articles, avgTone, articleCount, sentiment };
}

export default { fetchNews, fetchNewsWithTone };
