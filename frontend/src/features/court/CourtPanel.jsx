/**
 * CourtPanel — Comprehensive dynamic legal monitoring dashboard
 *
 * No internal header (PanelWindow provides the titlebar).
 * Data from: OYEZ, CourtListener feeds, SCOTUSblog, US Courts, international news.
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
  SCOTUS:    { short: 'SCOTUS',  bg: 'rgba(100,149,237,0.12)', color: '#6495ed' },
  Federal:   { short: 'FED',     bg: 'rgba(180,180,180,0.12)', color: '#b4b4b4' },
  'DC Cir':  { short: 'DC',      bg: 'rgba(94,224,239,0.12)',  color: '#5ee0ef' },
  '9th Cir': { short: '9th',     bg: 'rgba(255,140,0,0.12)',   color: '#ff8c00' },
  '2nd Cir': { short: '2nd',     bg: 'rgba(139,195,74,0.12)',  color: '#8bc34a' },
  '5th Cir': { short: '5th',     bg: 'rgba(255,215,0,0.12)',   color: '#ffd700' },
  'Fed Cir': { short: 'CAFC',    bg: 'rgba(180,130,255,0.12)', color: '#b482ff' },
  ICC:       { short: 'ICC',     bg: 'rgba(255,100,100,0.12)', color: '#ff6464' },
  ICJ:       { short: 'ICJ',     bg: 'rgba(94,224,239,0.12)',  color: '#5ee0ef' },
  ECHR:      { short: 'ECHR',    bg: 'rgba(139,195,74,0.12)',  color: '#8bc34a' },
  WTO:       { short: 'WTO',     bg: 'rgba(255,215,0,0.12)',   color: '#ffd700' },
};

const TABS = [
  { id: 'overview',      label: 'Overview' },
  { id: 'cases',         label: 'Cases' },
  { id: 'federal',       label: 'Federal' },
  { id: 'international', label: "Int'l" },
  { id: 'news',          label: 'News' },
];

const SCOTUS_FILTERS = ['All', 'Upcoming', 'Active', 'Pending', 'Decided'];
const FEDERAL_FILTERS = ['All', 'SCOTUS', 'DC Cir', '9th Cir', '2nd Cir', '5th Cir', 'Fed Cir'];
const INTL_FILTERS = ['All', 'ICC', 'ICJ', 'ECHR', 'WTO'];

const SENTIMENT_COLORS = { positive: '#8bc34a', negative: '#ff4444', neutral: '#666' };
const SENTIMENT_ICONS = { positive: '▲', negative: '▼', neutral: '●' };

const ACTIVITY_TYPE_META = {
  decision:      { icon: '⚖',  color: '#8bc34a', label: 'Decision' },
  ruling:        { icon: '📋', color: '#6495ed', label: 'Opinion' },
  international: { icon: '🌐', color: '#5ee0ef', label: 'Int\'l' },
  analysis:      { icon: '📊', color: '#b482ff', label: 'Analysis' },
  news:          { icon: '📰', color: '#ff8c00', label: 'News' },
};

/* ── Sub-components ── */

function ImpactBadge({ impact }) {
  return (
    <span className="ct-impact-badge" style={{ background: IMPACT_COLORS[impact] || IMPACT_COLORS.moderate }}>
      {impact}
    </span>
  );
}

function CourtBadge({ court }) {
  const meta = COURT_BADGES[court] || { short: court?.slice(0, 4) || '?', bg: 'rgba(255,255,255,0.08)', color: '#aaa' };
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
            <div key={level} className="ct-impact-gauge-segment"
              style={{ width: `${pct}%`, background: IMPACT_COLORS[level] }}
              title={`${counts[level]} ${level}`} />
          );
        })}
      </div>
    </div>
  );
}

/* ── Overview components ── */

function TermStatsBar({ termStats, federalCount, intlCount }) {
  if (!termStats && !federalCount) return null;
  return (
    <div className="ct-term-stats">
      <div className="ct-term-stats-title">
        {termStats ? `SCOTUS ${termStats.term} Term` : 'Court Monitor'}
      </div>
      <div className="ct-term-stats-grid">
        {termStats && <>
          <div className="ct-term-stat">
            <span className="ct-term-stat-value">{termStats.totalCases}</span>
            <span className="ct-term-stat-label">SCOTUS</span>
          </div>
          <div className="ct-term-stat">
            <span className="ct-term-stat-value" style={{ color: '#8bc34a' }}>{termStats.decided}</span>
            <span className="ct-term-stat-label">Decided</span>
          </div>
          <div className="ct-term-stat">
            <span className="ct-term-stat-value" style={{ color: '#6495ed' }}>{termStats.upcoming}</span>
            <span className="ct-term-stat-label">Upcoming</span>
          </div>
        </>}
        <div className="ct-term-stat">
          <span className="ct-term-stat-value" style={{ color: '#b4b4b4' }}>{federalCount || 0}</span>
          <span className="ct-term-stat-label">Federal</span>
        </div>
        <div className="ct-term-stat">
          <span className="ct-term-stat-value" style={{ color: '#5ee0ef' }}>{intlCount || 0}</span>
          <span className="ct-term-stat-label">Int'l</span>
        </div>
      </div>
    </div>
  );
}

function CourtBreakdownBar({ breakdown }) {
  if (!breakdown) return null;
  const entries = Object.entries(breakdown).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  const total = entries.reduce((sum, [, v]) => sum + v, 0);
  if (total === 0) return null;

  return (
    <div className="ct-breakdown">
      <div className="ct-section-header">Court Coverage</div>
      <div className="ct-breakdown-bar">
        {entries.map(([court, count]) => {
          const meta = COURT_BADGES[court];
          const color = meta?.color || '#888';
          return (
            <div key={court} className="ct-breakdown-segment"
              style={{ width: `${(count / total) * 100}%`, background: color }}
              title={`${court}: ${count}`} />
          );
        })}
      </div>
      <div className="ct-breakdown-legend">
        {entries.slice(0, 6).map(([court, count]) => {
          const meta = COURT_BADGES[court];
          return (
            <span key={court} className="ct-breakdown-legend-item">
              <span className="ct-breakdown-dot" style={{ background: meta?.color || '#888' }} />
              {meta?.short || court} ({count})
            </span>
          );
        })}
      </div>
    </div>
  );
}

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

function ActivityFeed({ items }) {
  if (!items || items.length === 0) return null;
  return (
    <div className="ct-activity">
      <div className="ct-section-header">Recent Activity</div>
      <div className="ct-activity-list">
        {items.slice(0, 12).map(item => {
          const meta = ACTIVITY_TYPE_META[item.type] || ACTIVITY_TYPE_META.news;
          return (
            <a key={item.id} className="ct-activity-item" href={item.link || '#'} target="_blank" rel="noopener noreferrer">
              <span className="ct-activity-icon" style={{ color: meta.color }}>{meta.icon}</span>
              <div className="ct-activity-body">
                <span className="ct-activity-title">{item.title}</span>
                <span className="ct-activity-meta">
                  <span className="ct-activity-type" style={{ color: meta.color }}>{meta.label}</span>
                  {item.court && <CourtBadge court={item.court} />}
                  {item.source && <span>{item.source}</span>}
                  {item.date && <span>{timeAgoShort(item.date)}</span>}
                </span>
              </div>
            </a>
          );
        })}
      </div>
    </div>
  );
}

/* ── Card components ── */

function CaseCard({ caseItem }) {
  const borderColor = IMPACT_COLORS[caseItem.impact] || '#666';
  return (
    <div className={`ct-case${caseItem.status === 'upcoming' ? ' ct-upcoming-glow' : ''}`}
      style={{ borderLeftColor: borderColor }}>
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
      {caseItem.description && <div className="ct-case-desc">{caseItem.description}</div>}
      <div className="ct-case-meta">
        {caseItem.docket && <span>{caseItem.docket}</span>}
        {caseItem.dateDecided && <span>Decided {caseItem.dateDecided}</span>}
        {caseItem.dateArgued && !caseItem.dateDecided && <span>Argued {caseItem.dateArgued}</span>}
        {!caseItem.dateArgued && caseItem.dateFiled && <span>Granted {caseItem.dateFiled}</span>}
        {caseItem.source && <span className="ct-case-source">{caseItem.source}</span>}
        {caseItem.link && (
          <a className="ct-case-link" href={caseItem.link} target="_blank" rel="noopener noreferrer">Source ↗</a>
        )}
      </div>
    </div>
  );
}

function OpinionCard({ opinion }) {
  const courtMeta = COURT_BADGES[opinion.court] || COURT_BADGES.Federal;
  return (
    <a className="ct-ruling" href={opinion.link || '#'} target="_blank" rel="noopener noreferrer"
      style={{ borderLeftColor: courtMeta.color }}>
      <div className="ct-ruling-top">
        <CourtBadge court={opinion.court} />
        <ImpactBadge impact={opinion.impact} />
        {opinion.published === false && <span className="ct-unpublished-badge">Unpublished</span>}
        {opinion.source && <span className="ct-ruling-source">{opinion.source}</span>}
      </div>
      <div className="ct-ruling-title">{opinion.title}</div>
      {opinion.description && <div className="ct-ruling-desc">{opinion.description}</div>}
      <div className="ct-ruling-meta">
        {opinion.docket && <span>{opinion.docket}</span>}
        {opinion.dateDecided && <span>{opinion.dateDecided}</span>}
        <span className="ct-ruling-link-icon">↗</span>
      </div>
    </a>
  );
}

function IntlNewsCard({ item }) {
  return (
    <a className="ct-ruling" href={item.link || '#'} target="_blank" rel="noopener noreferrer"
      style={{ borderLeftColor: COURT_BADGES[item.court]?.color || '#5ee0ef' }}>
      <div className="ct-ruling-top">
        <CourtBadge court={item.court} />
        {item.source && <span className="ct-ruling-source">{item.source}</span>}
      </div>
      <div className="ct-ruling-title">{item.title}</div>
      {item.summary && <div className="ct-ruling-desc">{item.summary}</div>}
      <div className="ct-ruling-meta">
        {item.date && <span>{timeAgoShort(item.date)}</span>}
        <span className="ct-ruling-link-icon">↗</span>
      </div>
    </a>
  );
}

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

/* ── Loading / Empty ── */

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

function FilterBar({ filters, active, onChange }) {
  return (
    <div className="ct-court-filters">
      {filters.map(f => (
        <button key={f} className={`ct-court-chip${active === f ? ' active' : ''}`}
          onClick={() => onChange(f)}>
          {f}
        </button>
      ))}
    </div>
  );
}

/* ══════════════════════════════════════════════════
   MAIN PANEL
   ══════════════════════════════════════════════════ */

export function CourtPanel({ data, loading, onRefresh }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [scotusFilter, setScotusFilter] = useState('All');
  const [federalFilter, setFederalFilter] = useState('All');
  const [intlFilter, setIntlFilter] = useState('All');

  const scotusCases      = data?.scotusCases        || [];
  const federalOpinions  = data?.federalOpinions     || [];
  const intlNews         = data?.internationalNews   || [];
  const recentNews       = data?.recentNews          || [];
  const upcomingArgs     = data?.upcomingArguments   || [];
  const recentActivity   = data?.recentActivity     || [];
  const termStats        = data?.termStats           || null;
  const courtBreakdown   = data?.courtBreakdown      || null;
  const partial          = data?.partial             || false;

  // Filtered SCOTUS cases
  const filteredScotus = useMemo(() => {
    const sorted = [...scotusCases].sort((a, b) => (IMPACT_ORDER[a.impact] ?? 9) - (IMPACT_ORDER[b.impact] ?? 9));
    if (scotusFilter === 'All') return sorted;
    return sorted.filter(c => c.status === scotusFilter.toLowerCase());
  }, [scotusCases, scotusFilter]);

  // Filtered federal opinions
  const filteredFederal = useMemo(() => {
    if (federalFilter === 'All') return federalOpinions;
    return federalOpinions.filter(o => o.court === federalFilter);
  }, [federalOpinions, federalFilter]);

  // Filtered international news
  const filteredIntl = useMemo(() => {
    if (intlFilter === 'All') return intlNews;
    return intlNews.filter(n => n.court === intlFilter);
  }, [intlNews, intlFilter]);

  const counts = {
    overview: '',
    cases: scotusCases.length,
    federal: federalOpinions.length,
    international: intlNews.length,
    news: recentNews.length,
  };

  const totalItems = scotusCases.length + federalOpinions.length + intlNews.length;

  return (
    <div className="ct-panel">
      {partial && (
        <div className="ct-progress-bar"><div className="ct-progress-bar-fill" /></div>
      )}

      {/* ── Status strip ── */}
      <div className="ct-status-strip">
        <span className={`ct-live-badge${partial ? ' ct-live-badge--partial' : ''}`}>
          <span className="ct-live-dot" />
          {partial ? 'SYNC' : 'LIVE'}
        </span>
        <div className="ct-stats-bar">
          <span className="ct-stat-inline"><strong>{scotusCases.length}</strong> SCOTUS</span>
          <span className="ct-stat-divider" />
          <span className="ct-stat-inline"><strong style={{ color: '#b4b4b4' }}>{federalOpinions.length}</strong> federal</span>
          <span className="ct-stat-divider" />
          <span className="ct-stat-inline"><strong style={{ color: '#5ee0ef' }}>{intlNews.length}</strong> int'l</span>
          <span className="ct-stat-divider" />
          <span className="ct-stat-inline"><strong style={{ color: '#ff8c00' }}>{recentNews.length}</strong> news</span>
        </div>
        <span className="ct-updated">{data?.lastUpdated ? timeAgoShort(data.lastUpdated) : ''}</span>
        <button className="ct-btn-refresh" onClick={onRefresh} disabled={loading} title="Refresh">
          <span className={loading ? 'ct-spin' : ''}>↻</span>
        </button>
      </div>

      {totalItems > 0 && <ImpactGauge cases={[...scotusCases, ...federalOpinions]} />}

      {/* ── Tabs ── */}
      <div className="ct-nav">
        <div className="ct-tabs">
          {TABS.map(tab => (
            <button key={tab.id}
              className={`ct-tab${activeTab === tab.id ? ' active' : ''}`}
              onClick={() => setActiveTab(tab.id)}>
              {tab.label}
              {counts[tab.id] > 0 && <span className="ct-tab-count">{counts[tab.id]}</span>}
            </button>
          ))}
        </div>
        {activeTab === 'cases' && <FilterBar filters={SCOTUS_FILTERS} active={scotusFilter} onChange={setScotusFilter} />}
        {activeTab === 'federal' && <FilterBar filters={FEDERAL_FILTERS} active={federalFilter} onChange={setFederalFilter} />}
        {activeTab === 'international' && <FilterBar filters={INTL_FILTERS} active={intlFilter} onChange={setIntlFilter} />}
      </div>

      {/* ── Content ── */}
      <div className="ct-panel-content">
        {loading && !data && <LoadingSkeleton />}

        {/* ── Overview ── */}
        {activeTab === 'overview' && (
          <div className="ct-tab-body ct-overview">
            {!loading && !data && <div className="ct-empty">No court data available</div>}

            <TermStatsBar termStats={termStats} federalCount={federalOpinions.length} intlCount={intlNews.length} />
            {!termStats && partial && <SectionSkeleton />}

            <UpcomingArguments arguments={upcomingArgs} />
            <CourtBreakdownBar breakdown={courtBreakdown} />
            <ActivityFeed items={recentActivity} />
            {recentActivity.length === 0 && partial && <SectionSkeleton />}

            {!partial && totalItems === 0 && recentNews.length === 0 && !loading && (
              <div className="ct-empty">Unable to reach court data sources. Try refreshing.</div>
            )}
          </div>
        )}

        {/* ── SCOTUS Cases ── */}
        {activeTab === 'cases' && (
          <div className="ct-tab-body">
            {filteredScotus.length === 0 && !loading && !partial && (
              <div className="ct-empty">
                {scotusFilter !== 'All' ? `No ${scotusFilter.toLowerCase()} SCOTUS cases` : 'No SCOTUS cases available'}
              </div>
            )}
            {filteredScotus.length === 0 && partial && <LoadingSkeleton />}
            <div className="ct-card-list">
              {filteredScotus.map(c => <CaseCard key={c.id} caseItem={c} />)}
            </div>
          </div>
        )}

        {/* ── Federal Opinions ── */}
        {activeTab === 'federal' && (
          <div className="ct-tab-body">
            {filteredFederal.length === 0 && !loading && !partial && (
              <div className="ct-empty">No federal court opinions available</div>
            )}
            {filteredFederal.length === 0 && partial && <LoadingSkeleton />}
            <div className="ct-card-list">
              {filteredFederal.map(o => <OpinionCard key={o.id} opinion={o} />)}
            </div>
            {federalOpinions.length > 0 && (
              <div className="ct-attribution">Powered by CourtListener — Free Law Project</div>
            )}
          </div>
        )}

        {/* ── International ── */}
        {activeTab === 'international' && (
          <div className="ct-tab-body">
            {filteredIntl.length === 0 && !loading && !partial && (
              <div className="ct-empty">
                {intlFilter !== 'All' ? `No ${intlFilter} news available` : 'No international court news available'}
              </div>
            )}
            {filteredIntl.length === 0 && partial && <LoadingSkeleton />}
            <div className="ct-card-list">
              {filteredIntl.map(item => <IntlNewsCard key={item.id} item={item} />)}
            </div>
          </div>
        )}

        {/* ── News ── */}
        {activeTab === 'news' && (
          <div className="ct-tab-body">
            {recentNews.length === 0 && !loading && !partial && (
              <div className="ct-empty">No recent legal news</div>
            )}
            {partial && recentNews.length === 0 && <LoadingSkeleton />}
            <div className="ct-news-section">
              {recentNews.slice(0, 25).map((item, i) => (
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
