import { useState, useRef, useCallback, useEffect } from 'react';
import './twitchstream.css';

const TWITCH_CHANNELS = [
  { id: 'hasanabi', label: 'HasanAbi' },
  { id: 'moistcr1tikal', label: 'moistcr1tikal' },
  { id: 'piratesoftware', label: 'PirateSoftware' },
  { id: 'kaicenat', label: 'Kai Cenat' },
  { id: 'ironmouse', label: 'ironmouse' },
  { id: 'xqc', label: 'xQc' },
  { id: 'taikibot', label: 'Taiki' },
  { id: 'shroud', label: 'shroud' },
];

function getTwitchEmbedUrl(channel) {
  const parent = window.location.hostname || 'localhost';
  return `https://embed.twitch.tv/?channel=${channel.id}&parent=${parent}&muted=false&autoplay=true&layout=video`;
}

const MIN_WIDTH = 300;
const MIN_HEIGHT = 220;

export default function TwitchStream({ onClose }) {
  const [activeChannel, setActiveChannel] = useState(TWITCH_CHANNELS[0]);
  const [collapsed, setCollapsed] = useState(false);
  const [customChannel, setCustomChannel] = useState('');

  const [pos, setPos] = useState({ x: window.innerWidth - 480, y: 80 });
  const [size, setSize] = useState({ w: 440, h: 'auto' });

  const panelRef = useRef(null);
  const [interacting, setInteracting] = useState(false);

  // ─── Dragging ──────────────────────────────────────────
  const handleDragStart = useCallback((e) => {
    if (e.target.closest('button') || e.target.closest('input') || e.target.closest('.tws-resize-handle')) return;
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
    const startW = panel ? panel.offsetWidth : 440;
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

  const handleCustomGo = () => {
    const trimmed = customChannel.trim().toLowerCase();
    if (!trimmed) return;
    setActiveChannel({ id: trimmed, label: trimmed });
  };

  const panelStyle = {
    left: pos.x,
    top: pos.y,
    width: size.w,
    ...(size.h !== 'auto' && !collapsed ? { height: size.h } : {}),
  };

  return (
    <div
      ref={panelRef}
      className={`tws-panel ${collapsed ? 'tws-collapsed' : ''} ${interacting ? 'tws-interacting' : ''}`}
      style={panelStyle}
    >
      {/* Resize handles */}
      {!collapsed && (
        <>
          <div className="tws-resize-handle tws-resize-n" onMouseDown={(e) => handleResizeStart(e, ['top'])} />
          <div className="tws-resize-handle tws-resize-s" onMouseDown={(e) => handleResizeStart(e, ['bottom'])} />
          <div className="tws-resize-handle tws-resize-e" onMouseDown={(e) => handleResizeStart(e, ['right'])} />
          <div className="tws-resize-handle tws-resize-w" onMouseDown={(e) => handleResizeStart(e, ['left'])} />
          <div className="tws-resize-handle tws-resize-ne" onMouseDown={(e) => handleResizeStart(e, ['top', 'right'])} />
          <div className="tws-resize-handle tws-resize-nw" onMouseDown={(e) => handleResizeStart(e, ['top', 'left'])} />
          <div className="tws-resize-handle tws-resize-se" onMouseDown={(e) => handleResizeStart(e, ['bottom', 'right'])} />
          <div className="tws-resize-handle tws-resize-sw" onMouseDown={(e) => handleResizeStart(e, ['bottom', 'left'])} />
        </>
      )}

      {/* Header — draggable */}
      <div className="tws-header" onMouseDown={handleDragStart}>
        <div className="tws-header-left">
          <span className="tws-twitch-icon">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714z" />
            </svg>
          </span>
          <span className="tws-title">Twitch</span>
          {collapsed && activeChannel && (
            <span className="tws-collapsed-label">— {activeChannel.label}</span>
          )}
        </div>
        <div className="tws-header-actions">
          <button
            type="button"
            className="tws-header-btn"
            onClick={() => setCollapsed(prev => !prev)}
            aria-label={collapsed ? 'Expand twitch stream' : 'Collapse twitch stream'}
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
            className="tws-header-btn"
            onClick={onClose}
            aria-label="Close twitch stream"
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
          <div className="tws-video-wrap">
            {interacting && <div className="tws-iframe-shield" />}
            <iframe
              key={activeChannel.id}
              className="tws-iframe"
              src={getTwitchEmbedUrl(activeChannel)}
              title={`Twitch: ${activeChannel.label}`}
              allow="autoplay; fullscreen"
              allowFullScreen
              frameBorder="0"
            />
          </div>

          {/* Custom channel input */}
          <div className="tws-custom-channel">
            <input
              type="text"
              className="tws-custom-input"
              placeholder="Enter channel name..."
              value={customChannel}
              onChange={(e) => setCustomChannel(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCustomGo()}
            />
            <button type="button" className="tws-custom-go" onClick={handleCustomGo}>
              Go
            </button>
          </div>

          <div className="tws-channel-list">
            {TWITCH_CHANNELS.map((ch) => (
              <button
                key={ch.id}
                type="button"
                className={`tws-channel ${activeChannel.id === ch.id ? 'active' : ''}`}
                onClick={() => setActiveChannel(ch)}
              >
                <span className="tws-channel-dot" />
                {ch.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
