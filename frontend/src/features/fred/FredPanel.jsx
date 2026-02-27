import { useState, useMemo } from 'react';
import { timeAgo } from '../../utils/time';

function fmt(n, decimals = 2) {
  if (n == null) return '—';
  return Number(n).toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

const CATEGORY_COLORS = {
  rates: '#3b82f6', inflation: '#ef4444', labor: '#22c55e',
  monetary: '#a78bfa', sentiment: '#f59e0b', stress: '#ff6b6b',
  markets: '#06b6d4', housing: '#ec4899', consumer: '#14b8a6',
  output: '#8b5cf6', composite: '#64748b',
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

function SeriesCard({ series }) {
  const catColor = CATEGORY_COLORS[series.category] || '#888';
  const changeColor = series.changePercent > 0 ? '#4ecdc4' : series.changePercent < 0 ? '#ff6b6b' : '#8899aa';

  return (
    <div className="cmd-card" style={{ borderTop: `2px solid ${catColor}` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-primary, #e0e8f0)' }}>{series.name}</span>
        <span style={{ fontSize: 9, padding: '1px 6px', borderRadius: 8, background: `${catColor}22`, color: catColor, textTransform: 'uppercase', fontWeight: 600 }}>
          {series.category}
        </span>
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, margin: '6px 0 2px' }}>
        <span style={{ fontSize: 18, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{fmt(series.value)}</span>
        <span style={{ fontSize: 10, color: '#8899aa' }}>{series.unit}</span>
      </div>
      {series.changePercent != null && (
        <div style={{ fontSize: 12, fontWeight: 600, color: changeColor, marginBottom: 4 }}>
          {series.change > 0 ? '+' : ''}{fmt(series.change, 3)} ({series.changePercent > 0 ? '+' : ''}{fmt(series.changePercent, 2)}%)
        </div>
      )}
      <Sparkline trend={series.trend} change={series.changePercent || 0} />
      <div style={{ fontSize: 9, color: '#556677', marginTop: 2 }}>as of {series.date}</div>
    </div>
  );
}

const CATEGORIES = ['all', 'rates', 'inflation', 'labor', 'markets', 'monetary', 'stress', 'sentiment', 'output'];

export function FredPanel({ data, loading, onRefresh }) {
  const [categoryFilter, setCategoryFilter] = useState('all');

  const series = useMemo(() => {
    const all = data?.series ? Object.values(data.series) : [];
    if (categoryFilter === 'all') return all;
    return all.filter(s => s.category === categoryFilter);
  }, [data, categoryFilter]);

  if (loading && !data) return <div className="panel-loading">Loading FRED data...</div>;
  if (!data) return <div className="panel-empty">No FRED data available. Set FRED_API_KEY in .env</div>;

  const { summary } = data;

  return (
    <div className="commodities-panel">
      {/* Summary bar */}
      <div className="cmd-summary">
        <div className="cmd-stat">
          <span className="cmd-stat-value">{fmt(summary.fedFundsRate, 2)}%</span>
          <span className="cmd-stat-label">Fed Funds</span>
        </div>
        <div className="cmd-stat">
          <span className="cmd-stat-value" style={{ color: summary.yieldCurveInverted ? '#ff6b6b' : '#4ecdc4' }}>
            {fmt(summary.yieldSpread, 2)}%
          </span>
          <span className="cmd-stat-label">10Y-2Y Spread</span>
        </div>
        <div className="cmd-stat">
          <span className="cmd-stat-value" style={{ color: summary.stressLevel === 'normal' ? '#4ecdc4' : '#ff6b6b' }}>
            {summary.stressLevel}
          </span>
          <span className="cmd-stat-label">Stress Level</span>
        </div>
        <div className="cmd-stat">
          <span className="cmd-stat-value">{fmt(summary.vix, 1)}</span>
          <span className="cmd-stat-label">VIX</span>
        </div>
      </div>

      {/* Yield curve inversion warning */}
      {summary.yieldCurveInverted && (
        <div style={{ padding: '8px 12px', background: '#ff6b6b15', borderBottom: '1px solid #ff6b6b33', fontSize: 11, color: '#ff6b6b', fontWeight: 600 }}>
          Yield Curve Inverted — historically a leading recession indicator
        </div>
      )}

      {/* Category filter */}
      <div className="cmd-filters">
        {CATEGORIES.map(cat => (
          <button key={cat} className={`cmd-filter${categoryFilter === cat ? ' active' : ''}`}
            onClick={() => setCategoryFilter(cat)} style={{ textTransform: 'capitalize' }}>
            {cat}
          </button>
        ))}
        <button className="dp-refresh-btn" onClick={onRefresh} title="Refresh" style={{ marginLeft: 'auto' }}>↻</button>
      </div>

      {/* Series grid */}
      <div className="cmd-grid">
        {series.length === 0 && <div style={{ padding: 16, color: '#8899aa', fontSize: 12 }}>No series match this filter.</div>}
        {series.map(s => <SeriesCard key={s.id} series={s} />)}
      </div>

      {/* Footer */}
      <div style={{ padding: '8px 12px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', fontSize: 9, color: '#556677' }}>
        <span>Data: Federal Reserve Economic Data (FRED)</span>
        {data.updatedAt && <span>Updated {timeAgo(data.updatedAt)}</span>}
      </div>
    </div>
  );
}
