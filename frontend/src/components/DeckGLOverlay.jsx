/**
 * DeckGLOverlay — integrates Deck.gl layers into @vis.gl/react-maplibre
 *
 * Uses the `useControl` hook from react-maplibre to properly register
 * a MapboxOverlay control within the Map component's lifecycle.
 * This is the officially recommended integration pattern.
 *
 * Usage: Place <DeckGLOverlay layers={[...]} /> inside <Map>.
 */

import { useControl } from '@vis.gl/react-maplibre';
import { MapboxOverlay } from '@deck.gl/mapbox';

export default function DeckGLOverlay(props) {
  const overlay = useControl(() => new MapboxOverlay({ interleaved: true }));
  overlay.setProps(props);
  return null;
}
