/**
 * Google News RSS Client — resilient, rate-limited wrapper
 *
 * Uses native fetch + simple XML parsing as primary method,
 * with rss-parser as fallback. No circuit breaker — Google News
 * RSS is highly available and doesn't rate-limit aggressively.
 *
 * Returns: { id, title, url, source, date, summary }
 */

let Parser;
try {
  const mod = await import('rss-parser');
  Parser = mod.default || mod;
} catch {
  // rss-parser not available, will use fetch fallback only
}

// ── Config ───────────────────────────────────────────────────────────────
const IS_DEV = (process.env.NODE_ENV || 'development') !== 'production';
const MAX_CONCURRENT = parseInt(process.env.GNEWS_MAX_CONCURRENT || (IS_DEV ? '3' : '6'), 10);
const MIN_GAP_MS     = parseInt(process.env.GNEWS_MIN_GAP_MS     || (IS_DEV ? '400' : '200'), 10);
const FETCH_TIMEOUT  = parseInt(process.env.GNEWS_FETCH_TIMEOUT  || '12000', 10);
const DEDUP_TTL_MS   = parseInt(process.env.GNEWS_DEDUP_TTL_MS   || (IS_DEV ? '180000' : '90000'), 10);

console.log(`[GoogleNews] Mode: ${IS_DEV ? 'DEV' : 'PROD'} | concurrent=${MAX_CONCURRENT} gap=${MIN_GAP_MS}ms`);

// ── State ────────────────────────────────────────────────────────────────
let inFlight = 0;
let lastRequestTime = 0;
const pendingQueue = [];
const recentResults = new Map();

let rssParser = null;
try {
  if (Parser) rssParser = new Parser({ timeout: FETCH_TIMEOUT, headers: { 'User-Agent': 'Mozilla/5.0' } });
} catch { /* ignore */ }

// ── Native XML parser (no dependencies) ─────────────────────────────────

function parseRSSNative(xml) {
  const items = [];
  const itemRegex = /<item>([\s\S]*?)<\/item>/gi;
  let match;
  while ((match = itemRegex.exec(xml)) !== null) {
    const block = match[1];
    const getTag = (tag) => {
      const m = block.match(new RegExp(`<${tag}[^>]*>(?:<!\\[CDATA\\[)?(.*?)(?:\\]\\]>)?<\\/${tag}>`, 's'));
      return m ? m[1].trim() : '';
    };
    items.push({
      title: getTag('title').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'"),
      link: getTag('link'),
      pubDate: getTag('pubDate'),
      content: getTag('description'),
    });
  }
  return items;
}

// ── Queue processor ──────────────────────────────────────────────────────

function processQueue() {
  if (pendingQueue.length === 0) return;
  if (inFlight >= MAX_CONCURRENT) return;

  const now = Date.now();
  const elapsed = now - lastRequestTime;
  if (elapsed < MIN_GAP_MS) {
    setTimeout(processQueue, MIN_GAP_MS - elapsed + 5);
    return;
  }

  const item = pendingQueue.shift();
  if (!item) return;

  inFlight++;
  lastRequestTime = Date.now();

  executeRSSFetch(item.rssUrl)
    .then(item.resolve)
    .catch((err) => {
      console.warn(`[GoogleNews] Queue fetch failed for ${item.rssUrl.substring(0, 80)}: ${err.message}`);
      item.resolve([]);
    })
    .finally(() => {
      inFlight--;
      setTimeout(processQueue, MIN_GAP_MS);
    });

  // Fill remaining concurrency slots
  if (inFlight < MAX_CONCURRENT && pendingQueue.length > 0) {
    setTimeout(processQueue, MIN_GAP_MS);
  }
}

async function executeRSSFetch(url) {
  const shortUrl = url.substring(0, 100);

  // Try native fetch first (more reliable, no XML parser dependency issues)
  try {
    const resp = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'application/rss+xml, application/xml, text/xml, */*',
      },
      signal: AbortSignal.timeout(FETCH_TIMEOUT),
    });
    if (resp.ok) {
      const xml = await resp.text();
      const items = parseRSSNative(xml);
      if (items.length > 0) {
        console.log(`[GoogleNews] Fetched ${items.length} items (${xml.length} bytes) from ${shortUrl}`);
        return items;
      }
      console.warn(`[GoogleNews] RSS returned OK but parsed 0 items from ${xml.length} bytes — ${shortUrl}`);
    } else {
      console.warn(`[GoogleNews] HTTP ${resp.status} from ${shortUrl}`);
    }
  } catch (err) {
    console.warn(`[GoogleNews] Native fetch error: ${err.message} — ${shortUrl}`);
  }

  // Fallback to rss-parser if available
  if (rssParser) {
    try {
      const parsed = await rssParser.parseURL(url);
      const items = parsed.items || [];
      console.log(`[GoogleNews] rss-parser fallback returned ${items.length} items — ${shortUrl}`);
      return items;
    } catch (err) {
      console.warn(`[GoogleNews] rss-parser fallback failed: ${err.message} — ${shortUrl}`);
    }
  }

  console.warn(`[GoogleNews] All fetch methods failed — ${shortUrl}`);
  return [];
}

// ── Helpers ──────────────────────────────────────────────────────────────

function extractSource(title) {
  const match = title?.match(/ - ([^-]+)$/);
  return match ? match[1].trim() : 'Google News';
}

function stripHtml(html) {
  return (html || '').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim();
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
 * No circuit breaker — Google News RSS is highly available.
 */
export async function fetchGoogleNews(query, opts = {}) {
  const {
    maxResults = 25,
    timespan = '7d',
    caller = 'unknown',
  } = opts;

  const whenParam = timespan.replace('d', 'd').replace('h', 'h');
  const rssUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(query)}+when:${whenParam}&hl=en-US&gl=US&ceid=US:en`;

  // Deduplication
  const cacheKey = `${query}|${timespan}`;
  const recent = recentResults.get(cacheKey);
  if (recent && (Date.now() - recent.time) < DEDUP_TTL_MS) {
    return recent.data.slice(0, maxResults);
  }

  return new Promise((resolve) => {
    pendingQueue.push({ rssUrl, resolve: (items) => {
      try {
        const articles = items
          .slice(0, Math.min(maxResults * 2, 100))
          .map(normalizeArticle);

        // Deduplicate by URL
        const seen = new Set();
        const unique = articles.filter(a => {
          if (seen.has(a.url)) return false;
          seen.add(a.url);
          return true;
        }).slice(0, maxResults);

        // Cache results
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

export function getGoogleNewsStats() {
  return {
    inFlight,
    queued: pendingQueue.length,
    recentCacheSize: recentResults.size,
  };
}

export default { fetchGoogleNews, getGoogleNewsStats };
