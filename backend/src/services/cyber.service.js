/**
 * Cyberattacks & Outages Monitoring Service
 * Sources: GDELT for cyber event news, Google News RSS for cyber incidents
 *          CISA KEV (Known Exploited Vulnerabilities) - free, no auth
 */

import { cacheService } from './cache.service.js';
import { fetchNews } from './news.client.js';
import Parser from 'rss-parser';

const parser = new Parser({ timeout: 10000 });
const CACHE_KEY = 'cyber:combined';
const CACHE_TTL = 600; // 10 minutes

const RSS_SOURCES = [
  { url: 'https://news.google.com/rss/search?q=cyberattack+OR+%22data+breach%22+OR+%22ransomware%22&hl=en-US&gl=US&ceid=US:en', name: 'Google News - Cyber' },
  { url: 'https://news.google.com/rss/search?q=internet+outage+OR+%22service+outage%22+OR+%22major+outage%22&hl=en-US&gl=US&ceid=US:en', name: 'Google News - Outages' },
  { url: 'https://www.bleepingcomputer.com/feed/', name: 'BleepingComputer' },
];

const CISA_KEV_URL = 'https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json';

async function fetchRSSCyber() {
  const allItems = [];
  for (const source of RSS_SOURCES) {
    try {
      const feed = await parser.parseURL(source.url);
      (feed.items || []).forEach(item => {
        allItems.push({
          id: `cyber-${Buffer.from(item.link || item.title || '').toString('base64').slice(0, 20)}`,
          title: item.title,
          link: item.link,
          date: item.pubDate || item.isoDate,
          source: source.name,
          snippet: item.contentSnippet?.slice(0, 200) || '',
          type: source.name.includes('Outage') ? 'outage' : 'cyber',
        });
      });
    } catch (err) {
      console.error(`[Cyber] RSS error for ${source.name}:`, err.message);
    }
  }
  // Deduplicate by title similarity
  const seen = new Set();
  return allItems.filter(item => {
    const key = item.title?.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 40);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 50);
}

async function fetchCISAVulns() {
  try {
    const res = await fetch(CISA_KEV_URL, { signal: AbortSignal.timeout(15000) });
    if (!res.ok) throw new Error(`CISA ${res.status}`);
    const data = await res.json();
    const vulns = (data.vulnerabilities || [])
      .sort((a, b) => new Date(b.dateAdded) - new Date(a.dateAdded))
      .slice(0, 20);
    return vulns.map(v => ({
      id: v.cveID,
      cve: v.cveID,
      vendor: v.vendorProject,
      product: v.product,
      name: v.vulnerabilityName,
      description: v.shortDescription,
      dateAdded: v.dateAdded,
      dueDate: v.dueDate,
      knownRansomware: v.knownRansomwareCampaignUse === 'Known',
      source: 'CISA KEV',
    }));
  } catch (err) {
    console.error('[Cyber] CISA KEV fetch error:', err.message);
    return [];
  }
}

async function fetchNewsCyber() {
  try {
    const articles = await fetchNews('cyberattack OR "data breach" OR ransomware OR "critical infrastructure"', {
      maxResults: 20,
      timespan: '7d',
      caller: 'Cyber',
    });
    return articles.map(a => ({
      id: a.id || `news-cyber-${Buffer.from(a.url || '').toString('base64').slice(0, 20)}`,
      title: a.title,
      link: a.url,
      date: a.date,
      source: a.source || 'News',
      language: a.language,
      country: a.sourcecountry,
      type: 'cyber',
    }));
  } catch (err) {
    console.error('[Cyber] News fetch error:', err.message);
    return [];
  }
}

export const cyberService = {
  async getCombinedData() {
    const cached = await cacheService.get(CACHE_KEY);
    if (cached) return cached;

    const [rssItems, cisaVulns, newsItems] = await Promise.allSettled([
      fetchRSSCyber(),
      fetchCISAVulns(),
      fetchNewsCyber(),
    ]);

    const incidents = rssItems.status === 'fulfilled' ? rssItems.value : [];
    const vulns = cisaVulns.status === 'fulfilled' ? cisaVulns.value : [];
    const newsArticles = newsItems.status === 'fulfilled' ? newsItems.value : [];

    // Merge RSS + news articles, dedup
    const allIncidents = [...incidents];
    const existingTitles = new Set(incidents.map(i => i.title?.toLowerCase().slice(0, 40)));
    newsArticles.forEach(g => {
      const key = g.title?.toLowerCase().slice(0, 40);
      if (!existingTitles.has(key)) {
        allIncidents.push(g);
        existingTitles.add(key);
      }
    });

    const result = {
      incidents: allIncidents.sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 40),
      vulnerabilities: vulns,
      summary: {
        totalIncidents: allIncidents.length,
        totalVulnerabilities: vulns.length,
        ransomwareRelated: vulns.filter(v => v.knownRansomware).length,
        cyberAttacks: allIncidents.filter(i => i.type === 'cyber').length,
        outages: allIncidents.filter(i => i.type === 'outage').length,
      },
      lastUpdated: new Date().toISOString(),
    };

    await cacheService.set(CACHE_KEY, result, CACHE_TTL);
    return result;
  },
};
