/**
 * Dynamic Strikes Service — Location-aware event extraction
 *
 * Scans GDELT articles and RSS news for location mentions + military
 * activity keywords to produce geolocated conflict events that appear
 * automatically on the map.
 *
 * Architecture:
 *   1. Location dictionary with coordinates for the full conflict theater
 *   2. Activity keyword categories (strike, missile, naval, movement, defense)
 *   3. Headline scanner that matches location + activity → GeoJSON events
 *   4. Deduplication by location + time window
 *
 * Cache TTL: 15 minutes (key: iran-conflict:dynamic-strikes)
 */

import { cacheService } from './cache.service.js';

const CACHE_KEY = 'iran-conflict:dynamic-strikes';
const CACHE_TTL = 900; // 15 min

// ─── Location dictionary ───
// Each entry: { name, aliases (lowercase), lat, lon, region, side }
// side: 'sideA' = coalition, 'sideB' = Iran/aligned, 'neutral' = contested/civilian
const LOCATIONS = [
  // ── Iranian cities ──
  { name: 'Tehran', aliases: ['tehran'], lat: 35.69, lon: 51.39, region: 'iran', side: 'sideB' },
  { name: 'Isfahan', aliases: ['isfahan', 'esfahan'], lat: 32.65, lon: 51.68, region: 'iran', side: 'sideB' },
  { name: 'Tabriz', aliases: ['tabriz'], lat: 38.08, lon: 46.29, region: 'iran', side: 'sideB' },
  { name: 'Shiraz', aliases: ['shiraz'], lat: 29.59, lon: 52.58, region: 'iran', side: 'sideB' },
  { name: 'Mashhad', aliases: ['mashhad', 'mashad'], lat: 36.30, lon: 59.60, region: 'iran', side: 'sideB' },
  { name: 'Kerman', aliases: ['kerman'], lat: 30.28, lon: 57.08, region: 'iran', side: 'sideB' },
  { name: 'Bandar Abbas', aliases: ['bandar abbas', 'bandarabbas'], lat: 27.19, lon: 56.28, region: 'iran', side: 'sideB' },
  { name: 'Bushehr', aliases: ['bushehr', 'boushehr'], lat: 28.92, lon: 50.84, region: 'iran', side: 'sideB' },
  { name: 'Ahvaz', aliases: ['ahvaz', 'ahwaz'], lat: 31.32, lon: 48.69, region: 'iran', side: 'sideB' },
  { name: 'Kermanshah', aliases: ['kermanshah'], lat: 34.31, lon: 47.07, region: 'iran', side: 'sideB' },
  { name: 'Qom', aliases: ['qom', 'qum'], lat: 34.64, lon: 50.88, region: 'iran', side: 'sideB' },
  { name: 'Arak', aliases: ['arak'], lat: 34.09, lon: 49.69, region: 'iran', side: 'sideB' },
  { name: 'Dezful', aliases: ['dezful', 'dezfoul'], lat: 32.38, lon: 48.40, region: 'iran', side: 'sideB' },
  { name: 'Hamadan', aliases: ['hamadan', 'hamedan'], lat: 34.80, lon: 48.52, region: 'iran', side: 'sideB' },
  { name: 'Yazd', aliases: ['yazd'], lat: 31.90, lon: 54.37, region: 'iran', side: 'sideB' },
  { name: 'Rasht', aliases: ['rasht'], lat: 37.28, lon: 49.58, region: 'iran', side: 'sideB' },
  { name: 'Chabahar', aliases: ['chabahar', 'chahbahar'], lat: 25.29, lon: 60.64, region: 'iran', side: 'sideB' },
  { name: 'Semnan', aliases: ['semnan'], lat: 35.57, lon: 53.39, region: 'iran', side: 'sideB' },
  { name: 'Shahrud', aliases: ['shahrud', 'shahroud'], lat: 36.42, lon: 55.04, region: 'iran', side: 'sideB' },

  // ── Iranian nuclear / military sites ──
  { name: 'Natanz', aliases: ['natanz'], lat: 33.725, lon: 51.735, region: 'iran', side: 'sideB' },
  { name: 'Fordow', aliases: ['fordow', 'fordo'], lat: 34.882, lon: 51.585, region: 'iran', side: 'sideB' },
  { name: 'Parchin', aliases: ['parchin'], lat: 35.49, lon: 51.78, region: 'iran', side: 'sideB' },

  // ── Iraqi cities ──
  { name: 'Mosul', aliases: ['mosul'], lat: 36.34, lon: 43.15, region: 'iraq', side: 'neutral' },
  { name: 'Baghdad', aliases: ['baghdad'], lat: 33.31, lon: 44.37, region: 'iraq', side: 'neutral' },
  { name: 'Basra', aliases: ['basra'], lat: 30.51, lon: 47.81, region: 'iraq', side: 'neutral' },
  { name: 'Kirkuk', aliases: ['kirkuk'], lat: 35.47, lon: 44.39, region: 'iraq', side: 'neutral' },
  { name: 'Erbil', aliases: ['erbil', 'irbil', 'arbil'], lat: 36.19, lon: 44.01, region: 'iraq', side: 'sideA' },
  { name: 'Tikrit', aliases: ['tikrit'], lat: 34.60, lon: 43.67, region: 'iraq', side: 'neutral' },
  { name: 'Fallujah', aliases: ['fallujah', 'falluja'], lat: 33.35, lon: 43.78, region: 'iraq', side: 'neutral' },
  { name: 'Ramadi', aliases: ['ramadi'], lat: 33.43, lon: 43.30, region: 'iraq', side: 'neutral' },
  { name: 'Sulaymaniyah', aliases: ['sulaymaniyah', 'suleimaniya'], lat: 35.56, lon: 45.44, region: 'iraq', side: 'neutral' },
  { name: 'Karbala', aliases: ['karbala'], lat: 32.62, lon: 44.02, region: 'iraq', side: 'neutral' },
  { name: 'Najaf', aliases: ['najaf'], lat: 32.00, lon: 44.34, region: 'iraq', side: 'neutral' },
  { name: 'Al Asad', aliases: ['al asad', 'ain al-asad', 'ain al asad'], lat: 33.78, lon: 42.44, region: 'iraq', side: 'sideA' },

  // ── Gulf / Coalition ──
  { name: 'Doha', aliases: ['doha', 'al udeid'], lat: 25.29, lon: 51.53, region: 'gulf', side: 'sideA' },
  { name: 'Manama', aliases: ['manama', 'bahrain'], lat: 26.23, lon: 50.59, region: 'gulf', side: 'sideA' },
  { name: 'Abu Dhabi', aliases: ['abu dhabi', 'al dhafra'], lat: 24.45, lon: 54.65, region: 'gulf', side: 'sideA' },
  { name: 'Dubai', aliases: ['dubai', 'jebel ali'], lat: 25.20, lon: 55.27, region: 'gulf', side: 'sideA' },
  { name: 'Kuwait City', aliases: ['kuwait', 'kuwait city', 'ali al salem', 'camp arifjan'], lat: 29.38, lon: 47.99, region: 'gulf', side: 'sideA' },
  { name: 'Riyadh', aliases: ['riyadh', 'prince sultan air base'], lat: 24.71, lon: 46.68, region: 'gulf', side: 'sideA' },
  { name: 'Muscat', aliases: ['muscat', 'oman'], lat: 23.59, lon: 58.54, region: 'gulf', side: 'neutral' },

  // ── Israel ──
  { name: 'Tel Aviv', aliases: ['tel aviv'], lat: 32.08, lon: 34.78, region: 'israel', side: 'sideA' },
  { name: 'Jerusalem', aliases: ['jerusalem'], lat: 31.77, lon: 35.23, region: 'israel', side: 'sideA' },
  { name: 'Haifa', aliases: ['haifa'], lat: 32.79, lon: 34.99, region: 'israel', side: 'sideA' },
  { name: 'Beer Sheva', aliases: ['beer sheva', 'beersheba', 'be\'er sheva', 'nevatim'], lat: 31.25, lon: 34.79, region: 'israel', side: 'sideA' },
  { name: 'Dimona', aliases: ['dimona'], lat: 31.07, lon: 35.03, region: 'israel', side: 'sideA' },

  // ── Lebanon / Syria (proxy theater) ──
  { name: 'Beirut', aliases: ['beirut'], lat: 33.89, lon: 35.50, region: 'levant', side: 'neutral' },
  { name: 'Damascus', aliases: ['damascus'], lat: 33.51, lon: 36.29, region: 'levant', side: 'neutral' },
  { name: 'Aleppo', aliases: ['aleppo'], lat: 36.20, lon: 37.16, region: 'levant', side: 'neutral' },
  { name: 'Deir ez-Zor', aliases: ['deir ez-zor', 'deir ezzor', 'deir al-zor'], lat: 35.34, lon: 40.14, region: 'levant', side: 'neutral' },

  // ── Yemen / Red Sea ──
  { name: 'Sanaa', aliases: ['sanaa', 'sana\'a'], lat: 15.37, lon: 44.19, region: 'yemen', side: 'sideB' },
  { name: 'Hodeidah', aliases: ['hodeidah', 'hudaydah', 'al hudaydah'], lat: 14.80, lon: 42.95, region: 'yemen', side: 'sideB' },
  { name: 'Aden', aliases: ['aden'], lat: 12.80, lon: 45.04, region: 'yemen', side: 'neutral' },

  // ── Strategic waterways / areas ──
  { name: 'Strait of Hormuz', aliases: ['strait of hormuz', 'hormuz', 'strait hormuz'], lat: 26.56, lon: 56.25, region: 'waterway', side: 'neutral' },
  { name: 'Persian Gulf', aliases: ['persian gulf', 'arabian gulf'], lat: 26.00, lon: 52.00, region: 'waterway', side: 'neutral' },
  { name: 'Gulf of Oman', aliases: ['gulf of oman'], lat: 24.50, lon: 58.50, region: 'waterway', side: 'neutral' },
  { name: 'Red Sea', aliases: ['red sea'], lat: 20.00, lon: 38.50, region: 'waterway', side: 'neutral' },
  { name: 'Bab el-Mandeb', aliases: ['bab el-mandeb', 'bab al-mandab', 'bab el mandeb'], lat: 12.58, lon: 43.33, region: 'waterway', side: 'neutral' },
  { name: 'Arabian Sea', aliases: ['arabian sea'], lat: 15.00, lon: 62.00, region: 'waterway', side: 'neutral' },
  { name: 'Suez Canal', aliases: ['suez canal', 'suez'], lat: 30.46, lon: 32.34, region: 'waterway', side: 'neutral' },

  // ── Pakistan (escalation watch) ──
  { name: 'Islamabad', aliases: ['islamabad'], lat: 33.69, lon: 73.04, region: 'pakistan', side: 'neutral' },
  { name: 'Karachi', aliases: ['karachi'], lat: 24.86, lon: 67.01, region: 'pakistan', side: 'neutral' },
];

// Precompute lowercase alias → location index for fast lookup
const ALIAS_MAP = new Map();
for (const loc of LOCATIONS) {
  for (const alias of loc.aliases) {
    ALIAS_MAP.set(alias, loc);
  }
  // Also index the canonical name (lowercase)
  ALIAS_MAP.set(loc.name.toLowerCase(), loc);
}

// Sort aliases by length descending so longer matches take priority
const SORTED_ALIASES = [...ALIAS_MAP.keys()].sort((a, b) => b.length - a.length);

// ─── Activity keyword categories ───
const ACTIVITY_KEYWORDS = {
  strike: [
    'struck', 'bombed', 'bombing', 'airstrikes', 'airstrike', 'air strike',
    'targeted', 'destroyed', 'attacked', 'shelled', 'shelling', 'blasted',
    'explosion', 'detonation', 'cratered', 'leveled', 'obliterated',
    'hits', 'hit by', 'strikes on', 'strike on', 'strikes against',
  ],
  missile: [
    'missile', 'missiles', 'ballistic', 'cruise missile', 'tomahawk',
    'jassm', 'emad', 'kheibar', 'fattah', 'paveh', 'shahed', 'drone strike',
    'drone attack', 'rocket', 'rockets', 'barrage', 'salvo', 'volley',
    'icbm', 'warhead',
  ],
  naval: [
    'naval', 'fleet', 'carrier', 'warship', 'blockade', 'maritime',
    'destroyer', 'frigate', 'submarine', 'torpedo', 'mine', 'mines',
    'patrol boat', 'fast attack craft', 'tanker seized', 'shipping lane',
    'carrier strike group',
  ],
  movement: [
    'deployed', 'deploying', 'deployment', 'mobilized', 'mobilization',
    'positioned', 'advancing', 'reinforced', 'reinforcements', 'convoy',
    'troops', 'forces moved', 'buildup', 'build-up', 'staging',
    'repositioned', 'redeployed',
  ],
  defense: [
    'intercepted', 'intercept', 'shot down', 'air defense', 'air defence',
    'iron dome', 'arrow', 'david\'s sling', 'patriot', 'thaad',
    's-300', 'bavar-373', 'khordad', 'anti-aircraft', 'anti-missile',
    'shield', 'defended',
  ],
};

// Flatten all keywords for quick scanning
const ALL_ACTIVITY_KEYWORDS = [];
for (const [category, keywords] of Object.entries(ACTIVITY_KEYWORDS)) {
  for (const kw of keywords) {
    ALL_ACTIVITY_KEYWORDS.push({ keyword: kw, category });
  }
}
// Sort by length descending (match longer phrases first)
ALL_ACTIVITY_KEYWORDS.sort((a, b) => b.keyword.length - a.keyword.length);

// ─── Event extraction ───

/**
 * Extract geolocated conflict events from a list of articles.
 *
 * @param {Array<{title: string, url?: string, source?: string, date?: string, summary?: string}>} articles
 * @returns {Array<object>} Extracted events with location, type, confidence
 */
function extractEvents(articles) {
  const events = [];

  for (const article of articles) {
    const text = `${article.title || ''} ${article.summary || ''}`.toLowerCase();
    if (!text.trim()) continue;

    // Find location matches
    const matchedLocations = [];
    for (const alias of SORTED_ALIASES) {
      // Word boundary check: ensure alias isn't part of a larger word
      const idx = text.indexOf(alias);
      if (idx === -1) continue;

      const before = idx > 0 ? text[idx - 1] : ' ';
      const after = idx + alias.length < text.length ? text[idx + alias.length] : ' ';
      const isBoundary = (c) => /[\s,.:;!?'"()\-/]/.test(c);

      if (isBoundary(before) && isBoundary(after)) {
        const loc = ALIAS_MAP.get(alias);
        // Avoid duplicate locations in same article
        if (!matchedLocations.find((m) => m.name === loc.name)) {
          matchedLocations.push(loc);
        }
      }
    }

    if (matchedLocations.length === 0) continue;

    // Find activity keyword matches
    const matchedActivities = [];
    for (const { keyword, category } of ALL_ACTIVITY_KEYWORDS) {
      if (text.includes(keyword)) {
        if (!matchedActivities.find((m) => m.category === category)) {
          matchedActivities.push({ keyword, category });
        }
      }
    }

    // Determine event type from matched activities
    const eventType = matchedActivities.length > 0
      ? matchedActivities[0].category
      : 'general';

    // Confidence: high if location + activity keyword, medium if just location in conflict context
    const confidence = matchedActivities.length > 0 ? 'high' : 'medium';

    // Create an event for each matched location
    for (const loc of matchedLocations) {
      events.push({
        locationName: loc.name,
        lat: loc.lat,
        lon: loc.lon,
        region: loc.region,
        side: loc.side,
        eventType,
        activityCategories: matchedActivities.map((a) => a.category),
        headline: article.title || '',
        sourceUrl: article.url || article.link || '',
        source: article.source || article.feedName || '',
        timestamp: article.date || article.publishedAt || new Date().toISOString(),
        confidence,
      });
    }
  }

  return events;
}

/**
 * Deduplicate events by location + time window.
 * Same location within 2 hours → keep the most recent, aggregate sources.
 */
function deduplicateEvents(events) {
  const DEDUP_WINDOW_MS = 2 * 60 * 60 * 1000; // 2 hours
  const grouped = new Map();

  for (const evt of events) {
    const key = evt.locationName;
    if (!grouped.has(key)) {
      grouped.set(key, []);
    }
    grouped.get(key).push(evt);
  }

  const deduped = [];

  for (const [, group] of grouped) {
    // Sort by timestamp descending
    group.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    const used = new Set();
    for (const evt of group) {
      const evtTime = new Date(evt.timestamp).getTime();

      // Check if this event is within the dedup window of an already-kept event
      let isDuplicate = false;
      for (const keptIdx of used) {
        const keptTime = new Date(group[keptIdx].timestamp).getTime();
        if (Math.abs(evtTime - keptTime) < DEDUP_WINDOW_MS) {
          // Merge: add this headline as an additional source
          if (!group[keptIdx].additionalSources) {
            group[keptIdx].additionalSources = [];
          }
          group[keptIdx].additionalSources.push({
            headline: evt.headline,
            source: evt.source,
            sourceUrl: evt.sourceUrl,
          });
          // Upgrade confidence if the new event has higher
          if (evt.confidence === 'high' && group[keptIdx].confidence !== 'high') {
            group[keptIdx].confidence = 'high';
          }
          // Merge activity categories
          for (const cat of evt.activityCategories) {
            if (!group[keptIdx].activityCategories.includes(cat)) {
              group[keptIdx].activityCategories.push(cat);
            }
          }
          isDuplicate = true;
          break;
        }
      }

      if (!isDuplicate) {
        used.add(group.indexOf(evt));
        deduped.push(evt);
      }
    }
  }

  // Sort final list by timestamp descending
  deduped.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  return deduped;
}

/**
 * Convert extracted events to GeoJSON FeatureCollection.
 */
function toGeoJSON(events) {
  return {
    type: 'FeatureCollection',
    features: events.map((evt, idx) => ({
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [evt.lon, evt.lat],
      },
      properties: {
        id: `ds-${evt.locationName.toLowerCase().replace(/\s+/g, '-')}-${idx}`,
        locationName: evt.locationName,
        eventType: evt.eventType,
        activityCategories: evt.activityCategories,
        headline: evt.headline,
        source: evt.source,
        sourceUrl: evt.sourceUrl,
        timestamp: evt.timestamp,
        confidence: evt.confidence,
        side: evt.side,
        region: evt.region,
        additionalSources: evt.additionalSources || [],
        sourceCount: 1 + (evt.additionalSources?.length || 0),
      },
    })),
  };
}

// ─── Service class ───

class DynamicStrikesService {
  /**
   * Process articles from GDELT + RSS into geolocated strike events.
   *
   * @param {Array} gdeltArticles - Articles from GDELT events fetch
   * @param {Array} rssArticles - Articles from RSS news fetch
   * @returns {Promise<object>} GeoJSON FeatureCollection + metadata
   */
  async processArticles(gdeltArticles = [], rssArticles = []) {
    const cached = await cacheService.get(CACHE_KEY);
    if (cached) return cached;

    console.log(`[DynamicStrikes] Processing ${gdeltArticles.length} GDELT + ${rssArticles.length} RSS articles...`);

    // Combine all article sources
    const allArticles = [
      ...gdeltArticles.map((a) => ({ ...a, feedName: a.source || 'GDELT' })),
      ...rssArticles.map((a) => ({ ...a, feedName: a.feedName || a.source || 'RSS' })),
    ];

    // Extract events
    const rawEvents = extractEvents(allArticles);
    console.log(`[DynamicStrikes] Extracted ${rawEvents.length} raw location-matched events`);

    // Deduplicate
    const dedupedEvents = deduplicateEvents(rawEvents);
    console.log(`[DynamicStrikes] ${dedupedEvents.length} events after deduplication`);

    // Convert to GeoJSON
    const geojson = toGeoJSON(dedupedEvents);

    const result = {
      geojson,
      total: dedupedEvents.length,
      byType: {
        strike: dedupedEvents.filter((e) => e.eventType === 'strike').length,
        missile: dedupedEvents.filter((e) => e.eventType === 'missile').length,
        naval: dedupedEvents.filter((e) => e.eventType === 'naval').length,
        movement: dedupedEvents.filter((e) => e.eventType === 'movement').length,
        defense: dedupedEvents.filter((e) => e.eventType === 'defense').length,
        general: dedupedEvents.filter((e) => e.eventType === 'general').length,
      },
      byRegion: {
        iran: dedupedEvents.filter((e) => e.region === 'iran').length,
        iraq: dedupedEvents.filter((e) => e.region === 'iraq').length,
        gulf: dedupedEvents.filter((e) => e.region === 'gulf').length,
        israel: dedupedEvents.filter((e) => e.region === 'israel').length,
        waterway: dedupedEvents.filter((e) => e.region === 'waterway').length,
        other: dedupedEvents.filter((e) => !['iran', 'iraq', 'gulf', 'israel', 'waterway'].includes(e.region)).length,
      },
      fetchedAt: new Date().toISOString(),
    };

    await cacheService.set(CACHE_KEY, result, CACHE_TTL);
    return result;
  }
}

export const dynamicStrikesService = new DynamicStrikesService();
export default dynamicStrikesService;
