/**
 * NewsData.io Client — rate-limited, credit-aware API wrapper
 *
 * Free tier: 200 credits/day, 30/15min, 10 articles/request.
 * Sentiment included in response (positive/negative/neutral).
 * Articles delayed ~12h on free tier — still useful for background monitoring.
 *
 * Requires NEWSDATA_API_KEY env var. If not set, all calls return [].
 */

const API_BASE = 'https://newsdata.io/api/1/latest';
const API_KEY = process.env.NEWSDATA_API_KEY || '';
const FETCH_TIMEOUT = 12000;

// ── Credit tracking ──────────────────────────────────────────────────────
// Free tier: 200/day, 30 per 15-min window

const DAILY_LIMIT = parseInt(process.env.NEWSDATA_DAILY_LIMIT || '180', 10); // conservative
const WINDOW_LIMIT = 28; // stay under 30 per 15 min
const WINDOW_MS = 15 * 60 * 1000;

let dailyCreditsUsed = 0;
let dailyResetTime = Date.now() + 24 * 60 * 60 * 1000;
let windowCreditsUsed = 0;
let windowResetTime = Date.now() + WINDOW_MS;

function resetIfNeeded() {
  const now = Date.now();
  if (now >= dailyResetTime) {
    dailyCreditsUsed = 0;
    dailyResetTime = now + 24 * 60 * 60 * 1000;
  }
  if (now >= windowResetTime) {
    windowCreditsUsed = 0;
    windowResetTime = now + WINDOW_MS;
  }
}

function hasCredits() {
  resetIfNeeded();
  return dailyCreditsUsed < DAILY_LIMIT && windowCreditsUsed < WINDOW_LIMIT;
}

function useCredit() {
  dailyCreditsUsed++;
  windowCreditsUsed++;
}

// ── Dedup cache ──────────────────────────────────────────────────────────
const DEDUP_TTL = 120000; // 2 min
const recentResults = new Map();

// ── Helpers ──────────────────────────────────────────────────────────────

function normalizeArticle(item) {
  return {
    id: item.article_id || `nd-${hashString(item.link || item.title)}`,
    title: item.title || '',
    url: item.link || '',
    source: item.source_id || item.source_name || 'Unknown',
    date: item.pubDate || item.pubDateTZ || new Date().toISOString(),
    summary: (item.description || '').substring(0, 300),
    image: item.image_url || null,
    language: item.language || null,
    sourcecountry: item.country?.[0] || null,
    sentiment: item.sentiment || null,
    sentimentStats: item.sentiment_stats || null,
  };
}

function hashString(str) {
  let hash = 0;
  for (let i = 0; i < (str || '').length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash = hash & hash;
  }
  return Math.abs(hash).toString(36);
}

// ── Public API ───────────────────────────────────────────────────────────

/**
 * Fetch articles from NewsData.io with credit tracking.
 *
 * @param {string} query - Search query (max 100 chars on free tier)
 * @param {object} [opts]
 * @param {number} [opts.maxResults=10] - Max articles (free tier: 10 per request)
 * @param {string} [opts.language='en'] - Language filter
 * @param {string} [opts.caller='unknown'] - Service name for logging
 * @returns {Promise<Array>} - Normalized article array, or [] if unavailable
 */
export async function fetchNewsData(query, opts = {}) {
  const {
    maxResults = 10,
    language = 'en',
    caller = 'unknown',
  } = opts;

  // No API key → skip silently
  if (!API_KEY) return [];

  // No credits → skip silently
  if (!hasCredits()) return [];

  // Truncate query to 100 chars (free tier limit)
  const truncatedQuery = query.substring(0, 100);

  // Dedup check
  const cacheKey = `${truncatedQuery}|${language}`;
  const recent = recentResults.get(cacheKey);
  if (recent && (Date.now() - recent.time) < DEDUP_TTL) {
    return recent.data.slice(0, maxResults);
  }

  try {
    const params = new URLSearchParams({
      apikey: API_KEY,
      q: truncatedQuery,
      language,
    });

    const resp = await fetch(`${API_BASE}?${params}`, {
      signal: AbortSignal.timeout(FETCH_TIMEOUT),
      headers: { 'Accept': 'application/json' },
    });

    useCredit();

    if (!resp.ok) {
      if (resp.status === 429) {
        console.warn(`[NewsData:${caller}] Rate limited — skipping to next tier`);
      } else {
        console.warn(`[NewsData:${caller}] HTTP ${resp.status}`);
      }
      return [];
    }

    const data = await resp.json();

    if (data.status !== 'success' || !Array.isArray(data.results)) {
      return [];
    }

    const articles = data.results
      .slice(0, maxResults)
      .map(normalizeArticle);

    // Cache successful results
    if (articles.length > 0) {
      recentResults.set(cacheKey, { data: articles, time: Date.now() });
      if (recentResults.size > 200) {
        const cutoff = Date.now() - DEDUP_TTL;
        for (const [k, v] of recentResults) {
          if (v.time < cutoff) recentResults.delete(k);
        }
      }
    }

    return articles;
  } catch (err) {
    if (err.name === 'TimeoutError' || err.name === 'AbortError') {
      console.warn(`[NewsData:${caller}] Request timed out`);
    } else {
      console.warn(`[NewsData:${caller}] Fetch error: ${err.message}`);
    }
    return [];
  }
}

/**
 * Get credit usage stats (for diagnostics).
 */
export function getNewsDataStats() {
  resetIfNeeded();
  return {
    hasApiKey: !!API_KEY,
    dailyCreditsUsed,
    dailyLimit: DAILY_LIMIT,
    windowCreditsUsed,
    windowLimit: WINDOW_LIMIT,
    creditsAvailable: hasCredits(),
  };
}

export default { fetchNewsData, getNewsDataStats };
