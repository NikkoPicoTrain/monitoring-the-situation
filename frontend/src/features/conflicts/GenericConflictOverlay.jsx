/**
 * GenericConflictOverlay — Reusable conflict map overlay
 * Renders frontlines, cities, military infrastructure, battle sites,
 * troop positions, control zones, and coat of arms for any conflict.
 *
 * Expects a `conflictData` prop with a standardized shape.
 */
import { useState, useMemo, useCallback, useEffect, memo } from 'react';
import { Source, Layer, Marker } from '@vis.gl/react-maplibre';
import { geoInterpolate } from 'd3-geo';
import { getFrontlineColor as defaultGetColor } from './utils';
import ConflictFlag from './ConflictFlag';

/* ─── Attack vector icon SVGs — high-res white silhouettes ─── */
const AV_ICONS = {
  // Tomahawk / JASSM cruise missile — sleek body, swept wings, turbofan intake
  'cruise-missile': (_, size = 22) => (
    <svg viewBox="0 0 64 64" width={size} height={size}>
      {/* Exhaust plume */}
      <ellipse cx="10" cy="32" rx="5" ry="3" fill="rgba(255,180,60,0.5)" />
      <ellipse cx="8" cy="32" rx="3" ry="1.8" fill="rgba(255,220,120,0.4)" />
      {/* Fuselage */}
      <path d="M56 32 L50 28 L18 28 L12 30 L12 34 L18 36 L50 36 Z"
        fill="#fff" stroke="rgba(0,0,0,0.6)" strokeWidth="0.8" />
      {/* Nose cone */}
      <path d="M56 32 L50 28 L50 36 Z" fill="#e8e8e8" stroke="rgba(0,0,0,0.4)" strokeWidth="0.5" />
      {/* Main wings */}
      <path d="M34 28 L28 20 L26 20 L30 28" fill="#fff" stroke="rgba(0,0,0,0.5)" strokeWidth="0.5" />
      <path d="M34 36 L28 44 L26 44 L30 36" fill="#fff" stroke="rgba(0,0,0,0.5)" strokeWidth="0.5" />
      {/* Tail fins */}
      <path d="M16 28 L13 22 L11 23 L14 28" fill="#fff" stroke="rgba(0,0,0,0.4)" strokeWidth="0.4" />
      <path d="M16 36 L13 42 L11 41 L14 36" fill="#fff" stroke="rgba(0,0,0,0.4)" strokeWidth="0.4" />
      {/* Engine intake */}
      <ellipse cx="22" cy="37" rx="2" ry="1.2" fill="rgba(80,80,80,0.5)" />
    </svg>
  ),
  // B-2 Spirit flying wing — iconic boomerang shape
  'bomber': (_, size = 28) => (
    <svg viewBox="0 0 64 64" width={size} height={size}>
      {/* Engine glow */}
      <ellipse cx="28" cy="30" rx="1.5" ry="1" fill="rgba(255,180,60,0.3)" />
      <ellipse cx="28" cy="34" rx="1.5" ry="1" fill="rgba(255,180,60,0.3)" />
      {/* Main flying wing body */}
      <path d="M48 32 L56 22 L52 18 L34 24 L20 22 L14 26 L10 28 L10 30 L22 30 L22 34 L10 34 L10 36 L14 38 L20 42 L34 40 L52 46 L56 42 Z"
        fill="#fff" stroke="rgba(0,0,0,0.6)" strokeWidth="0.8" />
      {/* Cockpit windows */}
      <path d="M42 30 L46 30 L48 32 L46 34 L42 34 Z" fill="rgba(100,180,255,0.3)" stroke="rgba(0,0,0,0.3)" strokeWidth="0.4" />
      {/* Wing panel lines */}
      <line x1="34" y1="26" x2="20" y2="24" stroke="rgba(0,0,0,0.15)" strokeWidth="0.4" />
      <line x1="34" y1="38" x2="20" y2="40" stroke="rgba(0,0,0,0.15)" strokeWidth="0.4" />
      {/* Engine nacelle details */}
      <rect x="26" y="29" width="4" height="2" rx="0.5" fill="rgba(180,180,180,0.4)" />
      <rect x="26" y="33" width="4" height="2" rx="0.5" fill="rgba(180,180,180,0.4)" />
    </svg>
  ),
  // F-35 Lightning II — stealthy angular shape with twin tails
  'stealth-strike': (_, size = 24) => (
    <svg viewBox="0 0 64 64" width={size} height={size}>
      {/* Afterburner */}
      <ellipse cx="10" cy="32" rx="4" ry="2.5" fill="rgba(255,160,40,0.45)" />
      <ellipse cx="8" cy="32" rx="2.5" ry="1.5" fill="rgba(255,220,100,0.35)" />
      {/* Fuselage */}
      <path d="M54 32 L48 27 L20 27 L14 30 L12 32 L14 34 L20 37 L48 37 Z"
        fill="#fff" stroke="rgba(0,0,0,0.6)" strokeWidth="0.8" />
      {/* Nose */}
      <path d="M54 32 L48 27 L48 37 Z" fill="#e0e0e0" stroke="rgba(0,0,0,0.4)" strokeWidth="0.4" />
      {/* Canopy */}
      <path d="M46 29 L42 29 L40 31 L42 33 L46 33 Z" fill="rgba(100,200,255,0.25)" stroke="rgba(100,200,255,0.4)" strokeWidth="0.5" />
      {/* Main wings — swept back */}
      <path d="M36 27 L32 16 L28 16 L28 18 L34 27" fill="#fff" stroke="rgba(0,0,0,0.5)" strokeWidth="0.5" />
      <path d="M36 37 L32 48 L28 48 L28 46 L34 37" fill="#fff" stroke="rgba(0,0,0,0.5)" strokeWidth="0.5" />
      {/* Horizontal stabilizers */}
      <path d="M18 27 L16 21 L14 22 L16 27" fill="#fff" stroke="rgba(0,0,0,0.4)" strokeWidth="0.4" />
      <path d="M18 37 L16 43 L14 42 L16 37" fill="#fff" stroke="rgba(0,0,0,0.4)" strokeWidth="0.4" />
      {/* Twin vertical tails */}
      <path d="M17 28 L15 24 L14 25 L16 28" fill="#ddd" stroke="rgba(0,0,0,0.3)" strokeWidth="0.4" />
      <path d="M17 36 L15 40 L14 39 L16 36" fill="#ddd" stroke="rgba(0,0,0,0.3)" strokeWidth="0.4" />
    </svg>
  ),
  // F/A-18 Super Hornet — carrier-based, wider wings, twin engines
  'naval-air': (_, size = 22) => (
    <svg viewBox="0 0 64 64" width={size} height={size}>
      {/* Twin afterburners */}
      <ellipse cx="10" cy="30" rx="3" ry="1.8" fill="rgba(255,160,40,0.4)" />
      <ellipse cx="10" cy="34" rx="3" ry="1.8" fill="rgba(255,160,40,0.4)" />
      {/* Fuselage */}
      <path d="M52 32 L46 27 L18 27 L14 30 L12 32 L14 34 L18 37 L46 37 Z"
        fill="#fff" stroke="rgba(0,0,0,0.6)" strokeWidth="0.8" />
      {/* Nose radome */}
      <path d="M52 32 L46 27 L46 37 Z" fill="#d8d8d8" stroke="rgba(0,0,0,0.4)" strokeWidth="0.4" />
      {/* Canopy */}
      <ellipse cx="42" cy="31" rx="3" ry="1.5" fill="rgba(100,200,255,0.25)" stroke="rgba(100,200,255,0.4)" strokeWidth="0.5" />
      {/* Wings — slightly less swept than F-35 */}
      <path d="M34 27 L28 16 L24 16 L26 18 L32 27" fill="#fff" stroke="rgba(0,0,0,0.5)" strokeWidth="0.5" />
      <path d="M34 37 L28 48 L24 48 L26 46 L32 37" fill="#fff" stroke="rgba(0,0,0,0.5)" strokeWidth="0.5" />
      {/* Twin tails — canted outward */}
      <path d="M17 28 L14 22 L12 23 L16 28" fill="#ddd" stroke="rgba(0,0,0,0.3)" strokeWidth="0.4" />
      <path d="M17 36 L14 42 L12 41 L16 36" fill="#ddd" stroke="rgba(0,0,0,0.3)" strokeWidth="0.4" />
      {/* Wing pylons (weapon hardpoints) */}
      <rect x="30" y="19" width="1.5" height="3" rx="0.3" fill="rgba(200,200,200,0.5)" />
      <rect x="30" y="42" width="1.5" height="3" rx="0.3" fill="rgba(200,200,200,0.5)" />
    </svg>
  ),
  // Shahab / Emad ballistic missile — tall rocket with pointed warhead and fiery exhaust
  'ballistic-retaliation': (_, size = 26) => (
    <svg viewBox="0 0 64 64" width={size} height={size}>
      {/* Main exhaust plume */}
      <path d="M8 32 L14 27 L12 32 L14 37 Z" fill="rgba(255,120,20,0.6)" />
      <path d="M4 32 L10 29 L8 32 L10 35 Z" fill="rgba(255,200,60,0.4)" />
      <ellipse cx="5" cy="32" rx="4" ry="3" fill="rgba(255,100,20,0.25)" />
      {/* Rocket body */}
      <path d="M56 32 L52 27 L20 27 L14 30 L14 34 L20 37 L52 37 Z"
        fill="#fff" stroke="rgba(0,0,0,0.6)" strokeWidth="0.8" />
      {/* Warhead cone */}
      <path d="M56 32 L52 27 L52 37 Z" fill="#e0e0e0" stroke="rgba(0,0,0,0.5)" strokeWidth="0.5" />
      {/* Body bands / stage separations */}
      <rect x="34" y="27" width="1.5" height="10" fill="rgba(0,0,0,0.12)" />
      <rect x="26" y="27" width="1.5" height="10" fill="rgba(0,0,0,0.12)" />
      {/* Stabilizer fins */}
      <path d="M18 27 L16 20 L14 21 L16 27" fill="#fff" stroke="rgba(0,0,0,0.5)" strokeWidth="0.5" />
      <path d="M18 37 L16 44 L14 43 L16 37" fill="#fff" stroke="rgba(0,0,0,0.5)" strokeWidth="0.5" />
      <path d="M18 32 L14 32 L16 28" fill="#fff" stroke="rgba(0,0,0,0.4)" strokeWidth="0.4" />
      {/* Nozzle */}
      <rect x="14" y="29" width="3" height="6" rx="1" fill="rgba(120,120,120,0.4)" />
    </svg>
  ),
};

/* ─── Path interpolation helper — returns [{lon, lat, heading}] ─── */
function interpolateAlongPath(coordinates, numPoints) {
  if (coordinates.length < 2) return [];
  let totalLen = 0;
  const segLens = [];
  for (let i = 1; i < coordinates.length; i++) {
    const dx = coordinates[i][0] - coordinates[i - 1][0];
    const dy = coordinates[i][1] - coordinates[i - 1][1];
    segLens.push(Math.sqrt(dx * dx + dy * dy));
    totalLen += segLens[segLens.length - 1];
  }
  if (totalLen === 0) return [];
  const points = [];
  for (let p = 0; p < numPoints; p++) {
    const t = (p + 0.5) / numPoints; // offset from endpoints
    let targetDist = t * totalLen;
    let accumulated = 0;
    for (let i = 0; i < segLens.length; i++) {
      if (accumulated + segLens[i] >= targetDist) {
        const segT = (targetDist - accumulated) / segLens[i];
        const lon = coordinates[i][0] + segT * (coordinates[i + 1][0] - coordinates[i][0]);
        const lat = coordinates[i][1] + segT * (coordinates[i + 1][1] - coordinates[i][1]);
        const heading = getHeading(coordinates[i], coordinates[i + 1]);
        points.push({ lon, lat, heading });
        break;
      }
      accumulated += segLens[i];
    }
  }
  return points;
}

/* ─── Heading calculation for rotation ─── */
function getHeading(from, to) {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  return (Math.atan2(dx, dy) * 180) / Math.PI;
}

const ZOOM_SHOW_DETAIL = 4;
const ZOOM_SHOW_LABELS = 5;

/* ─── Marker sub-components ─── */

const GENERIC_NATO_SVG = {
  infantry: <g strokeLinecap="round" strokeLinejoin="round"><line x1="2" y1="2" x2="18" y2="12" strokeWidth="2"/><line x1="18" y1="2" x2="2" y2="12" strokeWidth="2"/></g>,
  mechanized: <g strokeLinecap="round" strokeLinejoin="round"><line x1="2" y1="2" x2="14" y2="12" strokeWidth="1.8"/><line x1="14" y1="2" x2="2" y2="12" strokeWidth="1.8"/><ellipse cx="16" cy="10" rx="3" ry="3" strokeWidth="1.5" fill="none"/></g>,
  armor: <g><ellipse cx="10" cy="7" rx="6" ry="5" strokeWidth="1.8" fill="none"/></g>,
  artillery: <g><circle cx="10" cy="7" r="3.5" fill="currentColor"/></g>,
  marines: <g strokeLinecap="round"><line x1="2" y1="2" x2="18" y2="12" strokeWidth="1.8"/><line x1="18" y1="2" x2="2" y2="12" strokeWidth="1.8"/><path d="M6 12.5 Q10 8.5 14 12.5" strokeWidth="1.5" fill="none"/></g>,
};
const GENERIC_SIZE_PIPS = { battalion: 'II', regiment: 'III', brigade: 'X', division: 'XX', corps: 'XXX' };
const GENERIC_SIZE_SCALE = { battalion: 0.85, regiment: 0.95, brigade: 1.05, division: 1.2, corps: 1.35 };

function NatoSymbol({ unit, sideAColor, sideBColor, onClick }) {
  const isA = unit.side === 'sideA';
  const bgColor = isA ? sideAColor : sideBColor;
  const borderColor = '#fff';
  const svgIcon = GENERIC_NATO_SVG[unit.unitType] || GENERIC_NATO_SVG.infantry;
  const pips = GENERIC_SIZE_PIPS[unit.unitSize] || 'II';
  const scale = GENERIC_SIZE_SCALE[unit.unitSize] || 1;
  return (
    <div className={`conflict-nato-symbol conflict-nato-symbol--${unit.unitSize || 'battalion'}`}
      onClick={(e) => { e.stopPropagation(); onClick?.(unit); }}
      title={`${unit.name} (${unit.sector})`}
      style={{ '--nato-bg': bgColor, '--nato-border': borderColor, '--nato-scale': scale }}>
      <div className="conflict-nato-pips">{pips}</div>
      <div className="conflict-nato-box">
        <svg className="conflict-nato-svg" viewBox="0 0 20 14" fill="none" stroke={borderColor} strokeOpacity="0.9">
          {svgIcon}
        </svg>
      </div>
    </div>
  );
}

function CapitalMarker({ city, color }) {
  return (
    <div className="conflict-capital" title={`${city.name} — Capital`}>
      <svg viewBox="0 0 24 24" width="26" height="26">
        <polygon points="12,2 15,9 22,9 16.5,14 18.5,21 12,17 5.5,21 7.5,14 2,9 9,9"
          fill={color} stroke="#FFD700" strokeWidth="1.5" />
      </svg>
      <span className="conflict-capital-label">{city.name}</span>
    </div>
  );
}

function CityMarker({ city, sideAColor, sideBColor }) {
  const color = city.country === 'sideA' ? sideAColor : city.country === 'sideB' ? sideBColor : '#ffa500';
  return (
    <div className="conflict-city" title={city.note || city.name} style={{ '--city-color': color }}>
      <span className="conflict-city-dot" style={{ background: color }} />
      <span className="conflict-city-label">{city.name}</span>
    </div>
  );
}

const INFRA_SVG = {
  airbase: (color) => (
    <svg viewBox="0 0 20 20" width="22" height="22" fill="none">
      <path d="M10 2L3 11h4v6h6v-6h4L10 2z" fill={color} stroke="rgba(0,0,0,0.5)" strokeWidth="0.8"/>
    </svg>
  ),
  port: (color) => (
    <svg viewBox="0 0 20 20" width="22" height="22" fill="none">
      <path d="M10 2v8M6 10c0 3 1.8 5 4 5s4-2 4-5" stroke={color} strokeWidth="2" strokeLinecap="round"/>
      <line x1="4" y1="17" x2="16" y2="17" stroke={color} strokeWidth="1.5"/>
    </svg>
  ),
  depot: (color) => (
    <svg viewBox="0 0 20 20" width="20" height="20" fill="none">
      <rect x="3" y="6" width="14" height="10" rx="1.5" fill={color} stroke="rgba(0,0,0,0.5)" strokeWidth="0.8"/>
      <path d="M3 6l7-4 7 4" stroke={color} strokeWidth="1.5" fill="none"/>
    </svg>
  ),
  bridge: (color) => (
    <svg viewBox="0 0 20 20" width="20" height="20" fill="none">
      <path d="M2 14c3-6 5-6 8-6s5 0 8 6" stroke={color} strokeWidth="1.8" fill="none"/>
      <line x1="6" y1="8" x2="6" y2="14" stroke={color} strokeWidth="1.5"/>
      <line x1="14" y1="8" x2="14" y2="14" stroke={color} strokeWidth="1.5"/>
    </svg>
  ),
  airdefense: (color) => (
    <svg viewBox="0 0 20 20" width="22" height="22" fill="none">
      <circle cx="10" cy="10" r="7" stroke={color} strokeWidth="1.5"/>
      <circle cx="10" cy="10" r="2" fill={color}/>
      <line x1="10" y1="3" x2="10" y2="7" stroke={color} strokeWidth="1.2"/>
      <line x1="10" y1="13" x2="10" y2="17" stroke={color} strokeWidth="1.2"/>
      <line x1="3" y1="10" x2="7" y2="10" stroke={color} strokeWidth="1.2"/>
      <line x1="13" y1="10" x2="17" y2="10" stroke={color} strokeWidth="1.2"/>
    </svg>
  ),
};

function InfraMarker({ item, sideAColor, sideBColor, showLabel, onClick, index }) {
  const isA = item.side === 'sideA';
  const color = isA ? sideAColor : sideBColor;
  const lightColor = isA ? `${sideAColor}88` : `${sideBColor}88`;
  const svgRenderer = INFRA_SVG[item.type];
  const statusClass = item.status ? `conflict-infra--${item.status}` : '';
  const staggerDuration = (item.status === 'struck' ? 1.5 : item.status === 'degraded' ? 2.5 : 4) + ((index || 0) * 0.17) % 0.8;
  const staggerDelay = ((index || 0) * 0.43) % 2.5;
  return (
    <div className={`conflict-infra conflict-infra--${item.type} ${statusClass} conflict-infra--clickable`}
      onClick={(e) => { e.stopPropagation(); onClick?.(item); }}
      title={`${item.name} \u2014 Click for details`}
      style={{ '--anim-duration': `${staggerDuration}s`, '--anim-delay': `${staggerDelay}s` }}>
      <span className="conflict-infra-icon conflict-infra-icon--svg">
        {svgRenderer ? svgRenderer(lightColor) : <svg viewBox="0 0 20 20" width="14" height="14"><circle cx="10" cy="10" r="5" fill={lightColor}/></svg>}
      </span>
      {showLabel && <span className="conflict-infra-label">{item.name.split(' ')[0]}</span>}
    </div>
  );
}

const INFRA_TYPE_LABELS = { airbase: 'Airbase', port: 'Port / Naval Base', depot: 'Depot / Facility', bridge: 'Bridge', airdefense: 'Air Defense' };
const INFRA_STATUS_LABELS = { struck: 'STRUCK', destroyed: 'DESTROYED', degraded: 'DEGRADED', active: 'ACTIVE', unknown: 'STATUS UNKNOWN', 'reported-strike': 'REPORTED STRIKE' };
const INFRA_STATUS_COLORS = { struck: '#ff4444', destroyed: '#cc0000', degraded: '#ff8c00', active: '#44bb44', unknown: '#888', 'reported-strike': '#ff6600' };

function InfraPopup({ item, onClose, sideAColor, sideBColor, sideAName, sideBName }) {
  if (!item) return null;
  const isA = item.side === 'sideA';
  const color = isA ? sideAColor : sideBColor;
  const sideName = isA ? sideAName : sideBName;
  const statusColor = INFRA_STATUS_COLORS[item.status] || '#888';
  const statusLabel = INFRA_STATUS_LABELS[item.status] || '';
  const newsQuery = encodeURIComponent(`${item.name} ${sideName} military`);
  return (
    <div className="conflict-infra-popup" onClick={(e) => e.stopPropagation()} onWheel={(e) => e.stopPropagation()}>
      <div className="conflict-infra-popup-header">
        <div className="conflict-infra-popup-title">
          <span className="conflict-infra-popup-type-icon">{INFRA_SVG[item.type]?.(color)}</span>
          {item.name}
        </div>
        <button className="conflict-infra-popup-close" onClick={onClose}>{'\u2715'}</button>
      </div>
      <div className="conflict-infra-popup-badges">
        <span className="conflict-infra-popup-side-badge" style={{ background: `${color}22`, color, borderColor: `${color}44` }}>
          {sideName}
        </span>
        {statusLabel && (
          <span className="conflict-infra-popup-status-badge" style={{ background: `${statusColor}22`, color: statusColor, borderColor: `${statusColor}44` }}>
            {statusLabel}
          </span>
        )}
      </div>
      <div className="conflict-infra-popup-body">
        <div className="conflict-infra-popup-row"><span>Type</span><span>{INFRA_TYPE_LABELS[item.type] || item.type}</span></div>
        <div className="conflict-infra-popup-row"><span>Position</span><span className="conflict-infra-popup-coords">{item.lat.toFixed(3)}&deg;N, {item.lon.toFixed(3)}&deg;E</span></div>
      </div>
      {item.note && <div className="conflict-infra-popup-note">{item.note}</div>}
      <div className="conflict-infra-popup-footer">
        <a className="conflict-infra-popup-news-link" href={`https://news.google.com/search?q=${newsQuery}`} target="_blank" rel="noopener noreferrer">Search latest news &rarr;</a>
      </div>
    </div>
  );
}

function BattleIcon({ color }) {
  return (
    <svg viewBox="0 0 28 28" width="26" height="26" fill="none">
      <line x1="4" y1="4" x2="24" y2="24" stroke={color} strokeWidth="2.5" strokeLinecap="round"/>
      <line x1="24" y1="4" x2="4" y2="24" stroke={color} strokeWidth="2.5" strokeLinecap="round"/>
      <line x1="2" y1="6" x2="6" y2="2" stroke={color} strokeWidth="2" strokeLinecap="round"/>
      <line x1="22" y1="2" x2="26" y2="6" stroke={color} strokeWidth="2" strokeLinecap="round"/>
      <circle cx="7" cy="7" r="2" fill={color} opacity="0.6"/>
      <circle cx="21" cy="7" r="2" fill={color} opacity="0.6"/>
    </svg>
  );
}

function BattleSiteMarker({ site, onClick, sideAName, sideBName, index }) {
  const isAResult = site.result?.toLowerCase().includes(sideAName?.toLowerCase()?.slice(0, 4)) || site.result?.toLowerCase().includes('captured');
  const isBResult = site.result?.toLowerCase().includes(sideBName?.toLowerCase()?.slice(0, 4)) || site.result?.toLowerCase().includes('resistance') || site.result?.toLowerCase().includes('victory');
  const resultClass = isAResult && !isBResult ? 'ru' : isBResult ? 'ua' : 'contested';
  const color = resultClass === 'ru' ? '#ff6b6b' : resultClass === 'ua' ? '#5baaff' : '#ffa500';
  const baseDelay = ((index || 0) * 0.7) % 3;
  const baseDuration = 2.8 + ((index || 0) * 0.3) % 1.2;
  return (
    <div className={`conflict-battle conflict-battle--${resultClass}`}
      onClick={(e) => { e.stopPropagation(); onClick?.(site); }}
      title={`${site.name} \u2014 Click for details`}
      style={{ position: 'relative', '--anim-duration': `${baseDuration}s`, '--anim-delay': `${baseDelay}s` }}>
      <div className="conflict-battle-ripple-container">
        <div className="conflict-battle-ripple" style={{ '--ripple-color': `${color}88`, '--ripple-duration': `${baseDuration}s`, '--ripple-delay': `${baseDelay}s` }} />
        <div className="conflict-battle-ripple" style={{ '--ripple-color': `${color}55`, '--ripple-duration': `${baseDuration + 0.4}s`, '--ripple-delay': `${baseDelay + baseDuration / 3}s` }} />
        <div className="conflict-battle-ripple" style={{ '--ripple-color': `${color}33`, '--ripple-duration': `${baseDuration + 0.8}s`, '--ripple-delay': `${baseDelay + (baseDuration * 2) / 3}s` }} />
      </div>
      <span className="conflict-battle-icon conflict-battle-icon--svg"><BattleIcon color={color} /></span>
      <span className="conflict-battle-label">{site.name.replace(/^(Battle of |Siege of |Operation )/, '')}</span>
    </div>
  );
}

function ThreatRadiusCircle({ item, zoom, index }) {
  if (item.type !== 'airdefense' || !item.rangeKm) return null;
  const pixelsPerKm = (40 / 111) * Math.pow(2, zoom - 5);
  const radiusPx = Math.min(Math.max(item.rangeKm * pixelsPerKm, 20), 400);
  const statusClass = item.status === 'destroyed' ? 'conflict-threat-radius--destroyed' :
    item.status === 'active' ? 'conflict-threat-radius--active' :
    item.status === 'degraded' ? 'conflict-threat-radius--degraded' : 'conflict-threat-radius--struck';
  return (
    <div className={`conflict-threat-radius ${statusClass}`}
      style={{ width: radiusPx * 2, height: radiusPx * 2, '--threat-delay': `${(index || 0) * 0.6}s` }} />
  );
}

function LiveOpsBanner({ summary }) {
  const opName = summary.operationName;
  if (!opName) return null;
  const [elapsed, setElapsed] = useState('');
  const [mif, setMif] = useState(0);
  useEffect(() => {
    const update = () => {
      const start = summary.startDate;
      if (!start) return;
      const diff = Math.max(0, Date.now() - start.getTime());
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setElapsed(h < 24 ? `H+${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `D+${Math.floor(h / 24)} ${String(h % 24).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
      // Simulate missiles in flight — varies with a pseudo-random wobble
      const base = 30 + Math.floor(h * 12);
      const wobble = Math.floor(Math.sin(diff / 7000) * 8 + Math.cos(diff / 3000) * 5);
      setMif(Math.min(200, Math.max(12, base + wobble)));
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [summary.startDate]);
  return (
    <div className="conflict-live-ops-banner">
      <span className="conflict-live-ops-classified">TOP SECRET // SCI</span>
      <span className="conflict-live-ops-dot" />
      <span className="conflict-live-ops-text">LIVE &mdash; {opName.toUpperCase()}</span>
      <span className="conflict-live-ops-phase">PHASE: DEEP STRIKE</span>
      <span className="conflict-live-ops-mif">MIF: {mif}</span>
      <span className="conflict-live-ops-elapsed">{elapsed}</span>
    </div>
  );
}

/* ─── Scrolling news ticker ─── */
function NewsTicker({ liveNews, timeline }) {
  // Combine live news headlines with timeline events, most recent first
  const items = useMemo(() => {
    const newsItems = (liveNews || []).slice(0, 8).map(n => ({
      text: n.title || n.headline || n.name,
      source: n.source || n.domain || 'GDELT',
      time: n.publishedAt || n.seendate || n.date,
      type: 'news',
    }));
    const timelineItems = (timeline || []).slice(-6).reverse().map(t => ({
      text: t.event,
      source: 'TIMELINE',
      time: t.date,
      type: t.severity >= 5 ? 'flash' : 'timeline',
      breaking: t.severity >= 5,
    }));
    return [...newsItems, ...timelineItems].slice(0, 12);
  }, [liveNews, timeline]);
  if (!items.length) return null;
  const hasBreaking = items.some(i => i.breaking);
  return (
    <div className={`conflict-news-ticker ${hasBreaking ? 'conflict-news-ticker--alert' : ''}`}>
      <div className="conflict-news-ticker-track">
        {items.concat(items).map((item, i) => (
          <span key={i} className={`conflict-news-ticker-item ${item.type === 'flash' ? 'conflict-news-ticker-item--flash' : ''}`}>
            {item.breaking && <span className="conflict-news-ticker-breaking">BREAKING</span>}
            <span className="conflict-news-ticker-source">{item.source}</span>
            {item.text}
            <span className="conflict-news-ticker-sep">&bull;</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/* ─── SITREP HUD (consolidated — includes threatcon, force status, phase tracker) ─── */
function SitrepHUD({ summary, infra, battles, liveNews, liveDataUpdated, equipment }) {
  if (!summary?.operationName) return null;
  const totalInfra = infra.length;
  const struck = infra.filter(i => i.status === 'struck' || i.status === 'destroyed').length;
  const adTotal = infra.filter(i => i.type === 'airdefense').length;
  const adDown = infra.filter(i => i.type === 'airdefense' && (i.status === 'destroyed' || i.status === 'struck')).length;
  const nukeHit = infra.filter(i => i.type === 'depot' && (i.status === 'struck' || i.status === 'destroyed')).length;
  const nukeTotal = infra.filter(i => i.type === 'depot').length;
  const hours = summary.hoursSince?.() || 0;
  const updatedAt = liveDataUpdated ? new Date(liveDataUpdated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : null;
  // Force readiness data
  const coalitionAircraft = (equipment?.sideA?.deployed || [])
    .filter(e => /F-35|F-15|F-16|F\/A-18|B-2|B-1|B-52/.test(e.type))
    .reduce((sum, e) => sum + (typeof e.count === 'number' ? e.count : parseInt(e.count) || 0), 0);
  const missilesTotal = (equipment?.sideA?.deployed || [])
    .filter(e => /Tomahawk|JASSM|MOP/.test(e.type))
    .reduce((sum, e) => sum + (typeof e.count === 'number' ? e.count : parseInt(e.count) || 0), 0);
  // Phase tracker
  const phases = [
    { id: 'sead', label: 'SEAD', startH: 0, endH: 1.5 },
    { id: 'deep-strike', label: 'DEEP', startH: 0.75, endH: null },
    { id: 'naval', label: 'NAV', startH: 2, endH: null },
    { id: 'bda', label: 'BDA', startH: 3, endH: null },
  ];
  const [phaseElapsed, setPhaseElapsed] = useState(0);
  useEffect(() => {
    if (!summary.startDate) return;
    const tick = () => setPhaseElapsed((Date.now() - summary.startDate.getTime()) / 3600000);
    tick();
    const id = setInterval(tick, 10000);
    return () => clearInterval(id);
  }, [summary.startDate]);
  return (
    <div className="conflict-sitrep-hud">
      <div className="conflict-sitrep-header">
        <div className="conflict-sitrep-title">SITREP</div>
        <div className="conflict-sitrep-threatcon">
          <span className="conflict-sitrep-threatcon-label">THREATCON</span>
          <span className="conflict-sitrep-threatcon-level">DELTA</span>
          <span className="conflict-sitrep-threatcon-bar">
            <i /><i /><i /><i /><i />
          </span>
        </div>
      </div>
      <div className="conflict-sitrep-row"><span className="conflict-sitrep-label">TARGETS HIT</span><span className="conflict-sitrep-value">{struck}/{totalInfra}</span></div>
      <div className="conflict-sitrep-row"><span className="conflict-sitrep-label">IADS DEGRADED</span><span className="conflict-sitrep-value conflict-sitrep-value--warn">{adDown}/{adTotal}</span></div>
      <div className="conflict-sitrep-row"><span className="conflict-sitrep-label">NUCLEAR SITES</span><span className="conflict-sitrep-value conflict-sitrep-value--crit">{nukeHit}/{nukeTotal}</span></div>
      <div className="conflict-sitrep-row"><span className="conflict-sitrep-label">ENGAGEMENTS</span><span className="conflict-sitrep-value">{battles.length}</span></div>
      <div className="conflict-sitrep-divider" />
      <div className="conflict-sitrep-row"><span className="conflict-sitrep-label">A/C DEPLOYED</span><span className="conflict-sitrep-value">{coalitionAircraft}+</span></div>
      <div className="conflict-sitrep-row"><span className="conflict-sitrep-label">MISSILES</span><span className="conflict-sitrep-value">{missilesTotal.toLocaleString()}+</span></div>
      <div className="conflict-sitrep-row"><span className="conflict-sitrep-label">SORTIES</span><span className="conflict-sitrep-value">{Math.floor(hours * 50)}+</span></div>
      <div className="conflict-sitrep-row"><span className="conflict-sitrep-label">OIL (BRT)</span><span className="conflict-sitrep-value conflict-sitrep-value--warn">$120+/bbl</span></div>
      <div className="conflict-sitrep-divider" />
      <div className="conflict-sitrep-phases">
        {phases.map((p, i) => {
          const active = phaseElapsed >= p.startH && (p.endH === null || phaseElapsed < p.endH);
          const complete = p.endH !== null && phaseElapsed >= p.endH;
          return (
            <span key={p.id} className={`conflict-sitrep-phase ${active ? 'conflict-sitrep-phase--active' : ''} ${complete ? 'conflict-sitrep-phase--complete' : ''}`}>
              {p.label}{i < phases.length - 1 ? ' \u203a ' : ''}
            </span>
          );
        })}
      </div>
      {updatedAt && (
        <div className="conflict-sitrep-row conflict-sitrep-row--muted"><span className="conflict-sitrep-label">UPDATED</span><span className="conflict-sitrep-value conflict-sitrep-value--muted">{updatedAt}</span></div>
      )}
    </div>
  );
}

/* ─── Carrier Group Marker ─── */
function CarrierGroupMarker({ group }) {
  const isSub = group.type === 'submarine';
  const isAmphibious = group.type === 'amphibious';
  return (
    <div className="conflict-carrier-marker" title={group.fullName}>
      <svg viewBox="0 0 48 20" width={isSub ? 30 : 36} height={isSub ? 13 : 15} className="conflict-carrier-svg">
        {isSub ? (
          <>
            <path d="M4 10 Q10 4 24 4 Q38 4 44 10 Q38 15 24 16 Q10 15 4 10Z" fill="none" stroke="rgba(100,200,255,0.7)" strokeWidth="1.2" />
            <line x1="22" y1="2" x2="22" y2="5" stroke="rgba(100,200,255,0.5)" strokeWidth="0.8" />
            <rect x="20" y="1" width="4" height="2" rx="1" fill="rgba(100,200,255,0.4)" />
          </>
        ) : isAmphibious ? (
          <>
            <path d="M2 14 L4 14 L5 8 L43 8 L44 14 L46 15 L2 15Z" fill="none" stroke="rgba(100,200,255,0.7)" strokeWidth="1.2" />
            <rect x="8" y="4" width="12" height="4" rx="1" fill="none" stroke="rgba(100,200,255,0.5)" strokeWidth="0.8" />
            <line x1="14" y1="1" x2="14" y2="4" stroke="rgba(100,200,255,0.4)" strokeWidth="0.8" />
          </>
        ) : (
          <>
            <path d="M2 13 L4 13 L5 9 L43 9 L44 13 L46 14 L2 14Z" fill="none" stroke="rgba(100,200,255,0.7)" strokeWidth="1.2" />
            <line x1="5" y1="9" x2="43" y2="9" stroke="rgba(100,200,255,0.3)" strokeWidth="0.5" />
            <rect x="30" y="4" width="6" height="5" rx="1" fill="none" stroke="rgba(100,200,255,0.5)" strokeWidth="0.8" />
            <line x1="33" y1="1" x2="33" y2="4" stroke="rgba(100,200,255,0.4)" strokeWidth="0.8" />
            <line x1="10" y1="7" x2="18" y2="7" stroke="rgba(100,200,255,0.3)" strokeWidth="0.4" />
          </>
        )}
      </svg>
      <span className="conflict-carrier-label">{group.name}</span>
    </div>
  );
}

/* ─── Target Reticle ─── */
function TargetReticle() {
  return (
    <div className="conflict-target-reticle">
      <svg viewBox="0 0 32 32" width={20} height={20}>
        <circle cx="16" cy="16" r="10" fill="none" stroke="rgba(255,80,50,0.35)" strokeWidth="0.8" />
        <circle cx="16" cy="16" r="5" fill="none" stroke="rgba(255,80,50,0.25)" strokeWidth="0.6" />
        <line x1="16" y1="2" x2="16" y2="10" stroke="rgba(255,80,50,0.3)" strokeWidth="0.6" />
        <line x1="16" y1="22" x2="16" y2="30" stroke="rgba(255,80,50,0.3)" strokeWidth="0.6" />
        <line x1="2" y1="16" x2="10" y2="16" stroke="rgba(255,80,50,0.3)" strokeWidth="0.6" />
        <line x1="22" y1="16" x2="30" y2="16" stroke="rgba(255,80,50,0.3)" strokeWidth="0.6" />
      </svg>
    </div>
  );
}

/* ─── Casualty Tracker ─── */
function CasualtyTracker({ casualties }) {
  if (!casualties) return null;
  return (
    <div className="conflict-casualty-tracker">
      <div className="conflict-casualty-tracker-title">CASUALTIES <span className="conflict-casualty-tracker-fog">FOG OF WAR</span></div>
      <div className="conflict-casualty-tracker-row"><span>COALITION</span><span>{casualties.sideA?.killed?.low || 0}&ndash;{casualties.sideA?.killed?.high || '?'} KIA</span></div>
      <div className="conflict-casualty-tracker-row"><span>IRAN MIL</span><span>{casualties.sideB?.killed?.low || 0}&ndash;{casualties.sideB?.killed?.high || '?'} KIA</span></div>
      <div className="conflict-casualty-tracker-row"><span>CIVILIAN</span><span className="conflict-sitrep-value--warn">{casualties.civilian?.killed?.low || 0}&ndash;{casualties.civilian?.killed?.high || '?'}</span></div>
    </div>
  );
}

const UNIT_TYPE_LABELS = { infantry: 'Infantry', mechanized: 'Mechanized Infantry', armor: 'Armor / Tanks', artillery: 'Artillery', marines: 'Marines' };
const UNIT_SIZE_LABELS = { battalion: 'Battalion (~300–1,000)', regiment: 'Regiment (~1,000–3,000)', brigade: 'Brigade (~3,000–5,000)', division: 'Division (~10,000–20,000)', corps: 'Corps (~20,000–40,000)' };

function TroopPopup({ unit, onClose, sideAColor, sideBColor, sideAName, sideBName, sideAFlag, sideBFlag }) {
  if (!unit) return null;
  const isA = unit.side === 'sideA';
  const color = isA ? sideAColor : sideBColor;
  const sideName = isA ? sideAName : sideBName;
  const flag = isA ? sideAFlag : sideBFlag;
  const newsQuery = encodeURIComponent(`${unit.name} ${sideName} military`);
  return (
    <div className="conflict-troop-popup" onClick={(e) => e.stopPropagation()} onWheel={(e) => e.stopPropagation()}>
      <div className="conflict-troop-popup-header">
        <div className="conflict-troop-popup-title">{flag && <span style={{ marginRight: 6 }}><ConflictFlag flag={flag} color={color} size={18} /></span>}{unit.name}</div>
        <button className="conflict-troop-popup-close" onClick={onClose}>{'\u2715'}</button>
      </div>
      <div className="conflict-troop-popup-side-badge" style={{ background: `${color}22`, color, borderColor: `${color}44` }}>
        {sideName}
      </div>
      <div className="conflict-troop-popup-body">
        <div className="conflict-troop-popup-row"><span>Unit Type</span><span>{UNIT_TYPE_LABELS[unit.unitType] || unit.unitType}</span></div>
        <div className="conflict-troop-popup-row"><span>Unit Size</span><span>{UNIT_SIZE_LABELS[unit.unitSize] || unit.unitSize}</span></div>
        <div className="conflict-troop-popup-row"><span>Sector</span><span>{unit.sector}</span></div>
        <div className="conflict-troop-popup-row"><span>Position</span><span className="conflict-troop-popup-coords">{unit.lat.toFixed(2)}°N, {unit.lon.toFixed(2)}°E</span></div>
      </div>
      <div className="conflict-troop-popup-footer">
        <a className="conflict-troop-popup-news-link" href={`https://news.google.com/search?q=${newsQuery}`} target="_blank" rel="noopener noreferrer">Search latest news →</a>
      </div>
    </div>
  );
}

function BattlePopup({ site, onClose, sideAColor, sideBColor, sideAName, sideBName }) {
  if (!site) return null;
  return (
    <div className="conflict-battle-popup" onClick={(e) => e.stopPropagation()} onWheel={(e) => e.stopPropagation()}>
      <div className="conflict-battle-popup-header">
        <div className="conflict-battle-popup-title">{site.name}</div>
        <button className="conflict-battle-popup-close" onClick={onClose}>{'\u2715'}</button>
      </div>
      <div className="conflict-battle-popup-result">{site.result}</div>
      <div className="conflict-battle-popup-date">{site.date}</div>

      <div className="conflict-battle-popup-sides">
        <div className="conflict-battle-popup-side">
          <div className="conflict-battle-popup-side-label">
            <span className="conflict-side-dot" style={{ background: sideAColor }} /> {sideAName}
          </div>
          <div className="conflict-battle-popup-row"><span>Commander</span><span>{site.sideACommander}</span></div>
          <div className="conflict-battle-popup-row"><span>Troops</span><span>{site.sideATroops}</span></div>
          <div className="conflict-battle-popup-row"><span>Equipment</span><span>{site.sideAEquipment}</span></div>
          <div className="conflict-battle-popup-row"><span>Casualties</span><span>{site.sideACasualties}</span></div>
        </div>
        <div className="conflict-battle-popup-side">
          <div className="conflict-battle-popup-side-label">
            <span className="conflict-side-dot" style={{ background: sideBColor }} /> {sideBName}
          </div>
          <div className="conflict-battle-popup-row"><span>Commander</span><span>{site.sideBCommander}</span></div>
          <div className="conflict-battle-popup-row"><span>Troops</span><span>{site.sideBTroops}</span></div>
          <div className="conflict-battle-popup-row"><span>Equipment</span><span>{site.sideBEquipment}</span></div>
          <div className="conflict-battle-popup-row"><span>Casualties</span><span>{site.sideBCasualties}</span></div>
        </div>
      </div>

      {site.significance && (
        <div className="conflict-battle-popup-significance">
          <div className="conflict-battle-popup-sig-title">Significance</div>
          <div className="conflict-battle-popup-sig-text">{site.significance}</div>
        </div>
      )}
      {site.note && <div className="conflict-battle-popup-note">{site.note}</div>}
    </div>
  );
}

/* ─── Map Legend (generic) ─── */

export const GenericMapLegend = memo(function GenericMapLegend({ open, onToggle, summary, hasFrontlines, hasBattles, hasInfra, hasTroops, hasForts }) {
  const sideAColor = summary.sideA.color;
  const sideBColor = summary.sideB.color;
  return (
    <div className={`conflict-map-legend ${open ? 'conflict-map-legend--open' : ''}`}>
      <button className="conflict-map-legend-toggle" onClick={onToggle}>
        {open ? '\u2715' : '?'} {!open && <span>Legend</span>}
      </button>
      {open && (
        <div className="conflict-map-legend-body">
          <div className="conflict-map-legend-title">{summary.name} — Map Symbols</div>

          {/* Sides */}
          <div className="conflict-map-legend-section">
            <div className="conflict-map-legend-heading">Belligerents</div>
            <div className="conflict-map-legend-row">
              <span className="conflict-map-legend-dot" style={{ background: sideAColor }} />
              <span>{summary.sideA.name}</span>
            </div>
            <div className="conflict-map-legend-row">
              <span className="conflict-map-legend-dot" style={{ background: sideBColor }} />
              <span>{summary.sideB.name}</span>
            </div>
          </div>

          {/* Frontlines */}
          {hasFrontlines && (
            <div className="conflict-map-legend-section">
              <div className="conflict-map-legend-heading">Frontlines</div>
              <div className="conflict-map-legend-row">
                <span className="conflict-map-legend-line" style={{ background: sideAColor }} />
                <span>{summary.sideA.shortName} side</span>
              </div>
              <div className="conflict-map-legend-row">
                <span className="conflict-map-legend-line" style={{ background: sideBColor }} />
                <span>{summary.sideB.shortName} side</span>
              </div>
              <div className="conflict-map-legend-row">
                <span className="conflict-map-legend-line" style={{ background: 'rgba(255,255,255,0.7)' }} />
                <span>Line of contact</span>
              </div>
            </div>
          )}

          {hasForts && (
            <div className="conflict-map-legend-section">
              <div className="conflict-map-legend-row">
                <span className="conflict-map-legend-line conflict-map-legend-line--dashed" style={{ background: '#ff8c00' }} />
                <span>Fortification line</span>
              </div>
            </div>
          )}

          {/* Cities */}
          <div className="conflict-map-legend-section">
            <div className="conflict-map-legend-heading">Cities & Territory</div>
            <div className="conflict-map-legend-row">
              <svg width="14" height="14" viewBox="0 0 24 24"><polygon points="12,2 15,9 22,9 16.5,14 18.5,21 12,17 5.5,21 7.5,14 2,9 9,9" fill={sideAColor} stroke="#FFD700" strokeWidth="2" /></svg>
              <span>Capital city</span>
            </div>
            <div className="conflict-map-legend-row">
              <span className="conflict-map-legend-dot" style={{ background: sideAColor }} />
              <span>{summary.sideA.shortName}-controlled city</span>
            </div>
            <div className="conflict-map-legend-row">
              <span className="conflict-map-legend-dot" style={{ background: sideBColor }} />
              <span>{summary.sideB.shortName}-controlled city</span>
            </div>
            <div className="conflict-map-legend-row">
              <span className="conflict-map-legend-dot" style={{ background: '#ffa500' }} />
              <span>Contested city</span>
            </div>
          </div>

          {/* Military infrastructure */}
          {hasInfra && (
            <div className="conflict-map-legend-section">
              <div className="conflict-map-legend-heading">Military Infrastructure</div>
              <div className="conflict-map-legend-row">
                <span className="conflict-map-legend-icon">{INFRA_SVG.airbase('#9ec8ff')}</span>
                <span>Airbase</span>
              </div>
              <div className="conflict-map-legend-row">
                <span className="conflict-map-legend-icon">{INFRA_SVG.port('#9ec8ff')}</span>
                <span>Port / Naval base</span>
              </div>
              <div className="conflict-map-legend-row">
                <span className="conflict-map-legend-icon">{INFRA_SVG.airdefense('#9ec8ff')}</span>
                <span>Air defense</span>
              </div>
              <div className="conflict-map-legend-row">
                <span className="conflict-map-legend-icon">{INFRA_SVG.depot('#9ec8ff')}</span>
                <span>Supply depot</span>
              </div>
              <div className="conflict-map-legend-row">
                <span className="conflict-map-legend-icon">{INFRA_SVG.bridge('#ff9d91')}</span>
                <span>Bridge</span>
              </div>
            </div>
          )}

          {/* Battle sites */}
          {hasBattles && (
            <div className="conflict-map-legend-section">
              <div className="conflict-map-legend-heading">Combat</div>
              <div className="conflict-map-legend-row">
                <span className="conflict-map-legend-icon"><BattleIcon color="#ffa500" /></span>
                <span>Battle site (click for details)</span>
              </div>
              <div className="conflict-map-legend-row">
                <span className="conflict-map-legend-icon"><BattleIcon color={sideAColor} /></span>
                <span>{summary.sideA.shortName} victory</span>
              </div>
              <div className="conflict-map-legend-row">
                <span className="conflict-map-legend-icon"><BattleIcon color={sideBColor} /></span>
                <span>{summary.sideB.shortName} victory</span>
              </div>
            </div>
          )}

          {/* NATO unit symbols */}
          {hasTroops && (
            <div className="conflict-map-legend-section">
              <div className="conflict-map-legend-heading">NATO Unit Symbols</div>
              <div className="conflict-map-legend-row">
                <span className="conflict-map-legend-nato" style={{ background: sideAColor, borderColor: '#fff' }}>{'\u2573'}</span>
                <span>{summary.sideA.shortName} unit</span>
              </div>
              <div className="conflict-map-legend-row">
                <span className="conflict-map-legend-nato" style={{ background: sideBColor, borderColor: '#fff' }}>{'\u2573'}</span>
                <span>{summary.sideB.shortName} unit</span>
              </div>
              <div className="conflict-map-legend-section" style={{ marginTop: 4 }}>
                <div className="conflict-map-legend-heading">Unit Types</div>
                <div className="conflict-map-legend-row">
                  <span className="conflict-map-legend-nato" style={{ background: '#555', borderColor: '#888' }}>{'\u2573'}</span>
                  <span>Infantry</span>
                </div>
                <div className="conflict-map-legend-row">
                  <span className="conflict-map-legend-nato" style={{ background: '#555', borderColor: '#888' }}>{'\u2299'}</span>
                  <span>Armor / Tanks</span>
                </div>
                <div className="conflict-map-legend-row">
                  <span className="conflict-map-legend-nato" style={{ background: '#555', borderColor: '#888' }}>{'\u25CF'}</span>
                  <span>Artillery</span>
                </div>
                <div className="conflict-map-legend-row">
                  <span className="conflict-map-legend-nato" style={{ background: '#555', borderColor: '#888' }}>{'\u2693'}</span>
                  <span>Marines</span>
                </div>
              </div>
              <div className="conflict-map-legend-section" style={{ marginTop: 4 }}>
                <div className="conflict-map-legend-heading">Unit Sizes (pips above box)</div>
                <div className="conflict-map-legend-row">
                  <span className="conflict-map-legend-pips">II</span>
                  <span>Battalion (~300–1,000)</span>
                </div>
                <div className="conflict-map-legend-row">
                  <span className="conflict-map-legend-pips">III</span>
                  <span>Regiment (~1,000–3,000)</span>
                </div>
                <div className="conflict-map-legend-row">
                  <span className="conflict-map-legend-pips">{'\u2573'}</span>
                  <span>Brigade (~3,000–5,000)</span>
                </div>
                <div className="conflict-map-legend-row">
                  <span className="conflict-map-legend-pips">{'\u2573\u2573'}</span>
                  <span>Division (~10,000–20,000)</span>
                </div>
              </div>
            </div>
          )}

          {/* Status labels */}
          <div className="conflict-map-legend-section">
            <div className="conflict-map-legend-heading">Sector Status</div>
            <div className="conflict-map-legend-row">
              <span className="conflict-map-legend-dot" style={{ background: '#ff4444' }} />
              <span>Active Combat</span>
            </div>
            <div className="conflict-map-legend-row">
              <span className="conflict-map-legend-dot" style={{ background: '#ffa500' }} />
              <span>Contested</span>
            </div>
            <div className="conflict-map-legend-row">
              <span className="conflict-map-legend-dot" style={{ background: '#44bb44' }} />
              <span>Stable / Ceasefire</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

/* ─── Dynamic strike event marker ─── */

const STRIKE_TYPE_COLORS = {
  strike: '#ff4422',
  missile: '#ff6600',
  naval: '#2288ff',
  movement: '#ffcc00',
  defense: '#44bb44',
  general: '#cc88ff',
};

const STRIKE_TYPE_LABELS = {
  strike: 'AIRSTRIKE',
  missile: 'MISSILE',
  naval: 'NAVAL',
  movement: 'MOVEMENT',
  defense: 'AIR DEFENSE',
  general: 'ACTIVITY',
};

function timeAgoShort(ts) {
  const diff = Date.now() - new Date(ts).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

function DynamicStrikeMarker({ feature, onClick }) {
  const p = feature.properties;
  const color = STRIKE_TYPE_COLORS[p.eventType] || STRIKE_TYPE_COLORS.general;
  const isHigh = p.confidence === 'high';
  const age = Date.now() - new Date(p.timestamp).getTime();
  const opacity = age < 3600000 ? 1 : age < 43200000 ? 0.8 : 0.55; // <1h full, <12h 0.8, else faded
  const size = isHigh ? 32 : 24;

  return (
    <div
      className={`conflict-dynamic-strike conflict-dynamic-strike--${p.eventType} ${isHigh ? 'conflict-dynamic-strike--high' : ''}`}
      style={{ opacity, cursor: 'pointer' }}
      onClick={(e) => { e.stopPropagation(); onClick?.(feature); }}
      title={`${p.locationName} — ${STRIKE_TYPE_LABELS[p.eventType] || 'ACTIVITY'}`}
    >
      {/* Pulsing rings */}
      <div className="conflict-dynamic-strike-pulse" style={{ '--strike-color': color, '--strike-size': `${size}px` }} />
      <div className="conflict-dynamic-strike-pulse conflict-dynamic-strike-pulse--delayed" style={{ '--strike-color': color, '--strike-size': `${size}px` }} />
      {/* Center dot */}
      <div className="conflict-dynamic-strike-dot" style={{ background: color, width: isHigh ? 10 : 7, height: isHigh ? 10 : 7 }} />
      {/* Label */}
      <span className="conflict-dynamic-strike-label" style={{ color }}>
        {p.locationName}
      </span>
      {p.sourceCount > 1 && (
        <span className="conflict-dynamic-strike-badge">{p.sourceCount}</span>
      )}
    </div>
  );
}

function DynamicStrikePopup({ feature, onClose }) {
  if (!feature) return null;
  const p = feature.properties;
  const color = STRIKE_TYPE_COLORS[p.eventType] || STRIKE_TYPE_COLORS.general;
  const label = STRIKE_TYPE_LABELS[p.eventType] || 'ACTIVITY';

  return (
    <div className="conflict-dynamic-strike-popup" onClick={(e) => e.stopPropagation()} onWheel={(e) => e.stopPropagation()}>
      <div className="conflict-dynamic-strike-popup-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="conflict-dynamic-strike-popup-badge" style={{ background: color }}>{label}</span>
          <strong>{p.locationName}</strong>
        </div>
        <button className="conflict-infra-popup-close" onClick={onClose}>{'\u2715'}</button>
      </div>
      <div className="conflict-dynamic-strike-popup-body">
        <div className="conflict-dynamic-strike-popup-headline">
          {p.sourceUrl ? <a href={p.sourceUrl} target="_blank" rel="noopener noreferrer">{p.headline}</a> : p.headline}
        </div>
        <div className="conflict-dynamic-strike-popup-meta">
          <span>{p.source}</span>
          <span>{timeAgoShort(p.timestamp)}</span>
          <span style={{ color: p.confidence === 'high' ? '#44bb44' : '#ffcc00' }}>
            {p.confidence === 'high' ? 'HIGH' : 'MEDIUM'} confidence
          </span>
        </div>
        {p.additionalSources?.length > 0 && (
          <div className="conflict-dynamic-strike-popup-sources">
            <div style={{ fontSize: 10, color: '#aaa', marginTop: 6 }}>+{p.additionalSources.length} more source{p.additionalSources.length > 1 ? 's' : ''}:</div>
            {p.additionalSources.slice(0, 3).map((s, i) => (
              <div key={i} className="conflict-dynamic-strike-popup-source-item">
                {s.sourceUrl ? <a href={s.sourceUrl} target="_blank" rel="noopener noreferrer">{s.headline}</a> : s.headline}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Main overlay ─── */

function GenericConflictOverlay({ visible, conflictData, showTroops = true, zoom = 2, onTroopClick, isMarkerVisible, showLegend = false, onLegendToggle, liveNews = [], liveEvents = null, liveDataUpdated = null, dynamicStrikes = null }) {
  const [selectedBattle, setSelectedBattle] = useState(null);
  const [selectedTroop, setSelectedTroop] = useState(null);
  const [selectedInfra, setSelectedInfra] = useState(null);
  const [selectedStrike, setSelectedStrike] = useState(null);

  const showDetail = zoom >= ZOOM_SHOW_DETAIL;
  const showLabels = zoom >= ZOOM_SHOW_LABELS;

  const {
    CONFLICT_SUMMARY: summary,
    FRONTLINE_SEGMENTS: frontlines = [],
    OCCUPIED_TERRITORY: occupied,
    CAPITALS: capitals = [],
    MAJOR_CITIES: cities = [],
    MILITARY_INFRASTRUCTURE: infra = [],
    TROOP_POSITIONS: troops = [],
    BATTLE_SITES: battles = [],
    FORTIFICATION_LINES: fortLines = [],
    ATTACK_VECTORS: attackVectors = [],
    CONTESTED_ZONES: contestedZones = [],
    PROXY_THREATS: proxyThreats = [],
    CASUALTIES: casualties = null,
    EQUIPMENT: equipment = null,
    WAR_TIMELINE: warTimeline = [],
    CARRIER_GROUPS: carrierGroups = [],
  } = conflictData;
  const getColor = conflictData.getFrontlineColor || defaultGetColor;

  const sideAColor = summary.sideA.color;
  const sideBColor = summary.sideB.color;
  const conflictId = summary.id;

  const frontlineGeoJSON = useMemo(() => ({
    type: 'FeatureCollection',
    features: frontlines.map((seg) => ({
      type: 'Feature',
      properties: { id: seg.id, label: seg.label, status: seg.status, color: getColor?.(seg.asOf) || '#ff3333' },
      geometry: { type: 'LineString', coordinates: seg.points },
    })),
  }), [frontlines, getColor]);

  const occupiedGeoJSON = useMemo(() => {
    if (!occupied) return null;
    return { type: 'FeatureCollection', features: [occupied] };
  }, [occupied]);

  const fortGeoJSON = useMemo(() => {
    if (!fortLines.length) return null;
    return {
      type: 'FeatureCollection',
      features: fortLines.map((line) => ({
        type: 'Feature',
        properties: { id: line.id, name: line.name, note: line.note },
        geometry: { type: 'LineString', coordinates: line.points },
      })),
    };
  }, [fortLines]);

  // Generate smooth great-circle arc coordinates for attack vectors
  const attackVectorArcs = useMemo(() => {
    return attackVectors.map((av) => {
      const arcCoords = [];
      for (let i = 0; i < av.coordinates.length - 1; i++) {
        const start = av.coordinates[i];
        const end = av.coordinates[i + 1];
        const interp = geoInterpolate(start, end);
        const nPts = 40;
        for (let t = 0; t <= nPts; t++) {
          arcCoords.push(interp(t / nPts));
        }
      }
      return { ...av, arcCoordinates: arcCoords };
    });
  }, [attackVectors]);

  const attackVectorGeoJSON = useMemo(() => {
    if (!attackVectorArcs.length) return null;
    return {
      type: 'FeatureCollection',
      features: attackVectorArcs.map((av) => ({
        type: 'Feature',
        properties: { id: av.id, label: av.label, type: av.type },
        geometry: { type: 'LineString', coordinates: av.arcCoordinates },
      })),
    };
  }, [attackVectorArcs]);

  const contestedZoneGeoJSON = useMemo(() => {
    if (!contestedZones.length) return null;
    return {
      type: 'FeatureCollection',
      features: contestedZones.map((zone) => ({
        type: 'Feature',
        properties: { id: zone.id, name: zone.name, label: zone.label },
        geometry: { type: 'Polygon', coordinates: [zone.coordinates] },
      })),
    };
  }, [contestedZones]);

  const sectorLabels = useMemo(() =>
    frontlines.map((seg) => {
      const mid = seg.points[Math.floor(seg.points.length / 2)];
      return { id: seg.id, label: seg.label, status: seg.status, lon: mid[0], lat: mid[1] };
    }), [frontlines]);

  // ── Dynamic strikes: infrastructure status override ──
  // If a dynamic strike is near a known infrastructure point that's 'active',
  // visually upgrade it to 'reported-strike'.
  const OVERRIDE_RADIUS_KM = 50;
  const mergedInfra = useMemo(() => {
    if (!dynamicStrikes?.geojson?.features?.length || !infra.length) return infra;
    const strikeFeatures = dynamicStrikes.geojson.features.filter(
      (f) => f.properties.confidence === 'high' && (f.properties.eventType === 'strike' || f.properties.eventType === 'missile')
    );
    if (!strikeFeatures.length) return infra;

    return infra.map((item) => {
      if (item.status !== 'active') return item;
      // Check if any high-confidence strike is within radius
      const nearby = strikeFeatures.find((f) => {
        const [sLon, sLat] = f.geometry.coordinates;
        const dLat = (item.lat - sLat) * 111;
        const dLon = (item.lon - sLon) * 111 * Math.cos((item.lat * Math.PI) / 180);
        return Math.sqrt(dLat * dLat + dLon * dLon) < OVERRIDE_RADIUS_KM;
      });
      if (nearby) {
        return { ...item, status: 'reported-strike', _strikeHeadline: nearby.properties.headline };
      }
      return item;
    });
  }, [infra, dynamicStrikes]);

  // ── Dynamic strikes features for rendering ──
  const strikeFeatures = useMemo(() => {
    if (!dynamicStrikes?.geojson?.features?.length) return [];
    return dynamicStrikes.geojson.features;
  }, [dynamicStrikes]);

  const visibility = visible ? 'visible' : 'none';
  const mv = (lon, lat) => !isMarkerVisible || isMarkerVisible(lon, lat);

  return (
    <>
      {/* Occupied territory fill */}
      {occupiedGeoJSON && (
        <Source id={`${conflictId}-occupied`} type="geojson" data={occupiedGeoJSON}>
          <Layer
            id={`${conflictId}-occupied-fill`}
            type="fill"
            layout={{ visibility }}
            paint={{
              'fill-color': sideBColor,
              'fill-opacity': 0.08,
            }}
          />
          <Layer
            id={`${conflictId}-occupied-outline`}
            type="line"
            layout={{ visibility, 'line-cap': 'round', 'line-join': 'round' }}
            paint={{
              'line-color': sideBColor,
              'line-width': 1,
              'line-dasharray': [4, 3],
              'line-opacity': 0.3,
            }}
          />
        </Source>
      )}

      {/* Fortification lines */}
      {fortGeoJSON && (
        <Source id={`${conflictId}-forts`} type="geojson" data={fortGeoJSON}>
          <Layer
            id={`${conflictId}-fort-line`}
            type="line"
            layout={{ visibility, 'line-cap': 'round', 'line-join': 'round' }}
            paint={{
              'line-color': '#ff8c00',
              'line-width': 2,
              'line-dasharray': [4, 3],
              'line-opacity': 0.6,
            }}
          />
        </Source>
      )}

      {/* Frontlines */}
      <Source id={`${conflictId}-frontline`} type="geojson" data={frontlineGeoJSON}>
        <Layer id={`${conflictId}-fl-glow`} type="line"
          layout={{ visibility, 'line-cap': 'round', 'line-join': 'round' }}
          paint={{ 'line-color': 'rgba(255,80,60,0.12)', 'line-width': 10, 'line-blur': 6 }} />
        <Layer id={`${conflictId}-fl-a`} type="line"
          layout={{ visibility, 'line-cap': 'round', 'line-join': 'round' }}
          paint={{ 'line-color': sideAColor, 'line-width': 1.5, 'line-offset': -2, 'line-opacity': 0.7 }} />
        <Layer id={`${conflictId}-fl-center`} type="line"
          layout={{ visibility, 'line-cap': 'round', 'line-join': 'round' }}
          paint={{ 'line-color': 'rgba(255,255,255,0.7)', 'line-width': 1 }} />
        <Layer id={`${conflictId}-fl-b`} type="line"
          layout={{ visibility, 'line-cap': 'round', 'line-join': 'round' }}
          paint={{ 'line-color': sideBColor, 'line-width': 1.5, 'line-offset': 2, 'line-opacity': 0.7 }} />
      </Source>

      {/* Sector labels */}
      {visible && showDetail && sectorLabels.filter(s => mv(s.lon, s.lat)).map((s) => (
        <Marker key={`${conflictId}-sec-${s.id}`} longitude={s.lon} latitude={s.lat} anchor="right">
          <div className="conflict-sector-label" style={{ marginRight: 18 }}>
            <span className="conflict-sector-name">{s.label}</span>
            <span className={`conflict-sector-status conflict-sector-status--${s.status}`}>
              {s.status === 'active' ? 'Active Combat' : s.status === 'contested' ? 'Contested' : 'Stable'}
            </span>
          </div>
        </Marker>
      ))}

      {/* Attack vector great-circle arcs — smooth curved flight paths */}
      {attackVectorGeoJSON && (
        <Source id={`${conflictId}-attack-vectors`} type="geojson" data={attackVectorGeoJSON}>
          {/* Wide soft glow */}
          <Layer id={`${conflictId}-av-glow`} type="line"
            layout={{ visibility, 'line-cap': 'round', 'line-join': 'round' }}
            paint={{
              'line-color': ['match', ['get', 'type'], 'ballistic-retaliation', 'rgba(255, 60, 40, 0.12)', 'rgba(100, 180, 255, 0.12)'],
              'line-width': ['interpolate', ['linear'], ['zoom'], 2, 4, 5, 6, 8, 8],
              'line-blur': ['interpolate', ['linear'], ['zoom'], 2, 3, 5, 5, 8, 6],
            }} />
          {/* Solid thin core line */}
          <Layer id={`${conflictId}-av-core`} type="line"
            layout={{ visibility, 'line-cap': 'round', 'line-join': 'round' }}
            paint={{
              'line-color': ['match', ['get', 'type'],
                'ballistic-retaliation', 'rgba(255, 80, 50, 0.35)',
                'cruise-missile', 'rgba(100, 200, 255, 0.30)',
                'stealth-strike', 'rgba(180, 220, 255, 0.28)',
                'bomber', 'rgba(140, 200, 255, 0.28)',
                'naval-air', 'rgba(80, 160, 255, 0.30)',
                'rgba(100, 180, 255, 0.30)'],
              'line-width': ['interpolate', ['linear'], ['zoom'], 2, 1, 5, 1.5, 8, 2],
            }} />
          {/* Fine dashed overlay for directionality */}
          <Layer id={`${conflictId}-av-dash`} type="line"
            layout={{ visibility, 'line-cap': 'butt', 'line-join': 'round' }}
            paint={{
              'line-color': ['match', ['get', 'type'],
                'ballistic-retaliation', 'rgba(255, 100, 60, 0.4)',
                'cruise-missile', 'rgba(120, 210, 255, 0.35)',
                'stealth-strike', 'rgba(200, 230, 255, 0.30)',
                'bomber', 'rgba(160, 210, 255, 0.30)',
                'naval-air', 'rgba(100, 180, 255, 0.35)',
                'rgba(120, 200, 255, 0.30)'],
              'line-width': ['interpolate', ['linear'], ['zoom'], 2, 0.8, 5, 1, 8, 1.5],
              'line-dasharray': [4, 6],
              'line-opacity': 0.7,
            }} />
        </Source>
      )}

      {/* Contested zones — pulsing semi-transparent overlays */}
      {contestedZoneGeoJSON && (
        <Source id={`${conflictId}-contested-zones`} type="geojson" data={contestedZoneGeoJSON}>
          <Layer id={`${conflictId}-contested-fill`} type="fill"
            layout={{ visibility }}
            paint={{
              'fill-color': 'rgba(255, 50, 30, 0.08)',
              'fill-outline-color': 'rgba(255, 50, 30, 0.4)',
            }} />
          <Layer id={`${conflictId}-contested-border`} type="line"
            layout={{ visibility }}
            paint={{
              'line-color': 'rgba(255, 50, 30, 0.5)',
              'line-width': 2,
              'line-dasharray': [6, 4],
            }} />
        </Source>
      )}

      {/* Contested zone labels */}
      {visible && contestedZones.map((zone) => {
        const center = zone.coordinates.reduce(
          (acc, c) => [acc[0] + c[0], acc[1] + c[1]],
          [0, 0]
        );
        const len = zone.coordinates.length - 1; // -1 because last == first in polygon
        return (
          <Marker key={`contested-${zone.id}`} longitude={center[0] / len} latitude={center[1] / len} anchor="center">
            <span className="conflict-contested-label">{zone.label}</span>
          </Marker>
        );
      })}

      {/* Attack vector — animated plane/missile/rocket icons traveling along arcs */}
      {visible && attackVectorArcs.map((av, avIdx) => {
        const pts = interpolateAlongPath(av.arcCoordinates, 2);
        const isRetaliation = av.type === 'ballistic-retaliation';
        const iconFn = AV_ICONS[av.type] || AV_ICONS['cruise-missile'];
        const cycleDuration = 6 + avIdx * 0.5;
        return pts.map((pt, ptIdx) => (
          <Marker key={`av-icon-${av.id}-${ptIdx}`} longitude={pt.lon} latitude={pt.lat} anchor="center">
            <div className={`conflict-av-traveler-icon ${isRetaliation ? 'conflict-av-traveler-icon--hostile' : ''}`}
              style={{
                '--traveler-duration': `${cycleDuration}s`,
                '--traveler-delay': `${(ptIdx / 2) * cycleDuration + avIdx * 1.1}s`,
                transform: `rotate(${pt.heading}deg)`,
              }}
              title={av.label}>
              {iconFn(null, undefined)}
            </div>
          </Marker>
        ));
      })}

      {/* Target reticles at coalition strike endpoints */}
      {visible && attackVectors.filter(av => av.type !== 'ballistic-retaliation').map(av => {
        const target = av.coordinates[av.coordinates.length - 1];
        return (
          <Marker key={`reticle-${av.id}`} longitude={target[0]} latitude={target[1]} anchor="center">
            <TargetReticle />
          </Marker>
        );
      })}

      {/* Carrier strike group markers */}
      {visible && carrierGroups.map(group => (
        <Marker key={`carrier-${group.id}`} longitude={group.lon} latitude={group.lat} anchor="center">
          <CarrierGroupMarker group={group} />
        </Marker>
      ))}

      {/* Threat radius circles for air defense — only at zoom >= 6 to reduce clutter */}
      {visible && zoom >= 6 && infra.filter(i => i.type === 'airdefense' && i.rangeKm && mv(i.lon, i.lat)).map((item, idx) => (
        <Marker key={`threat-${item.id}`} longitude={item.lon} latitude={item.lat} anchor="center">
          <ThreatRadiusCircle item={item} zoom={zoom} index={idx} />
        </Marker>
      ))}

      {/* Battle sites */}
      {visible && showDetail && battles.filter(s => mv(s.lon, s.lat)).map((site, idx) => (
        <Marker key={site.id} longitude={site.lon} latitude={site.lat} anchor="center">
          <BattleSiteMarker site={site} onClick={setSelectedBattle} sideAName={summary.sideA.shortName} sideBName={summary.sideB.shortName} index={idx} />
        </Marker>
      ))}

      {/* Battle popup */}
      {visible && selectedBattle && (
        <Marker longitude={selectedBattle.lon} latitude={selectedBattle.lat} anchor="bottom" style={{ zIndex: 1000 }}>
          <BattlePopup
            site={selectedBattle}
            onClose={() => setSelectedBattle(null)}
            sideAColor={sideAColor}
            sideBColor={sideBColor}
            sideAName={summary.sideA.name}
            sideBName={summary.sideB.name}
          />
        </Marker>
      )}

      {/* Capitals */}
      {visible && capitals.filter(c => mv(c.lon, c.lat)).map((c) => (
        <Marker key={c.id} longitude={c.lon} latitude={c.lat} anchor="center">
          <CapitalMarker city={c} color={c.country === 'sideA' ? sideAColor : sideBColor} />
        </Marker>
      ))}

      {/* Major cities */}
      {visible && showDetail && cities.filter(c => mv(c.lon, c.lat)).map((c) => (
        <Marker key={c.id} longitude={c.lon} latitude={c.lat} anchor="left">
          <CityMarker city={c} sideAColor={sideAColor} sideBColor={sideBColor} />
        </Marker>
      ))}

      {/* Military infrastructure (with dynamic strike overrides) */}
      {visible && showDetail && mergedInfra.filter(i => mv(i.lon, i.lat)).map((item, idx) => (
        <Marker key={item.id} longitude={item.lon} latitude={item.lat} anchor="center">
          <InfraMarker item={item} sideAColor={sideAColor} sideBColor={sideBColor} showLabel={showLabels} onClick={setSelectedInfra} index={idx} />
        </Marker>
      ))}

      {/* Infrastructure popup */}
      {visible && selectedInfra && (
        <Marker longitude={selectedInfra.lon} latitude={selectedInfra.lat} anchor="bottom" style={{ zIndex: 1000 }}>
          <InfraPopup
            item={selectedInfra}
            onClose={() => setSelectedInfra(null)}
            sideAColor={sideAColor}
            sideBColor={sideBColor}
            sideAName={summary.sideA.name}
            sideBName={summary.sideB.name}
          />
        </Marker>
      )}

      {/* NATO troop symbols — only at zoom >= 6 to reduce clutter */}
      {visible && zoom >= 6 && showTroops && troops.filter(u => mv(u.lon, u.lat)).map((unit) => (
        <Marker key={unit.id} longitude={unit.lon} latitude={unit.lat} anchor="center">
          <NatoSymbol unit={unit} sideAColor={sideAColor} sideBColor={sideBColor} onClick={(u) => { setSelectedTroop(u); onTroopClick?.(u); }} />
        </Marker>
      ))}

      {/* Troop popup */}
      {visible && selectedTroop && (
        <Marker longitude={selectedTroop.lon} latitude={selectedTroop.lat} anchor="bottom" style={{ zIndex: 1000 }}>
          <TroopPopup
            unit={selectedTroop}
            onClose={() => setSelectedTroop(null)}
            sideAColor={sideAColor}
            sideBColor={sideBColor}
            sideAName={summary.sideA.name}
            sideBName={summary.sideB.name}
            sideAFlag={summary.sideA.flag}
            sideBFlag={summary.sideB.flag}
          />
        </Marker>
      )}

      {/* ── Dynamic conflict activity markers ── */}
      {visible && showDetail && strikeFeatures.filter(f => mv(f.geometry.coordinates[0], f.geometry.coordinates[1])).map((feature) => {
        const { coordinates } = feature.geometry;
        const p = feature.properties;
        return (
          <Marker key={p.id} longitude={coordinates[0]} latitude={coordinates[1]} anchor="center">
            <DynamicStrikeMarker feature={feature} onClick={setSelectedStrike} />
          </Marker>
        );
      })}

      {/* Dynamic strike popup */}
      {visible && selectedStrike && (
        <Marker longitude={selectedStrike.geometry.coordinates[0]} latitude={selectedStrike.geometry.coordinates[1]} anchor="bottom" style={{ zIndex: 1000 }}>
          <DynamicStrikePopup feature={selectedStrike} onClose={() => setSelectedStrike(null)} />
        </Marker>
      )}

      {/* LIVE OPERATIONS HUD — fixed top-right of map viewport */}
      {visible && summary.operationName && (
        <div className="conflict-hud-container">
          <LiveOpsBanner summary={summary} />
          <SitrepHUD summary={summary} infra={mergedInfra} battles={battles} liveNews={liveNews} liveDataUpdated={liveDataUpdated} equipment={equipment} />
          <CasualtyTracker casualties={casualties} />
        </div>
      )}

      {/* Scrolling news ticker — fixed bottom of map viewport */}
      {visible && summary.operationName && (
        <div className="conflict-ticker-container">
          <NewsTicker liveNews={liveNews} timeline={warTimeline} />
        </div>
      )}

    </>
  );
}

export default memo(GenericConflictOverlay);
