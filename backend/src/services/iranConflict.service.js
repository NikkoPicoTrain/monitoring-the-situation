/**
 * Iran Conflict Service
 * Fetches live Iran war data from external sources:
 *   1. GDELT events — conflict-related articles for the Iran/Middle East region
 *   2. NASA FIRMS — satellite thermal anomaly data for Iran bounding box
 *   3. Google News RSS — aggregated live news on the Iran conflict
 *
 * Architecture mirrors conflict.service.js (Russia-Ukraine) and firms.service.js.
 * Uses the shared GDELT client for rate-limited API access.
 *
 * Cache TTLs:
 *   - Events (GDELT): 30 min
 *   - Hotspots (FIRMS): 60 min
 *   - News (RSS): 15 min
 *   - Combined: 30 min
 */

import Parser from 'rss-parser';
import { cacheService } from './cache.service.js';
import { fetchGDELT } from './gdelt.client.js';
import { dynamicStrikesService } from './dynamicStrikes.service.js';

// ─── Cache configuration ───
const CACHE_KEYS = {
  events: 'iran-conflict:events',
  hotspots: 'iran-conflict:hotspots',
  news: 'iran-conflict:news',
  combined: 'iran-conflict:combined',
};

const CACHE_TTL = {
  events: 1800,   // 30 min
  hotspots: 3600,  // 60 min
  news: 900,       // 15 min
  combined: 1800,  // 30 min
};

// ─── NASA FIRMS configuration ───
// Expanded conflict zone bounding box: west,south,east,north
// Covers Iran + Iraq + Persian Gulf + Strait of Hormuz + Levant border areas
const IRAN_BBOX = '34,24,64,40';
const FIRMS_MAP_KEY = process.env.NASA_FIRMS_MAP_KEY || '';
const FIRMS_SOURCE = 'VIIRS_SNPP_NRT';
const FIRMS_DAY_RANGE = 2;

// ─── GDELT search queries ───
const GDELT_QUERIES = [
  'Iran war military strike airstrikes 2026',
  'Iran Israel US intervention bombing campaign',
  'US CENTCOM Iran Persian Gulf carrier strike',
  'Iran Strait Hormuz conflict naval blockade',
  'IRGC retaliation ballistic missiles drones',
  'Iraq Mosul Baghdad airstrike military 2026',
  'Iran missile retaliation Gulf bases Israel 2026',
  'Houthi Red Sea naval attack drone 2026',
];

// ─── RSS news feeds ───
const RSS_FEEDS = [
  {
    name: 'Iran War News',
    url: 'https://news.google.com/rss/search?q=Iran+war+military+strikes+when:3d&hl=en-US&gl=US&ceid=US:en',
  },
  {
    name: 'US Iran Intervention',
    url: 'https://news.google.com/rss/search?q=US+military+Iran+intervention+attack+when:3d&hl=en-US&gl=US&ceid=US:en',
  },
  {
    name: 'Israel Iran Strikes',
    url: 'https://news.google.com/rss/search?q=Israel+Iran+airstrikes+nuclear+when:3d&hl=en-US&gl=US&ceid=US:en',
  },
  {
    name: 'Strait of Hormuz',
    url: 'https://news.google.com/rss/search?q=Strait+Hormuz+Iran+oil+shipping+when:3d&hl=en-US&gl=US&ceid=US:en',
  },
  {
    name: 'Iraq Theater',
    url: 'https://news.google.com/rss/search?q=Iraq+airstrike+military+Mosul+Baghdad+when:3d&hl=en-US&gl=US&ceid=US:en',
  },
  {
    name: 'Iran Missile Retaliation',
    url: 'https://news.google.com/rss/search?q=Iran+missile+retaliation+attack+Gulf+bases+when:3d&hl=en-US&gl=US&ceid=US:en',
  },
];

// ─── FIRMS CSV parser (same logic as firms.service.js) ───

function parseCSV(csv) {
  const lines = csv.trim().split('\n');
  if (lines.length < 2) return [];

  const headers = lines[0].split(',').map((h) => h.trim());
  const latIdx = headers.indexOf('latitude');
  const lonIdx = headers.indexOf('longitude');
  const frpIdx = headers.indexOf('frp');
  const confIdx = headers.indexOf('confidence');
  const dateIdx = headers.indexOf('acq_date');
  const timeIdx = headers.indexOf('acq_time');
  const dnIdx = headers.indexOf('daynight');
  const bright4Idx = headers.indexOf('bright_ti4');

  if (latIdx === -1 || lonIdx === -1) {
    console.warn('[IranConflict:FIRMS] CSV missing lat/lon columns:', headers.join(','));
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

function toGeoJSON(hotspots) {
  const maxFrp = Math.max(...hotspots.map((h) => h.frp), 1);

  const features = hotspots.map((h) => ({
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

// ─── Service class ───

class IranConflictService {
  constructor() {
    this.rssParser = new Parser({
      timeout: 15000,
      headers: { 'User-Agent': 'monitr/1.0 (conflict-monitor)' },
    });
  }

  /**
   * Fetch GDELT conflict events for the Iran region.
   */
  async getEvents() {
    const cached = await cacheService.get(CACHE_KEYS.events);
    if (cached) return cached;

    console.log('[IranConflict] Fetching GDELT events...');
    try {
      const results = await Promise.allSettled(
        GDELT_QUERIES.map((q) =>
          fetchGDELT(q, { maxRecords: 50, timespan: '3d', caller: 'IranConflict' })
        )
      );

      const allArticles = [];
      results.forEach((r) => {
        if (r.status === 'fulfilled') allArticles.push(...r.value);
      });

      // Deduplicate by URL
      const seen = new Set();
      const unique = allArticles
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .filter((a) => {
          if (seen.has(a.url)) return false;
          seen.add(a.url);
          return true;
        });

      const result = {
        events: unique.slice(0, 100),
        total: unique.length,
        source: 'GDELT Project',
        fetchedAt: new Date().toISOString(),
      };

      await cacheService.set(CACHE_KEYS.events, result, CACHE_TTL.events);
      console.log(`[IranConflict] ${unique.length} GDELT events fetched`);
      return result;
    } catch (error) {
      console.error('[IranConflict] GDELT fetch error:', error.message);
      return { events: [], total: 0, source: 'GDELT Project', fetchedAt: new Date().toISOString() };
    }
  }

  /**
   * Fetch NASA FIRMS satellite thermal data for the Iran bounding box.
   */
  async getHotspots() {
    if (!FIRMS_MAP_KEY) {
      console.warn('[IranConflict] NASA_FIRMS_MAP_KEY not set — skipping satellite data');
      return null;
    }

    const cached = await cacheService.get(CACHE_KEYS.hotspots);
    if (cached) return cached;

    try {
      console.log('[IranConflict] Fetching FIRMS satellite data for Iran region...');
      const url = `https://firms.modaps.eosdis.nasa.gov/api/area/csv/${FIRMS_MAP_KEY}/${FIRMS_SOURCE}/${IRAN_BBOX}/${FIRMS_DAY_RANGE}`;
      const res = await fetch(url, {
        headers: { Accept: 'text/csv' },
        signal: AbortSignal.timeout(30000),
      });

      if (!res.ok) throw new Error(`FIRMS API responded ${res.status}: ${res.statusText}`);

      const csv = await res.text();
      const hotspots = parseCSV(csv);

      const result = {
        geojson: toGeoJSON(hotspots),
        stats: {
          totalHotspots: hotspots.length,
          highConfidence: hotspots.filter((h) => h.confidence === 'h' || h.confidence === 'high').length,
          nominalConfidence: hotspots.filter((h) => h.confidence === 'n' || h.confidence === 'nominal').length,
          maxFrp: Math.max(...hotspots.map((h) => h.frp), 0),
          avgFrp: hotspots.length > 0
            ? Math.round((hotspots.reduce((s, h) => s + h.frp, 0) / hotspots.length) * 10) / 10
            : 0,
        },
        source: 'NASA FIRMS (VIIRS S-NPP)',
        sourceUrl: 'https://firms.modaps.eosdis.nasa.gov',
        satellite: FIRMS_SOURCE,
        bbox: IRAN_BBOX,
        dayRange: FIRMS_DAY_RANGE,
        fetchedAt: new Date().toISOString(),
      };

      await cacheService.set(CACHE_KEYS.hotspots, result, CACHE_TTL.hotspots);
      console.log(`[IranConflict] ${hotspots.length} hotspots fetched for Iran region (${result.stats.highConfidence} high confidence)`);
      return result;
    } catch (err) {
      console.error('[IranConflict] FIRMS fetch error:', err.message);
      return null;
    }
  }

  /**
   * Fetch live war news from RSS feeds.
   */
  async getNews(limit = 30) {
    const cached = await cacheService.get(CACHE_KEYS.news);
    if (cached) return { ...cached, items: cached.items.slice(0, limit) };

    console.log('[IranConflict] Fetching war news from RSS feeds...');
    const allItems = [];
    const results = await Promise.allSettled(
      RSS_FEEDS.map(async (feed) => {
        try {
          const parsed = await this.rssParser.parseURL(feed.url);
          return (parsed.items || []).slice(0, 20).map((item) => ({
            id: this.hashString(item.link || item.guid || item.title),
            title: item.title,
            link: item.link,
            summary: this.stripHtml(item.contentSnippet || item.content || item.summary || '').substring(0, 300),
            publishedAt: item.pubDate || item.isoDate || new Date().toISOString(),
            source: this.extractSource(item.title),
            feedName: feed.name,
          }));
        } catch (err) {
          console.error(`[IranConflict] RSS error (${feed.name}):`, err.message);
          return [];
        }
      })
    );

    results.forEach((r) => {
      if (r.status === 'fulfilled') allItems.push(...r.value);
    });

    const seen = new Set();
    const unique = allItems
      .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))
      .filter((item) => {
        if (seen.has(item.link)) return false;
        seen.add(item.link);
        return true;
      });

    const result = {
      items: unique,
      totalSources: RSS_FEEDS.length,
      fetchedAt: new Date().toISOString(),
    };

    await cacheService.set(CACHE_KEYS.news, result, CACHE_TTL.news);
    console.log(`[IranConflict] ${unique.length} news articles fetched`);
    return { ...result, items: result.items.slice(0, limit) };
  }

  /**
   * Extract dynamic strike/activity events from GDELT + RSS data.
   * Uses the dynamicStrikesService to scan headlines for location + activity mentions.
   */
  async getDynamicStrikes() {
    try {
      const [eventsRes, newsRes] = await Promise.allSettled([
        this.getEvents(),
        this.getNews(50),
      ]);

      const gdeltArticles = eventsRes.status === 'fulfilled' ? (eventsRes.value?.events || []) : [];
      const rssArticles = newsRes.status === 'fulfilled'
        ? (newsRes.value?.items || []).map((item) => ({
            title: item.title,
            url: item.link,
            source: item.source,
            date: item.publishedAt,
            summary: item.summary,
            feedName: item.feedName,
          }))
        : [];

      return await dynamicStrikesService.processArticles(gdeltArticles, rssArticles);
    } catch (err) {
      console.error('[IranConflict] Dynamic strikes error:', err.message);
      return { geojson: { type: 'FeatureCollection', features: [] }, total: 0, fetchedAt: new Date().toISOString() };
    }
  }

  /**
   * Combined endpoint — returns events + hotspots + news + dynamic strikes in one call.
   */
  async getCombinedData() {
    const cached = await cacheService.get(CACHE_KEYS.combined);
    if (cached) return cached;

    const [events, hotspots, news, strikes] = await Promise.allSettled([
      this.getEvents(),
      this.getHotspots(),
      this.getNews(15),
      this.getDynamicStrikes(),
    ]);

    const result = {
      events: events.status === 'fulfilled' ? (events.value?.events || []) : [],
      hotspots: hotspots.status === 'fulfilled' ? hotspots.value : null,
      news: news.status === 'fulfilled' ? (news.value?.items || []) : [],
      strikes: strikes.status === 'fulfilled' ? strikes.value : null,
      fetchedAt: new Date().toISOString(),
    };

    await cacheService.set(CACHE_KEYS.combined, result, CACHE_TTL.combined);
    return result;
  }

  // ─── Utilities ───

  stripHtml(html) {
    return html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
  }

  extractSource(title) {
    const match = title?.match(/ - ([^-]+)$/);
    return match ? match[1].trim() : 'Google News';
  }

  hashString(str) {
    let hash = 0;
    for (let i = 0; i < (str || '').length; i++) {
      hash = ((hash << 5) - hash) + str.charCodeAt(i);
      hash = hash & hash;
    }
    return `icf-${Math.abs(hash).toString(36)}`;
  }
}

export const iranConflictService = new IranConflictService();
export default iranConflictService;
