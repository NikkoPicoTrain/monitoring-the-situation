/**
 * NASA FIRMS Service
 * Fetches live satellite thermal anomaly (fire/hotspot) data from NASA FIRMS API.
 *
 * Data shows active fires, explosions, and thermal hotspots detected by the
 * VIIRS satellite instrument — useful as a real-time combat intensity proxy.
 *
 * API: https://firms.modaps.eosdis.nasa.gov/api/area/
 * Source: VIIRS S-NPP (375m resolution)
 * Auth: Requires a free MAP_KEY from NASA (env: NASA_FIRMS_MAP_KEY)
 * Rate limit: 5,000 transactions per 10-minute window
 * Cache: 60 minutes (satellite passes ~every 12 hours)
 */

import { cacheService } from './cache.service.js';

const FIRMS_MAP_KEY = process.env.NASA_FIRMS_MAP_KEY || '';
// Ukraine conflict zone bounding box: west,south,east,north
const UKRAINE_BBOX = '22,44,40,53';
const SOURCE = 'VIIRS_SNPP_NRT';
const DAY_RANGE = 2; // last 2 days of data
const FIRMS_API = `https://firms.modaps.eosdis.nasa.gov/api/area/csv/${FIRMS_MAP_KEY}/${SOURCE}/${UKRAINE_BBOX}/${DAY_RANGE}`;

const CACHE_KEY = 'firms:hotspots';
const CACHE_TTL = 3600; // 60 minutes

/**
 * Parse FIRMS CSV response into structured hotspot array.
 * CSV columns: latitude,longitude,bright_ti4,scan,track,acq_date,acq_time,
 *              satellite,instrument,confidence,version,bright_ti5,frp,daynight
 */
function parseCSV(csv) {
  const lines = csv.trim().split('\n');
  if (lines.length < 2) return [];

  const headers = lines[0].split(',').map(h => h.trim());
  const latIdx = headers.indexOf('latitude');
  const lonIdx = headers.indexOf('longitude');
  const frpIdx = headers.indexOf('frp');
  const confIdx = headers.indexOf('confidence');
  const dateIdx = headers.indexOf('acq_date');
  const timeIdx = headers.indexOf('acq_time');
  const dnIdx = headers.indexOf('daynight');
  const bright4Idx = headers.indexOf('bright_ti4');

  if (latIdx === -1 || lonIdx === -1) {
    console.warn('[FIRMS] CSV missing lat/lon columns:', headers.join(','));
    return [];
  }

  const hotspots = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(',');
    if (cols.length < headers.length) continue;

    const lat = parseFloat(cols[latIdx]);
    const lon = parseFloat(cols[lonIdx]);
    if (isNaN(lat) || isNaN(lon)) continue;

    const frp = frpIdx !== -1 ? parseFloat(cols[frpIdx]) || 0 : 0;
    const confidence = confIdx !== -1 ? cols[confIdx].trim() : '';
    const acqDate = dateIdx !== -1 ? cols[dateIdx].trim() : '';
    const acqTime = timeIdx !== -1 ? cols[timeIdx].trim() : '';
    const daynight = dnIdx !== -1 ? cols[dnIdx].trim() : '';
    const brightness = bright4Idx !== -1 ? parseFloat(cols[bright4Idx]) || 0 : 0;

    // Filter out low-confidence detections to reduce noise
    if (confidence === 'l' || confidence === 'low') continue;

    hotspots.push({ lat, lon, frp, confidence, brightness, acqDate, acqTime, daynight });
  }

  return hotspots;
}

/**
 * Convert hotspots to GeoJSON FeatureCollection for direct heatmap consumption.
 * frp (Fire Radiative Power in MW) maps to intensity — higher = more energetic event.
 */
function toGeoJSON(hotspots) {
  // Normalize FRP to 0-10 intensity scale
  const maxFrp = Math.max(...hotspots.map(h => h.frp), 1);

  const features = hotspots.map((h, i) => ({
    type: 'Feature',
    geometry: { type: 'Point', coordinates: [h.lon, h.lat] },
    properties: {
      intensity: Math.min(10, (h.frp / maxFrp) * 10),
      frp: h.frp,
      confidence: h.confidence,
      brightness: h.brightness,
      acqDate: h.acqDate,
      acqTime: h.acqTime,
      daynight: h.daynight,
    },
  }));

  return { type: 'FeatureCollection', features };
}

class FirmsService {
  async getHotspots() {
    if (!FIRMS_MAP_KEY) {
      console.warn('[FIRMS] NASA_FIRMS_MAP_KEY not set — skipping satellite fire data');
      return null;
    }

    // Check cache first
    const cached = await cacheService.get(CACHE_KEY);
    if (cached) return cached;

    try {
      console.log('[FIRMS] Fetching satellite thermal data...');
      const res = await fetch(FIRMS_API, {
        headers: { Accept: 'text/csv' },
        signal: AbortSignal.timeout(30000),
      });

      if (!res.ok) {
        throw new Error(`FIRMS API responded ${res.status}: ${res.statusText}`);
      }

      const csv = await res.text();
      const hotspots = parseCSV(csv);

      const result = {
        geojson: toGeoJSON(hotspots),
        stats: {
          totalHotspots: hotspots.length,
          highConfidence: hotspots.filter(h => h.confidence === 'h' || h.confidence === 'high').length,
          nominalConfidence: hotspots.filter(h => h.confidence === 'n' || h.confidence === 'nominal').length,
          maxFrp: Math.max(...hotspots.map(h => h.frp), 0),
          avgFrp: hotspots.length > 0
            ? Math.round(hotspots.reduce((s, h) => s + h.frp, 0) / hotspots.length * 10) / 10
            : 0,
        },
        source: 'NASA FIRMS (VIIRS S-NPP)',
        sourceUrl: 'https://firms.modaps.eosdis.nasa.gov',
        satellite: SOURCE,
        bbox: UKRAINE_BBOX,
        dayRange: DAY_RANGE,
        fetchedAt: new Date().toISOString(),
      };

      await cacheService.set(CACHE_KEY, result, CACHE_TTL);
      console.log(`[FIRMS] ${hotspots.length} hotspots fetched (${result.stats.highConfidence} high confidence)`);
      return result;
    } catch (err) {
      console.error('[FIRMS] Fetch error:', err.message);
      return null;
    }
  }
}

export const firmsService = new FirmsService();
export default firmsService;
