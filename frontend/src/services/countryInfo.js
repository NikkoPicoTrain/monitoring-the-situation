import { getIANATimezone } from './timezoneMap';

const COUNTRY_INFO_API =
  import.meta.env.VITE_COUNTRY_INFO_API ||
  'https://restcountries.com/v3.1/name';

// In-memory cache with 30-minute TTL
const profileCache = new Map();
const CACHE_TTL = 30 * 60 * 1000;

/**
 * Parse a UTC offset string (e.g. "UTC+05:30") into a numeric hour offset.
 */
function parseTzOffset(tzString) {
  const m = (tzString || '').match(/UTC([+-])(\d{1,2})(?::(\d{2}))?/);
  if (!m) return 0;
  const sign = m[1] === '-' ? -1 : 1;
  return sign * (parseInt(m[2], 10) + parseInt(m[3] || '0', 10) / 60);
}

/**
 * Pick the most representative timezone for a country.
 * Uses the capital's longitude to select the closest UTC offset.
 * Falls back to the median timezone when coordinates are unavailable.
 */
function pickBestTimezone(timezones, capitalLng) {
  if (!Array.isArray(timezones) || timezones.length === 0) return 'UTC';
  if (timezones.length === 1) return timezones[0];

  if (capitalLng != null && Number.isFinite(capitalLng)) {
    // Approximate expected offset from longitude (15° per hour)
    const expectedOffset = capitalLng / 15;
    let best = timezones[0];
    let bestDiff = Infinity;
    for (const tz of timezones) {
      const diff = Math.abs(parseTzOffset(tz) - expectedOffset);
      if (diff < bestDiff) {
        bestDiff = diff;
        best = tz;
      }
    }
    return best;
  }

  // Fallback: pick the median timezone
  const sorted = [...timezones].sort((a, b) => parseTzOffset(a) - parseTzOffset(b));
  return sorted[Math.floor(sorted.length / 2)];
}

export async function fetchCountryProfile(name) {
  if (!name) return null;

  // Check cache first
  const cached = profileCache.get(name.toLowerCase());
  if (cached && Date.now() - cached.ts < CACHE_TTL) return cached.data;

  // Try exact match first, then fall back to partial search
  let response = await fetch(`${COUNTRY_INFO_API}/${encodeURIComponent(name)}?fullText=true`);
  if (!response.ok) {
    // Partial search fallback for abbreviated or alternate names
    const partialUrl = COUNTRY_INFO_API.replace('/name', '/name') ;
    response = await fetch(`${partialUrl}/${encodeURIComponent(name)}`);
    if (!response.ok) {
      throw new Error(`Country info error: ${response.status}`);
    }
  }
  const data = await response.json();
  // If partial search returned multiple results, pick the best match
  const country = Array.isArray(data) ? data[0] : data;
  if (!country) return null;

  const population = Number.isFinite(country.population)
    ? country.population.toLocaleString()
    : 'Unknown';
  const capital = Array.isArray(country.capital) ? country.capital[0] : country.capital;
  const capitalLng = country.capitalInfo?.latlng?.[1] ?? null;
  const timezone = pickBestTimezone(country.timezones, capitalLng);
  const leader =
    country.government?.headOfGovernment ||
    country.government?.headOfState ||
    country.headOfState ||
    country.headOfGovernment ||
    'Unavailable';

  // Extract currencies: { code, name, symbol }
  let currency = null;
  if (country.currencies) {
    const code = Object.keys(country.currencies)[0];
    if (code) {
      currency = {
        code,
        name: country.currencies[code].name,
        symbol: country.currencies[code].symbol,
      };
    }
  }

  // Extract languages as array
  const languages = country.languages
    ? Object.values(country.languages)
    : [];

  // Area in km²
  const area = Number.isFinite(country.area) ? country.area : null;

  // Flag URLs
  const flagUrl = country.flags?.svg || country.flags?.png || null;

  // Continent
  const continent = Array.isArray(country.continents)
    ? country.continents[0]
    : null;

  // cca2 code (for flag CDN etc.)
  const cca2 = country.cca2 || null;

  // Dialing code — if there are many suffixes they are area codes, not part of
  // the international dialing prefix, so only append the suffix when there is
  // exactly one (e.g. "+44" for UK has suffix "4" → but root is already "+44").
  const iddSuffixes = country.idd?.suffixes || [];
  const dialingCode = country.idd?.root
    ? `${country.idd.root}${iddSuffixes.length === 1 ? iddSuffixes[0] : ''}`
    : null;

  // Top-level domain
  const tld = Array.isArray(country.tld) ? country.tld[0] : null;

  // Driving side
  const drivingSide = country.car?.side || null;

  // Demonym
  const demonym = country.demonyms?.eng?.m || null;

  // Gini coefficient (most recent)
  let gini = null;
  if (country.gini) {
    const years = Object.keys(country.gini).sort().reverse();
    if (years.length > 0) {
      gini = { year: years[0], value: country.gini[years[0]] };
    }
  }

  // Lat/lng
  const latlng = Array.isArray(country.latlng) ? country.latlng : null;

  // Landlocked
  const landlocked = country.landlocked || false;

  // Start of week
  const startOfWeek = country.startOfWeek || null;

  // Look up IANA timezone for accurate DST-aware time + abbreviations
  const ianaTimezone = getIANATimezone(country.cca2) || null;

  const profile = {
    name: country.name?.common || name,
    officialName: country.name?.official || name,
    population,
    populationRaw: country.population,
    timezone,
    ianaTimezone,
    timezoneCount: Array.isArray(country.timezones) ? country.timezones.length : 1,
    capital,
    leader,
    region: country.region,
    subregion: country.subregion,
    flag: country.flag,
    flagUrl,
    currency,
    languages,
    area,
    continent,
    cca2,
    independent: country.independent,
    unMember: country.unMember,
    borders: country.borders || [],
    dialingCode,
    tld,
    drivingSide,
    demonym,
    gini,
    latlng,
    landlocked,
    startOfWeek,
    raw: country,
  };

  // Store in cache
  profileCache.set(name.toLowerCase(), { data: profile, ts: Date.now() });

  return profile;
}

export default { fetchCountryProfile };
