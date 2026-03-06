import { timeAgo } from '../../utils/time';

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
 * Popup shown when a vessel is clicked on the map.
 * Positioned absolutely at the click point.
 */
export function VesselPopup({ vessel, position, onClose }) {
  if (!vessel || !position) return null;

  const color = TYPE_COLORS[vessel.vesselCategory] || '#8899aa';

  return (
    <div
      style={{
        position: 'absolute',
        left: position.x,
        top: position.y,
        transform: 'translate(-50%, -110%)',
        zIndex: 900,
        background: 'rgba(12, 16, 24, 0.95)',
        border: `1px solid ${color}44`,
        borderTop: `2px solid ${color}`,
        borderRadius: 8,
        padding: '10px 14px',
        minWidth: 220,
        maxWidth: 300,
        backdropFilter: 'blur(8px)',
        boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
        pointerEvents: 'auto',
      }}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Close button */}
      <button
        onClick={onClose}
        style={{
          position: 'absolute', top: 4, right: 6,
          background: 'none', border: 'none', color: '#556677',
          cursor: 'pointer', fontSize: 14, lineHeight: 1,
        }}
      >
        ×
      </button>

      {/* Vessel name */}
      <div style={{ fontSize: 13, fontWeight: 700, color: '#e0e8f0', marginBottom: 4, paddingRight: 16 }}>
        {vessel.name}
      </div>

      {/* Type badge */}
      <div style={{ marginBottom: 8 }}>
        <span style={{
          fontSize: 9, padding: '1px 6px', borderRadius: 8, fontWeight: 700,
          textTransform: 'uppercase', letterSpacing: 0.5,
          background: `${color}18`, color, border: `1px solid ${color}33`,
        }}>
          {vessel.vesselTypeName}
        </span>
        {vessel.flag && (
          <span style={{ fontSize: 10, color: '#8899aa', marginLeft: 6 }}>
            {vessel.flag}
          </span>
        )}
      </div>

      {/* Metrics grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 12px', fontSize: 10 }}>
        <div>
          <span style={{ color: '#556677' }}>Speed: </span>
          <span style={{ color: '#c0c8d0', fontWeight: 600 }}>
            {vessel.speed != null ? `${vessel.speed.toFixed(1)} kn` : '—'}
          </span>
        </div>
        <div>
          <span style={{ color: '#556677' }}>Course: </span>
          <span style={{ color: '#c0c8d0', fontWeight: 600 }}>
            {vessel.course != null ? `${Math.round(vessel.course)}°` : '—'}
          </span>
        </div>
        <div>
          <span style={{ color: '#556677' }}>Heading: </span>
          <span style={{ color: '#c0c8d0', fontWeight: 600 }}>
            {vessel.heading != null && vessel.heading !== 511 ? `${Math.round(vessel.heading)}°` : '—'}
          </span>
        </div>
        <div>
          <span style={{ color: '#556677' }}>Status: </span>
          <span style={{ color: '#c0c8d0' }}>{vessel.navStatusText || '—'}</span>
        </div>
      </div>

      {/* Destination */}
      {vessel.destination && (
        <div style={{ fontSize: 10, marginTop: 6 }}>
          <span style={{ color: '#556677' }}>Destination: </span>
          <span style={{ color: '#c0c8d0', fontWeight: 600 }}>{vessel.destination}</span>
        </div>
      )}

      {/* MMSI and coordinates */}
      <div style={{ fontSize: 9, color: '#445566', marginTop: 6, display: 'flex', justifyContent: 'space-between' }}>
        <span>MMSI: {vessel.mmsi}</span>
        <span>{vessel.lat?.toFixed(4)}, {vessel.lon?.toFixed(4)}</span>
      </div>

      {/* Last updated */}
      {vessel.lastUpdated && (
        <div style={{ fontSize: 9, color: '#445566', marginTop: 2 }}>
          Updated {timeAgo(vessel.lastUpdated)}
        </div>
      )}
    </div>
  );
}
