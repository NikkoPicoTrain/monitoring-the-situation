/**
 * Leadership Data Service
 * Tracks political leaders using Wikidata for biographical data and
 * Google News RSS for media coverage (article counts and tone).
 * Pure data passthrough — no influence scores, power rankings, or risk levels.
 *
 * Data sources:
 *   - Static LEADER_PROFILES (curated biographical baseline)
 *   - Google News RSS (primary: article counts and tone per leader)
 *   - GDELT Project API (fallback when Google News returns empty)
 *   - Wikidata (basic biographical data via wikidataService)
 *
 * Cache: 1 hour (leadership media coverage changes frequently).
 */

import { cacheService } from './cache.service.js';
import { wikidataService } from './wikidata.service.js';
import { fetchGoogleNews } from './googleNews.client.js';
import { fetchGDELTRaw } from './gdelt.client.js';
import { computeTone } from '../utils/sentiment.js';

const GDELT_BASE = 'https://api.gdeltproject.org/api/v2/doc/doc';
const CACHE_TTL = 3600; // 1 hour

const CACHE_KEYS = {
  combined: 'leadership:combined',
  activity: 'leadership:activity',
  changes: 'leadership:changes',
};

// ─────────────────────────────────────────────────────────────────────────────
// LEADER PROFILES — Curated static data for 60+ world leaders
// ─────────────────────────────────────────────────────────────────────────────

const LEADER_PROFILES = [
  // ── North America ──
  { name: 'Donald Trump', country: 'United States', iso2: 'US', title: 'President', age: 79, inPowerSince: 2025, term: 'fixed', ideology: 'right', style: 'populist', nuclearAccess: true, keyAllies: ['IL', 'SA', 'HU'], keyRivals: ['CN', 'IR', 'RU'] },
  { name: 'Mark Carney', country: 'Canada', iso2: 'CA', title: 'Prime Minister', age: 60, inPowerSince: 2025, term: 'fixed', ideology: 'center-left', style: 'technocrat', nuclearAccess: false, keyAllies: ['US', 'GB', 'FR'], keyRivals: [] },
  { name: 'Claudia Sheinbaum', country: 'Mexico', iso2: 'MX', title: 'President', age: 63, inPowerSince: 2024, term: 'fixed', ideology: 'left', style: 'technocrat', nuclearAccess: false, keyAllies: ['BR', 'CO', 'CU'], keyRivals: [] },

  // ── Europe ──
  { name: 'Keir Starmer', country: 'United Kingdom', iso2: 'GB', title: 'Prime Minister', age: 63, inPowerSince: 2024, term: 'fixed', ideology: 'center-left', style: 'reformer', nuclearAccess: true, keyAllies: ['US', 'FR', 'DE'], keyRivals: [] },
  { name: 'Emmanuel Macron', country: 'France', iso2: 'FR', title: 'President', age: 47, inPowerSince: 2017, term: 'fixed', ideology: 'center', style: 'technocrat', nuclearAccess: true, keyAllies: ['DE', 'GB', 'US'], keyRivals: ['RU'] },
  { name: 'Friedrich Merz', country: 'Germany', iso2: 'DE', title: 'Chancellor', age: 69, inPowerSince: 2025, term: 'fixed', ideology: 'center-right', style: 'technocrat', nuclearAccess: false, keyAllies: ['FR', 'US', 'PL'], keyRivals: ['RU'] },
  { name: 'Giorgia Meloni', country: 'Italy', iso2: 'IT', title: 'Prime Minister', age: 48, inPowerSince: 2022, term: 'fixed', ideology: 'right', style: 'populist', nuclearAccess: false, keyAllies: ['US', 'GB', 'IL'], keyRivals: [] },
  { name: 'Pedro Sanchez', country: 'Spain', iso2: 'ES', title: 'Prime Minister', age: 53, inPowerSince: 2018, term: 'fixed', ideology: 'center-left', style: 'diplomat', nuclearAccess: false, keyAllies: ['FR', 'PT', 'DE'], keyRivals: [] },
  { name: 'Donald Tusk', country: 'Poland', iso2: 'PL', title: 'Prime Minister', age: 68, inPowerSince: 2023, term: 'fixed', ideology: 'center', style: 'diplomat', nuclearAccess: false, keyAllies: ['DE', 'FR', 'US'], keyRivals: ['RU', 'BY'] },
  { name: 'Viktor Orban', country: 'Hungary', iso2: 'HU', title: 'Prime Minister', age: 62, inPowerSince: 2010, term: 'fixed', ideology: 'right', style: 'strongman', nuclearAccess: false, keyAllies: ['RS', 'TR', 'CN'], keyRivals: [] },
  { name: 'Alexander De Croo', country: 'Belgium', iso2: 'BE', title: 'Prime Minister', age: 49, inPowerSince: 2020, term: 'fixed', ideology: 'center', style: 'technocrat', nuclearAccess: false, keyAllies: ['NL', 'FR', 'DE'], keyRivals: [] },
  { name: 'Dick Schoof', country: 'Netherlands', iso2: 'NL', title: 'Prime Minister', age: 67, inPowerSince: 2024, term: 'fixed', ideology: 'center-right', style: 'technocrat', nuclearAccess: false, keyAllies: ['DE', 'BE', 'US'], keyRivals: [] },
  { name: 'Alexander Stubb', country: 'Finland', iso2: 'FI', title: 'President', age: 56, inPowerSince: 2024, term: 'fixed', ideology: 'center-right', style: 'diplomat', nuclearAccess: false, keyAllies: ['SE', 'EE', 'US'], keyRivals: ['RU'] },
  { name: 'Ulf Kristersson', country: 'Sweden', iso2: 'SE', title: 'Prime Minister', age: 61, inPowerSince: 2022, term: 'fixed', ideology: 'center-right', style: 'technocrat', nuclearAccess: false, keyAllies: ['FI', 'NO', 'DK'], keyRivals: [] },
  { name: 'Jonas Gahr Store', country: 'Norway', iso2: 'NO', title: 'Prime Minister', age: 65, inPowerSince: 2021, term: 'fixed', ideology: 'center-left', style: 'diplomat', nuclearAccess: false, keyAllies: ['SE', 'DK', 'US'], keyRivals: ['RU'] },
  { name: 'Volodymyr Zelensky', country: 'Ukraine', iso2: 'UA', title: 'President', age: 47, inPowerSince: 2019, term: 'fixed', ideology: 'center', style: 'populist', nuclearAccess: false, keyAllies: ['US', 'GB', 'PL'], keyRivals: ['RU'] },
  { name: 'Aleksandar Vucic', country: 'Serbia', iso2: 'RS', title: 'President', age: 55, inPowerSince: 2017, term: 'fixed', ideology: 'center-right', style: 'strongman', nuclearAccess: false, keyAllies: ['CN', 'RU', 'HU'], keyRivals: ['XK'] },
  { name: 'Maia Sandu', country: 'Moldova', iso2: 'MD', title: 'President', age: 53, inPowerSince: 2020, term: 'fixed', ideology: 'center', style: 'reformer', nuclearAccess: false, keyAllies: ['RO', 'FR', 'DE'], keyRivals: ['RU'] },

  // ── Russia & Central Asia ──
  { name: 'Vladimir Putin', country: 'Russia', iso2: 'RU', title: 'President', age: 72, inPowerSince: 2000, term: 'indefinite', ideology: 'right', style: 'strongman', nuclearAccess: true, keyAllies: ['CN', 'IN', 'IR'], keyRivals: ['US', 'UA', 'GB'] },
  { name: 'Alexander Lukashenko', country: 'Belarus', iso2: 'BY', title: 'President', age: 71, inPowerSince: 1994, term: 'indefinite', ideology: 'far-right', style: 'strongman', nuclearAccess: false, keyAllies: ['RU', 'CN'], keyRivals: ['PL', 'LT'] },
  { name: 'Kassym-Jomart Tokayev', country: 'Kazakhstan', iso2: 'KZ', title: 'President', age: 72, inPowerSince: 2019, term: 'fixed', ideology: 'center-right', style: 'technocrat', nuclearAccess: false, keyAllies: ['RU', 'CN', 'TR'], keyRivals: [] },
  { name: 'Shavkat Mirziyoyev', country: 'Uzbekistan', iso2: 'UZ', title: 'President', age: 67, inPowerSince: 2016, term: 'constitutional-limit', ideology: 'center', style: 'reformer', nuclearAccess: false, keyAllies: ['KZ', 'TR', 'RU'], keyRivals: [] },

  // ── East Asia ──
  { name: 'Xi Jinping', country: 'China', iso2: 'CN', title: 'President', age: 72, inPowerSince: 2013, term: 'indefinite', ideology: 'far-left', style: 'strongman', nuclearAccess: true, keyAllies: ['RU', 'PK', 'KH'], keyRivals: ['US', 'TW', 'JP'] },
  { name: 'Shigeru Ishiba', country: 'Japan', iso2: 'JP', title: 'Prime Minister', age: 68, inPowerSince: 2024, term: 'fixed', ideology: 'center-right', style: 'diplomat', nuclearAccess: false, keyAllies: ['US', 'AU', 'IN'], keyRivals: ['CN', 'KP'] },
  { name: 'Lee Jae-myung', country: 'South Korea', iso2: 'KR', title: 'President', age: 61, inPowerSince: 2025, term: 'fixed', ideology: 'center-left', style: 'populist', nuclearAccess: false, keyAllies: ['US', 'JP', 'AU'], keyRivals: ['KP'] },
  { name: 'Kim Jong Un', country: 'North Korea', iso2: 'KP', title: 'Supreme Leader', age: 41, inPowerSince: 2011, term: 'indefinite', ideology: 'far-left', style: 'strongman', nuclearAccess: true, keyAllies: ['CN', 'RU'], keyRivals: ['US', 'KR', 'JP'] },
  { name: 'Lai Ching-te', country: 'Taiwan', iso2: 'TW', title: 'President', age: 65, inPowerSince: 2024, term: 'fixed', ideology: 'center-left', style: 'diplomat', nuclearAccess: false, keyAllies: ['US', 'JP'], keyRivals: ['CN'] },
  { name: 'Pham Minh Chinh', country: 'Vietnam', iso2: 'VN', title: 'Prime Minister', age: 67, inPowerSince: 2021, term: 'fixed', ideology: 'far-left', style: 'technocrat', nuclearAccess: false, keyAllies: ['CN', 'RU', 'JP'], keyRivals: [] },

  // ── South & Southeast Asia ──
  { name: 'Narendra Modi', country: 'India', iso2: 'IN', title: 'Prime Minister', age: 75, inPowerSince: 2014, term: 'fixed', ideology: 'right', style: 'strongman', nuclearAccess: true, keyAllies: ['US', 'JP', 'AU'], keyRivals: ['CN', 'PK'] },
  { name: 'Anwarul Haq Kamal', country: 'Pakistan', iso2: 'PK', title: 'Prime Minister', age: 62, inPowerSince: 2024, term: 'fixed', ideology: 'center-right', style: 'caretaker', nuclearAccess: true, keyAllies: ['CN', 'SA', 'TR'], keyRivals: ['IN'] },
  { name: 'Paetongtarn Shinawatra', country: 'Thailand', iso2: 'TH', title: 'Prime Minister', age: 39, inPowerSince: 2024, term: 'fixed', ideology: 'center', style: 'populist', nuclearAccess: false, keyAllies: ['CN', 'JP'], keyRivals: [] },
  { name: 'Prabowo Subianto', country: 'Indonesia', iso2: 'ID', title: 'President', age: 73, inPowerSince: 2024, term: 'fixed', ideology: 'center-right', style: 'strongman', nuclearAccess: false, keyAllies: ['CN', 'US', 'AU'], keyRivals: [] },
  { name: 'Ferdinand Marcos Jr', country: 'Philippines', iso2: 'PH', title: 'President', age: 67, inPowerSince: 2022, term: 'fixed', ideology: 'center-right', style: 'populist', nuclearAccess: false, keyAllies: ['US', 'JP', 'AU'], keyRivals: ['CN'] },
  { name: 'Lawrence Wong', country: 'Singapore', iso2: 'SG', title: 'Prime Minister', age: 52, inPowerSince: 2024, term: 'fixed', ideology: 'center', style: 'technocrat', nuclearAccess: false, keyAllies: ['US', 'AU', 'IN'], keyRivals: [] },
  { name: 'Anwar Ibrahim', country: 'Malaysia', iso2: 'MY', title: 'Prime Minister', age: 77, inPowerSince: 2022, term: 'fixed', ideology: 'center', style: 'reformer', nuclearAccess: false, keyAllies: ['ID', 'SG', 'TR'], keyRivals: [] },

  // ── Middle East ──
  { name: 'Benjamin Netanyahu', country: 'Israel', iso2: 'IL', title: 'Prime Minister', age: 76, inPowerSince: 2022, term: 'fixed', ideology: 'right', style: 'strongman', nuclearAccess: true, keyAllies: ['US'], keyRivals: ['IR', 'PS', 'LB'] },
  { name: 'Mohammed bin Salman', country: 'Saudi Arabia', iso2: 'SA', title: 'Crown Prince', age: 39, inPowerSince: 2017, term: 'indefinite', ideology: 'right', style: 'reformer', nuclearAccess: false, keyAllies: ['US', 'AE', 'EG'], keyRivals: ['IR', 'QA'] },
  { name: 'Masoud Pezeshkian', country: 'Iran', iso2: 'IR', title: 'President', age: 70, inPowerSince: 2024, term: 'fixed', ideology: 'center-left', style: 'reformer', nuclearAccess: false, keyAllies: ['RU', 'CN', 'SY'], keyRivals: ['US', 'IL', 'SA'] },
  { name: 'Recep Tayyip Erdogan', country: 'Turkey', iso2: 'TR', title: 'President', age: 71, inPowerSince: 2014, term: 'constitutional-limit', ideology: 'right', style: 'strongman', nuclearAccess: false, keyAllies: ['AZ', 'QA', 'PK'], keyRivals: ['GR', 'AM'] },
  { name: 'Abdel Fattah el-Sisi', country: 'Egypt', iso2: 'EG', title: 'President', age: 70, inPowerSince: 2014, term: 'constitutional-limit', ideology: 'center-right', style: 'strongman', nuclearAccess: false, keyAllies: ['SA', 'AE', 'US'], keyRivals: ['ET', 'TR'] },
  { name: 'Mohammed bin Rashid Al Maktoum', country: 'United Arab Emirates', iso2: 'AE', title: 'Prime Minister', age: 76, inPowerSince: 2006, term: 'indefinite', ideology: 'center-right', style: 'technocrat', nuclearAccess: false, keyAllies: ['SA', 'US', 'IN'], keyRivals: ['IR'] },
  { name: 'Tamim bin Hamad Al Thani', country: 'Qatar', iso2: 'QA', title: 'Emir', age: 45, inPowerSince: 2013, term: 'indefinite', ideology: 'center', style: 'diplomat', nuclearAccess: false, keyAllies: ['TR', 'US'], keyRivals: ['SA', 'AE'] },

  // ── Africa ──
  { name: 'Cyril Ramaphosa', country: 'South Africa', iso2: 'ZA', title: 'President', age: 72, inPowerSince: 2018, term: 'fixed', ideology: 'center-left', style: 'diplomat', nuclearAccess: false, keyAllies: ['CN', 'IN', 'BR'], keyRivals: [] },
  { name: 'Bola Tinubu', country: 'Nigeria', iso2: 'NG', title: 'President', age: 72, inPowerSince: 2023, term: 'fixed', ideology: 'center', style: 'populist', nuclearAccess: false, keyAllies: ['US', 'GB', 'FR'], keyRivals: [] },
  { name: 'William Ruto', country: 'Kenya', iso2: 'KE', title: 'President', age: 58, inPowerSince: 2022, term: 'fixed', ideology: 'center-right', style: 'populist', nuclearAccess: false, keyAllies: ['US', 'GB', 'AE'], keyRivals: [] },
  { name: 'Abiy Ahmed', country: 'Ethiopia', iso2: 'ET', title: 'Prime Minister', age: 49, inPowerSince: 2018, term: 'fixed', ideology: 'center', style: 'reformer', nuclearAccess: false, keyAllies: ['AE', 'CN', 'TR'], keyRivals: ['EG', 'ER'] },
  { name: 'Paul Kagame', country: 'Rwanda', iso2: 'RW', title: 'President', age: 67, inPowerSince: 2000, term: 'indefinite', ideology: 'center', style: 'strongman', nuclearAccess: false, keyAllies: ['GB', 'US'], keyRivals: ['CD'] },
  { name: 'Abdel Fattah al-Burhan', country: 'Sudan', iso2: 'SD', title: 'Chairman', age: 64, inPowerSince: 2019, term: 'indefinite', ideology: 'right', style: 'strongman', nuclearAccess: false, keyAllies: ['EG', 'SA'], keyRivals: [] },
  { name: 'Alassane Ouattara', country: 'Ivory Coast', iso2: 'CI', title: 'President', age: 83, inPowerSince: 2010, term: 'constitutional-limit', ideology: 'center-right', style: 'technocrat', nuclearAccess: false, keyAllies: ['FR', 'US'], keyRivals: [] },
  { name: 'Nana Akufo-Addo', country: 'Ghana', iso2: 'GH', title: 'President', age: 81, inPowerSince: 2017, term: 'constitutional-limit', ideology: 'center-right', style: 'diplomat', nuclearAccess: false, keyAllies: ['US', 'GB'], keyRivals: [] },

  // ── South America ──
  { name: 'Lula da Silva', country: 'Brazil', iso2: 'BR', title: 'President', age: 79, inPowerSince: 2023, term: 'fixed', ideology: 'left', style: 'populist', nuclearAccess: false, keyAllies: ['CN', 'IN', 'ZA'], keyRivals: [] },
  { name: 'Javier Milei', country: 'Argentina', iso2: 'AR', title: 'President', age: 55, inPowerSince: 2023, term: 'fixed', ideology: 'far-right', style: 'populist', nuclearAccess: false, keyAllies: ['US', 'IL'], keyRivals: ['BR'] },
  { name: 'Gustavo Petro', country: 'Colombia', iso2: 'CO', title: 'President', age: 65, inPowerSince: 2022, term: 'fixed', ideology: 'left', style: 'reformer', nuclearAccess: false, keyAllies: ['MX', 'BR'], keyRivals: [] },
  { name: 'Gabriel Boric', country: 'Chile', iso2: 'CL', title: 'President', age: 39, inPowerSince: 2022, term: 'fixed', ideology: 'left', style: 'reformer', nuclearAccess: false, keyAllies: ['CO', 'BR'], keyRivals: [] },
  { name: 'Daniel Noboa', country: 'Ecuador', iso2: 'EC', title: 'President', age: 37, inPowerSince: 2023, term: 'fixed', ideology: 'center-right', style: 'reformer', nuclearAccess: false, keyAllies: ['US', 'CO'], keyRivals: [] },
  { name: 'Nicolas Maduro', country: 'Venezuela', iso2: 'VE', title: 'President', age: 62, inPowerSince: 2013, term: 'indefinite', ideology: 'far-left', style: 'strongman', nuclearAccess: false, keyAllies: ['CU', 'RU', 'CN'], keyRivals: ['US', 'CO'] },

  // ── Oceania ──
  { name: 'Anthony Albanese', country: 'Australia', iso2: 'AU', title: 'Prime Minister', age: 62, inPowerSince: 2022, term: 'fixed', ideology: 'center-left', style: 'diplomat', nuclearAccess: false, keyAllies: ['US', 'JP', 'GB'], keyRivals: ['CN'] },
  { name: 'Christopher Luxon', country: 'New Zealand', iso2: 'NZ', title: 'Prime Minister', age: 54, inPowerSince: 2023, term: 'fixed', ideology: 'center-right', style: 'technocrat', nuclearAccess: false, keyAllies: ['AU', 'US', 'GB'], keyRivals: [] },
];

// ─────────────────────────────────────────────────────────────────────────────
// Geopolitical weight — static composite of GDP, military, population, diplomacy
// ─────────────────────────────────────────────────────────────────────────────

const GEO_WEIGHT = {
  US: 30, CN: 30,                                         // superpowers
  RU: 25, IN: 25,                                         // major nuclear powers, large populations
  GB: 20, FR: 20, DE: 20, JP: 20, SA: 20, IL: 20,        // major regional powers
  IR: 20, TR: 20, BR: 20, KR: 20,
  IT: 15, ES: 15, AU: 15, PK: 15, ID: 15, EG: 15,        // significant regional players
  PL: 15, UA: 15, KP: 15,
  // everyone else defaults to 10
};

// ─────────────────────────────────────────────────────────────────────────────
// Change alert keyword classification
// ─────────────────────────────────────────────────────────────────────────────

const CHANGE_KEYWORDS = [
  { pattern: 'coup', type: 'coup', baseSeverity: 'critical' },
  { pattern: 'assassination', type: 'assassination', baseSeverity: 'critical' },
  { pattern: 'removed from office', type: 'impeachment', baseSeverity: 'critical' },
  { pattern: 'impeach', type: 'impeachment', baseSeverity: 'high' },
  { pattern: 'resign', type: 'resignation', baseSeverity: 'high' },
  { pattern: 'succession crisis', type: 'succession', baseSeverity: 'high' },
  { pattern: 'hospitalized', type: 'health', baseSeverity: 'elevated' },
  { pattern: 'health', type: 'health', baseSeverity: 'elevated' },
  { pattern: 'election result', type: 'election', baseSeverity: 'moderate' },
  { pattern: 'election', type: 'election', baseSeverity: 'moderate' },
  { pattern: 'term limit', type: 'term-limit', baseSeverity: 'moderate' },
  { pattern: 'political instability', type: 'political-instability', baseSeverity: 'elevated' },
];

const SEVERITY_ESCALATION = { moderate: 'elevated', elevated: 'high', high: 'critical', critical: 'critical' };

// ─────────────────────────────────────────────────────────────────────────────
// Region mapping for filtering
// ─────────────────────────────────────────────────────────────────────────────

const REGION_MAP = {
  US: 'North America', CA: 'North America', MX: 'North America',
  GB: 'Europe', FR: 'Europe', DE: 'Europe', IT: 'Europe', ES: 'Europe',
  PL: 'Europe', HU: 'Europe', BE: 'Europe', NL: 'Europe', FI: 'Europe',
  SE: 'Europe', NO: 'Europe', UA: 'Europe', RS: 'Europe', MD: 'Europe',
  RU: 'Russia & Central Asia', BY: 'Russia & Central Asia',
  KZ: 'Russia & Central Asia', UZ: 'Russia & Central Asia',
  CN: 'East Asia', JP: 'East Asia', KR: 'East Asia', KP: 'East Asia',
  TW: 'East Asia', VN: 'East Asia',
  IN: 'South & Southeast Asia', PK: 'South & Southeast Asia',
  TH: 'South & Southeast Asia', ID: 'South & Southeast Asia',
  PH: 'South & Southeast Asia', SG: 'South & Southeast Asia',
  MY: 'South & Southeast Asia',
  IL: 'Middle East', SA: 'Middle East', IR: 'Middle East', TR: 'Middle East',
  EG: 'Middle East', AE: 'Middle East', QA: 'Middle East',
  ZA: 'Africa', NG: 'Africa', KE: 'Africa', ET: 'Africa', RW: 'Africa',
  SD: 'Africa', CI: 'Africa', GH: 'Africa',
  BR: 'South America', AR: 'South America', CO: 'South America',
  CL: 'South America', EC: 'South America', VE: 'South America',
  AU: 'Oceania', NZ: 'Oceania',
};

// ─────────────────────────────────────────────────────────────────────────────
// Leadership Data Service
// ─────────────────────────────────────────────────────────────────────────────

class LeadershipService {
  /**
   * Fetch media activity for a specific leader.
   * Primary: Google News RSS. Fallback: GDELT.
   * Returns article count, average tone, and recent articles.
   */
  async fetchLeaderActivity(leaderName) {
    const cacheKey = `${CACHE_KEYS.activity}:${leaderName.replace(/\s+/g, '_').toLowerCase()}`;
    const cached = await cacheService.get(cacheKey);
    if (cached) return cached;

    console.log(`[Leadership] Fetching activity for ${leaderName}...`);

    try {
      // Primary: Google News RSS
      let articles = await fetchGoogleNews(`"${leaderName}"`, {
        maxResults: 50,
        timespan: '7d',
        caller: 'Leadership',
      });

      // Fallback: GDELT if Google News returned nothing
      if (articles.length === 0) {
        console.log(`[Leadership] Google News empty for ${leaderName}, trying GDELT fallback...`);
        try {
          const query = encodeURIComponent(`"${leaderName}"`);
          const url = `${GDELT_BASE}?query=${query}&mode=artlist&maxrecords=50&timespan=7d&format=json&sort=datedesc`;
          const data = await fetchGDELTRaw(url, 'Leadership');
          if (data?.articles?.length > 0) {
            articles = data.articles.map(a => ({
              id: `gdelt-${a.url || a.title}`,
              title: a.title || 'Untitled',
              url: a.url || '',
              source: a.domain || a.source || 'Unknown',
              date: a.seendate || a.dateadded || '',
              summary: '',
            }));
          }
        } catch {
          // GDELT fallback failed, continue with empty
        }
      }

      const articleCount = articles.length;

      // Compute tone from article titles
      const avgTone = articleCount > 0
        ? computeTone(articles.map(a => a.title).join(' '))
        : null;

      // Format recent articles for display
      const recentArticles = articles.slice(0, 10).map((a) => ({
        title: a.title || 'Untitled',
        url: a.url || '',
        source: a.source || 'Unknown',
        date: a.date || '',
        tone: computeTone(a.title || ''),
        language: 'English',
      }));

      const result = { articleCount, avgTone, recentArticles };

      await cacheService.set(cacheKey, result, CACHE_TTL);
      return result;
    } catch (error) {
      console.error(`[Leadership] Activity fetch failed for ${leaderName}:`, error.message);
      return this._emptyActivity();
    }
  }

  /**
   * Detect potential leadership changes by scanning Google News for
   * destabilizing keywords associated with tracked leaders.
   * Returns raw matched articles — no severity classification.
   */
  async detectLeadershipChanges() {
    const cached = await cacheService.get(CACHE_KEYS.changes);
    if (cached) return cached;

    console.log('[Leadership] Scanning for leadership change indicators...');
    const alerts = [];

    try {
      const keywords = 'resignation OR impeachment OR "election result" OR coup OR "succession crisis" OR "removed from office"';

      // Primary: Google News RSS
      let articles = await fetchGoogleNews(keywords, {
        maxResults: 75,
        timespan: '3d',
        caller: 'Leadership',
      });

      // Fallback: GDELT if Google News returned nothing
      if (articles.length === 0) {
        try {
          const query = encodeURIComponent(keywords);
          const url = `${GDELT_BASE}?query=${query}&mode=artlist&maxrecords=75&timespan=3d&format=json&sort=datedesc`;
          const data = await fetchGDELTRaw(url, 'Leadership');
          if (data?.articles?.length > 0) {
            articles = data.articles.map(a => ({
              title: a.title || 'Untitled',
              url: a.url || '',
              source: a.domain || 'Unknown',
              date: a.seendate || '',
              summary: '',
            }));
          }
        } catch {
          // GDELT fallback failed
        }
      }

      // Match articles to tracked leaders
      for (const profile of LEADER_PROFILES) {
        const nameParts = profile.name.toLowerCase().split(' ');
        const lastName = nameParts[nameParts.length - 1];

        const matchedArticles = articles.filter((a) => {
          const title = (a.title || '').toLowerCase();
          return title.includes(lastName) || title.includes(profile.country.toLowerCase());
        });

        if (matchedArticles.length > 0) {
          // Classify alert type by scanning article titles for keywords
          const allTitles = matchedArticles.map(a => (a.title || '').toLowerCase()).join(' ');
          let alertType = 'political-instability';
          let alertSeverity = 'moderate';
          for (const kw of CHANGE_KEYWORDS) {
            if (allTitles.includes(kw.pattern)) {
              alertType = kw.type;
              alertSeverity = kw.baseSeverity;
              break;
            }
          }
          // Escalate severity if many articles mention this leader
          if (matchedArticles.length >= 5 && SEVERITY_ESCALATION[alertSeverity]) {
            alertSeverity = SEVERITY_ESCALATION[alertSeverity];
          }

          alerts.push({
            leaderName: profile.name,
            country: profile.country,
            iso2: profile.iso2,
            type: alertType,
            severity: alertSeverity,
            description: `${matchedArticles.length} recent article(s) detected indicating potential ${alertType.replace(/-/g, ' ')} developments involving ${profile.name} (${profile.country}).`,
            articleCount: matchedArticles.length,
            sources: matchedArticles.slice(0, 5).map((a) => ({
              title: a.title || 'Untitled',
              url: a.url || '',
            })),
            articles: matchedArticles.slice(0, 5).map((a) => ({
              title: a.title || 'Untitled',
              url: a.url || '',
              date: a.date || '',
              tone: computeTone(a.title || ''),
            })),
            detectedAt: new Date().toISOString(),
          });
        }
      }

      // Sort by article count descending
      alerts.sort((a, b) => b.articleCount - a.articleCount);

      await cacheService.set(CACHE_KEYS.changes, alerts, CACHE_TTL);
      return alerts;
    } catch (error) {
      console.error('[Leadership] Change detection failed:', error.message);
      return alerts;
    }
  }

  /**
   * Main aggregation method. Returns leader profiles with raw GDELT activity data
   * and Wikidata cross-reference. No influence scores or power rankings.
   */
  async getCombinedData() {
    const cached = await cacheService.get(CACHE_KEYS.combined);
    if (cached) return cached;

    console.log('[Leadership] Building combined leadership data...');

    // Fetch Wikidata leaders for cross-referencing (best-effort)
    let wikidataLeaders = null;
    try {
      const wdResult = await wikidataService.getWorldLeaders();
      wikidataLeaders = wdResult?.leaders || null;
    } catch (error) {
      console.warn('[Leadership] Wikidata cross-reference unavailable:', error.message);
    }

    // Process all leader profiles in parallel batches to avoid rate limiting
    const BATCH_SIZE = 10;
    const leaders = [];

    for (let i = 0; i < LEADER_PROFILES.length; i += BATCH_SIZE) {
      const batch = LEADER_PROFILES.slice(i, i + BATCH_SIZE);
      const batchResults = await Promise.allSettled(
        batch.map(async (profile) => {
          // Wrap everything in try/catch — MUST always return a leader profile
          // even when news APIs completely fail
          let activity;
          try {
            activity = await this.fetchLeaderActivity(profile.name);
          } catch (err) {
            console.warn(`[Leadership] Activity fetch failed for ${profile.name}: ${err.message}`);
            activity = this._emptyActivity();
          }

          // Cross-reference with Wikidata if available
          let wdTitle = null;
          try {
            if (wikidataLeaders?.[profile.country]) {
              wdTitle = wikidataLeaders[profile.country].title;
            }
          } catch { /* ignore */ }

          const currentYear = new Date().getFullYear();
          const yearsInPower = currentYear - profile.inPowerSince;

          // Compute influence score — balanced across geopolitical weight,
          // media activity, nuclear status, tenure, and alliance networks
          const artCount = activity.articleCount || 0;
          const tone = activity.avgTone ?? 0;
          const geoBase = GEO_WEIGHT[profile.iso2] || 10;
          const mediaScore = Math.min(25, artCount);
          const nucBonus = profile.nuclearAccess ? 10 : 0;
          const tenureBonus = Math.min(10, yearsInPower);
          const allianceBonus = Math.min(10, (profile.keyAllies?.length || 0) * 3);
          const toneAdj = tone < -2 ? -5 : tone < -1 ? -2 : 0;
          const influenceScore = Math.round(
            Math.min(100, Math.max(0, geoBase + mediaScore + nucBonus + tenureBonus + allianceBonus + toneAdj))
          );

          // Compute change risk from tenure + succession style + article tone
          const longTenure = yearsInPower >= 20 ? 20 : yearsInPower >= 10 ? 10 : 0;
          const negTone = Math.min(30, Math.max(0, (-tone) * 5));
          const ageRisk = (profile.age || 0) >= 80 ? 15 : (profile.age || 0) >= 70 ? 8 : 0;
          const changeRiskScore = Math.round(Math.min(100, longTenure + negTone + ageRisk));
          const changeRisk = changeRiskScore >= 60 ? 'high' : changeRiskScore >= 30 ? 'moderate' : 'low';

          return {
            name: profile.name,
            country: profile.country,
            iso2: profile.iso2,
            title: wdTitle || profile.title,
            ideology: profile.ideology,
            style: profile.style,
            age: profile.age,
            inPowerSince: profile.inPowerSince,
            yearsInPower,
            term: profile.term,
            nuclearAccess: profile.nuclearAccess,
            keyAllies: profile.keyAllies,
            keyRivals: profile.keyRivals,
            region: REGION_MAP[profile.iso2] || 'Other',
            score: influenceScore,
            influence: {
              score: influenceScore,
              rank: null, // set after sorting
            },
            changeRisk,
            gdpiMediaActivity: {
              articleCount: activity.articleCount || 0,
              avgTone: activity.avgTone,
            },
            visibility: Math.min(100, Math.round((artCount / 50) * 100)),
            tone: activity.avgTone ?? 0,
            recentArticles: activity.recentArticles || [],
          };
        })
      );

      for (const result of batchResults) {
        if (result.status === 'fulfilled') {
          leaders.push(result.value);
        } else {
          console.warn('[Leadership] Batch item rejected:', result.reason?.message || result.reason);
        }
      }
    }

    // Assign ranks by influence score
    leaders.sort((a, b) => (b.influence?.score || 0) - (a.influence?.score || 0));
    leaders.forEach((l, i) => {
      l.rank = i + 1;
      if (l.influence) l.influence.rank = i + 1;
    });

    // Detect leadership changes
    const changeAlerts = await this.detectLeadershipChanges();

    // Summary statistics (factual counts only)
    const nuclearPowers = leaders.filter((l) => l.nuclearAccess).length;
    const totalTenure = leaders.reduce((sum, l) => sum + l.yearsInPower, 0);
    const avgTenure = leaders.length > 0 ? Math.round((totalTenure / leaders.length) * 10) / 10 : 0;

    const result = {
      leaders,
      changeAlerts,
      summary: {
        total: leaders.length,
        nuclearPowers,
        avgTenure,
        changeAlerts: changeAlerts.length,
        regions: this._countByRegion(leaders),
        ideologyDistribution: this._countByField(leaders, 'ideology'),
        styleDistribution: this._countByField(leaders, 'style'),
      },
      dataSource: 'live',
      updatedAt: new Date().toISOString(),
    };

    await cacheService.set(CACHE_KEYS.combined, result, CACHE_TTL);
    console.log(`[Leadership] Combined data ready: ${leaders.length} leaders, ${changeAlerts.length} change alerts`);

    return result;
  }

  /**
   * Instant static baseline — computes leader profiles and rankings from
   * LEADER_PROFILES alone (zero network calls). Returns the same shape as
   * getCombinedData() so the frontend works identically. Media-dependent
   * fields (articleCount, tone, visibility, changeAlerts) are empty until
   * the background worker populates the full cache.
   */
  getStaticBaseline() {
    const currentYear = new Date().getFullYear();

    const leaders = LEADER_PROFILES.map((profile) => {
      const yearsInPower = currentYear - profile.inPowerSince;

      // Same influence formula, just with artCount=0 and tone=0
      const geoBase = GEO_WEIGHT[profile.iso2] || 10;
      const nucBonus = profile.nuclearAccess ? 10 : 0;
      const tenureBonus = Math.min(10, yearsInPower);
      const allianceBonus = Math.min(10, (profile.keyAllies?.length || 0) * 3);
      const influenceScore = Math.round(
        Math.min(100, Math.max(0, geoBase + nucBonus + tenureBonus + allianceBonus))
      );

      // Change risk from tenure + age (no tone data)
      const longTenure = yearsInPower >= 20 ? 20 : yearsInPower >= 10 ? 10 : 0;
      const ageRisk = (profile.age || 0) >= 80 ? 15 : (profile.age || 0) >= 70 ? 8 : 0;
      const changeRiskScore = Math.round(Math.min(100, longTenure + ageRisk));
      const changeRisk = changeRiskScore >= 60 ? 'high' : changeRiskScore >= 30 ? 'moderate' : 'low';

      return {
        name: profile.name,
        country: profile.country,
        iso2: profile.iso2,
        title: profile.title,
        ideology: profile.ideology,
        style: profile.style,
        age: profile.age,
        inPowerSince: profile.inPowerSince,
        yearsInPower,
        term: profile.term,
        nuclearAccess: profile.nuclearAccess,
        keyAllies: profile.keyAllies,
        keyRivals: profile.keyRivals,
        region: REGION_MAP[profile.iso2] || 'Other',
        score: influenceScore,
        influence: { score: influenceScore, rank: null },
        changeRisk,
        gdpiMediaActivity: { articleCount: 0, avgTone: null },
        visibility: 0,
        tone: 0,
        recentArticles: [],
      };
    });

    // Assign ranks
    leaders.sort((a, b) => (b.influence?.score || 0) - (a.influence?.score || 0));
    leaders.forEach((l, i) => {
      l.rank = i + 1;
      if (l.influence) l.influence.rank = i + 1;
    });

    const nuclearPowers = leaders.filter((l) => l.nuclearAccess).length;
    const totalTenure = leaders.reduce((sum, l) => sum + l.yearsInPower, 0);
    const avgTenure = leaders.length > 0 ? Math.round((totalTenure / leaders.length) * 10) / 10 : 0;

    return {
      leaders,
      changeAlerts: [],
      summary: {
        total: leaders.length,
        nuclearPowers,
        avgTenure,
        changeAlerts: 0,
        regions: this._countByRegion(leaders),
        ideologyDistribution: this._countByField(leaders, 'ideology'),
        styleDistribution: this._countByField(leaders, 'style'),
      },
      dataSource: 'static',
      updatedAt: new Date().toISOString(),
    };
  }

  // ─────────────────────────────────────────────────────────────────────────
  // Private helper methods
  // ─────────────────────────────────────────────────────────────────────────

  /**
   * Return an empty activity object for when GDELT fails.
   */
  _emptyActivity() {
    return { articleCount: 0, avgTone: null, recentArticles: [] };
  }

  /**
   * Count leaders by region for summary stats.
   */
  _countByRegion(leaders) {
    const counts = {};
    for (const leader of leaders) {
      const region = leader.region || 'Other';
      counts[region] = (counts[region] || 0) + 1;
    }
    return counts;
  }

  /**
   * Count leaders by an arbitrary field (ideology, style, etc.).
   */
  _countByField(leaders, field) {
    const counts = {};
    for (const leader of leaders) {
      const value = leader[field] || 'unknown';
      counts[value] = (counts[value] || 0) + 1;
    }
    return counts;
  }
}

export const leadershipService = new LeadershipService();
export default leadershipService;
