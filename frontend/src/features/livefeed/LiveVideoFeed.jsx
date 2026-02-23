import { useState } from 'react';
import './livefeed.css';

// Using YouTube channel IDs with the live_stream embed format.
// This always shows whatever is currently live on each channel,
// so embeds never go stale when a network starts a new stream.
const LIVE_CHANNELS = [
  {
    id: 'france24-en',
    label: 'France 24',
    channelId: 'UCQfwfsi5VrQ8yKZ-UWmAEFg',
  },
  {
    id: 'aljazeera',
    label: 'Al Jazeera',
    channelId: 'UCNye-wNBqNL5ZzHSJj3l8Bg',
  },
  {
    id: 'dw-news',
    label: 'DW News',
    channelId: 'UCknLrEdhRCp1aegoMqRaCZg',
  },
  {
    id: 'sky-news',
    label: 'Sky News',
    channelId: 'UCoMdktPbSTixAyNGwb-UYkQ',
  },
  {
    id: 'bloomberg',
    label: 'Bloomberg',
    channelId: 'UCUMZ7gohGMw76HZGOXQl_lg',
  },
  {
    id: 'wion',
    label: 'WION',
    channelId: 'UC_gUM8rL-Lrg6O3adPW9K1g',
  },
  {
    id: 'cna',
    label: 'CNA',
    channelId: 'UCo8bcnLyZH8tBIH9V1mLgqQ',
  },
  {
    id: 'nhk-world',
    label: 'NHK World',
    channelId: 'UCi6ECZPVR6pP1J66jx1PcCQ',
  },
  {
    id: 'nbc-news',
    label: 'NBC News',
    channelId: 'UCeY0bbntWzzVIaj2z3QCkBg',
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

export default function LiveVideoFeed({ onClose }) {
  const [activeChannel, setActiveChannel] = useState(LIVE_CHANNELS[0]);

  return (
    <div className="lvf-panel">
      <div className="lvf-header">
        <div className="lvf-header-left">
          <span className="lvf-live-dot" />
          <span className="lvf-title">Live Feed</span>
        </div>
        <button
          type="button"
          className="lvf-close"
          onClick={onClose}
          aria-label="Close live feed"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      <div className="lvf-video-wrap">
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
    </div>
  );
}
