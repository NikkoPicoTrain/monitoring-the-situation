import { useState, useRef, useCallback, useEffect } from 'react';
import './livefeed.css';

const LIVE_CHANNELS = [
  {
    id: 'aljazeera',
    label: 'Al Jazeera',
    channelId: 'UCNye-wNBqNL5ZzHSJj3l8Bg',
  },
  {
    id: 'france24-en',
    label: 'France 24',
    channelId: 'UCQfwfsi5VrQ8yKZ-UWmAEFg',
  },
  {
    id: 'sky-news',
    label: 'Sky News',
    channelId: 'UCoMdktPbSTixAyNGwb-UYkQ',
  },
  {
    id: 'dw-news',
    label: 'DW News',
    channelId: 'UCknLrEdhRCp1aegoMqRaCZg',
  },
  {
    id: 'wion',
    label: 'WION',
    channelId: 'UC_gUM8rL-Lrg6O3adPW9K1g',
  },
  {
    id: 'abc-news',
    label: 'ABC News',
    channelId: 'UCBi2mrWuNuyYy4gbM6fU18Q',
  },
  {
    id: 'cbs-news',
    label: 'CBS News',
    channelId: 'UCgRvm1yLFoaQKhmaTqXk9SA',
  },
  {
    id: 'nbc-news',
    label: 'NBC News',
    channelId: 'UCeY0bbntWzzVIaj2z3QigXg',
  },
  {
    id: 'euronews',
    label: 'Euronews',
    channelId: 'UCSrZ3UV4jOidv8ppoVuvW9Q',
  },
  {
    id: 'cna',
    label: 'CNA',
    channelId: 'UCo8bcnLyZH8tBIH9V1mLgqQ',
  },
  {
    id: 'india-today',
    label: 'India Today',
    channelId: 'UCYPvAwZP8pZhSMW8qs7cVCw',
  },
];

function getEmbedUrl(channel) {
  return `https://www.youtube.com/embed/live_stream?channel=${channel.channelId}&autoplay=1&mute=1`;
}

const MIN_WIDTH = 300;
const MIN_HEIGHT = 220;

export default function LiveVideoFeed({ onClose }) {
  const [activeChannel, setActiveChannel] = useState(LIVE_CHANNELS[0]);
  const [collapsed, setCollapsed] = useState(false);

  // Position & size state
  const [pos, setPos] = useState({ x: window.innerWidth - 440, y: window.innerHeight - 420 });
  const [size, setSize] = useState({ w: 420, h: 'auto' });

  const panelRef = useRef(null);

  // Keep an iframe overlay active during drag/resize so mouse events aren't eaten
  const [interacting, setInteracting] = useState(false);

  // ─── Dragging ──────────────────────────────────────────
  const handleDragStart = useCallback((e) => {
    if (e.target.closest('button') || e.target.closest('input') || e.target.closest('.lvf-resize-handle')) return;
    e.preventDefault();
    const startX = e.clientX;
    const startY = e.clientY;
    const startPos = { ...pos };
    setInteracting(true);

    const onMove = (ev) => {
      setPos({
        x: Math.max(0, Math.min(window.innerWidth - 100, startPos.x + (ev.clientX - startX))),
        y: Math.max(0, Math.min(window.innerHeight - 40, startPos.y + (ev.clientY - startY))),
      });
    };
    const onUp = () => {
      setInteracting(false);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }, [pos]);

  // ─── Resizing from all edges/corners ──────────────────
  const handleResizeStart = useCallback((e, edges) => {
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX;
    const startY = e.clientY;
    const startPos = { ...pos };
    const panel = panelRef.current;
    const startW = panel ? panel.offsetWidth : 420;
    const startH = panel ? panel.offsetHeight : 360;
    setInteracting(true);

    const onMove = (ev) => {
      let newX = startPos.x;
      let newY = startPos.y;
      let newW = startW;
      let newH = startH;

      if (edges.includes('right')) {
        newW = Math.max(MIN_WIDTH, startW + (ev.clientX - startX));
      }
      if (edges.includes('left')) {
        const dx = ev.clientX - startX;
        newW = Math.max(MIN_WIDTH, startW - dx);
        if (newW > MIN_WIDTH) newX = startPos.x + dx;
      }
      if (edges.includes('bottom')) {
        newH = Math.max(MIN_HEIGHT, startH + (ev.clientY - startY));
      }
      if (edges.includes('top')) {
        const dy = ev.clientY - startY;
        newH = Math.max(MIN_HEIGHT, startH - dy);
        if (newH > MIN_HEIGHT) newY = startPos.y + dy;
      }

      setPos({ x: newX, y: newY });
      setSize({ w: newW, h: newH });
    };
    const onUp = () => {
      setInteracting(false);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }, [pos]);

  // Keep panel in viewport on window resize
  useEffect(() => {
    const onResize = () => {
      setPos(prev => ({
        x: Math.min(prev.x, window.innerWidth - 100),
        y: Math.min(prev.y, window.innerHeight - 40),
      }));
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const panelStyle = {
    left: pos.x,
    top: pos.y,
    width: size.w,
    ...(size.h !== 'auto' && !collapsed ? { height: size.h } : {}),
  };

  return (
    <div
      ref={panelRef}
      className={`lvf-panel ${collapsed ? 'lvf-collapsed' : ''} ${interacting ? 'lvf-interacting' : ''}`}
      style={panelStyle}
    >
      {/* Resize handles — all 8 directions */}
      {!collapsed && (
        <>
          <div className="lvf-resize-handle lvf-resize-n" onMouseDown={(e) => handleResizeStart(e, ['top'])} />
          <div className="lvf-resize-handle lvf-resize-s" onMouseDown={(e) => handleResizeStart(e, ['bottom'])} />
          <div className="lvf-resize-handle lvf-resize-e" onMouseDown={(e) => handleResizeStart(e, ['right'])} />
          <div className="lvf-resize-handle lvf-resize-w" onMouseDown={(e) => handleResizeStart(e, ['left'])} />
          <div className="lvf-resize-handle lvf-resize-ne" onMouseDown={(e) => handleResizeStart(e, ['top', 'right'])} />
          <div className="lvf-resize-handle lvf-resize-nw" onMouseDown={(e) => handleResizeStart(e, ['top', 'left'])} />
          <div className="lvf-resize-handle lvf-resize-se" onMouseDown={(e) => handleResizeStart(e, ['bottom', 'right'])} />
          <div className="lvf-resize-handle lvf-resize-sw" onMouseDown={(e) => handleResizeStart(e, ['bottom', 'left'])} />
        </>
      )}

      {/* Header — draggable */}
      <div className="lvf-header" onMouseDown={handleDragStart}>
        <div className="lvf-header-left">
          <span className="lvf-live-dot" />
          <span className="lvf-title">Live Feed</span>
          {collapsed && activeChannel && (
            <span className="lvf-collapsed-label">— {activeChannel.label}</span>
          )}
        </div>
        <div className="lvf-header-actions">
          <button
            type="button"
            className="lvf-header-btn"
            onClick={() => setCollapsed(prev => !prev)}
            aria-label={collapsed ? 'Expand live feed' : 'Collapse live feed'}
            title={collapsed ? 'Expand' : 'Collapse'}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              {collapsed ? (
                <polyline points="6 9 12 15 18 9" />
              ) : (
                <line x1="5" y1="12" x2="19" y2="12" />
              )}
            </svg>
          </button>
          <button
            type="button"
            className="lvf-header-btn"
            onClick={onClose}
            aria-label="Close live feed"
            title="Close"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      </div>

      {!collapsed && (
        <>
          <div className="lvf-video-wrap">
            {interacting && <div className="lvf-iframe-shield" />}
            <iframe
              key={activeChannel.id}
              className="lvf-iframe"
              src={getEmbedUrl(activeChannel)}
              title={activeChannel.label}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              frameBorder="0"
            />
          </div>

          <div className="lvf-channel-list">
            {LIVE_CHANNELS.map((ch) => (
              <button
                key={ch.id}
                type="button"
                className={`lvf-channel ${activeChannel.id === ch.id ? 'active' : ''}`}
                onClick={() => setActiveChannel(ch)}
              >
                <span className="lvf-channel-dot" />
                {ch.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
