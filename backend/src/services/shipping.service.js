/**
 * Unified Shipping & Maritime Security Service
 * Merges trade flow monitoring with supply chain vulnerability assessment.
 *
 * Sources: NewsData.io / Google News RSS / GDELT (3-tier) for shipping/trade articles
 *          Static chokepoint reference data (locations, trade %, oil flow)
 *          Cross-references: sanctions, earthquakes, commodities caches
 *
 * Cache: 10 minutes (faster refresh for dynamic incident tracking)
 */

import { cacheService } from './cache.service.js';
import { fetchNews } from './news.client.js';

const CACHE_KEY = 'shipping:combined';
const CACHE_TTL = 600; // 10 minutes — faster for incident tracking

/**
 * Major maritime chokepoints with full metadata for risk assessment.
 */
const CHOKEPOINTS = [
  {
    id: 'suez', name: 'Suez Canal',
    lat: 30.46, lon: 32.34,
    traffic: '12-15% global trade',
    dailyTraffic: 50, oilFlow: 5.5, tradeValue: 10,
    region: 'MENA',
    vulnerabilities: ['conflict', 'blockage', 'geopolitical'],
    keywords: ['suez canal', 'suez', 'red sea shipping'],
  },
  {
    id: 'hormuz', name: 'Strait of Hormuz',
    lat: 26.56, lon: 56.25,
    traffic: '20% global oil',
    dailyTraffic: 40, oilFlow: 21, tradeValue: 5,
    region: 'Persian Gulf',
    vulnerabilities: ['iran-tensions', 'conflict', 'mines', 'military-operations'],
    keywords: ['strait of hormuz', 'hormuz', 'persian gulf shipping', 'iran strait', 'iran shipping', 'iran navy'],
  },
  {
    id: 'malacca', name: 'Strait of Malacca',
    lat: 2.5, lon: 101.5,
    traffic: '25% global trade',
    dailyTraffic: 80, oilFlow: 16, tradeValue: 8,
    region: 'Southeast Asia',
    vulnerabilities: ['piracy', 'congestion', 'weather'],
    keywords: ['malacca strait', 'malacca', 'singapore strait'],
  },
  {
    id: 'panama', name: 'Panama Canal',
    lat: 9.08, lon: -79.68,
    traffic: '5% global trade',
    dailyTraffic: 35, oilFlow: 0.9, tradeValue: 3,
    region: 'Central America',
    vulnerabilities: ['drought', 'capacity', 'climate'],
    keywords: ['panama canal', 'panama shipping', 'panama drought'],
  },
  {
    id: 'bab-el-mandeb', name: 'Bab el-Mandeb Strait',
    lat: 12.58, lon: 43.33,
    traffic: '10% global trade',
    dailyTraffic: 30, oilFlow: 6.2, tradeValue: 4,
    region: 'Red Sea',
    vulnerabilities: ['houthi-attacks', 'piracy', 'conflict'],
    keywords: ['bab el-mandeb', 'bab al-mandab', 'red sea attack', 'houthi ship', 'yemen shipping'],
  },
  {
    id: 'turkish-straits', name: 'Turkish Straits (Bosphorus)',
    lat: 41.12, lon: 29.05,
    traffic: '3% global oil',
    dailyTraffic: 45, oilFlow: 3.0, tradeValue: 2,
    region: 'Black Sea',
    vulnerabilities: ['geopolitical', 'congestion', 'russia-ukraine'],
    keywords: ['bosphorus', 'turkish straits', 'dardanelles', 'black sea shipping'],
  },
  {
    id: 'dover', name: 'Strait of Dover',
    lat: 51.0, lon: 1.5,
    traffic: '500+ ships/day',
    dailyTraffic: 400, oilFlow: 0, tradeValue: 6,
    region: 'Europe',
    vulnerabilities: ['weather', 'congestion', 'regulation'],
    keywords: ['dover strait', 'english channel shipping'],
  },
  {
    id: 'gibraltar', name: 'Strait of Gibraltar',
    lat: 35.96, lon: -5.35,
    traffic: 'Med-Atlantic gateway',
    dailyTraffic: 300, oilFlow: 2.5, tradeValue: 5,
    region: 'Mediterranean',
    vulnerabilities: ['congestion', 'migration', 'weather'],
    keywords: ['gibraltar strait', 'gibraltar shipping'],
  },
  {
    id: 'taiwan', name: 'Taiwan Strait',
    lat: 24.5, lon: 119.5,
    traffic: '~50% container ships',
    dailyTraffic: 240, oilFlow: 4.5, tradeValue: 12,
    region: 'East Asia',
    vulnerabilities: ['geopolitical', 'military', 'blockade-risk'],
    keywords: ['taiwan strait', 'taiwan shipping', 'south china sea'],
  },
  {
    id: 'cape', name: 'Cape of Good Hope',
    lat: -34.36, lon: 18.49,
    traffic: 'Alternative to Suez',
    dailyTraffic: 25, oilFlow: 6, tradeValue: 3,
    region: 'Southern Africa',
    vulnerabilities: ['weather', 'distance-cost', 'diversion-route'],
    keywords: ['cape of good hope', 'cape route shipping'],
  },
];

/**
 * Incident-detection keywords — articles matching these indicate active disruptions.
 */
const INCIDENT_KEYWORDS = [
  'attack', 'attacked', 'bomb', 'bombed', 'missile', 'strike', 'struck',
  'seized', 'seize', 'hijack', 'blockade', 'blocked', 'closed', 'closure',
  'mine', 'mines', 'mined', 'drone', 'explosion', 'fire', 'sunk', 'sinking',
  'collision', 'grounded', 'aground', 'stranded', 'detained', 'diverted',
  'disrupted', 'disruption', 'suspended', 'halted', 'reroute', 'rerouted',
  'warning', 'threat', 'military', 'navy', 'warship', 'escort',
  'insurance', 'premium', 'war risk',
];

const SHIPPING_QUERIES = [
  'shipping disruption OR "supply chain" OR "port congestion" OR "freight rates"',
  '"Red Sea" shipping OR "Suez Canal" OR "Panama Canal" drought OR "Strait of Hormuz"',
  '"trade war" OR "trade dispute" OR "export ban" OR "import restriction"',
  '"Strait of Hormuz" attack OR Iran shipping OR "Persian Gulf" military OR tanker attack',
  '"Bab el-Mandeb" OR Houthi ship OR "Red Sea attack" OR "maritime security"',
];

/**
 * Haversine distance between two points in km.
 */
function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Check if an article title/summary matches a chokepoint's keywords.
 */
function matchesChokepoint(article, cp) {
  const text = `${article.title || ''} ${article.summary || ''}`.toLowerCase();
  return cp.keywords.some(kw => text.includes(kw));
}

/**
 * Check if an article indicates an active incident (attack, disruption, etc).
 */
function isIncidentArticle(article) {
  const text = `${article.title || ''} ${article.summary || ''}`.toLowerCase();
  return INCIDENT_KEYWORDS.some(kw => text.includes(kw));
}

/**
 * Derive a dynamic status and risk boost from news articles for a given chokepoint.
 */
function analyzeArticlesForChokepoint(articles, cp) {
  const matched = articles.filter(a => matchesChokepoint(a, cp));
  const incidents = matched.filter(a => isIncidentArticle(a));

  // Score based on volume and severity
  let newsRiskBoost = 0;
  let status = 'operational';
  const recentIncidents = [];

  if (incidents.length > 0) {
    // More incidents = higher risk
    newsRiskBoost = Math.min(25, incidents.length * 5);

    // Check for severe keywords (attacks, military action)
    const severeKeywords = ['attack', 'bomb', 'missile', 'strike', 'sunk', 'explosion', 'military', 'war'];
    const hasSevere = incidents.some(a => {
      const text = `${a.title || ''} ${a.summary || ''}`.toLowerCase();
      return severeKeywords.some(kw => text.includes(kw));
    });

    if (hasSevere && incidents.length >= 2) {
      status = 'disrupted';
      newsRiskBoost = Math.min(35, newsRiskBoost + 10);
    } else if (hasSevere || incidents.length >= 3) {
      status = 'restricted';
      newsRiskBoost = Math.min(30, newsRiskBoost + 5);
    } else if (incidents.length >= 1) {
      status = 'restricted';
    }

    // Collect recent incidents for display
    incidents.slice(0, 5).forEach(a => {
      recentIncidents.push({
        title: a.title,
        source: a.source,
        date: a.date,
        url: a.url,
        severity: hasSevere ? 'high' : 'moderate',
      });
    });
  } else if (matched.length > 3) {
    // Elevated news volume without confirmed incidents
    newsRiskBoost = Math.min(10, matched.length * 2);
  }

  return { newsRiskBoost, status, recentIncidents, articleCount: matched.length };
}

async function fetchShippingArticles() {
  const allArticles = [];

  const results = await Promise.allSettled(
    SHIPPING_QUERIES.map(query =>
      fetchNews(query, { maxResults: 25, timespan: '7d', caller: 'Shipping' })
    )
  );

  results.forEach(r => {
    if (r.status === 'fulfilled') allArticles.push(...r.value);
  });

  // Deduplicate by URL
  const seen = new Set();
  return allArticles
    .filter(article => {
      if (seen.has(article.url)) return false;
      seen.add(article.url);
      return true;
    })
    .slice(0, 75);
}

/**
 * Assess chokepoint risk using cached cross-service data + live news analysis.
 */
async function assessChokepoints(articles) {
  const [sanctionsData, earthquakeData] = await Promise.all([
    cacheService.get('sanctions:data'),
    cacheService.get('usgs:earthquakes'),
  ]);

  return CHOKEPOINTS.map(cp => {
    let riskScore = 10; // baseline risk
    const riskFactors = [];

    // ── News-driven dynamic risk ──
    const newsAnalysis = analyzeArticlesForChokepoint(articles, cp);
    if (newsAnalysis.newsRiskBoost > 0) {
      riskScore += newsAnalysis.newsRiskBoost;
      const desc = newsAnalysis.recentIncidents.length > 0
        ? `${newsAnalysis.recentIncidents.length} active incident(s) detected in news`
        : `Elevated news coverage (${newsAnalysis.articleCount} articles)`;
      riskFactors.push({
        type: 'news-incidents',
        detail: desc,
        impact: newsAnalysis.newsRiskBoost,
      });
    }

    // ── Earthquake proximity risk ──
    if (earthquakeData?.events) {
      const nearbyQuakes = earthquakeData.events.filter(eq => {
        const dist = haversineDistance(cp.lat, cp.lon, eq.lat, eq.lon);
        return dist < 500 && eq.magnitude >= 5.0;
      });
      if (nearbyQuakes.length > 0) {
        const maxMag = Math.max(...nearbyQuakes.map(q => q.magnitude));
        const quakeRisk = Math.min(30, (maxMag - 4) * 10);
        riskScore += quakeRisk;
        riskFactors.push({
          type: 'earthquake',
          detail: `${nearbyQuakes.length} M5+ earthquake(s) within 500km (max M${maxMag.toFixed(1)})`,
          impact: quakeRisk,
        });
      }
    }

    // ── Sanctions-related risk ──
    if (sanctionsData && cp.vulnerabilities.includes('geopolitical')) {
      riskScore += 10;
      riskFactors.push({ type: 'sanctions', detail: 'Active sanctions affect transit routes', impact: 10 });
    }

    // ── Structural / ongoing conflict risks ──
    if (cp.id === 'bab-el-mandeb' || cp.id === 'suez') {
      riskScore += 20;
      riskFactors.push({ type: 'conflict', detail: 'Active conflict zone — Houthi attacks on commercial shipping', impact: 20 });
    }

    if (cp.id === 'hormuz') {
      // Iran war escalation — major disruption to global oil transit
      riskScore += 30;
      riskFactors.push({ type: 'conflict', detail: 'Iran conflict — military operations disrupting strait; tanker attacks reported', impact: 30 });
    }

    if (cp.id === 'turkish-straits') {
      riskScore += 10;
      riskFactors.push({ type: 'conflict', detail: 'Russia-Ukraine war affects Black Sea shipping', impact: 10 });
    }

    if (cp.id === 'panama') {
      riskScore += 15;
      riskFactors.push({ type: 'climate', detail: 'Drought conditions limiting canal capacity — transit restrictions active', impact: 15 });
    }

    if (cp.id === 'taiwan') {
      riskScore += 10;
      riskFactors.push({ type: 'geopolitical', detail: 'Cross-strait tensions — military exercises affect shipping lanes', impact: 10 });
    }

    // ── Oil flow importance multiplier ──
    if (cp.oilFlow > 10) riskScore = Math.round(riskScore * 1.2);
    else if (cp.oilFlow > 5) riskScore = Math.round(riskScore * 1.1);

    // ── Classify risk level ──
    let riskLevel = 'low';
    if (riskScore >= 60) riskLevel = 'critical';
    else if (riskScore >= 40) riskLevel = 'high';
    else if (riskScore >= 25) riskLevel = 'moderate';
    else if (riskScore >= 15) riskLevel = 'elevated';

    // Use news-derived status, or infer from risk level
    let status = newsAnalysis.status;
    if (status === 'operational' && riskLevel === 'critical') status = 'disrupted';
    else if (status === 'operational' && riskLevel === 'high') status = 'restricted';

    return {
      ...cp,
      riskScore: Math.min(100, riskScore),
      riskLevel,
      riskFactors,
      status,
      incidents: newsAnalysis.recentIncidents,
      newsArticleCount: newsAnalysis.articleCount,
    };
  }).sort((a, b) => b.riskScore - a.riskScore);
}

export const shippingService = {
  async getCombinedData() {
    const cached = await cacheService.get(CACHE_KEY);
    if (cached) return cached;

    console.log('[Shipping] Fetching unified shipping & supply chain data...');

    const articles = await fetchShippingArticles();
    const chokepoints = await assessChokepoints(articles);

    const critical = chokepoints.filter(c => c.riskLevel === 'critical');
    const high = chokepoints.filter(c => c.riskLevel === 'high');
    const disrupted = chokepoints.filter(c => c.status === 'disrupted');
    const restricted = chokepoints.filter(c => c.status === 'restricted');
    const totalOilAtRisk = [...critical, ...high].reduce((sum, c) => sum + c.oilFlow, 0);
    const allIncidents = chokepoints.flatMap(cp =>
      cp.incidents.map(inc => ({ ...inc, chokepoint: cp.name, chokepointId: cp.id }))
    );

    const result = {
      chokepoints,
      tradeNews: articles,
      incidents: allIncidents,
      summary: {
        totalChokepoints: chokepoints.length,
        criticalCount: critical.length,
        highRiskCount: high.length,
        disrupted: disrupted.length,
        restricted: restricted.length,
        totalOilAtRiskMbpd: Math.round(totalOilAtRisk * 10) / 10,
        mostCritical: chokepoints[0]?.name,
        overallRisk: critical.length > 0 ? 'critical' : high.length > 0 ? 'elevated' : 'normal',
        totalArticles: articles.length,
        totalIncidents: allIncidents.length,
      },
      source: 'Composite: Shipping + Sanctions + USGS + GDELT + News',
      updatedAt: new Date().toISOString(),
    };

    await cacheService.set(CACHE_KEY, result, CACHE_TTL);
    console.log(`[Shipping] Cached: ${critical.length} critical, ${high.length} high, ${disrupted.length} disrupted, ${allIncidents.length} incidents`);
    return result;
  },
};
