/**
 * GenericConflictPanel — Reusable conflict statistics side panel
 * Renders overview, casualties, equipment, command, timeline, humanitarian data
 * for any conflict using a standardized data shape.
 */
import { useState } from 'react';
import InlineMarkets from '../../components/InlineMarkets';
import useConflictNews from '../../hooks/useConflictNews';
import { timeAgo } from '../../utils/time';
import ConflictFlag from './ConflictFlag';
import './conflicts.css';

export default function GenericConflictPanel({ open, onClose, conflictData, liveStatus = null, liveNews: liveNewsProp = null, liveEmerging = null, liveShipping = null, liveSanctions = null, liveOilPrices = null }) {
  const [tab, setTab] = useState('overview');

  const {
    CONFLICT_SUMMARY: summary,
    CASUALTIES: casualties,
    EQUIPMENT: equipment,
    COMMAND: command,
    WAR_TIMELINE: staticTimeline = [],
    HUMANITARIAN: humanitarian,
    TERRITORIAL_CONTROL: territorial,
    BATTLE_SITES: battles = [],
    INTERNATIONAL_RESPONSE: intlResponse,
    DONATE_CHARITIES: donateCharities,
  } = conflictData;

  // Merge static timeline with dynamic timeline updates from live news
  const timeline = (() => {
    const dynamicEvents = liveStatus?.timelineUpdates || [];
    if (!dynamicEvents.length) return staticTimeline;
    // Combine: static events first, then dynamic events (most recent news)
    return [...staticTimeline, ...dynamicEvents];
  })();

  const days = summary.daysSince();
  const sideAColor = summary.sideA.color;
  const sideBColor = summary.sideB.color;

  // Live news feed for this conflict
  const { news: liveNews, loading: newsLoading, lastUpdated: newsUpdated } = useConflictNews(summary.id, open);

  const TABS = [
    { id: 'overview', label: 'Overview' },
    { id: 'news', label: `News${liveNews.length ? ` (${liveNews.length})` : ''}` },
    { id: 'equipment', label: 'Equipment' },
    { id: 'command', label: 'Command' },
    { id: 'timeline', label: 'Timeline' },
    { id: 'humanitarian', label: 'Humanitarian' },
    { id: 'battles', label: 'Battles' },
    { id: 'markets', label: 'Markets' },
    ...(donateCharities?.length ? [{ id: 'donate', label: 'Donate' }] : []),
  ];

  // Build market keywords from conflict data
  const marketKeywords = summary.id === 'israel-gaza'
    ? { require: ['israel', 'gaza', 'hamas', 'palestinian'], boost: ['ceasefire', 'hostage', 'netanyahu'] }
    : summary.id === 'sudan'
    ? { require: ['sudan'], boost: ['darfur', 'khartoum', 'ceasefire'] }
    : summary.id === 'myanmar'
    ? { require: ['myanmar', 'burma'], boost: ['junta', 'resistance', 'coup'] }
    : summary.id === 'yemen'
    ? { require: ['yemen', 'houthi'], boost: ['red sea', 'shipping', 'ceasefire'] }
    : summary.id === 'ethiopia'
    ? { require: ['ethiopia'], boost: ['tigray', 'amhara', 'abiy'] }
    : summary.id === 'drc'
    ? { require: ['congo', 'drc'], boost: ['m23', 'rwanda', 'goma'] }
    : summary.id === 'iran-israel'
    ? { require: ['iran', 'israel'], boost: ['nuclear', 'strikes', 'ceasefire', 'protests', 'IRGC'] }
    : summary.id === 'india-pakistan'
    ? { require: ['india', 'pakistan'], boost: ['kashmir', 'sindoor', 'nuclear', 'modi'] }
    : summary.id === 'sahel'
    ? { require: ['sahel'], boost: ['mali', 'burkina', 'niger', 'JNIM', 'terrorism', 'wagner'] }
    : { require: [summary.name.toLowerCase()], boost: ['conflict', 'war'] };

  return (
    <div className={`conflict-panel ${open ? 'conflict-panel--open' : ''}`}>
      <div className="conflict-panel-header">
        <div className="conflict-panel-header-left">
          <div className="conflict-panel-flags">
            <span className="conflict-panel-flag" title={summary.sideA.name}><ConflictFlag flag={summary.sideA.flag} color={summary.sideA.color} size={22} /></span>
            <span className="conflict-panel-vs">vs</span>
            <span className="conflict-panel-flag" title={summary.sideB.name}><ConflictFlag flag={summary.sideB.flag} color={summary.sideB.color} size={22} /></span>
          </div>
          <div>
            <h3 className="conflict-panel-title">{summary.name}</h3>
            <div className="conflict-panel-subtitle">
              Day {days} — Since {summary.started}
            </div>
          </div>
        </div>
      </div>

      <div className="conflict-panel-tabs">
        {TABS.map((t) => (
          <button key={t.id} className={`conflict-panel-tab ${tab === t.id ? 'active' : ''}`}
            onClick={() => setTab(t.id)}>{t.label}</button>
        ))}
      </div>

      <div className="conflict-panel-content">
        {tab === 'overview' && (
          <OverviewTab
            summary={summary}
            casualties={casualties}
            territorial={territorial}
            sideAColor={sideAColor}
            sideBColor={sideBColor}
            marketKeywords={marketKeywords}
            intlResponse={intlResponse}
            liveEmerging={liveEmerging}
            liveShipping={liveShipping}
            liveSanctions={liveSanctions}
            liveOilPrices={liveOilPrices}
          />
        )}
        {tab === 'news' && (
          <NewsTab news={liveNews} loading={newsLoading} lastUpdated={newsUpdated} conflictLabel={summary.name} />
        )}
        {tab === 'equipment' && (
          <EquipmentTab equipment={equipment} summary={summary} sideAColor={sideAColor} sideBColor={sideBColor} liveStatus={liveStatus} />
        )}
        {tab === 'command' && (
          <CommandTab command={command} summary={summary} liveStatus={liveStatus} />
        )}
        {tab === 'timeline' && (
          <TimelineTab timeline={timeline} />
        )}
        {tab === 'humanitarian' && (
          <HumanitarianTab humanitarian={humanitarian} liveEmerging={liveEmerging} />
        )}
        {tab === 'battles' && (
          <BattlesTab battles={battles} summary={summary} sideAColor={sideAColor} sideBColor={sideBColor} />
        )}
        {tab === 'markets' && (
          <div className="conflict-panel-markets-tab">
            <InlineMarkets
              require={marketKeywords.require}
              boost={marketKeywords.boost}
              title={`${summary.name} Markets`}
              enabled={open}
              maxItems={12}
            />
          </div>
        )}
        {tab === 'donate' && donateCharities?.length > 0 && (
          <DonateTab charities={donateCharities} conflictName={summary.name} />
        )}
      </div>
    </div>
  );
}

/* ─── Overview Tab ─── */
function OverviewTab({ summary, casualties, territorial, sideAColor, sideBColor, marketKeywords, intlResponse, liveEmerging, liveShipping, liveSanctions, liveOilPrices }) {
  const emergingWatches = liveEmerging?.watches || [];
  return (
    <div className="conflict-tab-body">
      <div className="conflict-section-note" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span>{summary.phase}. {casualties?.asOf || 'Recent estimates'}.</span>
        {casualties?.asOf?.includes('Ongoing') && <span className="conflict-live-badge">LIVE</span>}
      </div>

      {/* Emerging Intel Banner */}
      {emergingWatches.length > 0 && (
        <div className="conflict-emerging-section">
          <div className="conflict-emerging-header">
            <div className="conflict-emerging-dot" />
            EMERGING INTEL
          </div>
          {emergingWatches.filter(w => w.articles?.length > 0).slice(0, 3).map(watch => (
            <div key={watch.id} className="conflict-emerging-watch">
              <div className="conflict-emerging-watch-label">{watch.label}</div>
              {(watch.articles || []).slice(0, 2).map((article, i) => (
                <a key={i} className="conflict-emerging-article" href={article.url || article.link} target="_blank" rel="noopener noreferrer">
                  {article.title}
                </a>
              ))}
            </div>
          ))}
        </div>
      )}

      {/* Oil Prices & Strategic Shipping */}
      {(liveOilPrices?.brent || liveShipping) && (
        <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
          {liveOilPrices?.brent && (
            <div className="conflict-live-card" style={{ flex: 1 }}>
              <div className="conflict-live-card-header">BRENT CRUDE</div>
              <div>
                <span className="conflict-live-card-value">${liveOilPrices.brent.price?.toFixed(2)}</span>
                {liveOilPrices.brent.change != null && (
                  <span className={`conflict-live-card-change ${liveOilPrices.brent.change > 0 ? 'conflict-live-card-change--up' : 'conflict-live-card-change--down'}`}>
                    {liveOilPrices.brent.change > 0 ? '+' : ''}{liveOilPrices.brent.change}%
                  </span>
                )}
              </div>
            </div>
          )}
          {liveOilPrices?.wti && (
            <div className="conflict-live-card" style={{ flex: 1 }}>
              <div className="conflict-live-card-header">WTI CRUDE</div>
              <div>
                <span className="conflict-live-card-value">${liveOilPrices.wti.price?.toFixed(2)}</span>
                {liveOilPrices.wti.change != null && (
                  <span className={`conflict-live-card-change ${liveOilPrices.wti.change > 0 ? 'conflict-live-card-change--up' : 'conflict-live-card-change--down'}`}>
                    {liveOilPrices.wti.change > 0 ? '+' : ''}{liveOilPrices.wti.change}%
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Shipping / Hormuz Status */}
      {liveShipping && (liveShipping.hormuz || liveShipping.articles?.length > 0) && (
        <div className="conflict-live-card">
          <div className="conflict-live-card-header">STRAIT OF HORMUZ — {liveShipping.hormuz?.traffic || '20% global oil'}</div>
          {liveShipping.articles?.length > 0 && (
            <div className="conflict-live-card-articles">
              {liveShipping.articles.slice(0, 3).map((a, i) => (
                <a key={i} className="conflict-live-card-article" href={a.url || a.link} target="_blank" rel="noopener noreferrer">{a.title}</a>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Sanctions Tracker */}
      {liveSanctions?.articles?.length > 0 && (
        <div className="conflict-live-card">
          <div className="conflict-live-card-header">SANCTIONS — {liveSanctions.regime?.sectors?.join(', ') || 'Iran'}</div>
          <div className="conflict-live-card-articles">
            {liveSanctions.articles.slice(0, 3).map((a, i) => (
              <a key={i} className="conflict-live-card-article" href={a.url || a.link} target="_blank" rel="noopener noreferrer">{a.title}</a>
            ))}
          </div>
        </div>
      )}

      {/* Territorial control */}
      {territorial && (
        <div className="conflict-stat-group">
          <div className="conflict-stat-group-title">Territorial Control</div>
          {Object.entries(territorial).filter(([k]) => !['totalArea', 'asOf', 'source'].includes(k)).map(([key, val]) => (
            typeof val === 'string' && (
              <div key={key} className="conflict-territory-details">
                <span>{key.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())}: {val}</span>
              </div>
            )
          ))}
          {territorial.source && <div className="conflict-sources">Source: {territorial.source}</div>}
        </div>
      )}

      {/* Side descriptions */}
      <div className="conflict-sides-detail">
        <div className="conflict-side-card" style={{ borderColor: sideAColor }}>
          <div className="conflict-side-card-header">
            <span className="conflict-side-dot" style={{ background: sideAColor }} />
            <span className="conflict-side-card-name">{summary.sideA.name}</span>
          </div>
          {summary.sideA.leader && (
            <div className="conflict-side-card-row">
              <span className="conflict-side-card-key">Leader</span>
              <span className="conflict-side-card-val">{summary.sideA.leader}</span>
            </div>
          )}
          {summary.sideA.description && (
            <div className="conflict-side-card-desc">{summary.sideA.description}</div>
          )}
          {summary.sideA.goals && (
            <div className="conflict-side-card-row">
              <span className="conflict-side-card-key">Goals</span>
              <span className="conflict-side-card-val">{summary.sideA.goals}</span>
            </div>
          )}
        </div>
        <div className="conflict-side-card" style={{ borderColor: sideBColor }}>
          <div className="conflict-side-card-header">
            <span className="conflict-side-dot" style={{ background: sideBColor }} />
            <span className="conflict-side-card-name">{summary.sideB.name}</span>
          </div>
          {summary.sideB.leader && (
            <div className="conflict-side-card-row">
              <span className="conflict-side-card-key">Leader</span>
              <span className="conflict-side-card-val">{summary.sideB.leader}</span>
            </div>
          )}
          {summary.sideB.description && (
            <div className="conflict-side-card-desc">{summary.sideB.description}</div>
          )}
          {summary.sideB.goals && (
            <div className="conflict-side-card-row">
              <span className="conflict-side-card-key">Goals</span>
              <span className="conflict-side-card-val">{summary.sideB.goals}</span>
            </div>
          )}
        </div>
      </div>

      {/* Background context */}
      {summary.background && (
        <div className="conflict-stat-group">
          <div className="conflict-stat-group-title">Background</div>
          <div className="conflict-section-note" style={{ lineHeight: 1.5 }}>{summary.background}</div>
        </div>
      )}

      {/* Casualties */}
      {casualties && (
        <>
          {casualties.sideA?.killed && casualties.sideB?.killed && (
            <div className="conflict-stat-group">
              <div className="conflict-stat-group-title">Military Killed (est.)</div>
              <div className="conflict-stat-compare">
                <div className="conflict-stat-value" style={{ color: sideAColor }}>{casualties.sideA.killed.label}</div>
                <div className="conflict-stat-value" style={{ color: sideBColor }}>{casualties.sideB.killed.label}</div>
              </div>
              <div className="conflict-compare-bar">
                <div className="conflict-compare-bar-ru" style={{ flex: casualties.sideA.killed.high, background: sideAColor }} />
                <div className="conflict-compare-bar-ua" style={{ flex: casualties.sideB.killed.high, background: sideBColor }} />
              </div>
            </div>
          )}

          {/* Overall/Tigray specific casualties */}
          {casualties.overall && (
            <div className="conflict-stat-group">
              <div className="conflict-stat-group-title">Total Conflict Deaths</div>
              <div className="conflict-stat-single">{casualties.overall.killed.label}</div>
              {casualties.overall.note && <div className="conflict-section-note">{casualties.overall.note}</div>}
            </div>
          )}
          {casualties.tigrayWar && (
            <div className="conflict-stat-group">
              <div className="conflict-stat-group-title">Tigray War Total Deaths</div>
              <div className="conflict-stat-single">{casualties.tigrayWar.totalDeaths.label}</div>
              {casualties.tigrayWar.note && <div className="conflict-section-note">{casualties.tigrayWar.note}</div>}
            </div>
          )}
          {casualties.current && (
            <div className="conflict-stat-group">
              <div className="conflict-stat-group-title">Current Phase Casualties</div>
              {casualties.current.m23Conflict && <div className="conflict-stat-single">M23 conflict: {casualties.current.m23Conflict.label}</div>}
              {casualties.current.adfConflict && <div className="conflict-stat-single">ADF attacks: {casualties.current.adfConflict.label}</div>}
            </div>
          )}

          {/* Civilian casualties */}
          {casualties.civilian && (
            <div className="conflict-stat-group">
              <div className="conflict-stat-group-title">Civilian Casualties</div>
              {casualties.civilian.killed && <div className="conflict-stat-single">{casualties.civilian.killed.label}</div>}
              {casualties.civilian.gazaKilled && <div className="conflict-stat-single">Gaza: {casualties.civilian.gazaKilled.label}</div>}
              {casualties.civilian.gazaWounded && <div className="conflict-stat-single">Gaza wounded: {casualties.civilian.gazaWounded.label}</div>}
              {casualties.civilian.note && <div className="conflict-section-note">{casualties.civilian.note}</div>}
            </div>
          )}

          {/* Hostages (Israel-Gaza specific) */}
          {casualties.sideA?.hostages && (
            <div className="conflict-stat-group">
              <div className="conflict-stat-group-title">Hostages</div>
              <div className="conflict-stat-single">{casualties.sideA.hostages.label}</div>
            </div>
          )}

          <div className="conflict-sources">
            Sources: {casualties.sideA?.source || ''} {casualties.sideB?.source ? `; ${casualties.sideB.source}` : ''} {casualties.civilian?.source ? `; ${casualties.civilian.source}` : ''}
          </div>
        </>
      )}

      {/* International Response (Israel-Gaza etc.) */}
      {intlResponse && (
        <div className="conflict-stat-group">
          <div className="conflict-stat-group-title">International Response</div>
          {Object.entries(intlResponse).filter(([k]) => !['asOf'].includes(k)).map(([key, val]) => (
            typeof val === 'string' && (
              <div key={key} className="conflict-territory-details" style={{ marginBottom: 4 }}>
                <span style={{ fontWeight: 600, fontSize: 10, textTransform: 'uppercase', opacity: 0.7 }}>
                  {key.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())}
                </span>
                <div style={{ fontSize: 11, lineHeight: 1.3 }}>{val}</div>
              </div>
            )
          ))}
        </div>
      )}

      <InlineMarkets
        require={marketKeywords.require}
        boost={marketKeywords.boost}
        title="Related Markets"
        enabled={true}
        maxItems={4}
      />
    </div>
  );
}

/* ─── News Tab (Live Feed) ─── */
function NewsTab({ news, loading, lastUpdated, conflictLabel }) {
  return (
    <div className="conflict-tab-body">
      <div className="conflict-section-note" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span>Live news feed for {conflictLabel}</span>
        {loading && <span className="conflict-live-badge conflict-live-badge--loading">UPDATING</span>}
        {!loading && lastUpdated && (
          <span className="conflict-live-badge" title={`Last updated: ${new Date(lastUpdated).toLocaleString()}`}>
            LIVE
          </span>
        )}
      </div>

      {!news.length && !loading && (
        <div className="conflict-section-note" style={{ textAlign: 'center', padding: '20px 0' }}>
          No news available. The backend may be offline or news feeds unavailable.
        </div>
      )}

      <div className="conflict-news-list">
        {news.map((item) => (
          <a
            key={item.id}
            className="conflict-news-item"
            href={item.link}
            target="_blank"
            rel="noopener noreferrer"
          >
            <div className="conflict-news-item-source">{item.source || 'News'}</div>
            <div className="conflict-news-item-title">{item.title}</div>
            {item.summary && (
              <div className="conflict-news-item-summary">{item.summary}</div>
            )}
            <div className="conflict-news-item-time">{timeAgo(item.publishedAt)}</div>
          </a>
        ))}
      </div>
    </div>
  );
}

/* ─── Equipment Tab ─── */
const EQUIPMENT_KEYWORDS = /s-300|s-400|bavar|f-14|f-15|f-35|b-2|b-1b|mig-29|su-35|tomahawk|jassm|drone|shahed|missile|radar|khordad|patriot|thaad|iron dome|torpedo|submarine|destroyer|frigate|aircraft|helicopter|tank|artillery/i;

function EquipmentTab({ equipment, summary, sideAColor, sideBColor, liveStatus }) {
  if (!equipment) return <div className="conflict-tab-body"><div className="conflict-section-note">No equipment data available.</div></div>;

  const renderItems = (items, label, color) => {
    if (!items || !items.length) return null;
    return (
      <>
        {label && <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', opacity: 0.6, marginTop: 8, marginBottom: 4 }}>{label}</div>}
        <div className="conflict-prod-list">
          {items.map((item) => (
            <div key={item.type} className="conflict-prod-item">
              <span className="conflict-prod-type">{item.type}</span>
              <span className="conflict-prod-count" style={color ? { color } : {}}>{typeof item.count === 'number' ? item.count.toLocaleString() : item.count}</span>
              <span className="conflict-prod-note">{item.note || ''}</span>
            </div>
          ))}
        </div>
      </>
    );
  };

  return (
    <div className="conflict-tab-body">
      <div className="conflict-section-note" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span>Equipment data. {equipment.asOf || 'Recent estimates'}.</span>
        {equipment.asOf?.includes('Ongoing') && <span className="conflict-live-badge">LIVE</span>}
      </div>

      {/* Side A */}
      <div className="conflict-equip-section">
        <div className="conflict-equip-header">
          <span className="conflict-side-dot" style={{ background: sideAColor }} /> {summary.sideA.name}
        </div>
        {equipment.sideA?.deployed && renderItems(equipment.sideA.deployed, 'Deployed Assets')}
        {equipment.sideA?.assets && renderItems(equipment.sideA.assets, 'Assets')}
        {equipment.sideA?.losses && renderItems(equipment.sideA.losses, 'Losses', '#ff4444')}
        {equipment.sideA?.lost && (
          <div className="conflict-equip-grid">
            {equipment.sideA.lost.map((item) => (
              <div key={item.type} className="conflict-equip-item">
                <span className="conflict-equip-count">{typeof item.count === 'number' ? item.count.toLocaleString() : item.count}</span>
                <span className="conflict-equip-type">{item.type}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Side B */}
      <div className="conflict-equip-section">
        <div className="conflict-equip-header">
          <span className="conflict-side-dot" style={{ background: sideBColor }} /> {summary.sideB.name}
        </div>
        {equipment.sideB?.preWar && renderItems(equipment.sideB.preWar, 'Pre-War Arsenal')}
        {equipment.sideB?.destroyed && equipment.sideB.destroyed.length > 0 && renderItems(equipment.sideB.destroyed, 'Confirmed Destroyed / Damaged (BDA)', '#ff4444')}
        {equipment.sideB?.assets && renderItems(equipment.sideB.assets, 'Assets')}
      </div>

      {/* OSINT reports matching equipment keywords from live news */}
      {(() => {
        const updates = liveStatus?.timelineUpdates || [];
        const equipReports = updates.filter(e => EQUIPMENT_KEYWORDS.test(e.event || ''));
        if (!equipReports.length) return null;
        return (
          <div className="conflict-osint-reports-section">
            <div className="conflict-osint-reports-header">RECENT OSINT REPORTS <span className="conflict-live-badge">LIVE</span></div>
            {equipReports.slice(0, 6).map((r, i) => (
              <a key={i} className="conflict-osint-report-item" href={r.link} target="_blank" rel="noopener noreferrer">
                <span className="conflict-osint-report-time">{r.date ? new Date(r.date).toLocaleDateString([], { month: 'short', day: 'numeric' }) : ''}</span>
                {r.event}
              </a>
            ))}
          </div>
        );
      })()}

      {/* Live OSINT equipment reports */}
      {(() => {
        const equipReports = (liveStatus?.timelineUpdates || []).filter(e => EQUIPMENT_KEYWORDS.test(e.event || ''));
        if (!equipReports.length) return null;
        return (
          <div className="conflict-osint-reports-section">
            <div className="conflict-osint-reports-header">RECENT OSINT REPORTS <span className="conflict-live-badge">LIVE</span></div>
            {equipReports.slice(0, 5).map((r, i) => (
              <a key={i} className="conflict-osint-report-item" href={r.link} target="_blank" rel="noopener noreferrer">
                <span className="conflict-osint-report-time">{r.date ? new Date(r.date).toLocaleDateString([], { month: 'short', day: 'numeric' }) : ''}</span>
                {r.event}
              </a>
            ))}
          </div>
        );
      })()}

      <div className="conflict-sources">
        Sources: {equipment.sideA?.source || ''} {equipment.sideB?.source ? `; ${equipment.sideB.source}` : ''}
      </div>
    </div>
  );
}

/* ─── Command Tab ─── */
const CMD_STATUS_COLORS = {
  killed: '#cc0000',
  wounded: '#ff8c00',
  unknown: '#888',
  active: '#44bb44',
  'in-hiding': '#8844cc',
};
const CMD_STATUS_LABELS = {
  killed: 'KIA',
  wounded: 'WIA',
  unknown: 'UNKNOWN',
  active: 'ACTIVE',
  'in-hiding': 'IN HIDING',
};

function CommandTab({ command, summary, liveStatus }) {
  if (!command) return <div className="conflict-tab-body"><div className="conflict-section-note">No command data available.</div></div>;

  // Build a map of commander surnames to live news mentions
  const cmdNewsMap = {};
  const updates = liveStatus?.timelineUpdates || [];
  if (updates.length) {
    const allCmds = [...(command.sideA?.keyCommanders || []), ...(command.sideB?.keyCommanders || [])];
    allCmds.forEach(cmd => {
      const surname = cmd.name.split(' ').pop();
      if (surname.length < 3) return;
      const mention = updates.find(u => u.event && u.event.toLowerCase().includes(surname.toLowerCase()));
      if (mention) cmdNewsMap[cmd.name] = mention;
    });
  }

  const renderCommander = (cmd) => {
    const statusColor = CMD_STATUS_COLORS[cmd.status] || '#888';
    const statusLabel = CMD_STATUS_LABELS[cmd.status] || '';
    const newsMention = cmdNewsMap[cmd.name];
    return (
      <div key={cmd.name} className="conflict-cmd-item" style={{ position: 'relative' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <span className="conflict-cmd-name">{cmd.name}</span>
          {cmd.status && (
            <span style={{
              fontSize: 9, fontWeight: 700, padding: '1px 5px', borderRadius: 3,
              background: `${statusColor}22`, color: statusColor, border: `1px solid ${statusColor}44`,
              textTransform: 'uppercase', letterSpacing: '0.5px',
            }}>{statusLabel}</span>
          )}
          {newsMention && (
            <span style={{
              fontSize: 8, fontWeight: 700, padding: '1px 4px', borderRadius: 3,
              background: 'rgba(255,160,40,0.15)', color: '#ffaa00', border: '1px solid rgba(255,160,40,0.3)',
            }}>IN NEWS</span>
          )}
        </div>
        <span className="conflict-cmd-role">{cmd.role}</span>
        {cmd.note && (
          <div style={{ fontSize: 10, opacity: 0.7, lineHeight: 1.3, marginTop: 2, fontStyle: 'italic' }}>{cmd.note}</div>
        )}
        {newsMention && (
          <a href={newsMention.link} target="_blank" rel="noopener noreferrer" style={{ fontSize: 9, color: 'rgba(255,160,40,0.7)', textDecoration: 'none', display: 'block', marginTop: 2 }}>
            {newsMention.event}
          </a>
        )}
      </div>
    );
  };

  return (
    <div className="conflict-tab-body">
      <div className="conflict-section-note">Military command structure. Commander statuses from OSINT.</div>

      {/* Side A */}
      <div className="conflict-cmd-section">
        <div className="conflict-cmd-header"><span style={{ marginRight: 6 }}><ConflictFlag flag={summary.sideA.flag} color={summary.sideA.color} size={18} /></span>{command.sideA?.title}</div>
        {command.sideA?.totalPersonnel && <div className="conflict-cmd-personnel">Force structure: {command.sideA.totalPersonnel}</div>}
        <div className="conflict-cmd-list">
          {(command.sideA?.keyCommanders || []).map(renderCommander)}
        </div>
      </div>

      {/* Side B */}
      <div className="conflict-cmd-section">
        <div className="conflict-cmd-header"><span style={{ marginRight: 6 }}><ConflictFlag flag={summary.sideB.flag} color={summary.sideB.color} size={18} /></span>{command.sideB?.title}</div>
        {command.sideB?.statusNote && (
          <div style={{ fontSize: 10, fontWeight: 700, color: '#ff4444', padding: '4px 8px', background: 'rgba(255,68,68,0.08)', borderRadius: 4, marginBottom: 8, lineHeight: 1.3 }}>
            {command.sideB.statusNote}
          </div>
        )}
        {command.sideB?.totalPersonnel && <div className="conflict-cmd-personnel">Force structure: {command.sideB.totalPersonnel}</div>}
        <div className="conflict-cmd-list">
          {(command.sideB?.keyCommanders || []).map(renderCommander)}
        </div>
      </div>

      {/* Decapitation strike reports */}
      {(() => {
        const decapReports = updates.filter(u => u.phase === 'decapitation');
        if (!decapReports.length) return null;
        return (
          <div className="conflict-osint-reports-section">
            <div className="conflict-osint-reports-header">DECAPITATION STRIKE REPORTS <span className="conflict-live-badge">LIVE</span></div>
            {decapReports.slice(0, 5).map((r, i) => (
              <a key={i} className="conflict-osint-report-item" href={r.link} target="_blank" rel="noopener noreferrer">
                <span className="conflict-osint-report-time">{r.date ? new Date(r.date).toLocaleDateString([], { month: 'short', day: 'numeric' }) : ''}</span>
                {r.event}
              </a>
            ))}
          </div>
        );
      })()}

      {/* International support */}
      {summary.internationalSupport && (
        <div className="conflict-cmd-section">
          <div className="conflict-cmd-header">International Support & Allies</div>
          <div className="conflict-cmd-item">
            <span className="conflict-cmd-name">{summary.sideA.shortName}</span>
            <span className="conflict-cmd-role">{summary.internationalSupport.sideA}</span>
          </div>
          <div className="conflict-cmd-item">
            <span className="conflict-cmd-name">{summary.sideB.shortName}</span>
            <span className="conflict-cmd-role">{summary.internationalSupport.sideB}</span>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Timeline Tab ─── */
function TimelineTab({ timeline }) {
  const phaseColors = {
    invasion: '#ff4444', turning: '#ff8800', counteroffensive: '#44bb44',
    attrition: '#888888', ground: '#ff4444', ceasefire: '#44bb44',
    legal: '#8844cc', escalation: '#ff6600', red_sea: '#2266cc',
    outbreak: '#ff4444', expansion: '#ff6600', humanitarian: '#cc4444',
    siege: '#ff3333', diplomatic: '#4488cc',
    coup: '#ff0000', crackdown: '#cc0000', resistance: '#4488cc',
    war: '#ff4444', offensive: '#ff6600', political: '#4488cc',
    prewar: '#888888', truce: '#44bb44', stalemate: '#888888',
    first_war: '#ff4444', resurgence: '#ff6600', peacekeeping: '#4488cc',
    tigray: '#ff4444', amhara: '#ff6600', oromia: '#ffcc00',
    // Iran conflict phases
    'opening-strike': '#ff4444', sead: '#ff6600', 'deep-strike': '#ff4444',
    retaliation: '#cc0000', naval: '#2266cc', 'naval-strike': '#2266cc',
    'drone-defense': '#ff8800', 'proxy-activation': '#ff6600',
    'proxy-hezbollah': '#ff6600', 'proxy-houthi': '#ff6600', 'proxy-iraq': '#ff6600',
    'information-war': '#888', assessment: '#4488cc', economic: '#ffcc00',
    'iads-suppression': '#ff4444', nuclear: '#cc0000', decapitation: '#ff0000',
    general: '#4488cc',
  };

  // Separate static and dynamic events
  const staticEvents = timeline.filter(e => !e.dynamic);
  const dynamicEvents = timeline.filter(e => e.dynamic);

  return (
    <div className="conflict-tab-body">
      {dynamicEvents.length > 0 && (
        <>
          <div className="conflict-section-note" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Live updates from OSINT sources</span>
            <span className="conflict-live-badge">LIVE</span>
          </div>
          <div className="conflict-timeline">
            {dynamicEvents.map((evt, i) => (
              <div key={`dyn-${i}`} className="conflict-timeline-item">
                <div className="conflict-timeline-dot" style={{ background: phaseColors[evt.phase] || '#4488cc' }} />
                <div className="conflict-timeline-date">
                  {evt.date ? new Date(evt.date).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : ''}
                  {evt.source && <span style={{ marginLeft: 6, fontSize: 9, opacity: 0.6 }}>{evt.source}</span>}
                </div>
                <div className="conflict-timeline-event">
                  {evt.link ? <a href={evt.link} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', textDecoration: 'none' }}>{evt.event}</a> : evt.event}
                </div>
              </div>
            ))}
          </div>
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', margin: '12px 0' }} />
        </>
      )}
      <div className="conflict-section-note">Baseline timeline</div>
      <div className="conflict-timeline">
        {staticEvents.map((evt, i) => (
          <div key={i} className="conflict-timeline-item">
            <div className="conflict-timeline-dot" style={{ background: phaseColors[evt.phase] || '#888' }} />
            <div className="conflict-timeline-date">{evt.date}</div>
            <div className="conflict-timeline-event">{evt.event}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Humanitarian Tab ─── */
function HumanitarianTab({ humanitarian, liveEmerging }) {
  if (!humanitarian) return <div className="conflict-tab-body"><div className="conflict-section-note">No humanitarian data available.</div></div>;
  const h = humanitarian;
  const internalCrisis = (liveEmerging?.watches || []).find(w => w.id === 'iran-internal-escalation');
  return (
    <div className="conflict-tab-body">
      <div className="conflict-section-note">Humanitarian impact. As of {h.asOf || 'recent data'}.</div>

      {/* Internal stability alerts from emerging news */}
      {internalCrisis?.articles?.length > 0 && (
        <div className="conflict-emerging-section">
          <div className="conflict-emerging-header">
            <div className="conflict-emerging-dot" />
            INTERNAL STABILITY
          </div>
          {internalCrisis.articles.slice(0, 3).map((article, i) => (
            <a key={i} className="conflict-emerging-article" href={article.url || article.link} target="_blank" rel="noopener noreferrer">
              {article.title}
            </a>
          ))}
        </div>
      )}

      {h.refugees && (
        <div className="conflict-stat-group">
          <div className="conflict-stat-group-title">Refugees / External Displacement</div>
          <div className="conflict-humanitarian-big">{h.refugees.label}</div>
          {h.refugees.topCountries && (
            <div className="conflict-refugee-list">
              {h.refugees.topCountries.map((c) => (
                <div key={c.country} className="conflict-refugee-item">
                  <span className="conflict-refugee-country">{c.country}</span>
                  <div className="conflict-refugee-bar-track">
                    <div className="conflict-refugee-bar-fill" style={{ width: `${(c.count / h.refugees.topCountries[0].count) * 100}%` }} />
                  </div>
                  <span className="conflict-refugee-count">{(c.count / 1000).toFixed(0)}K</span>
                </div>
              ))}
            </div>
          )}
          {h.refugees.note && <div className="conflict-section-note">{h.refugees.note}</div>}
          {h.refugees.source && <div className="conflict-sources">{h.refugees.source}</div>}
        </div>
      )}

      {h.internallyDisplaced && (
        <div className="conflict-stat-group">
          <div className="conflict-stat-group-title">Internally Displaced</div>
          <div className="conflict-humanitarian-big">{h.internallyDisplaced.label}</div>
          {h.internallyDisplaced.note && <div className="conflict-section-note">{h.internallyDisplaced.note}</div>}
          {h.internallyDisplaced.source && <div className="conflict-sources">{h.internallyDisplaced.source}</div>}
        </div>
      )}

      {/* Hunger / Famine */}
      {(h.hunger || h.famine) && (
        <div className="conflict-stat-group">
          <div className="conflict-stat-group-title">Food Security</div>
          {h.hunger && <div className="conflict-humanitarian-big">{h.hunger.label}</div>}
          {h.famine && <div className="conflict-humanitarian-big">{h.famine.label}</div>}
          {h.hunger?.famineRisk && <div className="conflict-stat-single">{h.hunger.famineRisk}</div>}
          {h.famine?.famineAreas && <div className="conflict-section-note">{h.famine.famineAreas}</div>}
          {(h.hunger?.source || h.famine?.source) && <div className="conflict-sources">{h.hunger?.source || h.famine?.source}</div>}
        </div>
      )}

      {/* Aid access (Israel-Gaza) */}
      {h.aidAccess && (
        <div className="conflict-stat-group">
          <div className="conflict-stat-group-title">Aid Access</div>
          <div className="conflict-stat-single">Status: {h.aidAccess.status}</div>
          <div className="conflict-stat-single">Trucks/day: {h.aidAccess.trucksPerDay}</div>
          {h.aidAccess.note && <div className="conflict-section-note">{h.aidAccess.note}</div>}
        </div>
      )}

      {/* Infrastructure damage */}
      {h.infrastructureDamage && (
        <div className="conflict-stat-group">
          <div className="conflict-stat-group-title">Infrastructure Damage</div>
          <div className="conflict-prod-list">
            {Object.entries(h.infrastructureDamage)
              .filter(([k]) => k !== 'source')
              .map(([key, val]) => (
                <div key={key} className="conflict-prod-item">
                  <span className="conflict-prod-type">{key.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())}</span>
                  <span className="conflict-prod-count" style={{ gridColumn: 'span 2' }}>{typeof val === 'number' ? val.toLocaleString() : val}</span>
                </div>
              ))}
          </div>
          {h.infrastructureDamage.source && <div className="conflict-sources">{h.infrastructureDamage.source}</div>}
        </div>
      )}

      {/* Minerals (DRC) */}
      {h.minerals && (
        <div className="conflict-stat-group">
          <div className="conflict-stat-group-title">Conflict Minerals</div>
          <div className="conflict-section-note">{h.minerals.note}</div>
          <div className="conflict-stat-single">{h.minerals.value}</div>
        </div>
      )}

      {/* Tigray recovery */}
      {h.tigrayRecovery && (
        <div className="conflict-stat-group">
          <div className="conflict-stat-group-title">Tigray Recovery</div>
          <div className="conflict-stat-single">Status: {h.tigrayRecovery.status}</div>
          {h.tigrayRecovery.note && <div className="conflict-section-note">{h.tigrayRecovery.note}</div>}
        </div>
      )}
    </div>
  );
}

/* ─── Battles Tab ─── */
function BattlesTab({ battles, summary, sideAColor, sideBColor }) {
  if (!battles.length) return <div className="conflict-tab-body"><div className="conflict-section-note">No battle data available.</div></div>;
  return (
    <div className="conflict-tab-body">
      <div className="conflict-section-note">Major battles and operations.</div>
      {battles.map((b) => (
        <div key={b.id} className="conflict-stat-group" style={{ borderLeft: `3px solid ${b.result?.toLowerCase().includes('ongoing') || b.result?.toLowerCase().includes('contested') ? '#ffa500' : '#888'}` }}>
          <div className="conflict-stat-group-title">{b.name}</div>
          <div className="conflict-territory-details">
            <span>{b.date} — <strong>{b.result}</strong></span>
          </div>
          <div className="conflict-section-note">{b.note}</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 8 }}>
            <div>
              <div style={{ color: sideAColor, fontWeight: 600, fontSize: 11, marginBottom: 4 }}>{summary.sideA.shortName}</div>
              <div style={{ fontSize: 10, opacity: 0.8 }}>Troops: {b.sideATroops}</div>
              <div style={{ fontSize: 10, opacity: 0.8 }}>Casualties: {b.sideACasualties}</div>
            </div>
            <div>
              <div style={{ color: sideBColor, fontWeight: 600, fontSize: 11, marginBottom: 4 }}>{summary.sideB.shortName}</div>
              <div style={{ fontSize: 10, opacity: 0.8 }}>Troops: {b.sideBTroops}</div>
              <div style={{ fontSize: 10, opacity: 0.8 }}>Casualties: {b.sideBCasualties}</div>
            </div>
          </div>
          {b.significance && <div className="conflict-section-note" style={{ marginTop: 6 }}>{b.significance}</div>}
        </div>
      ))}
    </div>
  );
}

/* ─── Donate Tab ─── */
function DonateTab({ charities, conflictName }) {
  return (
    <div className="conflict-tab-body">
      <div className="conflict-donate-section" style={{ marginTop: 0, paddingTop: 0, borderTop: 'none' }}>
        <div className="conflict-donate-title">
          Humanitarian Aid — {conflictName}
        </div>
        <div className="conflict-donate-subtitle">
          Verified organizations providing humanitarian, medical, and relief support to civilians affected by this conflict.
        </div>
        <div className="conflict-donate-list">
          {charities.map((c) => (
            <a key={c.name} className="conflict-donate-item"
              href={c.url} target="_blank" rel="noopener noreferrer">
              <span className="conflict-donate-item-icon">{c.icon}</span>
              <div className="conflict-donate-item-info">
                <div className="conflict-donate-item-name">{c.name}</div>
                <div className="conflict-donate-item-desc">{c.desc}</div>
              </div>
              <span className="conflict-donate-item-arrow">&rsaquo;</span>
            </a>
          ))}
        </div>
        <div className="conflict-donate-disclaimer">
          Links go directly to official charity websites. We are not affiliated with and do not receive funds from any of these organizations.
        </div>
      </div>
    </div>
  );
}
