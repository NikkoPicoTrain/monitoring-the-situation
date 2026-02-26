/**
 * ConflictHeatmap — WebGL heatmap layer showing combat intensity
 *
 * When NASA FIRMS satellite data is available (hotspots prop), the heatmap shows
 * real thermal anomalies detected by the VIIRS satellite — fires, explosions, and
 * thermal hotspots that correlate with active combat.
 *
 * Falls back to static data (battle sites, troop positions, frontline sectors)
 * when satellite data is unavailable.
 *
 * Color ramp: transparent → dark red → orange → yellow → white-hot
 */

import { useMemo, memo } from 'react';
import { Source, Layer } from '@vis.gl/react-maplibre';
import { BATTLE_SITES, FRONTLINE_SEGMENTS, TROOP_POSITIONS } from './conflictData';

function ConflictHeatmap({ visible, frontline, hotspots }) {
  // Prefer live satellite data when available
  const hasLiveData = hotspots?.geojson?.features?.length > 0;

  const geoJSON = useMemo(() => {
    // ── Live satellite thermal data from NASA FIRMS ──
    if (hasLiveData) {
      return hotspots.geojson;
    }

    // ── Static fallback: battle sites + frontline + troops ──
    const features = [];

    // Battle sites — weight by current activity level
    BATTLE_SITES.forEach((site) => {
      let weight = 0;
      if (site.result === 'Ongoing') weight = 10;
      else if (site.result === 'RU advancing') weight = 9;
      else if (site.result === 'Contested') weight = 7;
      else if (site.result === 'Stalled') weight = 4;
      else if (site.result.startsWith('RU') || site.result.startsWith('UA')) weight = 2;
      if (weight === 0) return;
      features.push({
        type: 'Feature',
        properties: { intensity: weight },
        geometry: { type: 'Point', coordinates: [site.lon, site.lat] },
      });
    });

    // Live attack directions from DeepStateMap
    (frontline?.attackDirections || []).forEach((a) => {
      features.push({
        type: 'Feature',
        properties: { intensity: 6 },
        geometry: { type: 'Point', coordinates: [a.lon, a.lat] },
      });
    });

    // Frontline sector midpoints — active sectors glow hotter
    FRONTLINE_SEGMENTS.forEach((seg) => {
      if (seg.status === 'stable') return;
      const mid = seg.points[Math.floor(seg.points.length / 2)];
      features.push({
        type: 'Feature',
        properties: { intensity: seg.status === 'active' ? 5 : 3 },
        geometry: { type: 'Point', coordinates: mid },
      });
    });

    // Troop concentrations — each unit adds a low-weight heat point
    TROOP_POSITIONS.forEach((u) => {
      features.push({
        type: 'Feature',
        properties: { intensity: 3 },
        geometry: { type: 'Point', coordinates: [u.lon, u.lat] },
      });
    });

    return { type: 'FeatureCollection', features };
  }, [hasLiveData, hotspots?.geojson, frontline?.attackDirections]);

  if (!visible) return null;

  return (
    <Source id="conflict-intensity-heat" type="geojson" data={geoJSON}>
      <Layer
        id="conflict-heat"
        type="heatmap"
        paint={{
          'heatmap-weight': ['interpolate', ['linear'], ['get', 'intensity'], 0, 0, 10, 1],
          'heatmap-intensity': hasLiveData
            ? ['interpolate', ['linear'], ['zoom'], 0, 0.4, 4, 0.8, 8, 1.5]
            : ['interpolate', ['linear'], ['zoom'], 0, 0.3, 4, 0.6, 8, 1.2],
          'heatmap-color': [
            'interpolate', ['linear'], ['heatmap-density'],
            0, 'rgba(255,60,40,0)',
            0.2, 'rgba(255,40,20,0.15)',
            0.4, 'rgba(255,60,0,0.3)',
            0.6, 'rgba(255,100,0,0.45)',
            0.8, 'rgba(255,160,40,0.55)',
            1, 'rgba(255,220,100,0.65)',
          ],
          'heatmap-radius': hasLiveData
            ? ['interpolate', ['linear'], ['zoom'], 0, 8, 4, 18, 8, 35]
            : ['interpolate', ['linear'], ['zoom'], 0, 12, 4, 25, 8, 45],
          'heatmap-opacity': ['interpolate', ['linear'], ['zoom'], 0, 0.5, 8, 0.3],
        }}
      />
    </Source>
  );
}

export default memo(ConflictHeatmap);
