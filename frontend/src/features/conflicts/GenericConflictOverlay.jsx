/**
 * GenericConflictOverlay — Reusable conflict map overlay
 * Renders frontlines, cities, military infrastructure, battle sites,
 * troop positions, control zones, and coat of arms for any conflict.
 *
 * Expects a `conflictData` prop with a standardized shape.
 */
import { useState, useMemo, useCallback, useEffect, memo } from 'react';
import { Source, Layer, Marker } from '@vis.gl/react-maplibre';
import { geoInterpolate, geoCircle } from 'd3-geo';
import { getFrontlineColor as defaultGetColor } from './utils';
import ConflictFlag from './ConflictFlag';

/* ─── Attack vector icon SVGs — white silhouettes with dark outline ─── */
const AV_ICONS = {
  // Cruise missile — elongated dart with small tail fins
  'cruise-missile': (_, size = 22) => (
    <svg viewBox="0 0 24 24" width={size} height={size}>
      <path d="M20 12 L15 9 L15 10.5 L5 10.5 L3 12 L5 13.5 L15 13.5 L15 15 Z"
        fill="#fff" stroke="rgba(0,0,0,0.5)" strokeWidth="0.5" />
      <path d="M6 10.5 L4 8.5" stroke="#fff" strokeWidth="1" strokeLinecap="round" opacity="0.6" />
      <path d="M6 13.5 L4 15.5" stroke="#fff" strokeWidth="1" strokeLinecap="round" opacity="0.6" />
    </svg>
  ),
  // B-2 flying wing — distinctive triangular delta shape
  'bomber': (_, size = 26) => (
    <svg viewBox="0 0 24 24" width={size} height={size}>
      <path d="M12 3 L22 14 L20 15 L14 12 L14 19 L16 21 L12 20 L8 21 L10 19 L10 12 L4 15 L2 14 Z"
        fill="#fff" stroke="rgba(0,0,0,0.5)" strokeWidth="0.5" />
    </svg>
  ),
  // F-35 stealth fighter — pointed nose, swept wings, twin tails
  'stealth-strike': (_, size = 24) => (
    <svg viewBox="0 0 24 24" width={size} height={size}>
      <path d="M12 2 L13.5 8 L21 12 L21 13 L14 11.5 L14 18 L16 20 L16 21 L12 19.5 L8 21 L8 20 L10 18 L10 11.5 L3 13 L3 12 L10.5 8 Z"
        fill="#fff" stroke="rgba(0,0,0,0.5)" strokeWidth="0.5" />
    </svg>
  ),
  // Carrier-based fighter — similar to stealth but compact
  'naval-air': (_, size = 22) => (
    <svg viewBox="0 0 24 24" width={size} height={size}>
      <path d="M12 3 L13.5 8.5 L20 11.5 L20 12.5 L13.5 11 L13.5 17 L15.5 19 L15.5 20 L12 18.5 L8.5 20 L8.5 19 L10.5 17 L10.5 11 L4 12.5 L4 11.5 L10.5 8.5 Z"
        fill="#fff" stroke="rgba(0,0,0,0.5)" strokeWidth="0.5" />
    </svg>
  ),
  // Ballistic missile — tall pointed rocket with exhaust
  'ballistic-retaliation': (_, size = 24) => (
    <svg viewBox="0 0 24 24" width={size} height={size}>
      <path d="M12 2 L14 10 L14 16 L16 19 L16 20 L12 18 L8 20 L8 19 L10 16 L10 10 Z"
        fill="#fff" stroke="rgba(0,0,0,0.5)" strokeWidth="0.5" />
      <ellipse cx="12" cy="21" rx="2.5" ry="1.5" fill="rgba(255,160,50,0.7)" />
      <ellipse cx="12" cy="22" rx="1.5" ry="1" fill="rgba(255,220,100,0.5)" />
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
      <span className="conflict-live-ops-classified">TOP SECRET // SCI</span>
      <span className="conflict-live-ops-dot" />
      <span className="conflict-live-ops-text">LIVE &mdash; {opName.toUpperCase()}</span>
      <span className="conflict-live-ops-phase">PHASE: DEEP STRIKE</span>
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

/* ─── SITREP HUD ─── */
function SitrepHUD({ summary, infra, battles, liveNews, liveDataUpdated }) {
  if (!summary?.operationName) return null;
  const totalInfra = infra.length;
  const struck = infra.filter(i => i.status === 'struck' || i.status === 'destroyed').length;
  const adTotal = infra.filter(i => i.type === 'airdefense').length;
  const adDown = infra.filter(i => i.type === 'airdefense' && (i.status === 'destroyed' || i.status === 'struck')).length;
  const nukeHit = infra.filter(i => i.type === 'depot' && (i.status === 'struck' || i.status === 'destroyed')).length;
  const nukeTotal = infra.filter(i => i.type === 'depot').length;
  const liveCount = (liveNews || []).length;
  const hours = summary.hoursSince?.() || 0;
  const updatedAt = liveDataUpdated ? new Date(liveDataUpdated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : null;
  return (
    <div className="conflict-sitrep-hud">
      <div className="conflict-sitrep-title">SITREP</div>
      <div className="conflict-sitrep-row"><span className="conflict-sitrep-label">TARGETS HIT</span><span className="conflict-sitrep-value">{struck}/{totalInfra}</span></div>
      <div className="conflict-sitrep-row"><span className="conflict-sitrep-label">IADS DEGRADED</span><span className="conflict-sitrep-value conflict-sitrep-value--warn">{adDown}/{adTotal}</span></div>
      <div className="conflict-sitrep-row"><span className="conflict-sitrep-label">NUCLEAR SITES</span><span className="conflict-sitrep-value conflict-sitrep-value--crit">{nukeHit}/{nukeTotal}</span></div>
      <div className="conflict-sitrep-row"><span className="conflict-sitrep-label">ENGAGEMENTS</span><span className="conflict-sitrep-value">{battles.length}</span></div>
      <div className="conflict-sitrep-row"><span className="conflict-sitrep-label">SORTIES</span><span className="conflict-sitrep-value">{Math.floor(hours * 50)}+</span></div>
      <div className="conflict-sitrep-row"><span className="conflict-sitrep-label">THREATCON</span><span className="conflict-sitrep-value conflict-sitrep-value--crit">DELTA</span></div>
      <div className="conflict-sitrep-row"><span className="conflict-sitrep-label">OIL (BRT)</span><span className="conflict-sitrep-value conflict-sitrep-value--warn">$120+/bbl</span></div>
      {liveCount > 0 && (
        <div className="conflict-sitrep-row"><span className="conflict-sitrep-label">LIVE FEEDS</span><span className="conflict-sitrep-value">{liveCount}</span></div>
      )}
      {updatedAt && (
        <div className="conflict-sitrep-row conflict-sitrep-row--muted"><span className="conflict-sitrep-label">UPDATED</span><span className="conflict-sitrep-value conflict-sitrep-value--muted">{updatedAt}</span></div>
      )}
    </div>
  );
}

/* ─── THREATCON Panel ─── */
function ThreatConPanel({ summary }) {
  if (!summary?.operationName) return null;
  return (
    <div className="conflict-threatcon">
      <div className="conflict-threatcon-label">THREATCON</div>
      <div className="conflict-threatcon-level conflict-threatcon--delta">DELTA</div>
      <div className="conflict-threatcon-bar">
        <span className="conflict-threatcon-segment conflict-threatcon-segment--active" />
        <span className="conflict-threatcon-segment conflict-threatcon-segment--active" />
        <span className="conflict-threatcon-segment conflict-threatcon-segment--active" />
        <span className="conflict-threatcon-segment conflict-threatcon-segment--active" />
        <span className="conflict-threatcon-segment conflict-threatcon-segment--active" />
      </div>
      <div className="conflict-threatcon-desc">MAXIMUM — ATTACK IN PROGRESS</div>
    </div>
  );
}

/* ─── Phase Tracker ─── */
function PhaseTracker({ summary }) {
  if (!summary?.startDate) return null;
  const phases = [
    { id: 'sead', label: 'SEAD/DEAD', startH: 0, endH: 1.5 },
    { id: 'deep-strike', label: 'DEEP STRIKE', startH: 0.75, endH: null },
    { id: 'naval', label: 'NAVAL OPS', startH: 2, endH: null },
    { id: 'bda', label: 'BDA/RESTRIKE', startH: 3, endH: null },
  ];
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    const tick = () => setElapsed((Date.now() - summary.startDate.getTime()) / 3600000);
    tick();
    const id = setInterval(tick, 10000);
    return () => clearInterval(id);
  }, [summary.startDate]);
  return (
    <div className="conflict-phase-tracker">
      <div className="conflict-phase-tracker-title">OP PHASES</div>
      <div className="conflict-phase-tracker-phases">
        {phases.map((p, i) => {
          const active = elapsed >= p.startH && (p.endH === null || elapsed < p.endH);
          const complete = p.endH !== null && elapsed >= p.endH;
          return (
            <div key={p.id} className={`conflict-phase-tracker-phase ${active ? 'conflict-phase-tracker-phase--active' : ''} ${complete ? 'conflict-phase-tracker-phase--complete' : ''}`}>
              <span className="conflict-phase-tracker-phase-label">{p.label}</span>
              {i < phases.length - 1 && <span className="conflict-phase-tracker-arrow">&rsaquo;</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ─── Force Readiness Panel ─── */
function ForceReadiness({ infra, equipment }) {
  if (!equipment) return null;
  const adTotal = infra.filter(i => i.type === 'airdefense').length;
  const adDown = infra.filter(i => i.type === 'airdefense' && (i.status === 'destroyed' || i.status === 'struck')).length;
  const iadsPct = adTotal > 0 ? Math.round((adDown / adTotal) * 100) : 0;
  const coalitionAircraft = (equipment?.sideA?.deployed || [])
    .filter(e => /F-35|F-15|F-16|F\/A-18|B-2|B-1|B-52/.test(e.type))
    .reduce((sum, e) => sum + (typeof e.count === 'number' ? e.count : parseInt(e.count) || 0), 0);
  const missilesTotal = (equipment?.sideA?.deployed || [])
    .filter(e => /Tomahawk|JASSM|MOP/.test(e.type))
    .reduce((sum, e) => sum + (typeof e.count === 'number' ? e.count : parseInt(e.count) || 0), 0);
  return (
    <div className="conflict-force-readiness">
      <div className="conflict-force-readiness-title">FORCE STATUS</div>
      <div className="conflict-force-readiness-row"><span>A/C DEPLOYED</span><span>{coalitionAircraft}+</span></div>
      <div className="conflict-force-readiness-row"><span>MISSILES</span><span>{missilesTotal.toLocaleString()}+</span></div>
      <div className="conflict-force-readiness-row"><span>IADS SUPPR</span><span className="conflict-sitrep-value--crit">{iadsPct}%</span></div>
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

/* ─── Proxy Threat Marker ─── */
function ProxyThreatMarker({ threat }) {
  return (
    <div className={`conflict-proxy-marker conflict-proxy-marker--${threat.status}`} title={threat.note}>
      <svg viewBox="0 0 24 24" width="24" height="24">
        <path d="M12 2L22 20H2Z" fill="none" stroke={threat.status === 'active' ? '#ff4422' : '#ff9944'} strokeWidth="2.5" />
        <text x="12" y="17" textAnchor="middle" fill={threat.status === 'active' ? '#ff4422' : '#ff9944'} fontSize="12" fontWeight="900">!</text>
      </svg>
      <span className="conflict-proxy-marker-label">{threat.name}</span>
      {threat.subtitle && <span className="conflict-proxy-marker-subtitle">{threat.subtitle}</span>}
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

function GenericConflictOverlay({ visible, conflictData, showTroops = true, zoom = 2, onTroopClick, isMarkerVisible, showLegend = false, onLegendToggle, liveNews = [], liveEvents = null, liveDataUpdated = null }) {
  const [selectedBattle, setSelectedBattle] = useState(null);
  const [selectedTroop, setSelectedTroop] = useState(null);
  const [selectedInfra, setSelectedInfra] = useState(null);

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
    EXCLUSION_ZONES: exclusionZones = [],
    CAP_ORBITS: capOrbits = [],
    PROXY_THREATS: proxyThreats = [],
    CASUALTIES: casualties = null,
    EQUIPMENT: equipment = null,
    WAR_TIMELINE: warTimeline = [],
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

  const capOrbitGeoJSON = useMemo(() => {
    if (!capOrbits.length) return null;
    return {
      type: 'FeatureCollection',
      features: capOrbits.map((orbit) => {
        const circle = geoCircle()
          .center(orbit.center)
          .radius(orbit.radiusKm / 111.32)
          .precision(5);
        const ring = circle().coordinates[0];
        return {
          type: 'Feature',
          properties: { id: orbit.id, name: orbit.name, type: orbit.type },
          geometry: { type: 'LineString', coordinates: ring },
        };
      }),
    };
  }, [capOrbits]);

  const proxyThreatArcGeoJSON = useMemo(() => {
    if (!proxyThreats.length) return null;
    return {
      type: 'FeatureCollection',
      features: proxyThreats.filter(p => p.threatTarget).map((proxy) => {
        const interp = geoInterpolate([proxy.lon, proxy.lat], proxy.threatTarget);
        const coords = Array.from({ length: 20 }, (_, i) => interp(i / 19));
        return {
          type: 'Feature',
          properties: { id: proxy.id, status: proxy.status },
          geometry: { type: 'LineString', coordinates: coords },
        };
      }),
    };
  }, [proxyThreats]);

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

      {/* Attack vector great-circle arcs — smooth curved flight paths */}
      {attackVectorGeoJSON && (
        <Source id={`${conflictId}-attack-vectors`} type="geojson" data={attackVectorGeoJSON}>
          {/* Wide soft glow */}
          <Layer id={`${conflictId}-av-glow`} type="line"
            layout={{ visibility, 'line-cap': 'round', 'line-join': 'round' }}
            paint={{
              'line-color': ['match', ['get', 'type'], 'ballistic-retaliation', 'rgba(255, 60, 40, 0.08)', 'rgba(100, 180, 255, 0.08)'],
              'line-width': ['interpolate', ['linear'], ['zoom'], 2, 12, 5, 22, 8, 35],
              'line-blur': ['interpolate', ['linear'], ['zoom'], 2, 8, 5, 14, 8, 22],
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
              'line-width': ['interpolate', ['linear'], ['zoom'], 2, 1.5, 5, 2.5, 8, 4],
            }} />
          {/* Fine dashed overlay for directionality */}
          <Layer id={`${conflictId}-av-dash`} type="line"
            layout={{ visibility, 'line-cap': 'butt', 'line-join': 'round' }}
            paint={{
              'line-color': ['match', ['get', 'type'],
                'ballistic-retaliation', 'rgba(255, 100, 60, 0.5)',
                'cruise-missile', 'rgba(120, 210, 255, 0.45)',
                'stealth-strike', 'rgba(200, 230, 255, 0.40)',
                'bomber', 'rgba(160, 210, 255, 0.40)',
                'naval-air', 'rgba(100, 180, 255, 0.45)',
                'rgba(120, 200, 255, 0.40)'],
              'line-width': ['interpolate', ['linear'], ['zoom'], 2, 1, 5, 1.5, 8, 2],
              'line-dasharray': [4, 6],
              'line-opacity': 0.8,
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

      {/* Exclusion zones — maritime + no-fly */}
      {exclusionZoneGeoJSON && (
        <Source id={`${conflictId}-exclusion-zones`} type="geojson" data={exclusionZoneGeoJSON}>
          <Layer id={`${conflictId}-excl-maritime-fill`} type="fill"
            layout={{ visibility }}
            filter={['==', ['get', 'type'], 'maritime']}
            paint={{ 'fill-color': 'rgba(255, 30, 20, 0.05)', 'fill-outline-color': 'rgba(255, 30, 20, 0.3)' }} />
          <Layer id={`${conflictId}-excl-maritime-border`} type="line"
            layout={{ visibility }}
            filter={['==', ['get', 'type'], 'maritime']}
            paint={{ 'line-color': 'rgba(255, 30, 20, 0.4)', 'line-width': 1.5, 'line-dasharray': [8, 4] }} />
          <Layer id={`${conflictId}-excl-nofly-fill`} type="fill"
            layout={{ visibility }}
            filter={['==', ['get', 'type'], 'nofly']}
            paint={{ 'fill-color': 'rgba(60, 120, 255, 0.03)', 'fill-outline-color': 'rgba(60, 120, 255, 0.2)' }} />
          <Layer id={`${conflictId}-excl-nofly-border`} type="line"
            layout={{ visibility }}
            filter={['==', ['get', 'type'], 'nofly']}
            paint={{ 'line-color': 'rgba(60, 120, 255, 0.3)', 'line-width': 1, 'line-dasharray': [4, 8] }} />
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

      {/* CAP orbit patterns — dashed circles for AWACS, tankers, ISR */}
      {capOrbitGeoJSON && zoom >= 4 && (
        <Source id={`${conflictId}-cap-orbits`} type="geojson" data={capOrbitGeoJSON}>
          <Layer id={`${conflictId}-cap-orbit-line`} type="line"
            layout={{ visibility, 'line-cap': 'round', 'line-join': 'round' }}
            paint={{
              'line-color': ['match', ['get', 'type'],
                'awacs', 'rgba(100, 255, 200, 0.35)',
                'tanker', 'rgba(255, 220, 100, 0.35)',
                'rgba(180, 220, 255, 0.3)'],
              'line-width': 1.5,
              'line-dasharray': [6, 4],
            }} />
        </Source>
      )}

      {/* CAP orbit labels */}
      {visible && zoom >= 5 && capOrbits.map((orbit) => (
        <Marker key={`cap-${orbit.id}`} longitude={orbit.center[0]} latitude={orbit.center[1]} anchor="center">
          <span className={`conflict-cap-label conflict-cap-label--${orbit.type}`}>{orbit.name}</span>
        </Marker>
      ))}

      {/* Proxy threat arcs — dashed lines from proxy positions to targets */}
      {proxyThreatArcGeoJSON && (
        <Source id={`${conflictId}-proxy-arcs`} type="geojson" data={proxyThreatArcGeoJSON}>
          <Layer id={`${conflictId}-proxy-arc-line`} type="line"
            layout={{ visibility, 'line-cap': 'round' }}
            paint={{
              'line-color': ['match', ['get', 'status'],
                'active', 'rgba(255, 80, 30, 0.35)',
                'rgba(255, 160, 60, 0.2)'],
              'line-width': 1.5,
              'line-dasharray': [4, 6],
            }} />
        </Source>
      )}

      {/* Proxy threat markers */}
      {visible && proxyThreats.map((proxy) => (
        <Marker key={`proxy-${proxy.id}`} longitude={proxy.lon} latitude={proxy.lat} anchor="center">
          <ProxyThreatMarker threat={proxy} />
        </Marker>
      ))}

      {/* Impact detonation rings at attack vector endpoints */}
      {visible && attackVectors.map((av) => {
        const endpoint = av.coordinates[av.coordinates.length - 1];
        return (
          <Marker key={`impact-${av.id}`} longitude={endpoint[0]} latitude={endpoint[1]} anchor="center">
            <div className="conflict-impact-ring-container">
              <div className="conflict-impact-ring conflict-impact-ring--1" />
              <div className="conflict-impact-ring conflict-impact-ring--2" />
              <div className="conflict-impact-ring conflict-impact-ring--3" />
            </div>
          </Marker>
        );
      })}

      {/* Attack vector — animated plane/missile/rocket icons traveling along arcs */}
      {visible && attackVectorArcs.map((av, avIdx) => {
        const pts = interpolateAlongPath(av.arcCoordinates, 3);
        const isRetaliation = av.type === 'ballistic-retaliation';
        const iconFn = AV_ICONS[av.type] || AV_ICONS['cruise-missile'];
        const cycleDuration = 5 + avIdx * 0.4;
        return pts.map((pt, ptIdx) => (
          <Marker key={`av-icon-${av.id}-${ptIdx}`} longitude={pt.lon} latitude={pt.lat} anchor="center">
            <div className={`conflict-av-traveler-icon ${isRetaliation ? 'conflict-av-traveler-icon--hostile' : ''}`}
              style={{
                '--traveler-duration': `${cycleDuration}s`,
                '--traveler-delay': `${(ptIdx / 3) * cycleDuration + avIdx * 0.9}s`,
                transform: `rotate(${pt.heading}deg)`,
              }}
              title={av.label}>
              {iconFn(null, 26)}
            </div>
          </Marker>
        ));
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

      {/* Major cities */}
      {visible && showDetail && cities.filter(c => mv(c.lon, c.lat)).map((c) => (
        <Marker key={c.id} longitude={c.lon} latitude={c.lat} anchor="left">
          <CityMarker city={c} sideAColor={sideAColor} sideBColor={sideBColor} />
        </Marker>
      ))}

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

      {/* LIVE OPERATIONS HUD — fixed top-right of map viewport */}
      {visible && summary.operationName && (
        <div className="conflict-hud-container">
          <LiveOpsBanner summary={summary} />
          <ThreatConPanel summary={summary} />
          <PhaseTracker summary={summary} />
          <SitrepHUD summary={summary} infra={infra} battles={battles} liveNews={liveNews} liveDataUpdated={liveDataUpdated} />
          <ForceReadiness infra={infra} equipment={equipment} />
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
