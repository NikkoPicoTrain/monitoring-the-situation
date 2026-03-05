/**
 * Court Rulings & Major Legal Cases Service
 * Sources:
 *   - OYEZ API (free, no auth) — SCOTUS current term cases, oral arguments, decisions
 *   - CourtListener Atom Feeds (free, no auth) — recent opinions from SCOTUS + 5 circuit courts
 *   - SCOTUSblog RSS (free) — expert SCOTUS analysis
 *   - US Courts RSS (free) — federal judiciary news
 *   - 3-tier news (NewsData.io / Google News RSS / GDELT) — general legal news
 *   - Targeted news queries — ICC, ICJ, ECHR, WTO coverage
 *
 * All data is fetched dynamically — no hardcoded cases.
 *
 * Three-phase loading:
 *   Phase 1: OYEZ (fast, no auth) — always available
 *   Phase 2: CourtListener Atom feeds (6 courts, no auth) — parallel
 *   Phase 3: RSS feeds + international news + general legal news — 8s hard timeout
 */

import Parser from 'rss-parser';
import { cacheService } from './cache.service.js';
import { fetchNews } from './news.client.js';

const CACHE_KEY = 'court:combined';
const CACHE_TTL = 900; // 15 minutes

const OYEZ_BASE = 'https://api.oyez.org';
const FETCH_TIMEOUT = 8_000;
const DYNAMIC_TIMEOUT = 10_000;

const rssParser = new Parser({
  timeout: 8_000,
  headers: { 'User-Agent': 'monitr/1.0' },
});

// ── CourtListener free Atom feeds (no token needed) ──

const CL_FEEDS = [
  { court: 'SCOTUS',  id: 'scotus', url: 'https://www.courtlistener.com/feed/court/scotus/' },
  { court: 'DC Cir',  id: 'cadc',   url: 'https://www.courtlistener.com/feed/court/cadc/' },
  { court: '9th Cir', id: 'ca9',    url: 'https://www.courtlistener.com/feed/court/ca9/' },
  { court: '2nd Cir', id: 'ca2',    url: 'https://www.courtlistener.com/feed/court/ca2/' },
  { court: '5th Cir', id: 'ca5',    url: 'https://www.courtlistener.com/feed/court/ca5/' },
  { court: 'Fed Cir', id: 'cafc',   url: 'https://www.courtlistener.com/feed/court/cafc/' },
];

// ── International court news queries ──

const INTL_COURT_QUERIES = [
  { court: 'ICC', query: '"International Criminal Court" OR "ICC ruling" OR "ICC warrant" OR "ICC arrest"' },
  { court: 'ICJ', query: '"International Court of Justice" OR "ICJ ruling" OR "ICJ advisory opinion"' },
  { court: 'ECHR', query: '"European Court of Human Rights" OR "ECHR ruling" OR "ECHR judgment"' },
  { court: 'WTO', query: '"WTO dispute" OR "WTO ruling" OR "WTO panel report"' },
];

const GENERAL_COURT_QUERY = '"Supreme Court" OR "court ruling" OR "antitrust ruling" OR "federal court"';

// ── Helpers ──

function stripTags(html) {
  if (!html) return '';
  return html.replace(/<[^>]*>/g, '').replace(/&[a-z]+;/gi, ' ').trim();
}

function unixToISO(ts) {
  if (!ts) return null;
  return new Date(ts * 1000).toISOString().split('T')[0];
}

function getCurrentTerm() {
  const now = new Date();
  return now.getMonth() >= 9 ? now.getFullYear() : now.getFullYear() - 1;
}

function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash).toString(36);
}

function classifyImpact(caseItem) {
  const now = Date.now();
  const desc = (caseItem.description || '').toLowerCase();
  const question = (caseItem.question || '').toLowerCase();

  if (caseItem.dateDecided) {
    const decided = new Date(caseItem.dateDecided).getTime();
    if (now - decided < 30 * 24 * 60 * 60 * 1000) return 'high';
  }

  if (desc.includes('landmark') || desc.includes('overrule') || desc.includes('struck down') || desc.includes('unconstitutional')) {
    return 'critical';
  }

  if (caseItem.dateArgued) {
    const argued = new Date(caseItem.dateArgued).getTime();
    if (argued > now && argued - now < 30 * 24 * 60 * 60 * 1000) return 'high';
  }

  if (question.includes('constitution') || question.includes('amendment') || question.includes('due process')) {
    return 'moderate';
  }

  if (caseItem.status === 'decided') return 'moderate';
  return 'low';
}

function deriveStatus(timeline) {
  const now = Date.now();
  let argued = null, decided = null, granted = null;

  for (const entry of (timeline || [])) {
    const ts = entry.dates?.[0];
    if (!ts) continue;
    if (entry.event === 'Granted') granted = ts * 1000;
    if (entry.event === 'Argued') argued = ts * 1000;
    if (entry.event === 'Decided') decided = ts * 1000;
  }

  if (decided) return 'decided';
  if (argued && argued <= now) return 'active';
  if (argued && argued > now) return 'upcoming';
  if (granted) return 'pending';
  return 'pending';
}

// ── OYEZ API: fetch current SCOTUS term ──

async function fetchOyezCurrentTerm() {
  const term = getCurrentTerm();
  try {
    console.log(`[Court] Fetching OYEZ cases for term ${term}`);
    const url = `${OYEZ_BASE}/cases?per_page=0&filter=term:${term}`;
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(FETCH_TIMEOUT),
    });

    if (!res.ok) {
      console.warn(`[Court] OYEZ returned ${res.status}`);
      return { cases: [], term };
    }

    const data = await res.json();
    if (!Array.isArray(data) || data.length === 0) {
      console.log(`[Court] No cases for term ${term}, trying ${term - 1}`);
      const fallbackRes = await fetch(`${OYEZ_BASE}/cases?per_page=0&filter=term:${term - 1}`, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(FETCH_TIMEOUT),
      });
      if (fallbackRes.ok) {
        const fallbackData = await fallbackRes.json();
        if (Array.isArray(fallbackData) && fallbackData.length > 0) {
          return { cases: fallbackData, term: term - 1 };
        }
      }
      return { cases: [], term };
    }

    console.log(`[Court] OYEZ returned ${data.length} cases for term ${term}`);
    return { cases: data, term };
  } catch (err) {
    console.error('[Court] OYEZ fetch failed:', err.message);
    return { cases: [], term };
  }
}

function normalizeOyezCases(oyezData) {
  const { cases, term } = oyezData;

  const normalized = cases.map(c => {
    const timeline = c.timeline || [];
    const status = deriveStatus(timeline);
    const grantedDate = timeline.find(e => e.event === 'Granted')?.dates?.[0];
    const arguedDate = timeline.find(e => e.event === 'Argued')?.dates?.[0];
    const decidedDate = timeline.find(e => e.event === 'Decided')?.dates?.[0];

    const item = {
      id: `oyez-${c.docket_number || c.ID}`,
      court: 'SCOTUS',
      title: c.name || 'Unnamed Case',
      status,
      category: 'scotus',
      impact: 'moderate',
      link: c.justia_url || c.href || '',
      docket: c.docket_number || '',
      dateFiled: unixToISO(grantedDate),
      dateArgued: unixToISO(arguedDate),
      dateDecided: unixToISO(decidedDate),
      description: stripTags(c.description || c.question || ''),
      question: stripTags(c.question || ''),
      source: 'OYEZ',
      term: c.term || String(term),
    };

    item.impact = classifyImpact(item);
    return item;
  });

  normalized.sort((a, b) => {
    const statusOrder = { upcoming: 0, active: 1, pending: 2, decided: 3 };
    const diff = (statusOrder[a.status] ?? 4) - (statusOrder[b.status] ?? 4);
    if (diff !== 0) return diff;
    const aDate = a.dateDecided || a.dateArgued || a.dateFiled || '';
    const bDate = b.dateDecided || b.dateArgued || b.dateFiled || '';
    return bDate.localeCompare(aDate);
  });

  return normalized;
}

// ── CourtListener Atom Feeds (free, no token) ──

async function fetchCourtListenerFeeds() {
  console.log(`[Court] Fetching CourtListener Atom feeds for ${CL_FEEDS.length} courts`);
  const results = await Promise.allSettled(
    CL_FEEDS.map(async (feed) => {
      try {
        const parsed = await rssParser.parseURL(feed.url);
        const items = (parsed.items || []).slice(0, 15);
        return items.map(item => ({
          id: `cl-${feed.id}-${hashString(item.link || item.title || '')}`,
          court: feed.court,
          title: item.title || 'Unnamed Opinion',
          status: 'decided',
          category: feed.court === 'SCOTUS' ? 'scotus' : 'federal',
          impact: feed.court === 'SCOTUS' ? 'high' : 'moderate',
          link: item.link || '',
          description: stripTags(item.contentSnippet || item.content || item.summary || '').slice(0, 300),
          dateDecided: item.pubDate ? new Date(item.pubDate).toISOString().split('T')[0] : '',
          docket: '',
          source: 'CourtListener',
          published: !(item.title || '').includes('NOT FOR PUBLICATION'),
        }));
      } catch (err) {
        console.warn(`[Court] CourtListener feed ${feed.court} failed:`, err.message);
        return [];
      }
    })
  );

  const allOpinions = results
    .filter(r => r.status === 'fulfilled')
    .flatMap(r => r.value);

  // Deduplicate by link
  const seen = new Set();
  const deduped = allOpinions.filter(op => {
    if (!op.link || seen.has(op.link)) return false;
    seen.add(op.link);
    return true;
  });

  // Sort by date descending
  deduped.sort((a, b) => (b.dateDecided || '').localeCompare(a.dateDecided || ''));

  console.log(`[Court] CourtListener feeds returned ${deduped.length} opinions total`);
  return deduped;
}

// ── SCOTUSblog RSS ──

async function fetchScotusBlog() {
  try {
    console.log('[Court] Fetching SCOTUSblog RSS');
    const parsed = await rssParser.parseURL('https://www.scotusblog.com/feed/');
    const items = (parsed.items || []).slice(0, 15);
    console.log(`[Court] SCOTUSblog returned ${items.length} articles`);
    return items.map(item => ({
      id: `sb-${hashString(item.link || item.title || '')}`,
      title: item.title || '',
      link: item.link || '',
      source: 'SCOTUSblog',
      date: item.pubDate ? new Date(item.pubDate).toISOString() : '',
      summary: stripTags(item.contentSnippet || item.content || '').slice(0, 300),
      sentiment: null,
      categories: item.categories || [],
    }));
  } catch (err) {
    console.warn('[Court] SCOTUSblog fetch failed:', err.message);
    return [];
  }
}

// ── US Courts RSS ──

async function fetchUSCourtsNews() {
  try {
    console.log('[Court] Fetching US Courts RSS');
    const parsed = await rssParser.parseURL('https://www.uscourts.gov/news/rss');
    const items = (parsed.items || []).slice(0, 10);
    console.log(`[Court] US Courts returned ${items.length} articles`);
    return items.map(item => ({
      id: `usc-${hashString(item.link || item.title || '')}`,
      title: item.title || '',
      link: item.link || '',
      source: 'US Courts',
      date: item.pubDate ? new Date(item.pubDate).toISOString() : '',
      summary: stripTags(item.contentSnippet || item.content || '').slice(0, 300),
      sentiment: null,
    }));
  } catch (err) {
    console.warn('[Court] US Courts RSS failed:', err.message);
    return [];
  }
}

// ── International court news via 3-tier news ──

async function fetchInternationalCourtNews() {
  console.log('[Court] Fetching international court news');
  const results = await Promise.allSettled(
    INTL_COURT_QUERIES.map(async ({ court, query }) => {
      const articles = await fetchNews(query, {
        maxResults: 8,
        timespan: '30d',
        caller: `Court-${court}`,
      });
      return articles.map(a => ({
        id: a.id || `intl-${hashString(a.url || a.title || '')}`,
        court,
        title: a.title,
        link: a.url,
        source: a.source,
        date: a.date,
        summary: a.summary || '',
        sentiment: a.sentiment || null,
      }));
    })
  );

  const all = results
    .filter(r => r.status === 'fulfilled')
    .flatMap(r => r.value);

  // Deduplicate by URL
  const seen = new Set();
  const deduped = all.filter(a => {
    if (!a.link || seen.has(a.link)) return false;
    seen.add(a.link);
    return true;
  });

  deduped.sort((a, b) => {
    const da = a.date ? new Date(a.date).getTime() : 0;
    const db = b.date ? new Date(b.date).getTime() : 0;
    return db - da;
  });

  console.log(`[Court] International court news: ${deduped.length} articles`);
  return deduped;
}

// ── General legal news ──

async function fetchGeneralLegalNews() {
  try {
    return await fetchNews(GENERAL_COURT_QUERY, {
      maxResults: 30,
      timespan: '7d',
      caller: 'Court',
    });
  } catch {
    return [];
  }
}

// ── Build result ──

function buildResult(scotusCases, federalOpinions, intlNews, scotusAnalysis, judicialNews, generalNews, termInfo, partial = false) {
  // Upcoming oral arguments
  const upcomingArguments = scotusCases
    .filter(c => c.status === 'upcoming' && c.dateArgued)
    .sort((a, b) => (a.dateArgued || '').localeCompare(b.dateArgued || ''))
    .slice(0, 10);

  // Term stats
  const termStats = {
    term: String(termInfo),
    totalCases: scotusCases.length,
    decided: scotusCases.filter(c => c.status === 'decided').length,
    active: scotusCases.filter(c => c.status === 'active').length,
    pending: scotusCases.filter(c => c.status === 'pending').length,
    upcoming: upcomingArguments.length,
  };

  // Court breakdown — count opinions per court
  const courtBreakdown = {};
  federalOpinions.forEach(op => {
    courtBreakdown[op.court] = (courtBreakdown[op.court] || 0) + 1;
  });
  courtBreakdown.SCOTUS = (courtBreakdown.SCOTUS || 0) + scotusCases.length;
  INTL_COURT_QUERIES.forEach(({ court }) => {
    courtBreakdown[court] = intlNews.filter(n => n.court === court).length;
  });

  // Recent activity: interleaved from all sources
  const activityItems = [];

  scotusCases
    .filter(c => c.status === 'decided' && c.dateDecided)
    .slice(0, 5)
    .forEach(c => activityItems.push({
      id: c.id, type: 'decision', title: c.title,
      date: c.dateDecided, court: 'SCOTUS', link: c.link, impact: c.impact,
    }));

  federalOpinions.slice(0, 8).forEach(r => activityItems.push({
    id: r.id, type: 'ruling', title: r.title,
    date: r.dateDecided, court: r.court, link: r.link, impact: r.impact,
  }));

  intlNews.slice(0, 4).forEach(a => activityItems.push({
    id: a.id, type: 'international', title: a.title,
    date: a.date, court: a.court, link: a.link, source: a.source,
  }));

  scotusAnalysis.slice(0, 3).forEach(a => activityItems.push({
    id: a.id, type: 'analysis', title: a.title,
    date: a.date, link: a.link, source: a.source,
  }));

  generalNews.slice(0, 3).forEach(a => activityItems.push({
    id: a.id, type: 'news', title: a.title,
    date: a.date, link: a.url, source: a.source, sentiment: a.sentiment || null,
  }));

  activityItems.sort((a, b) => {
    const da = a.date ? new Date(a.date).getTime() : 0;
    const db = b.date ? new Date(b.date).getTime() : 0;
    return db - da;
  });

  // Merge all news for the News tab
  const allNews = [];
  const seenUrls = new Set();
  const addNews = (items) => {
    for (const item of items) {
      const url = item.link || item.url || '';
      if (url && seenUrls.has(url)) continue;
      if (url) seenUrls.add(url);
      allNews.push({
        id: item.id,
        title: item.title,
        link: item.link || item.url || '',
        source: item.source,
        date: item.date,
        summary: item.summary || '',
        sentiment: item.sentiment || null,
      });
    }
  };
  addNews(scotusAnalysis);
  addNews(judicialNews);
  addNews(generalNews);
  allNews.sort((a, b) => {
    const da = a.date ? new Date(a.date).getTime() : 0;
    const db = b.date ? new Date(b.date).getTime() : 0;
    return db - da;
  });

  return {
    scotusCases,
    federalOpinions,
    internationalNews: intlNews,
    recentNews: allNews,
    upcomingArguments,
    recentActivity: activityItems.slice(0, 15),
    termStats,
    courtBreakdown,
    hasCourtListenerToken: !!process.env.COURTLISTENER_API_TOKEN,
    partial,
    lastUpdated: new Date().toISOString(),
  };
}

// ── Service ──

export const courtService = {
  async getCombinedData() {
    const cached = await cacheService.get(CACHE_KEY);
    if (cached) return cached;

    // Phase 1: OYEZ (fast, no auth)
    const oyezData = await fetchOyezCurrentTerm();
    const scotusCases = normalizeOyezCases(oyezData);

    // Phase 2 + 3: All other sources in parallel with hard timeout
    let federalOpinions = [];
    let intlNews = [];
    let scotusAnalysis = [];
    let judicialNews = [];
    let generalNews = [];
    let partial = false;

    try {
      const dynamicFetch = Promise.allSettled([
        fetchCourtListenerFeeds(),
        fetchInternationalCourtNews(),
        fetchScotusBlog(),
        fetchUSCourtsNews(),
        fetchGeneralLegalNews(),
      ]);

      const timeout = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('timeout')), DYNAMIC_TIMEOUT)
      );

      const results = await Promise.race([dynamicFetch, timeout]);
      federalOpinions = results[0].status === 'fulfilled' ? results[0].value : [];
      intlNews = results[1].status === 'fulfilled' ? results[1].value : [];
      scotusAnalysis = results[2].status === 'fulfilled' ? results[2].value : [];
      judicialNews = results[3].status === 'fulfilled' ? results[3].value : [];
      generalNews = results[4].status === 'fulfilled' ? results[4].value : [];
    } catch {
      partial = true;
      console.warn(`[Court] Dynamic fetch timed out after ${DYNAMIC_TIMEOUT}ms — returning OYEZ data only`);
    }

    const result = buildResult(
      scotusCases, federalOpinions, intlNews, scotusAnalysis,
      judicialNews, generalNews, oyezData.term, partial
    );

    if (!partial) {
      await cacheService.set(CACHE_KEY, result, CACHE_TTL);
    }

    return result;
  },
};
