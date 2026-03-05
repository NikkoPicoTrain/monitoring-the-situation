import { useState, useMemo } from 'react';
import { timeAgo } from '../../utils/time';

/* ── colour maps ── */
const STATUS_COLORS = {
  disrupted:   '#ff4444',
  restricted:  '#ff8c00',
  operational: '#4ecdc4',
  unknown:     '#8899aa',
};

const RISK_COLORS = {
  critical: '#ff4444',
  high:     '#ff8c00',
  elevated: '#ffd700',
  moderate: '#4ecdc4',
  low:      '#4a9eff',
};

function fmt(n, decimals = 1) {
  if (n == null) return '—';
  return Number(n).toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

function statusLabel(s) {
  return (s || 'unknown').charAt(0).toUpperCase() + (s || 'unknown').slice(1);
}

/* ── StatusDot ── */
function StatusDot({ status }) {
  const color = STATUS_COLORS[status] || '#8899aa';
  const pulse = status === 'disrupted';
  return (
    <span style={{
      display: 'inline-block', width: 8, height: 8, borderRadius: '50%',
      background: color, boxShadow: `0 0 4px ${color}66`, marginRight: 4, flexShrink: 0,
      animation: pulse ? 'pulse-disaster 1.5s ease-in-out infinite' : 'none',
    }} />
  );
}

/* ── RiskBadge ── */
function RiskBadge({ risk }) {
  const color = RISK_COLORS[risk] || '#8899aa';
  return (
    <span style={{
      fontSize: 9, padding: '1px 6px', borderRadius: 8, fontWeight: 700,
      textTransform: 'uppercase', letterSpacing: 0.5,
      background: `${color}18`, color, border: `1px solid ${color}33`,
    }}>
      {risk || 'unknown'}
    </span>
  );
}

/* ── Unified ChokepointCard — shows risk score, oil flow, traffic, incidents ── */
function ChokepointCard({ cp, onClick, expanded, onToggle }) {
  const borderColor = RISK_COLORS[cp.riskLevel] || RISK_COLORS[cp.risk] || '#666';
  const riskColor = RISK_COLORS[cp.riskLevel] || '#8899aa';

  return (
    <div className="sp-cp"
      style={{
        padding: '10px 12px', borderBottom: '1px solid rgba(255,255,255,0.04)',
        borderLeft: `3px solid ${borderColor}`, cursor: 'pointer',
        transition: 'background 0.15s',
        background: expanded ? 'rgba(255,255,255,0.02)' : 'transparent',
      }}>
      {/* header row */}
      <div onClick={() => onToggle?.(cp.id)} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <StatusDot status={cp.status} />
          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary, #e0e8f0)' }}>{cp.name}</span>
        </div>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <span style={{ fontSize: 11, fontWeight: 600, color: STATUS_COLORS[cp.status] }}>
            {statusLabel(cp.status)}
          </span>
          <RiskBadge risk={cp.riskLevel || cp.risk} />
        </div>
      </div>

      {/* key metrics row */}
      <div style={{ display: 'flex', gap: 14, margin: '6px 0', alignItems: 'baseline' }}>
        {cp.riskScore != null && (
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 16, fontWeight: 700, color: riskColor }}>{cp.riskScore}</div>
            <div style={{ fontSize: 9, color: '#8899aa' }}>Risk</div>
          </div>
        )}
        {cp.oilFlow != null && (
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#f59e0b' }}>{fmt(cp.oilFlow)} mb/d</div>
            <div style={{ fontSize: 9, color: '#8899aa' }}>Oil Flow</div>
          </div>
        )}
        {cp.dailyTraffic != null && (
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#3b82f6' }}>{cp.dailyTraffic}</div>
            <div style={{ fontSize: 9, color: '#8899aa' }}>Ships/Day</div>
          </div>
        )}
        {cp.tradeValue != null && (
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#8b5cf6' }}>${cp.tradeValue}B/d</div>
            <div style={{ fontSize: 9, color: '#8899aa' }}>Trade</div>
          </div>
        )}
      </div>

      {/* traffic descriptor */}
      {cp.traffic && (
        <div style={{ fontSize: 10, color: '#667788', marginBottom: 2 }}>
          {cp.traffic} · {cp.region}
        </div>
      )}

      {/* risk factors */}
      {cp.riskFactors?.length > 0 && (
        <div style={{ marginTop: 4 }}>
          {cp.riskFactors.slice(0, expanded ? 10 : 2).map((f, i) => (
            <div key={i} style={{
              fontSize: 10, padding: '2px 0',
              color: f.impact >= 20 ? '#ff4444' : f.impact >= 10 ? '#ff8c00' : '#ffd700',
            }}>
              • {f.detail} {f.impact > 0 && <span style={{ opacity: 0.5 }}>(+{f.impact})</span>}
            </div>
          ))}
          {!expanded && cp.riskFactors.length > 2 && (
            <div style={{ fontSize: 9, color: '#556677', marginTop: 2 }}>
              +{cp.riskFactors.length - 2} more factors
            </div>
          )}
        </div>
      )}

      {/* active incidents */}
      {expanded && cp.incidents?.length > 0 && (
        <div style={{ marginTop: 6, padding: '6px 0', borderTop: '1px solid rgba(255,255,255,0.04)' }}>
          <div style={{ fontSize: 10, fontWeight: 600, color: '#ff4444', marginBottom: 4 }}>
            Active Incidents ({cp.incidents.length})
          </div>
          {cp.incidents.map((inc, i) => (
            <a key={i} href={inc.url} target="_blank" rel="noopener noreferrer"
              style={{ display: 'block', fontSize: 10, color: '#c0c8d0', textDecoration: 'none', padding: '2px 0' }}>
              {inc.title}
              <span style={{ fontSize: 9, color: '#556677', marginLeft: 6 }}>
                {inc.source} {inc.date && `· ${timeAgo(inc.date)}`}
              </span>
            </a>
          ))}
        </div>
      )}

      {/* fly-to button */}
      {expanded && cp.lat && cp.lon && (
        <button onClick={(e) => { e.stopPropagation(); onClick?.(cp); }}
          style={{
            marginTop: 6, fontSize: 10, padding: '3px 8px', borderRadius: 4,
            border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.04)',
            color: '#8899aa', cursor: 'pointer',
          }}>
          Fly to location
        </button>
      )}
    </div>
  );
}

/* ── Incident Card ── */
function IncidentItem({ incident }) {
  const severityColor = incident.severity === 'high' ? '#ff4444' : '#ff8c00';
  return (
    <a href={incident.url} target="_blank" rel="noopener noreferrer"
      style={{
        display: 'block', padding: '8px 12px', borderBottom: '1px solid rgba(255,255,255,0.04)',
        textDecoration: 'none', borderLeft: `3px solid ${severityColor}`,
      }}>
      <div style={{ fontSize: 11, color: 'var(--text-primary, #e0e8f0)', marginBottom: 2 }}>
        {incident.title}
      </div>
      <div style={{ fontSize: 10, color: '#8899aa', display: 'flex', gap: 8 }}>
        <span style={{ color: severityColor, fontWeight: 600 }}>{incident.chokepoint}</span>
        {incident.source && <span>{incident.source}</span>}
        {incident.date && <span>{timeAgo(incident.date)}</span>}
      </div>
    </a>
  );
}

/* ── TradeNewsItem ── */
function TradeNewsItem({ item }) {
  return (
    <a className="sp-news-item" href={item.link || item.url} target="_blank" rel="noopener noreferrer"
      style={{ display: 'block', padding: '8px 12px', borderBottom: '1px solid rgba(255,255,255,0.04)', textDecoration: 'none' }}>
      <div style={{ fontSize: 12, color: 'var(--text-primary, #e0e8f0)', marginBottom: 2 }}>{item.title}</div>
      <div style={{ fontSize: 10, color: '#8899aa', display: 'flex', gap: 8 }}>
        {item.source && <span>{item.source}</span>}
        {item.date && <span>{timeAgo(item.date)}</span>}
        {item.region && <span>{item.region}</span>}
      </div>
    </a>
  );
}

/* ── Loading skeleton ── */
function ShippingSkeleton() {
  return (
    <div className="shipping-panel" style={{ opacity: 0.5 }}>
      <div className="sp-summary">
        {[1, 2, 3, 4, 5].map(i => (
          <div key={i} className="sp-stat">
            <span className="sp-stat-value" style={{ background: 'rgba(255,255,255,0.06)', borderRadius: 4, display: 'inline-block', width: 28, height: 20 }}>&nbsp;</span>
            <span className="sp-stat-label" style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 3, display: 'inline-block', width: 50, height: 10, marginTop: 4 }}>&nbsp;</span>
          </div>
        ))}
      </div>
      {[1, 2, 3, 4, 5].map(i => (
        <div key={i} style={{ padding: '10px 12px', borderBottom: '1px solid rgba(255,255,255,0.04)', borderLeft: '3px solid rgba(255,255,255,0.06)' }}>
          <div style={{ width: '50%', height: 13, background: 'rgba(255,255,255,0.06)', borderRadius: 3, marginBottom: 8 }} />
          <div style={{ width: '80%', height: 10, background: 'rgba(255,255,255,0.04)', borderRadius: 3, marginBottom: 4 }} />
          <div style={{ width: '60%', height: 10, background: 'rgba(255,255,255,0.03)', borderRadius: 3 }} />
        </div>
      ))}
    </div>
  );
}

/* ── MAIN PANEL ── */
const TABS = ['Chokepoints', 'Incidents', 'Trade News'];

export function ShippingPanel({ data, loading, onRefresh, onChokepointClick }) {
  const [tab, setTab] = useState('Chokepoints');
  const [expandedCp, setExpandedCp] = useState(null);

  const chokepoints = data?.chokepoints || [];
  const tradeNews = data?.tradeNews || [];
  const incidents = data?.incidents || [];
  const summary = data?.summary || {};

  const oilAtRisk = summary.totalOilAtRiskMbpd || 0;

  const tabCounts = useMemo(() => ({
    Chokepoints: chokepoints.length,
    Incidents: incidents.length,
    'Trade News': tradeNews.length,
  }), [chokepoints, incidents, tradeNews]);

  if (loading && !data) return <ShippingSkeleton />;
  if (!data) return <div className="panel-empty">No shipping data available</div>;

  const overallRiskColor = RISK_COLORS[summary.overallRisk] || '#4ecdc4';

  return (
    <div className="shipping-panel">
      {/* ── Summary bar ── */}
      <div className="sp-summary">
        <div className="sp-stat">
          <span className="sp-stat-value" style={{ color: overallRiskColor, textTransform: 'uppercase', fontSize: 11 }}>
            {summary.overallRisk || 'normal'}
          </span>
          <span className="sp-stat-label">Overall</span>
        </div>
        <div className="sp-stat">
          <span className="sp-stat-value" style={{ color: '#ff4444' }}>
            {summary.criticalCount || 0}
          </span>
          <span className="sp-stat-label">Critical</span>
        </div>
        <div className="sp-stat">
          <span className="sp-stat-value" style={{ color: '#ff4444' }}>
            {summary.disrupted || 0}
          </span>
          <span className="sp-stat-label">Disrupted</span>
        </div>
        <div className="sp-stat">
          <span className="sp-stat-value" style={{ color: '#ff8c00' }}>
            {summary.restricted || 0}
          </span>
          <span className="sp-stat-label">Restricted</span>
        </div>
        <div className="sp-stat">
          <span className="sp-stat-value" style={{ color: '#f59e0b' }}>
            {oilAtRisk > 0 ? `${fmt(oilAtRisk)}` : '0'}
          </span>
          <span className="sp-stat-label">Oil mb/d at Risk</span>
        </div>
      </div>

      {/* ── Alert banner ── */}
      {summary.overallRisk && summary.overallRisk !== 'normal' && (
        <div style={{
          padding: '6px 12px', fontSize: 11, fontWeight: 600,
          background: `${overallRiskColor}12`, color: overallRiskColor,
          borderBottom: `1px solid ${overallRiskColor}33`,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <span>Most critical: {summary.mostCritical}</span>
          {incidents.length > 0 && (
            <span style={{ fontSize: 10, opacity: 0.8 }}>{incidents.length} active incident(s)</span>
          )}
        </div>
      )}

      {/* ── Tabs ── */}
      <div className="sp-tabs">
        {TABS.map(t => (
          <button key={t} className={`sp-tab${tab === t ? ' active' : ''}`} onClick={() => setTab(t)}>
            {t}
            {tabCounts[t] > 0 && (
              <span style={{
                marginLeft: 4, fontSize: 9, opacity: 0.7,
                color: t === 'Incidents' && tabCounts[t] > 0 ? '#ff4444' : undefined,
                fontWeight: t === 'Incidents' && tabCounts[t] > 0 ? 700 : undefined,
              }}>
                ({tabCounts[t]})
              </span>
            )}
          </button>
        ))}
        <button className="dp-refresh-btn" onClick={onRefresh} title="Refresh" style={{ marginLeft: 'auto' }}>↻</button>
      </div>

      {/* ── Chokepoints tab ── */}
      {tab === 'Chokepoints' && (
        <div className="sp-chokepoints" style={{ maxHeight: 480, overflowY: 'auto' }}>
          {chokepoints.length === 0 && (
            <div style={{ padding: 16, color: '#8899aa', fontSize: 12 }}>No chokepoint data available.</div>
          )}
          {chokepoints.map(cp => (
            <ChokepointCard
              key={cp.id || cp.name}
              cp={cp}
              onClick={onChokepointClick}
              expanded={expandedCp === cp.id}
              onToggle={(id) => setExpandedCp(expandedCp === id ? null : id)}
            />
          ))}
        </div>
      )}

      {/* ── Incidents tab ── */}
      {tab === 'Incidents' && (
        <div style={{ maxHeight: 480, overflowY: 'auto' }}>
          {incidents.length === 0 && (
            <div style={{ padding: 16, color: '#8899aa', fontSize: 12 }}>No active incidents detected.</div>
          )}
          {incidents.map((inc, i) => (
            <IncidentItem key={i} incident={inc} />
          ))}
        </div>
      )}

      {/* ── Trade News tab ── */}
      {tab === 'Trade News' && (
        <div className="sp-news" style={{ maxHeight: 480, overflowY: 'auto' }}>
          {tradeNews.length === 0 && (
            <div style={{ padding: 16, color: '#8899aa', fontSize: 12 }}>No trade news available.</div>
          )}
          {tradeNews.map((item, i) => (
            <TradeNewsItem key={i} item={item} />
          ))}
        </div>
      )}

      {/* ── Footer ── */}
      <div style={{
        padding: '8px 12px', borderTop: '1px solid rgba(255,255,255,0.06)',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        fontSize: 9, color: '#556677', letterSpacing: 0.3,
      }}>
        <span>{data.source || 'Composite: Shipping + Sanctions + USGS + GDELT'}</span>
        {data.updatedAt && <span>Updated {timeAgo(data.updatedAt)}</span>}
      </div>
    </div>
  );
}
