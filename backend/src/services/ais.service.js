/**
 * AIS Vessel Tracking Service
 * Connects to aisstream.io WebSocket for live maritime vessel positions.
 *
 * Architecture:
 *   - Single backend WebSocket connection to aisstream.io
 *   - Aggregates vessel positions in memory (Map keyed by MMSI)
 *   - Prunes stale vessels (no update in 30 min)
 *   - REST endpoint polls this service for current vessel positions
 *
 * Env: AISSTREAM_API_KEY
 */

import WebSocket from 'ws';

const WS_URL = 'wss://stream.aisstream.io/v0/stream';
const STALE_TTL_MS = 30 * 60 * 1000; // 30 minutes
const PRUNE_INTERVAL_MS = 5 * 60 * 1000; // prune every 5 min
const MAX_VESSELS = 15000; // cap to prevent memory issues

/**
 * AIS vessel type code → category mapping
 */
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

/**
 * Navigation status codes → readable text
 */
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
    this.vessels = new Map(); // MMSI → vessel data
    this.ws = null;
    this.connected = false;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 10;
    this.pruneTimer = null;
    this.reconnectTimer = null;
    this.messageCount = 0;
    this.lastMessageAt = null;
  }

  /**
   * Start the WebSocket connection and background pruning.
   */
  start() {
    const apiKey = process.env.AISSTREAM_API_KEY || '';
    if (!apiKey) {
      console.log('[AIS] No AISSTREAM_API_KEY set — vessel tracking disabled');
      return;
    }

    console.log('[AIS] Starting vessel tracking service...');
    this.connect();

    // Periodic prune of stale vessels
    this.pruneTimer = setInterval(() => this.pruneStale(), PRUNE_INTERVAL_MS);
  }

  /**
   * Connect to aisstream.io WebSocket.
   */
  connect() {
    const apiKey = process.env.AISSTREAM_API_KEY || '';
    if (!apiKey) return;

    try {
      this.ws = new WebSocket(WS_URL);

      this.ws.on('open', () => {
        console.log('[AIS] Connected to aisstream.io');
        this.connected = true;
        this.reconnectAttempts = 0;

        // Subscribe — focus on key maritime chokepoint regions to limit data volume
        const subscriptionMessage = JSON.stringify({
          APIKey: apiKey,
          BoundingBoxes: [
            // Strait of Hormuz + Persian Gulf
            [[23, 50], [28, 58]],
            // Red Sea + Bab el-Mandeb + Suez approach
            [[11, 32], [32, 44]],
            // Strait of Malacca + Singapore
            [[-2, 98], [6, 106]],
            // Panama Canal approaches
            [[7, -82], [11, -77]],
            // Turkish Straits / Bosphorus
            [[39, 26], [42, 32]],
            // Strait of Gibraltar + Western Med
            [[34, -8], [38, 0]],
            // Dover Strait + English Channel
            [[49, -2], [52, 3]],
            // Taiwan Strait
            [[22, 117], [26, 122]],
            // Cape of Good Hope
            [[-36, 15], [-32, 22]],
            // South China Sea shipping lanes
            [[0, 105], [15, 120]],
          ],
          FilterMessageTypes: ['PositionReport'],
        });

        this.ws.send(subscriptionMessage);
        console.log('[AIS] Subscription sent for key maritime regions');
      });

      this.ws.on('message', (raw) => {
        try {
          const msg = JSON.parse(raw);
          this.handleMessage(msg);
        } catch (e) {
          // skip malformed messages
        }
      });

      this.ws.on('close', (code, reason) => {
        console.log(`[AIS] WebSocket closed: ${code} ${reason || ''}`);
        this.connected = false;
        this.scheduleReconnect();
      });

      this.ws.on('error', (err) => {
        console.error('[AIS] WebSocket error:', err.message);
        this.connected = false;
      });
    } catch (err) {
      console.error('[AIS] Failed to create WebSocket:', err.message);
      this.scheduleReconnect();
    }
  }

  /**
   * Reconnect with exponential backoff.
   */
  scheduleReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('[AIS] Max reconnect attempts reached, giving up');
      return;
    }

    const delay = Math.min(30000, 1000 * Math.pow(2, this.reconnectAttempts));
    this.reconnectAttempts++;
    console.log(`[AIS] Reconnecting in ${delay / 1000}s (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);

    this.reconnectTimer = setTimeout(() => this.connect(), delay);
  }

  /**
   * Handle incoming AIS position report.
   */
  handleMessage(msg) {
    const meta = msg.MetaData;
    const posReport = msg.Message?.PositionReport;

    if (!meta || !posReport) return;

    const mmsi = String(meta.MMSI || '');
    if (!mmsi) return;

    const lat = meta.latitude ?? posReport.Latitude;
    const lon = meta.longitude ?? posReport.Longitude;

    // Skip invalid coordinates
    if (lat == null || lon == null || lat === 0 && lon === 0) return;
    if (lat < -90 || lat > 90 || lon < -180 || lon > 180) return;

    const typeCode = meta.ShipType ?? 0;
    const category = categorizeVesselType(typeCode);

    this.vessels.set(mmsi, {
      mmsi,
      name: (meta.ShipName || '').trim() || `MMSI ${mmsi}`,
      lat,
      lon,
      speed: posReport.Sog ?? null, // speed over ground (knots)
      course: posReport.Cog ?? null, // course over ground (degrees)
      heading: posReport.TrueHeading ?? null,
      vesselType: typeCode,
      vesselCategory: category,
      vesselTypeName: vesselTypeName(category),
      navStatus: posReport.NavigationalStatus ?? null,
      navStatusText: navStatusText(posReport.NavigationalStatus),
      destination: (meta.Destination || '').trim() || null,
      flag: (meta.country || '').trim() || null,
      lastUpdated: new Date().toISOString(),
    });

    // Cap memory usage
    if (this.vessels.size > MAX_VESSELS) {
      // Remove oldest entries
      const sorted = [...this.vessels.entries()].sort(
        (a, b) => new Date(a[1].lastUpdated) - new Date(b[1].lastUpdated)
      );
      const toRemove = sorted.slice(0, this.vessels.size - MAX_VESSELS + 1000);
      toRemove.forEach(([key]) => this.vessels.delete(key));
    }

    this.messageCount++;
    this.lastMessageAt = new Date().toISOString();
  }

  /**
   * Remove vessels not updated within STALE_TTL_MS.
   */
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

  /**
   * Get current vessel positions, optionally filtered by type.
   * @param {object} [opts]
   * @param {string} [opts.type='all'] - Filter: all|tanker|cargo|passenger|fishing|military|tug|other
   * @returns {{ vessels: Array, summary: object, updatedAt: string }}
   */
  getVessels(opts = {}) {
    const { type = 'all' } = opts;

    let vessels = [...this.vessels.values()];

    if (type && type !== 'all') {
      vessels = vessels.filter(v => v.vesselCategory === type);
    }

    // Compute summary by type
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

  /**
   * Stop the service and clean up.
   */
  stop() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    if (this.pruneTimer) clearInterval(this.pruneTimer);
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    this.vessels.clear();
    this.connected = false;
    console.log('[AIS] Service stopped');
  }
}

export const aisService = new AISService();

// Auto-start on import
aisService.start();

export default aisService;
