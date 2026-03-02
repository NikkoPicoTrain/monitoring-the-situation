/**
 * Severe Weather & Natural Disaster Service
 *
 * Fetches real-time data from free public APIs:
 *   - USGS Earthquake Hazards Program (significant / M6+ earthquakes only)
 *   - NASA EONET v3 (severe storms, wildfires, volcanoes, floods, etc.)
 *
 * No API keys required — both are open government APIs.
 */

import { apiFetch } from './api.js';

// M4.5+ global earthquake feed — covers all continents, updated every few minutes
const USGS_GLOBAL = 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_month.geojson';
// "significant" feed as fallback — USGS-curated noteworthy quakes (M6+, damage, felt reports)
const USGS_SIGNIFICANT = 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/significant_month.geojson';
// EONET v3 — open global natural events (storms, volcanoes, wildfires, floods, etc.)
const EONET_EVENTS = 'https://eonet.gsfc.nasa.gov/api/v3/events?status=open&limit=100';

const cache = new Map();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

function isCacheValid(key) {
  const entry = cache.get(key);
  return entry && Date.now() - entry.ts < CACHE_TTL;
}

/**
 * Categorize EONET event categories into our display categories.
 */
function eonetCategory(cat) {
  const id = (cat || '').toLowerCase();
  if (id.includes('storm') || id.includes('cyclone')) return 'storm';
  if (id.includes('volcano')) return 'volcano';
  if (id.includes('wildfire') || id.includes('fire')) return 'wildfire';
  if (id.includes('flood')) return 'flood';
  if (id.includes('drought')) return 'drought';
  if (id.includes('dust') || id.includes('haze')) return 'dust';
  if (id.includes('ice') || id.includes('snow')) return 'ice';
  if (id.includes('landslide')) return 'landslide';
  if (id.includes('earthquake')) return 'earthquake';
  return 'other';
}

/**
 * Fetch global M4.5+ earthquakes from the past 30 days.
 * Falls back to the significant-only feed if the larger feed fails.
 */
export async function fetchEarthquakes() {
  if (isCacheValid('quakes')) return cache.get('quakes').data;

  try {
    // Try the broader M4.5+ global feed first
    let res = await fetch(USGS_GLOBAL);
    if (!res.ok) {
      // Fallback to significant-only feed
      res = await fetch(USGS_SIGNIFICANT);
      if (!res.ok) return [];
    }
    const geo = await res.json();

    const events = (geo.features || [])
      .map((f) => {
        const p = f.properties || {};
        const [lon, lat, depth] = f.geometry?.coordinates || [0, 0, 0];
        return {
          id: f.id || `eq-${p.time}`,
          type: 'earthquake',
          title: p.title || `M${p.mag} Earthquake`,
          magnitude: p.mag,
          place: p.place || '',
          time: p.time ? new Date(p.time).toISOString() : null,
          timestamp: p.time || 0,
          lon,
          lat,
          depth,
          url: p.url || '',
          tsunami: p.tsunami === 1,
          severity: p.mag >= 7 ? 'extreme' : p.mag >= 6 ? 'severe' : p.mag >= 5 ? 'major' : 'moderate',
        };
      });

    events.sort((a, b) => b.timestamp - a.timestamp);
    cache.set('quakes', { data: events, ts: Date.now() });
    return events;
  } catch {
    return [];
  }
}

/**
 * Map EONET severity based on event type.
 */
function eonetSeverity(type) {
  if (type === 'volcano') return 'severe';
  if (type === 'storm') return 'severe';
  if (type === 'flood' || type === 'landslide') return 'major';
  if (type === 'wildfire') return 'major';
  if (type === 'drought') return 'major';
  return 'moderate';
}

/**
 * Parse raw EONET API response into normalized events.
 */
function parseEONETRaw(data) {
  return (data.events || [])
    .filter((e) => e.geometry?.length > 0)
    .map((e) => {
      const geo = e.geometry[e.geometry.length - 1];
      const coords = geo.coordinates || [];
      const cat = e.categories?.[0]?.title || '';
      const type = eonetCategory(cat);
      return {
        id: e.id || `eonet-${e.title}`,
        type,
        category: cat,
        title: e.title || 'Unknown Event',
        time: geo.date || null,
        timestamp: geo.date ? new Date(geo.date).getTime() : 0,
        lon: coords[0] || 0,
        lat: coords[1] || 0,
        url: e.link || '',
        severity: eonetSeverity(type),
        source: 'NASA EONET',
      };
    });
}

/**
 * Convert backend /api/disasters response into the same format.
 */
function parseBackendDisasters(activeEvents) {
  return (activeEvents || [])
    .filter((e) => e.lat && e.lon)
    .map((e) => {
      const type = eonetCategory(e.categoryLabel || e.category || '');
      return {
        id: e.id,
        type,
        category: e.categoryLabel || e.category || '',
        title: e.title || 'Unknown Event',
        time: e.date || null,
        timestamp: e.date ? new Date(e.date).getTime() : 0,
        lon: e.lon,
        lat: e.lat,
        url: e.link || '',
        severity: eonetSeverity(type),
        source: e.source || 'NASA EONET',
      };
    });
}

/**
 * Fetch active natural events from NASA EONET.
 * Tries the direct EONET API first, falls back to backend /api/disasters
 * which proxies the same data server-side (avoids browser CORS issues).
 */
export async function fetchEONETEvents() {
  if (isCacheValid('eonet')) return cache.get('eonet').data;

  let events = [];

  // Try direct EONET first
  try {
    const res = await fetch(EONET_EVENTS, { signal: AbortSignal.timeout(10000) });
    if (res.ok) {
      const data = await res.json();
      events = parseEONETRaw(data);
    }
  } catch {
    // Direct call failed — try backend proxy
  }

  // Fallback to backend /api/disasters if direct call returned nothing
  if (events.length === 0) {
    try {
      const res = await apiFetch('/api/disasters', { signal: AbortSignal.timeout(10000) });
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data?.activeEvents) {
          events = parseBackendDisasters(json.data.activeEvents);
        }
      }
    } catch {
      // Both sources failed
    }
  }

  events.sort((a, b) => b.timestamp - a.timestamp);
  cache.set('eonet', { data: events, ts: Date.now() });
  return events;
}

/**
 * Fetch all severe weather / disaster events combined.
 */
const SEVERITY_RANK = { extreme: 0, severe: 1, major: 2, moderate: 3 };

export async function fetchAllSevereEvents() {
  const [quakes, eonet] = await Promise.all([fetchEarthquakes(), fetchEONETEvents()]);
  const all = [...quakes, ...eonet];
  // Sort by severity first (so .slice() keeps the most important), then by time
  all.sort((a, b) => {
    const sr = (SEVERITY_RANK[a.severity] ?? 9) - (SEVERITY_RANK[b.severity] ?? 9);
    return sr !== 0 ? sr : b.timestamp - a.timestamp;
  });
  return all;
}
