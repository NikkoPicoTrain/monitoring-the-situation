/**
 * Election Results Service
 * Tracks primary election results using free data sources:
 * 1. Primary dates → status detection (upcoming, active, complete)
 * 2. Prediction markets → infer winners from high-probability outcomes post-primary
 * 3. Google Civic API → official election data when available
 * 4. News feeds → results coverage from Google News RSS
 *
 * No AP credentials required. Cache: 5 min active, 1 hr completed.
 */

import { cacheService } from './cache.service.js';
import { googleCivicService } from './googleCivic.service.js';
import { fetchGoogleNews } from './googleNews.client.js';

const CACHE_KEY_PREFIX = 'election-results';
const CACHE_TTL_ACTIVE = 300;   // 5 minutes during active election
const CACHE_TTL_COMPLETE = 3600; // 1 hour for completed primaries

// 2026 Primary dates per state (same as frontend electionData.js)
const PRIMARY_DATES = {
  'Alabama': { primary: '2026-05-19', runoff: '2026-06-16' },
  'Alaska': { primary: '2026-08-18' },
  'Arizona': { primary: '2026-07-21' },
  'Arkansas': { primary: '2026-03-03', runoff: '2026-03-31' },
  'California': { primary: '2026-06-02' },
  'Colorado': { primary: '2026-06-30' },
  'Connecticut': { primary: '2026-08-11' },
  'Delaware': { primary: '2026-09-15' },
  'Florida': { primary: '2026-08-18' },
  'Georgia': { primary: '2026-05-19', runoff: '2026-06-16' },
  'Hawaii': { primary: '2026-08-08' },
  'Idaho': { primary: '2026-05-19' },
  'Illinois': { primary: '2026-03-17' },
  'Indiana': { primary: '2026-05-05' },
  'Iowa': { primary: '2026-06-02' },
  'Kansas': { primary: '2026-08-04' },
  'Kentucky': { primary: '2026-05-19' },
  'Louisiana': { primary: '2026-05-16', runoff: '2026-06-27' },
  'Maine': { primary: '2026-06-09' },
  'Maryland': { primary: '2026-06-23' },
  'Massachusetts': { primary: '2026-09-01' },
  'Michigan': { primary: '2026-08-04' },
  'Minnesota': { primary: '2026-08-11' },
  'Mississippi': { primary: '2026-03-10', runoff: '2026-04-07' },
  'Missouri': { primary: '2026-08-04' },
  'Montana': { primary: '2026-06-02' },
  'Nebraska': { primary: '2026-05-12' },
  'Nevada': { primary: '2026-06-09' },
  'New Hampshire': { primary: '2026-09-08' },
  'New Jersey': { primary: '2026-06-02' },
  'New Mexico': { primary: '2026-06-02' },
  'New York': { primary: '2026-06-23' },
  'North Carolina': { primary: '2026-03-03', runoff: '2026-05-12' },
  'North Dakota': { primary: '2026-06-09' },
  'Ohio': { primary: '2026-05-05' },
  'Oklahoma': { primary: '2026-06-16', runoff: '2026-08-25' },
  'Oregon': { primary: '2026-05-19' },
  'Pennsylvania': { primary: '2026-05-19' },
  'Rhode Island': { primary: '2026-09-08' },
  'South Carolina': { primary: '2026-06-09', runoff: '2026-06-23' },
  'South Dakota': { primary: '2026-06-02', runoff: '2026-07-28' },
  'Tennessee': { primary: '2026-08-06' },
  'Texas': { primary: '2026-03-03', runoff: '2026-05-26' },
  'Utah': { primary: '2026-06-30' },
  'Vermont': { primary: '2026-08-11' },
  'Virginia': { primary: '2026-06-09' },
  'Washington': { primary: '2026-08-04' },
  'West Virginia': { primary: '2026-05-12' },
  'Wisconsin': { primary: '2026-08-11' },
  'Wyoming': { primary: '2026-08-18' },
};

function getToday() {
  return new Date().toISOString().slice(0, 10);
}

function daysSince(dateStr) {
  if (!dateStr) return null;
  const now = new Date();
  const target = new Date(dateStr + 'T00:00:00');
  return Math.floor((now - target) / (1000 * 60 * 60 * 24));
}

/**
 * Determine primary status for a state.
 * Returns: 'upcoming' | 'today' | 'complete' | 'runoff-upcoming' | 'runoff-today' | 'runoff-complete'
 */
function getPrimaryStatus(state) {
  const dates = PRIMARY_DATES[state];
  if (!dates) return { status: 'unknown', dates: null };

  const today = getToday();
  const primaryDate = dates.primary;
  const runoffDate = dates.runoff || null;

  if (primaryDate === today) {
    return { status: 'today', dates, phase: 'primary' };
  }

  const dPrimary = daysSince(primaryDate);
  if (dPrimary === null || dPrimary < 0) {
    return { status: 'upcoming', dates, phase: 'primary', daysUntil: -dPrimary };
  }

  // Primary is in the past
  if (runoffDate) {
    if (runoffDate === today) {
      return { status: 'today', dates, phase: 'runoff' };
    }
    const dRunoff = daysSince(runoffDate);
    if (dRunoff === null || dRunoff < 0) {
      return { status: 'runoff-upcoming', dates, phase: 'runoff', daysUntil: -dRunoff };
    }
    return { status: 'complete', dates, phase: 'all-done' };
  }

  return { status: 'complete', dates, phase: 'primary-done' };
}

class ElectionResultsService {
  constructor() {
    this._memCache = {};
    this._memCacheTime = {};
  }

  /**
   * Get primary election status for all states.
   */
  getAllPrimaryStatuses() {
    const statuses = {};
    for (const state of Object.keys(PRIMARY_DATES)) {
      statuses[state] = getPrimaryStatus(state);
    }
    return statuses;
  }

  /**
   * Get states that are actively voting or recently completed (within 7 days).
   */
  getActiveStates() {
    const active = [];
    for (const state of Object.keys(PRIMARY_DATES)) {
      const status = getPrimaryStatus(state);
      if (status.status === 'today') {
        active.push({ state, ...status, priority: 1 });
      } else if (status.status === 'complete' || status.status === 'runoff-upcoming') {
        const dSincePrimary = daysSince(status.dates.primary);
        if (dSincePrimary !== null && dSincePrimary <= 7) {
          active.push({ state, ...status, priority: 2, daysSince: dSincePrimary });
        }
      } else if (status.status === 'upcoming' && status.daysUntil <= 3) {
        active.push({ state, ...status, priority: 3 });
      }
    }
    return active.sort((a, b) => a.priority - b.priority);
  }

  /**
   * Get results for a specific state: primary status + winners inferred from markets + news.
   */
  async getStateResults(stateName) {
    const cacheKey = `${CACHE_KEY_PREFIX}:${stateName}`;
    const cached = await cacheService.get(cacheKey);
    if (cached) return cached;

    // Check memory cache (5 min stale tolerance)
    if (this._memCache[cacheKey] && (Date.now() - (this._memCacheTime[cacheKey] || 0)) < 5 * 60 * 1000) {
      return this._memCache[cacheKey];
    }

    const status = getPrimaryStatus(stateName);
    const isActive = status.status === 'today';
    const isComplete = status.status === 'complete' || status.status === 'runoff-upcoming';

    // Fetch results news and civic data in parallel
    const [resultsNews, civicData] = await Promise.allSettled([
      isComplete || isActive
        ? this._fetchResultsNews(stateName)
        : Promise.resolve([]),
      googleCivicService.isConfigured
        ? googleCivicService.getUpcomingElections()
        : Promise.resolve(null),
    ]).then(r => r.map(x => x.status === 'fulfilled' ? x.value : null));

    const result = {
      state: stateName,
      primaryStatus: status,
      resultsNews: resultsNews || [],
      civicElections: civicData?.elections || null,
      // Winners will be populated from market data by the frontend
      // (market odds > 95% post-primary = inferred winner)
      timestamp: new Date().toISOString(),
    };

    const ttl = isActive ? CACHE_TTL_ACTIVE : CACHE_TTL_COMPLETE;
    await cacheService.set(cacheKey, result, ttl);
    this._memCache[cacheKey] = result;
    this._memCacheTime[cacheKey] = Date.now();

    return result;
  }

  /**
   * Get results overview: all active/recent primaries with their status.
   */
  async getActiveResults() {
    const cacheKey = `${CACHE_KEY_PREFIX}:active`;
    const cached = await cacheService.get(cacheKey);
    if (cached) return cached;

    const activeStates = this.getActiveStates();
    const primaryStatuses = this.getAllPrimaryStatuses();

    // Fetch results news for active/recent states in parallel
    const stateResults = await Promise.allSettled(
      activeStates.slice(0, 10).map(async ({ state }) => {
        const news = await this._fetchResultsNews(state).catch(() => []);
        return { state, news };
      })
    );

    const results = {
      activeStates,
      primaryStatuses,
      stateNews: {},
      timestamp: new Date().toISOString(),
    };

    for (const r of stateResults) {
      if (r.status === 'fulfilled' && r.value.news?.length > 0) {
        results.stateNews[r.value.state] = r.value.news;
      }
    }

    const hasActive = activeStates.some(s => s.status === 'today');
    await cacheService.set(cacheKey, results, hasActive ? CACHE_TTL_ACTIVE : CACHE_TTL_COMPLETE);

    return results;
  }

  /**
   * Fetch news articles about primary results for a state.
   */
  async _fetchResultsNews(stateName) {
    const query = `"${stateName}" primary election results 2026`;
    try {
      const articles = await fetchGoogleNews(query, {
        maxResults: 8,
        timespan: '7d',
        caller: 'ElectionResults',
      });
      return (articles || []).slice(0, 8).map(a => ({
        title: a.title,
        url: a.url || a.link,
        source: a.source,
        date: a.pubDate || a.date,
        snippet: a.description || a.snippet || '',
      }));
    } catch {
      return [];
    }
  }
}

export const electionResultsService = new ElectionResultsService();
export default electionResultsService;
