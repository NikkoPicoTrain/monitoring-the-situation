/**
 * WorldElectionPanel Component
 * Displays election data for international elections (2026)
 * Consolidated view: Overview tab + News tab
 * Features: sparklines, seat projections, country switcher, prev results, responsive fullscreen
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { getWorldElection, daysUntilElection, formatElectionDate, relativeTime, estimateSeats, WORLD_ELECTION_LIST, WORLD_ELECTIONS } from './worldElectionData';
import { API_URL } from '../../services/api';
import './elections.css';

/* ─── Helpers ─────────────────────────────────────────────────────── */

const TREND_ICONS = { up: '\u25B2', down: '\u25BC', stable: '\u2014' };
const TREND_COLORS = { up: '#4ade80', down: '#f87171', stable: '#94a3b8' };

function StatusBadge({ status, date }) {
  const days = daysUntilElection(date);
  const isCompleted = status === 'completed';
  const isPast = days <= 0;
  const label = isCompleted || isPast ? 'Completed' : days <= 30 ? 'Imminent' : 'Upcoming';
  const cls = isCompleted || isPast ? 'wel-status-done' : days <= 30 ? 'wel-status-imminent' : 'wel-status-upcoming';
  return <span className={`wel-status-badge ${cls}`}>{label}</span>;
}

function CountdownBadge({ date, status }) {
  if (status === 'completed') return <span className="wel-countdown-done">Results Final</span>;
  const days = daysUntilElection(date);
  if (days <= 0) return <span className="wel-countdown-done">Election Day</span>;
  return (
    <span className="wel-countdown">
      <strong>{days}</strong> day{days !== 1 ? 's' : ''} until vote
    </span>
  );
}

function TrendArrow({ trend }) {
  if (!trend) return null;
  return (
    <span
      className="wel-trend-arrow"
      style={{ color: TREND_COLORS[trend] || TREND_COLORS.stable }}
      title={trend === 'up' ? 'Trending up' : trend === 'down' ? 'Trending down' : 'Stable'}
    >
      {TREND_ICONS[trend] || TREND_ICONS.stable}
    </span>
  );
}

/* ─── Sparkline ─────────────────────────────────────────────────── */

function Sparkline({ data, color, width = 48, height = 16 }) {
  if (!data || data.length < 2) return null;
  const min = Math.min(...data) * 0.9;
  const max = Math.max(...data) * 1.1;
  const range = max - min || 1;
  const step = width / (data.length - 1);

  const points = data.map((v, i) => {
    const x = i * step;
    const y = height - ((v - min) / range) * height;
    return `${x},${y}`;
  }).join(' ');

  return (
    <svg width={width} height={height} className="wel-sparkline" viewBox={`0 0 ${width} ${height}`}>
      <polyline
        points={points}
        fill="none"
        stroke={color || '#4ade80'}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* End dot */}
      {data.length > 0 && (() => {
        const lastX = (data.length - 1) * step;
        const lastY = height - ((data[data.length - 1] - min) / range) * height;
        return <circle cx={lastX} cy={lastY} r="2" fill={color || '#4ade80'} />;
      })()}
    </svg>
  );
}

/* ─── Seat Projection ─────────────────────────────────────────── */

function SeatProjection({ election }) {
  if (!election.totalSeats || election.status === 'completed') return null;
  const hasPolling = election.parties.some(p => p.polling > 0);
  if (!hasPolling) return null;

  const projected = estimateSeats(election.parties, election.totalSeats);
  if (projected.length === 0) return null;

  const total = projected.reduce((s, p) => s + p.seats, 0);

  return (
    <div className="wel-seat-projection">
      <div className="wel-section-title">
        Projected Seats
        <span className="wel-projection-note">(based on current polling)</span>
      </div>
      <div className="wel-projection-bar">
        {projected.filter(p => p.seats > 0).map((p, i) => {
          const pct = (p.seats / total) * 100;
          return (
            <div
              key={i}
              className="wel-projection-segment"
              style={{ width: `${Math.max(pct, 2)}%`, background: p.color }}
              title={`${p.abbr}: ${p.seats} seats`}
            />
          );
        })}
      </div>
      {election.majority && (
        <div className="wel-projection-majority-marker" style={{ left: `${(election.majority / total) * 100}%` }}>
          <div className="wel-projection-majority-line" />
          <span className="wel-projection-majority-label">{election.majority}</span>
        </div>
      )}
      <div className="wel-projection-labels">
        {projected.filter(p => p.seats > 0).map((p, i) => (
          <div key={i} className="wel-projection-label">
            <span className="el-poll-dot" style={{ background: p.color }} />
            <span className="wel-projection-name">{p.abbr}</span>
            <span className="wel-projection-seats" style={{ color: p.color }}>{p.seats}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Previous Results ─────────────────────────────────────────── */

function PreviousResults({ election }) {
  const prev = election.previousResults;
  if (!prev) return null;

  return (
    <div className="wel-prev-results">
      <div className="wel-section-title">Previous Election ({prev.year})</div>
      {prev.note && <div className="wel-prev-note">{prev.note}</div>}
      {prev.parties && prev.parties.length > 0 && (
        <div className="wel-prev-table">
          {prev.parties.map((p, i) => {
            // Find matching current party for color
            const current = election.parties.find(cp => cp.abbr === p.abbr);
            return (
              <div key={i} className="wel-prev-row">
                <span className="el-poll-dot" style={{ background: current?.color || '#666' }} />
                <span className="wel-prev-name">{p.abbr}</span>
                {p.seats != null && <span className="wel-prev-val">{p.seats} seats</span>}
                {p.pct != null && <span className="wel-prev-pct">{p.pct}%</span>}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ─── Country Switcher ────────────────────────────────────────── */

function CountrySwitcher({ currentCode, onSwitch }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const elections = WORLD_ELECTION_LIST.map(code => WORLD_ELECTIONS[code]).sort((a, b) =>
    new Date(a.date) - new Date(b.date)
  );

  return (
    <div className="wel-switcher" ref={ref}>
      <button className="wel-switcher-btn" onClick={() => setOpen(!open)} title="Switch election">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      {open && (
        <div className="wel-switcher-dropdown">
          {elections.map(el => (
            <button
              key={el.code}
              className={`wel-switcher-option ${el.code === currentCode ? 'wel-switcher-active' : ''}`}
              onClick={() => { onSwitch(el.code); setOpen(false); }}
            >
              <span className="wel-switcher-flag">{el.flag}</span>
              <span className="wel-switcher-country">{el.country}</span>
              <span className="wel-switcher-date">{formatElectionDate(el.date)}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── Existing Components ──────────────────────────────────────── */

function PartyBar({ parties, mode, pollingHistory }) {
  const items = parties.filter(p => (mode === 'seats' ? p.seats : p.polling));
  if (items.length === 0) return <div className="el-poll-empty">No polling data available</div>;

  const total = mode === 'seats'
    ? items.reduce((s, p) => s + (p.seats || 0), 0)
    : items.reduce((s, p) => s + (p.polling || 0), 0);

  return (
    <div className="el-poll-bar-wrap">
      <div className="el-poll-bar" style={{ borderRadius: '6px', overflow: 'hidden' }}>
        {items.map((p, i) => {
          const val = mode === 'seats' ? p.seats : p.polling;
          const pct = total > 0 ? (val / total) * 100 : 0;
          return (
            <div
              key={i}
              className="el-poll-bar-segment"
              style={{ width: `${Math.max(pct, 2)}%`, background: p.color }}
              title={`${p.abbr || p.name}: ${val}${mode === 'seats' ? ' seats' : '%'}`}
            />
          );
        })}
      </div>
      <div className="el-poll-labels" style={{ flexWrap: 'wrap' }}>
        {items.map((p, i) => {
          const val = mode === 'seats' ? p.seats : p.polling;
          const key = p.abbr || p.name;
          const history = pollingHistory && pollingHistory[key];
          return (
            <div key={i} className="el-poll-label">
              <span className="el-poll-dot" style={{ background: p.color }} />
              <span className="el-poll-name">{key}</span>
              {history && <Sparkline data={history} color={p.color} />}
              <TrendArrow trend={p.trend} />
              <span className="el-poll-pct" style={{ color: p.color }}>
                {val != null ? (mode === 'seats' ? `${val}` : `${val}%`) : '--'}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CoalitionBlocBar({ election }) {
  const { coalitions, parties } = election;
  if (!coalitions || coalitions.length === 0) return null;

  const mode = election.status === 'completed' && parties.some(p => p.seats) ? 'seats' : 'polling';

  const blocs = coalitions.map(c => {
    const blocParties = parties.filter(p => c.parties.includes(p.abbr));
    const total = mode === 'seats'
      ? blocParties.reduce((s, p) => s + (p.seats || 0), 0)
      : blocParties.reduce((s, p) => s + (p.polling || 0), 0);
    return { ...c, total, partyCount: blocParties.length };
  });

  const grandTotal = blocs.reduce((s, b) => s + b.total, 0);
  if (grandTotal === 0) return null;

  return (
    <div className="wel-coalition-section">
      <div className="wel-section-title">Coalition Blocs</div>
      <div className="wel-coalition-bar">
        {blocs.map((b, i) => {
          const pct = (b.total / grandTotal) * 100;
          return (
            <div
              key={i}
              className="wel-coalition-segment"
              style={{ width: `${Math.max(pct, 3)}%`, background: b.color }}
              title={`${b.name}: ${mode === 'seats' ? `${b.total} seats` : `${Math.round(b.total * 10) / 10}%`}`}
            />
          );
        })}
      </div>
      <div className="wel-coalition-labels">
        {blocs.map((b, i) => (
          <div key={i} className="wel-coalition-label">
            <span className="el-poll-dot" style={{ background: b.color }} />
            <span className="wel-coalition-name">{b.name}</span>
            <span className="wel-coalition-total" style={{ color: b.color }}>
              {mode === 'seats' ? b.total : `${Math.round(b.total * 10) / 10}%`}
            </span>
          </div>
        ))}
      </div>
      {election.majority && (
        <div className="wel-coalition-majority-line">
          Majority: {election.majority} {mode === 'seats' ? 'seats' : '%'}
        </div>
      )}
    </div>
  );
}

function CandidateList({ candidates }) {
  if (!candidates || candidates.length === 0) return null;
  return (
    <div className="wel-candidate-list">
      {candidates.map((c, i) => (
        <div key={i} className="wel-candidate-row">
          <div className="wel-candidate-rank">{i + 1}</div>
          <div className="wel-candidate-info">
            <div className="wel-candidate-name">{c.name}</div>
            <div className="wel-candidate-party" style={{ color: c.color || '#999' }}>
              {c.party} {c.ideology ? `\u2022 ${c.ideology}` : ''}
            </div>
            {c.role && <div className="wel-candidate-role">{c.role}</div>}
          </div>
          <div className="wel-candidate-pct">
            {c.polling != null ? (
              <>
                <div className="wel-candidate-bar-bg">
                  <div
                    className="wel-candidate-bar-fill"
                    style={{ width: `${Math.min(c.polling, 100)}%`, background: c.color || '#888' }}
                  />
                </div>
                <span style={{ color: c.color || '#fff' }}>{c.polling}%</span>
              </>
            ) : (
              <span className="wel-no-data">--</span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

function PartyProfiles({ parties }) {
  if (!parties || parties.length === 0) return null;
  return (
    <div className="wel-party-profiles">
      {parties.map((p, i) => {
        const card = (
          <div className={`wel-party-card ${p.wiki ? 'wel-party-card-link' : ''}`}>
            <div className="wel-party-color-stripe" style={{ background: p.color }} />
            <div className="wel-party-card-body">
              <div className="wel-party-card-name">
                {p.name}
                {p.wiki && <span className="wel-party-card-ext">{'\u2197'}</span>}
              </div>
              {p.abbr && <span className="wel-party-card-abbr">{p.abbr}</span>}
              <div className="wel-party-card-leader">Leader: {p.leader || 'Various'}</div>
              <div className="wel-party-card-ideology">{p.ideology}</div>
              {p.seats != null && <div className="wel-party-card-seats">Seats: <strong>{p.seats}</strong></div>}
              {p.polling != null && (
                <div className="wel-party-card-polling">
                  Polling: <strong>{p.polling}%</strong>
                  <TrendArrow trend={p.trend} />
                </div>
              )}
            </div>
          </div>
        );

        if (p.wiki) {
          return (
            <a key={i} href={p.wiki} target="_blank" rel="noopener noreferrer" className="wel-party-card-anchor">
              {card}
            </a>
          );
        }
        return <div key={i}>{card}</div>;
      })}
    </div>
  );
}

function filterRelevantMarkets(markets, election) {
  if (!markets || markets.length === 0) return [];
  const countryName = election.country.toLowerCase();
  const electionKeywords = [
    countryName,
    ...(election.marketQueries || []).map(q => q.toLowerCase()),
  ];

  return markets.filter(m => {
    const text = ((m.question || m.title || '') + ' ' + (m.description || '')).toLowerCase();
    const matchesElection = electionKeywords.some(kw => text.includes(kw));
    if (!matchesElection) return false;
    const irrelevant = ['state of the union', 'super bowl', 'oscar', 'grammy', 'nfl', 'nba', 'world cup'];
    if (irrelevant.some(term => text.includes(term))) return false;
    return true;
  });
}

function MarketList({ markets, election }) {
  const filtered = filterRelevantMarkets(markets, election);

  if (!filtered || filtered.length === 0) {
    return (
      <div className="wel-no-markets">
        <div className="wel-no-markets-icon">&#x1F4C9;</div>
        <p>No prediction markets found for this election.</p>
        <p className="wel-no-markets-sub">Markets may appear closer to the election date.</p>
      </div>
    );
  }

  return (
    <div className="wel-markets-list-inline">
      {filtered.slice(0, 5).map((m, i) => (
        <div key={i} className="wel-market-card">
          <div className="wel-market-question">{m.question || m.title}</div>
          {m.outcomes && m.outcomes.length > 0 && (
            <div className="wel-market-outcomes">
              {m.outcomes.slice(0, 6).map((o, j) => (
                <div key={j} className="wel-market-outcome">
                  <span className="wel-market-outcome-name">{o.name || o.title}</span>
                  <span className="wel-market-outcome-price">
                    {(o.price * 100).toFixed(0)}%
                  </span>
                  <div className="wel-market-outcome-bar">
                    <div
                      className="wel-market-outcome-fill"
                      style={{ width: `${Math.min(o.price * 100, 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
          {m.volume && (
            <div className="wel-market-meta">
              Vol: ${(m.volume / 1000).toFixed(0)}k
              {m.source && <span> &middot; {m.source}</span>}
            </div>
          )}
          {m.url && (
            <a href={m.url} target="_blank" rel="noopener noreferrer" className="wel-market-link">
              View on {m.source || 'market'} {'\u2197'}
            </a>
          )}
        </div>
      ))}
      <div className="wel-markets-note">
        Data from Polymarket & Kalshi prediction markets. Prices represent crowd-sourced probabilities.
      </div>
    </div>
  );
}

function NewsArticle({ article }) {
  const hasImage = article.image && !article.image.includes('undefined');

  return (
    <a href={article.url} target="_blank" rel="noopener noreferrer" className="wel-news-card">
      {hasImage && (
        <div className="wel-news-thumb">
          <img
            src={article.image}
            alt=""
            loading="lazy"
            onError={(e) => { e.target.style.display = 'none'; }}
          />
        </div>
      )}
      <div className="wel-news-card-body">
        <div className="wel-news-card-title">{article.title}</div>
        <div className="wel-news-card-meta">
          <span className="wel-news-card-source">{article.source || 'News'}</span>
          {article.date && (
            <span className="wel-news-card-date">{relativeTime(article.date)}</span>
          )}
        </div>
      </div>
    </a>
  );
}

function NewsList({ articles, tone }) {
  if (!articles || articles.length === 0) {
    return (
      <div className="wel-no-markets">
        <div className="wel-no-markets-icon">&#x1F4F0;</div>
        <p>No election news found.</p>
        <p className="wel-no-markets-sub">News will appear closer to the election.</p>
      </div>
    );
  }

  return (
    <div className="wel-news-redesigned">
      {tone && (
        <div className="wel-tone-bar">
          <span>Media Tone:</span>
          <span className={`wel-tone-value ${tone.trend === 'improving' ? 'wel-tone-pos' : tone.trend === 'declining' ? 'wel-tone-neg' : 'wel-tone-neutral'}`}>
            {tone.trend || 'neutral'}
          </span>
        </div>
      )}
      <div className="wel-news-grid">
        {articles.slice(0, 12).map((a, i) => (
          <NewsArticle key={i} article={a} />
        ))}
      </div>
    </div>
  );
}

function LastUpdatedFooter({ lastFetchTime, onRefresh, loading }) {
  return (
    <div className="wel-footer">
      <span className="wel-footer-time">
        {lastFetchTime ? `Updated ${relativeTime(lastFetchTime)}` : 'Loading...'}
      </span>
      <button
        className="wel-footer-refresh"
        onClick={onRefresh}
        disabled={loading}
        title="Refresh data"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          className={loading ? 'wel-spin' : ''}>
          <path d="M21 2v6h-6" />
          <path d="M3 12a9 9 0 0 1 15-6.7L21 8" />
          <path d="M3 22v-6h6" />
          <path d="M21 12a9 9 0 0 1-15 6.7L3 16" />
        </svg>
      </button>
    </div>
  );
}

/* ─── Main Panel ──────────────────────────────────────────────────── */

export default function WorldElectionPanel({ countryCode: initialCode, onClose, onCountryChange }) {
  const [currentCode, setCurrentCode] = useState(initialCode);
  const [activeTab, setActiveTab] = useState('overview');
  const [liveData, setLiveData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastFetchTime, setLastFetchTime] = useState(null);
  const intervalRef = useRef(null);

  const election = getWorldElection(currentCode);
  if (!election) return null;

  const isPresidential = election.electionType.toLowerCase().includes('presidential');
  const isCompleted = election.status === 'completed' || daysUntilElection(election.date) <= 0;

  // Fetch live data (markets + news)
  const fetchLive = useCallback(async () => {
    try {
      setLoading(true);
      const resp = await fetch(`${API_URL}/api/elections/world/${currentCode}`, {
        signal: AbortSignal.timeout(15000),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const json = await resp.json();
      if (json.success) {
        setLiveData(json.data);
        setLastFetchTime(new Date().toISOString());
        setError(null);
      }
    } catch (err) {
      console.warn(`[WorldElection] Fetch failed for ${currentCode}:`, err.message);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [currentCode]);

  useEffect(() => {
    setLiveData(null);
    setLastFetchTime(null);
    fetchLive();
    intervalRef.current = setInterval(fetchLive, 120_000);
    return () => clearInterval(intervalRef.current);
  }, [fetchLive]);

  const markets = liveData?.markets?.markets || [];
  const articles = liveData?.news?.articles || [];
  const tone = liveData?.news?.tone || null;

  const tabs = [
    { id: 'overview', label: isCompleted ? 'Results' : 'Overview' },
    { id: 'news', label: 'News' },
  ];

  const handleCountrySwitch = (code) => {
    setCurrentCode(code);
    setActiveTab('overview');
    if (onCountryChange) onCountryChange(code);
  };

  /* ── Overview content (shared between normal and fullscreen layouts) ── */
  const renderOverviewLeft = () => (
    <>
      {/* Summary */}
      <div className="wel-summary">{election.summary}</div>

      {/* Main visualization */}
      <div className="wel-section">
        <div className="wel-section-title">
          {isCompleted ? 'Final Results' : isPresidential ? 'Candidate Standings' : 'Party Standings'}
        </div>
        <PartyBar
          parties={isPresidential && election.candidates ? election.candidates : election.parties}
          mode={isCompleted && election.parties.some(p => p.seats) ? 'seats' : 'polling'}
          pollingHistory={election.pollingHistory}
        />
      </div>

      {/* Seat context */}
      {election.totalSeats && (
        <div className="wel-seats-context">
          <span className="wel-seats-badge">{election.totalSeats} total seats</span>
          {election.majority && (
            <span className="wel-seats-badge wel-seats-majority">
              {election.majority} needed for majority
            </span>
          )}
        </div>
      )}

      {/* Seat Projection */}
      <SeatProjection election={election} />

      {/* Coalition Bloc Bars */}
      <CoalitionBlocBar election={election} />

      {/* Candidates (presidential) */}
      {isPresidential && election.candidates && (
        <div className="wel-section">
          <div className="wel-section-title">Candidates</div>
          <CandidateList candidates={election.candidates} />
        </div>
      )}

      {/* Runoff */}
      {election.runoff && (
        <div className="wel-runoff-note">
          Runoff date: <strong>{formatElectionDate(election.runoff)}</strong>
        </div>
      )}

      {/* Previous Results */}
      <PreviousResults election={election} />

      {/* Key Issues */}
      {election.keyIssues && (
        <div className="wel-section">
          <div className="wel-section-title">Key Issues</div>
          <div className="wel-issues-list">
            {election.keyIssues.map((issue, i) => (
              <span key={i} className="wel-issue-tag">{issue}</span>
            ))}
          </div>
        </div>
      )}

      {/* Electoral System */}
      <div className="wel-section">
        <div className="wel-section-title">Electoral System</div>
        <div className="wel-info-text">{election.system}</div>
      </div>

      {/* Key Dates */}
      <div className="wel-section">
        <div className="wel-section-title">Key Dates</div>
        <div className="wel-dates-list">
          {election.primaryDate && (
            <div className="wel-date-row">
              <span className="wel-date-label">Primary</span>
              <span className="wel-date-value">{formatElectionDate(election.primaryDate)}</span>
            </div>
          )}
          <div className="wel-date-row">
            <span className="wel-date-label">Election Day</span>
            <span className="wel-date-value">{formatElectionDate(election.date)}</span>
          </div>
          {election.runoff && (
            <div className="wel-date-row">
              <span className="wel-date-label">Runoff</span>
              <span className="wel-date-value">{formatElectionDate(election.runoff)}</span>
            </div>
          )}
        </div>
      </div>
    </>
  );

  const renderOverviewRight = () => (
    <>
      {/* Markets */}
      <div className="wel-section">
        <div className="wel-section-title">
          Prediction Markets
          {markets.length > 0 && (
            <span className="wel-section-count">{filterRelevantMarkets(markets, election).length}</span>
          )}
        </div>
        <MarketList markets={markets} election={election} />
      </div>

      {/* Party Profiles */}
      <div className="wel-section">
        <div className="wel-section-title">Party Profiles</div>
        <PartyProfiles parties={election.parties} />
      </div>

      {/* Data Sources */}
      <div className="wel-section">
        <div className="wel-section-title">Data Sources</div>
        <div className="wel-sources">
          <span className="wel-source-tag">Polymarket</span>
          <span className="wel-source-tag">Kalshi</span>
          <span className="wel-source-tag">Google News</span>
          <span className="wel-source-tag">GDELT</span>
          <span className="wel-source-tag">Wikipedia</span>
          <span className="wel-source-tag">IFES Election Guide</span>
        </div>
      </div>
    </>
  );

  return (
    <div className="el-panel wel-panel">
      {/* ── Header ── */}
      <div className="el-header">
        <div className="el-header-top">
          <span className="wel-flag">{election.flag}</span>
          <div className="el-header-titles">
            <h2 className="el-title">
              {election.country}
              <CountrySwitcher currentCode={currentCode} onSwitch={handleCountrySwitch} />
            </h2>
            <div className="el-subtitle">{election.electionType}</div>
          </div>
          <div className="wel-header-right">
            <StatusBadge status={election.status} date={election.date} />
          </div>
        </div>
        <div className="wel-header-meta">
          <span className="wel-date">{formatElectionDate(election.date)}</span>
          {election.dateNote && <span className="wel-date-note">{election.dateNote}</span>}
          <CountdownBadge date={election.date} status={election.status} />
          {liveData && !error && (
            <span className="el-live-dot" title="Live market data connected">
              <span className="el-live-pulse" /> Live
            </span>
          )}
        </div>
      </div>

      {/* ── Tabs ── */}
      <div className="el-tabs">
        {tabs.map(t => (
          <button
            key={t.id}
            className={`el-tab ${activeTab === t.id ? 'el-tab-active' : ''}`}
            onClick={() => setActiveTab(t.id)}
          >
            {t.label}
            {t.id === 'news' && articles.length > 0 && (
              <span className="wel-tab-count">{articles.length}</span>
            )}
          </button>
        ))}
      </div>

      {/* ── Content ── */}
      <div className="el-content">
        {loading && !liveData && (
          <div className="wel-loading">Loading election data...</div>
        )}

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="wel-overview-tab">
            {/* Fullscreen: 2-column layout via CSS grid */}
            <div className="wel-overview-grid">
              <div className="wel-overview-left">
                {renderOverviewLeft()}
              </div>
              <div className="wel-overview-right">
                {renderOverviewRight()}
              </div>
            </div>
          </div>
        )}

        {/* NEWS TAB */}
        {activeTab === 'news' && (
          <div className="wel-news-tab">
            <NewsList articles={articles} tone={tone} />
          </div>
        )}
      </div>

      {/* ── Last Updated Footer ── */}
      <LastUpdatedFooter
        lastFetchTime={lastFetchTime}
        onRefresh={fetchLive}
        loading={loading}
      />
    </div>
  );
}
