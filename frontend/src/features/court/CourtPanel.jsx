/**
 * CourtPanel — Fully dynamic legal monitoring dashboard
 *
 * No internal header (PanelWindow provides the titlebar).
 * All data fetched from OYEZ API, CourtListener, and news sources.
 */

import { useState, useMemo } from 'react';
import { timeAgoShort } from '../../utils/time';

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
  upcoming: { label: 'Upcoming', color: '#6495ed' },
  closed:   { label: 'Closed',   color: '#999' },
};

const COURT_BADGES = {
  SCOTUS:  { short: 'SCOTUS', bg: 'rgba(100,149,237,0.12)', color: '#6495ed' },
  Federal: { short: 'FED',    bg: 'rgba(180,180,180,0.12)', color: '#b4b4b4' },
};

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'cases',    label: 'Cases' },
  { id: 'rulings',  label: 'Rulings' },
  { id: 'news',     label: 'News' },
];

const COURT_FILTERS = ['All', 'SCOTUS', 'Federal'];

const SENTIMENT_COLORS = { positive: '#8bc34a', negative: '#ff4444', neutral: '#666' };
const SENTIMENT_ICONS = { positive: '▲', negative: '▼', neutral: '●' };

const ACTIVITY_TYPE_META = {
  decision: { icon: '⚖', color: '#8bc34a', label: 'Decision' },
  ruling:   { icon: '📋', color: '#6495ed', label: 'Ruling' },
  news:     { icon: '📰', color: '#ff8c00', label: 'News' },
};

/* ── Small sub-components ── */

function ImpactBadge({ impact }) {
  return (
    <span className="ct-impact-badge" style={{ background: IMPACT_COLORS[impact] || IMPACT_COLORS.moderate }}>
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
  const meta = STATUS_META[status] || STATUS_META.pending;
  return (
    <span className="ct-status-badge" style={{ color: meta.color, borderColor: meta.color }}>
      {meta.label}
    </span>
  );
}

/* ── Impact Gauge ── */

function ImpactGauge({ cases }) {
  const counts = { critical: 0, high: 0, moderate: 0, low: 0 };
  cases.forEach(c => { if (counts[c.impact] !== undefined) counts[c.impact]++; });
  const total = cases.length || 1;

  return (
    <div className="ct-impact-gauge">
      <div className="ct-impact-gauge-bar">
        {['critical', 'high', 'moderate', 'low'].map(level => {
          const pct = (counts[level] / total) * 100;
          if (pct === 0) return null;
          return (
            <div
              key={level}
              className="ct-impact-gauge-segment"
              style={{ width: `${pct}%`, background: IMPACT_COLORS[level] }}
              title={`${counts[level]} ${level}`}
            />
          );
        })}
      </div>
    </div>
  );
}

/* ── Term Stats Bar ── */

function TermStatsBar({ termStats }) {
  if (!termStats || !termStats.totalCases) return null;
  return (
    <div className="ct-term-stats">
      <div className="ct-term-stats-title">
        SCOTUS {termStats.term} Term
      </div>
      <div className="ct-term-stats-grid">
        <div className="ct-term-stat">
          <span className="ct-term-stat-value">{termStats.totalCases}</span>
          <span className="ct-term-stat-label">Total</span>
        </div>
        <div className="ct-term-stat">
          <span className="ct-term-stat-value" style={{ color: '#8bc34a' }}>{termStats.decided}</span>
          <span className="ct-term-stat-label">Decided</span>
        </div>
        <div className="ct-term-stat">
          <span className="ct-term-stat-value" style={{ color: '#5ee0ef' }}>{termStats.active}</span>
          <span className="ct-term-stat-label">Argued</span>
        </div>
        <div className="ct-term-stat">
          <span className="ct-term-stat-value" style={{ color: '#ffd700' }}>{termStats.pending}</span>
          <span className="ct-term-stat-label">Pending</span>
        </div>
        <div className="ct-term-stat">
          <span className="ct-term-stat-value" style={{ color: '#6495ed' }}>{termStats.upcoming}</span>
          <span className="ct-term-stat-label">Upcoming</span>
        </div>
      </div>
    </div>
  );
}

/* ── Court Breakdown Bar ── */

function CourtBreakdownBar({ breakdown }) {
  if (!breakdown) return null;
  const total = (breakdown.scotus || 0) + (breakdown.federal || 0);
  if (total === 0) return null;

  const scotusPct = ((breakdown.scotus || 0) / total) * 100;
  const fedPct = ((breakdown.federal || 0) / total) * 100;

  return (
    <div className="ct-breakdown">
      <div className="ct-section-header">Court Coverage</div>
      <div className="ct-breakdown-bar">
        {scotusPct > 0 && (
          <div className="ct-breakdown-segment" style={{ width: `${scotusPct}%`, background: '#6495ed' }}
            title={`SCOTUS: ${breakdown.scotus}`} />
        )}
        {fedPct > 0 && (
          <div className="ct-breakdown-segment" style={{ width: `${fedPct}%`, background: '#b4b4b4' }}
            title={`Federal: ${breakdown.federal}`} />
        )}
      </div>
      <div className="ct-breakdown-legend">
        <span className="ct-breakdown-legend-item">
          <span className="ct-breakdown-dot" style={{ background: '#6495ed' }} />
          SCOTUS ({breakdown.scotus})
        </span>
        {breakdown.federal > 0 && (
          <span className="ct-breakdown-legend-item">
            <span className="ct-breakdown-dot" style={{ background: '#b4b4b4' }} />
            Federal ({breakdown.federal})
          </span>
        )}
      </div>
    </div>
  );
}

/* ── Upcoming Arguments ── */

function UpcomingArguments({ arguments: args }) {
  if (!args || args.length === 0) return null;
  return (
    <div className="ct-upcoming">
      <div className="ct-section-header">Upcoming Oral Arguments</div>
      <div className="ct-upcoming-list">
        {args.slice(0, 6).map(c => (
          <a key={c.id} className="ct-upcoming-item" href={c.link || '#'} target="_blank" rel="noopener noreferrer">
            <div className="ct-upcoming-date">
              {c.dateArgued ? new Date(c.dateArgued + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '—'}
            </div>
            <div className="ct-upcoming-info">
              <span className="ct-upcoming-title">{c.title}</span>
              {c.docket && <span className="ct-upcoming-docket">{c.docket}</span>}
            </div>
            <ImpactBadge impact={c.impact} />
          </a>
        ))}
      </div>
    </div>
  );
}

/* ── Recent Activity Feed ── */

function ActivityFeed({ items }) {
  if (!items || items.length === 0) return null;
  return (
    <div className="ct-activity">
      <div className="ct-section-header">Recent Activity</div>
      <div className="ct-activity-list">
        {items.slice(0, 10).map(item => {
          const meta = ACTIVITY_TYPE_META[item.type] || ACTIVITY_TYPE_META.news;
          return (
            <a key={item.id} className="ct-activity-item" href={item.link || '#'} target="_blank" rel="noopener noreferrer">
              <span className="ct-activity-icon" style={{ color: meta.color }}>{meta.icon}</span>
              <div className="ct-activity-body">
                <span className="ct-activity-title">{item.title}</span>
                <span className="ct-activity-meta">
                  <span className="ct-activity-type" style={{ color: meta.color }}>{meta.label}</span>
                  {item.court && <span>{item.court}</span>}
                  {item.source && <span>{item.source}</span>}
                  {item.date && <span>{timeAgoShort(item.date)}</span>}
                </span>
              </div>
              {item.impact && <ImpactBadge impact={item.impact} />}
            </a>
          );
        })}
      </div>
    </div>
  );
}

/* ── Case Card ── */

function CaseCard({ caseItem }) {
  const borderColor = IMPACT_COLORS[caseItem.impact] || '#666';

  return (
    <div
      className={`ct-case${caseItem.status === 'upcoming' ? ' ct-upcoming-glow' : ''}`}
      style={{ borderLeftColor: borderColor }}
    >
      <div className="ct-case-card-top">
        <CourtBadge court={caseItem.court} />
        <StatusBadge status={caseItem.status} />
        <ImpactBadge impact={caseItem.impact} />
      </div>
      <div className="ct-case-title">
        {caseItem.link ? (
          <a href={caseItem.link} target="_blank" rel="noopener noreferrer" className="ct-case-title-link">
            {caseItem.title}<span className="ct-external-icon">↗</span>
          </a>
        ) : caseItem.title}
      </div>
      {caseItem.description && (
        <div className="ct-case-desc">{caseItem.description}</div>
      )}
      <div className="ct-case-meta">
        {caseItem.docket && <span>{caseItem.docket}</span>}
        {caseItem.dateDecided && <span>Decided {caseItem.dateDecided}</span>}
        {caseItem.dateArgued && !caseItem.dateDecided && <span>Argued {caseItem.dateArgued}</span>}
        {!caseItem.dateArgued && caseItem.dateFiled && <span>Granted {caseItem.dateFiled}</span>}
        {caseItem.source && <span className="ct-case-source">{caseItem.source}</span>}
        {caseItem.link && (
          <a className="ct-case-link" href={caseItem.link} target="_blank" rel="noopener noreferrer">
            Source ↗
          </a>
        )}
      </div>
    </div>
  );
}

/* ── Ruling Card ── */

function RulingCard({ ruling }) {
  return (
    <a className="ct-ruling" href={ruling.link || '#'} target="_blank" rel="noopener noreferrer"
      style={{ borderLeftColor: COURT_BADGES[ruling.court]?.color || '#6495ed' }}>
      <div className="ct-ruling-top">
        <CourtBadge court={ruling.court} />
        <ImpactBadge impact={ruling.impact} />
        {ruling.source && <span className="ct-ruling-source">{ruling.source}</span>}
      </div>
      <div className="ct-ruling-title">{ruling.title}</div>
      {ruling.description && <div className="ct-ruling-desc">{ruling.description}</div>}
      <div className="ct-ruling-meta">
        {ruling.docket && <span>{ruling.docket}</span>}
        {ruling.dateDecided && <span>{ruling.dateDecided}</span>}
        <span className="ct-ruling-link-icon">↗</span>
      </div>
    </a>
  );
}

/* ── CTA Box ── */

function CourtListenerCTA() {
  return (
    <div className="ct-cta-box">
      <div className="ct-cta-icon">&#9878;</div>
      <div className="ct-cta-title">Unlock Live Court Opinions</div>
      <div className="ct-cta-text">
        Add a free CourtListener API token to get live federal court opinions,
        SCOTUS decisions, and docket updates streamed directly into this panel.
      </div>
      <div className="ct-cta-steps">
        <span>1. <a href="https://www.courtlistener.com/register/" target="_blank" rel="noopener noreferrer" style={{ color: '#6495ed' }}>Sign up free at courtlistener.com</a></span>
        <span>2. Go to <a href="https://www.courtlistener.com/profile/api/" target="_blank" rel="noopener noreferrer" style={{ color: '#6495ed' }}>Account &gt; API Settings</a> and copy your token</span>
        <span>3. Open your <code>.env</code> file in the project root</span>
        <span>4. Find <code>COURTLISTENER_API_TOKEN=</code> and paste your token after the <code>=</code></span>
        <span>5. Restart the backend server to apply the change</span>
      </div>
    </div>
  );
}

/* ── News Item ── */

function NewsItem({ item }) {
  const sColor = SENTIMENT_COLORS[item.sentiment] || null;
  return (
    <a className="ct-news-item" href={item.link} target="_blank" rel="noopener noreferrer">
      {sColor && <span className="ct-news-sentiment-bar" style={{ background: sColor }} />}
      <div className="ct-news-body">
        <span className="ct-news-headline">{item.title}</span>
        <span className="ct-news-meta">
          {item.source && <span className="ct-news-source">{item.source}</span>}
          {item.date && <span className="ct-news-time">{timeAgoShort(item.date)}</span>}
          {item.sentiment && (
            <span className="ct-news-sentiment" style={{ color: sColor }}>
              {SENTIMENT_ICONS[item.sentiment]}
            </span>
          )}
        </span>
      </div>
    </a>
  );
}

/* ── Loading Skeleton ── */

function LoadingSkeleton() {
  return (
    <div className="ct-loading">
      {[1, 0.6, 1, 0.5, 0.8].map((w, i) => (
        <div key={i} className="ct-loading-shimmer" style={{ width: `${w * 100}%` }} />
      ))}
      <span className="ct-loading-label">Fetching court data...</span>
    </div>
  );
}

function SectionSkeleton() {
  return (
    <div className="ct-loading" style={{ padding: '8px 0' }}>
      {[0.8, 0.6, 0.9].map((w, i) => (
        <div key={i} className="ct-loading-shimmer" style={{ width: `${w * 100}%`, height: '10px' }} />
      ))}
    </div>
  );
}

/* ══════════════════════════════════════════════════
   MAIN PANEL
   ══════════════════════════════════════════════════ */

export function CourtPanel({ data, loading, onRefresh }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [courtFilter, setCourtFilter] = useState('All');

  const scotusCases     = data?.scotusCases     || [];
  const recentRulings   = data?.recentRulings   || [];
  const recentNews      = data?.recentNews      || [];
  const upcomingArgs    = data?.upcomingArguments || [];
  const recentActivity  = data?.recentActivity  || [];
  const termStats       = data?.termStats       || null;
  const courtBreakdown  = data?.courtBreakdown  || null;
  const partial         = data?.partial         || false;
  const hasToken        = data?.hasCourtListenerToken ?? false;

  // All cases: SCOTUS from OYEZ + any SCOTUS from CourtListener rulings
  const allCases = useMemo(() => {
    const combined = [...scotusCases];
    // Add federal rulings as "cases" in the cases tab too
    recentRulings.forEach(r => {
      if (!combined.find(c => c.docket === r.docket && r.docket)) {
        combined.push(r);
      }
    });
    return combined.sort((a, b) => (IMPACT_ORDER[a.impact] ?? 9) - (IMPACT_ORDER[b.impact] ?? 9));
  }, [scotusCases, recentRulings]);

  const filteredCases = courtFilter === 'All'
    ? allCases
    : allCases.filter(c => c.court === courtFilter);

  const counts = {
    overview: '',
    cases:   allCases.length,
    rulings: recentRulings.length,
    news:    recentNews.length,
  };

  const totalCases = termStats?.totalCases || scotusCases.length;
  const activeCases = termStats?.active || 0;
  const decidedCases = termStats?.decided || 0;

  return (
    <div className="ct-panel">
      {/* ── Partial loading progress bar ── */}
      {partial && (
        <div className="ct-progress-bar">
          <div className="ct-progress-bar-fill" />
        </div>
      )}

      {/* ── Status strip ── */}
      <div className="ct-status-strip">
        <span className={`ct-live-badge${partial ? ' ct-live-badge--partial' : ''}`}>
          <span className="ct-live-dot" />
          {partial ? 'SYNC' : 'LIVE'}
        </span>
        <div className="ct-stats-bar">
          <span className="ct-stat-inline"><strong>{totalCases}</strong> cases</span>
          <span className="ct-stat-divider" />
          <span className="ct-stat-inline"><strong style={{ color: '#8bc34a' }}>{decidedCases}</strong> decided</span>
          <span className="ct-stat-divider" />
          <span className="ct-stat-inline"><strong style={{ color: '#5ee0ef' }}>{activeCases}</strong> argued</span>
          <span className="ct-stat-divider" />
          <span className="ct-stat-inline"><strong style={{ color: '#6495ed' }}>{recentRulings.length}</strong> rulings</span>
        </div>
        <span className="ct-updated">
          {data?.lastUpdated ? timeAgoShort(data.lastUpdated) : ''}
        </span>
        <button className="ct-btn-refresh" onClick={onRefresh} disabled={loading} title="Refresh">
          <span className={loading ? 'ct-spin' : ''}>↻</span>
        </button>
      </div>

      {/* ── Impact gauge ── */}
      {allCases.length > 0 && <ImpactGauge cases={allCases} />}

      {/* ── Navigation: tabs + court filters ── */}
      <div className="ct-nav">
        <div className="ct-tabs">
          {TABS.map((tab) => (
            <button key={tab.id}
              className={`ct-tab${activeTab === tab.id ? ' active' : ''}`}
              onClick={() => setActiveTab(tab.id)}>
              {tab.label}
              {counts[tab.id] > 0 && <span className="ct-tab-count">{counts[tab.id]}</span>}
            </button>
          ))}
        </div>
        {activeTab === 'cases' && (
          <div className="ct-court-filters">
            {COURT_FILTERS.map(f => (
              <button key={f}
                className={`ct-court-chip${courtFilter === f ? ' active' : ''}`}
                onClick={() => setCourtFilter(f)}>
                {f}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ── Content ── */}
      <div className="ct-panel-content">
        {loading && !data && <LoadingSkeleton />}

        {/* ── Overview Tab ── */}
        {activeTab === 'overview' && (
          <div className="ct-tab-body ct-overview">
            {!loading && !data && (
              <div className="ct-empty">No court data available</div>
            )}

            <TermStatsBar termStats={termStats} />
            {!termStats && partial && <SectionSkeleton />}

            <UpcomingArguments arguments={upcomingArgs} />

            <CourtBreakdownBar breakdown={courtBreakdown} />

            <ActivityFeed items={recentActivity} />
            {recentActivity.length === 0 && partial && <SectionSkeleton />}

            {!partial && scotusCases.length === 0 && recentRulings.length === 0 && recentNews.length === 0 && !loading && (
              <div className="ct-empty">
                Unable to reach court data sources. Try refreshing.
              </div>
            )}
          </div>
        )}

        {/* ── Cases Tab ── */}
        {activeTab === 'cases' && (
          <div className="ct-tab-body">
            {filteredCases.length === 0 && !loading && !partial && (
              <div className="ct-empty">
                {courtFilter !== 'All' ? `No ${courtFilter} cases available` : 'No cases available — try refreshing'}
              </div>
            )}
            {filteredCases.length === 0 && partial && <LoadingSkeleton />}
            <div className="ct-card-list">
              {filteredCases.map((c) => (
                <CaseCard key={c.id} caseItem={c} />
              ))}
            </div>
          </div>
        )}

        {/* ── Rulings Tab ── */}
        {activeTab === 'rulings' && (
          <div className="ct-tab-body">
            {!hasToken && <CourtListenerCTA />}
            {hasToken && recentRulings.length === 0 && !loading && !partial && (
              <div className="ct-empty">No recent court opinions available</div>
            )}
            {hasToken && partial && recentRulings.length === 0 && (
              <LoadingSkeleton />
            )}
            <div className="ct-card-list">
              {recentRulings.map((r) => <RulingCard key={r.id} ruling={r} />)}
            </div>
            {recentRulings.length > 0 && (
              <div className="ct-attribution">Powered by CourtListener — Free Law Project</div>
            )}
          </div>
        )}

        {/* ── News Tab ── */}
        {activeTab === 'news' && (
          <div className="ct-tab-body">
            {recentNews.length === 0 && !loading && !partial && (
              <div className="ct-empty">No recent legal news</div>
            )}
            {partial && recentNews.length === 0 && <LoadingSkeleton />}
            <div className="ct-news-section">
              {recentNews.slice(0, 15).map((item, i) => (
                <NewsItem key={item.id || i} item={item} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default CourtPanel;
