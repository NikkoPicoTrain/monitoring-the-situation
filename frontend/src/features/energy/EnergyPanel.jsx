import { useState, useMemo } from 'react';
import { timeAgo } from '../../utils/time';

function fmt(n, decimals = 1) {
  if (n == null) return '—';
  return Number(n).toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

const CATEGORY_COLORS = { petroleum: '#f59e0b', 'natural-gas': '#3b82f6', electricity: '#22c55e' };
const CATEGORY_LABELS = { petroleum: 'Petroleum', 'natural-gas': 'Natural Gas', electricity: 'Electricity' };

const DATA_TOOLTIPS = {
  crude_inventory: 'Total US commercial crude oil stocks (excl. SPR). Indicates supply buffer. Rising = oversupply or weak demand; falling = tightening market.',
  crude_production: 'US domestic crude oil production rate. Higher production can ease prices; lower can tighten global supply.',
  spr_level: 'Strategic Petroleum Reserve — US emergency crude oil stockpile. Drawn down during crises (wars, hurricanes). Normal ~600M bbl, currently depleted.',
  ng_storage: 'Underground natural gas working storage volume. Seasonally filled in summer, drawn in winter for heating. Below 5-year avg = bullish for prices.',
  ng_price: 'Henry Hub spot price — US benchmark for natural gas trading. MMBtu = Million British Thermal Units (standard energy unit for gas).',
  elec_generation: 'Total US electricity generated across all fuel types (coal, gas, nuclear, renewables). MWh = megawatt-hours.',
};

function Sparkline({ trend, change }) {
  if (!trend || trend.length < 2) return null;
  const min = Math.min(...trend);
  const max = Math.max(...trend);
  const range = max - min || 1;
  const color = change >= 0 ? '#4ecdc4' : '#ff6b6b';
  const pts = trend.map((v, i) => `${(i / (trend.length - 1)) * 100},${28 - ((v - min) / range) * 24}`);
  return (
    <svg viewBox="0 0 100 32" preserveAspectRatio="none" style={{ width: '100%', height: 32, display: 'block' }}>
      <polyline fill="none" stroke={color} strokeWidth="1.5" points={pts.join(' ')} />
    </svg>
  );
}

function EnergyCard({ series }) {
  const catColor = CATEGORY_COLORS[series.category] || '#888';
  const tooltip = DATA_TOOLTIPS[series.key] || '';
  return (
    <div className="cmd-card" style={{ borderTop: `2px solid ${catColor}` }} title={tooltip}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-primary, #e0e8f0)' }}>{series.name}</span>
        <span style={{ fontSize: 9, padding: '1px 6px', borderRadius: 8, background: `${catColor}22`, color: catColor, textTransform: 'capitalize', fontWeight: 600 }}>
          {CATEGORY_LABELS[series.category] || series.category}
        </span>
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, margin: '6px 0 2px' }}>
        <span style={{ fontSize: 18, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{fmt(series.value)}</span>
        <span style={{ fontSize: 9, color: '#8899aa' }}>{series.unit}</span>
      </div>
      {series.changePct != null && (
        <div style={{ fontSize: 12, fontWeight: 600, color: series.changePct >= 0 ? '#4ecdc4' : '#ff6b6b', marginBottom: 4 }}>
          {series.change > 0 ? '+' : ''}{fmt(series.change)} ({series.changePct > 0 ? '+' : ''}{fmt(series.changePct)}%)
        </div>
      )}
      <Sparkline trend={series.trend} change={series.changePct || 0} />
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 2 }}>
        <span style={{ fontSize: 9, color: '#556677' }}>{series.period}</span>
        {tooltip && <span style={{ fontSize: 8, color: '#445566' }}>ⓘ hover for info</span>}
      </div>
    </div>
  );
}

const TABS = ['All', 'Petroleum', 'Natural Gas', 'Electricity'];

export function EnergyPanel({ data, loading, onRefresh }) {
  const [tab, setTab] = useState('All');

  const series = useMemo(() => {
    if (!data?.series) return [];
    const all = Object.values(data.series);
    if (tab === 'All') return all;
    if (tab === 'Petroleum') return data.petroleum || [];
    if (tab === 'Natural Gas') return data.naturalGas || [];
    if (tab === 'Electricity') return data.electricity || [];
    return all;
  }, [data, tab]);

  if (loading && !data) return <div className="panel-loading">Loading energy data...</div>;
  if (!data) return <div className="panel-empty">No energy data available. Set EIA_API_KEY in .env</div>;

  const { summary } = data;

  return (
    <div className="commodities-panel">
      <div className="cmd-summary">
        <div className="cmd-stat" title="US commercial crude oil inventories in thousands of barrels">
          <span className="cmd-stat-value">{fmt(summary.crudeInventory, 0)}</span>
          <span className="cmd-stat-label">Crude Inv (Kbbl)</span>
        </div>
        <div className="cmd-stat" title="Week-over-week change in crude inventories">
          <span className="cmd-stat-value" style={{ color: summary.crudeInventoryChange > 0 ? '#4ecdc4' : '#ff6b6b' }}>
            {summary.crudeInventoryChange > 0 ? '+' : ''}{fmt(summary.crudeInventoryChange, 0)}
          </span>
          <span className="cmd-stat-label">Weekly Δ</span>
        </div>
        <div className="cmd-stat" title="Strategic Petroleum Reserve — US emergency crude oil stockpile (Kbbl = thousand barrels)">
          <span className="cmd-stat-value">{fmt(summary.sprLevel, 0)}</span>
          <span className="cmd-stat-label">SPR (Kbbl)</span>
        </div>
        <div className="cmd-stat" title="Natural gas in underground working storage (Bcf = billion cubic feet)">
          <span className="cmd-stat-value">{fmt(summary.ngStorage, 0)}</span>
          <span className="cmd-stat-label">NG Stor (Bcf)</span>
        </div>
      </div>

      {/* Acronym legend */}
      <div style={{ padding: '4px 12px', fontSize: 9, color: '#667788', borderBottom: '1px solid rgba(255,255,255,0.04)', lineHeight: 1.4 }}>
        Kbbl = thousand barrels · SPR = Strategic Petroleum Reserve · Bcf = billion cubic feet · NG = Natural Gas · MMBtu = million BTU · MWh = megawatt-hours. Hover cards for details.
      </div>

      <div className="cmd-filters">
        {TABS.map(t => (
          <button key={t} className={`cmd-filter${tab === t ? ' active' : ''}`} onClick={() => setTab(t)}>{t}</button>
        ))}
        <button className="dp-refresh-btn" onClick={onRefresh} title="Refresh" style={{ marginLeft: 'auto' }}>↻</button>
      </div>

      <div className="cmd-grid">
        {series.length === 0 && <div style={{ padding: 16, color: '#8899aa', fontSize: 12 }}>No energy data for this category.</div>}
        {series.map(s => <EnergyCard key={s.key} series={s} />)}
      </div>

      <div style={{ padding: '8px 12px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', fontSize: 9, color: '#556677' }}>
        <span>Data: U.S. Energy Information Administration (EIA)</span>
        {data.updatedAt && <span>Updated {timeAgo(data.updatedAt)}</span>}
      </div>
    </div>
  );
}
