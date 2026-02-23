/**
 * InlineMarkets Component
 * Embeddable prediction markets widget for any panel section.
 * Cards link directly to Polymarket/Kalshi — clicking redirects to the source.
 * Data from both Polymarket and Kalshi (free, public APIs).
 * Live updates every 90 seconds.
 * Supports source filtering, sort controls, and popout into a floating window.
 */

import { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useMarketsByTopic } from '../hooks/useMarketsByTopic';
import './InlineMarkets.css';

function formatVolume(value) {
  if (value === null || value === undefined) return '--';
  const num = Number(value);
  if (!Number.isFinite(num)) return '--';
  if (num >= 1000000) return `$${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `$${(num / 1000).toFixed(0)}k`;
  return `$${num.toFixed(0)}`;
}

function SourceBadge({ source }) {
  const label = source === 'kalshi' ? 'Kalshi' : 'Polymarket';
  const className = source === 'kalshi' ? 'im-source im-source-kalshi' : 'im-source im-source-polymarket';
  return <span className={className}>{label}</span>;
}

function OutcomeBar({ outcomes }) {
  if (!outcomes || outcomes.length === 0) return null;
  const hasNumeric = outcomes.some(o => typeof o === 'object' && o.price != null);
  if (!hasNumeric) return null;

  return (
    <div className="im-outcomes">
      {outcomes.slice(0, 3).map((outcome, idx) => {
        const pct = Math.round((outcome.price || 0) * 100);
        return (
          <div key={idx} className="im-outcome-row">
            <span className="im-outcome-label">{outcome.name || outcome}</span>
            <div className="im-outcome-track">
              <div className="im-outcome-fill" style={{ width: `${Math.max(pct, 2)}%` }} />
            </div>
            <span className="im-outcome-pct">{pct}%</span>
          </div>
        );
      })}
    </div>
  );
}

function MarketCard({ market }) {
  return (
    <a
      className="im-card"
      href={market.url}
      target="_blank"
      rel="noopener noreferrer"
      title={`View on ${market.source === 'kalshi' ? 'Kalshi' : 'Polymarket'}`}
    >
      <div className="im-card-header">
        <SourceBadge source={market.source} />
        <span className="im-volume">{formatVolume(market.volume)} vol</span>
      </div>
      <div className="im-question">
        {market.question || 'Untitled Market'}
        <svg className="im-external" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
          <polyline points="15 3 21 3 21 9" />
          <line x1="10" y1="14" x2="21" y2="3" />
        </svg>
      </div>
      <OutcomeBar outcomes={market.outcomes} />
    </a>
  );
}

/* ── Filter / Sort toolbar ── */
function MarketsToolbar({ sourceFilter, setSourceFilter, sortBy, setSortBy }) {
  return (
    <div className="im-toolbar">
      <div className="im-filter-group">
        {['all', 'polymarket', 'kalshi'].map(src => (
          <button
            key={src}
            className={`im-filter-btn ${sourceFilter === src ? 'im-filter-btn--active' : ''} ${src === 'polymarket' ? 'im-filter-btn--poly' : src === 'kalshi' ? 'im-filter-btn--kalshi' : ''}`}
            onClick={(e) => { e.stopPropagation(); setSourceFilter(src); }}
          >
            {src === 'all' ? 'All' : src === 'polymarket' ? 'Polymarket' : 'Kalshi'}
          </button>
        ))}
      </div>
      <div className="im-sort-group">
        <button
          className={`im-sort-btn ${sortBy === 'volume' ? 'im-sort-btn--active' : ''}`}
          onClick={(e) => { e.stopPropagation(); setSortBy('volume'); }}
          title="Sort by volume"
        >Vol</button>
        <button
          className={`im-sort-btn ${sortBy === 'newest' ? 'im-sort-btn--active' : ''}`}
          onClick={(e) => { e.stopPropagation(); setSortBy('newest'); }}
          title="Sort by end date (newest)"
        >New</button>
      </div>
    </div>
  );
}

/* ── Floating popout window ── */
function PopoutWindow({ title, children, onClose }) {
  const windowRef = useRef(null);
  const dragInfo = useRef(null);
  const [pos, setPos] = useState({ x: Math.max(60, window.innerWidth / 2 - 180), y: 80 });
  const [size, setSize] = useState({ w: 380, h: 520 });

  const onMouseDown = useCallback((e) => {
    if (e.target.closest('.im-popout-rh')) return;
    e.preventDefault();
    dragInfo.current = { startX: e.clientX, startY: e.clientY, startPosX: pos.x, startPosY: pos.y };
    const onMove = (ev) => {
      if (!dragInfo.current) return;
      setPos({
        x: dragInfo.current.startPosX + (ev.clientX - dragInfo.current.startX),
        y: Math.max(0, dragInfo.current.startPosY + (ev.clientY - dragInfo.current.startY)),
      });
    };
    const onUp = () => {
      dragInfo.current = null;
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
      document.body.style.userSelect = '';
    };
    document.body.style.userSelect = 'none';
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  }, [pos]);

  const onResizeDown = useCallback((direction) => (e) => {
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX, startY = e.clientY;
    const startW = size.w, startH = size.h;
    const startPosX = pos.x, startPosY = pos.y;
    const onMove = (ev) => {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      let newW = startW, newH = startH, newX = startPosX, newY = startPosY;
      if (direction.includes('e')) newW = Math.max(280, startW + dx);
      else if (direction.includes('w')) { const dw = Math.min(dx, startW - 280); newW = startW - dw; newX = startPosX + dw; }
      if (direction.includes('s')) newH = Math.max(200, startH + dy);
      else if (direction.includes('n')) { const dh = Math.min(dy, startH - 200); newH = startH - dh; newY = startPosY + dh; }
      setSize({ w: newW, h: newH });
      if (newX !== startPosX || newY !== startPosY) setPos({ x: newX, y: Math.max(0, newY) });
    };
    const onUp = () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
      document.body.style.userSelect = '';
    };
    document.body.style.userSelect = 'none';
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  }, [size, pos]);

  return createPortal(
    <div
      ref={windowRef}
      className="im-popout-window"
      style={{ left: pos.x, top: pos.y, width: size.w, height: size.h }}
    >
      <div className="im-popout-header" onMouseDown={onMouseDown}>
        <span className="im-popout-title">{title || 'Prediction Markets'}</span>
        <button className="im-popout-close" onClick={onClose} title="Close popout">✕</button>
      </div>
      <div className="im-popout-body">
        {children}
      </div>
      <div className="im-popout-rh im-popout-rh--n"  onMouseDown={onResizeDown('n')} />
      <div className="im-popout-rh im-popout-rh--s"  onMouseDown={onResizeDown('s')} />
      <div className="im-popout-rh im-popout-rh--e"  onMouseDown={onResizeDown('e')} />
      <div className="im-popout-rh im-popout-rh--w"  onMouseDown={onResizeDown('w')} />
      <div className="im-popout-rh im-popout-rh--ne" onMouseDown={onResizeDown('ne')} />
      <div className="im-popout-rh im-popout-rh--nw" onMouseDown={onResizeDown('nw')} />
      <div className="im-popout-rh im-popout-rh--se" onMouseDown={onResizeDown('se')} />
      <div className="im-popout-rh im-popout-rh--sw" onMouseDown={onResizeDown('sw')} />
    </div>,
    document.body
  );
}

/* ── Main component ── */
export default function InlineMarkets({ require: requiredKeywords, boost: boostKeywords = [], title, enabled = true, maxItems = 6, matchAll = false, filter }) {
  const { markets, loading, error, lastUpdated, refresh } = useMarketsByTopic(requiredKeywords, boostKeywords, enabled, matchAll);
  const [collapsed, setCollapsed] = useState(true);
  const [sourceFilter, setSourceFilter] = useState('all');
  const [sortBy, setSortBy] = useState('volume');
  const [poppedOut, setPoppedOut] = useState(false);

  if (!enabled) return null;

  // Apply source filter
  let filtered = filter ? markets.filter(filter) : [...markets];
  if (sourceFilter !== 'all') {
    filtered = filtered.filter(m => m.source === sourceFilter);
  }

  // Sort helper — interleaves sources when showing "all" so neither dominates
  const interleave = (list, sortFn) => {
    if (sourceFilter !== 'all') return list.sort(sortFn);
    const poly = list.filter(m => m.source === 'polymarket').sort(sortFn);
    const kalshi = list.filter(m => m.source === 'kalshi').sort(sortFn);
    const result = [];
    const maxLen = Math.max(poly.length, kalshi.length);
    for (let i = 0; i < maxLen; i++) {
      if (i < poly.length) result.push(poly[i]);
      if (i < kalshi.length) result.push(kalshi[i]);
    }
    return result;
  };

  // Apply sort (interleave handles "all" filter to mix both sources)
  if (sortBy === 'newest') {
    filtered = interleave(filtered, (a, b) => {
      const aDate = a.endDate ? new Date(a.endDate).getTime() : 0;
      const bDate = b.endDate ? new Date(b.endDate).getTime() : 0;
      return bDate - aDate;
    });
  } else {
    filtered = interleave(filtered, (a, b) => (b.volume || 0) - (a.volume || 0));
  }

  const displayMarkets = poppedOut ? filtered : filtered.slice(0, maxItems);
  const count = displayMarkets.length;
  const totalCount = filtered.length;

  const sourceCounts = {
    polymarket: markets.filter(m => m.source === 'polymarket').length,
    kalshi: markets.filter(m => m.source === 'kalshi').length,
  };

  const marketsBody = (
    <>
      <MarketsToolbar
        sourceFilter={sourceFilter}
        setSourceFilter={setSourceFilter}
        sortBy={sortBy}
        setSortBy={setSortBy}
      />

      {loading && totalCount === 0 && (
        <div className="im-empty">
          <div className="im-spinner" />
          Loading markets...
        </div>
      )}

      {error && !loading && totalCount === 0 && (
        <div className="im-empty">
          <span style={{ opacity: 0.6 }}>Markets unavailable</span>
          <button
            className="im-refresh-btn"
            onClick={refresh}
            style={{ width: 'auto', padding: '3px 10px', fontSize: '10px' }}
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !error && totalCount === 0 && (
        <div className="im-empty">No prediction markets found</div>
      )}

      {count > 0 && (
        <div className="im-list">
          {displayMarkets.map((market) => (
            <MarketCard key={market.id} market={market} />
          ))}
        </div>
      )}

      {lastUpdated && count > 0 && (
        <div className="im-footer">
          <span className="im-sources">
            {sourceCounts.polymarket > 0 && sourceCounts.kalshi > 0
              ? `Polymarket (${sourceCounts.polymarket}) + Kalshi (${sourceCounts.kalshi})`
              : sourceCounts.kalshi > 0 ? `Kalshi (${sourceCounts.kalshi})` : `Polymarket (${sourceCounts.polymarket})`}
          </span>
          <span className="im-updated">
            Updated {Math.round((Date.now() - lastUpdated.getTime()) / 60000)}m ago
          </span>
        </div>
      )}
    </>
  );

  return (
    <>
      <div className="im-container">
        <div
          className="im-header"
          role="button"
          tabIndex={0}
          onClick={() => setCollapsed(!collapsed)}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setCollapsed(!collapsed); }}
        >
          <div className="im-header-left">
            <svg className="im-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
            </svg>
            <span className="im-title">{title || 'Prediction Markets'}</span>
            {totalCount > 0 && <span className="im-count">{totalCount}</span>}
            {(totalCount > 0 || loading) && <span className="im-live-dot" title="Live — updates every 90s" />}
          </div>
          <div className="im-header-right">
            <button
              className="im-refresh-btn"
              onClick={(e) => { e.stopPropagation(); refresh(); }}
              disabled={loading}
              title="Refresh markets"
            >
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={loading ? 'im-spin' : ''}>
                <polyline points="23 4 23 10 17 10" />
                <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
              </svg>
            </button>
            <button
              className="im-popout-btn"
              onClick={(e) => { e.stopPropagation(); setPoppedOut(!poppedOut); }}
              title={poppedOut ? 'Dock markets' : 'Pop out markets'}
            >
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                {poppedOut ? (
                  <>
                    <polyline points="4 14 10 14 10 20" />
                    <polyline points="20 10 14 10 14 4" />
                    <line x1="14" y1="10" x2="21" y2="3" />
                    <line x1="3" y1="21" x2="10" y2="14" />
                  </>
                ) : (
                  <>
                    <polyline points="15 3 21 3 21 9" />
                    <polyline points="9 21 3 21 3 15" />
                    <line x1="21" y1="3" x2="14" y2="10" />
                    <line x1="3" y1="21" x2="10" y2="14" />
                  </>
                )}
              </svg>
            </button>
            <svg
              className={`im-chevron ${collapsed ? '' : 'im-chevron-open'}`}
              width="12" height="12"
              viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
              strokeLinecap="round" strokeLinejoin="round"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </div>
        </div>

        {!collapsed && !poppedOut && (
          <div className="im-body">
            {marketsBody}
          </div>
        )}

        {!collapsed && poppedOut && totalCount === 0 && !loading && (
          <div className="im-body">
            <div className="im-empty" style={{ padding: '10px 8px' }}>Popped out — click the popout icon to dock</div>
          </div>
        )}
      </div>

      {poppedOut && (
        <PopoutWindow title={title || 'Prediction Markets'} onClose={() => setPoppedOut(false)}>
          {marketsBody}
        </PopoutWindow>
      )}
    </>
  );
}
