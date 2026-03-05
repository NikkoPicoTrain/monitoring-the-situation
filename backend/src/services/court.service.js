/**
 * Court Rulings & Major Legal Cases Service
 * Sources:
 *   - OYEZ API (free, no auth) — SCOTUS current term cases, oral arguments, decisions
 *   - CourtListener REST API v4 (Free Law Project) — live US federal court opinions
 *   - NewsData.io / Google News RSS / GDELT (3-tier) — legal news articles
 *
 * All data is fetched dynamically — no hardcoded cases.
 *
 * Two-phase loading:
 *   Phase 1: Fetch OYEZ (fast, no auth) — always available
 *   Phase 2: CourtListener + news with 8s hard timeout
 */

import { cacheService } from './cache.service.js';
import { fetchNews } from './news.client.js';

const CACHE_KEY = 'court:combined';
const CACHE_TTL = 900; // 15 minutes

const OYEZ_BASE = 'https://api.oyez.org';
const OYEZ_TIMEOUT = 8_000;

const COURTLISTENER_BASE = 'https://www.courtlistener.com/api/rest/v4';
const CL_TIMEOUT = 8_000;
const DYNAMIC_TIMEOUT = 8_000;

// ── CourtListener court ID → display name mapping ──

const CL_COURT_MAP = {
  scotus: 'SCOTUS',
  cafc: 'Federal', cadc: 'Federal',
  ca1: 'Federal', ca2: 'Federal', ca3: 'Federal', ca4: 'Federal',
  ca5: 'Federal', ca6: 'Federal', ca7: 'Federal', ca8: 'Federal',
  ca9: 'Federal', ca10: 'Federal', ca11: 'Federal',
};

const COURT_QUERY = '"Supreme Court" OR "court ruling" OR "ICC ruling" OR "ICJ" OR "antitrust ruling" OR "WTO dispute" OR "ECHR ruling"';

// ── Helpers ──

function getDateNDaysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().split('T')[0];
}

function stripTags(html) {
  return html.replace(/<[^>]*>/g, '').replace(/&[a-z]+;/gi, ' ').trim();
}

function unixToISO(ts) {
  if (!ts) return null;
  return new Date(ts * 1000).toISOString().split('T')[0];
}

function getCurrentTerm() {
  const now = new Date();
  // SCOTUS term starts in October — if before October, use previous year
  return now.getMonth() >= 9 ? now.getFullYear() : now.getFullYear() - 1;
}

function classifyImpact(caseItem) {
  const now = Date.now();
  const desc = (caseItem.description || '').toLowerCase();
  const question = (caseItem.question || '').toLowerCase();

  // Recent decisions (last 30 days) are high impact
  if (caseItem.dateDecided) {
    const decided = new Date(caseItem.dateDecided).getTime();
    if (now - decided < 30 * 24 * 60 * 60 * 1000) return 'high';
  }

  // Cases with landmark language
  if (desc.includes('landmark') || desc.includes('overrule') || desc.includes('struck down') || desc.includes('unconstitutional')) {
    return 'critical';
  }

  // Upcoming oral arguments within 30 days
  if (caseItem.dateArgued) {
    const argued = new Date(caseItem.dateArgued).getTime();
    if (argued > now && argued - now < 30 * 24 * 60 * 60 * 1000) return 'high';
  }

  // Cases with constitutional questions
  if (question.includes('constitution') || question.includes('amendment') || question.includes('first amendment') || question.includes('due process')) {
    return 'moderate';
  }

  // Decided cases default to moderate, pending to low
  if (caseItem.status === 'decided') return 'moderate';
  return 'low';
}

function deriveStatus(timeline) {
  const now = Date.now();
  let granted = null, argued = null, decided = null;

  for (const entry of (timeline || [])) {
    const ts = entry.dates?.[0];
    if (!ts) continue;
    if (entry.event === 'Granted') granted = ts * 1000;
    if (entry.event === 'Argued') argued = ts * 1000;
    if (entry.event === 'Decided') decided = ts * 1000;
  }

  if (decided) return 'decided';
  if (argued && argued <= now) return 'active'; // argued but not yet decided
  if (argued && argued > now) return 'upcoming'; // argument scheduled
  if (granted) return 'pending'; // cert granted, not yet argued
  return 'pending';
}

// ── OYEZ API: fetch current SCOTUS term cases ──

async function fetchOyezCurrentTerm() {
  const term = getCurrentTerm();
  try {
    console.log(`[Court] Fetching OYEZ cases for term ${term}`);
    const url = `${OYEZ_BASE}/cases?per_page=0&filter=term:${term}`;
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(OYEZ_TIMEOUT),
    });

    if (!res.ok) {
      console.warn(`[Court] OYEZ returned ${res.status}`);
      return { cases: [], term };
    }

    const data = await res.json();
    if (!Array.isArray(data) || data.length === 0) {
      // Try previous term as fallback
      console.log(`[Court] No cases for term ${term}, trying ${term - 1}`);
      const fallbackUrl = `${OYEZ_BASE}/cases?per_page=0&filter=term:${term - 1}`;
      const fallbackRes = await fetch(fallbackUrl, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(OYEZ_TIMEOUT),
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
  const now = Date.now();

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
      impact: 'moderate', // will be classified below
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

  // Sort: upcoming arguments first, then recent decisions, then rest
  normalized.sort((a, b) => {
    const statusOrder = { upcoming: 0, active: 1, pending: 2, decided: 3 };
    const aOrder = statusOrder[a.status] ?? 4;
    const bOrder = statusOrder[b.status] ?? 4;
    if (aOrder !== bOrder) return aOrder - bOrder;
    // Within same status, sort by most recent date
    const aDate = a.dateDecided || a.dateArgued || a.dateFiled || '';
    const bDate = b.dateDecided || b.dateArgued || b.dateFiled || '';
    return bDate.localeCompare(aDate);
  });

  return normalized;
}

// ── CourtListener API: fetch recent federal court opinions ──

async function fetchCourtListenerOpinions() {
  const token = process.env.COURTLISTENER_API_TOKEN;
  if (!token) {
    console.warn('[Court] COURTLISTENER_API_TOKEN is empty — set it in .env to enable live court opinions (free at courtlistener.com/register)');
    return [];
  }

  try {
    console.log(`[Court] Fetching CourtListener opinions (token: ${token.slice(0, 4)}...)`);
    const filedAfter = getDateNDaysAgo(30);
    const url = `${COURTLISTENER_BASE}/search/?type=o&order_by=dateFiled+desc&filed_after=${filedAfter}&page_size=20`;

    const res = await fetch(url, {
      headers: {
        Accept: 'application/json',
        Authorization: `Token ${token}`,
      },
      signal: AbortSignal.timeout(CL_TIMEOUT),
    });

    if (!res.ok) {
      const body = await res.text().catch(() => '');
      console.warn(`[Court] CourtListener returned ${res.status}: ${body.slice(0, 200)}`);
      if (res.status === 401 || res.status === 403) {
        console.warn('[Court] Token may be invalid or expired — check COURTLISTENER_API_TOKEN in .env');
      }
      return [];
    }

    const data = await res.json();
    const results = (data.results || []).slice(0, 15);
    console.log(`[Court] CourtListener returned ${results.length} opinions`);
    return results.map(op => ({
      id: `cl-${op.id || op.cluster_id || ''}`,
      court: CL_COURT_MAP[op.court] || CL_COURT_MAP[op.court_id] || 'Federal',
      title: op.caseName || op.case_name || 'Unnamed Case',
      status: 'decided',
      category: (op.court === 'scotus' || op.court_id === 'scotus') ? 'scotus' : 'federal',
      impact: (op.court === 'scotus' || op.court_id === 'scotus') ? 'high' : 'moderate',
      link: op.absolute_url ? `https://www.courtlistener.com${op.absolute_url}` : '',
      description: stripTags(op.snippet || ''),
      dateDecided: op.dateFiled || op.date_filed || '',
      docket: op.docketNumber || op.docket_number || '',
      source: 'CourtListener',
    }));
  } catch (err) {
    console.error('[Court] CourtListener fetch failed:', err.message);
    return [];
  }
}

// ── News articles from 3-tier client ──

async function fetchCourtArticles() {
  try {
    const articles = await fetchNews(COURT_QUERY, {
      maxResults: 40,
      timespan: '7d',
      caller: 'Court',
    });
    return articles;
  } catch {
    return [];
  }
}

// ── Build result ──

function buildResult(scotusCases, clOpinions, articles, termInfo, partial = false) {
  const now = new Date();
  const nowMs = now.getTime();

  // Extract upcoming oral arguments (future argued dates without decisions)
  const upcomingArguments = scotusCases
    .filter(c => c.status === 'upcoming' && c.dateArgued)
    .sort((a, b) => (a.dateArgued || '').localeCompare(b.dateArgued || ''))
    .slice(0, 10);

  // Build term stats from OYEZ data
  const decided = scotusCases.filter(c => c.status === 'decided').length;
  const active = scotusCases.filter(c => c.status === 'active').length;
  const pending = scotusCases.filter(c => c.status === 'pending').length;
  const upcoming = upcomingArguments.length;

  const termStats = {
    term: String(termInfo),
    totalCases: scotusCases.length,
    decided,
    active,
    pending,
    upcoming,
  };

  // Court breakdown
  const courtBreakdown = {
    scotus: scotusCases.length,
    federal: clOpinions.length,
  };

  // Recent activity: interleaved feed of decisions + rulings + news, sorted by date
  const activityItems = [];

  // Add recent SCOTUS decisions
  scotusCases
    .filter(c => c.status === 'decided' && c.dateDecided)
    .slice(0, 5)
    .forEach(c => activityItems.push({
      id: c.id,
      type: 'decision',
      title: c.title,
      date: c.dateDecided,
      court: 'SCOTUS',
      link: c.link,
      impact: c.impact,
    }));

  // Add CourtListener rulings
  clOpinions.slice(0, 5).forEach(r => activityItems.push({
    id: r.id,
    type: 'ruling',
    title: r.title,
    date: r.dateDecided,
    court: r.court,
    link: r.link,
    impact: r.impact,
  }));

  // Add news
  articles.slice(0, 5).forEach(a => activityItems.push({
    id: a.id,
    type: 'news',
    title: a.title,
    date: a.date,
    link: a.url,
    source: a.source,
    sentiment: a.sentiment || null,
  }));

  // Sort by date descending
  activityItems.sort((a, b) => {
    const da = a.date ? new Date(a.date).getTime() : 0;
    const db = b.date ? new Date(b.date).getTime() : 0;
    return db - da;
  });

  return {
    scotusCases,
    recentRulings: clOpinions,
    recentNews: articles.map(a => ({
      id: a.id,
      title: a.title,
      link: a.url,
      source: a.source,
      date: a.date,
      summary: a.summary || '',
      sentiment: a.sentiment || null,
    })),
    upcomingArguments,
    recentActivity: activityItems.slice(0, 12),
    termStats,
    courtBreakdown,
    hasCourtListenerToken: !!process.env.COURTLISTENER_API_TOKEN,
    partial,
    lastUpdated: now.toISOString(),
  };
}

// ── Service ──

export const courtService = {
  async getCombinedData() {
    // Check cache first
    const cached = await cacheService.get(CACHE_KEY);
    if (cached) return cached;

    // Phase 1: OYEZ (fast, no auth) — always try this first
    const oyezData = await fetchOyezCurrentTerm();
    const scotusCases = normalizeOyezCases(oyezData);

    // Phase 2: CourtListener + news with hard timeout
    let articles = [];
    let clOpinions = [];
    let partial = false;

    try {
      const dynamicFetch = Promise.allSettled([
        fetchCourtArticles(),
        fetchCourtListenerOpinions(),
      ]);

      const timeout = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('timeout')), DYNAMIC_TIMEOUT)
      );

      const results = await Promise.race([dynamicFetch, timeout]);
      articles = results[0].status === 'fulfilled' ? results[0].value : [];
      clOpinions = results[1].status === 'fulfilled' ? results[1].value : [];
    } catch {
      partial = true;
      console.warn(`[Court] Dynamic fetch timed out after ${DYNAMIC_TIMEOUT}ms — returning OYEZ data only`);
    }

    const result = buildResult(scotusCases, clOpinions, articles, oyezData.term, partial);

    // Only cache full data
    if (!partial) {
      await cacheService.set(CACHE_KEY, result, CACHE_TTL);
    }

    return result;
  },
};
