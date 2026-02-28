import { useState, useMemo } from 'react';
import { timeAgo } from '../../utils/time';

const SEVERITY_COLORS = {
  critical: '#ff4444', high: '#ff8c00', moderate: '#ffd700', low: '#4ecdc4', minor: '#8899aa',
};

function EarthquakeRow({ quake }) {
  const color = SEVERITY_COLORS[quake.severity] || '#8899aa';
  return (
    <a href={quake.url} target="_blank" rel="noopener noreferrer"
      style={{ display: 'flex', gap: 10, padding: '8px 12px', borderBottom: '1px solid rgba(255,255,255,0.04)', textDecoration: 'none', alignItems: 'center' }}>
      <div style={{
        width: 36, height: 36, borderRadius: '50%', background: `${color}22`, border: `2px solid ${color}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 13, color,
        flexShrink: 0,
      }}>
        {quake.magnitude?.toFixed(1)}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 12, color: 'var(--text-primary, #e0e8f0)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {quake.place}
        </div>
        <div style={{ fontSize: 10, color: '#8899aa', display: 'flex', gap: 8, marginTop: 2 }}>
          <span>Depth: {quake.depth}km</span>
          <span>{timeAgo(quake.time)}</span>
          {quake.tsunami && <span style={{ color: '#ff4444', fontWeight: 600 }}>TSUNAMI</span>}
          {quake.alert && <span style={{ color: SEVERITY_COLORS[quake.alert] || '#ffd700' }}>PAGER: {quake.alert}</span>}
        </div>
      </div>
    </a>
  );
}

const TABS = ['Recent (24h)', 'Significant', 'Past 7 Days'];
const MAG_FILTERS = ['All', 'M5+', 'M6+', 'M7+'];

export function EarthquakePanel({ data, loading, onRefresh }) {
  const [tab, setTab] = useState('Recent (24h)');
  const [magFilter, setMagFilter] = useState('All');

  const events = useMemo(() => {
    let list;
    if (tab === 'Significant') list = data?.significant || [];
    else if (tab === 'Past 7 Days') list = data?.weeklyM45 || [];
    else list = data?.recent || [];

    const minMag = magFilter === 'M5+' ? 5 : magFilter === 'M6+' ? 6 : magFilter === 'M7+' ? 7 : 0;
    if (minMag > 0) list = list.filter(e => e.magnitude >= minMag);
    return list;
  }, [data, tab, magFilter]);

  if (loading && !data) return <div className="panel-loading">Loading earthquake data...</div>;
  if (!data) return <div className="panel-empty">No earthquake data available</div>;

  const { summary } = data;

  return (
    <div className="commodities-panel">
      {/* Summary bar */}
      <div className="cmd-summary">
        <div className="cmd-stat">
          <span className="cmd-stat-value">{summary.totalPast24h}</span>
          <span className="cmd-stat-label">Past 24h</span>
        </div>
        <div className="cmd-stat">
          <span className="cmd-stat-value">{summary.totalPast7d}</span>
          <span className="cmd-stat-label">Past 7d</span>
        </div>
        <div className="cmd-stat">
          <span className="cmd-stat-value" style={{ color: summary.criticalCount > 0 ? '#ff4444' : '#4ecdc4' }}>
            {summary.criticalCount}
          </span>
          <span className="cmd-stat-label">Critical</span>
        </div>
        <div className="cmd-stat">
          <span className="cmd-stat-value" style={{ color: summary.maxMagnitude >= 6 ? '#ff8c00' : '#4ecdc4' }}>
            M{summary.maxMagnitude?.toFixed(1) || '—'}
          </span>
          <span className="cmd-stat-label">Max Mag</span>
        </div>
      </div>

      {/* Tsunami warning */}
      {summary.hasTsunamiWarning && (
        <div style={{ padding: '8px 12px', background: '#ff444415', borderBottom: '1px solid #ff444433', fontSize: 11, color: '#ff4444', fontWeight: 600 }}>
          Active Tsunami Warning
        </div>
      )}

      {/* Tabs */}
      <div className="cmd-filters">
        {TABS.map(t => (
          <button key={t} className={`cmd-filter${tab === t ? ' active' : ''}`} onClick={() => setTab(t)}>{t}</button>
        ))}
        <button className="dp-refresh-btn" onClick={onRefresh} title="Refresh" style={{ marginLeft: 'auto' }}>↻</button>
      </div>

      {/* Magnitude filter */}
      <div style={{ display: 'flex', gap: 4, padding: '6px 12px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
        {MAG_FILTERS.map(f => (
          <button key={f} onClick={() => setMagFilter(f)} style={{
            padding: '2px 8px', borderRadius: 10, fontSize: 10, cursor: 'pointer',
            border: `1px solid ${magFilter === f ? '#ffd700' : 'rgba(255,255,255,0.08)'}`,
            background: magFilter === f ? '#ffd70022' : 'transparent',
            color: magFilter === f ? '#ffd700' : '#8899aa',
          }}>{f}</button>
        ))}
      </div>

      {/* Event list */}
      <div style={{ maxHeight: 400, overflow: 'auto' }}>
        {events.length === 0 && <div style={{ padding: 16, color: '#8899aa', fontSize: 12 }}>No earthquakes match this filter.</div>}
        {events.map(eq => <EarthquakeRow key={eq.id} quake={eq} />)}
      </div>

      {/* Footer */}
      <div style={{ padding: '8px 12px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', fontSize: 9, color: '#556677' }}>
        <span>Data: USGS Earthquake Hazards Program</span>
        {data.updatedAt && <span>Updated {timeAgo(data.updatedAt)}</span>}
      </div>
    </div>
  );
}
