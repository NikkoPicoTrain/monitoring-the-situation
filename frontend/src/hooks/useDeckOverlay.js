/**
 * useDeckOverlay — initializes a Deck.gl MapboxOverlay on the MapLibre map instance
 *
 * Returns an overlay ref whose `.current` exposes `setProps({ layers })`.
 * Layers are GPU-rendered via WebGL — no DOM markers, no React reconciliation.
 */

import { useEffect, useRef } from 'react';
import { MapboxOverlay } from '@deck.gl/mapbox';

export default function useDeckOverlay(mapRef, mapLoaded) {
  const overlayRef = useRef(null);

  useEffect(() => {
    const map = mapRef?.current;
    if (!map || !mapLoaded) return;

    if (!overlayRef.current) {
      overlayRef.current = new MapboxOverlay({ interleaved: true });
      map.addControl(overlayRef.current);
    }

    return () => {
      if (overlayRef.current) {
        try { map.removeControl(overlayRef.current); } catch {}
        overlayRef.current = null;
      }
    };
  }, [mapRef, mapLoaded]);

  return overlayRef;
}
