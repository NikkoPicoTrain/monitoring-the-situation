import { useState } from 'react';
import { timeAgo } from '../../utils/time';

function fmt(n, decimals = 1) {
  if (n == null) return '—';
  return Number(n).toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

const RISK_COLORS = { critical: '#ff4444', high: '#ff8c00', moderate: '#ffd700', elevated: '#f59e0b', low: '#4ecdc4' };
const RISK_DESCRIPTIONS = {
  critical: 'Severe food insecurity — high import dependence with elevated global prices, likely active famine or crisis',
  high: 'Significant food stress — vulnerable supply chains with limited domestic production capacity',
  moderate: 'Moderate vulnerability — some import dependence, manageable under current price conditions',
  elevated: 'Mildly elevated risk — partially import-dependent, monitoring for price shocks',
  low: 'Low vulnerability — strong domestic production or low import dependence',
};

function VulnerabilityRow({ country, onClick, isSelected }) {
  const color = RISK_COLORS[country.riskLevel] || '#8899aa';
  return (
    <button
      onClick={() => onClick?.(country)}
      style={{
        width: '100%', textAlign: 'left', cursor: 'pointer',
        padding: '8px 12px', borderBottom: '1px solid rgba(255,255,255,0.04)',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        background: isSelected ? 'rgba(255,255,255,0.04)' : 'transparent',
        border: 'none', borderLeft: isSelected ? `3px solid ${color}` : '3px solid transparent',
      }}
    >
      <div>
        <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary, #e0e8f0)' }}>{country.name}</span>
        <span style={{ fontSize: 10, color: '#8899aa', marginLeft: 8 }}>{country.region}</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontSize: 10, color: '#8899aa' }}>{country.importDependence}%</span>
        <div style={{ width: 40, height: 4, background: 'rgba(255,255,255,0.06)', borderRadius: 2, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${Math.min(country.vulnerabilityScore, 100)}%`, background: color, borderRadius: 2 }} />
        </div>
        <span style={{ fontSize: 11, fontWeight: 600, color, minWidth: 24, textAlign: 'right' }}>{country.vulnerabilityScore}</span>
      </div>
    </button>
  );
}

function CountryDetail({ country, onClose }) {
  if (!country) return null;
  const color = RISK_COLORS[country.riskLevel] || '#8899aa';
  return (
    <div style={{ padding: '12px', borderBottom: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.02)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary, #e0e8f0)' }}>{country.name}</span>
        <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#8899aa', cursor: 'pointer', fontSize: 14 }}>✕</button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
        <div style={{ padding: 6, background: 'rgba(255,255,255,0.03)', borderRadius: 4 }}>
          <div style={{ fontSize: 16, fontWeight: 700, color }}>{country.vulnerabilityScore}</div>
          <div style={{ fontSize: 9, color: '#8899aa' }}>Vulnerability Score (0-100)</div>
        </div>
        <div style={{ padding: 6, background: 'rgba(255,255,255,0.03)', borderRadius: 4 }}>
          <div style={{ fontSize: 16, fontWeight: 700 }}>{country.importDependence}%</div>
          <div style={{ fontSize: 9, color: '#8899aa' }}>Food Import Dependence</div>
        </div>
      </div>
      <div style={{ fontSize: 10, marginBottom: 6 }}>
        <span style={{ fontWeight: 600, color }}>Risk Level: {country.riskLevel?.toUpperCase()}</span>
      </div>
      <div style={{ fontSize: 10, color: '#8899aa', lineHeight: 1.4 }}>
        {RISK_DESCRIPTIONS[country.riskLevel] || 'Risk level not categorized.'}
      </div>
      <div style={{ fontSize: 9, color: '#667788', marginTop: 6, lineHeight: 1.4, borderTop: '1px solid rgba(255,255,255,0.04)', paddingTop: 6 }}>
        <strong>How this is calculated:</strong> Vulnerability = Import Dependence × Food Price Stress Factor.
        Import dependence measures how much of the food supply is imported.
        The price factor reflects how elevated global food prices are above baseline (FAO index / 100, capped at 2×).
        A score of 80+ is critical; 60+ is high risk.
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
  const [selectedCountry, setSelectedCountry] = useState(null);

  if (loading && !data) return <div className="panel-loading">Loading food security data...</div>;
  if (!data) return <div className="panel-empty">No food security data available</div>;

  const { summary, foodPriceIndex: fpi, vulnerability } = data;

  return (
    <div className="commodities-panel">
      <div className="cmd-summary">
        <div className="cmd-stat" title="FAO Food Price Index — measures monthly change in international prices of a basket of food commodities (cereals, oils, dairy, meat, sugar). Base year 2014-16 = 100.">
          <span className="cmd-stat-value">{fmt(summary.fpiIndex, 0)}</span>
          <span className="cmd-stat-label">FPI (Food Price Index)</span>
        </div>
        <div className="cmd-stat" title="Year-over-Year change in the FAO Food Price Index — positive means food prices are rising globally.">
          <span className="cmd-stat-value" style={{ color: summary.fpiYoYChange > 0 ? '#ff6b6b' : '#4ecdc4' }}>
            {summary.fpiYoYChange > 0 ? '+' : ''}{fmt(summary.fpiYoYChange)}%
          </span>
          <span className="cmd-stat-label">YoY Change</span>
        </div>
        <div className="cmd-stat" title="Countries with vulnerability score ≥ 80 — severe food insecurity risk.">
          <span className="cmd-stat-value" style={{ color: '#ff4444' }}>{summary.criticalCountries}</span>
          <span className="cmd-stat-label">Critical</span>
        </div>
        <div className="cmd-stat" title="Countries with vulnerability score ≥ 60 — significant food stress.">
          <span className="cmd-stat-value" style={{ color: '#ff8c00' }}>{summary.highRiskCountries}</span>
          <span className="cmd-stat-label">High Risk</span>
        </div>
      </div>

      {/* Explanation */}
      <div style={{ padding: '4px 12px', fontSize: 9, color: '#667788', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
        FPI (FAO Food Price Index): Global food price benchmark, base 2014-16 = 100. Higher = more expensive globally. YoY = year-over-year change.
      </div>

      {/* Food Price Index trend */}
      {fpi?.trend && (
        <div style={{ padding: '8px 12px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
          <div style={{ fontSize: 10, fontWeight: 600, color: '#8899aa', marginBottom: 4 }}>
            FAO FOOD PRICE INDEX TREND (24 months)
          </div>
          <Sparkline trend={fpi.trend} />
          <div style={{ fontSize: 9, color: '#667788', marginTop: 2 }}>
            Tracks monthly international food commodity prices. Red = rising, teal = falling.
          </div>
        </div>
      )}

      {/* Country detail (if selected) */}
      <CountryDetail country={selectedCountry} onClose={() => setSelectedCountry(null)} />

      {/* Vulnerability ranking */}
      <div>
        <div style={{ padding: '8px 12px', fontSize: 10, fontWeight: 600, color: '#8899aa', borderBottom: '1px solid rgba(255,255,255,0.04)', display: 'flex', justifyContent: 'space-between' }}>
          <span>VULNERABILITY RANKING ({summary.totalMonitored} countries)</span>
          <span style={{ fontWeight: 400, fontSize: 9 }}>Click a country for details</span>
        </div>
        <div style={{ maxHeight: selectedCountry ? 250 : 350, overflow: 'auto' }}>
          {(vulnerability || []).map((c, i) => (
            <VulnerabilityRow
              key={i}
              country={c}
              onClick={setSelectedCountry}
              isSelected={selectedCountry?.name === c.name}
            />
          ))}
        </div>
      </div>

      {/* Risk level legend */}
      <div style={{ padding: '6px 12px', borderTop: '1px solid rgba(255,255,255,0.04)', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {Object.entries(RISK_COLORS).map(([level, color]) => (
          <span key={level} style={{ fontSize: 9, display: 'flex', alignItems: 'center', gap: 3 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: color, display: 'inline-block' }} />
            <span style={{ color: '#8899aa', textTransform: 'capitalize' }}>{level}</span>
          </span>
        ))}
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
