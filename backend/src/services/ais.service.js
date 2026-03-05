/**
 * AIS Vessel Tracking Service
 * Fetches live vessel positions from Finland's Digitraffic open AIS API.
 * https://meri.digitraffic.fi — free, no API key required, ~18k live vessels.
 *
 * Architecture:
 *   - Polls two REST endpoints every 60s:
 *     /api/ais/v1/locations  — positions (GeoJSON FeatureCollection)
 *     /api/ais/v1/vessels    — static data (name, type, destination)
 *   - Merges into in-memory Map keyed by MMSI
 *   - Prunes stale vessels (no update in 30 min)
 *   - REST endpoint serves current vessel positions to frontend
 */

import https from 'https';
import zlib from 'zlib';
import { HttpsProxyAgent } from 'https-proxy-agent';

const LOCATIONS_URL = 'https://meri.digitraffic.fi/api/ais/v1/locations';
const VESSELS_URL = 'https://meri.digitraffic.fi/api/ais/v1/vessels';
const POLL_INTERVAL_MS = 60 * 1000;
const STALE_TTL_MS = 30 * 60 * 1000;
const PRUNE_INTERVAL_MS = 5 * 60 * 1000;

/**
 * Proxy-aware HTTPS GET that handles gzip and returns parsed JSON.
 */
function fetchJSON(url, timeoutMs = 30000) {
  return new Promise((resolve, reject) => {
    const proxyUrl = process.env.https_proxy || process.env.HTTPS_PROXY || '';
    const agent = proxyUrl ? new HttpsProxyAgent(proxyUrl) : undefined;

    const timer = setTimeout(() => {
      req.destroy();
      reject(new Error(`Timeout after ${timeoutMs}ms`));
    }, timeoutMs);

    const req = https.get(url, {
      agent,
      headers: { 'Accept-Encoding': 'gzip', 'Accept': 'application/json' },
    }, (res) => {
      if (res.statusCode !== 200) {
        clearTimeout(timer);
        res.resume();
        reject(new Error(`HTTP ${res.statusCode}`));
        return;
      }

      const chunks = [];
      const stream = res.headers['content-encoding'] === 'gzip'
        ? res.pipe(zlib.createGunzip())
        : res;

      stream.on('data', (d) => chunks.push(d));
      stream.on('end', () => {
        clearTimeout(timer);
        try {
          resolve(JSON.parse(Buffer.concat(chunks).toString()));
        } catch (e) {
          reject(new Error('JSON parse error'));
        }
      });
      stream.on('error', (e) => { clearTimeout(timer); reject(e); });
    });

    req.on('error', (e) => { clearTimeout(timer); reject(e); });
  });
}

function categorizeVesselType(typeCode) {
  const code = Number(typeCode) || 0;
  if (code >= 80 && code <= 89) return 'tanker';
  if (code >= 70 && code <= 79) return 'cargo';
  if (code >= 60 && code <= 69) return 'passenger';
  if (code === 30) return 'fishing';
  if (code === 35) return 'military';
  if (code === 55) return 'law-enforcement';
  if (code === 52) return 'tug';
  if (code >= 40 && code <= 49) return 'high-speed';
  if (code === 36 || code === 37) return 'pleasure';
  if (code === 51) return 'search-rescue';
  return 'other';
}

function vesselTypeName(category) {
  const names = {
    tanker: 'Tanker',
    cargo: 'Cargo',
    passenger: 'Passenger',
    fishing: 'Fishing',
    military: 'Military/Naval',
    'law-enforcement': 'Law Enforcement',
    tug: 'Tug',
    'high-speed': 'High-Speed Craft',
    pleasure: 'Pleasure Craft',
    'search-rescue': 'Search & Rescue',
    other: 'Other',
  };
  return names[category] || 'Unknown';
}

function navStatusText(status) {
  const statuses = {
    0: 'Under way using engine',
    1: 'At anchor',
    2: 'Not under command',
    3: 'Restricted manoeuvrability',
    4: 'Constrained by draught',
    5: 'Moored',
    6: 'Aground',
    7: 'Engaged in fishing',
    8: 'Under way sailing',
    11: 'Power-driven towing astern',
    12: 'Power-driven pushing/towing',
    14: 'AIS-SART (active)',
    15: 'Not defined',
  };
  return statuses[status] ?? 'Unknown';
}

class AISService {
  constructor() {
    this.vessels = new Map();
    this.vesselMeta = new Map();
    this.connected = false;
    this.pollTimer = null;
    this.pruneTimer = null;
    this.messageCount = 0;
    this.lastMessageAt = null;
  }

  start() {
    console.log('[AIS] Starting vessel tracking (Digitraffic REST API)...');
    this.fetchAll();
    this.pollTimer = setInterval(() => this.fetchAll(), POLL_INTERVAL_MS);
    this.pruneTimer = setInterval(() => this.pruneStale(), PRUNE_INTERVAL_MS);
  }

  async fetchAll() {
    // Fetch metadata first so positions can use vessel types for categorization
    try {
      await this.fetchVesselMeta();
    } catch (e) {
      console.error('[AIS] Vessel meta fetch failed:', e.message);
    }
    try {
      await this.fetchLocations();
    } catch (e) {
      console.error('[AIS] Locations fetch failed:', e.message);
    }
  }

  async fetchLocations() {
    const data = await fetchJSON(LOCATIONS_URL);
    const features = data.features || [];

    let updated = 0;
    for (const f of features) {
      const mmsi = String(f.mmsi || f.properties?.mmsi || '');
      if (!mmsi) continue;

      const coords = f.geometry?.coordinates;
      if (!coords || coords.length < 2) continue;

      const [lon, lat] = coords;
      if (lat < -90 || lat > 90 || lon < -180 || lon > 180) continue;
      if (lat === 0 && lon === 0) continue;

      const props = f.properties || {};
      const meta = this.vesselMeta.get(mmsi);
      const typeCode = meta?.shipType ?? 0;
      const category = categorizeVesselType(typeCode);

      this.vessels.set(mmsi, {
        mmsi,
        name: meta?.name || `MMSI ${mmsi}`,
        lat,
        lon,
        speed: props.sog ?? null,
        course: props.cog ?? null,
        heading: props.heading ?? null,
        vesselType: typeCode,
        vesselCategory: category,
        vesselTypeName: vesselTypeName(category),
        navStatus: props.navStat ?? null,
        navStatusText: navStatusText(props.navStat),
        destination: meta?.destination || null,
        flag: null,
        lastUpdated: new Date().toISOString(),
      });
      updated++;
    }

    this.connected = true;
    this.messageCount += updated;
    this.lastMessageAt = new Date().toISOString();
    console.log(`[AIS] Updated ${updated} vessel positions (${this.vessels.size} total)`);
  }

  async fetchVesselMeta() {
    const vessels = await fetchJSON(VESSELS_URL);
    if (!Array.isArray(vessels)) return;

    for (const v of vessels) {
      const mmsi = String(v.mmsi || '');
      if (!mmsi) continue;
      this.vesselMeta.set(mmsi, {
        name: (v.name || '').trim() || null,
        shipType: v.shipType ?? 0,
        destination: (v.destination || '').trim() || null,
        callSign: v.callSign || null,
        imo: v.imo || null,
      });
    }
    console.log(`[AIS] Updated metadata for ${vessels.length} vessels`);
  }

  pruneStale() {
    const cutoff = Date.now() - STALE_TTL_MS;
    let pruned = 0;
    for (const [mmsi, vessel] of this.vessels) {
      if (new Date(vessel.lastUpdated).getTime() < cutoff) {
        this.vessels.delete(mmsi);
        pruned++;
      }
    }
    if (pruned > 0) {
      console.log(`[AIS] Pruned ${pruned} stale vessels, ${this.vessels.size} remaining`);
    }
  }

  getVessels(opts = {}) {
    const { type = 'all' } = opts;

    let vessels = [...this.vessels.values()];

    if (type && type !== 'all') {
      vessels = vessels.filter(v => v.vesselCategory === type);
    }

    const byType = {};
    for (const v of this.vessels.values()) {
      byType[v.vesselCategory] = (byType[v.vesselCategory] || 0) + 1;
    }

    return {
      vessels,
      summary: {
        total: this.vessels.size,
        filtered: vessels.length,
        byType,
        connected: this.connected,
        messagesReceived: this.messageCount,
        lastMessageAt: this.lastMessageAt,
      },
      updatedAt: new Date().toISOString(),
    };
  }

  stop() {
    if (this.pollTimer) clearInterval(this.pollTimer);
    if (this.pruneTimer) clearInterval(this.pruneTimer);
    this.vessels.clear();
    this.vesselMeta.clear();
    this.connected = false;
    console.log('[AIS] Service stopped');
  }
}

export const aisService = new AISService();

aisService.start();

export default aisService;
