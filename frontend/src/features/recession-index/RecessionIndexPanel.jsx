import { timeAgo } from '../../utils/time';

const RISK_COLORS = { high: '#ff4444', elevated: '#ff8c00', moderate: '#ffd700', low: '#4ecdc4' };

function GaugeBar({ value, riskLevel }) {
  const color = RISK_COLORS[riskLevel] || '#8899aa';
  return (
    <div style={{ padding: '12px 16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8 }}>
        <span style={{ fontSize: 28, fontWeight: 700, color }}>{value != null ? Math.round(value) : '—'}</span>
        <span style={{ fontSize: 12, fontWeight: 600, color, textTransform: 'uppercase' }}>{riskLevel} risk</span>
      </div>
      <div style={{ height: 8, background: 'rgba(255,255,255,0.06)', borderRadius: 4, overflow: 'hidden' }}>
        <div style={{
          height: '100%', width: `${value || 0}%`, borderRadius: 4,
          background: `linear-gradient(90deg, #4ecdc4, #ffd700, #ff8c00, #ff4444)`,
          transition: 'width 0.5s ease',
        }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 9, color: '#556677', marginTop: 4 }}>
        <span>Low Risk</span><span>High Risk</span>
      </div>
    </div>
  );
}

function ComponentRow({ component }) {
  const color = component.score >= 60 ? '#ff6b6b' : component.score >= 30 ? '#ffd700' : '#4ecdc4';
  return (
    <div style={{ padding: '6px 12px', borderBottom: '1px solid rgba(255,255,255,0.04)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 11, color: 'var(--text-primary, #e0e8f0)' }}>{component.name}</div>
        <div style={{ fontSize: 10, color: '#8899aa' }}>
          Value: {component.inputValue != null ? Number(component.inputValue).toFixed(2) : 'N/A'}
          {' · '}Weight: {(component.weight * 100).toFixed(0)}%
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <div style={{ width: 40, height: 4, background: 'rgba(255,255,255,0.06)', borderRadius: 2, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${component.score || 0}%`, background: color, borderRadius: 2 }} />
        </div>
        <span style={{ fontSize: 11, fontWeight: 600, color, minWidth: 24, textAlign: 'right' }}>
          {component.score != null ? Math.round(component.score) : '—'}
        </span>
      </div>
    </div>
  );
}

export function RecessionIndexPanel({ data, loading, onRefresh }) {
  if (loading && !data) return <div className="panel-loading">Computing recession index...</div>;
  if (!data) return <div className="panel-empty">No recession index data. FRED data may not be loaded yet.</div>;

  return (
    <div className="commodities-panel">
      <GaugeBar value={data.index} riskLevel={data.riskLevel} />

      <div style={{ padding: '8px 12px', background: 'rgba(255,255,255,0.02)', fontSize: 11, color: '#8899aa', lineHeight: 1.5 }}>
        {data.historicalContext}
      </div>

      {/* Warnings */}
      {data.interpretation?.warnings?.length > 0 && (
        <div style={{ padding: '6px 12px', borderTop: '1px solid rgba(255,255,255,0.04)' }}>
          <div style={{ fontSize: 10, fontWeight: 600, color: '#ff6b6b', marginBottom: 4 }}>Warning Signals</div>
          {data.interpretation.warnings.map((w, i) => (
            <div key={i} style={{ fontSize: 10, color: '#ff6b6b', padding: '2px 0' }}>• {w}</div>
          ))}
        </div>
      )}

      {/* Components */}
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ padding: '8px 12px', fontSize: 10, fontWeight: 600, color: '#8899aa' }}>
          INDICATOR BREAKDOWN ({data.availableIndicators}/{data.totalIndicators} available)
        </div>
        {(data.components || []).map((c, i) => <ComponentRow key={i} component={c} />)}
      </div>

      <div style={{ padding: '8px 12px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', fontSize: 9, color: '#556677' }}>
        <span>Composite: FRED + BLS</span>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="dp-refresh-btn" onClick={onRefresh} title="Refresh" style={{ fontSize: 9 }}>↻</button>
          {data.updatedAt && <span>{timeAgo(data.updatedAt)}</span>}
        </div>
      </div>
    </div>
  );
}
