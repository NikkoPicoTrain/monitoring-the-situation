import { useState, useMemo } from 'react';
import { timeAgo } from '../../utils/time';

function fmt(n, decimals = 1) {
  if (n == null) return '—';
  return Number(n).toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

function Sparkline({ trend, inverted = false }) {
  if (!trend || trend.length < 2) return null;
  const min = Math.min(...trend);
  const max = Math.max(...trend);
  const range = max - min || 1;
  const latest = trend[trend.length - 1];
  const prev = trend[trend.length - 2];
  const rising = latest >= prev;
  const color = inverted ? (rising ? '#ff6b6b' : '#4ecdc4') : (rising ? '#4ecdc4' : '#ff6b6b');
  const pts = trend.map((v, i) => `${(i / (trend.length - 1)) * 100},${28 - ((v - min) / range) * 24}`);
  return (
    <svg viewBox="0 0 100 32" preserveAspectRatio="none" style={{ width: '100%', height: 28, display: 'block' }}>
      <polyline fill="none" stroke={color} strokeWidth="1.5" points={pts.join(' ')} />
    </svg>
  );
}

function SeriesRow({ series, inverted = false }) {
  const changeColor = series.change > 0 ? (inverted ? '#ff6b6b' : '#4ecdc4') : series.change < 0 ? (inverted ? '#4ecdc4' : '#ff6b6b') : '#8899aa';
  return (
    <div style={{ padding: '8px 12px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
        <span style={{ fontSize: 11, color: 'var(--text-primary, #e0e8f0)', fontWeight: 500 }}>{series.name}</span>
        <div style={{ textAlign: 'right' }}>
          <span style={{ fontSize: 15, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{fmt(series.value, 1)}</span>
          <span style={{ fontSize: 10, color: '#8899aa', marginLeft: 4 }}>{series.unit}</span>
        </div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ width: '60%' }}><Sparkline trend={series.trend} inverted={inverted} /></div>
        <div style={{ fontSize: 10, color: changeColor, fontWeight: 600 }}>
          {series.change != null && `MoM: ${series.change > 0 ? '+' : ''}${fmt(series.change, 2)}`}
          {series.yoyPct != null && ` · YoY: ${series.yoyPct > 0 ? '+' : ''}${fmt(series.yoyPct)}%`}
        </div>
      </div>
    </div>
  );
}

const TABS = ['Employment', 'Inflation (CPI)', 'Demographics', 'Wages'];

export function BLSPanel({ data, loading, onRefresh }) {
  const [tab, setTab] = useState('Employment');

  const seriesList = useMemo(() => {
    if (!data) return [];
    switch (tab) {
      case 'Employment': return data.employment || [];
      case 'Inflation (CPI)': return [...(data.cpi || []), ...(data.cpiComponents || [])];
      case 'Demographics': return data.demographics || [];
      case 'Wages': return data.wages || [];
      default: return [];
    }
  }, [data, tab]);

  if (loading && !data) return <div className="panel-loading">Loading BLS data...</div>;
  if (!data) return <div className="panel-empty">No BLS data available</div>;

  const { summary } = data;
  const isInverted = tab === 'Inflation (CPI)'; // rising CPI = bad

  return (
    <div className="commodities-panel">
      <div className="cmd-summary">
        <div className="cmd-stat">
          <span className="cmd-stat-value">{fmt(summary.unemploymentRate)}%</span>
          <span className="cmd-stat-label">Unemployment</span>
        </div>
        <div className="cmd-stat">
          <span className="cmd-stat-value" style={{ color: summary.payrollsChange > 0 ? '#4ecdc4' : '#ff6b6b' }}>
            {summary.payrollsChange > 0 ? '+' : ''}{fmt(summary.payrollsChange, 0)}K
          </span>
          <span className="cmd-stat-label">Payrolls</span>
        </div>
        <div className="cmd-stat">
          <span className="cmd-stat-value" style={{ color: summary.inflationRate > 3 ? '#ff6b6b' : '#4ecdc4' }}>
            {fmt(summary.inflationRate)}%
          </span>
          <span className="cmd-stat-label">CPI YoY</span>
        </div>
        <div className="cmd-stat">
          <span className="cmd-stat-value">${fmt(summary.avgHourlyEarnings)}</span>
          <span className="cmd-stat-label">Avg Hourly</span>
        </div>
      </div>

      <div className="cmd-filters">
        {TABS.map(t => (
          <button key={t} className={`cmd-filter${tab === t ? ' active' : ''}`} onClick={() => setTab(t)}>{t}</button>
        ))}
        <button className="dp-refresh-btn" onClick={onRefresh} title="Refresh" style={{ marginLeft: 'auto' }}>↻</button>
      </div>

      <div style={{ maxHeight: 400, overflow: 'auto' }}>
        {seriesList.length === 0 && <div style={{ padding: 16, color: '#8899aa', fontSize: 12 }}>No data available for this tab.</div>}
        {seriesList.map((s, i) => <SeriesRow key={i} series={s} inverted={isInverted} />)}
      </div>

      <div style={{ padding: '8px 12px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', fontSize: 9, color: '#556677' }}>
        <span>Data: Bureau of Labor Statistics</span>
        {data.updatedAt && <span>Updated {timeAgo(data.updatedAt)}</span>}
      </div>
    </div>
  );
}
