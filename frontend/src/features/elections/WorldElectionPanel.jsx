/**
 * WorldElectionPanel — Redesigned
 * Rich data-viz dashboard with SVG hemicycle, interactive polling charts,
 * country map hero, expandable cards, and smooth animations.
 */

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { feature } from 'topojson-client';
import { geoPath, geoMercator, geoCentroid } from 'd3-geo';
import worldTopo from 'world-atlas/countries-50m.json';
import countries from 'world-countries';
import { getWorldElection, daysUntilElection, formatElectionDate, relativeTime, estimateSeats, WORLD_ELECTION_LIST, WORLD_ELECTIONS } from './worldElectionData';
import { API_URL } from '../../services/api';
import './elections.css';

/* ═══════════════════════════════════════════════════════════════════
   HELPERS
   ═══════════════════════════════════════════════════════════════════ */

const TREND_ICONS = { up: '\u25B2', down: '\u25BC', stable: '\u2014' };
const TREND_COLORS = { up: '#4ade80', down: '#f87171', stable: '#94a3b8' };

const worldFeatures = feature(worldTopo, worldTopo.objects.countries).features;

function getNumericCode(alpha2) {
  const c = countries.find(x => x.cca2 === alpha2);
  return c ? c.ccn3 : null;
}

/* ═══════════════════════════════════════════════════════════════════
   COUNTRY MAP HERO
   ═══════════════════════════════════════════════════════════════════ */

function CountryMapHero({ countryCode, partyColor }) {
  const svgRef = useRef(null);
  const numCode = getNumericCode(countryCode);
  const countryFeature = useMemo(
    () => worldFeatures.find(f => f.id === numCode),
    [numCode]
  );

  if (!countryFeature) return null;

  const width = 400;
  const height = 140;
  const centroid = geoCentroid(countryFeature);

  // Auto-fit: project and compute bounds
  const projectionFit = geoMercator().fitExtent(
    [[20, 10], [width - 20, height - 10]],
    countryFeature
  );
  const pathGen = geoPath(projectionFit);
  const pathD = pathGen(countryFeature);
  const accentColor = partyColor || '#4ade80';

  return (
    <div className="wel2-map-hero">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${width} ${height}`}
        className="wel2-map-svg"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <radialGradient id={`map-glow-${countryCode}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={accentColor} stopOpacity="0.25" />
            <stop offset="100%" stopColor={accentColor} stopOpacity="0" />
          </radialGradient>
          <filter id="map-shadow">
            <feDropShadow dx="0" dy="2" stdDeviation="4" floodColor={accentColor} floodOpacity="0.3" />
          </filter>
        </defs>
        {/* Glow behind country */}
        <ellipse
          cx={projectionFit(centroid)[0]}
          cy={projectionFit(centroid)[1]}
          rx="120" ry="60"
          fill={`url(#map-glow-${countryCode})`}
        />
        {/* Country shape */}
        <path
          d={pathD}
          fill={accentColor}
          fillOpacity="0.15"
          stroke={accentColor}
          strokeWidth="1.5"
          filter="url(#map-shadow)"
          className="wel2-map-path"
        />
        {/* Border highlight */}
        <path
          d={pathD}
          fill="none"
          stroke={accentColor}
          strokeWidth="0.5"
          strokeOpacity="0.6"
        />
      </svg>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   HEMICYCLE (PARLIAMENT) CHART
   ═══════════════════════════════════════════════════════════════════ */

function HemicycleChart({ parties, totalSeats, majority, mode = 'seats' }) {
  const [hoveredParty, setHoveredParty] = useState(null);

  const items = parties
    .filter(p => (mode === 'seats' ? p.seats > 0 : p.polling > 0))
    .sort((a, b) => (mode === 'seats' ? b.seats - a.seats : b.polling - a.polling));

  if (items.length === 0) return null;

  const total = mode === 'seats'
    ? items.reduce((s, p) => s + (p.seats || 0), 0)
    : items.reduce((s, p) => s + (p.polling || 0), 0);

  // SVG hemicycle parameters
  const cx = 160, cy = 145;
  const outerR = 130, innerR = 60;
  const startAngle = Math.PI; // left
  const endAngle = 0; // right (top semicircle)

  let currentAngle = startAngle;
  const arcs = items.map(p => {
    const val = mode === 'seats' ? p.seats : p.polling;
    const sweep = (val / total) * Math.PI;
    const arc = {
      ...p,
      val,
      startAngle: currentAngle,
      endAngle: currentAngle - sweep,
    };
    currentAngle -= sweep;
    return arc;
  });

  function arcPath(startA, endA, outerRadius, innerRadius) {
    const x1 = cx + outerRadius * Math.cos(startA);
    const y1 = cy - outerRadius * Math.sin(startA);
    const x2 = cx + outerRadius * Math.cos(endA);
    const y2 = cy - outerRadius * Math.sin(endA);
    const x3 = cx + innerRadius * Math.cos(endA);
    const y3 = cy - innerRadius * Math.sin(endA);
    const x4 = cx + innerRadius * Math.cos(startA);
    const y4 = cy - innerRadius * Math.sin(startA);
    const largeArc = Math.abs(startA - endA) > Math.PI ? 1 : 0;
    return `M ${x1} ${y1} A ${outerRadius} ${outerRadius} 0 ${largeArc} 1 ${x2} ${y2} L ${x3} ${y3} A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${x4} ${y4} Z`;
  }

  // Majority marker
  const majorityAngle = majority
    ? startAngle - (majority / total) * Math.PI
    : null;

  return (
    <div className="wel2-hemicycle-wrap">
      <svg viewBox="0 0 320 160" className="wel2-hemicycle-svg">
        <defs>
          {arcs.map((a, i) => (
            <linearGradient key={i} id={`hemi-grad-${i}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={a.color} stopOpacity="0.9" />
              <stop offset="100%" stopColor={a.color} stopOpacity="0.6" />
            </linearGradient>
          ))}
        </defs>

        {/* Arc segments */}
        {arcs.map((a, i) => (
          <path
            key={i}
            d={arcPath(a.startAngle, a.endAngle, outerR, innerR)}
            fill={`url(#hemi-grad-${i})`}
            stroke="rgba(0,0,0,0.3)"
            strokeWidth="0.5"
            className={`wel2-hemi-segment ${hoveredParty === a.abbr ? 'wel2-hemi-segment-active' : ''}`}
            onMouseEnter={() => setHoveredParty(a.abbr)}
            onMouseLeave={() => setHoveredParty(null)}
            style={{ filter: hoveredParty === a.abbr ? `drop-shadow(0 0 8px ${a.color})` : 'none' }}
          />
        ))}

        {/* Majority line */}
        {majorityAngle != null && (
          <line
            x1={cx + innerR * Math.cos(majorityAngle)}
            y1={cy - innerR * Math.sin(majorityAngle)}
            x2={cx + (outerR + 6) * Math.cos(majorityAngle)}
            y2={cy - (outerR + 6) * Math.sin(majorityAngle)}
            stroke="rgba(255,255,255,0.5)"
            strokeWidth="1.5"
            strokeDasharray="3 2"
          />
        )}

        {/* Center text */}
        <text x={cx} y={cy - 12} textAnchor="middle" className="wel2-hemi-center-num">
          {totalSeats || total}
        </text>
        <text x={cx} y={cy + 2} textAnchor="middle" className="wel2-hemi-center-label">
          {mode === 'seats' ? 'seats' : 'total %'}
        </text>
      </svg>

      {/* Legend */}
      <div className="wel2-hemi-legend">
        {arcs.map((a, i) => (
          <div
            key={i}
            className={`wel2-hemi-legend-item ${hoveredParty === a.abbr ? 'wel2-hemi-legend-active' : ''}`}
            onMouseEnter={() => setHoveredParty(a.abbr)}
            onMouseLeave={() => setHoveredParty(null)}
          >
            <span className="wel2-hemi-dot" style={{ background: a.color, boxShadow: hoveredParty === a.abbr ? `0 0 8px ${a.color}` : 'none' }} />
            <span className="wel2-hemi-name">{a.abbr || a.name}</span>
            <span className="wel2-hemi-val" style={{ color: a.color }}>
              {a.val}{mode === 'seats' ? '' : '%'}
            </span>
            {a.trend && (
              <span className="wel2-trend" style={{ color: TREND_COLORS[a.trend] }}>
                {TREND_ICONS[a.trend]}
              </span>
            )}
          </div>
        ))}
      </div>

      {majority && (
        <div className="wel2-hemi-majority">
          <span className="wel2-hemi-majority-line" />
          {majority} for majority
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   INTERACTIVE POLLING TREND CHART
   ═══════════════════════════════════════════════════════════════════ */

function PollingTrendChart({ pollingHistory, parties }) {
  const [hoverIdx, setHoverIdx] = useState(null);
  const svgRef = useRef(null);

  if (!pollingHistory || Object.keys(pollingHistory).length === 0) return null;

  const labels = ['T-3', 'T-2', 'T-1', 'Now'];
  const W = 320, H = 120, pad = { top: 12, right: 50, bottom: 20, left: 10 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  // Find global min/max
  const allVals = Object.values(pollingHistory).flat();
  const minV = Math.max(0, Math.min(...allVals) - 3);
  const maxV = Math.max(...allVals) + 3;
  const rangeV = maxV - minV || 1;

  const series = Object.entries(pollingHistory).map(([key, vals]) => {
    const party = parties.find(p => p.abbr === key);
    const color = party?.color || '#888';
    const points = vals.map((v, i) => ({
      x: pad.left + (i / (vals.length - 1)) * plotW,
      y: pad.top + (1 - (v - minV) / rangeV) * plotH,
      v,
    }));
    return { key, color, points, lastVal: vals[vals.length - 1] };
  });

  const handleMouseMove = (e) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const relX = (x / rect.width) * W;
    const dataLen = Object.values(pollingHistory)[0]?.length || 4;
    const idx = Math.round(((relX - pad.left) / plotW) * (dataLen - 1));
    setHoverIdx(Math.max(0, Math.min(idx, dataLen - 1)));
  };

  return (
    <div className="wel2-trend-chart">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className="wel2-trend-svg"
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setHoverIdx(null)}
      >
        {/* Grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((f, i) => {
          const y = pad.top + f * plotH;
          const val = Math.round(maxV - f * rangeV);
          return (
            <g key={i}>
              <line x1={pad.left} y1={y} x2={W - pad.right} y2={y}
                stroke="rgba(255,255,255,0.06)" strokeWidth="0.5" />
              <text x={W - pad.right + 4} y={y + 3} className="wel2-trend-axis">{val}%</text>
            </g>
          );
        })}

        {/* X-axis labels */}
        {labels.map((l, i) => (
          <text
            key={i}
            x={pad.left + (i / (labels.length - 1)) * plotW}
            y={H - 4}
            textAnchor="middle"
            className="wel2-trend-axis"
          >{l}</text>
        ))}

        {/* Lines + dots */}
        {series.map(s => (
          <g key={s.key}>
            <polyline
              points={s.points.map(p => `${p.x},${p.y}`).join(' ')}
              fill="none" stroke={s.color} strokeWidth="3" strokeOpacity="0.15"
              strokeLinecap="round" strokeLinejoin="round"
            />
            <polyline
              points={s.points.map(p => `${p.x},${p.y}`).join(' ')}
              fill="none" stroke={s.color} strokeWidth="2"
              strokeLinecap="round" strokeLinejoin="round" className="wel2-trend-line"
            />
            <circle
              cx={s.points[s.points.length - 1].x}
              cy={s.points[s.points.length - 1].y}
              r="3.5" fill={s.color} stroke="rgba(0,0,0,0.4)" strokeWidth="1"
            />
          </g>
        ))}

        {/* End labels with collision avoidance */}
        {(() => {
          const MIN_GAP = 11;
          const endLabels = series
            .map(s => ({
              key: s.key,
              color: s.color,
              x: s.points[s.points.length - 1].x + 6,
              rawY: s.points[s.points.length - 1].y + 3,
              y: s.points[s.points.length - 1].y + 3,
              label: `${s.lastVal}%`,
            }))
            .sort((a, b) => a.rawY - b.rawY);

          for (let i = 1; i < endLabels.length; i++) {
            if (endLabels[i].y - endLabels[i - 1].y < MIN_GAP) {
              endLabels[i].y = endLabels[i - 1].y + MIN_GAP;
            }
          }

          return endLabels.map(l => (
            <text key={l.key} x={l.x} y={l.y} className="wel2-trend-end-label" fill={l.color}>
              {l.label}
            </text>
          ));
        })()}

        {/* Hover column */}
        {hoverIdx != null && (() => {
          const dataLen = Object.values(pollingHistory)[0]?.length || 4;
          const x = pad.left + (hoverIdx / (dataLen - 1)) * plotW;
          return (
            <g>
              <line x1={x} y1={pad.top} x2={x} y2={pad.top + plotH}
                stroke="rgba(255,255,255,0.2)" strokeWidth="1" strokeDasharray="3 2" />
              {series.map(s => s.points[hoverIdx] && (
                <g key={s.key}>
                  <circle cx={s.points[hoverIdx].x} cy={s.points[hoverIdx].y} r="4"
                    fill={s.color} stroke="#000" strokeWidth="1.5" />
                </g>
              ))}
            </g>
          );
        })()}
      </svg>

      {/* Hover tooltip */}
      {hoverIdx != null && (
        <div className="wel2-trend-tooltip">
          <div className="wel2-trend-tooltip-title">{labels[hoverIdx] || `Period ${hoverIdx}`}</div>
          {series.map(s => s.points[hoverIdx] && (
            <div key={s.key} className="wel2-trend-tooltip-row">
              <span className="wel2-hemi-dot" style={{ background: s.color }} />
              <span>{s.key}</span>
              <span style={{ color: s.color, fontWeight: 700 }}>{s.points[hoverIdx].v}%</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   COUNTDOWN RING
   ═══════════════════════════════════════════════════════════════════ */

function CountdownRing({ date, status }) {
  if (status === 'completed') {
    return (
      <div className="wel2-countdown-ring wel2-countdown-done">
        <svg viewBox="0 0 60 60" className="wel2-ring-svg">
          <circle cx="30" cy="30" r="26" fill="none" stroke="rgba(148,163,184,0.15)" strokeWidth="3" />
          <circle cx="30" cy="30" r="26" fill="none" stroke="#94a3b8" strokeWidth="3"
            strokeDasharray={`${2 * Math.PI * 26}`} strokeDashoffset="0"
            strokeLinecap="round" transform="rotate(-90 30 30)" />
          <text x="30" y="28" textAnchor="middle" className="wel2-ring-check">&#x2713;</text>
          <text x="30" y="40" textAnchor="middle" className="wel2-ring-label">Done</text>
        </svg>
      </div>
    );
  }

  const days = daysUntilElection(date);
  if (days <= 0) {
    return (
      <div className="wel2-countdown-ring wel2-countdown-today">
        <svg viewBox="0 0 60 60" className="wel2-ring-svg">
          <circle cx="30" cy="30" r="26" fill="none" stroke="rgba(251,191,36,0.2)" strokeWidth="3" />
          <circle cx="30" cy="30" r="26" fill="none" stroke="#fbbf24" strokeWidth="3"
            strokeDasharray={`${2 * Math.PI * 26}`} strokeDashoffset="0"
            strokeLinecap="round" transform="rotate(-90 30 30)" className="wel2-ring-pulse" />
          <text x="30" y="28" textAnchor="middle" className="wel2-ring-num" style={{ fill: '#fbbf24' }}>!</text>
          <text x="30" y="40" textAnchor="middle" className="wel2-ring-label">Today</text>
        </svg>
      </div>
    );
  }

  // Progress: 0 = far away (365+ days), 1 = election day
  const maxDays = 365;
  const progress = Math.min(1, Math.max(0, 1 - days / maxDays));
  const circ = 2 * Math.PI * 26;
  const offset = circ * (1 - progress);
  const color = days <= 7 ? '#f87171' : days <= 30 ? '#fbbf24' : '#4ade80';

  return (
    <div className="wel2-countdown-ring">
      <svg viewBox="0 0 60 60" className="wel2-ring-svg">
        <circle cx="30" cy="30" r="26" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="3" />
        <circle cx="30" cy="30" r="26" fill="none" stroke={color} strokeWidth="3"
          strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round" transform="rotate(-90 30 30)"
          className="wel2-ring-progress" />
        <text x="30" y="27" textAnchor="middle" className="wel2-ring-num" style={{ fill: color }}>{days}</text>
        <text x="30" y="40" textAnchor="middle" className="wel2-ring-label">days</text>
      </svg>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   EXPANDABLE CARD
   ═══════════════════════════════════════════════════════════════════ */

function ExpandableCard({ title, icon, defaultOpen = true, count, accentColor, children }) {
  const [open, setOpen] = useState(defaultOpen);
  const contentRef = useRef(null);

  return (
    <div className={`wel2-card ${open ? 'wel2-card-open' : ''}`}>
      <button className="wel2-card-header" onClick={() => setOpen(!open)}>
        {icon && <span className="wel2-card-icon">{icon}</span>}
        <span className="wel2-card-title">{title}</span>
        {count != null && <span className="wel2-card-count" style={accentColor ? { background: `${accentColor}20`, color: accentColor } : {}}>{count}</span>}
        <span className={`wel2-card-chevron ${open ? 'wel2-card-chevron-open' : ''}`}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </span>
      </button>
      <div className={`wel2-card-body ${open ? 'wel2-card-body-open' : ''}`} ref={contentRef}>
        <div className="wel2-card-content">
          {children}
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   COUNTRY SWITCHER (redesigned)
   ═══════════════════════════════════════════════════════════════════ */

function CountrySwitcher({ currentCode, onSwitch }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const elections = WORLD_ELECTION_LIST.map(code => WORLD_ELECTIONS[code]).sort((a, b) =>
    new Date(a.date) - new Date(b.date)
  );

  return (
    <div className="wel2-switcher" ref={ref}>
      <button className="wel2-switcher-btn" onClick={() => setOpen(!open)} title="Switch election">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      {open && (
        <div className="wel2-switcher-dropdown">
          {elections.map(el => {
            const days = daysUntilElection(el.date);
            const isDone = el.status === 'completed' || days <= 0;
            return (
              <button
                key={el.code}
                className={`wel2-switcher-option ${el.code === currentCode ? 'wel2-switcher-active' : ''}`}
                onClick={() => { onSwitch(el.code); setOpen(false); }}
              >
                <span className="wel2-switcher-flag">{el.flag}</span>
                <span className="wel2-switcher-country">{el.country}</span>
                <span className={`wel2-switcher-status ${isDone ? 'wel2-sw-done' : days <= 30 ? 'wel2-sw-imminent' : 'wel2-sw-upcoming'}`}>
                  {isDone ? 'Done' : `${days}d`}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   CANDIDATE CARDS (presidential)
   ═══════════════════════════════════════════════════════════════════ */

function CandidateCards({ candidates }) {
  if (!candidates || candidates.length === 0) return null;
  const maxPolling = Math.max(...candidates.map(c => c.polling || 0));

  return (
    <div className="wel2-candidates">
      {candidates.map((c, i) => {
        const pct = c.polling || 0;
        const isLeading = pct === maxPolling && pct > 0;
        return (
          <div key={i} className={`wel2-candidate-card ${isLeading ? 'wel2-candidate-leading' : ''}`}
            style={{ '--accent': c.color || '#888' }}>
            <div className="wel2-candidate-rank-badge" style={{ background: c.color || '#888' }}>{i + 1}</div>
            <div className="wel2-candidate-details">
              <div className="wel2-candidate-name">{c.name}</div>
              <div className="wel2-candidate-party">{c.party}</div>
              {c.role && <div className="wel2-candidate-role">{c.role}</div>}
            </div>
            <div className="wel2-candidate-meter">
              <div className="wel2-candidate-bar-track">
                <div className="wel2-candidate-bar-fill" style={{ width: `${pct}%`, background: c.color || '#888' }} />
              </div>
              <span className="wel2-candidate-pct" style={{ color: c.color }}>{pct}%</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   COALITION BLOCS (redesigned)
   ═══════════════════════════════════════════════════════════════════ */

function CoalitionBlocs({ election }) {
  const { coalitions, parties } = election;
  if (!coalitions || coalitions.length === 0) return null;

  const mode = election.status === 'completed' && parties.some(p => p.seats) ? 'seats' : 'polling';
  const blocs = coalitions.map(c => {
    const blocParties = parties.filter(p => c.parties.includes(p.abbr));
    const total = mode === 'seats'
      ? blocParties.reduce((s, p) => s + (p.seats || 0), 0)
      : blocParties.reduce((s, p) => s + (p.polling || 0), 0);
    return { ...c, total, blocParties };
  });

  const grandTotal = blocs.reduce((s, b) => s + b.total, 0);
  if (grandTotal === 0) return null;

  return (
    <div className="wel2-coalitions">
      {blocs.map((b, i) => {
        const pct = (b.total / grandTotal) * 100;
        return (
          <div key={i} className="wel2-coalition-card" style={{ '--coalition-color': b.color }}>
            <div className="wel2-coalition-header">
              <span className="wel2-coalition-indicator" style={{ background: b.color }} />
              <span className="wel2-coalition-name">{b.name}</span>
              <span className="wel2-coalition-val" style={{ color: b.color }}>
                {mode === 'seats' ? b.total : `${Math.round(b.total * 10) / 10}%`}
              </span>
            </div>
            <div className="wel2-coalition-bar-track">
              <div className="wel2-coalition-bar-fill" style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${b.color}, ${b.color}88)` }} />
            </div>
            <div className="wel2-coalition-parties">
              {b.blocParties.map((p, j) => (
                <span key={j} className="wel2-coalition-party-tag" style={{ borderColor: p.color + '44', color: p.color }}>
                  {p.abbr}
                </span>
              ))}
            </div>
          </div>
        );
      })}
      {election.majority && (
        <div className="wel2-coalition-majority-note">
          Majority threshold: {election.majority} {mode === 'seats' ? 'seats' : '%'}
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   PREVIOUS RESULTS COMPARISON
   ═══════════════════════════════════════════════════════════════════ */

function PreviousResultsComparison({ election }) {
  const prev = election.previousResults;
  if (!prev) return null;

  return (
    <div className="wel2-prev-results">
      <div className="wel2-prev-note">{prev.year} election{prev.note ? ` — ${prev.note}` : ''}</div>
      <div className="wel2-prev-bars">
        {prev.parties.map((p, i) => {
          const current = election.parties.find(cp => cp.abbr === p.abbr);
          const color = current?.color || '#666';
          const currentVal = current?.seats || current?.polling || 0;
          const change = p.seats
            ? (currentVal - p.seats)
            : null;
          return (
            <div key={i} className="wel2-prev-row">
              <span className="wel2-prev-dot" style={{ background: color }} />
              <span className="wel2-prev-name">{p.abbr}</span>
              <div className="wel2-prev-bar-area">
                <div className="wel2-prev-bar-track">
                  <div className="wel2-prev-bar-old" style={{ width: `${p.pct || 0}%`, background: `${color}44` }} />
                  <div className="wel2-prev-bar-new" style={{ width: `${current?.polling || current?.pct || 0}%`, background: color }} />
                </div>
              </div>
              {p.seats != null && <span className="wel2-prev-seats">{p.seats}</span>}
              {change != null && change !== 0 && (
                <span className={`wel2-prev-change ${change > 0 ? 'wel2-prev-up' : 'wel2-prev-down'}`}>
                  {change > 0 ? '+' : ''}{change}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   KEY ISSUES PILLS
   ═══════════════════════════════════════════════════════════════════ */

function KeyIssuesPills({ issues }) {
  if (!issues || issues.length === 0) return null;
  const icons = {
    economy: '\u{1F4B0}', defense: '\u{1F6E1}', corruption: '\u{1F50D}', climate: '\u{1F30D}',
    health: '\u{1F3E5}', education: '\u{1F393}', immigration: '\u{1F30F}', housing: '\u{1F3E0}',
    inflation: '\u{1F4C8}', unemployment: '\u{1F4BC}', energy: '\u26A1', security: '\u{1F512}',
  };

  function getIcon(issue) {
    const lower = issue.toLowerCase();
    for (const [key, icon] of Object.entries(icons)) {
      if (lower.includes(key)) return icon;
    }
    return '\u{1F4CC}';
  }

  return (
    <div className="wel2-issues">
      {issues.map((issue, i) => (
        <span key={i} className="wel2-issue-pill">
          <span className="wel2-issue-icon">{getIcon(issue)}</span>
          {issue}
        </span>
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   MARKET CARDS (redesigned)
   ═══════════════════════════════════════════════════════════════════ */

function filterRelevantMarkets(markets, election) {
  if (!markets || markets.length === 0) return [];
  const countryName = election.country.toLowerCase();
  const keywords = [countryName, ...(election.marketQueries || []).map(q => q.toLowerCase())];
  const irrelevant = ['state of the union', 'super bowl', 'oscar', 'grammy', 'nfl', 'nba', 'world cup'];
  return markets.filter(m => {
    const text = ((m.question || m.title || '') + ' ' + (m.description || '')).toLowerCase();
    return keywords.some(kw => text.includes(kw)) && !irrelevant.some(term => text.includes(term));
  });
}

function MarketCards({ markets, election }) {
  const filtered = filterRelevantMarkets(markets, election);

  if (!filtered || filtered.length === 0) {
    return (
      <div className="wel2-empty-state">
        <div className="wel2-empty-icon">
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.4">
            <path d="M3 3v18h18" /><path d="M18 17V9" /><path d="M13 17V5" /><path d="M8 17v-3" />
          </svg>
        </div>
        <p>No prediction markets found</p>
        <p className="wel2-empty-sub">Markets may appear closer to the election</p>
      </div>
    );
  }

  return (
    <div className="wel2-markets">
      {filtered.slice(0, 5).map((m, i) => (
        <div key={i} className="wel2-market-card">
          <div className="wel2-market-q">{m.question || m.title}</div>
          {m.outcomes && m.outcomes.length > 0 && (
            <div className="wel2-market-outcomes">
              {m.outcomes.slice(0, 6).map((o, j) => {
                const pricePct = Math.round(o.price * 100);
                return (
                  <div key={j} className="wel2-market-outcome">
                    <span className="wel2-market-outcome-name">{o.name || o.title}</span>
                    <div className="wel2-market-outcome-bar-track">
                      <div className="wel2-market-outcome-bar-fill"
                        style={{ width: `${Math.min(pricePct, 100)}%` }} />
                    </div>
                    <span className="wel2-market-outcome-pct">{pricePct}%</span>
                  </div>
                );
              })}
            </div>
          )}
          <div className="wel2-market-footer">
            {m.volume && <span className="wel2-market-vol">Vol: ${(m.volume / 1000).toFixed(0)}k</span>}
            {m.source && <span className="wel2-market-source">{m.source}</span>}
            {m.url && (
              <a href={m.url} target="_blank" rel="noopener noreferrer" className="wel2-market-link">
                View &#x2197;
              </a>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   PARTY PROFILES (redesigned)
   ═══════════════════════════════════════════════════════════════════ */

function PartyProfileCards({ parties }) {
  if (!parties || parties.length === 0) return null;
  return (
    <div className="wel2-party-profiles">
      {parties.map((p, i) => {
        const inner = (
          <div className="wel2-party-card" style={{ '--party-color': p.color }}>
            <div className="wel2-party-stripe" style={{ background: `linear-gradient(180deg, ${p.color}, ${p.color}44)` }} />
            <div className="wel2-party-body">
              <div className="wel2-party-top-row">
                <span className="wel2-party-name">{p.name}</span>
                {p.wiki && <span className="wel2-party-ext">&#x2197;</span>}
              </div>
              {p.abbr && <span className="wel2-party-abbr">{p.abbr}</span>}
              <div className="wel2-party-meta">{p.leader || 'Various'} &middot; {p.ideology}</div>
              <div className="wel2-party-stats">
                {p.seats != null && <span className="wel2-party-stat"><strong>{p.seats}</strong> seats</span>}
                {p.polling != null && (
                  <span className="wel2-party-stat">
                    <strong style={{ color: p.color }}>{p.polling}%</strong> polling
                    {p.trend && <span style={{ color: TREND_COLORS[p.trend], marginLeft: 3, fontSize: '8px' }}>{TREND_ICONS[p.trend]}</span>}
                  </span>
                )}
              </div>
            </div>
          </div>
        );

        if (p.wiki) {
          return <a key={i} href={p.wiki} target="_blank" rel="noopener noreferrer" className="wel2-party-link">{inner}</a>;
        }
        return <div key={i}>{inner}</div>;
      })}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   NEWS (redesigned)
   ═══════════════════════════════════════════════════════════════════ */

function NewsGrid({ articles, tone }) {
  if (!articles || articles.length === 0) {
    return (
      <div className="wel2-empty-state">
        <div className="wel2-empty-icon">
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.4">
            <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2" />
            <path d="M18 14h-8" /><path d="M15 18h-5" /><path d="M10 6h8v4h-8V6Z" />
          </svg>
        </div>
        <p>No election news found</p>
        <p className="wel2-empty-sub">News will appear closer to the election</p>
      </div>
    );
  }

  return (
    <div className="wel2-news-wrap">
      {tone && (
        <div className="wel2-tone-bar">
          <span className="wel2-tone-label">Media Tone</span>
          <span className={`wel2-tone-value ${tone.trend === 'improving' ? 'wel2-tone-pos' : tone.trend === 'declining' ? 'wel2-tone-neg' : 'wel2-tone-neutral'}`}>
            {tone.trend || 'neutral'}
          </span>
        </div>
      )}
      <div className="wel2-news-grid">
        {articles.slice(0, 12).map((a, i) => {
          const hasImage = a.image && !a.image.includes('undefined');
          return (
            <a key={i} href={a.url} target="_blank" rel="noopener noreferrer" className="wel2-news-card">
              {hasImage && (
                <div className="wel2-news-thumb">
                  <img src={a.image} alt="" loading="lazy" onError={(e) => { e.target.style.display = 'none'; }} />
                </div>
              )}
              <div className="wel2-news-body">
                <div className="wel2-news-title">{a.title}</div>
                <div className="wel2-news-meta">
                  <span className="wel2-news-source">{a.source || 'News'}</span>
                  {a.date && <span className="wel2-news-date">{relativeTime(a.date)}</span>}
                </div>
              </div>
            </a>
          );
        })}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   LAST UPDATED FOOTER
   ═══════════════════════════════════════════════════════════════════ */

function Footer({ lastFetchTime, onRefresh, loading }) {
  return (
    <div className="wel2-footer">
      <span className="wel2-footer-time">
        {lastFetchTime ? `Updated ${relativeTime(lastFetchTime)}` : 'Loading...'}
      </span>
      <div className="wel2-footer-right">
        <span className="wel2-footer-sources">Polymarket &middot; Kalshi &middot; GDELT &middot; Google News</span>
        <button className="wel2-footer-refresh" onClick={onRefresh} disabled={loading} title="Refresh data">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
            className={loading ? 'wel2-spin' : ''}>
            <path d="M21 2v6h-6" /><path d="M3 12a9 9 0 0 1 15-6.7L21 8" />
            <path d="M3 22v-6h6" /><path d="M21 12a9 9 0 0 1-15 6.7L3 16" />
          </svg>
        </button>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   MAIN PANEL
   ═══════════════════════════════════════════════════════════════════ */

export default function WorldElectionPanel({ countryCode: initialCode, onClose, onCountryChange }) {
  const [currentCode, setCurrentCode] = useState(initialCode);
  const [activeTab, setActiveTab] = useState('overview');
  const [liveData, setLiveData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastFetchTime, setLastFetchTime] = useState(null);
  const intervalRef = useRef(null);

  const election = getWorldElection(currentCode);
  if (!election) return null;

  const isPresidential = election.electionType.toLowerCase().includes('presidential');
  const isCompleted = election.status === 'completed' || daysUntilElection(election.date) <= 0;
  const leadingParty = [...election.parties].sort((a, b) => (b.seats || b.polling || 0) - (a.seats || a.polling || 0))[0];

  // Fetch live data
  const fetchLive = useCallback(async () => {
    try {
      setLoading(true);
      const resp = await fetch(`${API_URL}/api/elections/world/${currentCode}`, {
        signal: AbortSignal.timeout(15000),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const json = await resp.json();
      if (json.success) {
        setLiveData(json.data);
        setLastFetchTime(new Date().toISOString());
        setError(null);
      }
    } catch (err) {
      console.warn(`[WorldElection] Fetch failed for ${currentCode}:`, err.message);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [currentCode]);

  useEffect(() => {
    setLiveData(null);
    setLastFetchTime(null);
    fetchLive();
    intervalRef.current = setInterval(fetchLive, 120_000);
    return () => clearInterval(intervalRef.current);
  }, [fetchLive]);

  const markets = liveData?.markets?.markets || [];
  const articles = liveData?.news?.articles || [];
  const tone = liveData?.news?.tone || null;

  const handleCountrySwitch = (code) => {
    setCurrentCode(code);
    setActiveTab('overview');
    if (onCountryChange) onCountryChange(code);
  };

  const mode = isCompleted && election.parties.some(p => p.seats) ? 'seats' : 'polling';

  const tabs = [
    { id: 'overview', label: isCompleted ? 'Results' : 'Dashboard', icon: (
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" />
        <rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" />
      </svg>
    )},
    { id: 'news', label: 'News', count: articles.length, icon: (
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2" />
      </svg>
    )},
  ];

  return (
    <div className="wel2-panel">
      {/* ── Country Map Hero ── */}
      <CountryMapHero countryCode={currentCode} partyColor={leadingParty?.color} />

      {/* ── Header ── */}
      <div className="wel2-header">
        <div className="wel2-header-main">
          <span className="wel2-flag">{election.flag}</span>
          <div className="wel2-header-text">
            <h2 className="wel2-title">
              {election.country}
              <CountrySwitcher currentCode={currentCode} onSwitch={handleCountrySwitch} />
            </h2>
            <div className="wel2-subtitle">{election.electionType}</div>
          </div>
          <CountdownRing date={election.date} status={election.status} />
        </div>
        <div className="wel2-header-meta">
          <span className="wel2-date-badge">{formatElectionDate(election.date)}</span>
          {election.dateNote && <span className="wel2-date-note">{election.dateNote}</span>}
          {!isCompleted && (
            <span className={`wel2-status-pill ${daysUntilElection(election.date) <= 30 ? 'wel2-status-imminent' : 'wel2-status-upcoming'}`}>
              {daysUntilElection(election.date) <= 30 ? 'Imminent' : 'Upcoming'}
            </span>
          )}
          {isCompleted && <span className="wel2-status-pill wel2-status-done">Completed</span>}
          {liveData && !error && (
            <span className="wel2-live-dot">
              <span className="wel2-live-pulse" /> Live
            </span>
          )}
        </div>
      </div>

      {/* ── Tabs ── */}
      <div className="wel2-tabs">
        {tabs.map(t => (
          <button
            key={t.id}
            className={`wel2-tab ${activeTab === t.id ? 'wel2-tab-active' : ''}`}
            onClick={() => setActiveTab(t.id)}
          >
            {t.icon}
            {t.label}
            {t.count > 0 && <span className="wel2-tab-count">{t.count}</span>}
          </button>
        ))}
      </div>

      {/* ── Content ── */}
      <div className="wel2-content">
        {loading && !liveData && (
          <div className="wel2-loading">
            <div className="wel2-loading-spinner" />
            Loading election data...
          </div>
        )}

        {/* OVERVIEW / DASHBOARD */}
        {activeTab === 'overview' && (
          <div className="wel2-dashboard">
            <div className="wel2-dashboard-grid">
              {/* Left Column */}
              <div className="wel2-dash-col wel2-dash-left">
                {/* Summary */}
                <div className="wel2-summary-card">
                  <p>{election.summary}</p>
                </div>

                {/* Hemicycle Chart */}
                <ExpandableCard
                  title={isCompleted ? 'Final Results' : isPresidential ? 'Candidate Standings' : 'Seat Projection'}
                  icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a10 10 0 0 1 10 10H12V2Z" /><path d="M12 12 2.1 14.5A10 10 0 0 0 12 22a10 10 0 0 0 9.9-8.5" /></svg>}
                  accentColor={leadingParty?.color}
                >
                  <HemicycleChart
                    parties={election.parties}
                    totalSeats={election.totalSeats}
                    majority={election.majority}
                    mode={mode}
                  />
                </ExpandableCard>

                {/* Polling Trends */}
                {election.pollingHistory && (
                  <ExpandableCard
                    title="Polling Trends"
                    icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg>}
                    accentColor="#22d3ee"
                  >
                    <PollingTrendChart pollingHistory={election.pollingHistory} parties={election.parties} />
                  </ExpandableCard>
                )}

                {/* Candidates (presidential) */}
                {isPresidential && election.candidates && (
                  <ExpandableCard
                    title="Candidates"
                    icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>}
                    count={election.candidates.length}
                    accentColor="#a78bfa"
                  >
                    <CandidateCards candidates={election.candidates} />
                  </ExpandableCard>
                )}

                {/* Coalitions */}
                {election.coalitions && election.coalitions.length > 0 && (
                  <ExpandableCard
                    title="Coalition Blocs"
                    icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="18" r="3" /><circle cx="6" cy="6" r="3" /><path d="M13 6h3a2 2 0 0 1 2 2v7" /><path d="M11 18H8a2 2 0 0 1-2-2V9" /></svg>}
                    accentColor="#f59e0b"
                  >
                    <CoalitionBlocs election={election} />
                  </ExpandableCard>
                )}

                {/* Previous Results */}
                {election.previousResults && (
                  <ExpandableCard
                    title={`Previous (${election.previousResults.year})`}
                    icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>}
                    defaultOpen={false}
                    accentColor="#94a3b8"
                  >
                    <PreviousResultsComparison election={election} />
                  </ExpandableCard>
                )}
              </div>

              {/* Right Column */}
              <div className="wel2-dash-col wel2-dash-right">
                {/* Key Issues */}
                {election.keyIssues && (
                  <ExpandableCard
                    title="Key Issues"
                    icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5Z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" /></svg>}
                    count={election.keyIssues.length}
                    accentColor="#f97316"
                  >
                    <KeyIssuesPills issues={election.keyIssues} />
                  </ExpandableCard>
                )}

                {/* Prediction Markets */}
                <ExpandableCard
                  title="Prediction Markets"
                  icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18" /><path d="M18 17V9" /><path d="M13 17V5" /><path d="M8 17v-3" /></svg>}
                  count={filterRelevantMarkets(markets, election).length || undefined}
                  accentColor="#4ade80"
                >
                  <MarketCards markets={markets} election={election} />
                </ExpandableCard>

                {/* Electoral System */}
                <ExpandableCard
                  title="Electoral System"
                  icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" /></svg>}
                  defaultOpen={false}
                  accentColor="#64748b"
                >
                  <div className="wel2-system-text">{election.system}</div>
                  {election.totalSeats && (
                    <div className="wel2-system-badges">
                      <span className="wel2-sys-badge">{election.totalSeats} total seats</span>
                      {election.majority && <span className="wel2-sys-badge wel2-sys-majority">{election.majority} for majority</span>}
                    </div>
                  )}
                  {(election.runoff || election.primaryDate) && (
                    <div className="wel2-system-dates">
                      {election.primaryDate && (
                        <div className="wel2-sys-date-row">
                          <span>Primary</span><span>{formatElectionDate(election.primaryDate)}</span>
                        </div>
                      )}
                      <div className="wel2-sys-date-row">
                        <span>Election Day</span><span>{formatElectionDate(election.date)}</span>
                      </div>
                      {election.runoff && (
                        <div className="wel2-sys-date-row">
                          <span>Runoff</span><span>{formatElectionDate(election.runoff)}</span>
                        </div>
                      )}
                    </div>
                  )}
                </ExpandableCard>

                {/* Party Profiles */}
                <ExpandableCard
                  title="Party Profiles"
                  icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /></svg>}
                  count={election.parties.length}
                  defaultOpen={false}
                  accentColor="#818cf8"
                >
                  <PartyProfileCards parties={election.parties} />
                </ExpandableCard>
              </div>
            </div>
          </div>
        )}

        {/* NEWS TAB */}
        {activeTab === 'news' && (
          <NewsGrid articles={articles} tone={tone} />
        )}
      </div>

      {/* ── Footer ── */}
      <Footer lastFetchTime={lastFetchTime} onRefresh={fetchLive} loading={loading} />
    </div>
  );
}
