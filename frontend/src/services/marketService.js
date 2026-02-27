/**
 * Market Data Service
 * Fetches stock market indices, forex, bonds, volatility, credit data per country
 */

import { API_BASE } from './apiBase';

const API_URL = API_BASE;

// In-memory cache
const cache = new Map();
const CACHE_TTL = 30 * 1000; // 30 seconds (short for live ticking)

export async function fetchMarketData(countryCode, skipCache = false) {
  if (!countryCode || countryCode.length < 2) return null;

  const code = countryCode.toUpperCase();
  const key = `market_${code}`;

  // Check cache (unless skipping)
  if (!skipCache) {
    const cached = cache.get(key);
    if (cached && Date.now() - cached.ts < CACHE_TTL) {
      return cached.data;
    }
  }

  try {
    const res = await fetch(`${API_URL}/api/markets/${code}`);
    if (!res.ok) return null;

    const json = await res.json();
    if (!json.success || !json.data) return null;

    cache.set(key, { data: json.data, ts: Date.now() });
    return json.data;
  } catch {
    return null;
  }
}
