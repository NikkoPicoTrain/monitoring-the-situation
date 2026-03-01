/**
 * Census Bureau Demographics & Migration Service
 * Source: US Census Bureau API (ACS 5-Year Estimates)
 * Docs: https://www.census.gov/data/developers/data-sets/acs-5year.html
 * Key: Free — https://api.census.gov/data/key_signup.html
 * Rate: No hard limit (be respectful)
 * License: Public domain (US Government work)
 */

import { cacheService } from './cache.service.js';

const CACHE_KEY = 'census:demographics';
const CACHE_TTL = 24 * 60 * 60; // 24h — ACS data is annual
const ACS_VINTAGE = '2023'; // Latest reliable ACS 5-year
const BASE_URL = `https://api.census.gov/data/${ACS_VINTAGE}/acs/acs5`;

// ACS variables we fetch per state
const VARIABLES = [
  'NAME',
  'B01001_001E', // Total population
  'B01002_001E', // Median age
  'B19013_001E', // Median household income
  'B25077_001E', // Median home value
  'B25064_001E', // Median gross rent
  'B01001_002E', // Male
  'B01001_026E', // Female
  'B02001_002E', // White alone
  'B02001_003E', // Black or African American alone
  'B02001_005E', // Asian alone
  'B03003_003E', // Hispanic or Latino
  'B23025_003E', // In civilian labor force — employed
  'B23025_005E', // In civilian labor force — unemployed
  'B15003_022E', // Bachelor's degree
  'B15003_023E', // Master's degree
  'B15003_025E', // Doctorate degree
  'B07001_001E', // Geographic mobility — total
  'B07001_033E', // Moved from different state
  'B07001_065E', // Moved from abroad
  'B01003_001E', // Total population (for cross-check)
];

// State FIPS → abbreviation lookup
const FIPS_TO_ABBR = {
  '01': 'AL', '02': 'AK', '04': 'AZ', '05': 'AR', '06': 'CA', '08': 'CO',
  '09': 'CT', '10': 'DE', '11': 'DC', '12': 'FL', '13': 'GA', '15': 'HI',
  '16': 'ID', '17': 'IL', '18': 'IN', '19': 'IA', '20': 'KS', '21': 'KY',
  '22': 'LA', '23': 'ME', '24': 'MD', '25': 'MA', '26': 'MI', '27': 'MN',
  '28': 'MS', '29': 'MO', '30': 'MT', '31': 'NE', '32': 'NV', '33': 'NH',
  '34': 'NJ', '35': 'NM', '36': 'NY', '37': 'NC', '38': 'ND', '39': 'OH',
  '40': 'OK', '41': 'OR', '42': 'PA', '44': 'RI', '45': 'SC', '46': 'SD',
  '47': 'TN', '48': 'TX', '49': 'UT', '50': 'VT', '51': 'VA', '53': 'WA',
  '54': 'WV', '55': 'WI', '56': 'WY', '72': 'PR',
};

function num(val) {
  if (val == null || val === '' || val === '-') return null;
  const n = Number(val);
  return isNaN(n) ? null : n;
}

function pct(numerator, denominator) {
  if (!numerator || !denominator || denominator === 0) return null;
  return Math.round((numerator / denominator) * 1000) / 10;
}

class CensusService {
  async getCombinedData() {
    const cached = await cacheService.get(CACHE_KEY);
    if (cached) return cached;

    const apiKey = process.env.CENSUS_API_KEY;
    if (!apiKey) {
      console.warn('[Census] CENSUS_API_KEY not set — skipping');
      return null;
    }

    try {
      const data = await this.fetchStateData(apiKey);
      if (data) {
        await cacheService.set(CACHE_KEY, data, CACHE_TTL);
      }
      return data;
    } catch (err) {
      console.error('[Census] Error fetching data:', err.message);
      return null;
    }
  }

  async fetchStateData(apiKey) {
    const varList = VARIABLES.filter(v => v !== 'NAME').join(',');
    const url = `${BASE_URL}?get=NAME,${varList}&for=state:*&key=${apiKey}`;

    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Census API ${res.status}: ${res.statusText}`);
    }

    const rows = await res.json();
    if (!Array.isArray(rows) || rows.length < 2) {
      throw new Error('Census API returned unexpected format');
    }

    // First row is headers
    const headers = rows[0];
    const states = rows.slice(1).map(row => {
      const obj = {};
      headers.forEach((h, i) => { obj[h] = row[i]; });
      return this.parseState(obj);
    }).filter(s => s != null);

    // Sort by population descending
    states.sort((a, b) => (b.population || 0) - (a.population || 0));

    // Compute national summary
    const summary = this.computeSummary(states);

    return {
      summary,
      states,
      vintage: ACS_VINTAGE,
      source: 'US Census Bureau ACS 5-Year Estimates',
      updatedAt: new Date().toISOString(),
    };
  }

  parseState(obj) {
    const fips = obj.state;
    const abbr = FIPS_TO_ABBR[fips];
    if (!abbr) return null;

    const pop = num(obj.B01001_001E);
    const male = num(obj.B01001_002E);
    const female = num(obj.B01001_026E);
    const white = num(obj.B02001_002E);
    const black = num(obj.B02001_003E);
    const asian = num(obj.B02001_005E);
    const hispanic = num(obj.B03003_003E);
    const employed = num(obj.B23025_003E);
    const unemployed = num(obj.B23025_005E);
    const laborForce = (employed || 0) + (unemployed || 0);
    const bachelors = num(obj.B15003_022E);
    const masters = num(obj.B15003_023E);
    const doctorate = num(obj.B15003_025E);
    const collegeDegrees = (bachelors || 0) + (masters || 0) + (doctorate || 0);
    const mobilityTotal = num(obj.B07001_001E);
    const fromDiffState = num(obj.B07001_033E);
    const fromAbroad = num(obj.B07001_065E);

    return {
      name: obj.NAME,
      abbr,
      fips,
      population: pop,
      medianAge: num(obj.B01002_001E),
      medianIncome: num(obj.B19013_001E),
      medianHomeValue: num(obj.B25077_001E),
      medianRent: num(obj.B25064_001E),
      demographics: {
        male: pct(male, pop),
        female: pct(female, pop),
        white: pct(white, pop),
        black: pct(black, pop),
        asian: pct(asian, pop),
        hispanic: pct(hispanic, pop),
      },
      employment: {
        laborForce,
        employed,
        unemployed,
        unemploymentRate: pct(unemployed, laborForce),
      },
      education: {
        collegeDegrees,
        collegeRate: pct(collegeDegrees, pop),
      },
      migration: {
        total: mobilityTotal,
        fromDifferentState: fromDiffState,
        fromAbroad,
        inMigrationRate: pct((fromDiffState || 0) + (fromAbroad || 0), pop),
      },
    };
  }

  computeSummary(states) {
    const totalPop = states.reduce((s, st) => s + (st.population || 0), 0);
    const avgMedianAge = states.reduce((s, st) => s + (st.medianAge || 0), 0) / states.length;
    const avgMedianIncome = states.reduce((s, st) => s + (st.medianIncome || 0), 0) / states.length;
    const totalUnemployed = states.reduce((s, st) => s + (st.employment.unemployed || 0), 0);
    const totalLaborForce = states.reduce((s, st) => s + (st.employment.laborForce || 0), 0);
    const totalInMigration = states.reduce((s, st) => s + (st.migration.fromDifferentState || 0) + (st.migration.fromAbroad || 0), 0);

    // Top states by in-migration rate
    const topMigration = [...states]
      .filter(s => s.migration.inMigrationRate != null)
      .sort((a, b) => b.migration.inMigrationRate - a.migration.inMigrationRate)
      .slice(0, 5)
      .map(s => ({ name: s.name, abbr: s.abbr, rate: s.migration.inMigrationRate }));

    // Top states by population
    const topPopulation = states.slice(0, 5).map(s => ({ name: s.name, abbr: s.abbr, pop: s.population }));

    // Most expensive states (by median home value)
    const topHomeValue = [...states]
      .filter(s => s.medianHomeValue != null)
      .sort((a, b) => b.medianHomeValue - a.medianHomeValue)
      .slice(0, 5)
      .map(s => ({ name: s.name, abbr: s.abbr, value: s.medianHomeValue }));

    return {
      totalPopulation: totalPop,
      stateCount: states.length,
      avgMedianAge: Math.round(avgMedianAge * 10) / 10,
      avgMedianIncome: Math.round(avgMedianIncome),
      nationalUnemploymentRate: pct(totalUnemployed, totalLaborForce),
      totalInMigration,
      topMigration,
      topPopulation,
      topHomeValue,
    };
  }
}

export const censusService = new CensusService();
