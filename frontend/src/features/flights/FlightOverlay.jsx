import { useMemo, useEffect, useRef } from 'react';
import { Source, Layer, useMap } from '@vis.gl/react-maplibre';

const PLANE_ICON_ID = 'plane-icon';
const PLANE_SIZE = 32;

/**
 * Generate a plane-shaped SDF icon as raw RGBA pixel data.
 * The plane points UP (north) — MapLibre rotates it via icon-rotate.
 */
function createPlaneIcon(size) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const cx = size / 2;
  const cy = size / 2;
  const s = size / 32; // scale factor

  ctx.fillStyle = 'white';
  ctx.beginPath();
  // Fuselage
  ctx.moveTo(cx, cy - 14 * s);       // nose
  ctx.lineTo(cx + 2.5 * s, cy - 6 * s);
  ctx.lineTo(cx + 2.5 * s, cy + 2 * s);
  // Right wing
  ctx.lineTo(cx + 13 * s, cy + 4 * s);
  ctx.lineTo(cx + 13 * s, cy + 7 * s);
  ctx.lineTo(cx + 2.5 * s, cy + 6 * s);
  // Right tail
  ctx.lineTo(cx + 2.5 * s, cy + 10 * s);
  ctx.lineTo(cx + 7 * s, cy + 12 * s);
  ctx.lineTo(cx + 7 * s, cy + 14 * s);
  ctx.lineTo(cx, cy + 12 * s);
  // Mirror left side
  ctx.lineTo(cx - 7 * s, cy + 14 * s);
  ctx.lineTo(cx - 7 * s, cy + 12 * s);
  ctx.lineTo(cx - 2.5 * s, cy + 10 * s);
  ctx.lineTo(cx - 2.5 * s, cy + 6 * s);
  ctx.lineTo(cx - 13 * s, cy + 7 * s);
  ctx.lineTo(cx - 13 * s, cy + 4 * s);
  ctx.lineTo(cx - 2.5 * s, cy + 2 * s);
  ctx.lineTo(cx - 2.5 * s, cy - 6 * s);
  ctx.closePath();
  ctx.fill();

  const imageData = ctx.getImageData(0, 0, size, size);
  return { data: new Uint8Array(imageData.data.buffer), width: size, height: size };
}

/**
 * FlightOverlay renders live aircraft positions as plane symbols rotated by heading.
 * Uses Source + Layer (symbol type) for performance with 10k+ points.
 */
export function FlightOverlay({ flights }) {
  const { current: mapRef } = useMap();
  const iconAdded = useRef(false);

  // Register plane icon on the map
  useEffect(() => {
    const map = mapRef?.getMap?.();
    if (!map) return;

    const addIcon = () => {
      if (!map.hasImage(PLANE_ICON_ID)) {
        const icon = createPlaneIcon(PLANE_SIZE);
        map.addImage(PLANE_ICON_ID, icon, { sdf: true });
        iconAdded.current = true;
      }
    };

    if (map.isStyleLoaded()) {
      addIcon();
    } else {
      map.once('style.load', addIcon);
    }
  }, [mapRef]);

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
        // Speed in knots for display
        speedKts: f.velocity ? Math.round(f.velocity * 1.944) : 0,
        // Altitude in feet for display
        altitudeFt: f.altitude ? Math.round(f.altitude * 3.281) : 0,
      },
    })),
  }), [flights]);

  return (
    <Source id="flight-positions" type="geojson" data={geoJSON}>
      {/* Plane symbols rotated by heading */}
      <Layer
        id="flight-points"
        type="symbol"
        layout={{
          'icon-image': PLANE_ICON_ID,
          'icon-size': [
            'interpolate', ['linear'], ['zoom'],
            0, 0.35,
            3, 0.45,
            5, 0.6,
            7, 0.8,
            9, 1.1,
          ],
          'icon-rotate': ['get', 'heading'],
          'icon-rotation-alignment': 'map',
          'icon-allow-overlap': true,
          'icon-ignore-placement': true,
        }}
        paint={{
          'icon-color': [
            'interpolate', ['linear'], ['get', 'altitude'],
            0, '#22d3ee',
            3000, '#60a5fa',
            8000, '#a78bfa',
            12000, '#e879f9',
          ],
          'icon-opacity': 0.85,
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
          'text-offset': [0, 1.5],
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
