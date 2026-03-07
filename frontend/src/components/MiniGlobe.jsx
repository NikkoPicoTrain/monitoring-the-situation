/**
 * MiniGlobe — lightweight spinning globe thumbnail
 * Completely separate MapGL instance from the main map.
 * Shows only country borders + selected country highlight.
 */

import { useRef, useEffect, useCallback, useMemo } from 'react';
import { Map as MapGL, Source, Layer } from '@vis.gl/react-maplibre';
import { feature } from 'topojson-client';
import worldData from 'world-atlas/countries-50m.json';

// Pre-compute country features once (shared across all instances)
const WORLD_FEATURES = worldData?.objects?.countries
  ? feature(worldData, worldData.objects.countries).features
  : [];

const MINI_COUNTRIES_GEOJSON = {
  type: 'FeatureCollection',
  features: WORLD_FEATURES
    .filter((f) => {
      const name = f.properties?.name || '';
      return !(String(f.id).padStart(3, '0') === '010' || name === 'Antarctica');
    })
    .map((f, i) => ({
      type: 'Feature',
      id: i,
      geometry: f.geometry,
      properties: {
        name: f.properties?.name || '',
        originalId: String(f.id),
      },
    })),
};

// Minimal dark style — just a background color, no tiles
const MINI_STYLE = {
  version: 8,
  name: 'mini-globe',
  sources: {},
  layers: [
    {
      id: 'background',
      type: 'background',
      paint: { 'background-color': '#060e18' },
    },
  ],
  glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
};

export default function MiniGlobe({ selectedRegion, onExpand }) {
  const mapRef = useRef(null);
  const rafRef = useRef(null);
  const lngRef = useRef(0);

  // Start rotation once the map is loaded
  const handleLoad = useCallback((e) => {
    const map = e.target;
    mapRef.current = map;

    const rotate = () => {
      if (map && !map._removed) {
        lngRef.current += 0.15;
        if (lngRef.current > 180) lngRef.current -= 360;
        try { map.setCenter([lngRef.current, 15]); } catch {}
      }
      rafRef.current = requestAnimationFrame(rotate);
    };
    rafRef.current = requestAnimationFrame(rotate);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // Filter for selected country highlight
  const selectedFilter = useMemo(() => {
    if (selectedRegion?.type === 'country' && selectedRegion.id != null) {
      return ['==', ['get', 'originalId'], String(selectedRegion.id)];
    }
    return ['==', ['get', 'originalId'], '__none__'];
  }, [selectedRegion]);

  return (
    <div className="mini-globe-container" onClick={onExpand}>
      <MapGL
        mapStyle={MINI_STYLE}
        projection="globe"
        onLoad={handleLoad}
        initialViewState={{
          longitude: 0,
          latitude: 15,
          zoom: 1.0,
        }}
        style={{ width: '100%', height: '100%' }}
        interactive={false}
        attributionControl={false}
        logoPosition="top-left"
        maxZoom={1.5}
        minZoom={0.8}
      >
        {/* Country fills */}
        <Source id="mini-countries" type="geojson" data={MINI_COUNTRIES_GEOJSON}>
          <Layer
            id="mini-countries-fill"
            type="fill"
            paint={{
              'fill-color': '#0a1628',
              'fill-opacity': 0.8,
            }}
          />
          <Layer
            id="mini-countries-line"
            type="line"
            paint={{
              'line-color': 'rgba(73, 198, 255, 0.35)',
              'line-width': 0.6,
            }}
          />
          {/* Selected country highlight */}
          <Layer
            id="mini-countries-selected-fill"
            type="fill"
            filter={selectedFilter}
            paint={{
              'fill-color': 'rgba(73, 198, 255, 0.45)',
            }}
          />
          <Layer
            id="mini-countries-selected-glow"
            type="line"
            filter={selectedFilter}
            paint={{
              'line-color': '#49c6ff',
              'line-width': 2.5,
              'line-blur': 3,
              'line-opacity': 0.8,
            }}
          />
        </Source>
      </MapGL>

      {/* Expand button */}
      <button
        className="mini-globe-expand-btn"
        title="Expand to full Earth view"
        onClick={(e) => { e.stopPropagation(); onExpand(); }}
        aria-label="Expand globe"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="7 17 17 7" />
          <polyline points="10 7 17 7 17 14" />
        </svg>
      </button>
    </div>
  );
}
