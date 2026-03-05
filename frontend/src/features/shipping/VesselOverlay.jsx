import { useMemo } from 'react';
import { Source, Layer } from '@vis.gl/react-maplibre';

/**
 * Vessel type → color mapping for map circles.
 */
const TYPE_COLORS = {
  tanker: '#f59e0b',
  cargo: '#3b82f6',
  passenger: '#10b981',
  military: '#ff4444',
  fishing: '#06b6d4',
  'law-enforcement': '#a855f7',
  tug: '#78716c',
  'high-speed': '#ec4899',
  'search-rescue': '#ef4444',
  pleasure: '#84cc16',
  other: '#8899aa',
};

/**
 * Convert vessel array to GeoJSON FeatureCollection for MapLibre Source/Layer.
 */
function vesselsToGeoJSON(vessels) {
  return {
    type: 'FeatureCollection',
    features: (vessels || []).map(v => ({
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [v.lon, v.lat],
      },
      properties: {
        mmsi: v.mmsi,
        name: v.name || `MMSI ${v.mmsi}`,
        speed: v.speed ?? 0,
        course: v.course ?? 0,
        heading: v.heading ?? 0,
        vesselCategory: v.vesselCategory || 'other',
        vesselTypeName: v.vesselTypeName || 'Unknown',
        navStatusText: v.navStatusText || 'Unknown',
        destination: v.destination || '',
        flag: v.flag || '',
        lastUpdated: v.lastUpdated || '',
        color: TYPE_COLORS[v.vesselCategory] || '#8899aa',
      },
    })),
  };
}

/**
 * VesselOverlay renders live AIS vessel positions as a GeoJSON circle layer.
 * Uses Source + Layer (not Marker components) for performance with 1000s of points.
 */
export function VesselOverlay({ vessels }) {
  const geoJSON = useMemo(() => vesselsToGeoJSON(vessels), [vessels]);

  return (
    <Source id="ais-vessels" type="geojson" data={geoJSON}>
      {/* Main vessel circles */}
      <Layer
        id="vessel-points"
        type="circle"
        paint={{
          // Color by vessel type using data-driven styling
          'circle-color': ['get', 'color'],
          // Size scales with zoom: small dots when zoomed out, larger when zoomed in
          'circle-radius': [
            'interpolate', ['linear'], ['zoom'],
            0, 1.5,
            3, 2,
            5, 3.5,
            7, 5,
            9, 8,
          ],
          // Moving vessels are more opaque
          'circle-opacity': [
            'interpolate', ['linear'], ['get', 'speed'],
            0, 0.5,
            1, 0.75,
            5, 0.9,
          ],
          // Subtle border
          'circle-stroke-width': [
            'interpolate', ['linear'], ['zoom'],
            0, 0,
            5, 0.5,
            8, 1,
          ],
          'circle-stroke-color': 'rgba(0, 0, 0, 0.3)',
        }}
      />

      {/* Vessel name labels — only visible when zoomed in */}
      <Layer
        id="vessel-labels"
        type="symbol"
        minzoom={7}
        layout={{
          'text-field': ['get', 'name'],
          'text-size': 10,
          'text-offset': [0, 1.2],
          'text-anchor': 'top',
          'text-allow-overlap': false,
          'text-optional': true,
        }}
        paint={{
          'text-color': '#c0c8d0',
          'text-halo-color': 'rgba(0, 0, 0, 0.7)',
          'text-halo-width': 1,
        }}
      />
    </Source>
  );
}
