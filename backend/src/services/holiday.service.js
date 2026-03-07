/**
 * Holiday Service — API Ninjas Holidays API
 * https://api-ninjas.com/api/holidays
 *
 * Provides national/public holidays for any country by ISO 3166-2 code.
 *
 * FREE (Demo): 3,000 requests/month (shared between dev and prod)
 * PAID: 100,000+ requests/month ($9.99/mo Pro)
 *
 * Caching strategy (to stay under 3,000/month):
 *   - Cache per country+year for 7 days (holidays rarely change)
 *   - A country's holidays for a given year are static data, so long TTL is safe
 *   - At ~195 countries × 1 call/year = 195 calls to cover every country once
 *   - With 7-day cache, even heavy use stays well under 3,000/month
 */

import { cacheService } from './cache.service.js';

const API_BASE = 'https://api.api-ninjas.com/v1/holidays';
const CACHE_PREFIX = 'holidays';
const CACHE_TTL = 7 * 24 * 60 * 60; // 7 days — holiday data is static per year

// Holiday type priority for sorting (higher = more important)
const TYPE_PRIORITY = {
  federal_holiday: 100,
  national_holiday: 95,
  public_holiday: 90,
  major_holiday: 85,
  bank_holiday: 80,
  common_local_holiday: 70,
  christian: 60,
  jewish_holiday: 60,
  muslim: 60,
  hindu_holiday: 60,
  observance: 40,
  season: 30,
  local_holiday: 20,
  half_day_holiday: 50,
  clock_change_daylight_saving_time: 10,
  united_nations_observance: 35,
  worldwide_observance: 30,
};

function getTypePriority(type) {
  if (!type) return 0;
  const lower = type.toLowerCase().replace(/[\s-]+/g, '_');
  return TYPE_PRIORITY[lower] || 25;
}

// Friendly display labels
const TYPE_LABELS = {
  federal_holiday: 'Federal Holiday',
  national_holiday: 'National Holiday',
  public_holiday: 'Public Holiday',
  major_holiday: 'Major Holiday',
  bank_holiday: 'Bank Holiday',
  common_local_holiday: 'Local Holiday',
  local_holiday: 'Local Holiday',
  observance: 'Observance',
  season: 'Season',
  half_day_holiday: 'Half-Day Holiday',
  christian: 'Christian',
  jewish_holiday: 'Jewish',
  muslim: 'Muslim',
  hindu_holiday: 'Hindu',
  clock_change_daylight_saving_time: 'Clock Change',
  united_nations_observance: 'UN Observance',
  worldwide_observance: 'Worldwide Observance',
};

function getTypeLabel(type) {
  if (!type) return 'Holiday';
  const lower = type.toLowerCase().replace(/[\s-]+/g, '_');
  return TYPE_LABELS[lower] || type.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

/**
 * Fetch holidays for a country and year.
 * @param {string} country - ISO 3166-2 code (e.g. "US", "GB", "JP") or country name
 * @param {number} [year] - Calendar year (defaults to current year)
 * @param {string} [type] - Optional type filter
 * @returns {Promise<object>} Processed holiday data
 */
async function getHolidays(country, year, type) {
  const apiKey = process.env.API_NINJAS_API_KEY || '';
  if (!apiKey) {
    return { holidays: [], error: 'API_NINJAS_API_KEY not configured', cached: false };
  }

  const currentYear = new Date().getFullYear();
  const targetYear = year || currentYear;
  const cacheKey = `${CACHE_PREFIX}:${country}:${targetYear}${type ? ':' + type : ''}`;

  // Check cache first
  const cached = await cacheService.get(cacheKey);
  if (cached) {
    return { ...cached, cached: true };
  }

  try {
    const params = new URLSearchParams({ country, year: targetYear });
    if (type) params.set('type', type);

    const response = await fetch(`${API_BASE}?${params}`, {
      headers: { 'X-Api-Key': apiKey },
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      const text = await response.text().catch(() => '');
      throw new Error(`API Ninjas returned ${response.status}: ${text}`);
    }

    const raw = await response.json();

    // Process and sort holidays
    const holidays = (Array.isArray(raw) ? raw : []).map(h => ({
      name: h.name,
      date: h.date,
      day: h.day,
      type: h.type,
      typeLabel: getTypeLabel(h.type),
      priority: getTypePriority(h.type),
      iso: h.iso,
      country: h.country,
      year: h.year,
    }));

    // Sort: by date, then by priority (descending) for same-day holidays
    holidays.sort((a, b) => {
      const dateComp = a.date.localeCompare(b.date);
      if (dateComp !== 0) return dateComp;
      return b.priority - a.priority;
    });

    // Classify holidays
    const now = new Date();
    const todayStr = now.toISOString().slice(0, 10);
    const upcoming = holidays.filter(h => h.date >= todayStr);
    const past = holidays.filter(h => h.date < todayStr);
    const today = holidays.filter(h => h.date === todayStr);

    // Count by type
    const typeCounts = {};
    holidays.forEach(h => {
      const label = h.typeLabel;
      typeCounts[label] = (typeCounts[label] || 0) + 1;
    });

    const result = {
      holidays,
      upcoming,
      past,
      today,
      typeCounts,
      total: holidays.length,
      country,
      year: targetYear,
      fetchedAt: new Date().toISOString(),
    };

    // Cache for 7 days
    await cacheService.set(cacheKey, result, CACHE_TTL);

    return { ...result, cached: false };
  } catch (error) {
    console.error(`[HolidayService] Error fetching holidays for ${country}/${targetYear}:`, error.message);
    return {
      holidays: [],
      upcoming: [],
      past: [],
      today: [],
      typeCounts: {},
      total: 0,
      country,
      year: targetYear,
      error: error.message,
      cached: false,
    };
  }
}

export const holidayService = { getHolidays };
