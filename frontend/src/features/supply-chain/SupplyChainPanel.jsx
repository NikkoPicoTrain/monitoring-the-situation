import { timeAgo } from '../../utils/time';

function fmt(n, decimals = 1) {
  if (n == null) return '—';
  return Number(n).toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

const RISK_COLORS = { critical: '#ff4444', high: '#ff8c00', moderate: '#ffd700', elevated: '#f59e0b', low: '#4ecdc4' };

function ChokepointCard({ cp }) {
  const color = RISK_COLORS[cp.riskLevel] || '#8899aa';
  return (
    <div className="cmd-card" style={{ borderTop: `2px solid ${color}` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary, #e0e8f0)' }}>{cp.name}</span>
        <span style={{ fontSize: 9, padding: '1px 6px', borderRadius: 8, background: `${color}22`, color, textTransform: 'uppercase', fontWeight: 600 }}>
          {cp.riskLevel}
        </span>
      </div>

      <div style={{ display: 'flex', gap: 12, margin: '8px 0', fontSize: 10 }}>
        <div>
          <div style={{ fontSize: 16, fontWeight: 700, color }}>{cp.riskScore}</div>
          <div style={{ color: '#8899aa' }}>Risk Score</div>
        </div>
        <div>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#f59e0b' }}>{fmt(cp.oilFlow)} mb/d</div>
          <div style={{ color: '#8899aa' }}>Oil Flow</div>
        </div>
        <div>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#3b82f6' }}>{cp.dailyTraffic}</div>
          <div style={{ color: '#8899aa' }}>Ships/Day</div>
        </div>
      </div>

      {/* Risk factors */}
      {cp.riskFactors?.length > 0 && (
        <div style={{ marginTop: 4 }}>
          {cp.riskFactors.map((f, i) => (
            <div key={i} style={{ fontSize: 10, color: '#ff8c00', padding: '2px 0' }}>
              • {f.detail}
            </div>
          ))}
        </div>
      )}

      <div style={{ fontSize: 9, color: '#556677', marginTop: 4 }}>{cp.region}</div>
    </div>
  );
}

export function SupplyChainPanel({ data, loading, onRefresh }) {
  if (loading && !data) return <div className="panel-loading">Assessing supply chain risk...</div>;
  if (!data) return <div className="panel-empty">No supply chain data available</div>;

  const { summary, chokepoints } = data;

  return (
    <div className="commodities-panel">
      <div className="cmd-summary">
        <div className="cmd-stat">
          <span className="cmd-stat-value" style={{ color: RISK_COLORS[summary.overallRisk] || '#4ecdc4', textTransform: 'uppercase' }}>
            {summary.overallRisk}
          </span>
          <span className="cmd-stat-label">Overall Risk</span>
        </div>
        <div className="cmd-stat">
          <span className="cmd-stat-value" style={{ color: '#ff4444' }}>{summary.criticalCount}</span>
          <span className="cmd-stat-label">Critical</span>
        </div>
        <div className="cmd-stat">
          <span className="cmd-stat-value" style={{ color: '#ff8c00' }}>{summary.highRiskCount}</span>
          <span className="cmd-stat-label">High Risk</span>
        </div>
        <div className="cmd-stat">
          <span className="cmd-stat-value" style={{ color: '#f59e0b' }}>{fmt(summary.totalOilAtRiskMbpd)} mb/d</span>
          <span className="cmd-stat-label">Oil at Risk</span>
        </div>
      </div>

      {summary.overallRisk !== 'normal' && (
        <div style={{ padding: '8px 12px', background: `${RISK_COLORS[summary.overallRisk]}15`, borderBottom: `1px solid ${RISK_COLORS[summary.overallRisk]}33`, fontSize: 11, color: RISK_COLORS[summary.overallRisk], fontWeight: 600 }}>
          Most critical: {summary.mostCritical}
        </div>
      )}

      <div className="cmd-grid">
        {(chokepoints || []).map(cp => <ChokepointCard key={cp.id} cp={cp} />)}
      </div>

      <div style={{ padding: '8px 12px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', fontSize: 9, color: '#556677' }}>
        <span>Composite: Shipping + Sanctions + USGS + GDELT</span>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="dp-refresh-btn" onClick={onRefresh} title="Refresh" style={{ fontSize: 9 }}>↻</button>
          {data.updatedAt && <span>{timeAgo(data.updatedAt)}</span>}
        </div>
      </div>
    </div>
  );
}
