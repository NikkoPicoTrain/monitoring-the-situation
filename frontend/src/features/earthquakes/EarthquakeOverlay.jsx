import { memo } from 'react';
import { Marker } from '@vis.gl/react-maplibre';

const SEVERITY_COLORS = {
  critical: '#ff4444', high: '#ff8c00', moderate: '#ffd700', low: '#4ecdc4', minor: '#94a3b8',
};

const SEVERITY_SIZES = {
  critical: 18, high: 14, moderate: 11, low: 9, minor: 7,
};

function EarthquakeOverlay({ events, onEventClick, isMarkerVisible }) {
  if (!events || events.length === 0) return null;

  return (
    <>
      {events
        .filter(e => e.lat && e.lon && (!isMarkerVisible || isMarkerVisible(e.lon, e.lat)))
        .slice(0, 150)
        .map(event => {
          const size = SEVERITY_SIZES[event.severity] || 10;
          const color = SEVERITY_COLORS[event.severity] || '#ffd700';
          return (
            <Marker key={event.id} longitude={event.lon} latitude={event.lat} anchor="center">
              <div
                onClick={(e) => { e.stopPropagation(); onEventClick?.(event); }}
                title={`M${event.magnitude?.toFixed(1)} — ${event.place}`}
                style={{ cursor: 'pointer', contain: 'layout style' }}
              >
                <div style={{
                  width: size,
                  height: size,
                  background: color,
                  borderRadius: '50%',
                  border: `1px solid ${color}`,
                  boxShadow: `0 0 ${size}px ${color}80`,
                  animation: event.severity === 'critical' ? 'pulse-disaster 2s infinite' : 'none',
                  willChange: event.severity === 'critical' ? 'transform' : 'auto',
                  opacity: 0.85,
                }} />
                {event.tsunami && (
                  <div style={{
                    position: 'absolute', top: '-16px', left: '50%', transform: 'translateX(-50%)',
                    fontSize: '11px', whiteSpace: 'nowrap',
                  }}>
                    🌊
                  </div>
                )}
              </div>
            </Marker>
          );
        })}
    </>
  );
}

export default memo(EarthquakeOverlay);
