import { useState } from 'react';
import { timeAgo } from '../../utils/time';

const SECTOR_COLORS = { defense: '#ff4444', energy: '#f59e0b', tech: '#3b82f6', minerals: '#a78bfa' };

function FilingRow({ filing }) {
  const sectorColor = SECTOR_COLORS[filing.sector] || '#8899aa';
  return (
    <div style={{ padding: '6px 12px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-primary, #e0e8f0)' }}>
            {filing.ticker || filing.company}
          </span>
          <span style={{ fontSize: 9, padding: '1px 5px', borderRadius: 4, background: 'rgba(255,255,255,0.06)', color: '#8899aa' }}>
            {filing.form}
          </span>
          {filing.sector && (
            <span style={{ fontSize: 8, padding: '1px 5px', borderRadius: 6, background: `${sectorColor}22`, color: sectorColor, textTransform: 'uppercase' }}>
              {filing.sector}
            </span>
          )}
        </div>
        <span style={{ fontSize: 10, color: '#8899aa' }}>{filing.date}</span>
      </div>
      {filing.description && (
        <div style={{ fontSize: 10, color: '#8899aa', marginTop: 2 }}>{filing.description}</div>
      )}
    </div>
  );
}

function GeopoliticalRow({ filing }) {
  return (
    <div style={{ padding: '6px 12px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
        <span style={{ fontSize: 9, padding: '1px 5px', borderRadius: 4, background: '#ff444422', color: '#ff4444' }}>
          {filing.searchQuery}
        </span>
        <span style={{ fontSize: 11, color: 'var(--text-primary, #e0e8f0)' }}>{filing.company || filing.form}</span>
      </div>
      {filing.description && <div style={{ fontSize: 10, color: '#8899aa', marginTop: 2 }}>{filing.description}</div>}
      <div style={{ fontSize: 9, color: '#556677', marginTop: 2 }}>{filing.date}</div>
    </div>
  );
}

const TABS = ['Insider Trading', 'Material Events (8-K)', 'Geopolitical Filings'];

export function EdgarPanel({ data, loading, onRefresh }) {
  const [tab, setTab] = useState('Insider Trading');

  if (loading && !data) return <div className="panel-loading">Loading SEC filings...</div>;
  if (!data) return <div className="panel-empty">No EDGAR data available</div>;

  const { summary } = data;

  return (
    <div className="commodities-panel">
      <div className="cmd-summary">
        <div className="cmd-stat">
          <span className="cmd-stat-value">{summary.totalInsiderFilings}</span>
          <span className="cmd-stat-label">Insider Filings</span>
        </div>
        <div className="cmd-stat">
          <span className="cmd-stat-value">{summary.totalMaterialEvents}</span>
          <span className="cmd-stat-label">8-K Events</span>
        </div>
        <div className="cmd-stat">
          <span className="cmd-stat-value" style={{ color: '#ff4444' }}>{summary.totalGeopolitical}</span>
          <span className="cmd-stat-label">Geopolitical</span>
        </div>
        <div className="cmd-stat">
          <span className="cmd-stat-value">{summary.sectorsActive}</span>
          <span className="cmd-stat-label">Sectors</span>
        </div>
      </div>

      <div className="cmd-filters">
        {TABS.map(t => (
          <button key={t} className={`cmd-filter${tab === t ? ' active' : ''}`} onClick={() => setTab(t)}>{t}</button>
        ))}
        <button className="dp-refresh-btn" onClick={onRefresh} title="Refresh" style={{ marginLeft: 'auto' }}>↻</button>
      </div>

      <div style={{ maxHeight: 400, overflow: 'auto' }}>
        {tab === 'Insider Trading' && (data.insiderTrades || []).map((f, i) => <FilingRow key={i} filing={f} />)}
        {tab === 'Material Events (8-K)' && (data.materialEvents || []).map((f, i) => <FilingRow key={i} filing={f} />)}
        {tab === 'Geopolitical Filings' && (data.geopoliticalFilings || []).map((f, i) => <GeopoliticalRow key={i} filing={f} />)}
      </div>

      <div style={{ padding: '8px 12px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', fontSize: 9, color: '#556677' }}>
        <span>Data: SEC EDGAR</span>
        {data.updatedAt && <span>Updated {timeAgo(data.updatedAt)}</span>}
      </div>
    </div>
  );
}
