/**
 * Google News RSS Client — shared, rate-limited Google News RSS wrapper
 *
 * Replaces GDELT for article fetching in migrated services.
 * Uses the same queue/rate-limit pattern as gdelt.client.js but hits
 * Google News RSS instead.
 *
 * Google News RSS practical limits: ~100 requests/hour before 429s.
 * We default to conservative settings to stay well under that.
 *
 * Returns article objects with the same shape services expect:
 *   { title, url, source, date, summary }
 */

import Parser from 'rss-parser';

// ── Config ───────────────────────────────────────────────────────────────
const IS_DEV = (process.env.NODE_ENV || 'development') !== 'production';

const MAX_CONCURRENT = parseInt(process.env.GNEWS_MAX_CONCURRENT || (IS_DEV ? '2' : '4'), 10);
const MIN_GAP_MS     = parseInt(process.env.GNEWS_MIN_GAP_MS     || (IS_DEV ? '1200' : '600'), 10);
const FETCH_TIMEOUT  = parseInt(process.env.GNEWS_FETCH_TIMEOUT  || '15000', 10);
const DEDUP_TTL_MS   = parseInt(process.env.GNEWS_DEDUP_TTL_MS   || (IS_DEV ? '120000' : '60000'), 10);
const CIRCUIT_THRESHOLD = parseInt(process.env.GNEWS_CIRCUIT_THRESHOLD || '8', 10);
const CIRCUIT_RESET_MS  = parseInt(process.env.GNEWS_CIRCUIT_RESET_MS  || '120000', 10);

console.log(`[GoogleNews] Mode: ${IS_DEV ? 'DEV' : 'PROD'} | concurrent=${MAX_CONCURRENT} gap=${MIN_GAP_MS}ms timeout=${FETCH_TIMEOUT}ms`);

// ── State ────────────────────────────────────────────────────────────────
let inFlight = 0;
let lastRequestTime = 0;
let consecutiveErrors = 0;
let circuitOpen = false;
let circuitOpenedAt = 0;
const pendingQueue = [];
const recentResults = new Map();

const rssParser = new Parser({
  timeout: FETCH_TIMEOUT,
  headers: { 'User-Agent': 'monitr/1.0 (news-aggregator)' },
});

// ── Queue processor ──────────────────────────────────────────────────────

function drainQueueWithEmpty() {
  const count = pendingQueue.length;
  while (pendingQueue.length > 0) {
    const item = pendingQueue.shift();
    item.resolve([]);
  }
  if (count > 0) {
    console.warn(`[GoogleNews] Drained ${count} queued requests with empty data`);
  }
}

function processQueue() {
  if (pendingQueue.length === 0) return;

  if (circuitOpen) {
    if (Date.now() - circuitOpenedAt > CIRCUIT_RESET_MS) {
      circuitOpen = false;
      consecutiveErrors = 0;
      console.log('[GoogleNews] Circuit breaker reset — resuming requests');
    } else {
      drainQueueWithEmpty();
      return;
    }
  }

  if (inFlight >= MAX_CONCURRENT) return;

  const now = Date.now();
  const elapsed = now - lastRequestTime;
  if (elapsed < MIN_GAP_MS) {
    setTimeout(processQueue, MIN_GAP_MS - elapsed + 10);
    return;
  }

  const item = pendingQueue.shift();
  if (!item) return;

  inFlight++;
  lastRequestTime = Date.now();

  executeRSSFetch(item.rssUrl)
    .then(item.resolve)
    .catch(() => item.resolve([]))
    .finally(() => {
      inFlight--;
      setTimeout(processQueue, MIN_GAP_MS);
    });

  if (inFlight < MAX_CONCURRENT && pendingQueue.length > 0) {
    setTimeout(processQueue, MIN_GAP_MS);
  }
}

async function executeRSSFetch(url) {
  try {
    const parsed = await rssParser.parseURL(url);
    // Success — decay error counter
    consecutiveErrors = Math.max(0, consecutiveErrors - 1);
    return parsed.items || [];
  } catch (err) {
    consecutiveErrors++;
    if (consecutiveErrors >= CIRCUIT_THRESHOLD) {
      circuitOpen = true;
      circuitOpenedAt = Date.now();
      console.warn(`[GoogleNews] Circuit breaker OPEN — ${consecutiveErrors} consecutive errors. Pausing for ${CIRCUIT_RESET_MS / 1000}s`);
      drainQueueWithEmpty();
    }
    console.warn(`[GoogleNews] RSS fetch failed: ${err.message}`);
    throw err;
  }
}

// ── Helpers ──────────────────────────────────────────────────────────────

function extractSource(title) {
  const match = title?.match(/ - ([^-]+)$/);
  return match ? match[1].trim() : 'Google News';
}

function stripHtml(html) {
  return (html || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
}

function hashString(str) {
  let hash = 0;
  for (let i = 0; i < (str || '').length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash = hash & hash;
  }
  return `gn-${Math.abs(hash).toString(36)}`;
}

function normalizeArticle(item) {
  const title = item.title || '';
  return {
    id: hashString(item.link || item.guid || title),
    title,
    url: item.link || '',
    source: extractSource(title),
    date: item.pubDate || item.isoDate || new Date().toISOString(),
    summary: stripHtml(item.contentSnippet || item.content || item.summary || '').substring(0, 300),
  };
}

// ── Public API ───────────────────────────────────────────────────────────

/**
 * Fetch articles from Google News RSS with rate limiting.
 *
 * @param {string} query - Search query
 * @param {object} [opts]
 * @param {number} [opts.maxResults=25] - Max articles to return
 * @param {string} [opts.timespan='7d'] - Time window (e.g. '7d', '14d', '30d')
 * @param {string} [opts.caller='unknown'] - Service name for logging
 * @returns {Promise<Array>} - Array of { id, title, url, source, date, summary }
 */
export async function fetchGoogleNews(query, opts = {}) {
  const {
    maxResults = 25,
    timespan = '7d',
    caller = 'unknown',
  } = opts;

  // Convert timespan to Google News "when:" parameter
  const whenParam = timespan.replace('d', 'd').replace('h', 'h');
  const rssUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(query)}+when:${whenParam}&hl=en-US&gl=US&ceid=US:en`;

  // Deduplication
  const cacheKey = `${query}|${timespan}`;
  const recent = recentResults.get(cacheKey);
  if (recent && (Date.now() - recent.time) < DEDUP_TTL_MS) {
    return recent.data.slice(0, maxResults);
  }

  // Circuit breaker fast-fail
  if (circuitOpen && (Date.now() - circuitOpenedAt) < CIRCUIT_RESET_MS) {
    return [];
  }

  return new Promise((resolve) => {
    pendingQueue.push({ rssUrl, resolve: (items) => {
      try {
        const articles = items
          .slice(0, Math.min(maxResults * 2, 100)) // fetch extra for dedup
          .map(normalizeArticle);

        // Deduplicate by URL
        const seen = new Set();
        const unique = articles.filter(a => {
          if (seen.has(a.url)) return false;
          seen.add(a.url);
          return true;
        }).slice(0, maxResults);

        // Cache successful results
        if (unique.length > 0) {
          recentResults.set(cacheKey, { data: unique, time: Date.now() });
          if (recentResults.size > 300) {
            const cutoff = Date.now() - DEDUP_TTL_MS;
            for (const [k, v] of recentResults) {
              if (v.time < cutoff) recentResults.delete(k);
            }
          }
        }

        resolve(unique);
      } catch (err) {
        console.warn(`[GoogleNews:${caller}] Parse error: ${err.message}`);
        resolve([]);
      }
    }});
    processQueue();
  });
}

/**
 * Get current queue stats (for diagnostics).
 */
export function getGoogleNewsStats() {
  return {
    inFlight,
    queued: pendingQueue.length,
    circuitOpen,
    consecutiveErrors,
    recentCacheSize: recentResults.size,
  };
}

export default { fetchGoogleNews, getGoogleNewsStats };
