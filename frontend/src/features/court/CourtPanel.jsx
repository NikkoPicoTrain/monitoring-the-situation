/**
 * CourtPanel — Data-dense legal monitoring dashboard
 *
 * No internal header (PanelWindow provides the titlebar).
 * Compact status strip + inline stats + tabs with integrated filters.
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
  { id: 'cases',   label: 'Cases' },
  { id: 'rulings', label: 'Rulings' },
  { id: 'news',    label: 'News' },
];

const COURT_FILTERS = ['All', 'SCOTUS', 'ICC', 'ICJ', 'Federal', 'ECHR', 'WTO'];

const SENTIMENT_COLORS = { positive: '#8bc34a', negative: '#ff4444', neutral: '#666' };
const SENTIMENT_ICONS = { positive: '▲', negative: '▼', neutral: '●' };

const CATEGORY_COLORS = {
  trade: '#ff8c00', tech: '#6495ed', international: '#5ee0ef',
  domestic: '#b4b4b4', scotus: '#6495ed', federal: '#b4b4b4',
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
  const meta = STATUS_META[status] || STATUS_META.active;
  return (
    <span className="ct-status-badge" style={{ color: meta.color, borderColor: meta.color }}>
      {meta.label}
    </span>
  );
}

function CategoryChip({ category }) {
  const bg = CATEGORY_COLORS[category] || '#888';
  return (
    <span className="ct-category-chip" style={{ borderColor: `${bg}44`, color: bg }}>
      {category}
    </span>
  );
}

/* ── Impact Gauge (thin, no labels — tooltip only) ── */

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

/* ── SVG Vote Split Chart ── */

function VoteChart({ vote }) {
  if (!vote) return null;
  const parts = vote.split('-').map(Number);
  if (parts.length !== 2 || parts.some(isNaN)) return null;
  const [majority, dissent] = parts;
  const total = majority + dissent;

  return (
    <div className="ct-vote-chart" title={`Vote: ${vote}`}>
      <svg width="100%" height="16" viewBox={`0 0 ${total * 18 + (total - 1) * 2} 16`}>
        {Array.from({ length: total }, (_, i) => {
          const isMajority = i < majority;
          return (
            <circle
              key={i}
              cx={i * 20 + 8}
              cy="8"
              r="6"
              fill={isMajority ? '#8bc34a' : '#ff4444'}
              opacity={0.85}
              stroke={isMajority ? '#6d9b2f' : '#cc3333'}
              strokeWidth="1"
            />
          );
        })}
      </svg>
      <span className="ct-vote-label">{majority}-{dissent}</span>
    </div>
  );
}

/* ── Mini Case Timeline ── */

function CaseTimeline({ cases, onHover }) {
  const dated = cases.filter(c => c.dateDecided || c.dateFiled);
  if (dated.length < 2) return null;

  const dates = dated.map(c => new Date(c.dateDecided || c.dateFiled).getTime());
  const minDate = Math.min(...dates);
  const maxDate = Math.max(...dates);
  const range = maxDate - minDate || 1;

  return (
    <div className="ct-timeline">
      <div className="ct-timeline-track">
        {dated.map(c => {
          const t = new Date(c.dateDecided || c.dateFiled).getTime();
          const pct = ((t - minDate) / range) * 88 + 6;
          const color = IMPACT_COLORS[c.impact] || '#888';
          return (
            <div
              key={c.id}
              className={`ct-timeline-dot${c.status === 'active' ? ' ct-timeline-dot--active' : ''}`}
              style={{ left: `${pct}%`, background: color, borderColor: color }}
              title={`${c.title}\n${c.dateDecided || c.dateFiled}`}
              onMouseEnter={() => onHover?.(c.id)}
              onMouseLeave={() => onHover?.(null)}
            />
          );
        })}
      </div>
      <div className="ct-timeline-axis">
        <span>{dated.reduce((e, c) => {
          const d = c.dateDecided || c.dateFiled;
          return !e || d < e ? d : e;
        }, null)?.slice(0, 7)}</span>
        <span>Now</span>
      </div>
    </div>
  );
}

/* ── Opinion Detail ── */

function OpinionSection({ label, color, author, joinedBy, pages, summary }) {
  return (
    <div className="ct-opinion" style={{ borderLeftColor: color }}>
      <div className="ct-opinion-header" style={{ color }}>
        {label}: {author}
        {pages ? <span className="ct-opinion-pages">({pages}p)</span> : null}
      </div>
      {joinedBy?.length > 0 && (
        <div className="ct-opinion-joined">Joined by: {joinedBy.join(', ')}</div>
      )}
      <div className="ct-opinion-summary">{summary}</div>
    </div>
  );
}

function ExpandedCaseDetails({ caseItem }) {
  const { opinions, constitutionalBasis, practicalEffect, financialImpact, docket, dateDecided, vote } = caseItem;
  if (!opinions) return null;

  return (
    <div className="ct-expanded-details">
      <div className="ct-expanded-meta">
        {docket && <span>Docket: {docket}</span>}
        {dateDecided && <span>Decided: {dateDecided}</span>}
      </div>

      {vote && <VoteChart vote={vote} />}

      {opinions.majority && (
        <OpinionSection label="Majority" color="#8bc34a"
          author={opinions.majority.author} joinedBy={opinions.majority.joinedBy}
          summary={opinions.majority.summary} />
      )}
      {opinions.concurrences?.map((c, i) => (
        <OpinionSection key={`conc-${i}`} label="Concurrence" color="#6495ed"
          author={c.author} joinedBy={c.joinedBy} pages={c.pages} summary={c.summary} />
      ))}
      {opinions.dissents?.map((d, i) => (
        <OpinionSection key={`diss-${i}`} label="Dissent" color="#ff4444"
          author={d.author} joinedBy={d.joinedBy} pages={d.pages} summary={d.summary} />
      ))}

      {constitutionalBasis && (
        <div className="ct-opinion" style={{ borderLeftColor: '#ffd700' }}>
          <div className="ct-opinion-header" style={{ color: '#ffd700' }}>Constitutional Basis</div>
          <div className="ct-opinion-summary">{constitutionalBasis}</div>
        </div>
      )}
      {practicalEffect && (
        <div className="ct-opinion" style={{ borderLeftColor: '#5ee0ef' }}>
          <div className="ct-opinion-header" style={{ color: '#5ee0ef' }}>Practical Effect</div>
          <div className="ct-opinion-summary">{practicalEffect}</div>
        </div>
      )}
      {financialImpact && (
        <div className="ct-opinion" style={{ borderLeftColor: '#ff8c00' }}>
          <div className="ct-opinion-header" style={{ color: '#ff8c00' }}>Financial Impact</div>
          <div className="ct-opinion-summary">{financialImpact}</div>
        </div>
      )}
    </div>
  );
}

/* ── Case Card ── */

function CaseCard({ caseItem, highlighted }) {
  const [expanded, setExpanded] = useState(false);
  const hasDetails = !!caseItem.opinions;
  const borderColor = IMPACT_COLORS[caseItem.impact] || '#666';
  const isActive = caseItem.status === 'active';

  return (
    <div
      className={`ct-case${isActive ? ' ct-active-glow' : ''}${highlighted ? ' ct-highlighted' : ''}`}
      style={{ borderLeftColor: borderColor }}
    >
      <div className="ct-case-card-top">
        <CourtBadge court={caseItem.court} />
        <StatusBadge status={caseItem.status} />
        <ImpactBadge impact={caseItem.impact} />
        {caseItem.category && <CategoryChip category={caseItem.category} />}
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

      {caseItem.vote && <VoteChart vote={caseItem.vote} />}

      {hasDetails && (
        <button onClick={() => setExpanded(!expanded)} className="ct-expand-btn">
          {expanded ? '▾ Collapse' : '▸ Full Ruling & Opinions'}
        </button>
      )}

      <div className={`ct-case-expandable${expanded ? ' open' : ''}`}>
        {expanded && <ExpandedCaseDetails caseItem={caseItem} />}
      </div>

      <div className="ct-case-meta">
        {caseItem.dateDecided && <span>{caseItem.dateDecided}</span>}
        {!caseItem.dateDecided && caseItem.dateFiled && <span>Filed {caseItem.dateFiled}</span>}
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
      <span className="ct-loading-label">Loading court data...</span>
    </div>
  );
}

/* ══════════════════════════════════════════════════
   MAIN PANEL
   ══════════════════════════════════════════════════ */

export function CourtPanel({ data, loading, onRefresh }) {
  const [activeTab, setActiveTab] = useState('cases');
  const [courtFilter, setCourtFilter] = useState('All');
  const [hoveredCase, setHoveredCase] = useState(null);

  const trackedCases  = data?.trackedCases  || [];
  const recentRulings = data?.recentRulings || [];
  const recentNews    = data?.recentNews    || [];
  const summary       = data?.summary       || {};
  const partial       = data?.partial       || false;
  const hasToken      = data?.hasCourtListenerToken ?? false;

  const sortedCases = useMemo(() =>
    [...trackedCases].sort((a, b) => (IMPACT_ORDER[a.impact] ?? 9) - (IMPACT_ORDER[b.impact] ?? 9)),
    [trackedCases]
  );

  const filteredCases = courtFilter === 'All'
    ? sortedCases
    : sortedCases.filter(c => c.court === courtFilter);

  const counts = {
    cases:   trackedCases.length,
    rulings: recentRulings.length,
    news:    recentNews.length,
  };

  const tracked  = summary.totalTracked   || trackedCases.length;
  const active   = summary.active         || trackedCases.filter(c => c.status === 'active').length;
  const critical = summary.criticalImpact || trackedCases.filter(c => c.impact === 'critical').length;
  const rulingsN = summary.totalRulings   ?? recentRulings.length;

  return (
    <div className="ct-panel">
      {/* ── Partial loading progress bar ── */}
      {partial && (
        <div className="ct-progress-bar">
          <div className="ct-progress-bar-fill" />
        </div>
      )}

      {/* ── Status strip (replaces header) ── */}
      <div className="ct-status-strip">
        <span className={`ct-live-badge${partial ? ' ct-live-badge--partial' : ''}`}>
          <span className="ct-live-dot" />
          {partial ? 'SYNC' : 'LIVE'}
        </span>
        <div className="ct-stats-bar">
          <span className="ct-stat-inline"><strong>{tracked}</strong> tracked</span>
          <span className="ct-stat-divider" />
          <span className="ct-stat-inline"><strong style={{ color: '#5ee0ef' }}>{active}</strong> active</span>
          <span className="ct-stat-divider" />
          <span className="ct-stat-inline"><strong style={{ color: '#ff4444' }}>{critical}</strong> critical</span>
          <span className="ct-stat-divider" />
          <span className="ct-stat-inline"><strong style={{ color: '#6495ed' }}>{rulingsN}</strong> rulings</span>
        </div>
        <span className="ct-updated">
          {data?.lastUpdated ? timeAgoShort(data.lastUpdated) : ''}
        </span>
        <button className="ct-btn-refresh" onClick={onRefresh} disabled={loading} title="Refresh">
          <span className={loading ? 'ct-spin' : ''}>↻</span>
        </button>
      </div>

      {/* ── Impact gauge ── */}
      {trackedCases.length > 0 && <ImpactGauge cases={trackedCases} />}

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

        {/* ── Cases Tab ── */}
        {activeTab === 'cases' && (
          <div className="ct-tab-body">
            <CaseTimeline cases={sortedCases} onHover={setHoveredCase} />
            {filteredCases.length === 0 && !loading && (
              <div className="ct-empty">
                {courtFilter !== 'All' ? `No ${courtFilter} cases tracked` : 'No tracked cases'}
              </div>
            )}
            <div className="ct-card-list">
              {filteredCases.map((c) => (
                <CaseCard key={c.id} caseItem={c} highlighted={hoveredCase === c.id} />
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
