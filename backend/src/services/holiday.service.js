/**
 * Holiday Service — Nager.Date Public Holidays API
 * https://date.nager.at/
 *
 * Provides public holidays for 100+ countries by ISO 3166-1 alpha-2 code.
 *
 * - Completely FREE — no API key required
 * - Open source (MIT license)
 * - No documented rate limits
 * - Supports any year, multiple holiday types
 * - Covers: Public, Bank, School, Authorities, Optional, Observance
 *
 * Caching strategy:
 *   - Cache per country+year for 24 hours (holidays are static per year)
 *   - Also fetches "next upcoming" holidays separately (shorter cache)
 */

import { cacheService } from './cache.service.js';

const API_BASE = 'https://date.nager.at/api/v3';
const CACHE_PREFIX = 'holidays';
const CACHE_TTL = 24 * 60 * 60; // 24 hours — holiday data is static per year
const NEXT_CACHE_TTL = 6 * 60 * 60; // 6 hours for "next upcoming" endpoint

// Nager.Date holiday types and their priority for sorting
const TYPE_PRIORITY = {
  Public: 100,
  Bank: 80,
  Authorities: 70,
  Optional: 60,
  School: 50,
  Observance: 40,
};

function getTypePriority(types) {
  if (!types || !Array.isArray(types)) return 0;
  return Math.max(...types.map(t => TYPE_PRIORITY[t] || 25));
}

// Friendly display labels
const TYPE_LABELS = {
  Public: 'Public Holiday',
  Bank: 'Bank Holiday',
  Authorities: 'Government Holiday',
  Optional: 'Optional Holiday',
  School: 'School Holiday',
  Observance: 'Observance',
};

function getTypeLabel(types) {
  if (!types || !Array.isArray(types) || types.length === 0) return 'Holiday';
  // Return the highest-priority type's label
  const sorted = [...types].sort((a, b) => (TYPE_PRIORITY[b] || 0) - (TYPE_PRIORITY[a] || 0));
  return TYPE_LABELS[sorted[0]] || sorted[0];
}

// Day of week from date string
function getDayOfWeek(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'long' });
}

/**
 * Fetch holidays for a country and year from Nager.Date.
 * @param {string} country - ISO 3166-1 alpha-2 code (e.g. "US", "GB", "JP")
 * @param {number} [year] - Calendar year (defaults to current year)
 * @returns {Promise<object>} Processed holiday data
 */
async function getHolidays(country, year) {
  const currentYear = new Date().getFullYear();
  const targetYear = year || currentYear;
  const code = country.toUpperCase();
  const cacheKey = `${CACHE_PREFIX}:${code}:${targetYear}`;

  // Check cache first
  const cached = await cacheService.get(cacheKey);
  if (cached) {
    return { ...cached, cached: true };
  }

  try {
    // Fetch year holidays + next upcoming in parallel
    const [yearRes, nextRes] = await Promise.allSettled([
      fetch(`${API_BASE}/PublicHolidays/${targetYear}/${code}`, {
        signal: AbortSignal.timeout(10000),
      }),
      targetYear === currentYear
        ? fetch(`${API_BASE}/NextPublicHolidays/${code}`, {
            signal: AbortSignal.timeout(10000),
          })
        : Promise.resolve(null),
    ]);

    let raw = [];
    if (yearRes.status === 'fulfilled' && yearRes.value?.ok) {
      try {
        const text = await yearRes.value.text();
        raw = text ? JSON.parse(text) : [];
      } catch (parseErr) {
        console.warn(`[HolidayService] JSON parse failed for ${code}/${targetYear}: ${parseErr.message}`);
        raw = [];
      }
    } else if (yearRes.status === 'fulfilled' && yearRes.value?.status === 404) {
      // Country not supported by Nager.Date — return empty gracefully
      return {
        holidays: [], upcoming: [], past: [], today: [],
        typeCounts: {}, total: 0, country: code, year: targetYear,
        error: `Country ${code} not supported by Nager.Date`,
        cached: false,
      };
    } else {
      const status = yearRes.status === 'fulfilled' ? yearRes.value?.status : 'network error';
      throw new Error(`Nager.Date returned ${status}`);
    }

    // Extract next upcoming for highlighting (if current year)
    let nextUpcoming = [];
    if (nextRes.status === 'fulfilled' && nextRes.value?.ok) {
      try {
        const text = await nextRes.value.text();
        nextUpcoming = text ? JSON.parse(text) : [];
      } catch { nextUpcoming = []; }
    }

    // Process Nager.Date format into our standard format
    const holidays = (Array.isArray(raw) ? raw : []).map(h => ({
      name: h.name,
      localName: h.localName,
      date: h.date,
      day: getDayOfWeek(h.date),
      types: h.types || [],
      typeLabel: getTypeLabel(h.types),
      priority: getTypePriority(h.types),
      iso: h.countryCode,
      country: h.countryCode,
      year: targetYear,
      fixed: h.fixed,       // true if same date every year
      global: h.global,     // true if nationwide (not regional)
      counties: h.counties, // null = all, or array of region codes
    }));

    // Sort: by date, then by priority (descending) for same-day holidays
    holidays.sort((a, b) => {
      const dateComp = a.date.localeCompare(b.date);
      if (dateComp !== 0) return dateComp;
      return b.priority - a.priority;
    });

    // Classify holidays
    const todayStr = new Date().toISOString().slice(0, 10);
    const upcoming = holidays.filter(h => h.date >= todayStr);
    const past = holidays.filter(h => h.date < todayStr);
    const today = holidays.filter(h => h.date === todayStr);

    // Count by type label
    const typeCounts = {};
    holidays.forEach(h => {
      const label = h.typeLabel;
      typeCounts[label] = (typeCounts[label] || 0) + 1;
    });

    // Mark the next upcoming holiday
    if (nextUpcoming.length > 0 && upcoming.length > 0) {
      const nextDate = nextUpcoming[0]?.date;
      upcoming.forEach(h => {
        if (h.date === nextDate) h.isNext = true;
      });
    }

    const result = {
      holidays,
      upcoming,
      past,
      today,
      typeCounts,
      total: holidays.length,
      country: code,
      year: targetYear,
      fetchedAt: new Date().toISOString(),
    };

    // Cache
    await cacheService.set(cacheKey, result, CACHE_TTL);

    return { ...result, cached: false };
  } catch (error) {
    console.error(`[HolidayService] Error fetching holidays for ${code}/${targetYear}:`, error.message);
    return {
      holidays: [], upcoming: [], past: [], today: [],
      typeCounts: {}, total: 0, country: code, year: targetYear,
      error: error.message, cached: false,
    };
  }
}

/**
 * Get list of countries supported by Nager.Date
 */
async function getAvailableCountries() {
  const cacheKey = `${CACHE_PREFIX}:available-countries`;
  const cached = await cacheService.get(cacheKey);
  if (cached) return cached;

  try {
    const res = await fetch(`${API_BASE}/AvailableCountries`, {
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) throw new Error(`Nager.Date returned ${res.status}`);
    const countries = await res.json();
    await cacheService.set(cacheKey, countries, 7 * 24 * 60 * 60); // 7 days
    return countries;
  } catch (error) {
    console.error('[HolidayService] Error fetching available countries:', error.message);
    return [];
  }
}

export const holidayService = { getHolidays, getAvailableCountries };
