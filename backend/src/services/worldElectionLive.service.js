/**
 * World Election Live Service
 * Fetches prediction market odds and news for international elections (2026)
 *
 * Reuses existing Polymarket and Kalshi services for market data,
 * and Google News RSS / GDELT for news.
 *
 * Cache TTL: 5 minutes per country.
 */

import { polymarketService } from './polymarket.service.js';
import { kalshiService } from './kalshi.service.js';
import { fetchGoogleNews } from './googleNews.client.js';
import { fetchGDELTRaw } from './gdelt.client.js';
import { computeTone } from '../utils/sentiment.js';

const CACHE_TTL = 300_000; // 5 minutes

/**
 * Per-country search terms for prediction markets and news
 */
const COUNTRY_CONFIG = {
  JP: {
    name: 'Japan',
    marketKeywords: ['Japan election', 'Japan LDP', 'Japan parliament', 'Takaichi'],
    marketBoost: ['2026', 'Riksdag', 'House of Representatives'],
    newsQuery: '"Japan election" OR "Japan parliament" OR "Takaichi" OR "LDP Japan"',
  },
  NP: {
    name: 'Nepal',
    marketKeywords: ['Nepal election', 'Nepal parliament'],
    marketBoost: ['2026', 'Balen Shah', 'CPN-UML'],
    newsQuery: '"Nepal election 2026" OR "Nepal parliament vote" OR "Balen Shah"',
  },
  HU: {
    name: 'Hungary',
    marketKeywords: ['Hungary election', 'Orban', 'Hungary parliament'],
    marketBoost: ['2026', 'Fidesz', 'Magyar', 'Tisza'],
    newsQuery: '"Hungary election" OR "Orban" OR "Peter Magyar" OR "Fidesz Tisza"',
  },
  LB: {
    name: 'Lebanon',
    marketKeywords: ['Lebanon election', 'Lebanon parliament'],
    marketBoost: ['2026', 'Hezbollah', 'Nawaf Salam'],
    newsQuery: '"Lebanon election 2026" OR "Lebanon parliament" OR "Hezbollah election"',
  },
  CO: {
    name: 'Colombia',
    marketKeywords: ['Colombia president', 'Colombia election'],
    marketBoost: ['2026', 'Cepeda', 'Espriella', 'Fajardo'],
    newsQuery: '"Colombia election 2026" OR "Colombia president" OR "Cepeda" OR "Espriella"',
  },
  ET: {
    name: 'Ethiopia',
    marketKeywords: ['Ethiopia election', 'Abiy Ahmed'],
    marketBoost: ['2026', 'Ethiopia parliament'],
    newsQuery: '"Ethiopia election 2026" OR "Abiy Ahmed" OR "Ethiopia parliament vote"',
  },
  KR: {
    name: 'South Korea',
    marketKeywords: ['South Korea election', 'Seoul mayor', 'Korea local election'],
    marketBoost: ['2026', 'Democratic Party Korea', 'PPP'],
    newsQuery: '"South Korea local election 2026" OR "Seoul mayor" OR "Korea election"',
  },
  SE: {
    name: 'Sweden',
    marketKeywords: ['Sweden election', 'Sweden parliament', 'Sweden Riksdag'],
    marketBoost: ['2026', 'Social Democrats Sweden', 'Kristersson'],
    newsQuery: '"Sweden election 2026" OR "Sweden Riksdag" OR "Swedish Social Democrats"',
  },
  RU: {
    name: 'Russia',
    marketKeywords: ['Russia Duma', 'Russia election', 'Russia parliament'],
    marketBoost: ['2026', 'United Russia', 'Putin'],
    newsQuery: '"Russia Duma election 2026" OR "Russia parliament vote" OR "United Russia"',
  },
  BR: {
    name: 'Brazil',
    marketKeywords: ['Brazil president', 'Brazil election', 'Lula'],
    marketBoost: ['2026', 'Bolsonaro', 'Flavio Bolsonaro'],
    newsQuery: '"Brazil election 2026" OR "Lula 2026" OR "Bolsonaro 2026" OR "Brazil presidential"',
  },
  IL: {
    name: 'Israel',
    marketKeywords: ['Israel election', 'Israel Knesset', 'Netanyahu'],
    marketBoost: ['2026', 'Bennett', 'Likud', 'Israel parliament'],
    newsQuery: '"Israel election 2026" OR "Knesset election" OR "Netanyahu election" OR "Bennett Israel"',
  },
  DK: {
    name: 'Denmark',
    marketKeywords: ['Denmark election', 'Denmark parliament', 'Frederiksen'],
    marketBoost: ['2026', 'Folketing', 'Danish election'],
    newsQuery: '"Denmark election 2026" OR "Frederiksen" OR "Denmark parliament Folketing"',
  },
  PT: {
    name: 'Portugal',
    marketKeywords: ['Portugal president', 'Portugal election', 'Portugal presidential'],
    marketBoost: ['2026', 'Seguro', 'Ventura', 'Marques Mendes'],
    newsQuery: '"Portugal presidential election 2026" OR "Portugal president" OR "Seguro president" OR "Ventura"',
  },
  CR: {
    name: 'Costa Rica',
    marketKeywords: ['Costa Rica election', 'Costa Rica president'],
    marketBoost: ['2026', 'PPSO', 'Laura Fernandez', 'Pueblo Soberano'],
    newsQuery: '"Costa Rica election 2026" OR "Laura Fernandez" OR "PPSO Costa Rica" OR "Costa Rica president"',
  },
  TH: {
    name: 'Thailand',
    marketKeywords: ['Thailand election', 'Thailand parliament', 'Pheu Thai'],
    marketBoost: ['2026', 'Bhumjaithai', 'Anutin', 'Blue Wave'],
    newsQuery: '"Thailand election 2026" OR "Bhumjaithai" OR "Anutin" OR "People Party Thailand" OR "Thai parliament"',
  },
  BD: {
    name: 'Bangladesh',
    marketKeywords: ['Bangladesh election', 'Bangladesh parliament', 'BNP Bangladesh'],
    marketBoost: ['2026', 'Tarique Rahman', 'Jatiya Sangsad', 'BNP'],
    newsQuery: '"Bangladesh election 2026" OR "BNP Bangladesh" OR "Tarique Rahman" OR "Bangladesh Jamaat"',
  },
  SI: {
    name: 'Slovenia',
    marketKeywords: ['Slovenia election', 'Slovenia parliament', 'Golob'],
    marketBoost: ['2026', 'Freedom Movement', 'SDS', 'Jansa'],
    newsQuery: '"Slovenia election 2026" OR "Golob" OR "SDS Slovenia" OR "Slovenia parliament"',
  },
  PE: {
    name: 'Peru',
    marketKeywords: ['Peru election', 'Peru president', 'Peru presidential'],
    marketBoost: ['2026', 'Keiko Fujimori', 'Peru congress'],
    newsQuery: '"Peru election 2026" OR "Peru presidential" OR "Peru elecciones" OR "Keiko Fujimori 2026"',
  },
  AM: {
    name: 'Armenia',
    marketKeywords: ['Armenia election', 'Armenia parliament', 'Pashinyan'],
    marketBoost: ['2026', 'Civil Contract', 'Armenia opposition'],
    newsQuery: '"Armenia election 2026" OR "Pashinyan" OR "Armenia parliament" OR "Civil Contract Armenia"',
  },
  MA: {
    name: 'Morocco',
    marketKeywords: ['Morocco election', 'Morocco parliament'],
    marketBoost: ['2026', 'RNI', 'Akhannouch', 'PJD'],
    newsQuery: '"Morocco election 2026" OR "Morocco parliament" OR "Akhannouch" OR "Morocco legislative"',
  },
  LV: {
    name: 'Latvia',
    marketKeywords: ['Latvia election', 'Latvia parliament', 'Saeima'],
    marketBoost: ['2026', 'New Unity', 'Silina'],
    newsQuery: '"Latvia election 2026" OR "Saeima election" OR "Latvia parliament" OR "Silina Latvia"',
  },
  BG: {
    name: 'Bulgaria',
    marketKeywords: ['Bulgaria election', 'Bulgaria parliament', 'GERB'],
    marketBoost: ['2026', 'Borissov', 'PP-DB', 'Revival Bulgaria'],
    newsQuery: '"Bulgaria election 2026" OR "GERB Bulgaria" OR "Borissov" OR "Bulgaria parliament"',
  },
  NZ: {
    name: 'New Zealand',
    marketKeywords: ['New Zealand election', 'New Zealand parliament', 'Luxon'],
    marketBoost: ['2026', 'Labour NZ', 'National Party NZ'],
    newsQuery: '"New Zealand election 2026" OR "Luxon" OR "New Zealand parliament" OR "NZ Labour"',
  },
};

class WorldElectionLiveService {
  constructor() {
    this._cache = new Map();
  }

  _isCacheValid(entry) {
    return entry && (Date.now() - entry.timestamp) < CACHE_TTL;
  }

  /**
   * Fetch prediction market data for a country
   */
  async getCountryMarkets(countryCode) {
    const config = COUNTRY_CONFIG[countryCode];
    if (!config) return { markets: [], source: 'none' };

    const cacheKey = `markets:${countryCode}`;
    const cached = this._cache.get(cacheKey);
    if (this._isCacheValid(cached)) return cached.data;

    try {
      // Fetch from both Polymarket and Kalshi in parallel
      const [polyResults, kalshiResults] = await Promise.allSettled([
        polymarketService.getMarketsByTopic(config.marketKeywords, config.marketBoost, false),
        kalshiService.getMarketsByTopic(config.marketKeywords, config.marketBoost, false),
      ]);

      const polyMarkets = (polyResults.status === 'fulfilled' ? polyResults.value : [])
        .map(m => ({ ...m, source: 'Polymarket' }));
      const kalshiMarkets = (kalshiResults.status === 'fulfilled' ? kalshiResults.value : [])
        .map(m => ({ ...m, source: 'Kalshi' }));

      // Combine and sort by volume (highest first)
      const allMarkets = [...polyMarkets, ...kalshiMarkets]
        .sort((a, b) => (b.volume || 0) - (a.volume || 0))
        .slice(0, 20);

      const data = {
        markets: allMarkets,
        marketCount: allMarkets.length,
        timestamp: new Date().toISOString(),
      };

      this._cache.set(cacheKey, { data, timestamp: Date.now() });
      return data;
    } catch (err) {
      console.error(`[WorldElection] Market fetch failed for ${countryCode}:`, err.message);
      return { markets: [], marketCount: 0, timestamp: new Date().toISOString(), error: err.message };
    }
  }

  /**
   * Fetch election news for a country
   */
  async getCountryNews(countryCode) {
    const config = COUNTRY_CONFIG[countryCode];
    if (!config) return { articles: [], tone: null };

    const cacheKey = `news:${countryCode}`;
    const cached = this._cache.get(cacheKey);
    if (this._isCacheValid(cached)) return cached.data;

    try {
      // Try Google News RSS first
      let articles = await fetchGoogleNews(config.newsQuery, {
        maxResults: 15,
        timespan: '30d',
        caller: 'WorldElection',
      });

      // Fallback to GDELT
      if (articles.length === 0) {
        try {
          const gdeltQuery = encodeURIComponent(`${config.name} election 2026`);
          const gdeltUrl = `https://api.gdeltproject.org/api/v2/doc/doc?query=${gdeltQuery}&mode=artlist&maxrecords=15&format=json&timespan=30d`;
          const raw = await fetchGDELTRaw(gdeltUrl);
          if (raw && raw.articles) {
            articles = raw.articles.map(a => ({
              title: a.title,
              url: a.url,
              source: a.domain || a.source?.name || 'GDELT',
              date: a.seendate || a.date,
              image: a.socialimage,
            }));
          }
        } catch { /* GDELT fallback failed, continue with empty */ }
      }

      // Compute tone
      const tone = computeTone(articles.map(a => a.title).join(' '));

      const data = {
        articles,
        articleCount: articles.length,
        tone,
        timestamp: new Date().toISOString(),
      };

      this._cache.set(cacheKey, { data, timestamp: Date.now() });
      return data;
    } catch (err) {
      console.error(`[WorldElection] News fetch failed for ${countryCode}:`, err.message);
      return { articles: [], articleCount: 0, tone: null, timestamp: new Date().toISOString() };
    }
  }

  /**
   * Get combined market + news data for a country
   */
  async getCountryData(countryCode) {
    const [markets, news] = await Promise.allSettled([
      this.getCountryMarkets(countryCode),
      this.getCountryNews(countryCode),
    ]);

    return {
      markets: markets.status === 'fulfilled' ? markets.value : { markets: [], marketCount: 0 },
      news: news.status === 'fulfilled' ? news.value : { articles: [], articleCount: 0, tone: null },
      country: COUNTRY_CONFIG[countryCode]?.name || countryCode,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * List all supported countries
   */
  getSupportedCountries() {
    return Object.entries(COUNTRY_CONFIG).map(([code, config]) => ({
      code,
      name: config.name,
    }));
  }
}

export const worldElectionLiveService = new WorldElectionLiveService();
export default worldElectionLiveService;
