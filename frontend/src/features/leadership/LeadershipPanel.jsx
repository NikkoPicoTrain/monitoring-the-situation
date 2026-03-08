/**
 * LeadershipPanel — Intelligence panel displaying world leader profiles,
 * influence rankings, media visibility, and leadership change alerts.
 *
 * Data source: leadershipService via useLeadership hook
 */

import { useState, useMemo } from 'react';
import { timeAgo } from '../../utils/time';
import './leadership.css';

// ─────────────────────────────────────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────────────────────────────────────

const TABS = [
  { id: 'rankings', label: 'Power Rankings' },
  { id: 'alerts', label: 'Change Alerts' },
  { id: 'leaders', label: 'All Leaders' },
];

const IDEOLOGY_COLORS = {
  'far-left': '#dc2626', 'left': '#ef4444', 'center-left': '#f59e0b',
  'center': '#8899aa', 'center-right': '#3b82f6', 'right': '#2563eb',
  'far-right': '#1d4ed8', 'non-partisan': '#6b7280',
};

const IDEOLOGY_LABELS = {
  'far-left': 'Far Left', 'left': 'Left', 'center-left': 'Center-Left',
  'center': 'Center', 'center-right': 'Center-Right', 'right': 'Right',
  'far-right': 'Far Right', 'non-partisan': 'Non-Partisan',
};

const STYLE_COLORS = {
  strongman: '#991b1b', technocrat: '#1e40af', populist: '#d97706',
  diplomat: '#047857', reformer: '#7c3aed', caretaker: '#6b7280',
};

const STYLE_LABELS = {
  strongman: 'Strongman', technocrat: 'Technocrat', populist: 'Populist',
  diplomat: 'Diplomat', reformer: 'Reformer', caretaker: 'Caretaker',
};

const SEVERITY_COLORS = {
  critical: '#ff6b6b', high: '#ff8c00', elevated: '#ffd700',
  moderate: '#4ecdc4', low: '#4a9eff',
};

const CHANGE_TYPE_LABELS = {
  'coup': 'Coup Risk', 'impeachment': 'Impeachment', 'resignation': 'Resignation',
  'assassination': 'Assassination Risk', 'election': 'Election',
  'health': 'Health Concern', 'succession': 'Succession',
  'term-limit': 'Term Limit', 'political-instability': 'Instability',
};

const REGIONS = [
  'All Regions', 'North America', 'Europe', 'Russia & Central Asia',
  'East Asia', 'South & Southeast Asia', 'Middle East', 'Africa',
  'South America', 'Oceania',
];

// ─────────────────────────────────────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────────────────────────────────────

function LoadingSkeleton() {
  return (
    <div className="li-skeleton">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="li-skeleton-card" />
      ))}
    </div>
  );
}

function InfluenceGauge({ score, rank }) {
  const pct = Math.min(100, Math.max(0, score));
  const color = pct >= 75 ? '#ff6b6b' : pct >= 50 ? '#ff8c00' : pct >= 25 ? '#4a9eff' : '#6b7280';

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
      <div className="li-gauge">
        <svg viewBox="0 0 36 36">
          <circle cx="18" cy="18" r="15.5" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="3" />
          <circle cx="18" cy="18" r="15.5" fill="none" stroke={color} strokeWidth="3"
            strokeDasharray={`${pct * 0.975} 100`} strokeLinecap="round" />
        </svg>
        <span className="li-gauge-value">{score}</span>
      </div>
      {rank && <span className="li-gauge-rank">#{rank}</span>}
    </div>
  );
}

function ToneIndicator({ tone }) {
  let color = '#8899aa';
  let label = 'Neutral';
  if (tone > 2) { color = '#4cd964'; label = 'Positive'; }
  else if (tone > 0.5) { color = '#86efac'; label = 'Lean +'; }
  else if (tone < -2) { color = '#ff6b6b'; label = 'Negative'; }
  else if (tone < -0.5) { color = '#fca5a5'; label = 'Lean −'; }

  return (
    <span className="li-tone" style={{ color }}>
      {label} ({tone > 0 ? '+' : ''}{tone.toFixed(1)})
    </span>
  );
}

function VisibilityBar({ visibility }) {
  const w = Math.min(100, Math.max(0, visibility));
  const color = w >= 70 ? '#ff6b6b' : w >= 40 ? '#ff8c00' : '#4a9eff';

  return (
    <div className="li-vis">
      <div className="li-vis-label">Visibility</div>
      <div className="li-vis-track">
        <div className="li-vis-fill" style={{ width: `${w}%`, background: color }} />
      </div>
      <div className="li-vis-value">{visibility}</div>
    </div>
  );
}

function LeaderCard({ leader, onClick }) {
  const yearsInPower = new Date().getFullYear() - (leader.inPowerSince || new Date().getFullYear());
  const idColor = IDEOLOGY_COLORS[leader.ideology] || '#6b7280';
  const stColor = STYLE_COLORS[leader.style] || '#6b7280';

  return (
    <button
      type="button"
      onClick={() => onClick?.(leader)}
      className="li-leader"
      style={{ borderLeftColor: idColor }}
    >
      <InfluenceGauge score={leader.influence?.score || 0} rank={leader.influence?.rank} />

      <div className="li-leader-info">
        <div className="li-leader-name-row">
          <span className="li-leader-name">{leader.name}</span>
          {leader.nuclearAccess && (
            <span className="li-badge-nuclear">&#9762; NUC</span>
          )}
          {leader.changeRisk && leader.changeRisk !== 'low' && (
            <span className="li-badge-risk"
              style={{ background: SEVERITY_COLORS[leader.changeRisk] || '#ff8c00' }}>
              {leader.changeRisk} risk
            </span>
          )}
        </div>
        <div className="li-leader-meta">
          <span className="li-leader-role">{leader.title} of {leader.country}</span>
          <span className="li-leader-tenure">{yearsInPower}y in power</span>
        </div>
        <div className="li-leader-badges">
          <span className="li-badge-ideology" style={{ background: idColor }}>
            {IDEOLOGY_LABELS[leader.ideology] || leader.ideology}
          </span>
          <span className="li-badge-style" style={{ color: stColor, border: `1px solid ${stColor}` }}>
            {STYLE_LABELS[leader.style] || leader.style}
          </span>
          <ToneIndicator tone={leader.tone || leader.gdpiMediaActivity?.avgTone || 0} />
        </div>
      </div>

      <VisibilityBar visibility={leader.visibility || 0} />
    </button>
  );
}

function ChangeAlertCard({ alert }) {
  const typeLabel = CHANGE_TYPE_LABELS[alert.type] || alert.type || 'Change Detected';
  const sevColor = SEVERITY_COLORS[alert.severity] || '#8899aa';

  return (
    <div className="li-alert" style={{ borderLeftColor: sevColor }}>
      <div className="li-alert-header">
        <div className="li-alert-header-left">
          <span className="li-alert-country">{alert.country}</span>
          <span className="li-alert-type" style={{ color: sevColor, border: `1px solid ${sevColor}` }}>
            {typeLabel}
          </span>
        </div>
        {alert.severity && (
          <span className="li-alert-severity" style={{ background: sevColor }}>
            {alert.severity}
          </span>
        )}
      </div>

      <div className="li-alert-desc">
        {alert.description || `${alert.articleCount || 0} article(s) mentioning ${alert.leaderName || alert.country}`}
      </div>

      {alert.leaderName && (
        <div className="li-alert-leader">Leader: {alert.leaderName}</div>
      )}

      {alert.sources?.length > 0 && (
        <div>
          {alert.sources.slice(0, 3).map((src, i) => (
            <a key={i} href={src.url} target="_blank" rel="noopener noreferrer" className="li-alert-source">
              {src.title}
            </a>
          ))}
        </div>
      )}

      {alert.detectedAt && (
        <div className="li-alert-time">Detected {timeAgo(alert.detectedAt)}</div>
      )}
    </div>
  );
}

function PowerRankingTable({ rankings, onCountryClick }) {
  if (!rankings || rankings.length === 0) {
    return (
      <div className="li-empty">
        No ranking data available
        <div className="li-empty-sub">Data is being collected. Try refreshing in a moment.</div>
      </div>
    );
  }

  return (
    <div style={{ overflowX: 'auto' }}>
      <table className="li-rank-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Leader</th>
            <th>Country</th>
            <th>Title</th>
            <th>Score</th>
            <th>Ideology</th>
            <th>Style</th>
            <th>Years</th>
          </tr>
        </thead>
        <tbody>
          {rankings.map((leader) => {
            const scoreColor = leader.score >= 75 ? '#ff6b6b'
              : leader.score >= 50 ? '#ff8c00'
              : leader.score >= 25 ? '#4a9eff'
              : '#8899aa';
            const idColor = IDEOLOGY_COLORS[leader.ideology] || '#6b7280';
            const stColor = STYLE_COLORS[leader.style] || '#6b7280';

            return (
              <tr key={leader.iso2} className="li-rank-row" onClick={() => onCountryClick?.(leader)}>
                <td className="li-rank-num">{leader.rank}</td>
                <td className="li-rank-name">
                  {leader.name}
                  {leader.nuclearAccess && (
                    <span style={{ marginLeft: 4, fontSize: 10, color: '#fbbf24' }} title="Nuclear State">&#9762;</span>
                  )}
                </td>
                <td className="li-rank-country">{leader.country}</td>
                <td className="li-rank-title">{leader.title}</td>
                <td><span className="li-rank-score" style={{ color: scoreColor }}>{leader.score}</span></td>
                <td>
                  <span className="li-badge-ideology" style={{ background: idColor }}>
                    {IDEOLOGY_LABELS[leader.ideology] || leader.ideology}
                  </span>
                </td>
                <td>
                  <span className="li-badge-style" style={{ color: stColor, border: `1px solid ${stColor}` }}>
                    {STYLE_LABELS[leader.style] || leader.style}
                  </span>
                </td>
                <td className="li-rank-years">{leader.yearsInPower}y</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Panel Component
// ─────────────────────────────────────────────────────────────────────────────

export function LeadershipPanel({ data, loading, error, onRefresh, onCountryClick }) {
  const [activeTab, setActiveTab] = useState('rankings');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterIdeology, setFilterIdeology] = useState('all');
  const [filterStyle, setFilterStyle] = useState('all');
  const [filterRegion, setFilterRegion] = useState('All Regions');

  const leaders = data?.leaders || [];
  const changeAlerts = data?.changeAlerts || [];
  const powerRankings = (data?.powerRankings || [...leaders].sort((a, b) =>
    (b.influence?.score || 0) - (a.influence?.score || 0)
  )).slice(0, 20);
  const summary = data?.summary || {};

  const filteredLeaders = useMemo(() => {
    let result = [...leaders];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (l) => l.name.toLowerCase().includes(q) || l.country.toLowerCase().includes(q) || l.iso2.toLowerCase() === q
      );
    }
    if (filterIdeology !== 'all') result = result.filter((l) => l.ideology === filterIdeology);
    if (filterStyle !== 'all') result = result.filter((l) => l.style === filterStyle);
    if (filterRegion !== 'All Regions') result = result.filter((l) => l.region === filterRegion);
    result.sort((a, b) => (b.influence?.score || 0) - (a.influence?.score || 0));
    return result;
  }, [leaders, searchQuery, filterIdeology, filterStyle, filterRegion]);

  const tabCounts = {
    rankings: powerRankings.length,
    alerts: changeAlerts.length,
    leaders: leaders.length,
  };

  return (
    <div className="li-panel">
      {/* ── Header ── */}
      <div className="li-header">
        <span className="li-title">Leadership Intelligence</span>
        <span className="li-live">LIVE</span>
        <button
          className="li-refresh-btn dp-refresh-btn"
          onClick={onRefresh}
          disabled={loading}
          style={{ marginLeft: 'auto' }}
        >
          {loading ? '...' : '\u21bb'}
        </button>
      </div>

      {/* ── Summary bar ── */}
      <div className="li-summary">
        <div className="li-stat">
          <span className="li-stat-value">{summary.total || 0}</span>
          <span className="li-stat-label">Leaders Tracked</span>
        </div>
        <div className="li-stat">
          <span className="li-stat-value" style={{ color: '#fbbf24' }}>{summary.nuclearPowers || 0}</span>
          <span className="li-stat-label">Nuclear Powers</span>
        </div>
        <div className="li-stat">
          <span className="li-stat-value" style={{ color: '#4a9eff' }}>{summary.avgTenure || 0}y</span>
          <span className="li-stat-label">Avg Tenure</span>
        </div>
        <div className="li-stat">
          <span className="li-stat-value" style={{ color: (summary.changeAlerts || 0) > 0 ? '#ff6b6b' : '#4cd964' }}>
            {summary.changeAlerts || 0}
          </span>
          <span className="li-stat-label">Change Alerts</span>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div className="li-tabs">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            className={`li-tab${activeTab === tab.id ? ' active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
            {tabCounts[tab.id] > 0 && (
              <span className="li-tab-count">{tabCounts[tab.id]}</span>
            )}
          </button>
        ))}
      </div>

      {/* ── Content ── */}
      <div className="li-content">
        {loading && !data && <LoadingSkeleton />}

        {error && !data && !loading && (
          <div className="li-error">
            <div className="li-error-title">Unable to load leadership data</div>
            <div className="li-error-desc">{error}. Data may still be initializing.</div>
            <button className="li-error-btn" onClick={onRefresh}>Retry</button>
          </div>
        )}

        {data?.dataSource === 'static' && (
          <div className="li-enriching">
            Fetching live media data... Rankings shown are based on geopolitical profiles.
          </div>
        )}

        {/* ── Power Rankings Tab ── */}
        {activeTab === 'rankings' && (
          <div className="li-tab-body">
            <div className="li-section-note">
              Top 20 most influential world leaders ranked by geopolitical weight,
              media visibility, nuclear access, alliance networks, and tenure.
            </div>
            <PowerRankingTable rankings={powerRankings} onCountryClick={onCountryClick} />
          </div>
        )}

        {/* ── Change Alerts Tab ── */}
        {activeTab === 'alerts' && (
          <div className="li-tab-body">
            <div className="li-section-note">
              Detected leadership change indicators including coups, impeachments,
              resignations, health concerns, term limits, and succession crises.
            </div>
            {changeAlerts.length === 0 && !loading ? (
              <div className="li-empty">
                No active leadership change alerts
                <div className="li-empty-sub">No destabilizing indicators detected in the last 72 hours.</div>
              </div>
            ) : (
              changeAlerts.map((alert, i) => (
                <ChangeAlertCard key={alert.id || i} alert={alert} />
              ))
            )}
          </div>
        )}

        {/* ── All Leaders Tab ── */}
        {activeTab === 'leaders' && (
          <div className="li-tab-body">
            <div className="li-filters">
              <input
                type="text"
                className="li-search"
                placeholder="Search leader or country..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <select className="li-select" value={filterIdeology} onChange={(e) => setFilterIdeology(e.target.value)}>
                <option value="all">All Ideologies</option>
                {Object.entries(IDEOLOGY_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
              <select className="li-select" value={filterStyle} onChange={(e) => setFilterStyle(e.target.value)}>
                <option value="all">All Styles</option>
                {Object.entries(STYLE_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
              <select className="li-select" value={filterRegion} onChange={(e) => setFilterRegion(e.target.value)}>
                {REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>

            <div className="li-result-count">
              {filteredLeaders.length} leader{filteredLeaders.length !== 1 ? 's' : ''} shown
            </div>

            {filteredLeaders.length === 0 && !loading ? (
              <div className="li-empty">
                No leaders match the current filters
                <div className="li-empty-sub">Try adjusting your search or filter criteria.</div>
              </div>
            ) : (
              filteredLeaders.map((leader) => (
                <LeaderCard
                  key={leader.iso2}
                  leader={leader}
                  onClick={() => onCountryClick?.(leader)}
                />
              ))
            )}
          </div>
        )}
      </div>

      {/* ── Footer ── */}
      <div className="li-footer">
        <span>Sources: Wikidata + GDELT + OSINT</span>
        {data?.updatedAt && <span>Updated {timeAgo(data.updatedAt)}</span>}
      </div>
    </div>
  );
}

export default LeadershipPanel;
