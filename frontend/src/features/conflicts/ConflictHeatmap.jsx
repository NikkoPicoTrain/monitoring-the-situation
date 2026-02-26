/**
 * ConflictHeatmap — WebGL heatmap layer showing combat intensity
 * Combines battle sites, attack directions, troop density, and frontline
 * activity into a single "combat weather radar" overlay.
 *
 * Color ramp: transparent → dark red → orange → yellow → white-hot
 */

import { useMemo, memo } from 'react';
import { Source, Layer } from '@vis.gl/react-maplibre';
import { BATTLE_SITES, FRONTLINE_SEGMENTS, TROOP_POSITIONS } from './conflictData';

function ConflictHeatmap({ visible, frontline }) {
  const geoJSON = useMemo(() => {
    const features = [];

    // Battle sites — weight by current activity level (skip concluded battles)
    BATTLE_SITES.forEach((site) => {
      let weight = 0;
      if (site.result === 'RU advancing') weight = 10;
      else if (site.result === 'Contested') weight = 7;
      else if (site.result === 'Stalled') weight = 4;
      else if (site.result.startsWith('RU') || site.result.startsWith('UA')) weight = 2;
      if (weight === 0) return; // Skip concluded/historical battles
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
  }, [frontline?.attackDirections]);

  if (!visible) return null;

  return (
    <Source id="conflict-intensity-heat" type="geojson" data={geoJSON}>
      <Layer
        id="conflict-heat"
        type="heatmap"
        paint={{
          'heatmap-weight': ['interpolate', ['linear'], ['get', 'intensity'], 0, 0, 10, 1],
          'heatmap-intensity': ['interpolate', ['linear'], ['zoom'], 0, 0.5, 4, 1, 8, 1.8],
          'heatmap-color': [
            'interpolate', ['linear'], ['heatmap-density'],
            0, 'rgba(255,60,40,0)',
            0.15, 'rgba(255,40,20,0.2)',
            0.3, 'rgba(255,60,0,0.4)',
            0.5, 'rgba(255,100,0,0.55)',
            0.7, 'rgba(255,160,40,0.7)',
            0.85, 'rgba(255,220,100,0.85)',
            1, 'rgba(255,255,200,1)',
          ],
          'heatmap-radius': ['interpolate', ['linear'], ['zoom'], 0, 20, 4, 40, 8, 70],
          'heatmap-opacity': ['interpolate', ['linear'], ['zoom'], 0, 0.6, 8, 0.4],
        }}
      />
    </Source>
  );
}

export default memo(ConflictHeatmap);
