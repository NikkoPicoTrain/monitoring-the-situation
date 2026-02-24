/**
 * WorldElectionPanel Component
 * Displays election data for international elections (2026)
 * Shows candidates/parties, polling, prediction market odds, and news
 */

import { useState, useEffect, useRef } from 'react';
import { getWorldElection, daysUntilElection, formatElectionDate } from './worldElectionData';
import { API_URL } from '../../services/api';
import './elections.css';

/* ─── Helpers ─────────────────────────────────────────────────────── */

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

function PartyBar({ parties, mode }) {
  const items = parties.filter(p => (mode === 'seats' ? p.seats : p.polling));
  if (items.length === 0) return <div className="el-poll-empty">No data available</div>;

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
          return (
            <div key={i} className="el-poll-label">
              <span className="el-poll-dot" style={{ background: p.color }} />
              <span className="el-poll-name">{p.abbr || p.name}</span>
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
              {c.party} {c.ideology ? `\u00b7 ${c.ideology}` : ''}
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
      {parties.map((p, i) => (
        <div key={i} className="wel-party-card">
          <div className="wel-party-color-stripe" style={{ background: p.color }} />
          <div className="wel-party-card-body">
            <div className="wel-party-card-name">{p.name}</div>
            {p.abbr && <span className="wel-party-card-abbr">{p.abbr}</span>}
            <div className="wel-party-card-leader">Leader: {p.leader || 'Various'}</div>
            <div className="wel-party-card-ideology">{p.ideology}</div>
            {p.seats != null && <div className="wel-party-card-seats">Seats: <strong>{p.seats}</strong></div>}
            {p.polling != null && <div className="wel-party-card-polling">Polling: <strong>{p.polling}%</strong></div>}
          </div>
        </div>
      ))}
    </div>
  );
}

function MarketList({ markets }) {
  if (!markets || markets.length === 0) {
    return (
      <div className="wel-no-markets">
        <div className="wel-no-markets-icon">&#x1F4C9;</div>
        <p>No prediction markets found for this election.</p>
        <p className="wel-no-markets-sub">Markets may appear closer to the election date.</p>
      </div>
    );
  }

  return (
    <div className="wel-markets-list">
      {markets.map((m, i) => (
        <div key={i} className="wel-market-card">
          <div className="wel-market-question">{m.question || m.title}</div>
          {m.outcomes && m.outcomes.length > 0 && (
            <div className="wel-market-outcomes">
              {m.outcomes.slice(0, 8).map((o, j) => (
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
              {m.source && <span> \u00b7 {m.source}</span>}
            </div>
          )}
          {m.url && (
            <a href={m.url} target="_blank" rel="noopener noreferrer" className="wel-market-link">
              View on {m.source || 'market'} \u2197
            </a>
          )}
        </div>
      ))}
    </div>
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
    <div className="wel-news-section">
      {tone && (
        <div className="wel-tone-bar">
          <span>Media Tone:</span>
          <span className={`wel-tone-value ${tone.trend === 'improving' ? 'wel-tone-pos' : tone.trend === 'declining' ? 'wel-tone-neg' : 'wel-tone-neutral'}`}>
            {tone.trend || 'neutral'}
          </span>
        </div>
      )}
      {articles.slice(0, 12).map((a, i) => (
        <a key={i} href={a.url} target="_blank" rel="noopener noreferrer" className="el-news-article">
          <div className="el-news-title">{a.title}</div>
          <div className="el-news-meta">
            <span className="el-news-source">{a.source || 'News'}</span>
            {a.date && <span className="el-news-date">{new Date(a.date).toLocaleDateString()}</span>}
          </div>
        </a>
      ))}
    </div>
  );
}

/* ─── Main Panel ──────────────────────────────────────────────────── */

export default function WorldElectionPanel({ countryCode, onClose }) {
  const [activeTab, setActiveTab] = useState('polls');
  const [liveData, setLiveData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const intervalRef = useRef(null);

  const election = getWorldElection(countryCode);
  if (!election) return null;

  const isPresidential = election.electionType.toLowerCase().includes('presidential');
  const isCompleted = election.status === 'completed' || daysUntilElection(election.date) <= 0;

  // Fetch live data (markets + news)
  useEffect(() => {
    let cancelled = false;

    async function fetchLive() {
      try {
        setLoading(true);
        const resp = await fetch(`${API_URL}/api/elections/world/${countryCode}`, {
          signal: AbortSignal.timeout(15000),
        });
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const json = await resp.json();
        if (!cancelled && json.success) {
          setLiveData(json.data);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          console.warn(`[WorldElection] Fetch failed for ${countryCode}:`, err.message);
          setError(err.message);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchLive();

    // Refresh every 2 minutes
    intervalRef.current = setInterval(fetchLive, 120_000);
    return () => {
      cancelled = true;
      clearInterval(intervalRef.current);
    };
  }, [countryCode]);

  const markets = liveData?.markets?.markets || [];
  const articles = liveData?.news?.articles || [];
  const tone = liveData?.news?.tone || null;

  const tabs = [
    { id: 'polls', label: isCompleted ? 'Results' : 'Polls' },
    { id: 'markets', label: 'Markets' },
    { id: 'news', label: 'News' },
    { id: 'info', label: 'Info' },
  ];

  return (
    <div className="el-panel wel-panel">
      {/* ── Header ── */}
      <div className="el-header">
        <div className="el-header-top">
          <span className="wel-flag">{election.flag}</span>
          <div className="el-header-titles">
            <h2 className="el-title">{election.country}</h2>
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
            {t.id === 'markets' && markets.length > 0 && (
              <span className="wel-tab-count">{markets.length}</span>
            )}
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

        {/* POLLS / RESULTS TAB */}
        {activeTab === 'polls' && (
          <div className="wel-polls-tab">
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
              />
            </div>

            {/* Seat context for parliamentary */}
            {election.totalSeats && (
              <div className="wel-seats-context">
                <span>{election.totalSeats} total seats</span>
                {election.majority && <span> \u00b7 <strong>{election.majority}</strong> needed for majority</span>}
              </div>
            )}

            {/* Candidate list for presidential races */}
            {isPresidential && election.candidates && (
              <div className="wel-section">
                <div className="wel-section-title">Candidates</div>
                <CandidateList candidates={election.candidates} />
              </div>
            )}

            {/* Party breakdown for parliamentary */}
            {!isPresidential && (
              <div className="wel-section">
                <div className="wel-section-title">
                  {isCompleted ? 'Seat Breakdown' : 'Polling Breakdown'}
                </div>
                <div className="wel-party-table">
                  {election.parties.map((p, i) => (
                    <div key={i} className="wel-party-row">
                      <span className="el-poll-dot" style={{ background: p.color }} />
                      <span className="wel-party-row-name">{p.abbr || p.name}</span>
                      <span className="wel-party-row-leader">{p.leader}</span>
                      <span className="wel-party-row-value" style={{ color: p.color }}>
                        {p.seats != null ? `${p.seats} seats` : p.polling != null ? `${p.polling}%` : '--'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Runoff info */}
            {election.runoff && (
              <div className="wel-runoff-note">
                Runoff date: <strong>{formatElectionDate(election.runoff)}</strong>
              </div>
            )}
          </div>
        )}

        {/* MARKETS TAB */}
        {activeTab === 'markets' && (
          <div className="wel-markets-tab">
            <MarketList markets={markets} />
            <div className="wel-markets-note">
              Data from Polymarket & Kalshi prediction markets. Prices represent crowd-sourced probabilities.
            </div>
          </div>
        )}

        {/* NEWS TAB */}
        {activeTab === 'news' && (
          <div className="wel-news-tab">
            <NewsList articles={articles} tone={tone} />
          </div>
        )}

        {/* INFO TAB */}
        {activeTab === 'info' && (
          <div className="wel-info-tab">
            <div className="wel-section">
              <div className="wel-section-title">Electoral System</div>
              <div className="wel-info-text">{election.system}</div>
            </div>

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

            <div className="wel-section">
              <div className="wel-section-title">Party Profiles</div>
              <PartyProfiles parties={election.parties} />
            </div>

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
          </div>
        )}
      </div>
    </div>
  );
}
