import { useState } from 'react';
import './livefeed.css';

const LIVE_CHANNELS = [
  {
    id: 'bloomberg',
    label: 'Bloomberg TV',
    embedId: 'dp8PhLsUcFEkB',
    type: 'live',
  },
  {
    id: 'france24-en',
    label: 'France 24 (EN)',
    embedId: 'h3MuIUNCCzw',
    type: 'video',
  },
  {
    id: 'aljazeera',
    label: 'Al Jazeera',
    embedId: 'gCNeDWCI0vo',
    type: 'video',
  },
  {
    id: 'dw-news',
    label: 'DW News',
    embedId: 'GE_SfNVNyqk',
    type: 'video',
  },
  {
    id: 'sky-news',
    label: 'Sky News',
    embedId: 'w9aI8AmS_Eo',
    type: 'video',
  },
  {
    id: 'abc-news',
    label: 'ABC News',
    embedId: 'gCNeDWCI0vo',
    type: 'video',
  },
  {
    id: 'nhk-world',
    label: 'NHK World',
    embedId: 'f0lYkdAGbnc',
    type: 'video',
  },
  {
    id: 'india-today',
    label: 'India Today',
    embedId: 'Nq2wYlWFucg',
    type: 'video',
  },
];

function getEmbedUrl(channel) {
  if (channel.type === 'live') {
    return `https://www.youtube.com/embed/live_stream?channel=${channel.embedId}&autoplay=1&mute=1`;
  }
  return `https://www.youtube.com/embed/${channel.embedId}?autoplay=1&mute=1`;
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
