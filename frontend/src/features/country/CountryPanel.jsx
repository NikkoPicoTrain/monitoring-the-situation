/**
 * CountryPanel Component
 * Fixed right-side panel showing country information (like Polymarket panel)
 */

import { useState, useRef, useEffect, useMemo } from 'react';
import { feature } from 'topojson-client';
import { geoPath, geoMercator, geoCentroid, geoArea } from 'd3-geo';
import worldTopo from 'world-atlas/countries-50m.json';
import countriesList from 'world-countries';
import CAPITAL_COORDS from '../../capitalCoords';
import { SCOTUS_JUSTICES, SCOTUS_PENDING_CASES, SCOTUS_TERM, SCOTUS_COMPOSITION } from './scotusData';
import InlineMarkets from '../../components/InlineMarkets';
import { formatTimeForTimezone } from '../../services/timezoneMap';
import HolidayPanel from './HolidayPanel';
import { IdeologyBadge, StyleBadge } from '../leadership/leaderBadges.jsx';
import LeaderSummaryPopup from '../leadership/LeaderSummaryPopup';
import { getLeaderProfile } from '../leadership/leaderProfiles';
import './country.css';

const worldFeatures = feature(worldTopo, worldTopo.objects.countries).features;

/* Auto-scrolling news feed that pauses on hover and allows manual scroll */
function NewsFeedScroller({ items, countryName }) {
  const feedRef = useRef(null);
  const animRef = useRef(null);
  const pausedRef = useRef(false);
  const userScrollingRef = useRef(false);
  const userScrollTimer = useRef(null);

  useEffect(() => {
    const el = feedRef.current;
    if (!el || !items || items.length < 4) return;

    const speed = 0.5;
    let pos = el.scrollTop;

    function tick() {
      if (!pausedRef.current && !userScrollingRef.current && el) {
        pos += speed;
        const halfHeight = el.scrollHeight / 2;
        if (halfHeight > 0 && pos >= halfHeight) {
          pos -= halfHeight;
        }
        el.scrollTop = pos;
      }
      animRef.current = requestAnimationFrame(tick);
    }

    // When user manually scrolls, pause auto-scroll briefly
    const onWheel = () => {
      userScrollingRef.current = true;
      clearTimeout(userScrollTimer.current);
      userScrollTimer.current = setTimeout(() => {
        userScrollingRef.current = false;
        pos = el.scrollTop;
      }, 3000);
    };

    el.addEventListener('wheel', onWheel, { passive: true });
    animRef.current = requestAnimationFrame(tick);

    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
      clearTimeout(userScrollTimer.current);
      el.removeEventListener('wheel', onWheel);
    };
  }, [items]);

  const handleEnter = () => { pausedRef.current = true; };
  const handleLeave = () => { pausedRef.current = false; userScrollingRef.current = false; };

  if (!items || items.length === 0) {
    return (
      <div className="cp-news-feed">
        <div className="cp-news-empty">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.3"><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2" /></svg>
          <span>No recent news for {countryName}</span>
        </div>
      </div>
    );
  }

  const renderItem = (item, i, keyPrefix = '') => (
    <a key={`${keyPrefix}${item.id || i}`} href={item.url} target="_blank" rel="noopener noreferrer" className="cp-news-item">
      <div className="cp-news-item-source">{item.source?.name || item.source}</div>
      <div className="cp-news-item-title">{item.title}</div>
      <div className="cp-news-item-time">{item.publishedAt ? new Date(item.publishedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}</div>
    </a>
  );

  const shouldLoop = items.length >= 4;

  return (
    <div
      className="cp-news-feed cp-news-feed--autoscroll"
      ref={feedRef}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
    >
      {items.map((item, i) => renderItem(item, i, 'a-'))}
      {shouldLoop && items.map((item, i) => renderItem(item, i, 'b-'))}
    </div>
  );
}

function getNumericCodeFromAlpha2(alpha2) {
  const c = countriesList.find(x => x.cca2 === alpha2);
  return c ? c.ccn3 : null;
}

/* Schematic pointer line — angled line from origin to a label position */
function SchematicPointer({ x1, y1, bendX, bendY, x2, y2, label, sublabel, side = 'right', color = 'var(--color-accent, #49c6ff)' }) {
  const textAnchor = side === 'right' ? 'start' : 'end';
  const labelOffset = side === 'right' ? 6 : -6;
  return (
    <g className="cp-schematic-pointer">
      {/* Dot at origin */}
      <circle cx={x1} cy={y1} r="3" fill={color} opacity="0.8" />
      <circle cx={x1} cy={y1} r="6" fill={color} opacity="0.15" />
      {/* Line from origin to bend */}
      <line x1={x1} y1={y1} x2={bendX} y2={bendY} stroke={color} strokeWidth="1" opacity="0.5" />
      {/* Line from bend to end (horizontal) */}
      <line x1={bendX} y1={bendY} x2={x2} y2={y2} stroke={color} strokeWidth="1" opacity="0.5" />
      {/* Small tick at end */}
      <line x1={x2} y1={y2 - 4} x2={x2} y2={y2 + 4} stroke={color} strokeWidth="1" opacity="0.4" />
      {/* Label at bend */}
      <text x={bendX + labelOffset} y={bendY - 5} fill={color} fontSize="9" fontWeight="700" textAnchor={textAnchor} letterSpacing="1.2" fontFamily="inherit" textTransform="uppercase" opacity="0.9">
        {label}
      </text>
      {sublabel && (
        <text x={bendX + labelOffset} y={bendY + 8} fill="rgba(255,255,255,0.6)" fontSize="11" textAnchor={textAnchor} fontFamily="inherit">
          {sublabel}
        </text>
      )}
    </g>
  );
}

/* Large country shape SVG with schematic pointer annotations */
function CountrySchematic({ countryCode, data, capitalName, minimal = false }) {
  const numCode = getNumericCodeFromAlpha2(countryCode);
  const countryFeature = useMemo(
    () => worldFeatures.find(f => f.id === numCode),
    [numCode]
  );

  // For countries with non-contiguous territories (USA, France, etc.),
  // focus on the main landmass cluster so it doesn't appear tiny
  const displayFeature = useMemo(() => {
    if (!countryFeature) return null;
    const geom = countryFeature.geometry;
    if (geom.type !== 'MultiPolygon' || geom.coordinates.length <= 1) return countryFeature;

    // Measure each polygon's geographic area
    const polys = geom.coordinates.map((coords, i) => ({
      idx: i,
      coords,
      area: geoArea({ type: 'Polygon', coordinates: coords }),
    }));
    polys.sort((a, b) => b.area - a.area);

    // Keep the largest polygon and any polygon whose centroid is within a reasonable
    // distance of the largest polygon's centroid (to keep nearby islands/territories)
    const mainPoly = polys[0];
    const mainCentroid = geoCentroid({ type: 'Polygon', coordinates: mainPoly.coords });
    // USA needs a wider threshold to include Alaska & Hawaii
    const threshold = countryCode === 'US' ? 80 : 30;

    const keptCoords = polys.filter(p => {
      if (p.idx === mainPoly.idx) return true;
      const c = geoCentroid({ type: 'Polygon', coordinates: p.coords });
      const dist = Math.sqrt((c[0] - mainCentroid[0]) ** 2 + (c[1] - mainCentroid[1]) ** 2);
      return dist < threshold;
    }).map(p => p.coords);

    if (keptCoords.length === geom.coordinates.length) return countryFeature;
    return {
      ...countryFeature,
      geometry: { type: 'MultiPolygon', coordinates: keptCoords },
    };
  }, [countryFeature]);

  if (!displayFeature) return null;

  const width = 800;
  const height = 600;
  const pad = minimal ? 30 : 80;
  const centroid = geoCentroid(displayFeature);
  const projectionFit = geoMercator().fitExtent(
    [[pad, pad], [width - pad, height - pad]],
    displayFeature
  );
  const pathGen = geoPath(projectionFit);
  const pathD = pathGen(displayFeature);
  const accentColor = 'var(--color-accent, #49c6ff)';

  /* Find capital position on the map */
  const capitalCoords = numCode && CAPITAL_COORDS[numCode];
  const capitalPx = capitalCoords ? projectionFit([capitalCoords[1], capitalCoords[0]]) : null;
  const centroidPx = projectionFit(centroid);

  /* Generate pointer positions around the shape */
  const pointers = [];

  /* Capital pointer — route to nearest side based on capital position */
  if (capitalPx && capitalName) {
    const goLeft = capitalPx[0] < width / 2;
    pointers.push({
      key: 'capital',
      x1: capitalPx[0], y1: capitalPx[1],
      bendX: goLeft ? 100 : width - 100, bendY: capitalPx[1] - 30,
      x2: goLeft ? 40 : width - 40, y2: capitalPx[1] - 30,
      label: 'CAPITAL', sublabel: capitalName, side: goLeft ? 'left' : 'right',
    });
  }

  /* Leader pointer — from top of country to upper-left (hidden in minimal mode) */
  if (!minimal && data?.leader && data.leader !== 'Unavailable' && data.leader !== 'Loading...') {
    const topY = Math.max(40, centroidPx[1] - 80);
    pointers.push({
      key: 'leader',
      x1: centroidPx[0] - 30, y1: topY,
      bendX: 50, bendY: topY - 40,
      x2: 10, y2: topY - 40,
      label: data.leaderTitle || 'LEADER', sublabel: data.leader, side: 'right',
    });
  }

  /* Population pointer — from bottom of country to lower-right (hidden in minimal mode) */
  if (!minimal && data?.population && data.population !== 'Loading...') {
    const botY = Math.min(height - 40, centroidPx[1] + 80);
    pointers.push({
      key: 'population',
      x1: centroidPx[0] + 40, y1: botY,
      bendX: width - 100, bendY: botY + 30,
      x2: width - 40, y2: botY + 30,
      label: 'POPULATION', sublabel: data.population, side: 'right',
    });
  }

  /* Currency pointer — from left of country to lower-left (hidden in minimal mode) */
  if (!minimal && data?.currency) {
    const leftY = Math.min(height - 60, centroidPx[1] + 30);
    pointers.push({
      key: 'currency',
      x1: centroidPx[0] - 60, y1: leftY,
      bendX: 50, bendY: leftY + 40,
      x2: 10, y2: leftY + 40,
      label: 'CURRENCY', sublabel: `${data.currency.name} (${data.currency.symbol})`, side: 'right',
    });
  }

  /* Region pointer — from upper-right (hidden in minimal mode) */
  if (!minimal && data?.region) {
    const ury = Math.max(30, centroidPx[1] - 50);
    pointers.push({
      key: 'region',
      x1: centroidPx[0] + 50, y1: ury,
      bendX: width - 100, bendY: ury - 30,
      x2: width - 40, y2: ury - 30,
      label: 'REGION', sublabel: data.subregion || data.region, side: 'right',
    });
  }

  return (
    <div className="cp-schematic">
      <svg viewBox={`0 0 ${width} ${height}`} className="cp-schematic-svg" preserveAspectRatio="xMidYMid meet">
        <defs>
          <radialGradient id={`cp-glow-lg-${countryCode}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={accentColor} stopOpacity="0.15" />
            <stop offset="100%" stopColor={accentColor} stopOpacity="0" />
          </radialGradient>
          <filter id={`cp-shadow-lg-${countryCode}`}>
            <feDropShadow dx="0" dy="2" stdDeviation="6" floodColor={accentColor} floodOpacity="0.3" />
          </filter>
        </defs>

        {/* Background glow */}
        <ellipse cx={centroidPx[0]} cy={centroidPx[1]} rx="200" ry="160" fill={`url(#cp-glow-lg-${countryCode})`} />

        {/* Country shape */}
        <path d={pathD} fill={accentColor} fillOpacity="0.08" stroke={accentColor} strokeWidth="1.5" filter={`url(#cp-shadow-lg-${countryCode})`} />
        <path d={pathD} fill="none" stroke={accentColor} strokeWidth="0.5" strokeOpacity="0.4" />

        {/* Capital marker star */}
        {capitalPx && (
          <g>
            <circle cx={capitalPx[0]} cy={capitalPx[1]} r="2.5" fill="#fff" opacity="0.9" />
            <circle cx={capitalPx[0]} cy={capitalPx[1]} r="6" fill="none" stroke="#fff" strokeWidth="0.8" opacity="0.4" />
          </g>
        )}

        {/* Schematic pointer lines */}
        {pointers.map(p => (
          <SchematicPointer key={p.key} {...p} color={accentColor} />
        ))}
      </svg>
    </div>
  );
}

/**
 * Get formatted local time and timezone abbreviation.
 * Uses IANA timezone (via Intl API) when available for accurate DST-aware time.
 * Falls back to manual UTC offset calculation for entries without IANA data.
 */
function getLocalTimeDisplay(ianaTimezone, utcOffsetString) {
  // Prefer IANA timezone — gives correct DST-aware time + abbreviation
  if (ianaTimezone) {
    const result = formatTimeForTimezone(ianaTimezone);
    if (result) return result;
  }
  // Fallback: manual offset calculation
  const offset = parseOffsetFromTimezone(utcOffsetString);
  const now = new Date();
  const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
  const targetTime = new Date(utc + (3600000 * offset));
  const hours = targetTime.getHours();
  const minutes = targetTime.getMinutes().toString().padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 || 12;
  return { time: `${displayHours}:${minutes} ${ampm}`, abbr: utcOffsetString || 'UTC' };
}

function parseOffsetFromTimezone(tzString) {
  if (!tzString) return 0;
  // Handle "UTC+HH:MM", "UTC-HH:MM", "UTC+H", "UTC-H", "UTC"
  const utcMatch = tzString.match(/UTC([+-])(\d{1,2})(?::(\d{2}))?/);
  if (utcMatch) {
    const sign = utcMatch[1] === '-' ? -1 : 1;
    const hours = parseInt(utcMatch[2], 10);
    const minutes = parseInt(utcMatch[3] || '0', 10);
    return sign * (hours + minutes / 60);
  }
  // Bare "UTC" with no offset
  if (/^UTC$/i.test(tzString.trim())) return 0;
  // Fallback: try to extract a plain number (e.g. "+5", "-3.5")
  const numMatch = tzString.match(/([-+]?\d+(?:\.\d+)?)/);
  if (numMatch) {
    const val = parseFloat(numMatch[1]);
    return Number.isFinite(val) ? val : 0;
  }
  return 0;
}

function displayTemp(celsius, unit) {
  if (celsius == null) return '--';
  if (unit === 'F') return `${Math.round(celsius * 9 / 5 + 32)}°F`;
  return `${celsius}°C`;
}

function formatArea(area) {
  if (!area) return null;
  if (area >= 1_000_000) return `${(area / 1_000_000).toFixed(2)}M km²`;
  return `${area.toLocaleString()} km²`;
}

function formatPopDensity(pop, area) {
  if (!pop || !area) return null;
  const density = pop / area;
  if (density >= 1000) return `${(density / 1000).toFixed(1)}k/km²`;
  return `${Math.round(density)}/km²`;
}

/* ── Live-ticking number component ── */
function TickingNumber({ value, decimals = 2, prefix = '', suffix = '', className = '' }) {
  const prevRef = useRef(value);
  const [flash, setFlash] = useState('');
  const timerRef = useRef(null);

  useEffect(() => {
    const prev = prevRef.current;
    prevRef.current = value;
    if (prev == null || value == null || prev === value) return;
    setFlash(value > prev ? 'tick-up' : 'tick-down');
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setFlash(''), 1200);
    return () => clearTimeout(timerRef.current);
  }, [value]);

  if (value == null || !Number.isFinite(Number(value))) {
    return <span className={`cp-tick-num ${className}`}>--</span>;
  }

  return (
    <span className={`cp-tick-num ${flash} ${className}`}>
      {prefix}{Number(value).toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}{suffix}
    </span>
  );
}

/* ── Helpers ── */

function formatDateLabel(dateStr) {
  const [y, m] = dateStr.split('-');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[parseInt(m, 10) - 1]} '${y.slice(2)}`;
}

function daysUntil(dateStr) {
  if (!dateStr) return null;
  const diff = new Date(dateStr) - new Date();
  return Math.max(0, Math.ceil(diff / 86400000));
}

function formatCountdown(dateStr) {
  const days = daysUntil(dateStr);
  if (days == null) return null;
  if (days === 0) return 'Today';
  const years = Math.floor(days / 365);
  const months = Math.floor((days % 365) / 30);
  const d = days % 30;
  const parts = [];
  if (years) parts.push(`${years}y`);
  if (months) parts.push(`${months}mo`);
  if (d && !years) parts.push(`${d}d`);
  return parts.join(' ') || '< 1d';
}

/* ── SVG approval chart ── */

function ApprovalChart({ history }) {
  const [hover, setHover] = useState(null);

  const W = 296, H = 140, PAD_L = 28, PAD_R = 8, PAD_T = 14, PAD_B = 24;
  const chartW = W - PAD_L - PAD_R;
  const chartH = H - PAD_T - PAD_B;

  const { yMin, yMax, approvePoints, disapprovePoints, labels } = useMemo(() => {
    const allVals = history.flatMap(d => [d.approve, d.disapprove]);
    const lo = Math.max(0, Math.floor(Math.min(...allVals) / 5) * 5 - 5);
    const hi = Math.min(100, Math.ceil(Math.max(...allVals) / 5) * 5 + 5);
    const n = history.length;

    const toX = (i) => PAD_L + (i / Math.max(1, n - 1)) * chartW;
    const toY = (v) => PAD_T + (1 - (v - lo) / (hi - lo)) * chartH;

    return {
      yMin: lo,
      yMax: hi,
      approvePoints: history.map((d, i) => ({ x: toX(i), y: toY(d.approve), val: d.approve, date: d.date })),
      disapprovePoints: history.map((d, i) => ({ x: toX(i), y: toY(d.disapprove), val: d.disapprove, date: d.date })),
      labels: history.map((d, i) => ({ x: toX(i), label: formatDateLabel(d.date) })),
    };
  }, [history]);

  const makePath = (pts) => pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const approvePath = makePath(approvePoints);
  const disapprovePath = makePath(disapprovePoints);

  // Y-axis grid lines
  const yTicks = [];
  const step = yMax - yMin <= 30 ? 5 : 10;
  for (let v = yMin; v <= yMax; v += step) {
    const y = PAD_T + (1 - (v - yMin) / (yMax - yMin)) * chartH;
    yTicks.push({ y, label: `${v}%` });
  }

  // Show ~4 evenly-spaced X labels
  const xLabelIndices = [];
  const labelCount = Math.min(4, labels.length);
  for (let i = 0; i < labelCount; i++) {
    xLabelIndices.push(Math.round((i / Math.max(1, labelCount - 1)) * (labels.length - 1)));
  }

  const handleHover = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    let closest = 0;
    let closestDist = Infinity;
    approvePoints.forEach((p, i) => {
      const dist = Math.abs(p.x - mx);
      if (dist < closestDist) { closestDist = dist; closest = i; }
    });
    setHover(closest);
  };

  return (
    <svg
      className="cp-approval-chart"
      viewBox={`0 0 ${W} ${H}`}
      onMouseMove={handleHover}
      onMouseLeave={() => setHover(null)}
    >
      {/* Grid */}
      {yTicks.map((t, i) => (
        <g key={i}>
          <line x1={PAD_L} x2={W - PAD_R} y1={t.y} y2={t.y} stroke="rgba(255,255,255,0.06)" strokeWidth="0.5" />
          <text x={PAD_L - 4} y={t.y + 3} fill="rgba(255,255,255,0.3)" fontSize="8" textAnchor="end" fontFamily="inherit">{t.label}</text>
        </g>
      ))}

      {/* X labels */}
      {xLabelIndices.map(i => (
        <text key={i} x={labels[i].x} y={H - 4} fill="rgba(255,255,255,0.3)" fontSize="7.5" textAnchor="middle" fontFamily="inherit">
          {labels[i].label}
        </text>
      ))}

      {/* Disapprove line */}
      <path d={disapprovePath} fill="none" stroke="#ef4444" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" opacity="0.85" />
      {/* Approve line */}
      <path d={approvePath} fill="none" stroke="#22c55e" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" opacity="0.85" />

      {/* Dots at endpoints */}
      {approvePoints.length > 0 && (
        <>
          <circle cx={approvePoints[approvePoints.length - 1].x} cy={approvePoints[approvePoints.length - 1].y} r="3" fill="#22c55e" />
          <circle cx={disapprovePoints[disapprovePoints.length - 1].x} cy={disapprovePoints[disapprovePoints.length - 1].y} r="3" fill="#ef4444" />
        </>
      )}

      {/* Hover crosshair */}
      {hover != null && approvePoints[hover] && (
        <g>
          <line x1={approvePoints[hover].x} x2={approvePoints[hover].x} y1={PAD_T} y2={PAD_T + chartH} stroke="rgba(255,255,255,0.15)" strokeWidth="0.7" strokeDasharray="3,2" />
          <circle cx={approvePoints[hover].x} cy={approvePoints[hover].y} r="3.5" fill="#22c55e" stroke="rgba(0,0,0,0.4)" strokeWidth="1" />
          <circle cx={disapprovePoints[hover].x} cy={disapprovePoints[hover].y} r="3.5" fill="#ef4444" stroke="rgba(0,0,0,0.4)" strokeWidth="1" />

          {/* Tooltip */}
          <rect
            x={Math.min(approvePoints[hover].x - 38, W - PAD_R - 78)}
            y={Math.max(2, PAD_T - 13)}
            width="76" height="14" rx="3"
            fill="rgba(0,0,0,0.75)" stroke="rgba(255,255,255,0.12)" strokeWidth="0.5"
          />
          <text
            x={Math.min(approvePoints[hover].x, W - PAD_R - 40)}
            y={Math.max(11, PAD_T - 3)}
            fill="#eef2ff" fontSize="8" textAnchor="middle" fontFamily="inherit"
          >
            {formatDateLabel(approvePoints[hover].date)}
            {' \u2022 '}
            <tspan fill="#22c55e">{approvePoints[hover].val}%</tspan>
            {' / '}
            <tspan fill="#ef4444">{disapprovePoints[hover].val}%</tspan>
          </text>
        </g>
      )}
    </svg>
  );
}

/* ── Approval popup ── */

function ApprovalPopup({ countryName, leaderName, onClose, approval }) {
  const popupRef = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (popupRef.current && !popupRef.current.contains(e.target)) onClose();
    };
    const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, [onClose]);

  if (!approval) return null;

  const latest = approval.approvalHistory[approval.approvalHistory.length - 1];
  const net = latest.approve - latest.disapprove;

  return (
    <div className="cp-approval-popup" ref={popupRef}>
      <div className="cp-approval-popup-header">
        <span className="cp-approval-popup-title">Approval Rating</span>
        <button className="cp-close cp-approval-popup-close" onClick={onClose} aria-label="Close">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      {/* Current numbers */}
      <div className="cp-approval-current">
        <div className="cp-approval-stat">
          <span className="cp-approval-stat-val cp-approval-stat--approve">{latest.approve}%</span>
          <span className="cp-approval-stat-label">Approve</span>
        </div>
        <div className="cp-approval-stat">
          <span className="cp-approval-stat-val cp-approval-stat--disapprove">{latest.disapprove}%</span>
          <span className="cp-approval-stat-label">Disapprove</span>
        </div>
        <div className="cp-approval-stat">
          <span className={`cp-approval-stat-val ${net > 0 ? 'cp-approval-stat--approve' : net < 0 ? 'cp-approval-stat--disapprove' : ''}`}>
            {net > 0 ? '+' : ''}{net}
          </span>
          <span className="cp-approval-stat-label">Net</span>
        </div>
      </div>

      {/* Chart - show trend line only when we have enough data points */}
      {approval.approvalHistory.length >= 3 ? (
        <div className="cp-approval-chart-wrap">
          <ApprovalChart history={approval.approvalHistory} />
          <div className="cp-approval-legend">
            <span className="cp-approval-legend-item"><span className="cp-approval-dot cp-approval-dot--approve" /> Approve</span>
            <span className="cp-approval-legend-item"><span className="cp-approval-dot cp-approval-dot--disapprove" /> Disapprove</span>
          </div>
        </div>
      ) : (
        /* Simple horizontal bar for 1-2 data points (wiki-only countries) */
        <div className="cp-approval-bar-wrap">
          <div className="cp-approval-bar">
            <div className="cp-approval-bar-fill cp-approval-bar-fill--approve" style={{ width: `${latest.approve}%` }} />
            {latest.disapprove > 0 && (
              <div className="cp-approval-bar-fill cp-approval-bar-fill--disapprove" style={{ width: `${latest.disapprove}%` }} />
            )}
          </div>
          <div className="cp-approval-legend">
            <span className="cp-approval-legend-item"><span className="cp-approval-dot cp-approval-dot--approve" /> Approve</span>
            <span className="cp-approval-legend-item"><span className="cp-approval-dot cp-approval-dot--disapprove" /> Disapprove</span>
          </div>
        </div>
      )}

      {/* Political info — only show section when we have actual metadata */}
      {(approval.party || approval.governmentType || approval.inaugurated || approval.lastElection || approval.nextElection) && (
        <div className="cp-approval-info">
          {approval.party && (
            <div className="cp-detail-row">
              <span className="cp-detail-key">Party</span>
              <span className="cp-detail-val">{approval.party}</span>
            </div>
          )}
          {approval.governmentType && (
            <div className="cp-detail-row">
              <span className="cp-detail-key">System</span>
              <span className="cp-detail-val">{approval.governmentType}</span>
            </div>
          )}
          {approval.inaugurated && (
            <div className="cp-detail-row">
              <span className="cp-detail-key">Inaugurated</span>
              <span className="cp-detail-val">{new Date(approval.inaugurated).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
            </div>
          )}
          {approval.termNumber && (
            <div className="cp-detail-row">
              <span className="cp-detail-key">Term</span>
              <span className="cp-detail-val">
                {approval.termNumber}{approval.termLimit ? ` of ${approval.termLimit}` : ''}
                {approval.termLimit && approval.termNumber >= approval.termLimit ? ' (final)' : ''}
              </span>
            </div>
          )}
          {approval.lastElection && (
            <div className="cp-detail-row">
              <span className="cp-detail-key">Last Election</span>
              <span className="cp-detail-val">{new Date(approval.lastElection).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
            </div>
          )}
          {approval.nextElection && (
            <div className="cp-detail-row">
              <span className="cp-detail-key">Next Election</span>
              <span className="cp-detail-val">
                {new Date(approval.nextElection).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} <span className="cp-approval-countdown">({formatCountdown(approval.nextElection)})</span>
              </span>
            </div>
          )}
        </div>
      )}

      {approval.note && (
        <div className="cp-approval-note">{approval.note}</div>
      )}
      {approval.source === 'wikipedia' && approval.lastUpdated && (
        <div className="cp-approval-note" style={{ marginTop: 4, opacity: 0.6, fontSize: '0.7rem' }}>
          Live data via Wikipedia &middot; Updated {new Date(approval.lastUpdated).toLocaleDateString()}
        </div>
      )}
    </div>
  );
}

/* ── Economic data popup ── */

function EconIndicator({ label, value, unit, date, color }) {
  if (value == null) return null;
  const display = typeof value === 'number' ? (Number.isInteger(value) ? value : value.toFixed(1)) : value;
  return (
    <div className="cp-econ-indicator">
      <div className="cp-econ-indicator-header">
        <span className="cp-econ-indicator-label">{label}</span>
        {date && <span className="cp-econ-indicator-date">{date}</span>}
      </div>
      <div className="cp-econ-indicator-val" style={color ? { color } : undefined}>
        {display}{unit || ''}
      </div>
    </div>
  );
}

function EconomicPopup({ data, onClose, excludeRef }) {
  const popupRef = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (excludeRef?.current && excludeRef.current.contains(e.target)) return;
      if (popupRef.current && !popupRef.current.contains(e.target)) onClose();
    };
    const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, [onClose]);

  if (!data) return null;

  const rateColor = (v) => {
    if (v == null) return undefined;
    return v > 10 ? '#ef4444' : v > 5 ? '#f59e0b' : '#22c55e';
  };
  const gdpColor = (v) => {
    if (v == null) return undefined;
    return v > 0 ? '#22c55e' : '#ef4444';
  };

  return (
    <div className="cp-econ-popup" ref={popupRef}>
      <div className="cp-approval-popup-header">
        <span className="cp-approval-popup-title">Economic Indicators</span>
        <button className="cp-close cp-approval-popup-close" onClick={onClose} aria-label="Close">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      {/* Central bank & rates */}
      {data.centralBank && (
        <div className="cp-econ-section">
          <div className="cp-econ-section-title">{data.centralBank}</div>
          <div className="cp-econ-grid">
            {data.policyRate != null && (
              <EconIndicator
                label="Policy Rate"
                value={data.policyRate}
                unit="%"
                date={data.policyRateDate}
                color={rateColor(data.policyRate)}
              />
            )}
            {data.bondYield10Y != null && (
              <EconIndicator
                label="10Y Bond Yield"
                value={data.bondYield10Y}
                unit="%"
                date={data.bondYieldDate}
              />
            )}
          </div>
        </div>
      )}

      {/* Macro indicators */}
      <div className="cp-econ-section">
        <div className="cp-econ-section-title">Macro</div>
        <div className="cp-econ-grid">
          <EconIndicator
            label="Inflation (CPI)"
            value={data.inflation}
            unit="%"
            date={data.inflationDate}
            color={rateColor(data.inflation)}
          />
          <EconIndicator
            label="GDP Growth"
            value={data.gdpGrowth}
            unit="%"
            date={data.gdpDate}
            color={gdpColor(data.gdpGrowth)}
          />
          <EconIndicator
            label="Unemployment"
            value={data.unemployment}
            unit="%"
            date={data.unemploymentDate}
          />
          {data.debtToGdp != null && (
            <EconIndicator
              label="Debt/GDP"
              value={data.debtToGdp}
              unit="%"
              date={data.debtDate}
              color={data.debtToGdp > 100 ? '#ef4444' : data.debtToGdp > 60 ? '#f59e0b' : '#22c55e'}
            />
          )}
        </div>
      </div>

      {/* Credit & market */}
      {(data.creditRating || data.stockIndex) && (
        <div className="cp-econ-section">
          <div className="cp-econ-grid">
            {data.creditRating && (
              <EconIndicator label="Credit Rating" value={data.creditRating} />
            )}
            {data.stockIndex && (
              <EconIndicator label="Stock Index" value={data.stockIndex} />
            )}
          </div>
        </div>
      )}

      {data.note && (
        <div className="cp-approval-note">{data.note}</div>
      )}
      {data.liveSource === 'worldbank' && (
        <div className="cp-approval-note" style={{ marginTop: 4, opacity: 0.6, fontSize: '0.7rem' }}>
          Live macro data via World Bank API
        </div>
      )}
    </div>
  );
}

/* ── Supreme Court (SCOTUS) inline panel ── */

const LEAN_COLORS = { conservative: '#ef4444', liberal: '#3b82f6' };
const LEAN_LABELS = { conservative: 'Conservative', liberal: 'Liberal' };

function SCOTUSPanel({ onClose }) {
  const [expandedCase, setExpandedCase] = useState(null);

  return (
    <div className="cp-scotus-popup">
      <div className="cp-scotus-popup-header">
        <span className="cp-scotus-popup-title">Supreme Court — {SCOTUS_TERM} Term</span>
        <button className="cp-close cp-scotus-popup-close" onClick={onClose} aria-label="Close">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      {/* Composition bar */}
      <div className="cp-scotus-comp">
        <div className="cp-scotus-comp-bar">
          <div
            className="cp-scotus-comp-fill cp-scotus-comp-fill--con"
            style={{ width: `${(SCOTUS_COMPOSITION.conservative / 9) * 100}%` }}
          >
            {SCOTUS_COMPOSITION.conservative}
          </div>
          <div
            className="cp-scotus-comp-fill cp-scotus-comp-fill--lib"
            style={{ width: `${(SCOTUS_COMPOSITION.liberal / 9) * 100}%` }}
          >
            {SCOTUS_COMPOSITION.liberal}
          </div>
        </div>
        <div className="cp-scotus-comp-legend">
          <span><span className="cp-scotus-dot" style={{ background: LEAN_COLORS.conservative }} /> Conservative</span>
          <span><span className="cp-scotus-dot" style={{ background: LEAN_COLORS.liberal }} /> Liberal</span>
        </div>
      </div>

      {/* Justices grid */}
      <div className="cp-scotus-section-label">Current Justices</div>
      <div className="cp-scotus-justices">
        {SCOTUS_JUSTICES.map((j) => (
          <div key={j.name} className="cp-scotus-justice">
            <div className="cp-scotus-justice-lean" style={{ background: LEAN_COLORS[j.lean] }} />
            <div className="cp-scotus-justice-info">
              <div className="cp-scotus-justice-name">
                {j.name}
                {j.role === 'Chief Justice' && <span className="cp-scotus-chief">CJ</span>}
              </div>
              <div className="cp-scotus-justice-meta">
                {j.appointedBy} &middot; {j.year} &middot; {LEAN_LABELS[j.lean]}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pending cases */}
      <div className="cp-scotus-section-label">
        Pending Cases
        <span className="cp-scotus-case-count">{SCOTUS_PENDING_CASES.length}</span>
      </div>
      <div className="cp-scotus-cases">
        {SCOTUS_PENDING_CASES.map((c) => {
          const isOpen = expandedCase === c.id;
          return (
            <div key={c.id} className={`cp-scotus-case ${isOpen ? 'cp-scotus-case--open' : ''}`}>
              <button
                className="cp-scotus-case-header"
                onClick={() => setExpandedCase(isOpen ? null : c.id)}
              >
                <span className="cp-scotus-case-topic">{c.topic}</span>
                <span className="cp-scotus-case-name">{c.name}</span>
                <svg className={`cp-scotus-case-chevron ${isOpen ? 'cp-scotus-case-chevron--open' : ''}`}
                  width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                  strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>
              {isOpen && (
                <div className="cp-scotus-case-body">
                  <div className="cp-scotus-case-question">
                    <span className="cp-scotus-case-q-label">Question Presented</span>
                    {c.question}
                  </div>
                  <div className="cp-scotus-case-meta-row">
                    <span>Docket: {c.docket}</span>
                    {c.argued && <span>Argued: {new Date(c.argued).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>}
                    {!c.argued && <span>Not yet argued</span>}
                  </div>
                  <div className="cp-scotus-sides">
                    <div className="cp-scotus-side cp-scotus-side--pet">
                      <div className="cp-scotus-side-label">Petitioner — {c.petitioner.side}</div>
                      <div className="cp-scotus-side-text">{c.petitioner.argument}</div>
                    </div>
                    <div className="cp-scotus-side cp-scotus-side--resp">
                      <div className="cp-scotus-side-label">Respondent — {c.respondent.side}</div>
                      <div className="cp-scotus-side-text">{c.respondent.argument}</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <InlineMarkets
        require={['supreme court', 'scotus']}
        boost={['ruling', 'justice', 'overturn']}
        title="SCOTUS Markets"
        enabled={true}
        maxItems={4}
      />

      <div className="cp-scotus-footer">
        Data reflects the {SCOTUS_TERM} term. Decisions pending.
      </div>
    </div>
  );
}

/* ── Mini Sparkline for inline trend display ── */
function MiniSparkline({ values, width = 48, height = 16, color = '#4ecdc4' }) {
  if (!values || values.length < 2) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const pts = values.map((v, i) =>
    `${((i / (values.length - 1)) * width).toFixed(1)},${(height - ((v - min) / range) * (height - 2) - 1).toFixed(1)}`
  ).join(' ');
  return (
    <svg width={width} height={height} style={{ verticalAlign: 'middle', marginLeft: 4 }}>
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.2" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

/* ── Collapsible section for US gov data ── */
function CollapsibleGovSection({ title, icon, badge, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="cp-section">
      <button
        className="cp-gov-section-btn"
        onClick={() => setOpen(o => !o)}
      >
        {icon && <span className="cp-gov-section-icon">{icon}</span>}
        <span className="cp-gov-section-title">{title}</span>
        {badge && (
          <span className="cp-gov-section-badge">{badge}</span>
        )}
        <svg
          className="cp-gov-section-chevron"
          width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
          style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      {open && <div style={{ marginTop: 6 }}>{children}</div>}
    </div>
  );
}

/* ── Compact stat row for gov data ── */
function GovStatRow({ label, value, unit, change, trend, color }) {
  if (value == null) return null;
  const display = typeof value === 'number' ? (Number.isInteger(value) ? value.toLocaleString() : value.toFixed(2)) : value;
  const changeColor = change > 0 ? '#22c55e' : change < 0 ? '#ef4444' : 'var(--color-text-muted)';
  return (
    <div className="cp-gov-stat-row">
      <span className="cp-gov-stat-label">{label}</span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        {trend && <MiniSparkline values={trend} color={color || '#4ecdc4'} />}
        <span className="cp-gov-stat-value" style={color ? { color } : undefined}>
          {display}{unit || ''}
        </span>
        {change != null && (
          <span style={{ color: changeColor, fontSize: '0.65rem', fontWeight: 500 }}>
            {change > 0 ? '+' : ''}{typeof change === 'number' ? change.toFixed(2) : change}
          </span>
        )}
      </div>
    </div>
  );
}

/* ── Mini Yield Curve ── */
function MiniYieldCurve({ curve, inverted }) {
  if (!curve) return null;
  const maturities = ['1 Mo', '3 Mo', '6 Mo', '1 Yr', '2 Yr', '3 Yr', '5 Yr', '7 Yr', '10 Yr', '20 Yr', '30 Yr'];
  const values = maturities.map(m => curve[m]).filter(v => v != null);
  if (values.length < 3) return null;
  const W = 260, H = 50, PAD = 4;
  const min = Math.min(...values) - 0.1;
  const max = Math.max(...values) + 0.1;
  const pts = values.map((v, i) =>
    `${(PAD + (i / (values.length - 1)) * (W - PAD * 2)).toFixed(1)},${(PAD + (1 - (v - min) / (max - min)) * (H - PAD * 2)).toFixed(1)}`
  ).join(' ');
  return (
    <div style={{ margin: '6px 0' }}>
      <svg width={W} height={H} style={{ width: '100%', height: 'auto' }} viewBox={`0 0 ${W} ${H}`}>
        <polyline points={pts} fill="none" stroke={inverted ? '#ef4444' : '#4ecdc4'} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        {values.map((v, i) => (
          <circle key={i} cx={PAD + (i / (values.length - 1)) * (W - PAD * 2)} cy={PAD + (1 - (v - min) / (max - min)) * (H - PAD * 2)} r="2" fill={inverted ? '#ef4444' : '#4ecdc4'} opacity="0.7" />
        ))}
      </svg>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.6rem', color: 'rgba(255,255,255,0.35)', padding: '0 4px' }}>
        <span>1Mo</span><span>2Yr</span><span>10Yr</span><span>30Yr</span>
      </div>
    </div>
  );
}

/* ── Recession Gauge ── */
function RecessionGauge({ score, riskLevel }) {
  if (score == null) return null;
  const color = score >= 60 ? '#ff4444' : score >= 30 ? '#ffd700' : '#4ecdc4';
  return (
    <div style={{ margin: '4px 0' }}>
      <div style={{
        height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.06)',
        overflow: 'hidden', position: 'relative',
      }}>
        <div style={{
          width: `${Math.min(100, score)}%`, height: '100%', borderRadius: 4,
          background: `linear-gradient(90deg, #4ecdc4, ${color})`,
          transition: 'width 0.5s ease',
        }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 2, fontSize: '0.65rem' }}>
        <span style={{ color: 'rgba(255,255,255,0.4)' }}>Low</span>
        <span style={{ color, fontWeight: 600 }}>{score.toFixed(0)}% — {riskLevel}</span>
        <span style={{ color: 'rgba(255,255,255,0.4)' }}>High</span>
      </div>
    </div>
  );
}

export function CountryPanel({ data, onClose, weather, weatherLoading, tempUnit = 'F', currencyData, currencyLoading, approvalData, approvalLoading, economicData, economicLoading, marketData, marketLoading, fredData, fredLoading, blsData, blsLoading, treasuryData, treasuryLoading, censusData, censusLoading, energyData, energyLoading, recessionData, recessionLoading, countryNews = [], subdivisions = null, bottomToggle = null, leadershipData, onSubdivisionClick }) {
  const [leaderImgError, setLeaderImgError] = useState(false);
  const [newsColWidth, setNewsColWidth] = useState(300);
  const newsResizeRef = useRef(null);

  // Native DOM listener for news column resize handle
  useEffect(() => {
    const handle = newsResizeRef.current;
    if (!handle) return;
    const onMouseDown = (e) => {
      e.preventDefault();
      e.stopPropagation();
      const startX = e.clientX;
      const startW = newsColWidth;
      document.body.style.cursor = 'ew-resize';
      document.body.style.userSelect = 'none';
      const onMove = (ev) => {
        ev.preventDefault();
        const newW = startW + (ev.clientX - startX);
        setNewsColWidth(Math.max(150, Math.min(600, newW)));
      };
      const onUp = () => {
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
      };
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
    };
    handle.addEventListener('mousedown', onMouseDown, { capture: true });
    return () => handle.removeEventListener('mousedown', onMouseDown, { capture: true });
  });
  useEffect(() => { setLeaderImgError(false); }, [data?.name, data?.leaderPhoto]);
  const [showApproval, setShowApproval] = useState(false);
  const [showLeaderSummary, setShowLeaderSummary] = useState(false);
  const leaderProfile = useMemo(() => {
    // Static profiles provide instant ideology/style badges
    const staticProfile = getLeaderProfile(data?.cca2, data?.name);
    // API data enriches with influence, media activity, change risk
    const apiProfile = leadershipData?.leaders?.find(
      l => (data?.cca2 && l.iso2 === data.cca2) || (data?.name && l.country === data.name)
    );
    if (apiProfile && staticProfile) return { ...staticProfile, ...apiProfile };
    return apiProfile || staticProfile || null;
  }, [leadershipData, data?.cca2, data?.name]);
  const [showEconomic, setShowEconomic] = useState(false);
  const econBtnRef = useRef(null);
  const [showSCOTUS, setShowSCOTUS] = useState(false);
  const [showMarkets, setShowMarkets] = useState(false);
  /* Bottom toggle is now passed as prop from App (rendered in sidebar drawer) */
  const hasApproval = !!(approvalData && approvalData.approvalHistory?.length > 0);
  const hasMarkets = !!(marketData && (marketData.indices?.length > 0 || marketData.forex));

  // For US: merge live FRED/BLS data into economic popup so static values get overridden by live data
  const mergedEconomicData = useMemo(() => {
    if (!economicData) return economicData;
    if (data?.name !== 'United States') return economicData;
    const merged = { ...economicData };
    if (fredData?.summary) {
      if (fredData.summary.fedFundsRate != null) { merged.policyRate = fredData.summary.fedFundsRate; merged.policyRateDate = 'Live (FRED)'; }
      if (fredData.summary.cpiLatest != null) { merged.inflation = fredData.summary.cpiLatest; merged.inflationDate = 'Live (FRED)'; }
      if (fredData.summary.unemploymentRate != null) { merged.unemployment = fredData.summary.unemploymentRate; merged.unemploymentDate = 'Live (FRED)'; }
    }
    if (blsData?.summary) {
      if (blsData.summary.inflationRate != null) { merged.inflation = blsData.summary.inflationRate; merged.inflationDate = 'Live (BLS)'; }
      if (blsData.summary.unemploymentRate != null) { merged.unemployment = blsData.summary.unemploymentRate; merged.unemploymentDate = 'Live (BLS)'; }
    }
    if (treasuryData?.summary) {
      if (treasuryData.summary.tenYearYield != null) { merged.bondYield10Y = treasuryData.summary.tenYearYield; merged.bondYieldDate = 'Live (Treasury)'; }
    }
    if (treasuryData?.debt?.totalDebt != null) {
      merged.debtToGdp = null; // Will be shown in detail in Treasury section below
    }
    merged.liveSource = 'fred+bls+treasury';
    return merged;
  }, [economicData, fredData, blsData, treasuryData, data?.name]);

  const hasEconomic = !!(mergedEconomicData && (mergedEconomicData.policyRate != null || mergedEconomicData.inflation != null));

  // Live-ticking local time — updates every 30 seconds
  const [localTimeDisplay, setLocalTimeDisplay] = useState({ time: '--', abbr: '' });
  useEffect(() => {
    if (!data?.timezone && !data?.ianaTimezone) return;
    const update = () => setLocalTimeDisplay(getLocalTimeDisplay(data.ianaTimezone, data.timezone));
    update();
    const timer = setInterval(update, 30000);
    return () => clearInterval(timer);
  }, [data?.timezone, data?.ianaTimezone]);

  // Build static ticker items from all available country data
  const tickerItems = useMemo(() => {
    const items = [];
    if (marketData?.indices?.length) {
      marketData.indices.forEach(idx => {
        items.push({ sym: idx.symbol || idx.name?.split(' ')[0], val: idx.price?.toLocaleString(undefined, { maximumFractionDigits: 0 }), chg: idx.changePercent, type: 'index' });
      });
    }
    if (marketData?.topStocks?.length) {
      marketData.topStocks.forEach(s => {
        items.push({ sym: s.symbol?.split('.')[0], val: s.price?.toLocaleString(undefined, { maximumFractionDigits: 2 }), chg: s.changePercent, type: 'stock' });
      });
    }
    if (marketData?.commodities?.length) {
      marketData.commodities.forEach(c => {
        items.push({ sym: c.name, val: c.price != null ? `$${c.price.toLocaleString(undefined, { maximumFractionDigits: 2 })}` : null, chg: c.changePercent, type: 'commodity' });
      });
    }
    if (marketData?.bonds?.length) {
      marketData.bonds.forEach(b => {
        items.push({ sym: b.name || b.symbol, val: b.yield != null ? `${b.yield.toFixed(3)}%` : b.price?.toFixed(2), chg: b.changePercent, type: 'bond' });
      });
    }
    if (currencyData?.rate) {
      items.push({ sym: `USD/${currencyData.code || data?.currency?.code || ''}`, val: currencyData.rate?.toFixed(2), chg: currencyData.changePercent, type: 'fx' });
    }
    if (economicData) {
      if (economicData.gdpGrowth != null) items.push({ sym: 'GDP', val: `${economicData.gdpGrowth}%`, chg: economicData.gdpGrowth >= 0 ? economicData.gdpGrowth : economicData.gdpGrowth, type: 'econ' });
      if (economicData.inflation != null) items.push({ sym: 'CPI', val: `${economicData.inflation}%`, chg: null, type: 'econ' });
      if (economicData.unemployment != null) items.push({ sym: 'UNEMP', val: `${economicData.unemployment}%`, chg: null, type: 'econ' });
      if (economicData.policyRate != null) items.push({ sym: 'RATE', val: `${economicData.policyRate}%`, chg: null, type: 'econ' });
    }
    if (fredData?.summary) {
      const s = fredData.summary;
      if (s.realGdpGrowth != null && !economicData?.gdpGrowth) items.push({ sym: 'GDP', val: `${s.realGdpGrowth}%`, chg: s.realGdpGrowth, type: 'econ' });
    }
    if (treasuryData?.yields?.length) {
      treasuryData.yields.slice(0, 4).forEach(y => {
        items.push({ sym: y.label || y.maturity, val: `${y.yield?.toFixed(3)}%`, chg: y.change, type: 'bond' });
      });
    }
    return items;
  }, [marketData, currencyData, economicData, fredData, treasuryData, data?.currency?.code]);

  // Simulate live micro-fluctuations every second
  const [tickerFlicker, setTickerFlicker] = useState(0);
  useEffect(() => {
    if (tickerItems.length === 0) return;
    const iv = setInterval(() => setTickerFlicker(n => n + 1), 1000);
    return () => clearInterval(iv);
  }, [tickerItems.length]);

  if (!data) return null;

  const isScope = ['state', 'province', 'inState', 'ruOblast', 'ukNation'].includes(data.scope);
  const isEU = data.scope === 'eu';
  const bgImage = weather?.image?.url;

  return (
    <div className={`cp-panel ${isScope ? 'cp-panel--scope' : 'cp-panel--fullscreen'}`}>
      {/* Close button for scope (state) panels */}
      {isScope && (
        <button className="cp-scope-close-btn" onClick={onClose} aria-label="Close">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      )}
      {/* Top bar */}
      <div className="cp-topbar">
        <div className="cp-topbar-left">
          {data.flagUrl ? (
            <img className="cp-topbar-flag-img" src={data.flagUrl} alt={`${data.name} flag`} />
          ) : data.flag ? (
            <span className="cp-topbar-flag">{data.flag}</span>
          ) : null}
          <div>
            <h2 className="cp-topbar-title">{data.name}</h2>
            {data.officialName && data.officialName !== data.name && (
              <span className="cp-topbar-subtitle">{data.officialName}</span>
            )}
          </div>
          {data.cca2 && !isScope && <span className="cp-topbar-code">{data.cca2}</span>}
          {localTimeDisplay.time !== '--' && (
            <span className="cp-topbar-time">
              {localTimeDisplay.time}{localTimeDisplay.abbr ? ` ${localTimeDisplay.abbr}` : ''}
            </span>
          )}
        </div>
        {/* Ticker grid — centered in topbar */}
        {!isScope && tickerItems.length > 0 && (
          <div className="cp-live-ticker-grid" key={tickerFlicker}>
            {tickerItems.map((t, i) => {
              const jitter = (Math.random() - 0.5) * 0.04;
              const displayChg = t.chg != null ? t.chg + jitter : null;
              return (
                <div key={`${t.sym}-${i}`} className={`cp-live-tick ${displayChg != null ? (displayChg >= 0 ? 'up' : 'down') : ''}`}>
                  <span className="cp-live-tick-sym">{t.sym}</span>
                  <span className="cp-live-tick-val">{t.val}</span>
                  {displayChg != null && (
                    <span className={`cp-live-tick-chg ${displayChg >= 0 ? 'up' : 'down'}`}>
                      {displayChg >= 0 ? '▲' : '▼'} {Math.abs(displayChg).toFixed(2)}%
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="cp-fullscreen-body">
        {/* Left column: country news + mini rotating globe */}
        {!isScope && (
          <>
            <div className="cp-left-column" style={{ width: newsColWidth }}>
              {/* Country news feed */}
              <div className="cp-news-section">
                <div className="cp-news-header">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2" /><line x1="10" y1="6" x2="18" y2="6" /><line x1="10" y1="10" x2="18" y2="10" /><line x1="10" y1="14" x2="14" y2="14" /></svg>
                  <span className="cp-news-title">{data.name.toUpperCase()} NEWS</span>
                  {countryNews && <span className="cp-news-count">{countryNews.length}</span>}
                </div>
                <NewsFeedScroller items={countryNews} countryName={data.name} />
              </div>
            </div>
            <div className="cp-news-resize-handle" ref={newsResizeRef} />
          </>
        )}

        {/* Center: country schematic */}
        {data.cca2 && !isScope && (
          <div className="cp-schematic-area">
            <CountrySchematic countryCode={data.cca2} data={data} capitalName={data.capital} minimal />
          </div>
        )}

        {/* Right wrapper: scrollable detail panel */}
        <div className="cp-right-wrapper">
          <div className="cp-detail-panel">
          <div className="cp-content cp-content--dense">
        {/* State/Province leader + nickname */}
        {isScope && data.leader && (
          <div className="cp-section">
            <div className="cp-section-label">{data.leaderTitle || 'Leader'}</div>
            <div className="cp-leader-card">
              {data.leaderPhoto && !leaderImgError ? (
                <img
                  className="cp-leader-photo"
                  src={data.leaderPhoto}
                  alt={data.leader}
                  onError={() => setLeaderImgError(true)}
                />
              ) : (
                <div className="cp-leader-photo cp-leader-photo--placeholder">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                </div>
              )}
              <div className="cp-leader-info">
                <div className="cp-leader-name">{data.leader}</div>
                <div className="cp-leader-title">
                  {data.leaderTitle || 'Governor'}
                  {data.leaderParty && (
                    <span className={`cp-party-badge cp-party-badge--${data.leaderParty === 'D' ? 'dem' : data.leaderParty === 'R' ? 'rep' : 'other'}`}>
                      {data.leaderParty}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Country leader section */}
        {!isScope && data.leader && data.leader !== 'Unavailable' && data.leader !== 'Loading...' && (
          <div className="cp-section">
            <div className="cp-section-label">Head of State / Government</div>
            <div className="cp-leader-card">
              <button
                className="cp-leader-portrait-btn"
                onClick={() => leaderProfile && setShowLeaderSummary(prev => !prev)}
                style={{ cursor: leaderProfile ? 'pointer' : 'default' }}
                aria-label={leaderProfile ? 'View leader profile' : undefined}
                title={leaderProfile ? 'View leader profile' : undefined}
              >
                {data.leaderPhoto && !leaderImgError ? (
                  <img
                    className="cp-leader-photo"
                    src={data.leaderPhoto}
                    alt={data.leader}
                    onError={() => setLeaderImgError(true)}
                  />
                ) : (
                  <div className="cp-leader-photo cp-leader-photo--placeholder">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                  </div>
                )}
              </button>
              <div className="cp-leader-info">
                <div className="cp-leader-name">{data.leader}</div>
                {data.leaderTitle && <div className="cp-leader-title">{data.leaderTitle}</div>}
                {leaderProfile && (
                  <div style={{ display: 'flex', gap: '4px', marginTop: '4px', flexWrap: 'wrap' }}>
                    <IdeologyBadge ideology={leaderProfile.ideology} />
                    <StyleBadge style={leaderProfile.style} />
                  </div>
                )}
              </div>
              {hasApproval && (
                <button
                  className="cp-approval-btn"
                  onClick={() => setShowApproval(prev => !prev)}
                  aria-label="View approval rating"
                  title="Approval rating"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                  </svg>
                </button>
              )}
            </div>
            {showLeaderSummary && leaderProfile && (
              <LeaderSummaryPopup
                leader={leaderProfile}
                onClose={() => setShowLeaderSummary(false)}
              />
            )}
            {showApproval && hasApproval && (
              <ApprovalPopup
                countryName={data.name}
                leaderName={data.leader}
                onClose={() => setShowApproval(false)}
                approval={approvalData}
              />
            )}
          </div>
        )}
        {!isScope && data.leader === 'Loading...' && (
          <div className="cp-section">
            <div className="cp-section-label">Head of State / Government</div>
            <div className="cp-loading-line" />
          </div>
        )}

        {/* SCOTUS — US only */}
        {!isScope && data.name === 'United States' && (
          <div className="cp-section">
            {!showSCOTUS ? (
              <button className="cp-scotus-btn" onClick={() => setShowSCOTUS(true)}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 21h18M4 18h16M5 18V9M19 18V9M9 18V9M15 18V9M12 2L2 9h20L12 2z" />
                </svg>
                <span>Supreme Court ({SCOTUS_TERM})</span>
                <span className="cp-scotus-btn-badge">{SCOTUS_COMPOSITION.conservative}-{SCOTUS_COMPOSITION.liberal}</span>
              </button>
            ) : (
              <SCOTUSPanel onClose={() => setShowSCOTUS(false)} />
            )}
          </div>
        )}

        {/* Currency section */}
        {!isScope && data.currency && (
          <div className="cp-section">
            <div className="cp-section-label">Currency</div>
            <div className="cp-currency-card">
              <div className="cp-currency-main">
                <span className="cp-currency-symbol">{data.currency.symbol}</span>
                <div>
                  <div className="cp-currency-name">{data.currency.name}</div>
                  <div className="cp-currency-code">{data.currency.code}</div>
                </div>
              </div>
              {currencyLoading && !currencyData && (
                <div className="cp-currency-rate">
                  <div className="cp-loading-line cp-loading-line--small" />
                </div>
              )}
              {currencyData && (
                <div className="cp-currency-rate">
                  <div className="cp-currency-rate-value">
                    1 USD = {currencyData.rate.toFixed(2)} {currencyData.code}
                  </div>
                  <div className={`cp-currency-ytd ${currencyData.ytdChange > 0 ? 'positive' : currencyData.ytdChange < 0 ? 'negative' : ''}`}>
                    {currencyData.ytdChange > 0 ? '+' : ''}{currencyData.ytdChange.toFixed(2)}% YTD vs USD
                  </div>
                </div>
              )}
              {!currencyLoading && !currencyData && data.currency.code !== 'USD' && (
                <div className="cp-currency-rate">
                  <div className="cp-currency-rate-value cp-muted">Rate unavailable</div>
                </div>
              )}
              {data.currency.code === 'USD' && (
                <div className="cp-currency-rate">
                  <div className="cp-currency-rate-value">Base currency</div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Economic indicators button */}
        {!isScope && hasEconomic && (
          <div className="cp-section">
            <button
              ref={econBtnRef}
              className="cp-econ-btn"
              onClick={() => setShowEconomic(!showEconomic)}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="20" x2="12" y2="10" />
                <line x1="18" y1="20" x2="18" y2="4" />
                <line x1="6" y1="20" x2="6" y2="16" />
              </svg>
              Economic Indicators
              {economicLoading && <span className="cp-econ-loading">Loading...</span>}
            </button>
            {showEconomic && mergedEconomicData && (
              <EconomicPopup data={mergedEconomicData} onClose={() => setShowEconomic(false)} excludeRef={econBtnRef} />
            )}
          </div>
        )}
        {!isScope && economicLoading && !economicData && (
          <div className="cp-section">
            <div className="cp-loading-line" />
          </div>
        )}

        {/* Markets section (stock indices, top stocks, bonds, vol, credit, commodities, forex) */}
        {!isScope && hasMarkets && (
          <div className="cp-section">
            <button
              className="cp-markets-btn"
              onClick={() => setShowMarkets(!showMarkets)}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
              </svg>
              Financial Markets
              {marketData.indices?.length > 0 && (
                <span className="cp-markets-badge">
                  {marketData.indices[0].marketState === 'REGULAR' ? 'LIVE' : marketData.indices[0].marketState === 'PRE' ? 'PRE' : 'CLOSED'}
                </span>
              )}
              <span className="cp-markets-tick-dot" />
            </button>
            {showMarkets && (
              <div className="cp-markets-popup">
                {/* Stock indices */}
                {marketData.indices?.length > 0 && (
                  <div className="cp-markets-section">
                    <div className="cp-econ-section-title">Stock Indices</div>
                    <div className="cp-markets-indices">
                      {marketData.indices.map((idx) => (
                        <div key={idx.symbol} className="cp-market-index-card">
                          <div className="cp-market-index-header">
                            <div className="cp-market-index-name">{idx.name}</div>
                            <div className="cp-market-index-exchange">{idx.exchange}</div>
                          </div>
                          <div className="cp-market-index-data">
                            <TickingNumber value={idx.price} decimals={2} key={`${idx.symbol}-p`} />
                            {idx.change != null && (
                              <span className={`cp-market-index-change ${idx.change >= 0 ? 'positive' : 'negative'}`}>
                                {idx.change >= 0 ? '+' : ''}{idx.change.toFixed(2)}
                                {idx.changePercent != null && (
                                  <> ({idx.changePercent >= 0 ? '+' : ''}{idx.changePercent.toFixed(2)}%)</>
                                )}
                              </span>
                            )}
                          </div>
                          {(idx.dayHigh != null || idx.dayLow != null) && (
                            <div className="cp-market-index-range">
                              <span className="cp-market-range-label">Day Range</span>
                              <span className="cp-market-range-val">
                                {idx.dayLow?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) ?? '--'}
                                {' \u2014 '}
                                {idx.dayHigh?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) ?? '--'}
                              </span>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Sovereign Bond Yields */}
                {marketData.bonds?.length > 0 && (
                  <div className="cp-markets-section">
                    <div className="cp-econ-section-title">
                      Sovereign Bond Yields
                      {marketData.yieldSpreads && (
                        <span className="cp-econ-section-note">
                          {' \u2014 '}10Y-2Y: <span className={marketData.yieldSpreads['10Y-2Y'] < 0 ? 'negative' : 'positive'}>
                            {marketData.yieldSpreads['10Y-2Y'] >= 0 ? '+' : ''}{marketData.yieldSpreads['10Y-2Y']}%
                          </span>
                          {marketData.yieldSpreads['10Y-2Y'] < 0 && <span className="cp-yield-inverted"> INVERTED</span>}
                        </span>
                      )}
                    </div>
                    <div className="cp-bonds-grid">
                      {marketData.bonds.map((b) => (
                        <div key={b.symbol} className="cp-bond-row">
                          <span className="cp-bond-maturity">{b.maturity}</span>
                          <span className="cp-bond-name">{b.name}</span>
                          <TickingNumber value={b.yield} decimals={3} suffix="%" key={`${b.symbol}-y`} />
                          {b.change != null && (
                            <span className={`cp-bond-change ${b.change >= 0 ? 'positive' : 'negative'}`}>
                              {b.change >= 0 ? '+' : ''}{b.change.toFixed(3)}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                    {marketData.yieldSpreads && Object.keys(marketData.yieldSpreads).length > 1 && (
                      <div className="cp-yield-spreads">
                        {Object.entries(marketData.yieldSpreads).map(([k, v]) => (
                          <span key={k} className="cp-yield-spread-tag">
                            {k}: <span className={v < 0 ? 'negative' : 'positive'}>{v >= 0 ? '+' : ''}{v}%</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Volatility Indices */}
                {marketData.volatility?.length > 0 && (
                  <div className="cp-markets-section">
                    <div className="cp-econ-section-title">Volatility</div>
                    <div className="cp-vol-grid">
                      {marketData.volatility.map((v) => (
                        <div key={v.symbol} className="cp-vol-card">
                          <div className="cp-vol-header">
                            <span className="cp-vol-name">{v.name}</span>
                            {v.signal && (
                              <span className={`cp-vol-signal cp-vol-signal--${v.signal}`}>
                                {v.signal.toUpperCase()}
                              </span>
                            )}
                          </div>
                          <TickingNumber value={v.level} decimals={2} className="cp-vol-level" key={`${v.symbol}-l`} />
                          {v.change != null && (
                            <span className={`cp-vol-change ${v.change >= 0 ? 'positive' : 'negative'}`}>
                              {v.change >= 0 ? '+' : ''}{v.change.toFixed(2)} ({v.changePercent?.toFixed(2)}%)
                            </span>
                          )}
                          <div className="cp-vol-desc">{v.description}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Credit / CDS Proxies */}
                {marketData.credit?.length > 0 && (
                  <div className="cp-markets-section">
                    <div className="cp-econ-section-title">Credit / CDS Proxies</div>
                    <div className="cp-credit-note">Bond ETFs as credit spread proxies</div>
                    <div className="cp-credit-grid">
                      {marketData.credit.map((c) => (
                        <div key={c.symbol} className="cp-credit-card">
                          <div className="cp-credit-header">
                            <span className="cp-credit-ticker">{c.symbol}</span>
                          </div>
                          <div className="cp-credit-name">{c.name}</div>
                          <TickingNumber value={c.price} decimals={2} prefix="$" className="cp-credit-price" key={`${c.symbol}-cr`} />
                          {c.changePercent != null && (
                            <span className={`cp-credit-change ${c.changePercent >= 0 ? 'positive' : 'negative'}`}>
                              {c.changePercent >= 0 ? '+' : ''}{c.changePercent.toFixed(2)}%
                            </span>
                          )}
                          <div className="cp-credit-desc">{c.description}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* DXY */}
                {marketData.dxy && (
                  <div className="cp-markets-section">
                    <div className="cp-econ-section-title">US Dollar Index (DXY)</div>
                    <div className="cp-dxy-card">
                      <TickingNumber value={marketData.dxy.price} decimals={3} className="cp-dxy-price" key="dxy-p" />
                      {marketData.dxy.change != null && (
                        <span className={`cp-dxy-change ${marketData.dxy.change >= 0 ? 'positive' : 'negative'}`}>
                          {marketData.dxy.change >= 0 ? '+' : ''}{marketData.dxy.change.toFixed(3)}
                          {marketData.dxy.changePercent != null && (
                            <> ({marketData.dxy.changePercent >= 0 ? '+' : ''}{marketData.dxy.changePercent.toFixed(2)}%)</>
                          )}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Top Stocks */}
                {marketData.topStocks?.length > 0 && (
                  <div className="cp-markets-section">
                    <div className="cp-econ-section-title">Top Stocks</div>
                    <div className="cp-stocks-grid">
                      {marketData.topStocks.map((stock) => (
                        <div key={stock.symbol} className="cp-stock-row">
                          <div className="cp-stock-info">
                            <span className="cp-stock-ticker">{stock.symbol.split('.')[0]}</span>
                            <span className="cp-stock-name">{stock.name}</span>
                          </div>
                          <div className="cp-stock-numbers">
                            <TickingNumber value={stock.price} decimals={2} key={`${stock.symbol}-sp`} />
                            {stock.changePercent != null && (
                              <span className={`cp-stock-change ${stock.changePercent >= 0 ? 'positive' : 'negative'}`}>
                                {stock.changePercent >= 0 ? '+' : ''}{stock.changePercent.toFixed(2)}%
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Commodities & Crypto */}
                {marketData.commodities?.length > 0 && (() => {
                  const currency = marketData.forex?.base || 'USD';
                  const usdPair = marketData.forex?.pairs?.find(p => p.quote === 'USD');
                  const formatPrice = (usdPrice) => {
                    const localPrice = usdPair && currency !== 'USD' ? usdPrice / usdPair.rate : usdPrice;
                    try {
                      return new Intl.NumberFormat(undefined, {
                        style: 'currency',
                        currency: currency,
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      }).format(localPrice);
                    } catch {
                      return `$${localPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
                    }
                  };

                  // Group commodities by category
                  const grouped = {};
                  marketData.commodities.forEach(c => {
                    const cat = c.category || 'other';
                    if (!grouped[cat]) grouped[cat] = [];
                    grouped[cat].push(c);
                  });
                  const catLabels = { precious: 'Precious Metals', energy: 'Energy', industrial: 'Industrial', agriculture: 'Agriculture', crypto: 'Crypto' };

                  return (
                  <div className="cp-markets-section">
                    <div className="cp-econ-section-title">
                      Commodities & Crypto
                      {currency !== 'USD' && <span className="cp-econ-section-note"> \u2014 {currency}</span>}
                    </div>
                    {Object.entries(grouped).map(([cat, items]) => (
                      <div key={cat} className="cp-commodity-group">
                        <div className="cp-commodity-group-label">{catLabels[cat] || cat}</div>
                        <div className="cp-commodities-grid">
                          {items.map((c) => (
                            <div key={c.symbol} className="cp-commodity-card">
                              <div className="cp-commodity-name">{c.name}</div>
                              <div className="cp-commodity-price">
                                {c.price != null ? formatPrice(c.price) : '--'}
                                {c.unit && <span className="cp-commodity-unit">{c.unit}</span>}
                              </div>
                              {c.changePercent != null && (
                                <div className={`cp-commodity-change ${c.changePercent >= 0 ? 'positive' : 'negative'}`}>
                                  {c.changePercent >= 0 ? '+' : ''}{c.changePercent.toFixed(2)}%
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                  );
                })()}

                {/* Forex rates */}
                {marketData.forex && marketData.forex.pairs?.length > 0 && (
                  <div className="cp-markets-section">
                    <div className="cp-econ-section-title">Forex \u2014 {marketData.forex.base}</div>
                    <div className="cp-markets-forex-grid">
                      {marketData.forex.pairs.map((pair) => (
                        <div key={pair.pair} className="cp-forex-pair">
                          <span className="cp-forex-pair-name">{pair.pair}</span>
                          <TickingNumber value={pair.rate} decimals={4} key={`${pair.pair}-fx`} />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {marketData.lastUpdated && (
                  <div className="cp-approval-note" style={{ marginTop: 4, opacity: 0.6, fontSize: '0.7rem' }}>
                    Live \u00b7 refreshes every 30s \u00b7 {new Date(marketData.lastUpdated).toLocaleTimeString()}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
        {!isScope && marketLoading && !marketData && (
          <div className="cp-section">
            <div className="cp-loading-line" />
          </div>
        )}

        {/* ══════════ US Government Data (FRED/BLS/Treasury/Energy/Census/Recession) ══════════ */}
        {!isScope && data.name === 'United States' && (
          <>
            {/* Recession Risk — always visible when available */}
            {recessionData && (
              <CollapsibleGovSection
                title="Recession Risk"
                icon="⚠"
                badge={recessionData.index != null ? `${recessionData.index.toFixed(0)}%` : null}
                defaultOpen={true}
              >
                <RecessionGauge score={recessionData.index} riskLevel={recessionData.riskLevel} />
                {recessionData.components && recessionData.components.filter(c => c.available).slice(0, 5).map(c => (
                  <GovStatRow
                    key={c.id}
                    label={c.name}
                    value={c.score}
                    unit="/100"
                    color={c.score >= 60 ? '#ff4444' : c.score >= 30 ? '#ffd700' : '#4ecdc4'}
                  />
                ))}
                {recessionData.interpretation?.warnings?.length > 0 && (
                  <div style={{ marginTop: 4, fontSize: '0.65rem', color: '#ff6b6b', lineHeight: 1.4 }}>
                    {recessionData.interpretation.warnings[0]}
                  </div>
                )}
              </CollapsibleGovSection>
            )}
            {recessionLoading && !recessionData && (
              <div className="cp-section"><div className="cp-loading-line" /></div>
            )}

            {/* FRED Macro Indicators */}
            {fredData && (
              <CollapsibleGovSection
                title="FRED Macro Indicators"
                icon="📊"
                badge={fredData.summary?.stressLevel}
              >
                {fredData.summary?.fedFundsRate != null && (
                  <GovStatRow label="Fed Funds Rate" value={fredData.summary.fedFundsRate} unit="%" color="#3b82f6"
                    trend={fredData.series?.DFF?.trend} />
                )}
                {fredData.summary?.yieldSpread != null && (
                  <GovStatRow
                    label="2s10s Spread"
                    value={fredData.summary.yieldSpread}
                    unit="%"
                    color={fredData.summary.yieldCurveInverted ? '#ef4444' : '#22c55e'}
                  />
                )}
                {fredData.summary?.cpiLatest != null && (
                  <GovStatRow label="CPI (YoY)" value={fredData.summary.cpiLatest} unit="%" color="#ef4444"
                    trend={fredData.series?.CPIAUCSL?.trend} />
                )}
                {fredData.summary?.unemploymentRate != null && (
                  <GovStatRow label="Unemployment" value={fredData.summary.unemploymentRate} unit="%"
                    trend={fredData.series?.UNRATE?.trend} />
                )}
                {fredData.summary?.vix != null && (
                  <GovStatRow label="VIX" value={fredData.summary.vix} color="#f59e0b"
                    trend={fredData.series?.VIXCLS?.trend} />
                )}
                {fredData.series?.UMCSENT && (
                  <GovStatRow label="Consumer Sentiment" value={fredData.series.UMCSENT.value} unit=""
                    change={fredData.series.UMCSENT.change} trend={fredData.series.UMCSENT.trend} color="#f59e0b" />
                )}
                {fredData.series?.ICSA && (
                  <GovStatRow label="Jobless Claims" value={fredData.series.ICSA.value} unit="k"
                    change={fredData.series.ICSA.change} trend={fredData.series.ICSA.trend} color="#22c55e" />
                )}
                <div style={{ marginTop: 4, fontSize: '0.6rem', color: 'rgba(255,255,255,0.3)' }}>
                  Source: Federal Reserve (FRED) &middot; {fredData.summary?.seriesCount || 0} series
                </div>
              </CollapsibleGovSection>
            )}
            {fredLoading && !fredData && (
              <div className="cp-section"><div className="cp-loading-line" /></div>
            )}

            {/* BLS Jobs & Inflation */}
            {blsData && (
              <CollapsibleGovSection
                title="Jobs & Inflation"
                icon="💼"
                badge={blsData.summary?.inflationRate != null ? `CPI ${blsData.summary.inflationRate.toFixed(1)}%` : null}
              >
                {blsData.summary?.nonfarmPayrolls != null && (
                  <GovStatRow label="Nonfarm Payrolls" value={blsData.summary.nonfarmPayrolls} unit="k"
                    change={blsData.summary.payrollsChange} color="#22c55e" />
                )}
                {blsData.summary?.unemploymentRate != null && (
                  <GovStatRow label="Unemployment Rate" value={blsData.summary.unemploymentRate} unit="%" />
                )}
                {blsData.summary?.laborForceParticipation != null && (
                  <GovStatRow label="Labor Participation" value={blsData.summary.laborForceParticipation} unit="%" />
                )}
                {blsData.summary?.inflationRate != null && (
                  <GovStatRow label="CPI Inflation (YoY)" value={blsData.summary.inflationRate} unit="%"
                    color={blsData.summary.inflationRate > 3 ? '#ef4444' : '#22c55e'} />
                )}
                {blsData.summary?.coreInflationRate != null && (
                  <GovStatRow label="Core CPI (ex food/energy)" value={blsData.summary.coreInflationRate} unit="%"
                    color={blsData.summary.coreInflationRate > 3 ? '#ef4444' : '#22c55e'} />
                )}
                {blsData.summary?.avgHourlyEarnings != null && (
                  <GovStatRow label="Avg Hourly Earnings" value={blsData.summary.avgHourlyEarnings} unit="" prefix="$" />
                )}
                {/* CPI components breakdown */}
                {blsData.cpiComponents && blsData.cpiComponents.length > 0 && (
                  <div style={{ marginTop: 6 }}>
                    <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.45)', marginBottom: 3, fontWeight: 600 }}>CPI Components</div>
                    {blsData.cpiComponents.slice(0, 4).map(c => (
                      <GovStatRow key={c.id} label={c.name} value={c.yoyPct} unit="% YoY"
                        trend={c.trend} color={c.yoyPct > 3 ? '#ef4444' : '#22c55e'} />
                    ))}
                  </div>
                )}
                <div style={{ marginTop: 4, fontSize: '0.6rem', color: 'rgba(255,255,255,0.3)' }}>
                  Source: Bureau of Labor Statistics
                </div>
              </CollapsibleGovSection>
            )}
            {blsLoading && !blsData && (
              <div className="cp-section"><div className="cp-loading-line" /></div>
            )}

            {/* Treasury & Yield Curve */}
            {treasuryData && (
              <CollapsibleGovSection
                title="Treasury & Debt"
                icon="🏛"
                badge={treasuryData.summary?.curveInverted ? 'INVERTED' : null}
              >
                {treasuryData.yieldCurve && (
                  <>
                    <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.5)', marginBottom: 2 }}>
                      Yield Curve {treasuryData.summary?.curveInverted && (
                        <span style={{ color: '#ef4444', fontWeight: 700, fontSize: '0.6rem' }}> INVERTED</span>
                      )}
                    </div>
                    <MiniYieldCurve curve={treasuryData.yieldCurve.curve} inverted={treasuryData.summary?.curveInverted} />
                    {treasuryData.summary?.spread2s10s != null && (
                      <GovStatRow label="2s10s Spread" value={treasuryData.summary.spread2s10s} unit="bps"
                        color={treasuryData.summary.spread2s10s < 0 ? '#ef4444' : '#22c55e'} />
                    )}
                    {treasuryData.summary?.tenYearYield != null && (
                      <GovStatRow label="10Y Yield" value={treasuryData.summary.tenYearYield} unit="%"
                        trend={treasuryData.yieldCurve.trend10yr} color="#3b82f6" />
                    )}
                    {treasuryData.summary?.twoYearYield != null && (
                      <GovStatRow label="2Y Yield" value={treasuryData.summary.twoYearYield} unit="%"
                        trend={treasuryData.yieldCurve.trend2yr} color="#a78bfa" />
                    )}
                  </>
                )}
                {treasuryData.debt && (
                  <>
                    <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.5)', marginTop: 6, marginBottom: 2 }}>National Debt</div>
                    <GovStatRow label="Total Debt" value={treasuryData.debt.totalDebt} unit="T" color="#f59e0b" />
                    <GovStatRow label="Public Debt" value={treasuryData.debt.publicDebt} unit="T" />
                    {treasuryData.debt.dailyChangeBillions != null && (
                      <GovStatRow label="Daily Change" value={treasuryData.debt.dailyChangeBillions} unit="B"
                        color={treasuryData.debt.dailyChangeBillions > 0 ? '#ef4444' : '#22c55e'} />
                    )}
                  </>
                )}
                <div style={{ marginTop: 4, fontSize: '0.6rem', color: 'rgba(255,255,255,0.3)' }}>
                  Source: Treasury.gov &middot; Fiscal Data API
                </div>
              </CollapsibleGovSection>
            )}
            {treasuryLoading && !treasuryData && (
              <div className="cp-section"><div className="cp-loading-line" /></div>
            )}

            {/* EIA Energy Dashboard */}
            {energyData && (
              <CollapsibleGovSection
                title="Energy"
                icon="⚡"
                badge={energyData.summary?.crudeInventoryChange != null
                  ? `${energyData.summary.crudeInventoryChange > 0 ? '+' : ''}${energyData.summary.crudeInventoryChange.toFixed(1)}M bbl`
                  : null}
              >
                {energyData.summary?.crudeInventory != null && (
                  <GovStatRow label="Crude Inventory" value={energyData.summary.crudeInventory} unit="M bbl"
                    change={energyData.summary.crudeInventoryChange} color="#f59e0b" />
                )}
                {energyData.summary?.crudeProduction != null && (
                  <GovStatRow label="Crude Production" value={energyData.summary.crudeProduction} unit="M bpd" color="#f59e0b" />
                )}
                {energyData.summary?.sprLevel != null && (
                  <GovStatRow label="SPR Level" value={energyData.summary.sprLevel} unit="M bbl" color="#ef4444" />
                )}
                {energyData.summary?.ngStorage != null && (
                  <GovStatRow label="Natural Gas Storage" value={energyData.summary.ngStorage} unit="Bcf"
                    change={energyData.summary.ngStorageChange} color="#3b82f6" />
                )}
                {/* Show a few individual series with trends */}
                {energyData.petroleum && energyData.petroleum.slice(0, 2).map(s => (
                  <GovStatRow key={s.key} label={s.name} value={s.value} unit={` ${s.unit}`}
                    trend={s.trend} change={s.changePct} color="#f59e0b" />
                ))}
                <div style={{ marginTop: 4, fontSize: '0.6rem', color: 'rgba(255,255,255,0.3)' }}>
                  Source: EIA Open Data API
                </div>
              </CollapsibleGovSection>
            )}
            {energyLoading && !energyData && (
              <div className="cp-section"><div className="cp-loading-line" /></div>
            )}

            {/* Census Demographics */}
            {censusData && (
              <CollapsibleGovSection
                title="Demographics"
                icon="📋"
                badge={censusData.vintage ? `ACS ${censusData.vintage}` : null}
              >
                {censusData.summary?.totalPopulation != null && (
                  <GovStatRow label="Total US Population" value={(censusData.summary.totalPopulation / 1e6).toFixed(1)} unit="M" />
                )}
                {censusData.summary?.avgMedianIncome != null && (
                  <GovStatRow label="Avg Median Income" value={`$${censusData.summary.avgMedianIncome.toLocaleString()}`} />
                )}
                {censusData.summary?.avgMedianAge != null && (
                  <GovStatRow label="Avg Median Age" value={censusData.summary.avgMedianAge} />
                )}
                {censusData.summary?.totalInMigration != null && (
                  <GovStatRow label="Interstate Migration" value={(censusData.summary.totalInMigration / 1e6).toFixed(2)} unit="M" />
                )}
                {censusData.summary?.topPopulation && (
                  <div style={{ marginTop: 4 }}>
                    <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.45)', marginBottom: 2, fontWeight: 600 }}>Top States by Pop.</div>
                    {censusData.summary.topPopulation.slice(0, 3).map(s => (
                      <GovStatRow key={s.abbr} label={`${s.name} (${s.abbr})`} value={(s.pop / 1e6).toFixed(1)} unit="M" />
                    ))}
                  </div>
                )}
                {censusData.summary?.topMigration && censusData.summary.topMigration.length > 0 && (
                  <div style={{ marginTop: 4 }}>
                    <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.45)', marginBottom: 2, fontWeight: 600 }}>Highest In-Migration</div>
                    {censusData.summary.topMigration.slice(0, 3).map(s => (
                      <GovStatRow key={s.abbr} label={`${s.name} (${s.abbr})`} value={s.rate} unit="%" color="#a78bfa" />
                    ))}
                  </div>
                )}
                <div style={{ marginTop: 4, fontSize: '0.6rem', color: 'rgba(255,255,255,0.3)' }}>
                  Source: US Census Bureau — ACS {censusData.vintage || '5-Year'}
                </div>
              </CollapsibleGovSection>
            )}
            {censusLoading && !censusData && (
              <div className="cp-section"><div className="cp-loading-line" /></div>
            )}
          </>
        )}

        {/* Weather section */}
        {(weather || weatherLoading) && (
          <div className="cp-section">
            <div className="cp-section-label">Weather in {data.capital || data.name}</div>
            {weather ? (
              <div className="cp-weather-card">
                {bgImage && (
                  <div
                    className="cp-weather-bg"
                    style={{ backgroundImage: `url(${bgImage})` }}
                  />
                )}
                <div className="cp-weather-content">
                  <img
                    className="cp-weather-icon"
                    src={weather.iconUrl}
                    alt={weather.description}
                    width="48"
                    height="48"
                  />
                  <div className="cp-weather-main">
                    <span className="cp-weather-temp">{displayTemp(weather.temp, tempUnit)}</span>
                    <span className="cp-weather-desc">{weather.description}</span>
                  </div>
                  <div className="cp-weather-meta">
                    <span>{weather.humidity}% humidity</span>
                    <span>{weather.windSpeed} m/s wind</span>
                    <span>Feels like {displayTemp(weather.feelsLike, tempUnit)}</span>
                  </div>
                </div>
                {weather?.image?.credit && (
                  <div className="cp-photo-credit">
                    Photo by{' '}
                    <a href={weather.image.creditLink} target="_blank" rel="noopener noreferrer">
                      {weather.image.credit}
                    </a>
                    {' / Unsplash'}
                  </div>
                )}
              </div>
            ) : (
              <div className="cp-weather-card cp-weather-card--loading">
                <span className="cp-loading-dot" />
                <span>Fetching weather...</span>
              </div>
            )}
          </div>
        )}

        {/* Country / State / Province details */}
        <div className="cp-section">
          <div className="cp-section-label">
            {data.scope === 'state' ? 'State Details' : data.scope === 'province' ? `${data.regionType || 'Province'} Details` : 'Country Details'}
          </div>
          <div className="cp-details-card">
            {data.nickname && isScope && (
              <div className="cp-detail-row">
                <span className="cp-detail-key">Nickname</span>
                <span className="cp-detail-val cp-detail-val--italic">{data.nickname}</span>
              </div>
            )}
            {data.population && data.population !== 'Loading...' && (
              <div className="cp-detail-row">
                <span className="cp-detail-key">Population</span>
                <span className="cp-detail-val">{data.population}</span>
              </div>
            )}
            {data.population === 'Loading...' && (
              <div className="cp-detail-row">
                <span className="cp-detail-key">Population</span>
                <div className="cp-loading-line cp-loading-line--small" />
              </div>
            )}
            {data.capital && (
              <div className="cp-detail-row">
                <span className="cp-detail-key">Capital</span>
                <span className="cp-detail-val">{data.capital}</span>
              </div>
            )}
            {isScope && data.largestCity && data.largestCity !== data.capital && (
              <div className="cp-detail-row">
                <span className="cp-detail-key">Largest City</span>
                <span className="cp-detail-val">{data.largestCity}</span>
              </div>
            )}
            <div className="cp-detail-row">
              <span className="cp-detail-key">Local Time</span>
              <span className="cp-detail-val">{localTimeDisplay.time}{localTimeDisplay.abbr ? ` (${localTimeDisplay.abbr})` : ''}</span>
            </div>
            {isScope && data.area && (
              <div className="cp-detail-row">
                <span className="cp-detail-key">Area</span>
                <span className="cp-detail-val">{formatArea(data.area)}</span>
              </div>
            )}
            {isScope && data.populationRaw && data.area && (
              <div className="cp-detail-row">
                <span className="cp-detail-key">Pop. Density</span>
                <span className="cp-detail-val">{formatPopDensity(data.populationRaw, data.area)}</span>
              </div>
            )}
            {data.scope === 'state' && data.statehood && (
              <div className="cp-detail-row">
                <span className="cp-detail-key">Statehood</span>
                <span className="cp-detail-val">{data.statehood}</span>
              </div>
            )}
            {data.scope === 'province' && data.confederation && (
              <div className="cp-detail-row">
                <span className="cp-detail-key">Confederation</span>
                <span className="cp-detail-val">{data.confederation}</span>
              </div>
            )}
            {!isScope && data.languages && data.languages.length > 0 && (
              <div className="cp-detail-row">
                <span className="cp-detail-key">Language{data.languages.length > 1 ? 's' : ''}</span>
                <span className="cp-detail-val">{data.languages.slice(0, 3).join(', ')}{data.languages.length > 3 ? ` +${data.languages.length - 3}` : ''}</span>
              </div>
            )}
            {!isScope && data.demonym && (
              <div className="cp-detail-row">
                <span className="cp-detail-key">Demonym</span>
                <span className="cp-detail-val">{data.demonym}</span>
              </div>
            )}
            {!isScope && data.area && (
              <div className="cp-detail-row">
                <span className="cp-detail-key">Area</span>
                <span className="cp-detail-val">{formatArea(data.area)}</span>
              </div>
            )}
            {!isScope && data.populationRaw && data.area && (
              <div className="cp-detail-row">
                <span className="cp-detail-key">Pop. Density</span>
                <span className="cp-detail-val">{formatPopDensity(data.populationRaw, data.area)}</span>
              </div>
            )}
            {!isScope && data.continent && (
              <div className="cp-detail-row">
                <span className="cp-detail-key">Continent</span>
                <span className="cp-detail-val">{data.continent}</span>
              </div>
            )}
          </div>
        </div>

        {/* Scope (state/province) news section */}
        {isScope && countryNews && countryNews.length > 0 && (
          <div className="cp-section cp-scope-news">
            <div className="cp-news-header">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2" /><line x1="10" y1="6" x2="18" y2="6" /><line x1="10" y1="10" x2="18" y2="10" /><line x1="10" y1="14" x2="14" y2="14" /></svg>
              <span className="cp-news-title">{data.name.toUpperCase()} NEWS</span>
              <span className="cp-news-count">{countryNews.length}</span>
            </div>
            <NewsFeedScroller items={countryNews} countryName={data.name} />
          </div>
        )}

        {/* Infrastructure & Communication */}
        {!isScope && (data.dialingCode || data.tld || data.drivingSide || data.timezoneCount || data.startOfWeek) && (
          <div className="cp-section">
            <div className="cp-section-label">Infrastructure</div>
            <div className="cp-details-card">
              {data.dialingCode && (
                <div className="cp-detail-row">
                  <span className="cp-detail-key">Dialing Code</span>
                  <span className="cp-detail-val">{data.dialingCode}</span>
                </div>
              )}
              {data.tld && (
                <div className="cp-detail-row">
                  <span className="cp-detail-key">Internet TLD</span>
                  <span className="cp-detail-val">{data.tld}</span>
                </div>
              )}
              {data.drivingSide && (
                <div className="cp-detail-row">
                  <span className="cp-detail-key">Driving Side</span>
                  <span className="cp-detail-val" style={{ textTransform: 'capitalize' }}>{data.drivingSide}</span>
                </div>
              )}
              {data.timezoneCount > 1 && (
                <div className="cp-detail-row">
                  <span className="cp-detail-key">Timezones</span>
                  <span className="cp-detail-val">{data.timezoneCount}</span>
                </div>
              )}
              {data.startOfWeek && (
                <div className="cp-detail-row">
                  <span className="cp-detail-key">Week Starts</span>
                  <span className="cp-detail-val" style={{ textTransform: 'capitalize' }}>{data.startOfWeek}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Inequality / Indices */}
        {!isScope && data.gini && (
          <div className="cp-section">
            <div className="cp-section-label">Indices</div>
            <div className="cp-details-card">
              <div className="cp-detail-row">
                <span className="cp-detail-key">Gini Coefficient</span>
                <span className="cp-detail-val">{data.gini.value} ({data.gini.year})</span>
              </div>
              <div className="cp-gini-bar-container">
                <div className="cp-gini-bar">
                  <div className="cp-gini-fill" style={{ width: `${data.gini.value}%` }} />
                  <div className="cp-gini-marker" style={{ left: `${data.gini.value}%` }} />
                </div>
                <div className="cp-gini-labels">
                  <span>Equal</span>
                  <span>Unequal</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Geography notes */}
        {!isScope && (data.landlocked || data.latlng) && (
          <div className="cp-section">
            <div className="cp-section-label">Geography</div>
            <div className="cp-details-card">
              {data.latlng && (
                <div className="cp-detail-row">
                  <span className="cp-detail-key">Coordinates</span>
                  <span className="cp-detail-val">{data.latlng[0].toFixed(1)}°, {data.latlng[1].toFixed(1)}°</span>
                </div>
              )}
              {data.landlocked && (
                <div className="cp-detail-row">
                  <span className="cp-detail-key">Coastline</span>
                  <span className="cp-detail-val">Landlocked</span>
                </div>
              )}
              {data.borders && data.borders.length > 0 && (
                <div className="cp-detail-row">
                  <span className="cp-detail-key">Borders</span>
                  <span className="cp-detail-val">{data.borders.length} countries</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Regions / Subdivisions */}
        {!isScope && subdivisions && subdivisions.length > 0 && (
          <div className="cp-section">
            <div className="cp-section-label">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /></svg>
              Regions ({subdivisions.length})
            </div>
            <div className="cp-regions-grid">
              {subdivisions.map((sub, i) => (
                <div
                  key={sub.name || i}
                  className={`cp-region-chip${onSubdivisionClick ? ' cp-region-chip--clickable' : ''}`}
                  onClick={onSubdivisionClick ? () => onSubdivisionClick(sub.name) : undefined}
                  style={onSubdivisionClick ? { cursor: 'pointer' } : undefined}
                >
                  {sub.abbr && <span className="cp-region-abbr">{sub.abbr}</span>}
                  <span className="cp-region-name">{sub.name}</span>
                  {sub.population && <span className="cp-region-pop">{(sub.population / 1e6).toFixed(1)}M</span>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* EU-specific statistics */}
        {isEU && data.euStats && (
          <div className="cp-section">
            <div className="cp-section-label">EU Overview</div>
            <div className="cp-details-card">
              <div className="cp-detail-row">
                <span className="cp-detail-key">Member States</span>
                <span className="cp-detail-val">{data.euStats.memberStates}</span>
              </div>
              <div className="cp-detail-row">
                <span className="cp-detail-key">GDP (Nominal)</span>
                <span className="cp-detail-val">{data.euStats.gdpTotal}</span>
              </div>
              <div className="cp-detail-row">
                <span className="cp-detail-key">GDP per Capita</span>
                <span className="cp-detail-val">{data.euStats.gdpPerCapita}</span>
              </div>
              <div className="cp-detail-row">
                <span className="cp-detail-key">Eurozone</span>
                <span className="cp-detail-val">{data.euStats.eurozone} members</span>
              </div>
              <div className="cp-detail-row">
                <span className="cp-detail-key">Schengen Area</span>
                <span className="cp-detail-val">{data.euStats.schengenArea} countries</span>
              </div>
              <div className="cp-detail-row">
                <span className="cp-detail-key">Official Languages</span>
                <span className="cp-detail-val">{data.euStats.officialLanguages}</span>
              </div>
              <div className="cp-detail-row">
                <span className="cp-detail-key">Founded</span>
                <span className="cp-detail-val">{data.euStats.foundedTreaty}</span>
              </div>
            </div>
          </div>
        )}

        {/* EU member states list */}
        {isEU && data.euMembers && (
          <div className="cp-section">
            <div className="cp-section-label">Member States ({data.euMembers.length})</div>
            <div className="cp-badges" style={{ flexWrap: 'wrap', gap: '4px' }}>
              {data.euMembers.map(m => (
                <span key={m} className="cp-badge cp-badge--accent">{m}</span>
              ))}
            </div>
          </div>
        )}

        {/* Status badges */}
        {!isScope && !isEU && (data.independent != null || data.unMember != null || data.cca2) && (
          <div className="cp-section">
            <div className="cp-section-label">Status</div>
            <div className="cp-badges">
              {data.independent && (
                <span className="cp-badge cp-badge--neutral">Independent</span>
              )}
              {data.unMember && (
                <span className="cp-badge cp-badge--accent">UN Member</span>
              )}
              {data.landlocked && (
                <span className="cp-badge cp-badge--neutral">Landlocked</span>
              )}
              {data.cca2 && (
                <span className="cp-badge cp-badge--neutral">ISO: {data.cca2}</span>
              )}
            </div>
          </div>
        )}

        {data.error && (
          <div className="cp-section">
            <div className="cp-error-notice">{data.error}</div>
          </div>
        )}
          </div>{/* end cp-content */}
        </div>{/* end cp-detail-panel */}
        </div>{/* end cp-right-wrapper */}
      </div>{/* end cp-fullscreen-body */}

      {/* Bottom toggle content — tab buttons are now in the sidebar drawer */}
      {bottomToggle && (
        <div className="cp-bottom-content">
          {bottomToggle === 'buildings' && (
            <div className="cp-bottom-content-inner">
              <span className="cp-bottom-placeholder">Notable government and institutional buildings in {data.name} — data loading...</span>
            </div>
          )}
          {bottomToggle === 'landmarks' && (
            <div className="cp-bottom-content-inner">
              <span className="cp-bottom-placeholder">Historical landmarks and heritage sites in {data.name} — data loading...</span>
            </div>
          )}
          {bottomToggle === 'events' && (
            <div className="cp-bottom-content-inner">
              <span className="cp-bottom-placeholder">Upcoming national events in {data.name} — data loading...</span>
            </div>
          )}
          {bottomToggle === 'holidays' && (
            <div className="cp-bottom-content-inner cp-bottom-content-inner--holidays">
              <HolidayPanel countryName={data.name} cca2={data.cca2} />
            </div>
          )}
          {bottomToggle === 'population' && (
            <div className="cp-bottom-content-inner">
              <div className="cp-pop-pyramid">
                <div className="cp-pop-pyramid-title">Population Distribution — {data.name}</div>
                <div className="cp-pop-pyramid-chart">
                  {[
                    { age: '80+', m: 2, f: 3 },
                    { age: '70-79', m: 4, f: 5 },
                    { age: '60-69', m: 6, f: 7 },
                    { age: '50-59', m: 7, f: 8 },
                    { age: '40-49', m: 8, f: 8 },
                    { age: '30-39', m: 9, f: 9 },
                    { age: '20-29', m: 8, f: 8 },
                    { age: '10-19', m: 7, f: 7 },
                    { age: '0-9', m: 6, f: 6 },
                  ].map(row => (
                    <div key={row.age} className="cp-pop-row">
                      <div className="cp-pop-bar-m" style={{ width: `${row.m * 10}%` }} />
                      <span className="cp-pop-age">{row.age}</span>
                      <div className="cp-pop-bar-f" style={{ width: `${row.f * 10}%` }} />
                    </div>
                  ))}
                  <div className="cp-pop-legend">
                    <span className="cp-pop-legend-m">Male</span>
                    <span className="cp-pop-legend-f">Female</span>
                  </div>
                </div>
                {data.population && <div className="cp-pop-total">Total: {data.population}</div>}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Approval popup overlay */}
      {showApproval && hasApproval && (
        <div className="cp-overlay-popup">
          <ApprovalPopup
            countryName={data.name}
            leaderName={data.leader}
            onClose={() => setShowApproval(false)}
            approval={approvalData}
          />
        </div>
      )}
    </div>
  );
}

export default CountryPanel;
