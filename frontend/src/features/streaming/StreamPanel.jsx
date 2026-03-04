import { useState, useRef, useCallback, useEffect } from 'react';
import './streampanel.css';

const YOUTUBE_CHANNELS = [
  { id: 'aljazeera', label: 'Al Jazeera', channelId: 'UCNye-wNBqNL5ZzHSJj3l8Bg' },
  { id: 'france24-en', label: 'France 24', channelId: 'UCQfwfsi5VrQ8yKZ-UWmAEFg' },
  { id: 'sky-news', label: 'Sky News', channelId: 'UCoMdktPbSTixAyNGwb-UYkQ' },
  { id: 'dw-news', label: 'DW News', channelId: 'UCknLrEdhRCp1aegoMqRaCZg' },
  { id: 'wion', label: 'WION', channelId: 'UC_gUM8rL-Lrg6O3adPW9K1g' },
  { id: 'abc-news', label: 'ABC News', channelId: 'UCBi2mrWuNuyYy4gbM6fU18Q' },
  { id: 'cbs-news', label: 'CBS News', channelId: 'UCgRvm1yLFoaQKhmaTqXk9SA' },
  { id: 'nbc-news', label: 'NBC News', channelId: 'UCeY0bbntWzzVIaj2z3QigXg' },
  { id: 'euronews', label: 'Euronews', channelId: 'UCSrZ3UV4jOidv8ppoVuvW9Q' },
  { id: 'cna', label: 'CNA', channelId: 'UCo8bcnLyZH8tBIH9V1mLgqQ' },
  { id: 'india-today', label: 'India Today', channelId: 'UCYPvAwZP8pZhSMW8qs7cVCw' },
];

const TWITCH_CHANNELS = [
  { id: 'wwlivecams', label: 'wwlivecams' },
  { id: 'Mezmorised', label: 'Mezmorised' },
  { id: 'agendafreetv', label: 'agendafreetv' },
];

const KICK_CHANNELS = [
  { id: 'wwlivecams', label: 'wwlivecams' },
  { id: 'agendafreetv', label: 'agendafreetv' },
];

const PLATFORMS = {
  youtube: { channels: YOUTUBE_CHANNELS, placeholder: 'YouTube channel ID...' },
  twitch: { channels: TWITCH_CHANNELS, placeholder: 'Twitch channel name...' },
  kick: { channels: KICK_CHANNELS, placeholder: 'Kick channel name...' },
};

function getEmbedUrl(platform, channel) {
  if (platform === 'youtube') {
    return `https://www.youtube.com/embed/live_stream?channel=${channel.channelId}&autoplay=1&mute=0`;
  }
  if (platform === 'twitch') {
    const parent = window.location.hostname || 'localhost';
    return `https://embed.twitch.tv/?channel=${channel.id}&parent=${parent}&muted=false&autoplay=true&layout=video`;
  }
  // kick
  return `https://player.kick.com/${channel.id}`;
}

const MIN_WIDTH = 300;
const MIN_HEIGHT = 220;

export default function StreamPanel({ onClose }) {
  const [platform, setPlatform] = useState('youtube');
  const channels = PLATFORMS[platform].channels;

  // Each platform remembers its own selected channel
  const [ytChannel, setYtChannel] = useState(YOUTUBE_CHANNELS[0]);
  const [twitchChannel, setTwitchChannel] = useState(TWITCH_CHANNELS[0]);
  const [kickChannel, setKickChannel] = useState(KICK_CHANNELS[0]);

  const channelMap = { youtube: ytChannel, twitch: twitchChannel, kick: kickChannel };
  const setterMap = { youtube: setYtChannel, twitch: setTwitchChannel, kick: setKickChannel };
  const activeChannel = channelMap[platform];
  const setActiveChannel = setterMap[platform];

  const [collapsed, setCollapsed] = useState(false);
  const [customChannel, setCustomChannel] = useState('');

  const [pos, setPos] = useState({ x: window.innerWidth - 480, y: 80 });
  const [size, setSize] = useState({ w: 440, h: 'auto' });

  const panelRef = useRef(null);
  const [interacting, setInteracting] = useState(false);

  // ─── Dragging ──────────────────────────────────────────
  const handleDragStart = useCallback((e) => {
    if (e.target.closest('button') || e.target.closest('input') || e.target.closest('.stp-resize-handle')) return;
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

      if (edges.includes('right')) newW = Math.max(MIN_WIDTH, startW + (ev.clientX - startX));
      if (edges.includes('left')) {
        const dx = ev.clientX - startX;
        newW = Math.max(MIN_WIDTH, startW - dx);
        if (newW > MIN_WIDTH) newX = startPos.x + dx;
      }
      if (edges.includes('bottom')) newH = Math.max(MIN_HEIGHT, startH + (ev.clientY - startY));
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
    const trimmed = customChannel.trim();
    if (!trimmed) return;
    if (platform === 'youtube') {
      setYtChannel({ id: trimmed, label: trimmed, channelId: trimmed });
    } else if (platform === 'twitch') {
      setTwitchChannel({ id: trimmed, label: trimmed });
    } else {
      setKickChannel({ id: trimmed, label: trimmed });
    }
    setCustomChannel('');
  };

  const embedUrl = getEmbedUrl(platform, activeChannel);

  const panelStyle = {
    left: pos.x,
    top: pos.y,
    width: size.w,
    ...(size.h !== 'auto' && !collapsed ? { height: size.h } : {}),
  };

  return (
    <div
      ref={panelRef}
      className={`stp-panel ${collapsed ? 'stp-collapsed' : ''} ${interacting ? 'stp-interacting' : ''}`}
      style={panelStyle}
    >
      {/* Resize handles */}
      {!collapsed && (
        <>
          <div className="stp-resize-handle stp-resize-n" onMouseDown={(e) => handleResizeStart(e, ['top'])} />
          <div className="stp-resize-handle stp-resize-s" onMouseDown={(e) => handleResizeStart(e, ['bottom'])} />
          <div className="stp-resize-handle stp-resize-e" onMouseDown={(e) => handleResizeStart(e, ['right'])} />
          <div className="stp-resize-handle stp-resize-w" onMouseDown={(e) => handleResizeStart(e, ['left'])} />
          <div className="stp-resize-handle stp-resize-ne" onMouseDown={(e) => handleResizeStart(e, ['top', 'right'])} />
          <div className="stp-resize-handle stp-resize-nw" onMouseDown={(e) => handleResizeStart(e, ['top', 'left'])} />
          <div className="stp-resize-handle stp-resize-se" onMouseDown={(e) => handleResizeStart(e, ['bottom', 'right'])} />
          <div className="stp-resize-handle stp-resize-sw" onMouseDown={(e) => handleResizeStart(e, ['bottom', 'left'])} />
        </>
      )}

      {/* Header — draggable */}
      <div className="stp-header" onMouseDown={handleDragStart}>
        <div className="stp-header-left">
          <span className="stp-live-dot" />
          <span className="stp-title">Streams</span>
          {collapsed && activeChannel && (
            <span className="stp-collapsed-label">— {activeChannel.label}</span>
          )}
        </div>
        <div className="stp-header-actions">
          <button
            type="button"
            className="stp-header-btn"
            onClick={() => setCollapsed(prev => !prev)}
            aria-label={collapsed ? 'Expand' : 'Collapse'}
            title={collapsed ? 'Expand' : 'Collapse'}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              {collapsed ? <polyline points="6 9 12 15 18 9" /> : <line x1="5" y1="12" x2="19" y2="12" />}
            </svg>
          </button>
          <button
            type="button"
            className="stp-header-btn"
            onClick={onClose}
            aria-label="Close streams"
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
          {/* Platform tabs — YouTube / Twitch / Kick */}
          <div className="stp-platform-tabs">
            <button
              type="button"
              className={`stp-platform-tab stp-tab-youtube ${platform === 'youtube' ? 'active' : ''}`}
              onClick={() => setPlatform('youtube')}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
              </svg>
              YouTube
            </button>
            <button
              type="button"
              className={`stp-platform-tab stp-tab-twitch ${platform === 'twitch' ? 'active' : ''}`}
              onClick={() => setPlatform('twitch')}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714z" />
              </svg>
              Twitch
            </button>
            <button
              type="button"
              className={`stp-platform-tab stp-tab-kick ${platform === 'kick' ? 'active' : ''}`}
              onClick={() => setPlatform('kick')}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M1.2 0h21.6C23.46 0 24 .54 24 1.2v21.6c0 .66-.54 1.2-1.2 1.2H1.2C.54 24 0 23.46 0 22.8V1.2C0 .54.54 0 1.2 0zm4.8 4.8v14.4h3.6v-4.5l1.8-1.8 3.6 6.3h4.2l-5.4-9 4.8-5.4H14.4l-4.8 5.4V4.8H6z" />
              </svg>
              Kick
            </button>
          </div>

          <div className="stp-video-wrap">
            {interacting && <div className="stp-iframe-shield" />}
            <iframe
              key={`${platform}-${activeChannel.id}`}
              className="stp-iframe"
              src={embedUrl}
              title={`${platform}: ${activeChannel.label}`}
              allow="autoplay; fullscreen; encrypted-media"
              allowFullScreen
              frameBorder="0"
            />
          </div>

          {/* Custom channel input */}
          <div className="stp-custom-channel">
            <input
              type="text"
              className="stp-custom-input"
              placeholder={PLATFORMS[platform].placeholder}
              value={customChannel}
              onChange={(e) => setCustomChannel(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCustomGo()}
            />
            <button type="button" className="stp-custom-go" onClick={handleCustomGo}>Go</button>
          </div>

          <div className="stp-channel-list">
            {channels.map((ch) => (
              <button
                key={ch.id}
                type="button"
                className={`stp-channel ${activeChannel.id === ch.id ? 'active' : ''}`}
                onClick={() => setActiveChannel(ch)}
              >
                <span className="stp-channel-dot" />
                {ch.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
