/**
 * DeepStateMap Service
 * Fetches live frontline GeoJSON from DeepStateMap.live API
 *
 * Data includes:
 *   - Occupied territory polygons (red)
 *   - Liberated territory polygons (green)
 *   - Unknown/gray zone polygons (gray)
 *   - Military unit positions (points — brigades, divisions, etc.)
 *   - Attack direction indicators (points)
 *   - Special territories (Crimea, ORDLO, Transnistria)
 *
 * Source: https://deepstatemap.live
 * Attribution required: DeepStateMap.live
 * Cache: 30 minutes (data updates ~daily)
 */

import { cacheService } from './cache.service.js';

const DEEPSTATE_API = 'https://deepstatemap.live/api/history/last';
const CACHE_KEY = 'deepstate:frontline';
const CACHE_TTL = 1800; // 30 minutes

/**
 * Parse a DeepStateMap feature name to extract the English name and category.
 * Names are formatted as: "Ukrainian /// English /// geoJSON.category.subcategory"
 */
function parseName(rawName) {
  if (!rawName) return { en: '', category: '' };
  const parts = rawName.split('///').map((s) => s.trim());
  return {
    en: parts[1] || parts[0] || '',
    category: parts[2] || parts[0] || '',
  };
}

/**
 * Classify a feature into a rendering category based on its name/styleUrl.
 */
function classifyFeature(props) {
  const name = (props.name || '').toLowerCase();
  const cat = parseName(props.name).category.toLowerCase();

  if (cat.includes('status.occupied') || name.includes('occupied')) return 'occupied';
  if (cat.includes('status.dismissed') || name.includes('liberated')) return 'liberated';
  if (cat.includes('status.unknown') || name.includes('unknown status')) return 'gray_zone';
  if (cat.includes('status.attack_direction') || name.includes('attack')) return 'attack_direction';
  if (cat.includes('territories.crimea')) return 'territory_crimea';
  if (cat.includes('territories.ordlo')) return 'territory_ordlo';
  if (cat.includes('territories.')) return 'territory_other';
  if (cat.includes('units.brigade') || cat.includes('units.regiment') ||
      cat.includes('units.division') || cat.includes('units.battalion') ||
      cat.includes('units.army') || cat.includes('units.corps')) return 'military_unit';
  if (cat.includes('units.storm') || cat.includes('units.bars') ||
      cat.includes('units.akhmat')) return 'paramilitary_unit';
  if (cat.includes('units.belarus')) return 'belarus_unit';
  if (cat.includes('units.')) return 'other_unit';

  // Fallback based on fill color
  const fill = (props.fill || '').toLowerCase();
  if (fill === '#a52714' || fill === '#ff5252') return 'occupied';
  if (fill === '#0f9d58') return 'liberated';
  if (fill === '#bcaaa4' || fill === '#bdbdbd') return 'gray_zone';

  return 'unknown';
}

/**
 * Extract unit info from a category string like "geoJSON.units.brigade.72-mech"
 */
function parseUnitInfo(category) {
  const parts = category.split('.');
  // parts = ['geoJSON', 'units', 'brigade', '72-mech']
  if (parts.length < 3) return { unitSize: 'unknown', unitId: '' };
  const unitSize = parts[2] || 'unknown'; // brigade, regiment, division, etc.
  const unitId = parts.slice(3).join('.') || '';
  return { unitSize, unitId };
}

class DeepStateService {
  /**
   * Fetch the latest frontline data from DeepStateMap API.
   * Returns processed GeoJSON organized by category.
   */
  async getFrontlineData() {
    const cached = await cacheService.get(CACHE_KEY);
    if (cached) return cached;

    console.log('[DeepState] Fetching frontline data from deepstatemap.live...');

    try {
      const res = await fetch(DEEPSTATE_API, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(30000),
      });

      if (!res.ok) throw new Error(`DeepStateMap API responded ${res.status}`);

      const raw = await res.json();
      const features = raw?.map?.features || [];

      console.log(`[DeepState] Received ${features.length} features, processing...`);

      // Categorize and process features
      const occupied = [];
      const liberated = [];
      const grayZone = [];
      const territories = [];
      const units = [];
      const attackDirections = [];

      // Geographic bounds for Ukraine conflict area (lon 22-42, lat 44-53)
      // Filters out stray polygons (e.g. Transnistria, Kaliningrad) that appear far from the frontline
      function isInUkraineArea(geom) {
        const coords = geom.type === 'Polygon' ? geom.coordinates[0] : geom.type === 'Point' ? [geom.coordinates] : [];
        if (coords.length === 0) return true; // Don't filter unknown types
        // Check if any coordinate falls within the Ukraine conflict bounding box
        return coords.some(c => c[0] >= 22 && c[0] <= 42 && c[1] >= 44 && c[1] <= 53);
      }

      for (const feature of features) {
        const props = feature.properties || {};
        const geom = feature.geometry;
        if (!geom) continue;

        const type = classifyFeature(props);
        const { en, category } = parseName(props.name);

        if (type === 'occupied' && geom.type === 'Polygon' && isInUkraineArea(geom)) {
          occupied.push({
            type: 'Feature',
            geometry: geom,
            properties: { category: 'occupied', name: en, fill: props.fill || '#a52714' },
          });
        } else if (type === 'liberated' && geom.type === 'Polygon' && isInUkraineArea(geom)) {
          liberated.push({
            type: 'Feature',
            geometry: geom,
            properties: { category: 'liberated', name: en, fill: props.fill || '#0f9d58' },
          });
        } else if (type === 'gray_zone' && geom.type === 'Polygon' && isInUkraineArea(geom)) {
          grayZone.push({
            type: 'Feature',
            geometry: geom,
            properties: { category: 'gray_zone', name: en, fill: props.fill || '#bcaaa4' },
          });
        } else if ((type === 'territory_crimea' || type === 'territory_ordlo' || type === 'territory_other') && geom.type === 'Polygon' && isInUkraineArea(geom)) {
          territories.push({
            type: 'Feature',
            geometry: geom,
            properties: { category: type, name: en, fill: props.fill || '#880e4f' },
          });
        } else if (type === 'attack_direction' && geom.type === 'Point') {
          const coords = geom.coordinates;
          const desc = props.description || '';
          // Extract rotation from icon properties if available
          attackDirections.push({
            lon: coords[0],
            lat: coords[1],
            name: en,
            icon: desc,
          });
        } else if ((type === 'military_unit' || type === 'paramilitary_unit' || type === 'belarus_unit' || type === 'other_unit') && geom.type === 'Point') {
          const coords = geom.coordinates;
          const { unitSize, unitId } = parseUnitInfo(category);
          units.push({
            id: `ds-${unitId || units.length}`,
            lon: coords[0],
            lat: coords[1],
            name: en,
            category,
            unitSize,
            unitId,
            isParamilitary: type === 'paramilitary_unit',
            isBelarus: type === 'belarus_unit',
          });
        }
      }

      const result = {
        occupied: { type: 'FeatureCollection', features: occupied },
        liberated: { type: 'FeatureCollection', features: liberated },
        grayZone: { type: 'FeatureCollection', features: grayZone },
        territories: { type: 'FeatureCollection', features: territories },
        units,
        attackDirections,
        stats: {
          totalFeatures: features.length,
          occupiedPolygons: occupied.length,
          liberatedPolygons: liberated.length,
          grayZonePolygons: grayZone.length,
          territoryPolygons: territories.length,
          unitPositions: units.length,
          attackArrows: attackDirections.length,
        },
        source: 'DeepStateMap.live',
        sourceUrl: 'https://deepstatemap.live',
        fetchedAt: new Date().toISOString(),
      };

      await cacheService.set(CACHE_KEY, result, CACHE_TTL);
      console.log(`[DeepState] Cached: ${occupied.length} occupied, ${liberated.length} liberated, ${grayZone.length} gray, ${units.length} units, ${attackDirections.length} arrows`);

      return result;
    } catch (error) {
      console.error('[DeepState] Failed to fetch frontline data:', error.message);
      return null;
    }
  }
}

export const deepStateService = new DeepStateService();
export default deepStateService;
