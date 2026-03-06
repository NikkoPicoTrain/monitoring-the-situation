/**
 * Flight Tracking Service
 * Fetches live aircraft positions from OpenSky Network REST API.
 * https://opensky-network.org — free, no API key required, ~10k flights globally.
 *
 * Polls /api/states/all every 60s and stores in-memory.
 */

import https from 'https';
import zlib from 'zlib';
import { HttpsProxyAgent } from 'https-proxy-agent';

const OPENSKY_URL = 'https://opensky-network.org/api/states/all';
const POLL_INTERVAL_MS = 60 * 1000;

/**
 * Proxy-aware HTTPS GET returning parsed JSON.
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

/**
 * OpenSky state vector indices:
 * 0: icao24, 1: callsign, 2: origin_country, 3: time_position, 4: last_contact,
 * 5: longitude, 6: latitude, 7: baro_altitude, 8: on_ground, 9: velocity,
 * 10: true_track, 11: vertical_rate, 12: sensors, 13: geo_altitude,
 * 14: squawk, 15: spi, 16: position_source
 */
function parseStateVector(s) {
  const lon = s[5];
  const lat = s[6];
  if (lon == null || lat == null) return null;
  if (lat < -90 || lat > 90 || lon < -180 || lon > 180) return null;

  return {
    icao24: s[0],
    callsign: (s[1] || '').trim() || null,
    originCountry: s[2] || 'Unknown',
    lat,
    lon,
    altitude: s[7] ?? s[13] ?? null, // baro_altitude, fallback to geo_altitude
    onGround: !!s[8],
    velocity: s[9] ?? null, // m/s
    heading: s[10] ?? null, // true track in degrees
    verticalRate: s[11] ?? null,
    squawk: s[14] || null,
  };
}

class FlightsService {
  constructor() {
    this.flights = new Map(); // icao24 → flight data
    this.connected = false;
    this.pollTimer = null;
    this.lastFetchAt = null;
    this.totalReceived = 0;
  }

  start() {
    console.log('[Flights] Starting flight tracking (OpenSky Network)...');
    this.fetchFlights();
    this.pollTimer = setInterval(() => this.fetchFlights(), POLL_INTERVAL_MS);
  }

  async fetchFlights() {
    try {
      const data = await fetchJSON(OPENSKY_URL);
      const states = data.states || [];

      this.flights.clear();
      let airborne = 0;

      for (const s of states) {
        const flight = parseStateVector(s);
        if (!flight) continue;
        // Skip aircraft on ground for cleaner map visualization
        if (flight.onGround) continue;

        this.flights.set(flight.icao24, flight);
        airborne++;
      }

      this.connected = true;
      this.totalReceived += airborne;
      this.lastFetchAt = new Date().toISOString();
      console.log(`[Flights] Updated ${airborne} airborne flights (${states.length} total from OpenSky)`);
    } catch (err) {
      console.error('[Flights] Fetch failed:', err.message);
      // Keep existing data on error, just mark connection status
      if (this.flights.size === 0) this.connected = false;
    }
  }

  getFlights() {
    const flights = [...this.flights.values()];

    // Summary stats
    const byCountry = {};
    for (const f of flights) {
      byCountry[f.originCountry] = (byCountry[f.originCountry] || 0) + 1;
    }

    return {
      flights,
      summary: {
        total: flights.length,
        byCountry,
        connected: this.connected,
        lastFetchAt: this.lastFetchAt,
      },
      updatedAt: new Date().toISOString(),
    };
  }

  stop() {
    if (this.pollTimer) clearInterval(this.pollTimer);
    this.flights.clear();
    this.connected = false;
    console.log('[Flights] Service stopped');
  }
}

export const flightsService = new FlightsService();

flightsService.start();

export default flightsService;
