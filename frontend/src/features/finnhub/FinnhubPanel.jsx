import { useState } from 'react';
import { timeAgo } from '../../utils/time';

const IMPACT_COLORS = { 3: '#ff4444', 2: '#ffd700', 1: '#4ecdc4' };
const IMPACT_LABELS = { 3: 'HIGH', 2: 'MED', 1: 'LOW' };

function EarningsRow({ item }) {
  const hasResult = item.epsActual != null;
  const beat = item.surprise != null && item.surprise > 0;
  return (
    <div style={{ padding: '6px 12px', borderBottom: '1px solid rgba(255,255,255,0.04)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div>
        <span style={{ fontWeight: 600, fontSize: 12, color: 'var(--text-primary, #e0e8f0)' }}>{item.symbol}</span>
        <span style={{ fontSize: 10, color: '#8899aa', marginLeft: 8 }}>{item.date} {item.hour === 'bmo' ? '(Pre-market)' : item.hour === 'amc' ? '(After close)' : ''}</span>
      </div>
      <div style={{ fontSize: 11, textAlign: 'right' }}>
        {hasResult ? (
          <span style={{ color: beat ? '#4ecdc4' : '#ff6b6b', fontWeight: 600 }}>
            EPS: {item.epsActual} ({beat ? '+' : ''}{item.surprise})
          </span>
        ) : (
          <span style={{ color: '#8899aa' }}>Est: {item.epsEstimate ?? '—'}</span>
        )}
      </div>
    </div>
  );
}

function EconomicRow({ item }) {
  const impactColor = IMPACT_COLORS[item.impact] || '#8899aa';
  return (
    <div style={{ padding: '6px 12px', borderBottom: '1px solid rgba(255,255,255,0.04)', display: 'flex', gap: 8, alignItems: 'center' }}>
      <span style={{ fontSize: 9, padding: '1px 5px', borderRadius: 6, background: `${impactColor}22`, color: impactColor, fontWeight: 600 }}>
        {IMPACT_LABELS[item.impact] || '—'}
      </span>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 11, color: 'var(--text-primary, #e0e8f0)' }}>{item.event}</div>
        <div style={{ fontSize: 10, color: '#8899aa' }}>
          {item.country} · {item.date?.split('T')?.[0]}
          {item.estimate != null && ` · Est: ${item.estimate}`}
          {item.previous != null && ` · Prev: ${item.previous}`}
        </div>
      </div>
    </div>
  );
}

function IPORow({ item }) {
  return (
    <div style={{ padding: '6px 12px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
      <div style={{ fontSize: 12, color: 'var(--text-primary, #e0e8f0)', fontWeight: 600 }}>
        {item.symbol || '—'} — {item.name}
      </div>
      <div style={{ fontSize: 10, color: '#8899aa' }}>
        {item.date} · {item.exchange}
        {item.priceRangeLow && item.priceRangeHigh && ` · $${item.priceRangeLow}-$${item.priceRangeHigh}`}
      </div>
    </div>
  );
}

const TABS = ['Economic Calendar', 'Earnings', 'IPOs', 'Market News'];

export function FinnhubPanel({ data, loading, onRefresh }) {
  const [tab, setTab] = useState('Economic Calendar');

  if (loading && !data) return <div className="panel-loading">Loading market intelligence...</div>;
  if (!data) return <div className="panel-empty">No Finnhub data available. Set FINNHUB_API_KEY in .env</div>;

  const { summary } = data;

  return (
    <div className="commodities-panel">
      <div className="cmd-summary">
        <div className="cmd-stat">
          <span className="cmd-stat-value">{summary?.earningsThisWeek || 0}</span>
          <span className="cmd-stat-label">Earnings</span>
        </div>
        <div className="cmd-stat">
          <span className="cmd-stat-value">{summary?.iposUpcoming || 0}</span>
          <span className="cmd-stat-label">IPOs</span>
        </div>
        <div className="cmd-stat">
          <span className="cmd-stat-value" style={{ color: '#ff4444' }}>{summary?.highImpactEvents || 0}</span>
          <span className="cmd-stat-label">High Impact</span>
        </div>
        <div className="cmd-stat">
          <span className="cmd-stat-value">{summary?.economicReleases || 0}</span>
          <span className="cmd-stat-label">Econ Events</span>
        </div>
      </div>

      <div className="cmd-filters">
        {TABS.map(t => (
          <button key={t} className={`cmd-filter${tab === t ? ' active' : ''}`} onClick={() => setTab(t)}>{t}</button>
        ))}
        <button className="dp-refresh-btn" onClick={onRefresh} title="Refresh" style={{ marginLeft: 'auto' }}>↻</button>
      </div>

      <div style={{ maxHeight: 400, overflow: 'auto' }}>
        {tab === 'Economic Calendar' && (data.economic || []).map((item, i) => <EconomicRow key={i} item={item} />)}
        {tab === 'Earnings' && (data.earnings || []).map((item, i) => <EarningsRow key={i} item={item} />)}
        {tab === 'IPOs' && (data.ipos || []).map((item, i) => <IPORow key={i} item={item} />)}
        {tab === 'Market News' && (data.news || []).map((item, i) => (
          <a key={i} href={item.url} target="_blank" rel="noopener noreferrer"
            style={{ display: 'block', padding: '8px 12px', borderBottom: '1px solid rgba(255,255,255,0.04)', textDecoration: 'none' }}>
            <div style={{ fontSize: 12, color: 'var(--text-primary, #e0e8f0)' }}>{item.headline}</div>
            <div style={{ fontSize: 10, color: '#8899aa', marginTop: 2 }}>
              {item.source} · {timeAgo(item.datetime)}
              {item.related && <span style={{ color: '#3b82f6', marginLeft: 8 }}>{item.related}</span>}
            </div>
          </a>
        ))}
      </div>

      <div style={{ padding: '8px 12px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', fontSize: 9, color: '#556677' }}>
        <span>Data: Finnhub</span>
        {data.updatedAt && <span>Updated {timeAgo(data.updatedAt)}</span>}
      </div>
    </div>
  );
}
