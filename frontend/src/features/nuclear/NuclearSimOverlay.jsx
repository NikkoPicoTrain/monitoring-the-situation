/**
 * NuclearSimOverlay — Renders concentric blast radius circles on the map.
 * Uses @vis.gl/react-maplibre Source + Layer for GeoJSON fill/line rendering.
 */
import { memo, useMemo } from 'react';
import { Source, Layer, Marker } from '@vis.gl/react-maplibre';
import { createBlastGeoJSON } from './blastCalc';

function NuclearSimOverlay({ simData }) {
  if (!simData || !simData.zones || simData.zones.length === 0) return null;

  const { lat, lon, zones } = simData;

  const geojson = useMemo(
    () => createBlastGeoJSON(lon, lat, zones),
    [lon, lat, zones]
  );

  // Build layer styles for each zone
  const fillPaint = useMemo(() => {
    // Match each zone's color via data-driven styling
    const colorStops = [];
    zones.forEach(z => {
      colorStops.push(z.id, z.color);
    });

    return {
      'fill-color': ['match', ['get', 'id'], ...colorStops, '#ffcc00'],
      'fill-opacity': 0.22,
    };
  }, [zones]);

  const linePaint = useMemo(() => {
    const colorStops = [];
    zones.forEach(z => {
      colorStops.push(z.id, z.color);
    });

    return {
      'line-color': ['match', ['get', 'id'], ...colorStops, '#ffcc00'],
      'line-width': 1.5,
      'line-opacity': 0.6,
    };
  }, [zones]);

  return (
    <>
      <Source id="nuclear-sim-zones" type="geojson" data={geojson}>
        <Layer
          id="nuclear-sim-fill"
          type="fill"
          paint={fillPaint}
        />
        <Layer
          id="nuclear-sim-line"
          type="line"
          paint={linePaint}
        />
      </Source>

      {/* Detonation point marker */}
      <Marker longitude={lon} latitude={lat} anchor="center">
        <div style={{ position: 'relative', width: 20, height: 20 }}>
          {/* Outer pulse ring */}
          <div style={{
            position: 'absolute',
            inset: -4,
            borderRadius: '50%',
            border: '2px solid #ff0000',
            animation: 'nuke-pulse 2s infinite',
            opacity: 0.6,
          }} />
          {/* Inner dot */}
          <div style={{
            width: 20,
            height: 20,
            borderRadius: '50%',
            background: 'radial-gradient(circle, #ff4400 0%, #ff0000 60%, #990000 100%)',
            border: '2px solid #fff',
            boxShadow: '0 0 12px #ff000080, 0 0 24px #ff000040',
            cursor: 'pointer',
          }} />
          {/* Radiation symbol */}
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            fontSize: 10,
            lineHeight: 1,
            color: '#fff',
            fontWeight: 700,
            pointerEvents: 'none',
          }}>
            ☢
          </div>
        </div>
      </Marker>
    </>
  );
}

export default memo(NuclearSimOverlay);
