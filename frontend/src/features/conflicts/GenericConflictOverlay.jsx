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

function CityMarker({ city, sideAColor, sideBColor, onClick }) {
  const color = city.country === 'sideA' ? sideAColor : city.country === 'sideB' ? sideBColor : '#ffa500';
  return (
    <div className="conflict-city conflict-city--clickable" title={city.note || city.name} style={{ '--city-color': color }}
      onClick={(e) => { e.stopPropagation(); onClick?.(city); }}>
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
const INFRA_STATUS_LABELS = { struck: 'STRUCK', destroyed: 'DESTROYED', degraded: 'DEGRADED', active: 'ACTIVE', unknown: 'STATUS UNKNOWN' };
const INFRA_STATUS_COLORS = { struck: '#ff4444', destroyed: '#cc0000', degraded: '#ff8c00', active: '#44bb44', unknown: '#888' };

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
        <div className="conflict-battle-ripple" style={{ '--ripple-color': `${color}55`, '--ripple-duration': `${baseDuration}s`, '--ripple-delay': `${baseDelay}s` }} />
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
  useEffect(() => {
    const update = () => {
      const start = summary.startDate;
      if (!start) return;
      const diff = Math.max(0, Date.now() - start.getTime());
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setElapsed(h < 24 ? `H+${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `D+${Math.floor(h / 24)} ${String(h % 24).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [summary.startDate]);
  return (
    <div className="conflict-live-ops-banner">
      <span className="conflict-live-ops-dot" />
      <span className="conflict-live-ops-text">OSINT TRACKER &mdash; {opName.toUpperCase()}</span>
      <span className="conflict-live-ops-phase">{summary.phase?.toUpperCase() || 'ACTIVE'}</span>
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

/* ─── SITREP HUD (compact conflict status tracker) ─── */
function SitrepHUD({ summary, infra, battles, liveNews, liveDataUpdated, liveEvents, liveEmerging, liveOilPrices, liveHotspots }) {
  if (!summary?.operationName) return null;
  const struck = infra.filter(i => i.status === 'struck' || i.status === 'destroyed').length;
  const days = summary.daysSince?.() || 0;
  const updatedAt = liveDataUpdated ? new Date(liveDataUpdated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : null;
  const gdeltCount = liveEvents?.events?.length || liveEvents?.length || 0;
  const hotspotCount = liveHotspots?.stats?.totalHotspots || liveHotspots?.geojson?.features?.length || 0;
  const brentPrice = liveOilPrices?.brent;
  return (
    <div className="conflict-sitrep-hud">
      <div className="conflict-sitrep-header">
        <div className="conflict-sitrep-title">{summary.operationName?.toUpperCase() || 'CONFLICT STATUS'}</div>
        <div className="conflict-sitrep-threatcon">
          <span className="conflict-sitrep-threatcon-label">THREATCON</span>
          <span className="conflict-sitrep-threatcon-level">DELTA</span>
          <div className="conflict-sitrep-threatcon-bar"><i/><i/><i/><i/><i/></div>
        </div>
      </div>
      <div className="conflict-sitrep-row"><span className="conflict-sitrep-label">DAY</span><span className="conflict-sitrep-value">{days}</span></div>
      <div className="conflict-sitrep-row"><span className="conflict-sitrep-label">TARGETS</span><span className="conflict-sitrep-value">{struck}/{infra.length}</span></div>
      <div className="conflict-sitrep-row"><span className="conflict-sitrep-label">BATTLES</span><span className="conflict-sitrep-value">{battles.length}</span></div>
      {gdeltCount > 0 && (
        <div className="conflict-sitrep-row"><span className="conflict-sitrep-label">OSINT</span><span className="conflict-sitrep-value">{gdeltCount}</span></div>
      )}
      {hotspotCount > 0 && (
        <div className="conflict-sitrep-row"><span className="conflict-sitrep-label">THERMAL</span><span className="conflict-sitrep-value conflict-sitrep-value--warn">{hotspotCount}</span></div>
      )}
      {brentPrice?.price && (
        <div className="conflict-sitrep-row"><span className="conflict-sitrep-label">BRENT</span><span className={`conflict-sitrep-value ${brentPrice.change > 0 ? 'conflict-sitrep-value--crit' : ''}`}>${brentPrice.price.toFixed(0)}</span></div>
      )}
      <div className="conflict-sitrep-divider" />
      <div className="conflict-sitrep-phases">
        <span className="conflict-sitrep-phase--complete">SEAD</span>
        <span style={{ margin: '0 3px', opacity: 0.3 }}>&rarr;</span>
        <span className="conflict-sitrep-phase--complete">STRIKE</span>
        <span style={{ margin: '0 3px', opacity: 0.3 }}>&rarr;</span>
        <span className="conflict-sitrep-phase--active">SUSTAIN</span>
        <span style={{ margin: '0 3px', opacity: 0.3 }}>&rarr;</span>
        <span>BDA</span>
      </div>
      {updatedAt && (
        <div className="conflict-sitrep-row conflict-sitrep-row--muted"><span className="conflict-sitrep-label">UPD</span><span className="conflict-sitrep-value conflict-sitrep-value--muted">{updatedAt}</span></div>
      )}
    </div>
  );
}

/* ─── Carrier Group Marker — label with nationality color ─── */
function CarrierGroupMarker({ group }) {
  const countryClass = group.country ? `conflict-carrier-marker--${group.country}` : '';
  return (
    <div className={`conflict-carrier-marker ${countryClass}`} title={group.fullName}>
      <span className="conflict-carrier-label">{group.name}</span>
    </div>
  );
}

/* ─── Live GDELT Event Marker ─── */
const SEVERITY_COLORS = { 5: '#ff2020', 4: '#ff6600', 3: '#ffaa00', 2: '#88aacc', 1: '#667788' };
function LiveEventMarker({ event }) {
  const color = SEVERITY_COLORS[event.severity] || SEVERITY_COLORS[2];
  const timeAgo = (() => {
    const ms = Date.now() - new Date(event.date || event.publishedAt).getTime();
    const h = Math.floor(ms / 3600000);
    return h < 1 ? '<1h ago' : h < 24 ? `${h}h ago` : `${Math.floor(h / 24)}d ago`;
  })();
  return (
    <div className="conflict-live-event-marker" title={`${event.title || event.event}\n${event.source || ''} — ${timeAgo}`}>
      <div className="conflict-live-event-dot" style={{ background: color, boxShadow: `0 0 6px ${color}` }} />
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
      <div className="conflict-casualty-tracker-title">CASUALTIES <span className="conflict-casualty-tracker-fog">ESTIMATES</span></div>
      <div className="conflict-casualty-tracker-row"><span>COALITION</span><span>{casualties.sideA?.killed?.low || 0}&ndash;{casualties.sideA?.killed?.high || '?'} KIA</span></div>
      <div className="conflict-casualty-tracker-row"><span>IRAN MIL</span><span>{casualties.sideB?.killed?.low || 0}&ndash;{casualties.sideB?.killed?.high || '?'} KIA</span></div>
      <div className="conflict-casualty-tracker-row"><span>CIVILIAN</span><span className="conflict-sitrep-value--warn">{casualties.civilian?.killed?.low || 0}&ndash;{casualties.civilian?.killed?.high || '?'}</span></div>
    </div>
  );
}

/* ─── City Stream Popup — compact livestream viewer ─── */
const STREAM_CHANNELS = [
  { id: 'aljazeera', label: 'Al Jazeera', channelId: 'UCNye-wNBqNL5ZzHSJj3l8Bg' },
  { id: 'france24-en', label: 'France 24', channelId: 'UCQfwfsi5VrQ8yKZ-UWmAEFg' },
  { id: 'sky-news', label: 'Sky News', channelId: 'UCoMdktPbSTixAyNGwb-UYkQ' },
  { id: 'dw-news', label: 'DW News', channelId: 'UCknLrEdhRCp1aegoMqRaCZg' },
  { id: 'wion', label: 'WION', channelId: 'UC_gUM8rL-Lrg6O3adPW9K1g' },
  { id: 'euronews', label: 'Euronews', channelId: 'UCSrZ3UV4jOidv8ppoVuvW9Q' },
];

function CityStreamPopup({ city, onClose }) {
  const [activeCh, setActiveCh] = useState(STREAM_CHANNELS[0]);
  const [dragPos, setDragPos] = useState(null);
  const embedUrl = `https://www.youtube.com/embed/live_stream?channel=${activeCh.channelId}&autoplay=1&mute=1`;

  const handleDragStart = useCallback((e) => {
    if (e.target.closest('button') || e.target.closest('iframe')) return;
    e.preventDefault();
    const startX = e.clientX;
    const startY = e.clientY;
    const startPos = dragPos || { x: 0, y: 0 };
    const onMove = (ev) => {
      setDragPos({
        x: startPos.x + (ev.clientX - startX),
        y: startPos.y + (ev.clientY - startY),
      });
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }, [dragPos]);

  return (
    <div className="conflict-city-stream-popup" onClick={(e) => e.stopPropagation()} onWheel={(e) => e.stopPropagation()}
      style={dragPos ? { transform: `translate(${dragPos.x}px, ${dragPos.y}px)` } : undefined}>
      <div className="conflict-city-stream-header" onMouseDown={handleDragStart}>
        <span className="conflict-city-stream-live-dot" />
        <span className="conflict-city-stream-title">{city.name}</span>
        <span className="conflict-city-stream-live-badge">LIVE</span>
        <button className="conflict-city-stream-close" onClick={onClose}>{'\u2715'}</button>
      </div>
      <div className="conflict-city-stream-video">
        <iframe
          key={activeCh.id}
          src={embedUrl}
          title={`${city.name} — ${activeCh.label}`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          frameBorder="0"
          style={{ width: '100%', height: '100%', border: 0 }}
        />
      </div>
      <div className="conflict-city-stream-channels">
        {STREAM_CHANNELS.map((ch) => (
          <button key={ch.id} className={`conflict-city-stream-ch ${activeCh.id === ch.id ? 'active' : ''}`}
            onClick={() => setActiveCh(ch)}>{ch.label}</button>
        ))}
      </div>
    </div>
  );
}

/* ─── Chokepoint Marker ─── */
function ChokepointMarker({ point }) {
  return (
    <div className="conflict-chokepoint" title={point.note}>
      <svg viewBox="0 0 20 20" width="18" height="18" fill="none">
        <path d="M10 2c-2 3-5 4-5 8s3 6 5 8c2-2 5-4 5-8s-3-5-5-8z" fill="rgba(255,180,40,0.6)" stroke="rgba(255,200,80,0.8)" strokeWidth="1"/>
      </svg>
      <span className="conflict-chokepoint-label">{point.name}</span>
    </div>
  );
}

/* ─── Energy Infrastructure Marker ─── */
function EnergyMarker({ item }) {
  const statusColor = item.status === 'at-risk' ? '#ff8c00' : '#44bb44';
  return (
    <div className="conflict-energy-marker" title={item.note}>
      <svg viewBox="0 0 20 20" width="16" height="16" fill="none">
        <rect x="6" y="4" width="8" height="12" rx="1" fill={statusColor} fillOpacity="0.5" stroke={statusColor} strokeWidth="1"/>
        <rect x="8" y="2" width="4" height="4" rx="0.5" fill={statusColor} fillOpacity="0.7"/>
        <line x1="10" y1="8" x2="10" y2="14" stroke={statusColor} strokeWidth="1.5"/>
      </svg>
      <span className="conflict-energy-label">{item.name}</span>
    </div>
  );
}

/* ─── GPS Interference Zone Marker ─── */
function GpsJamZone({ zone, zoom }) {
  const pixelsPerKm = (40 / 111) * Math.pow(2, zoom - 5);
  const radiusPx = Math.min(Math.max(zone.radiusKm * pixelsPerKm, 30), 600);
  const isActive = zone.status === 'active';
  const isSpoofing = zone.type === 'spoofing';
  return (
    <div className={`conflict-gps-zone ${isActive ? 'conflict-gps-zone--active' : 'conflict-gps-zone--degraded'} ${isSpoofing ? 'conflict-gps-zone--spoofing' : ''}`}
      title={zone.note}
      style={{ width: radiusPx * 2, height: radiusPx * 2 }}>
      <div className="conflict-gps-zone-ring" />
      <div className="conflict-gps-zone-ring conflict-gps-zone-ring--inner" />
      <span className="conflict-gps-zone-label">{isSpoofing ? 'GPS SPOOFING' : 'GPS DENIED'}</span>
    </div>
  );
}

/* ─── CAP Orbit Marker ─── */
function CapOrbitMarker({ orbit, zoom }) {
  const pixelsPerKm = (40 / 111) * Math.pow(2, zoom - 5);
  const radiusPx = Math.min(Math.max(orbit.radiusKm * pixelsPerKm, 20), 300);
  const typeClass = orbit.type === 'awacs' ? 'conflict-cap--awacs' : orbit.type === 'tanker' ? 'conflict-cap--tanker' : 'conflict-cap--isr';
  return (
    <div className={`conflict-cap-orbit ${typeClass}`}
      title={`${orbit.name} — ${orbit.note}`}
      style={{ width: radiusPx * 2, height: radiusPx * 2 }}>
      <div className="conflict-cap-orbit-ring" />
      <span className="conflict-cap-orbit-label">{orbit.name}</span>
    </div>
  );
}

/* ─── Timeline Scrubber — temporal event replay (WorldView-inspired) ─── */
function TimelineScrubber({ timeline, startDate }) {
  const [selectedIdx, setSelectedIdx] = useState(null);
  const [hoveredIdx, setHoveredIdx] = useState(null);
  if (!timeline || !timeline.length) return null;
  const sorted = [...timeline].sort((a, b) => new Date(a.date) - new Date(b.date));
  const start = startDate || new Date(sorted[0].date);
  const end = new Date(sorted[sorted.length - 1].date);
  const totalMs = end.getTime() - start.getTime() || 1;
  const activeEvt = selectedIdx !== null ? sorted[selectedIdx] : hoveredIdx !== null ? sorted[hoveredIdx] : null;
  const PHASE_COLORS = {
    'opening-strike': '#50b4ff', sead: '#64c8ff', 'iads-suppression': '#82d0ff',
    'deep-strike': '#50b4ff', retaliation: '#ff6432', 'naval-strike': '#3c96e0',
    naval: '#3c96e0', 'drone-defense': '#ffb428', 'proxy-activation': '#ffa000',
    political: '#888', diplomatic: '#aaa', 'information-war': '#bb88dd',
    assessment: '#66bb66', economic: '#ffcc00',
  };

  return (
    <div className="conflict-timeline-scrubber" onClick={(e) => e.stopPropagation()}>
      <div className="conflict-timeline-header">
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="rgba(100,200,255,0.6)" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
        <span className="conflict-timeline-title">OPERATION TIMELINE</span>
        <span className="conflict-timeline-range">{sorted[0].date?.split('T')[0]} — {sorted[sorted.length - 1].date?.split('T')[0]}</span>
      </div>
      <div className="conflict-timeline-track">
        <div className="conflict-timeline-bar" />
        {sorted.map((evt, i) => {
          const t = (new Date(evt.date).getTime() - start.getTime()) / totalMs;
          const color = PHASE_COLORS[evt.phase] || '#64c8ff';
          return (
            <div key={i} className={`conflict-timeline-tick ${selectedIdx === i ? 'active' : ''}`}
              style={{ left: `${t * 100}%`, '--tick-color': color, '--tick-size': `${Math.max(4, (evt.severity || 3) * 2)}px` }}
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
              onClick={() => setSelectedIdx(selectedIdx === i ? null : i)}
              title={`${evt.date?.split('T')[1]?.slice(0, 5) || ''} — ${evt.event?.slice(0, 80)}`}>
              <div className="conflict-timeline-tick-dot" />
            </div>
          );
        })}
      </div>
      {activeEvt && (
        <div className="conflict-timeline-detail">
          <span className="conflict-timeline-detail-time">{activeEvt.date?.split('T')[1]?.slice(0, 5) || ''} UTC</span>
          <span className="conflict-timeline-detail-phase" style={{ color: PHASE_COLORS[activeEvt.phase] || '#64c8ff' }}>{activeEvt.phase?.replace(/-/g, ' ').toUpperCase()}</span>
          <span className="conflict-timeline-detail-text">{activeEvt.event}</span>
        </div>
      )}
    </div>
  );
}

/* ─── NOTAM Banner — airspace closure status ─── */
function NotamBanner({ closures }) {
  if (!closures || !closures.length) return null;
  const closed = closures.filter(c => c.status === 'closed').length;
  const restricted = closures.filter(c => c.status === 'restricted').length;
  return (
    <div className="conflict-notam-banner">
      <div className="conflict-notam-header">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="rgba(255,180,40,0.8)" strokeWidth="2"><path d="M12 2L2 22h20L12 2z"/><line x1="12" y1="9" x2="12" y2="14"/><circle cx="12" cy="17" r="0.5" fill="rgba(255,180,40,0.8)"/></svg>
        <span>NOTAM ACTIVE</span>
      </div>
      <div className="conflict-notam-stats">
        {closed > 0 && <span className="conflict-notam-stat conflict-notam-stat--closed">{closed} CLOSED</span>}
        {restricted > 0 && <span className="conflict-notam-stat conflict-notam-stat--restricted">{restricted} RESTRICTED</span>}
      </div>
      {closures.map(c => (
        <div key={c.id} className={`conflict-notam-item conflict-notam-item--${c.status}`}>
          <span className="conflict-notam-code">{c.code}</span>
          <span className="conflict-notam-name">{c.name}</span>
          <span className={`conflict-notam-status conflict-notam-status--${c.status}`}>{c.status.toUpperCase()}</span>
        </div>
      ))}
    </div>
  );
}

/* ─── ISR Status Panel — satellite/UAV coverage ─── */
function IsrStatusPanel({ assets }) {
  if (!assets || !assets.length) return null;
  return (
    <div className="conflict-isr-panel">
      <div className="conflict-isr-header">
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="rgba(100,200,255,0.6)" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M2 12h4M18 12h4M12 2v4M12 18v4"/><circle cx="12" cy="12" r="9" strokeDasharray="4 3"/></svg>
        <span>ISR COVERAGE</span>
      </div>
      {assets.map(a => (
        <div key={a.id} className="conflict-isr-item">
          <span className="conflict-isr-type">{a.type === 'satellite' ? 'SAT' : a.type === 'hale-uav' ? 'HALE' : 'COM'}</span>
          <span className="conflict-isr-name">{a.name}</span>
          <span className="conflict-isr-revisit">{a.revisit}</span>
        </div>
      ))}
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

/* ─── Main overlay ─── */

function GenericConflictOverlay({ visible, conflictData, showTroops = true, zoom = 2, onTroopClick, isMarkerVisible, showLegend = false, onLegendToggle, liveNews = [], liveEvents = null, liveDataUpdated = null, liveStatus = null, liveEmerging = null, liveOilPrices = null, liveHotspots = null }) {
  const [selectedBattle, setSelectedBattle] = useState(null);
  const [selectedTroop, setSelectedTroop] = useState(null);
  const [selectedInfra, setSelectedInfra] = useState(null);
  const [activeCity, setActiveCity] = useState(null);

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
    STRATEGIC_CHOKEPOINTS: chokepoints = [],
    ENERGY_INFRASTRUCTURE: energyInfra = [],
    EXCLUSION_ZONES: exclusionZones = [],
    CAP_ORBITS: capOrbits = [],
    GPS_INTERFERENCE_ZONES: gpsZones = [],
    AIRSPACE_CLOSURES: airspaceClosures = [],
    ISR_ASSETS: isrAssets = [],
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

  // Exclusion zones (NFZ, maritime exclusion) — polygons
  const exclusionZoneGeoJSON = useMemo(() => {
    if (!exclusionZones.length) return null;
    return {
      type: 'FeatureCollection',
      features: exclusionZones.map((zone) => ({
        type: 'Feature',
        properties: { id: zone.id, name: zone.name, type: zone.type, label: zone.label },
        geometry: { type: 'Polygon', coordinates: [zone.coordinates] },
      })),
    };
  }, [exclusionZones]);

  const sectorLabels = useMemo(() =>
    frontlines.map((seg) => {
      const mid = seg.points[Math.floor(seg.points.length / 2)];
      return { id: seg.id, label: seg.label, status: seg.status, lon: mid[0], lat: mid[1] };
    }), [frontlines]);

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

      {/* Attack vector — dashed arrow corridors (military planning aesthetic) */}
      {attackVectorGeoJSON && (
        <Source id={`${conflictId}-attack-vectors`} type="geojson" data={attackVectorGeoJSON}>
          {/* Wide corridor band */}
          <Layer id={`${conflictId}-av-glow`} type="line"
            layout={{ visibility, 'line-cap': 'round', 'line-join': 'round' }}
            paint={{
              'line-color': ['match', ['get', 'type'], 'ballistic-retaliation', 'rgba(255, 100, 50, 0.14)', 'rgba(80, 180, 255, 0.12)'],
              'line-width': ['interpolate', ['linear'], ['zoom'], 2, 14, 5, 20, 8, 28],
              'line-blur': 0,
            }} />
          {/* Thin border lines along corridor edges */}
          <Layer id={`${conflictId}-av-border`} type="line"
            layout={{ visibility, 'line-cap': 'round', 'line-join': 'round' }}
            paint={{
              'line-color': ['match', ['get', 'type'], 'ballistic-retaliation', 'rgba(255, 100, 50, 0.4)', 'rgba(80, 180, 255, 0.35)'],
              'line-width': ['interpolate', ['linear'], ['zoom'], 2, 0.8, 5, 1, 8, 1.5],
              'line-gap-width': ['interpolate', ['linear'], ['zoom'], 2, 14, 5, 20, 8, 28],
            }} />
          {/* Dashed centerline */}
          <Layer id={`${conflictId}-av-core`} type="line"
            layout={{ visibility, 'line-cap': 'butt', 'line-join': 'round' }}
            paint={{
              'line-color': ['match', ['get', 'type'],
                'ballistic-retaliation', 'rgba(255, 100, 50, 0.65)',
                'cruise-missile', 'rgba(80, 180, 255, 0.60)',
                'stealth-strike', 'rgba(140, 200, 255, 0.55)',
                'bomber', 'rgba(120, 190, 255, 0.55)',
                'naval-air', 'rgba(80, 160, 255, 0.60)',
                'rgba(80, 180, 255, 0.60)'],
              'line-width': ['interpolate', ['linear'], ['zoom'], 2, 1.5, 5, 2, 8, 3],
              'line-dasharray': [8, 5],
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

      {/* Exclusion zones — no-fly zones and maritime exclusion */}
      {exclusionZoneGeoJSON && (
        <Source id={`${conflictId}-exclusion-zones`} type="geojson" data={exclusionZoneGeoJSON}>
          <Layer id={`${conflictId}-exclusion-fill`} type="fill"
            layout={{ visibility }}
            paint={{
              'fill-color': ['match', ['get', 'type'],
                'nofly', 'rgba(255, 60, 40, 0.04)',
                'maritime', 'rgba(255, 180, 40, 0.03)',
                'rgba(255, 100, 50, 0.04)'],
              'fill-outline-color': 'rgba(255, 60, 40, 0.2)',
            }} />
          <Layer id={`${conflictId}-exclusion-border`} type="line"
            layout={{ visibility }}
            paint={{
              'line-color': ['match', ['get', 'type'],
                'nofly', 'rgba(255, 60, 40, 0.35)',
                'maritime', 'rgba(255, 180, 40, 0.3)',
                'rgba(255, 100, 50, 0.3)'],
              'line-width': 1.5,
              'line-dasharray': [10, 5, 2, 5],
            }} />
          <Layer id={`${conflictId}-exclusion-hash`} type="line"
            layout={{ visibility }}
            paint={{
              'line-color': ['match', ['get', 'type'],
                'nofly', 'rgba(255, 60, 40, 0.08)',
                'maritime', 'rgba(255, 180, 40, 0.06)',
                'rgba(255, 100, 50, 0.06)'],
              'line-width': ['interpolate', ['linear'], ['zoom'], 2, 6, 5, 10, 8, 16],
              'line-gap-width': ['interpolate', ['linear'], ['zoom'], 2, 6, 5, 10, 8, 16],
              'line-dasharray': [1, 3],
            }} />
        </Source>
      )}

      {/* Exclusion zone labels */}
      {visible && exclusionZones.map((zone) => {
        const center = zone.coordinates.reduce((acc, c) => [acc[0] + c[0], acc[1] + c[1]], [0, 0]);
        const len = zone.coordinates.length - 1;
        return (
          <Marker key={`excl-${zone.id}`} longitude={center[0] / len} latitude={center[1] / len} anchor="center">
            <span className={`conflict-exclusion-label conflict-exclusion-label--${zone.type}`}>{zone.label}</span>
          </Marker>
        );
      })}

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
        const cycleDuration = 8 + avIdx * 0.5;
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

      {/* Arrowhead markers at every attack vector target endpoint */}
      {visible && attackVectors.map(av => {
        const target = av.coordinates[av.coordinates.length - 1];
        const prev = av.coordinates.length >= 2 ? av.coordinates[av.coordinates.length - 2] : av.coordinates[0];
        const heading = getHeading(prev, target);
        const isRetaliation = av.type === 'ballistic-retaliation';
        const color = isRetaliation ? 'rgba(255,100,50,0.85)' : 'rgba(80,180,255,0.85)';
        return (
          <Marker key={`arrowhead-${av.id}`} longitude={target[0]} latitude={target[1]} anchor="center">
            <div className={`conflict-av-arrowhead ${isRetaliation ? 'conflict-av-arrowhead--hostile' : ''}`}
              style={{ transform: `rotate(${heading}deg)`, '--av-delay': `${0}s` }}>
              <svg viewBox="0 0 24 24" width={16} height={16}>
                <path d="M12 2 L22 18 L12 14 L2 18 Z" fill={color} stroke="none" />
              </svg>
            </div>
          </Marker>
        );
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

      {/* Strategic chokepoints */}
      {visible && chokepoints.map(cp => (
        <Marker key={`cp-${cp.id}`} longitude={cp.lon} latitude={cp.lat} anchor="center">
          <ChokepointMarker point={cp} />
        </Marker>
      ))}

      {/* Energy infrastructure markers */}
      {visible && showDetail && energyInfra.map(ei => (
        <Marker key={`energy-${ei.id}`} longitude={ei.lon} latitude={ei.lat} anchor="center">
          <EnergyMarker item={ei} />
        </Marker>
      ))}

      {/* GPS interference / jamming zones — pulsing rings */}
      {visible && gpsZones.map(zone => (
        <Marker key={`gps-${zone.id}`} longitude={zone.center[0]} latitude={zone.center[1]} anchor="center">
          <GpsJamZone zone={zone} zoom={zoom} />
        </Marker>
      ))}

      {/* CAP orbits — AWACS, tanker, ISR racetrack patterns */}
      {visible && showDetail && capOrbits.map(orbit => (
        <Marker key={`cap-${orbit.id}`} longitude={orbit.center[0]} latitude={orbit.center[1]} anchor="center">
          <CapOrbitMarker orbit={orbit} zoom={zoom} />
        </Marker>
      ))}

      {/* Live GDELT event markers — pulsing dots at geocoded positions */}
      {visible && showDetail && (liveEvents?.events || liveEvents || [])
        .filter(e => e && (e.lat || e.sourceLat) && (e.lon || e.sourceLon))
        .slice(0, 15)
        .map((evt, i) => {
          const eLat = evt.lat || evt.sourceLat;
          const eLon = evt.lon || evt.sourceLon;
          if (!mv(eLon, eLat)) return null;
          return (
            <Marker key={`live-evt-${i}`} longitude={eLon} latitude={eLat} anchor="center">
              <LiveEventMarker event={evt} />
            </Marker>
          );
        })}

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

      {/* Major cities — clickable for livestream popup */}
      {visible && showDetail && cities.filter(c => mv(c.lon, c.lat)).map((c) => (
        <Marker key={c.id} longitude={c.lon} latitude={c.lat} anchor="left">
          <CityMarker city={c} sideAColor={sideAColor} sideBColor={sideBColor} onClick={setActiveCity} />
        </Marker>
      ))}

      {/* City livestream popup */}
      {visible && activeCity && (
        <Marker longitude={activeCity.lon} latitude={activeCity.lat} anchor="bottom" style={{ zIndex: 1100 }}>
          <CityStreamPopup city={activeCity} onClose={() => setActiveCity(null)} />
        </Marker>
      )}

      {/* Military infrastructure */}
      {visible && showDetail && infra.filter(i => mv(i.lon, i.lat)).map((item, idx) => (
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

      {/* SITREP HUD — compact status overlay (top-right) */}
      {visible && summary.operationName && (
        <div className="conflict-hud-container">
          <SitrepHUD summary={summary} infra={infra} battles={battles} liveNews={liveNews} liveDataUpdated={liveDataUpdated} equipment={equipment} liveEvents={liveEvents} liveEmerging={liveEmerging} liveOilPrices={liveOilPrices} liveHotspots={liveHotspots} />
          <NotamBanner closures={airspaceClosures} />
          <IsrStatusPanel assets={isrAssets} />
        </div>
      )}

      {/* Timeline scrubber — temporal event replay (WorldView-inspired) */}
      {visible && summary.operationName && warTimeline.length > 0 && (
        <div className="conflict-timeline-container">
          <TimelineScrubber timeline={warTimeline} startDate={summary.startDate} />
        </div>
      )}

      {/* Scrolling news ticker — fixed bottom of map viewport */}
      {visible && summary.operationName && (
        <div className="conflict-ticker-container">
          <NewsTicker liveNews={liveNews} timeline={warTimeline} />
        </div>
      )}

      {/* CLASSIFIED watermark — cinematic OSINT aesthetic */}
      {visible && summary.operationName && (
        <div className="conflict-classified-watermark">
          <span>UNCLASSIFIED // OSINT</span>
        </div>
      )}

    </>
  );
}

export default memo(GenericConflictOverlay);
