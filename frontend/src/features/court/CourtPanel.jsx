/**
 * CourtPanel — Tabbed panel showing:
 *   1. Major court cases (ICJ, ICC, SCOTUS, ECHR, etc.)
 *   2. Legal news headlines
 *
 * Cases with detailed opinion data (like the IEEPA tariff ruling)
 * render an expandable breakdown of majority, concurrences, and dissents.
 *
 * Accepts { data, loading, onRefresh } via props (no self-fetching).
 */

import { useState } from 'react';
import { timeAgo, timeAgoShort } from '../../utils/time';

/* ── Constants ── */

const IMPACT_COLORS = {
  critical: '#ff4444',
  high: '#ff8c00',
  moderate: '#ffd700',
  low: '#8bc34a',
};

const IMPACT_ORDER = { critical: 0, high: 1, moderate: 2, low: 3 };

const STATUS_META = {
  active:   { label: 'Active',   color: '#5ee0ef' },
  pending:  { label: 'Pending',  color: '#ffd700' },
  decided:  { label: 'Decided',  color: '#8bc34a' },
  appealed: { label: 'Appealed', color: '#ff8c00' },
  closed:   { label: 'Closed',   color: '#999' },
};

const COURT_BADGES = {
  ICJ:    { short: 'ICJ',    bg: 'rgba(94,224,239,0.12)',  color: '#5ee0ef' },
  ICC:    { short: 'ICC',    bg: 'rgba(255,140,0,0.12)',   color: '#ff8c00' },
  SCOTUS: { short: 'SCOTUS', bg: 'rgba(100,149,237,0.12)', color: '#6495ed' },
  ECHR:   { short: 'ECHR',   bg: 'rgba(139,195,74,0.12)',  color: '#8bc34a' },
  WTO:    { short: 'WTO',    bg: 'rgba(255,215,0,0.12)',   color: '#ffd700' },
  ITLOS:  { short: 'ITLOS',  bg: 'rgba(0,191,255,0.12)',   color: '#00bfff' },
  Federal:{ short: 'FED',    bg: 'rgba(180,180,180,0.12)', color: '#b4b4b4' },
};

const TABS = [
  { id: 'cases', label: 'Major Cases' },
  { id: 'news',  label: 'Legal News' },
];

/* ── Sub-components ── */

function ImpactBadge({ impact }) {
  return (
    <span
      className="ct-impact-badge"
      style={{ background: IMPACT_COLORS[impact] || IMPACT_COLORS.moderate }}
    >
      {impact}
    </span>
  );
}

function CourtBadge({ court }) {
  const meta = COURT_BADGES[court] || { short: court, bg: 'rgba(255,255,255,0.08)', color: '#aaa' };
  return (
    <span className="ct-court-badge" style={{ background: meta.bg, color: meta.color, borderColor: meta.color }}>
      {meta.short}
    </span>
  );
}

function StatusBadge({ status }) {
  const meta = STATUS_META[status] || STATUS_META.active;
  return (
    <span className="ct-status-badge" style={{ color: meta.color, borderColor: meta.color }}>
      {meta.label}
    </span>
  );
}

/* ── Opinion Detail (for expanded landmark cases) ── */

const opinionSectionStyle = {
  margin: '6px 0',
  padding: '6px 8px',
  borderRadius: 4,
  fontSize: '11px',
  lineHeight: 1.45,
};

function OpinionSection({ label, color, author, joinedBy, pages, summary }) {
  return (
    <div style={{ ...opinionSectionStyle, background: `${color}10`, borderLeft: `2px solid ${color}` }}>
      <div style={{ fontWeight: 600, color, marginBottom: 2 }}>
        {label}: {author}
        {pages ? <span style={{ opacity: 0.6, fontWeight: 400 }}> ({pages}p)</span> : null}
      </div>
      {joinedBy && joinedBy.length > 0 && (
        <div style={{ opacity: 0.7, marginBottom: 2 }}>
          Joined by: {joinedBy.join(', ')}
        </div>
      )}
      <div style={{ opacity: 0.85 }}>{summary}</div>
    </div>
  );
}

function VoteBadge({ vote }) {
  if (!vote) return null;
  return (
    <span style={{
      display: 'inline-block',
      padding: '1px 6px',
      borderRadius: 3,
      fontSize: '10px',
      fontWeight: 700,
      background: 'rgba(100,149,237,0.15)',
      color: '#6495ed',
      marginLeft: 6,
    }}>
      {vote}
    </span>
  );
}

function ExpandedCaseDetails({ caseItem }) {
  const { opinions, constitutionalBasis, practicalEffect, financialImpact, docket, dateDecided, vote } = caseItem;
  if (!opinions) return null;

  return (
    <div style={{ marginTop: 8 }}>
      {/* Case metadata */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, fontSize: '10px', opacity: 0.7, marginBottom: 6 }}>
        {docket && <span>Docket: {docket}</span>}
        {dateDecided && <span>Decided: {dateDecided}</span>}
        {vote && <span>Vote: <VoteBadge vote={vote} /></span>}
      </div>

      {/* Majority opinion */}
      {opinions.majority && (
        <OpinionSection
          label="Majority"
          color="#8bc34a"
          author={opinions.majority.author}
          joinedBy={opinions.majority.joinedBy}
          summary={opinions.majority.summary}
        />
      )}

      {/* Concurrences */}
      {opinions.concurrences?.map((c, i) => (
        <OpinionSection
          key={`conc-${i}`}
          label="Concurrence"
          color="#6495ed"
          author={c.author}
          joinedBy={c.joinedBy}
          pages={c.pages}
          summary={c.summary}
        />
      ))}

      {/* Dissents */}
      {opinions.dissents?.map((d, i) => (
        <OpinionSection
          key={`diss-${i}`}
          label="Dissent"
          color="#ff4444"
          author={d.author}
          joinedBy={d.joinedBy}
          pages={d.pages}
          summary={d.summary}
        />
      ))}

      {/* Constitutional basis */}
      {constitutionalBasis && (
        <div style={{ ...opinionSectionStyle, background: 'rgba(255,215,0,0.08)', borderLeft: '2px solid #ffd700' }}>
          <div style={{ fontWeight: 600, color: '#ffd700', marginBottom: 2 }}>Constitutional Basis</div>
          <div style={{ opacity: 0.85, fontSize: '11px' }}>{constitutionalBasis}</div>
        </div>
      )}

      {/* Practical effect */}
      {practicalEffect && (
        <div style={{ ...opinionSectionStyle, background: 'rgba(94,224,239,0.08)', borderLeft: '2px solid #5ee0ef' }}>
          <div style={{ fontWeight: 600, color: '#5ee0ef', marginBottom: 2 }}>Practical Effect</div>
          <div style={{ opacity: 0.85, fontSize: '11px' }}>{practicalEffect}</div>
        </div>
      )}

      {/* Financial impact */}
      {financialImpact && (
        <div style={{ ...opinionSectionStyle, background: 'rgba(255,140,0,0.08)', borderLeft: '2px solid #ff8c00' }}>
          <div style={{ fontWeight: 600, color: '#ff8c00', marginBottom: 2 }}>Financial Impact</div>
          <div style={{ opacity: 0.85, fontSize: '11px' }}>{financialImpact}</div>
        </div>
      )}
    </div>
  );
}

function CaseCard({ caseItem, onClick }) {
  const [expanded, setExpanded] = useState(false);
  const hasDetails = !!caseItem.opinions;
  const borderColor = IMPACT_COLORS[caseItem.impact] || '#666';

  return (
    <div
      className="ct-case"
      style={{ borderLeft: `3px solid ${borderColor}` }}
    >
      <div className="ct-case-card-top">
        <CourtBadge court={caseItem.court} />
        <StatusBadge status={caseItem.status} />
        <ImpactBadge impact={caseItem.impact} />
        {caseItem.vote && <VoteBadge vote={caseItem.vote} />}
      </div>
      <div className="ct-case-title" style={{ whiteSpace: 'normal', overflow: 'visible', textOverflow: 'unset' }}>
        {caseItem.link ? (
          <a href={caseItem.link} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', textDecoration: 'none' }}>
            {caseItem.title}
            <span style={{ marginLeft: 4, fontSize: '10px', opacity: 0.5 }}>↗</span>
          </a>
        ) : (
          caseItem.title
        )}
      </div>
      {caseItem.description && (
        <div className="ct-case-desc">{caseItem.description}</div>
      )}

      {/* Expand/collapse for detailed opinions */}
      {hasDetails && (
        <button
          onClick={() => setExpanded(!expanded)}
          style={{
            background: 'rgba(100,149,237,0.1)',
            border: '1px solid rgba(100,149,237,0.3)',
            borderRadius: 4,
            color: '#6495ed',
            fontSize: '10px',
            padding: '3px 8px',
            cursor: 'pointer',
            marginTop: 6,
            width: '100%',
            textAlign: 'center',
          }}
        >
          {expanded ? 'Collapse Details' : 'View Full Ruling Details — Opinions, Dissents & Impact'}
        </button>
      )}

      {expanded && <ExpandedCaseDetails caseItem={caseItem} />}

      <div className="ct-case-meta">
        {caseItem.category && <span className="ct-case-category">{caseItem.category}</span>}
        {caseItem.dateDecided && <span className="ct-case-date">{caseItem.dateDecided}</span>}
        {!caseItem.dateDecided && caseItem.date && <span className="ct-case-date">{timeAgoShort(caseItem.date)}</span>}
        {caseItem.link && (
          <a
            className="ct-case-link"
            href={caseItem.link}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              color: 'var(--color-accent, #5ee0ef)',
              fontSize: '10px',
              textDecoration: 'none',
              marginLeft: 'auto',
            }}
          >
            View Case ↗
          </a>
        )}
      </div>
    </div>
  );
}

function NewsSection({ headlines }) {
  if (!headlines || headlines.length === 0) return null;
  return (
    <div className="ct-news-section">
      <div className="ct-news-section-title">Recent Legal Headlines</div>
      {headlines.slice(0, 10).map((item, i) => (
        <a
          key={item.id || i}
          className="ct-news-item"
          href={item.link}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span className="ct-news-headline">{item.title}</span>
          <span className="ct-news-meta">
            {item.source && <span className="ct-news-source">{item.source}</span>}
            {item.date && <span className="ct-news-time">{timeAgoShort(item.date)}</span>}
          </span>
        </a>
      ))}
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="ct-loading">
      <div className="ct-loading-shimmer" />
      <div className="ct-loading-shimmer ct-loading-short" />
      <div className="ct-loading-shimmer" />
      <div className="ct-loading-shimmer ct-loading-short" />
      <div className="ct-loading-shimmer" />
      <span className="ct-loading-label">Loading court data...</span>
    </div>
  );
}

/* ── Main Panel ── */

export function CourtPanel({ data, loading, onRefresh, onCaseClick }) {
  const [activeTab, setActiveTab] = useState('cases');

  const trackedCases = data?.trackedCases || [];
  const recentNews = data?.recentNews || [];
  const summary = data?.summary || {};

  /* Sort cases by impact severity */
  const sortedCases = [...trackedCases].sort(
    (a, b) => (IMPACT_ORDER[a.impact] ?? 9) - (IMPACT_ORDER[b.impact] ?? 9)
  );

  const counts = {
    cases: trackedCases.length,
    news: recentNews.length,
  };

  const tracked  = summary.totalTracked  || trackedCases.length;
  const active   = summary.active        || trackedCases.filter(c => c.status === 'active').length;
  const pending  = summary.pending       || trackedCases.filter(c => c.status === 'pending').length;
  const critical = summary.criticalImpact || trackedCases.filter(c => c.impact === 'critical').length;

  return (
    <div className="ct-panel">
      {/* ── Header ── */}
      <div className="ct-panel-header">
        <div className="ct-panel-title-row">
          <span className="ct-panel-title">Court Rulings & Legal Monitor</span>
          <span className="ct-live-badge">LEGAL</span>
        </div>
        <button className="ct-btn-refresh" onClick={onRefresh} disabled={loading}>
          {loading ? '...' : '↻'}
        </button>
      </div>

      {/* ── Summary stats ── */}
      <div className="ct-summary-row">
        <div className="ct-stat">
          <span className="ct-stat-value">{tracked}</span>
          <span className="ct-stat-label">Tracked</span>
        </div>
        <div className="ct-stat">
          <span className="ct-stat-value" style={{ color: '#5ee0ef' }}>{active}</span>
          <span className="ct-stat-label">Active</span>
        </div>
        <div className="ct-stat">
          <span className="ct-stat-value" style={{ color: '#ffd700' }}>{pending}</span>
          <span className="ct-stat-label">Pending</span>
        </div>
        <div className="ct-stat">
          <span className="ct-stat-value" style={{ color: '#ff4444' }}>{critical}</span>
          <span className="ct-stat-label">Critical</span>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div className="ct-tabs">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            className={`ct-tab${activeTab === tab.id ? ' ct-tab--active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
            {counts[tab.id] > 0 && <span className="ct-tab-count">{counts[tab.id]}</span>}
          </button>
        ))}
      </div>

      {/* ── Content ── */}
      <div className="ct-panel-content">
        {loading && !data && <LoadingSkeleton />}

        {/* ── Major Cases Tab ── */}
        {activeTab === 'cases' && (
          <div className="ct-tab-body">
            <div className="ct-section-note">
              Significant court proceedings from ICJ, ICC, SCOTUS, ECHR, WTO, and ITLOS.
              Cases sorted by geopolitical impact level. Sources include court dockets
              and legal news feeds.
            </div>
            {sortedCases.length === 0 && !loading && (
              <div className="ct-empty">No tracked court cases</div>
            )}
            <div className="ct-card-list">
              {sortedCases.map((c) => (
                <CaseCard key={c.id} caseItem={c} onClick={onCaseClick} />
              ))}
            </div>
          </div>
        )}

        {/* ── Legal News Tab ── */}
        {activeTab === 'news' && (
          <div className="ct-tab-body">
            <div className="ct-section-note">
              Latest legal and judicial news from international courts, government
              legal proceedings, and major case developments worldwide.
            </div>
            {recentNews.length === 0 && !loading && (
              <div className="ct-empty">No recent legal news</div>
            )}
            <NewsSection headlines={recentNews} />
          </div>
        )}
      </div>

      {/* ── Footer ── */}
      <div className="ct-panel-footer">
        <span className="ct-panel-sources">ICJ · ICC · SCOTUS · ECHR · Google News</span>
        {data?.lastUpdated && (
          <span className="ct-panel-updated">Updated {timeAgoShort(data.lastUpdated)}</span>
        )}
      </div>
    </div>
  );
}

export default CourtPanel;
