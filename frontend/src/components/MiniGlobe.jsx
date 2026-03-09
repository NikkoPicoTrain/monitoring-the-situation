/**
 * MiniGlobe — lightweight spinning globe thumbnail
 * Completely separate MapGL instance from the main map.
 * Shows only country borders + selected country highlight.
 */

import { useRef, useEffect, useCallback, useMemo, useState } from 'react';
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
    .map((f, i) => ({
      type: 'Feature',
      id: i,
      geometry: f.geometry,
      properties: {
        name: f.properties?.name || '',
        originalId: String(f.id),
        isAntarctica: String(f.id).padStart(3, '0') === '010' || (f.properties?.name || '') === 'Antarctica',
      },
    })),
};

/** Read mini-globe CSS custom properties from the document */
function getThemeColors() {
  const s = getComputedStyle(document.documentElement);
  const borderRgb = s.getPropertyValue('--mini-globe-border-rgb').trim() || '73, 198, 255';
  return {
    bg: s.getPropertyValue('--mini-globe-bg').trim() || '#060e18',
    land: s.getPropertyValue('--mini-globe-land').trim() || '#0a1628',
    borderRgb,
    borderLine: `rgba(${borderRgb}, 0.35)`,
    selectedFill: `rgba(${borderRgb}, 0.45)`,
    selectedGlow: `rgb(${borderRgb})`,
  };
}

function buildStyle(bgColor) {
  return {
    version: 8,
    name: 'mini-globe',
    sources: {},
    layers: [
      {
        id: 'background',
        type: 'background',
        paint: { 'background-color': bgColor },
      },
    ],
    glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
  };
}

export default function MiniGlobe({ selectedRegion, onExpand }) {
  const mapRef = useRef(null);
  const rafRef = useRef(null);
  const lngRef = useRef(0);
  const [colors, setColors] = useState(getThemeColors);

  // Watch for theme changes via data-theme attribute
  useEffect(() => {
    const observer = new MutationObserver(() => {
      setColors(getThemeColors());
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'class'],
    });
    return () => observer.disconnect();
  }, []);

  // Update map background when theme changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map || map._removed) return;
    try {
      const bgLayer = map.getLayer('background');
      if (bgLayer) {
        map.setPaintProperty('background', 'background-color', colors.bg);
      }
    } catch {}
  }, [colors]);

  const mapStyle = useMemo(() => buildStyle(colors.bg), []);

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
      return ['all',
        ['==', ['get', 'originalId'], String(selectedRegion.id)],
        ['!=', ['get', 'isAntarctica'], true],
      ];
    }
    return ['==', ['get', 'originalId'], '__none__'];
  }, [selectedRegion]);

  return (
    <div className="mini-globe-container" onClick={onExpand}>
      <MapGL
        mapStyle={mapStyle}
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
              'fill-color': colors.land,
              'fill-opacity': 0.8,
            }}
          />
          <Layer
            id="mini-countries-line"
            type="line"
            paint={{
              'line-color': colors.borderLine,
              'line-width': 0.6,
            }}
          />
          {/* Selected country highlight */}
          <Layer
            id="mini-countries-selected-fill"
            type="fill"
            filter={selectedFilter}
            paint={{
              'fill-color': colors.selectedFill,
            }}
          />
          <Layer
            id="mini-countries-selected-glow"
            type="line"
            filter={selectedFilter}
            paint={{
              'line-color': colors.selectedGlow,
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
