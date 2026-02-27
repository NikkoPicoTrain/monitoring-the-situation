import { timeAgo } from '../../utils/time';

function fmt(n, decimals = 1) {
  if (n == null) return '—';
  return Number(n).toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

const RISK_COLORS = { critical: '#ff4444', high: '#ff8c00', moderate: '#ffd700', elevated: '#f59e0b', low: '#4ecdc4' };

function VulnerabilityRow({ country }) {
  const color = RISK_COLORS[country.riskLevel] || '#8899aa';
  return (
    <div style={{ padding: '6px 12px', borderBottom: '1px solid rgba(255,255,255,0.04)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div>
        <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary, #e0e8f0)' }}>{country.name}</span>
        <span style={{ fontSize: 10, color: '#8899aa', marginLeft: 8 }}>{country.region}</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontSize: 10, color: '#8899aa' }}>Import dep: {country.importDependence}%</span>
        <div style={{ width: 40, height: 4, background: 'rgba(255,255,255,0.06)', borderRadius: 2, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${country.vulnerabilityScore}%`, background: color, borderRadius: 2 }} />
        </div>
        <span style={{ fontSize: 11, fontWeight: 600, color, minWidth: 24, textAlign: 'right' }}>{country.vulnerabilityScore}</span>
      </div>
    </div>
  );
}

function Sparkline({ trend }) {
  if (!trend || trend.length < 2) return null;
  const min = Math.min(...trend);
  const max = Math.max(...trend);
  const range = max - min || 1;
  const latest = trend[trend.length - 1];
  const prev = trend[0];
  const color = latest > prev ? '#ff6b6b' : '#4ecdc4';
  const pts = trend.map((v, i) => `${(i / (trend.length - 1)) * 100},${40 - ((v - min) / range) * 36}`);
  return (
    <svg viewBox="0 0 100 44" preserveAspectRatio="none" style={{ width: '100%', height: 50, display: 'block' }}>
      <polyline fill="none" stroke={color} strokeWidth="1.5" points={pts.join(' ')} />
    </svg>
  );
}

export function FoodSecurityPanel({ data, loading, onRefresh }) {
  if (loading && !data) return <div className="panel-loading">Loading food security data...</div>;
  if (!data) return <div className="panel-empty">No food security data available</div>;

  const { summary, foodPriceIndex: fpi, vulnerability } = data;

  return (
    <div className="commodities-panel">
      <div className="cmd-summary">
        <div className="cmd-stat">
          <span className="cmd-stat-value">{fmt(summary.fpiIndex, 0)}</span>
          <span className="cmd-stat-label">Food Price Index</span>
        </div>
        <div className="cmd-stat">
          <span className="cmd-stat-value" style={{ color: summary.fpiYoYChange > 0 ? '#ff6b6b' : '#4ecdc4' }}>
            {summary.fpiYoYChange > 0 ? '+' : ''}{fmt(summary.fpiYoYChange)}%
          </span>
          <span className="cmd-stat-label">YoY Change</span>
        </div>
        <div className="cmd-stat">
          <span className="cmd-stat-value" style={{ color: '#ff4444' }}>{summary.criticalCountries}</span>
          <span className="cmd-stat-label">Critical</span>
        </div>
        <div className="cmd-stat">
          <span className="cmd-stat-value" style={{ color: '#ff8c00' }}>{summary.highRiskCountries}</span>
          <span className="cmd-stat-label">High Risk</span>
        </div>
      </div>

      {/* Food Price Index trend */}
      {fpi?.trend && (
        <div style={{ padding: '8px 12px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
          <div style={{ fontSize: 10, fontWeight: 600, color: '#8899aa', marginBottom: 4 }}>FAO FOOD PRICE INDEX TREND</div>
          <Sparkline trend={fpi.trend} />
        </div>
      )}

      {/* Vulnerability ranking */}
      <div>
        <div style={{ padding: '8px 12px', fontSize: 10, fontWeight: 600, color: '#8899aa', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
          VULNERABILITY RANKING ({summary.totalMonitored} countries)
        </div>
        <div style={{ maxHeight: 350, overflow: 'auto' }}>
          {(vulnerability || []).map((c, i) => <VulnerabilityRow key={i} country={c} />)}
        </div>
      </div>

      <div style={{ padding: '8px 12px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', fontSize: 9, color: '#556677' }}>
        <span>Data: FAO / World Bank / USDA</span>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="dp-refresh-btn" onClick={onRefresh} title="Refresh" style={{ fontSize: 9 }}>↻</button>
          {data.updatedAt && <span>{timeAgo(data.updatedAt)}</span>}
        </div>
      </div>
    </div>
  );
}
