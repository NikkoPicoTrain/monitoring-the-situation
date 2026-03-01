/**
 * USGS Earthquake Service
 * Real-time earthquake data from the US Geological Survey.
 *
 * API: https://earthquake.usgs.gov/fdsnws/event/1/
 * Pre-filtered feeds: https://earthquake.usgs.gov/earthquakes/feed/v1.0/
 * License: Public domain (US Government) — free for all uses.
 *
 * Feeds used:
 *   significant_day.geojson  — Significant earthquakes in the past day
 *   4.5_day.geojson          — M4.5+ in past 24 hours
 *   2.5_day.geojson          — M2.5+ in past 24 hours
 *   4.5_week.geojson         — M4.5+ in past 7 days
 *   significant_week.geojson — Significant in past 7 days
 *
 * Cache: 5 minutes (USGS updates every minute)
 */

import { cacheService } from './cache.service.js';

const USGS_FEED_BASE = 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary';
const CACHE_KEY = 'usgs:earthquakes';
const CACHE_TTL = 300; // 5 minutes

const FEEDS = {
  significant_day:  `${USGS_FEED_BASE}/significant_day.geojson`,
  significant_week: `${USGS_FEED_BASE}/significant_week.geojson`,
  m45_day:          `${USGS_FEED_BASE}/4.5_day.geojson`,
  m45_week:         `${USGS_FEED_BASE}/4.5_week.geojson`,
  m25_day:          `${USGS_FEED_BASE}/2.5_day.geojson`,
};

/**
 * Classify severity based on magnitude.
 */
function getSeverity(mag) {
  if (mag >= 7.0) return 'critical';
  if (mag >= 6.0) return 'high';
  if (mag >= 5.0) return 'moderate';
  if (mag >= 4.0) return 'low';
  return 'minor';
}

/**
 * Parse a GeoJSON feature into a normalized earthquake object.
 */
function parseFeature(feature) {
  const { properties: p, geometry: g, id } = feature;
  if (!g?.coordinates) return null;

  const [lon, lat, depth] = g.coordinates;
  return {
    id: id || p.code || `eq-${p.time}`,
    magnitude: p.mag,
    place: p.place,
    time: new Date(p.time).toISOString(),
    updated: new Date(p.updated).toISOString(),
    lat,
    lon,
    depth: Math.round(depth * 10) / 10, // km
    tsunami: p.tsunami === 1,
    significance: p.sig,
    severity: getSeverity(p.mag),
    status: p.status,
    type: p.type || 'earthquake',
    url: p.url,
    felt: p.felt, // number of "felt it" reports
    alert: p.alert, // PAGER alert level: green/yellow/orange/red
    mmi: p.mmi, // Modified Mercalli Intensity
    cdi: p.cdi, // Community Determined Intensity
  };
}

class EarthquakeService {
  /**
   * Fetch a single USGS GeoJSON feed.
   */
  async fetchFeed(url) {
    try {
      const res = await fetch(url, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok) return [];

      const geojson = await res.json();
      if (!geojson?.features) return [];

      return geojson.features
        .map(parseFeature)
        .filter(Boolean)
        .sort((a, b) => new Date(b.time) - new Date(a.time));
    } catch (err) {
      console.warn(`[Earthquake] Feed error (${url}):`, err.message);
      return [];
    }
  }

  /**
   * Get combined earthquake data from multiple feeds.
   */
  async getCombinedData() {
    const cached = await cacheService.get(CACHE_KEY);
    if (cached) return cached;

    console.log('[Earthquake] Fetching USGS earthquake data...');

    // Fetch day feeds in parallel, week feeds for historical context
    const [significant, m45Day, m25Day, m45Week] = await Promise.all([
      this.fetchFeed(FEEDS.significant_day),
      this.fetchFeed(FEEDS.m45_day),
      this.fetchFeed(FEEDS.m25_day),
      this.fetchFeed(FEEDS.m45_week),
    ]);

    // Deduplicate by ID — significant events are also in magnitude feeds
    const seen = new Set();
    const dedup = (list) => {
      const unique = [];
      for (const eq of list) {
        if (!seen.has(eq.id)) {
          seen.add(eq.id);
          unique.push(eq);
        }
      }
      return unique;
    };

    const recentSignificant = dedup(significant);
    const recent45 = dedup(m45Day);
    const recent25 = dedup(m25Day);
    const weeklyM45 = dedup(m45Week);

    // Merge all into a single list sorted by time
    const allEvents = [...recentSignificant, ...recent45, ...recent25, ...weeklyM45]
      .sort((a, b) => new Date(b.time) - new Date(a.time));

    // Re-deduplicate the combined list
    const seenAll = new Set();
    const events = allEvents.filter(eq => {
      if (seenAll.has(eq.id)) return false;
      seenAll.add(eq.id);
      return true;
    });

    // Summary stats
    const past24h = events.filter(e => Date.now() - new Date(e.time).getTime() < 86400000);
    const tsunamiWarnings = past24h.filter(e => e.tsunami);
    const criticalCount = past24h.filter(e => e.severity === 'critical' || e.severity === 'high').length;
    const maxMagnitude = past24h.length > 0 ? Math.max(...past24h.map(e => e.magnitude)) : null;

    const data = {
      events,
      recent: past24h.slice(0, 50),
      significant: recentSignificant,
      weeklyM45: weeklyM45.slice(0, 50),
      summary: {
        totalPast24h: past24h.length,
        totalPast7d: events.length,
        criticalCount,
        tsunamiWarnings: tsunamiWarnings.length,
        maxMagnitude,
        hasTsunamiWarning: tsunamiWarnings.length > 0,
      },
      source: 'USGS Earthquake Hazards Program',
      updatedAt: new Date().toISOString(),
    };

    await cacheService.set(CACHE_KEY, data, CACHE_TTL);
    console.log(`[Earthquake] Cached ${events.length} events (${past24h.length} in past 24h)`);
    return data;
  }
}

export const earthquakeService = new EarthquakeService();
export default earthquakeService;
