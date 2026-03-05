import { useMemo } from 'react';
import { Source, Layer } from '@vis.gl/react-maplibre';

/**
 * FlightOverlay renders live aircraft positions as a GeoJSON circle layer.
 * Uses Source + Layer (not Markers) for performance with 10k+ points.
 */
export function FlightOverlay({ flights }) {
  const geoJSON = useMemo(() => ({
    type: 'FeatureCollection',
    features: (flights || []).map(f => ({
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [f.lon, f.lat],
      },
      properties: {
        icao24: f.icao24,
        callsign: f.callsign || '',
        originCountry: f.originCountry || 'Unknown',
        altitude: f.altitude ?? 0,
        velocity: f.velocity ?? 0,
        heading: f.heading ?? 0,
      },
    })),
  }), [flights]);

  return (
    <Source id="flight-positions" type="geojson" data={geoJSON}>
      <Layer
        id="flight-points"
        type="circle"
        paint={{
          'circle-color': [
            'interpolate', ['linear'], ['get', 'altitude'],
            0, '#22d3ee',       // low altitude — cyan
            3000, '#60a5fa',    // mid — blue
            8000, '#a78bfa',    // cruise — purple
            12000, '#e879f9',   // high — magenta
          ],
          'circle-radius': [
            'interpolate', ['linear'], ['zoom'],
            0, 1.5,
            3, 2,
            5, 3,
            7, 4.5,
            9, 7,
          ],
          'circle-opacity': 0.8,
          'circle-stroke-width': [
            'interpolate', ['linear'], ['zoom'],
            0, 0,
            5, 0.5,
            8, 1,
          ],
          'circle-stroke-color': 'rgba(0, 0, 0, 0.25)',
        }}
      />

      {/* Callsign labels — only when zoomed in */}
      <Layer
        id="flight-labels"
        type="symbol"
        minzoom={7}
        layout={{
          'text-field': ['get', 'callsign'],
          'text-size': 9,
          'text-offset': [0, 1.2],
          'text-anchor': 'top',
          'text-allow-overlap': false,
          'text-optional': true,
        }}
        paint={{
          'text-color': '#a5b4fc',
          'text-halo-color': 'rgba(0, 0, 0, 0.7)',
          'text-halo-width': 1,
        }}
      />
    </Source>
  );
}
