/**
 * SevereWeatherPanel — displays active severe weather, natural disasters, and earthquakes.
 * Three top-level modes: Weather (USGS/NWS), Disasters (NASA EONET / ReliefWeb), Earthquakes (USGS)
 */

import { useState, useRef, useEffect, useMemo } from 'react';
import { timeAgoShort, timeAgo } from '../../utils/time';
import './severeWeather.css';

/* ─── Weather sub-tab config ─── */
const WEATHER_TABS = [
  { id: 'all', label: 'All' },
  { id: 'earthquake', label: 'Earthquakes' },
  { id: 'storm', label: 'Storms' },
  { id: 'volcano', label: 'Volcanoes' },
  { id: 'other', label: 'Other' },
];

const SEVERITY_COLORS = {
  extreme: '#ff4444',
  severe: '#ff8c00',
  major: '#e6a020',
  moderate: '#f5c542',
  minor: '#88cc88',
};

const TYPE_ICONS = {
  earthquake: '🌍',
  storm: '🌀',
  wildfire: '🔥',
  volcano: '🌋',
  flood: '🌊',
  ice: '❄️',
  dust: '💨',
  landslide: '⛰️',
  drought: '☀️',
  other: '⚠️',
};

/* ─── Disaster constants ─── */
const DISASTER_SEV_COLORS = {
  critical: '#ff4444',
  high: '#ff8c00',
  moderate: '#ffd700',
  low: '#4ecdc4',
};

const SEVERITY_ORDER = { critical: 0, high: 1, moderate: 2, low: 3 };

const CATEGORY_META = {
  earthquake: { icon: '🔴', label: 'Earthquake' },
  flood: { icon: '🌊', label: 'Flood' },
  wildfire: { icon: '🔥', label: 'Wildfire' },
  volcano: { icon: '🌋', label: 'Volcano' },
  storm: { icon: '🌀', label: 'Storm' },
  drought: { icon: '☀️', label: 'Drought' },
  landslide: { icon: '⛰️', label: 'Landslide' },
  other: { icon: '⚠️', label: 'Other' },
};

const DISASTER_TABS = [
  { id: 'events', label: 'Active Events' },
  { id: 'reliefweb', label: 'ReliefWeb' },
  { id: 'summary', label: 'Summary' },
];

/* ─── Earthquake constants ─── */
const EQ_SEVERITY_COLORS = {
  critical: '#ff4444', high: '#ff8c00', moderate: '#ffd700', low: '#4ecdc4', minor: '#8899aa',
};

const EQ_TABS = ['Recent (24h)', 'Significant', 'Past 7 Days'];
const MAG_FILTERS = ['All', 'M5+', 'M6+', 'M7+'];

/* ─── Earthquake Tab Content ─── */

function EarthquakeRow({ quake, onClick }) {
  const color = EQ_SEVERITY_COLORS[quake.severity] || '#8899aa';
  return (
    <button
      className="severe-event-item"
      type="button"
      onClick={() => onClick?.(quake)}
      style={{ width: '100%', textAlign: 'left' }}
    >
      <div style={{
        width: 36, height: 36, borderRadius: '50%', background: `${color}22`, border: `2px solid ${color}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 13, color,
        flexShrink: 0,
      }}>
        {quake.magnitude?.toFixed(1)}
      </div>
      <div className="severe-event-info">
        <div className="severe-event-title">{quake.place}</div>
        <div className="severe-event-meta">
          <span>Depth: {quake.depth}km</span>
          <span>{timeAgo(quake.time)}</span>
          {quake.tsunami && <span style={{ color: '#ff4444', fontWeight: 600 }}>TSUNAMI</span>}
          {quake.alert && <span style={{ color: EQ_SEVERITY_COLORS[quake.alert] || '#ffd700' }}>PAGER: {quake.alert}</span>}
        </div>
      </div>
      <span
        className="severe-event-severity"
        style={{ background: EQ_SEVERITY_COLORS[quake.severity] || '#666' }}
      >
        {quake.severity}
      </span>
    </button>
  );
}

function EarthquakeContent({ earthquakeData, earthquakeLoading, onRefreshEarthquakes, onQuakeClick }) {
  const [tab, setTab] = useState('Recent (24h)');
  const [magFilter, setMagFilter] = useState('All');

  const events = useMemo(() => {
    if (!earthquakeData) return [];
    let list;
    // "Significant" = USGS significant events (past day + week) plus any M5.5+ from recent
    if (tab === 'Significant') {
      const sig = earthquakeData.significant || [];
      const sigIds = new Set(sig.map(e => e.id));
      const highMag = (earthquakeData.recent || []).filter(e => e.magnitude >= 5.5 && !sigIds.has(e.id));
      list = [...sig, ...highMag].sort((a, b) => new Date(b.time) - new Date(a.time));
    } else if (tab === 'Past 7 Days') {
      list = earthquakeData.weeklyM45 || [];
    } else {
      list = earthquakeData.recent || [];
    }
    const minMag = magFilter === 'M5+' ? 5 : magFilter === 'M6+' ? 6 : magFilter === 'M7+' ? 7 : 0;
    if (minMag > 0) list = list.filter(e => e.magnitude >= minMag);
    return list;
  }, [earthquakeData, tab, magFilter]);

  if (earthquakeLoading && !earthquakeData) {
    return (
      <div className="severe-loading">
        <span className="severe-loading-dot" />
        Loading earthquake data...
      </div>
    );
  }

  if (!earthquakeData) {
    return <div className="severe-empty">No earthquake data available</div>;
  }

  const { summary } = earthquakeData;

  return (
    <>
      {/* Summary stats bar */}
      <div className="disaster-stats">
        <div className="disaster-stat">
          <span className="disaster-stat-val">{summary?.totalPast24h || 0}</span>
          <span className="disaster-stat-lbl">24h</span>
        </div>
        <div className="disaster-stat">
          <span className="disaster-stat-val">{summary?.totalPast7d || 0}</span>
          <span className="disaster-stat-lbl">7 days</span>
        </div>
        <div className="disaster-stat">
          <span className="disaster-stat-val" style={{ color: (summary?.criticalCount || 0) > 0 ? '#ff4444' : '#4ecdc4' }}>
            {summary?.criticalCount || 0}
          </span>
          <span className="disaster-stat-lbl">Critical</span>
        </div>
        <div className="disaster-stat">
          <span className="disaster-stat-val" style={{ color: (summary?.maxMagnitude || 0) >= 6 ? '#ff8c00' : '#4ecdc4' }}>
            M{summary?.maxMagnitude?.toFixed(1) || '—'}
          </span>
          <span className="disaster-stat-lbl">Max Mag</span>
        </div>
      </div>

      {/* Tsunami warning */}
      {summary?.hasTsunamiWarning && (
        <div style={{ padding: '8px 12px', background: '#ff444415', borderBottom: '1px solid #ff444433', fontSize: 11, color: '#ff4444', fontWeight: 600 }}>
          Active Tsunami Warning
        </div>
      )}

      {/* Tabs */}
      <div className="severe-tabs">
        {EQ_TABS.map(t => (
          <button key={t} className={`severe-tab${tab === t ? ' severe-tab--active' : ''}`} onClick={() => setTab(t)}>{t}</button>
        ))}
        <button className="disaster-refresh-btn" onClick={onRefreshEarthquakes} disabled={earthquakeLoading}>
          {earthquakeLoading ? '...' : '↻'}
        </button>
      </div>

      {/* Magnitude filter */}
      <div className="disaster-filters">
        <div className="disaster-filter-row">
          <span className="disaster-filter-lbl">Min Mag</span>
          {MAG_FILTERS.map(f => (
            <button
              key={f}
              className={`disaster-filter-chip${magFilter === f ? ' disaster-filter-chip--active' : ''}`}
              onClick={() => setMagFilter(f)}
            >{f}</button>
          ))}
        </div>
      </div>

      {/* Info note */}
      <div style={{ padding: '4px 12px', fontSize: 9, color: '#667788', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
        Magnitude: energy released (log scale). M5=moderate, M6=strong, M7+=major. PAGER: USGS impact alert (green/yellow/orange/red). Depth in km below surface.
      </div>

      {/* Event list */}
      <div className="severe-event-list">
        {events.length === 0 && !earthquakeLoading && (
          <div className="severe-empty">No earthquakes match this filter</div>
        )}
        {events.map(eq => <EarthquakeRow key={eq.id} quake={eq} onClick={onQuakeClick} />)}
      </div>

      <div className="severe-panel-footer">
        <span className="severe-panel-sources">USGS Earthquake Hazards Program</span>
        {earthquakeData?.updatedAt && (
          <span className="severe-panel-sources">Updated {timeAgo(earthquakeData.updatedAt)}</span>
        )}
      </div>
    </>
  );
}

/* ─── Disaster Tab Content ─── */

function DisasterContent({ disasterData, disasterLoading, onRefreshDisasters, onEventClick }) {
  const [disasterTab, setDisasterTab] = useState('events');
  const [sevFilter, setSevFilter] = useState('all');
  const [catFilter, setCatFilter] = useState('all');

  const events = disasterData?.activeEvents || [];
  const reliefItems = disasterData?.recentDisasters || [];

  const categories = useMemo(() => {
    const cats = new Set(events.map((e) => e.category).filter(Boolean));
    return ['all', ...Array.from(cats).sort()];
  }, [events]);

  const sortedFiltered = useMemo(() => {
    let result = [...events];
    if (sevFilter !== 'all') result = result.filter((e) => e.severity === sevFilter);
    if (catFilter !== 'all') result = result.filter((e) => e.category === catFilter);
    result.sort((a, b) => {
      const sevDiff = (SEVERITY_ORDER[a.severity] ?? 9) - (SEVERITY_ORDER[b.severity] ?? 9);
      if (sevDiff !== 0) return sevDiff;
      return new Date(b.date || 0) - new Date(a.date || 0);
    });
    return result;
  }, [events, sevFilter, catFilter]);

  const categoryBreakdown = useMemo(() => {
    const counts = {};
    events.forEach((e) => {
      const cat = e.category || 'other';
      counts[cat] = (counts[cat] || 0) + 1;
    });
    return Object.entries(counts)
      .sort(([, a], [, b]) => b - a)
      .map(([cat, count]) => ({ cat, count, meta: CATEGORY_META[cat] || CATEGORY_META.other }));
  }, [events]);

  const maxCatCount = Math.max(1, ...categoryBreakdown.map((c) => c.count));

  if (disasterLoading && !disasterData) {
    return (
      <div className="severe-loading">
        <span className="severe-loading-dot" />
        Loading disaster data...
      </div>
    );
  }

  if (!disasterData) {
    return <div className="severe-empty">No disaster data available</div>;
  }

  return (
    <>
      {/* Summary stats bar */}
      <div className="disaster-stats">
        <div className="disaster-stat">
          <span className="disaster-stat-val">{events.length}</span>
          <span className="disaster-stat-lbl">Active</span>
        </div>
        {['critical', 'high', 'moderate', 'low'].map((sev) => (
          <div key={sev} className="disaster-stat">
            <span className="disaster-stat-val" style={{ color: DISASTER_SEV_COLORS[sev] }}>
              {disasterData.summary?.bySeverity?.[sev] || 0}
            </span>
            <span className="disaster-stat-lbl">{sev}</span>
          </div>
        ))}
      </div>

      {/* Info note */}
      <div style={{ padding: '4px 12px', fontSize: 9, color: '#667788', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
        NASA EONET tracks natural events globally. Severity: critical (volcanoes, major quakes), high (floods, wildfires, storms), moderate (landslides, snow), low (ice, water color changes).
      </div>

      {/* Sub-tabs */}
      <div className="severe-tabs">
        {DISASTER_TABS.map((tab) => {
          const count = tab.id === 'events' ? events.length : tab.id === 'reliefweb' ? reliefItems.length : null;
          return (
            <button
              key={tab.id}
              className={`severe-tab${disasterTab === tab.id ? ' severe-tab--active' : ''}${count === 0 ? ' severe-tab--empty' : ''}`}
              onClick={() => setDisasterTab(tab.id)}
            >
              {tab.label}
              {count != null && count > 0 && <span className="severe-tab-count">{count}</span>}
            </button>
          );
        })}
        <button className="disaster-refresh-btn" onClick={onRefreshDisasters} disabled={disasterLoading}>
          {disasterLoading ? '...' : '↻'}
        </button>
      </div>

      {/* Active Events tab */}
      {disasterTab === 'events' && (
        <div className="severe-event-list">
          {/* Severity + Category filters */}
          <div className="disaster-filters">
            <div className="disaster-filter-row">
              <span className="disaster-filter-lbl">Severity</span>
              {['all', 'critical', 'high', 'moderate', 'low'].map((f) => (
                <button
                  key={f}
                  className={`disaster-filter-chip${sevFilter === f ? ' disaster-filter-chip--active' : ''}`}
                  style={sevFilter === f && f !== 'all' ? { borderColor: DISASTER_SEV_COLORS[f], color: DISASTER_SEV_COLORS[f] } : {}}
                  onClick={() => setSevFilter(f)}
                >
                  {f}
                </button>
              ))}
            </div>
            {categories.length > 2 && (
              <div className="disaster-filter-row">
                <span className="disaster-filter-lbl">Type</span>
                {categories.map((c) => (
                  <button
                    key={c}
                    className={`disaster-filter-chip${catFilter === c ? ' disaster-filter-chip--active' : ''}`}
                    onClick={() => setCatFilter(c)}
                  >
                    {c === 'all' ? 'all' : (CATEGORY_META[c]?.icon || '') + ' ' + (CATEGORY_META[c]?.label || c)}
                  </button>
                ))}
              </div>
            )}
          </div>

          {sortedFiltered.map((event) => {
            const cat = CATEGORY_META[event.category] || CATEGORY_META.other;
            return (
              <button
                key={event.id}
                className="severe-event-item"
                type="button"
                onClick={() => onEventClick?.(event)}
              >
                <span className="severe-event-icon">{event.icon || cat.icon}</span>
                <div className="severe-event-info">
                  <div className="severe-event-title">{event.title}</div>
                  <div className="severe-event-meta">
                    {event.location && <span>{event.location}</span>}
                    {event.categoryLabel || cat.label ? <span>{event.categoryLabel || cat.label}</span> : null}
                    {event.date && <span>{timeAgo(event.date)}</span>}
                    {event.source && <span>{event.source}</span>}
                  </div>
                </div>
                <span
                  className="severe-event-severity"
                  style={{ background: DISASTER_SEV_COLORS[event.severity] || '#666' }}
                >
                  {event.severity}
                </span>
              </button>
            );
          })}
          {sortedFiltered.length === 0 && !disasterLoading && (
            <div className="severe-empty">No events matching filters</div>
          )}
        </div>
      )}

      {/* ReliefWeb tab */}
      {disasterTab === 'reliefweb' && (
        <div className="severe-event-list">
          <div className="disaster-section-note">
            Recent humanitarian reports from ReliefWeb (UN OCHA) — tracks global disaster response and humanitarian crises.
          </div>
          {reliefItems.length === 0 && !disasterLoading && (
            <div className="severe-empty">No ReliefWeb reports available</div>
          )}
          {reliefItems.slice(0, 12).map((item) => (
            <a
              key={item.id}
              className="disaster-relief-item"
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <div className="disaster-relief-title">{item.title}</div>
              <div className="disaster-relief-meta">
                {item.countries?.length > 0 && <span>{item.countries.join(', ')}</span>}
                {item.type?.length > 0 && <span>{item.type.join(', ')}</span>}
                {item.date && <span>{timeAgo(item.date)}</span>}
              </div>
            </a>
          ))}
        </div>
      )}

      {/* Summary tab */}
      {disasterTab === 'summary' && (
        <div className="severe-event-list">
          <div className="disaster-section-note">
            Breakdown of active events by category
          </div>
          <div className="disaster-breakdown">
            {categoryBreakdown.map(({ cat, count, meta }) => (
              <div key={cat} className="disaster-bar-row">
                <span className="disaster-bar-label">{meta.icon} {meta.label}</span>
                <div className="disaster-bar-track">
                  <div
                    className="disaster-bar-fill"
                    style={{ width: `${(count / maxCatCount) * 100}%` }}
                  />
                </div>
                <span className="disaster-bar-count">{count}</span>
              </div>
            ))}
            {categoryBreakdown.length === 0 && (
              <div className="severe-empty">No category data</div>
            )}
          </div>
          <div className="disaster-trend">
            {events.length > 0
              ? `Tracking ${events.length} active event${events.length !== 1 ? 's' : ''} across ${categoryBreakdown.length} categor${categoryBreakdown.length !== 1 ? 'ies' : 'y'}. ${(disasterData.summary?.bySeverity?.critical || 0) > 0 ? `${disasterData.summary.bySeverity.critical} critical event${disasterData.summary.bySeverity.critical !== 1 ? 's' : ''} require immediate attention.` : 'No critical-level events at this time.'}`
              : 'No active events detected. Monitoring continues.'}
          </div>
        </div>
      )}

      <div className="severe-panel-footer">
        <span className="severe-panel-sources">NASA EONET + ReliefWeb</span>
        {disasterData?.lastUpdated && (
          <span className="severe-panel-sources">Updated {timeAgo(disasterData.lastUpdated)}</span>
        )}
      </div>
    </>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   Main Panel — top-level mode toggle: Weather / Disasters / Earthquakes
   ═══════════════════════════════════════════════════════════════════ */

export function SevereWeatherPanel({
  visible,
  events,
  loading,
  onClose,
  onRefresh,
  onEventClick,
  selectedEventId,
  disasterData,
  disasterLoading,
  onRefreshDisasters,
  onDisasterEventClick,
  earthquakeData,
  earthquakeLoading,
  onRefreshEarthquakes,
  onQuakeClick,
}) {
  const [mode, setMode] = useState('weather'); // 'weather' | 'disasters' | 'earthquakes'
  const [activeTab, setActiveTab] = useState('all');
  const listRef = useRef(null);
  const selectedRef = useRef(null);

  // Auto-scroll to selected event when it changes
  useEffect(() => {
    if (selectedEventId && selectedRef.current && listRef.current) {
      selectedRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [selectedEventId]);

  // Switch to the correct tab when an event is selected from the map
  useEffect(() => {
    if (!selectedEventId) return;
    const ev = events.find((e) => e.id === selectedEventId);
    if (!ev) return;
    const inCurrentTab = activeTab === 'all' ||
      (activeTab === 'other' && !['earthquake', 'storm', 'volcano'].includes(ev.type)) ||
      ev.type === activeTab;
    if (!inCurrentTab) setActiveTab('all');
    if (mode !== 'weather') setMode('weather');
  }, [selectedEventId, events]);

  if (!visible) return null;

  const filtered = activeTab === 'all'
    ? events
    : activeTab === 'other'
      ? events.filter((e) => !['earthquake', 'storm', 'volcano'].includes(e.type))
      : events.filter((e) => e.type === activeTab);

  const counts = {
    all: events.length,
    earthquake: events.filter((e) => e.type === 'earthquake').length,
    storm: events.filter((e) => e.type === 'storm').length,
    volcano: events.filter((e) => e.type === 'volcano').length,
    other: events.filter((e) => !['earthquake', 'storm', 'volcano'].includes(e.type)).length,
  };

  const disasterCount = disasterData?.activeEvents?.length || 0;
  const eqCount = earthquakeData?.summary?.totalPast24h || 0;

  return (
    <div className="severe-weather-integrated">
      {/* Top-level mode toggle */}
      <div className="severe-mode-toggle">
        <button
          className={`severe-mode-btn${mode === 'weather' ? ' severe-mode-btn--active' : ''}`}
          onClick={() => setMode('weather')}
        >
          Weather
          {events.length > 0 && <span className="severe-mode-count">{events.length}</span>}
        </button>
        <button
          className={`severe-mode-btn${mode === 'disasters' ? ' severe-mode-btn--active' : ''}`}
          onClick={() => setMode('disasters')}
        >
          Disasters
          {disasterCount > 0 && <span className="severe-mode-count">{disasterCount}</span>}
        </button>
        <button
          className={`severe-mode-btn${mode === 'earthquakes' ? ' severe-mode-btn--active' : ''}`}
          onClick={() => setMode('earthquakes')}
        >
          Quakes
          {eqCount > 0 && <span className="severe-mode-count">{eqCount}</span>}
        </button>
      </div>

      {/* ── Weather mode ── */}
      {mode === 'weather' && (
        <>
          <div className="severe-panel-header">
            <div className="severe-panel-title-row">
              <span className="severe-panel-title">Global Severe Events</span>
              <span className="severe-panel-count">{events.length} active</span>
            </div>
            <div className="severe-panel-actions">
              <button className="severe-btn-refresh" onClick={onRefresh} disabled={loading}>
                {loading ? '...' : '↻'}
              </button>
            </div>
          </div>

          <div className="severe-tabs">
            {WEATHER_TABS.map((tab) => (
              <button
                key={tab.id}
                className={`severe-tab${activeTab === tab.id ? ' severe-tab--active' : ''}${counts[tab.id] === 0 ? ' severe-tab--empty' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
                {counts[tab.id] > 0 && <span className="severe-tab-count">{counts[tab.id]}</span>}
              </button>
            ))}
          </div>

          <div className="severe-event-list" ref={listRef}>
            {loading && events.length === 0 && (
              <div className="severe-loading">
                <span className="severe-loading-dot" />
                Loading severe events...
              </div>
            )}
            {!loading && filtered.length === 0 && (
              <div className="severe-empty">No active events in this category</div>
            )}
            {filtered.map((event) => (
              <button
                key={event.id}
                ref={event.id === selectedEventId ? selectedRef : undefined}
                className={`severe-event-item${event.id === selectedEventId ? ' severe-event-item--selected' : ''}`}
                onClick={() => onEventClick?.(event)}
                type="button"
              >
                <span className="severe-event-icon">{TYPE_ICONS[event.type] || '⚠️'}</span>
                <div className="severe-event-info">
                  <div className="severe-event-title">{event.title}</div>
                  <div className="severe-event-meta">
                    {event.place && <span>{event.place}</span>}
                    {event.magnitude && <span>M{event.magnitude.toFixed(1)}</span>}
                    {event.category && event.type !== 'earthquake' && <span>{event.category}</span>}
                    {event.time && <span>{timeAgoShort(event.time)}</span>}
                  </div>
                </div>
                <span
                  className="severe-event-severity"
                  style={{ background: SEVERITY_COLORS[event.severity] || SEVERITY_COLORS.moderate }}
                >
                  {event.severity}
                </span>
              </button>
            ))}
          </div>

          <div className="severe-panel-footer">
            <span className="severe-panel-sources">USGS + NASA EONET</span>
          </div>
        </>
      )}

      {/* ── Disasters mode ── */}
      {mode === 'disasters' && (
        <DisasterContent
          disasterData={disasterData}
          disasterLoading={disasterLoading}
          onRefreshDisasters={onRefreshDisasters}
          onEventClick={onDisasterEventClick}
        />
      )}

      {/* ── Earthquakes mode ── */}
      {mode === 'earthquakes' && (
        <EarthquakeContent
          earthquakeData={earthquakeData}
          earthquakeLoading={earthquakeLoading}
          onRefreshEarthquakes={onRefreshEarthquakes}
          onQuakeClick={onQuakeClick}
        />
      )}
    </div>
  );
}

export default SevereWeatherPanel;
