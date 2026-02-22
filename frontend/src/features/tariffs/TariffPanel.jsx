/**
 * TariffPanel Component
 * Displays US tariff information for a selected country in a draggable popup.
 * Includes live tariff news feed, sector-specific tariff breakdowns,
 * statute/legal authority info, and Federal Register executive orders.
 *
 * Post-SCOTUS IEEPA ruling (Feb 20, 2026): Shows new legal authorities
 * (Section 122, 232, 301) and tracks changes via Federal Register API.
 */

import { useRef, useEffect, useState } from 'react';
import { getTariffByName, TARIFF_STATUTES } from './tariffData';
import useTariffData from '../../hooks/useTariffData';
import InlineMarkets from '../../components/InlineMarkets';
import { timeAgo } from '../../utils/time';
import './tariffs.css';

/* Fixed scale max for bars — 200% gives meaningful visual range */
const BAR_SCALE_MAX = 200;

function rateBarColor(rate) {
  if (rate === 0) return 'var(--tariff-banned)';
  if (rate <= 10) return 'var(--tariff-low)';
  if (rate <= 25) return 'var(--tariff-mid)';
  if (rate <= 50) return 'var(--tariff-high)';
  return 'var(--tariff-extreme)';
}

/* Badge for legal authority */
function StatuteBadge({ statuteId }) {
  const colorMap = {
    'sec-122': { bg: 'rgba(255,215,0,0.12)', color: '#ffd700', border: 'rgba(255,215,0,0.3)' },
    'sec-232': { bg: 'rgba(255,140,0,0.12)', color: '#ff8c00', border: 'rgba(255,140,0,0.3)' },
    'sec-301': { bg: 'rgba(255,68,68,0.12)', color: '#ff4444', border: 'rgba(255,68,68,0.3)' },
    'ieepa-struck': { bg: 'rgba(120,120,120,0.12)', color: '#999', border: 'rgba(120,120,120,0.3)' },
  };
  const statute = TARIFF_STATUTES[statuteId.replace(/-/g, '_').toUpperCase()] ||
                  TARIFF_STATUTES[statuteId.toUpperCase()];
  if (!statute) return null;
  const c = colorMap[statute.id] || colorMap['sec-122'];
  return (
    <span style={{
      display: 'inline-block',
      padding: '2px 6px',
      borderRadius: 3,
      fontSize: '9px',
      fontWeight: 600,
      background: c.bg,
      color: c.color,
      border: `1px solid ${c.border}`,
      marginRight: 4,
      marginBottom: 2,
    }}>
      {statute.name}
    </span>
  );
}

export function TariffPanel({ countryName, position, onClose, onPositionChange, bounds }) {
  const panelRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [tab, setTab] = useState('rates');
  const dragOffset = useRef({ x: 0, y: 0 });

  const tariff = getTariffByName(countryName);
  const { news, federalRegister, loading, lastUpdated, dataSources } = useTariffData(true);

  const clampPos = (x, y) => {
    if (!bounds) return { x, y };
    const pad = 16;
    const w = 360;
    const h = 400;
    return {
      x: Math.max(pad, Math.min(x, bounds.width - w - pad)),
      y: Math.max(pad + 40, Math.min(y, bounds.height - h - pad)),
    };
  };

  const onMouseDown = (e) => {
    if (e.target.closest('button, a')) return;
    setIsDragging(true);
    dragOffset.current = {
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    };
  };

  useEffect(() => {
    const onMove = (e) => {
      if (!isDragging) return;
      const next = clampPos(e.clientX - dragOffset.current.x, e.clientY - dragOffset.current.y);
      onPositionChange(next);
    };
    const onUp = () => setIsDragging(false);
    if (isDragging) {
      document.addEventListener('mousemove', onMove);
      document.addEventListener('mouseup', onUp);
    }
    return () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    };
  }, [isDragging, onPositionChange, bounds]);

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  if (!tariff || !position) return null;

  const isEmbargo = tariff.embargo === true;
  const isSanctioned = tariff.sanctioned === true;
  const goodsEntries = Object.entries(tariff.goods || {});
  const bannedGoods = goodsEntries.filter(([, r]) => r === 0);
  const tariffedGoods = goodsEntries.filter(([, r]) => r > 0);

  // Parse statute IDs from the tariff data
  const statuteIds = tariff.statute
    ? tariff.statute.split('+').map(s => s.trim().replace(/\s/g, '-'))
    : [];

  // Filter news relevant to this country
  const countryLower = countryName.toLowerCase();
  const countryNews = news.filter((item) => {
    const text = (item.title + ' ' + (item.summary || '')).toLowerCase();
    return text.includes(countryLower);
  });
  const displayNews = countryNews.length > 0
    ? [...countryNews, ...news.filter((n) => !countryNews.includes(n))]
    : news;

  // Federal Register docs (filter for most relevant)
  const fedDocs = (federalRegister?.documents || []).slice(0, 20);

  return (
    <div
      ref={panelRef}
      className={`tariff-panel ${isEmbargo ? 'tariff-panel--embargo' : ''}`}
    >
      <div className="tariff-panel-header" onMouseDown={onMouseDown}>
        <div>
          <div className="tariff-panel-title">US Tariffs on {tariff.country}</div>
          <div className="tariff-panel-subtitle">
            {isEmbargo ? 'Trade embargo' : isSanctioned ? 'Sanctioned — restricted trade' : 'Import tariff rates'}
          </div>
          {/* Statute badges */}
          {!isEmbargo && statuteIds.length > 0 && (
            <div style={{ marginTop: 3 }}>
              {statuteIds.map(id => <StatuteBadge key={id} statuteId={id} />)}
            </div>
          )}
        </div>
      </div>

      {/* Tab bar */}
      <div className="tariff-tabs">
        <button className={`tariff-tab ${tab === 'rates' ? 'tariff-tab--active' : ''}`} onClick={() => setTab('rates')}>
          Rates
        </button>
        <button className={`tariff-tab ${tab === 'news' ? 'tariff-tab--active' : ''}`} onClick={() => setTab('news')}>
          Live News
          {news.length > 0 && <span className="tariff-tab-count">{news.length}</span>}
        </button>
        <button className={`tariff-tab ${tab === 'orders' ? 'tariff-tab--active' : ''}`} onClick={() => setTab('orders')}>
          Fed. Register
          {fedDocs.length > 0 && <span className="tariff-tab-count">{fedDocs.length}</span>}
        </button>
        <button className={`tariff-tab ${tab === 'markets' ? 'tariff-tab--active' : ''}`} onClick={() => setTab('markets')}>
          Markets
        </button>
      </div>

      <div className="tariff-panel-body">
        {tab === 'rates' && (
          <>
            {/* Embargo display */}
            {isEmbargo ? (
              <div className="tariff-universal tariff-universal--embargo">
                <div className="tariff-universal-label">Trade Status</div>
                <div className="tariff-embargo-badge">EMBARGO</div>
                <div className="tariff-embargo-desc">All trade prohibited by US sanctions</div>
              </div>
            ) : (
              /* Universal Rate - Hero */
              <div className={`tariff-universal ${isSanctioned ? 'tariff-universal--sanctioned' : ''}`}>
                <div className="tariff-universal-label">
                  Universal Tariff Rate
                  {isSanctioned && <span className="tariff-sanctioned-tag">SANCTIONED</span>}
                </div>
                <div className="tariff-universal-rate" style={{ color: rateBarColor(tariff.universal) }}>
                  {tariff.universal}%
                </div>
                <div
                  className="tariff-bar"
                  style={{ '--bar-pct': `${Math.min(100, (tariff.universal / BAR_SCALE_MAX) * 100)}%`, '--bar-color': rateBarColor(tariff.universal) }}
                />
                {/* Previous IEEPA rate comparison */}
                {tariff.previousIEEPARate != null && (
                  <div style={{
                    fontSize: '10px',
                    opacity: 0.6,
                    marginTop: 4,
                    display: 'flex',
                    gap: 8,
                    alignItems: 'center',
                  }}>
                    <span>Previous (IEEPA): {tariff.previousIEEPARate}%</span>
                    <span style={{
                      color: tariff.universal < tariff.previousIEEPARate ? '#8bc34a' : '#ff4444',
                      fontWeight: 600,
                    }}>
                      {tariff.universal < tariff.previousIEEPARate
                        ? `${tariff.previousIEEPARate - tariff.universal}pp lower`
                        : tariff.universal > tariff.previousIEEPARate
                          ? `${tariff.universal - tariff.previousIEEPARate}pp higher`
                          : 'unchanged'}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Banned goods (rate === 0) for sanctioned countries */}
            {!isEmbargo && bannedGoods.length > 0 && (
              <div className="tariff-goods">
                <div className="tariff-goods-title tariff-goods-title--banned">Banned Imports</div>
                <div className="tariff-goods-list">
                  {bannedGoods.map(([good]) => (
                    <div key={good} className="tariff-good-row tariff-good-row--banned">
                      <span className="tariff-good-name">{good}</span>
                      <span className="tariff-banned-label">BANNED</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tariffed goods with statute info */}
            {!isEmbargo && tariffedGoods.length > 0 && (
              <div className="tariff-goods">
                <div className="tariff-goods-title">Sector-Specific Tariffs</div>
                <div className="tariff-goods-list">
                  {tariffedGoods.map(([good, rate]) => (
                    <div key={good} className="tariff-good-row">
                      <div style={{ flex: 1 }}>
                        <span className="tariff-good-name">{good}</span>
                        {tariff.goodsStatutes?.[good] && (
                          <div style={{ fontSize: '9px', opacity: 0.5, marginTop: 1 }}>
                            {tariff.goodsStatutes[good]}
                          </div>
                        )}
                      </div>
                      <div className="tariff-good-rate-wrap">
                        <div
                          className="tariff-good-bar"
                          style={{ '--bar-pct': `${Math.min(100, (rate / BAR_SCALE_MAX) * 100)}%`, '--bar-color': rateBarColor(rate) }}
                        />
                        <span className="tariff-good-rate" style={{ color: rateBarColor(rate) }}>
                          {rate}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Notes */}
            {tariff.notes && (
              <div className={`tariff-notes ${isEmbargo ? 'tariff-notes--embargo' : ''}`}>{tariff.notes}</div>
            )}
          </>
        )}

        {tab === 'news' && (
          <div className="tariff-news-feed">
            {loading && news.length === 0 && (
              <div className="tariff-news-loading">Loading tariff news...</div>
            )}
            {!loading && displayNews.length === 0 && (
              <div className="tariff-news-empty">No tariff news available</div>
            )}
            {displayNews.slice(0, 15).map((item) => {
              const isCountryRelated = countryNews.includes(item);
              return (
                <a
                  key={item.id || item.url || item.title}
                  href={item.link || item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`tariff-news-item ${isCountryRelated ? 'tariff-news-item--relevant' : ''}`}
                >
                  <div className="tariff-news-title">{item.title}</div>
                  {item.summary && (
                    <div className="tariff-news-summary">{item.summary.substring(0, 120)}...</div>
                  )}
                  <div className="tariff-news-meta">
                    <span>{item.source}</span>
                    <span>{timeAgo(item.publishedAt || item.date)}</span>
                  </div>
                </a>
              );
            })}
          </div>
        )}

        {tab === 'orders' && (
          <div className="tariff-news-feed">
            <div style={{ fontSize: '10px', opacity: 0.6, padding: '4px 0 8px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              Official presidential documents on tariffs from the Federal Register (federalregister.gov). Free government data — no API key required.
            </div>
            {loading && fedDocs.length === 0 && (
              <div className="tariff-news-loading">Loading Federal Register data...</div>
            )}
            {!loading && fedDocs.length === 0 && (
              <div className="tariff-news-empty">No Federal Register documents available</div>
            )}
            {fedDocs.map((doc) => (
              <a
                key={doc.id}
                href={doc.url}
                target="_blank"
                rel="noopener noreferrer"
                className="tariff-news-item"
              >
                <div className="tariff-news-title">{doc.title}</div>
                {doc.abstract && (
                  <div className="tariff-news-summary">{doc.abstract.substring(0, 150)}...</div>
                )}
                <div className="tariff-news-meta">
                  <span style={{
                    background: 'rgba(100,149,237,0.12)',
                    color: '#6495ed',
                    padding: '1px 4px',
                    borderRadius: 2,
                    fontSize: '9px',
                    fontWeight: 600,
                  }}>
                    {doc.type || 'Presidential Document'}
                  </span>
                  {doc.executiveOrderNumber && (
                    <span style={{ fontSize: '9px', opacity: 0.7 }}>
                      EO {doc.executiveOrderNumber}
                    </span>
                  )}
                  <span>{doc.date}</span>
                </div>
              </a>
            ))}
          </div>
        )}

        {tab === 'markets' && (
          <div style={{ padding: '8px 0' }}>
            <InlineMarkets
              require={['tariff', 'trade war', 'trade deal']}
              boost={[countryName, 'sanctions', 'embargo']}
              title="Trade & Tariff Markets"
              enabled={true}
              maxItems={6}
            />
          </div>
        )}

        <div className="tariff-panel-footer-row">
          {lastUpdated && (
            <span className="tariff-live-updated">Live data {timeAgo(lastUpdated)}</span>
          )}
          <span className="tariff-panel-note">
            {dataSources?.length > 1 ? dataSources.join(' · ') : 'Drag to move · Esc to close'}
          </span>
        </div>
      </div>
    </div>
  );
}

export default TariffPanel;
