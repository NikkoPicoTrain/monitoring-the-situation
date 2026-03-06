/**
 * Nuclear Blast Radius Calculator
 *
 * Based on Glasstone & Dolan, "The Effects of Nuclear Weapons" (1977).
 * Scaling laws: overpressure radii ~ Y^(1/3), thermal ~ Y^0.41, fireball ~ Y^0.4
 *
 * Supports both surface burst and airburst (optimal height) detonations.
 * Airburst produces ~40% larger overpressure radii via Mach stem reflection.
 */

/* ── Geodesic circle generator (replaces @turf/circle) ── */

const EARTH_RADIUS_KM = 6371.0088;

function generateCirclePolygon(center, radiusKm, steps = 64) {
  const [lng, lat] = center;
  const distRad = radiusKm / EARTH_RADIUS_KM;
  const latRad = (lat * Math.PI) / 180;
  const lngRad = (lng * Math.PI) / 180;
  const ring = [];

  for (let i = 0; i <= steps; i++) {
    const bearing = (2 * Math.PI * (i % steps)) / steps;
    const destLat = Math.asin(
      Math.sin(latRad) * Math.cos(distRad) +
      Math.cos(latRad) * Math.sin(distRad) * Math.cos(bearing)
    );
    const destLng = lngRad + Math.atan2(
      Math.sin(bearing) * Math.sin(distRad) * Math.cos(latRad),
      Math.cos(distRad) - Math.sin(latRad) * Math.sin(destLat)
    );
    ring.push([(destLng * 180) / Math.PI, (destLat * 180) / Math.PI]);
  }

  return {
    type: 'Feature',
    properties: {},
    geometry: { type: 'Polygon', coordinates: [ring] },
  };
}

/* ── Zone definitions with scaling coefficients ── */

const SURFACE_COEFFICIENTS = [
  {
    id: 'fireball',
    label: 'Fireball',
    description: 'Vaporization zone — everything within is destroyed',
    color: '#ff0000',
    exponent: 0.4,
    coefficient: 0.066,
    fatalityRate: 1.0,
  },
  {
    id: 'severe_blast',
    label: 'Heavy Blast Damage (20 psi)',
    description: 'Reinforced concrete destroyed, near-total fatalities',
    color: '#ff3300',
    exponent: 1 / 3,
    coefficient: 0.14,
    fatalityRate: 0.98,
  },
  {
    id: 'moderate_blast',
    label: 'Moderate Blast Damage (5 psi)',
    description: 'Most buildings destroyed, widespread fatalities',
    color: '#ff6600',
    exponent: 1 / 3,
    coefficient: 0.32,
    fatalityRate: 0.50,
  },
  {
    id: 'thermal',
    label: 'Thermal Radiation',
    description: '3rd-degree burns, fires ignite',
    color: '#ff9900',
    exponent: 0.41,
    coefficient: 0.38,
    fatalityRate: 0.30,
  },
  {
    id: 'light_blast',
    label: 'Light Blast Damage (1 psi)',
    description: 'Windows shatter, light structural damage, injuries',
    color: '#ffcc00',
    exponent: 1 / 3,
    coefficient: 0.71,
    fatalityRate: 0.05,
  },
];

const AIRBURST_COEFFICIENTS = [
  {
    id: 'fireball',
    label: 'Fireball (Airborne)',
    description: 'Fireball does not reach ground — no crater',
    color: '#ff0000',
    exponent: 0.4,
    coefficient: 0.066,
    fatalityRate: 0.90,
  },
  {
    id: 'severe_blast',
    label: 'Heavy Blast Damage (20 psi)',
    description: 'Reinforced concrete destroyed, near-total fatalities',
    color: '#ff3300',
    exponent: 1 / 3,
    coefficient: 0.19,
    fatalityRate: 0.98,
  },
  {
    id: 'moderate_blast',
    label: 'Moderate Blast Damage (5 psi)',
    description: 'Most buildings destroyed, widespread fatalities',
    color: '#ff6600',
    exponent: 1 / 3,
    coefficient: 0.45,
    fatalityRate: 0.50,
  },
  {
    id: 'thermal',
    label: 'Thermal Radiation',
    description: '3rd-degree burns, fires ignite',
    color: '#ff9900',
    exponent: 0.41,
    coefficient: 0.42,
    fatalityRate: 0.30,
  },
  {
    id: 'light_blast',
    label: 'Light Blast Damage (1 psi)',
    description: 'Windows shatter, light structural damage, injuries',
    color: '#ffcc00',
    exponent: 1 / 3,
    coefficient: 1.0,
    fatalityRate: 0.05,
  },
];

/**
 * Calculate blast zones for a given yield and burst type.
 * @param {number} yieldKt - Weapon yield in kilotons
 * @param {'surface'|'airburst'} burstType - Detonation type
 * @returns {Array<{id, label, radiusKm, color, description, fatalityRate}>}
 */
export function calculateBlastZones(yieldKt, burstType = 'surface') {
  if (!yieldKt || yieldKt <= 0) return [];

  const coefficients = burstType === 'airburst' ? AIRBURST_COEFFICIENTS : SURFACE_COEFFICIENTS;

  return coefficients.map(zone => ({
    id: zone.id,
    label: zone.label,
    radiusKm: Math.round(zone.coefficient * Math.pow(yieldKt, zone.exponent) * 100) / 100,
    color: zone.color,
    description: zone.description,
    fatalityRate: zone.fatalityRate,
  }));
}

/**
 * Build a GeoJSON FeatureCollection of concentric blast zone circles.
 * Circles are ordered largest-first so smaller zones render on top.
 * @param {number} lng - Detonation longitude
 * @param {number} lat - Detonation latitude
 * @param {Array} zones - Output from calculateBlastZones
 * @returns {object} GeoJSON FeatureCollection
 */
export function createBlastGeoJSON(lng, lat, zones) {
  // Sort zones by radius descending so largest renders first (underneath)
  const sorted = [...zones].sort((a, b) => b.radiusKm - a.radiusKm);

  const features = sorted.map(zone => {
    const circle = generateCirclePolygon([lng, lat], zone.radiusKm, 64);

    circle.properties = {
      id: zone.id,
      label: zone.label,
      radiusKm: zone.radiusKm,
      color: zone.color,
      description: zone.description,
    };

    return circle;
  });

  return {
    type: 'FeatureCollection',
    features,
  };
}

/**
 * Format a radius value for display.
 * @param {number} km - Radius in kilometers
 * @returns {string}
 */
export function formatRadius(km) {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toFixed(2)} km`;
}
