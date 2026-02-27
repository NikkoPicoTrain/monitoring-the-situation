import { timeAgo } from '../../utils/time';

function fmt(n, decimals = 2) {
  if (n == null) return '—';
  return Number(n).toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

function YieldCurveChart({ curve, curveChanges }) {
  if (!curve) return null;
  const maturities = ['1 Mo', '3 Mo', '6 Mo', '1 Yr', '2 Yr', '3 Yr', '5 Yr', '7 Yr', '10 Yr', '20 Yr', '30 Yr'];
  const values = maturities.map(m => curve[m]).filter(v => v != null);
  if (values.length < 3) return null;

  const min = Math.min(...values) - 0.2;
  const max = Math.max(...values) + 0.2;
  const range = max - min || 1;
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * 100},${36 - ((v - min) / range) * 32}`);

  // Color based on inversion
  const twoYr = curve['2 Yr'];
  const tenYr = curve['10 Yr'];
  const inverted = twoYr != null && tenYr != null && twoYr > tenYr;

  return (
    <div style={{ padding: '8px 12px' }}>
      <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-primary, #e0e8f0)', marginBottom: 6 }}>
        Yield Curve {inverted && <span style={{ color: '#ff6b6b', fontSize: 10 }}>(INVERTED)</span>}
      </div>
      <svg viewBox="0 0 100 40" preserveAspectRatio="none" style={{ width: '100%', height: 60, display: 'block' }}>
        <polyline fill="none" stroke={inverted ? '#ff6b6b' : '#4ecdc4'} strokeWidth="1.5" points={pts.join(' ')} />
        {values.map((v, i) => (
          <circle key={i} cx={(i / (values.length - 1)) * 100} cy={36 - ((v - min) / range) * 32} r="2" fill={inverted ? '#ff6b6b' : '#4ecdc4'} />
        ))}
      </svg>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 8, color: '#8899aa', marginTop: 2 }}>
        {maturities.filter((_, i) => i % 2 === 0 || i === maturities.length - 1).map(m => (
          <span key={m}>{m}: {curve[m] != null ? fmt(curve[m]) : '—'}%</span>
        ))}
      </div>
    </div>
  );
}

function DebtSection({ debt }) {
  if (!debt) return null;
  return (
    <div style={{ padding: '8px 12px', borderTop: '1px solid rgba(255,255,255,0.04)' }}>
      <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-primary, #e0e8f0)', marginBottom: 6 }}>National Debt</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
        <div>
          <div style={{ fontSize: 16, fontWeight: 700, color: '#ff6b6b' }}>${fmt(debt.totalDebt, 2)}T</div>
          <div style={{ fontSize: 9, color: '#8899aa' }}>Total Debt</div>
        </div>
        <div>
          <div style={{ fontSize: 16, fontWeight: 700, color: '#f59e0b' }}>${fmt(debt.publicDebt, 2)}T</div>
          <div style={{ fontSize: 9, color: '#8899aa' }}>Public Debt</div>
        </div>
        <div>
          <div style={{ fontSize: 14, fontWeight: 600, color: debt.dailyChangeBillions > 0 ? '#ff6b6b' : '#4ecdc4' }}>
            {debt.dailyChangeBillions > 0 ? '+' : ''}{fmt(debt.dailyChangeBillions, 1)}B
          </div>
          <div style={{ fontSize: 9, color: '#8899aa' }}>Daily Change</div>
        </div>
      </div>
    </div>
  );
}

export function TreasuryPanel({ data, loading, onRefresh }) {
  if (loading && !data) return <div className="panel-loading">Loading Treasury data...</div>;
  if (!data) return <div className="panel-empty">No Treasury data available</div>;

  const { summary } = data;

  return (
    <div className="commodities-panel">
      <div className="cmd-summary">
        <div className="cmd-stat">
          <span className="cmd-stat-value">{fmt(summary.tenYearYield)}%</span>
          <span className="cmd-stat-label">10Y Yield</span>
        </div>
        <div className="cmd-stat">
          <span className="cmd-stat-value">{fmt(summary.twoYearYield)}%</span>
          <span className="cmd-stat-label">2Y Yield</span>
        </div>
        <div className="cmd-stat">
          <span className="cmd-stat-value" style={{ color: summary.curveInverted ? '#ff6b6b' : '#4ecdc4' }}>
            {fmt(summary.spread2s10s)}%
          </span>
          <span className="cmd-stat-label">2s10s Spread</span>
        </div>
        <div className="cmd-stat">
          <span className="cmd-stat-value" style={{ color: '#ff6b6b' }}>${fmt(summary.totalDebtTrillions, 1)}T</span>
          <span className="cmd-stat-label">Total Debt</span>
        </div>
      </div>

      <YieldCurveChart curve={data.yieldCurve?.curve} curveChanges={data.yieldCurve?.curveChanges} />
      <DebtSection debt={data.debt} />

      <div style={{ padding: '8px 12px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', fontSize: 9, color: '#556677' }}>
        <span>Data: U.S. Department of the Treasury</span>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="dp-refresh-btn" onClick={onRefresh} title="Refresh" style={{ fontSize: 9 }}>↻</button>
          {data.updatedAt && <span>Updated {timeAgo(data.updatedAt)}</span>}
        </div>
      </div>
    </div>
  );
}
