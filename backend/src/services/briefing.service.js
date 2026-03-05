/**
 * Briefing Service
 * Aggregates data from upstream services into structured briefings
 * with categorized headlines and overview statistics.
 */

import { cacheService } from './cache.service.js';
import { aggregationService } from './aggregation.service.js';
import { tensionIndexService } from './tensionIndex.service.js';
import { countryRiskService } from './countryRisk.service.js';
import { disastersService } from './disasters.service.js';
import { cyberService } from './cyber.service.js';

const CACHE_KEY = 'briefing:global';
const CACHE_TTL = 600; // 10 minutes

const CATEGORY_KEYWORDS = {
  conflict: ['war', 'military', 'attack', 'bomb', 'missile', 'troops', 'killed', 'battle', 'strike', 'invasion', 'ceasefire', 'conflict', 'airstrike', 'frontline'],
  politics: ['election', 'president', 'congress', 'parliament', 'vote', 'legislation', 'political', 'government', 'minister', 'summit', 'diplomacy', 'sanctions', 'treaty'],
  economy: ['economy', 'gdp', 'inflation', 'trade', 'tariff', 'stock', 'market', 'recession', 'fed', 'interest rate', 'unemployment', 'fiscal', 'debt'],
  disaster: ['earthquake', 'hurricane', 'flood', 'wildfire', 'tsunami', 'storm', 'disaster', 'evacuate', 'emergency', 'climate', 'drought', 'volcano'],
  technology: ['ai', 'artificial intelligence', 'tech', 'startup', 'innovation', 'software', 'semiconductor', 'quantum'],
  cyber: ['hack', 'cyber', 'ransomware', 'data breach', 'malware', 'vulnerability', 'ddos'],
};

function categorize(title) {
  const lower = (title || '').toLowerCase();
  for (const [cat, words] of Object.entries(CATEGORY_KEYWORDS)) {
    if (words.some(w => lower.includes(w))) return cat;
  }
  return 'other';
}

export const briefingService = {
  async getGlobalBriefing() {
    const cached = await cacheService.get(CACHE_KEY);
    if (cached) return cached;

    const [feedResult, tensionResult, riskResult, disasterResult, cyberResult] = await Promise.allSettled([
      aggregationService.getCombinedFeed({ limit: 50 }),
      tensionIndexService.getGlobalTension(),
      countryRiskService.getCountryRiskScores(),
      disastersService.getCombinedData(),
      cyberService.getCombinedData(),
    ]);

    const feed = feedResult.status === 'fulfilled' ? feedResult.value : [];
    const tension = tensionResult.status === 'fulfilled' ? tensionResult.value : null;
    const risk = riskResult.status === 'fulfilled' ? riskResult.value : null;
    const disasters = disasterResult.status === 'fulfilled' ? disasterResult.value : null;
    const cyber = cyberResult.status === 'fulfilled' ? cyberResult.value : null;

    // Categorize headlines into buckets
    const categorizedHeadlines = {};
    for (const item of feed.slice(0, 40)) {
      const cat = categorize(item.title);
      if (!categorizedHeadlines[cat]) categorizedHeadlines[cat] = [];
      categorizedHeadlines[cat].push({
        title: item.title,
        source: item.sourceName || item.source,
        date: item.publishedAt,
        url: item.url,
        category: cat,
      });
    }

    // Numeric counts for overview stats
    const disasterCount = disasters?.events?.length || disasters?.totalEvents || 0;
    const cyberCount = cyber?.incidents?.length || cyber?.summary?.total || 0;
    const conflictCount = tension?.activeConflicts?.length || tension?.ucdpSummary?.activeConflictCount || 0;

    // Top risks with score/level
    const topRisks = (risk?.countries || risk?.scores || []).slice(0, 10).map(r => ({
      country: r.country || r.name,
      score: r.score || 0,
      level: r.level || r.riskLevel || 'moderate',
    }));

    const result = {
      generatedAt: new Date().toISOString(),
      globalTension: tension ? { index: tension.index || 0, label: tension.label || '' } : null,
      topRisks,
      activeDisasters: disasterCount,
      cyberThreats: cyberCount,
      activeConflicts: conflictCount,
      electionsUpcoming: 0,
      headlines: categorizedHeadlines,
      keyDevelopments: feed.slice(0, 10).map(item => ({
        title: item.title,
        source: item.sourceName || item.source,
        date: item.publishedAt,
        url: item.url,
        category: categorize(item.title),
        type: item.contentType,
      })),
    };

    await cacheService.set(CACHE_KEY, result, CACHE_TTL);
    return result;
  },

  async getCountryBrief(countryName) {
    const cacheKey = `briefing:country:${countryName.toLowerCase()}`;
    const cached = await cacheService.get(cacheKey);
    if (cached) return cached;

    const [feedResult, riskResult] = await Promise.allSettled([
      aggregationService.getCombinedFeed({ limit: 100 }),
      countryRiskService.getCountryRiskScores(),
    ]);

    const feed = feedResult.status === 'fulfilled' ? feedResult.value : [];
    const risk = riskResult.status === 'fulfilled' ? riskResult.value : null;

    const countryRisk = (risk?.countries || risk?.scores || []).find(s =>
      (s.country || s.name || '').toLowerCase() === countryName.toLowerCase()
    ) || null;

    const countryNews = feed.filter(item => {
      const text = `${item.title || ''} ${item.summary || ''}`.toLowerCase();
      return text.includes(countryName.toLowerCase());
    }).slice(0, 10);

    const result = {
      country: countryName,
      risk: countryRisk,
      recentNews: countryNews.map(item => ({
        title: item.title,
        source: item.sourceName || item.source,
        date: item.publishedAt,
        url: item.url,
      })),
      generatedAt: new Date().toISOString(),
    };

    await cacheService.set(cacheKey, result, 300);
    return result;
  },
};
