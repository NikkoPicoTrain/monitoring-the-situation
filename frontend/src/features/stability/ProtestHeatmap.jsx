/**
 * ProtestHeatmap — MapLibre heatmap layer showing protest / unrest intensity
 * Renders as a glowing heat overlay on the globe with clickable markers
 * that show country details, intensity, and live GDELT news articles.
 */

import { useState, useMemo, useCallback, memo } from 'react';
import { Source, Layer, Marker } from '@vis.gl/react-maplibre';

// Convert ISO alpha-2 → flag emoji
function countryFlag(code) {
  if (!code || code.length !== 2) return '';
  return String.fromCodePoint(
    ...code.toUpperCase().split('').map((c) => 0x1F1E6 + c.charCodeAt(0) - 65)
  );
}

// Protest type labels
const TYPE_LABELS = {
  protest: 'Protest',
  resistance: 'Resistance',
  unrest: 'Civil Unrest',
};

// Intensity color scale
function intensityColor(val) {
  if (val >= 8) return '#ff2222';
  if (val >= 6) return '#ff6600';
  if (val >= 4) return '#ffaa00';
  return '#ffd700';
}

function intensityLabel(val) {
  if (val >= 8) return 'CRITICAL';
  if (val >= 6) return 'HIGH';
  if (val >= 4) return 'ELEVATED';
  return 'LOW';
}

// Format a date for display, showing how fresh data is
function formatFreshness(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (isNaN(d)) return null;
  const diffMs = Date.now() - d.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

/* ─── Protest Popup ─── */
function ProtestPopup({ protest, onClose }) {
  const flag = countryFlag(protest.code);
  const intensity = protest.intensity || protest.count || 3;
  const color = intensityColor(intensity);
  const articles = protest.articles || [];
  const searchQuery = `${protest.country || protest.code} protest unrest ${new Date().getFullYear()}`;

  // Find the most recent article date as a freshness signal
  const newestArticleDate = articles.length > 0
    ? articles.reduce((latest, a) => {
        if (!a.date) return latest;
        const d = new Date(a.date);
        return d > latest ? d : latest;
      }, new Date(0))
    : null;
  const freshnessText = newestArticleDate && newestArticleDate.getTime() > 0
    ? formatFreshness(newestArticleDate)
    : null;

  return (
    <div className="protest-popup" onClick={(e) => e.stopPropagation()}>
      <div className="protest-popup-header">
        <div className="protest-popup-title-row">
          <span className="protest-popup-flag">{flag}</span>
          <span className="protest-popup-title">{protest.country || protest.code}</span>
          {protest.live ? (
            <span className="protest-popup-live-badge">LIVE</span>
          ) : (
            <span className="protest-popup-live-badge" style={{ background: 'rgba(150,150,150,0.2)', color: '#999' }}>BASELINE</span>
          )}
        </div>
        <button className="protest-popup-close" onClick={onClose}>✕</button>
      </div>

      <div className="protest-popup-badges">
        <span className="protest-popup-severity" style={{ background: color }}>
          {intensityLabel(intensity)}
        </span>
        <span className="protest-popup-type">
          {TYPE_LABELS[protest.type] || protest.type || 'Unrest'}
        </span>
        {freshnessText && (
          <span style={{ fontSize: '9px', opacity: 0.7, marginLeft: 4 }}>
            Latest: {freshnessText}
          </span>
        )}
      </div>

      <div className="protest-popup-body">
        {!protest.live && (
          <div style={{ fontSize: '9px', color: '#ff8c00', padding: '2px 0 4px', opacity: 0.8 }}>
            Static baseline data — live GDELT feed unavailable
          </div>
        )}
        <div className="protest-popup-desc">{protest.label}</div>

        {/* Intensity bar */}
        <div className="protest-popup-meter">
          <div className="protest-popup-meter-label">Intensity</div>
          <div className="protest-popup-meter-track">
            <div
              className="protest-popup-meter-fill"
              style={{ width: `${Math.min(100, (intensity / 10) * 100)}%`, background: color }}
            />
          </div>
          <div className="protest-popup-meter-val" style={{ color }}>{intensity}/10</div>
        </div>

        {/* GDELT article count if live */}
        {protest.live && protest.count && (
          <div className="protest-popup-stat">
            <span className="protest-popup-stat-key">GDELT Articles (30d)</span>
            <span className="protest-popup-stat-val" style={{ color: '#5baaff' }}>{protest.count}</span>
          </div>
        )}

        <div className="protest-popup-stat">
          <span className="protest-popup-stat-key">Coordinates</span>
          <span className="protest-popup-stat-val">{protest.lat?.toFixed(2)}°N, {protest.lon?.toFixed(2)}°E</span>
        </div>
      </div>

      {/* News articles from GDELT */}
      {articles.length > 0 && (
        <div className="protest-popup-articles">
          <div className="protest-popup-articles-title">Recent Coverage ({articles.length} source{articles.length !== 1 ? 's' : ''})</div>
          {articles.slice(0, 6).map((a, i) => (
            <a key={i} className="protest-popup-article" href={a.url} target="_blank" rel="noopener noreferrer">
              <span className="protest-popup-article-text">{a.title}</span>
              <span className="protest-popup-article-meta">
                {a.source && <span className="protest-popup-article-source">{a.source}</span>}
                {a.date && <span className="protest-popup-article-date">{new Date(a.date).toLocaleDateString()}</span>}
              </span>
            </a>
          ))}
        </div>
      )}

      <div className="protest-popup-footer">
        <a
          className="protest-popup-news-link"
          href={`https://news.google.com/search?q=${encodeURIComponent(searchQuery)}&hl=en`}
          target="_blank"
          rel="noopener noreferrer"
        >
          Google News &rarr;
        </a>
        <a
          className="protest-popup-news-link"
          href={`https://twitter.com/search?q=${encodeURIComponent(`${protest.country || protest.code} protest`)}&f=live`}
          target="_blank"
          rel="noopener noreferrer"
        >
          X/Twitter &rarr;
        </a>
        <span className="protest-popup-source">
          {protest.live ? 'GDELT (live 30d)' : 'Baseline OSINT'}
        </span>
      </div>
    </div>
  );
}

/* ─── Clickable Protest Marker ─── */
function ProtestMarker({ protest, showLabel, isSelected, onClick }) {
  const intensity = protest.intensity || protest.count || 3;
  const color = intensityColor(intensity);
  const isHigh = intensity >= 6;
  const isLive = !!protest.live;
  // Scale dot size with intensity: 14px at 1 → 28px at 10
  const dotSize = Math.round(14 + (intensity / 10) * 14);

  return (
    <div
      className={`protest-marker ${isHigh ? 'protest-marker--high' : ''}`}
      onClick={(e) => { e.stopPropagation(); onClick(protest); }}
    >
      <div
        className="protest-marker-dot"
        style={{
          width: dotSize,
          height: dotSize,
          background: color,
          boxShadow: `0 0 ${Math.round(dotSize * 0.5)}px ${color}88`,
          border: isLive ? 'none' : '1px dashed rgba(255,255,255,0.3)',
        }}
      >
        <span className="protest-marker-icon">{intensity >= 8 ? '!' : '•'}</span>
      </div>
      {showLabel && (
        <span className="protest-marker-label" style={{ color }}>
          {protest.label || protest.country}
        </span>
      )}
    </div>
  );
}

function ProtestHeatmap({ visible, protests = [], zoom = 2, isMarkerVisible, mapCenter, useGlobe, transparentGlobe }) {
  const [selectedProtest, setSelectedProtest] = useState(null);

  // Spread co-located markers so they don't stack on top of each other
  const spreadProtests = useMemo(() => {
    const items = protests.filter((p) => p.lat && p.lon);
    // Group by approximate location (within ~0.05 degree ≈ 5.5 km)
    const buckets = {};
    items.forEach((p) => {
      const key = `${Math.round(p.lat * 20)}:${Math.round(p.lon * 20)}`;
      (buckets[key] ||= []).push(p);
    });
    const result = [];
    const OFFSET = 0.35; // degrees offset — visible at typical zoom levels
    Object.values(buckets).forEach((group) => {
      if (group.length < 2) {
        result.push(...group);
        return;
      }
      const cx = group.reduce((s, p) => s + p.lat, 0) / group.length;
      const cy = group.reduce((s, p) => s + p.lon, 0) / group.length;
      const step = (2 * Math.PI) / group.length;
      group.forEach((p, i) => {
        result.push({
          ...p,
          lat: cx + OFFSET * Math.cos(step * i - Math.PI / 2),
          lon: cy + OFFSET * Math.sin(step * i - Math.PI / 2),
        });
      });
    });
    return result;
  }, [protests]);

  // Build GeoJSON only when protest data changes — MapLibre handles globe culling
  // for heatmap layers natively, so we don't need to rebuild on every pan.
  const geoJSON = useMemo(() => ({
    type: 'FeatureCollection',
    features: protests
      .filter((p) => p.lat && p.lon)
      .map((p) => ({
        type: 'Feature',
        properties: {
          intensity: p.intensity || p.count || 3,
          id: p.id,
          label: p.label || p.country,
        },
        geometry: {
          type: 'Point',
          coordinates: [p.lon, p.lat],
        },
      })),
  }), [protests]);

  const handleClick = useCallback((protest) => {
    setSelectedProtest((prev) => prev?.id === protest.id ? null : protest);
  }, []);

  const showLabels = zoom >= 3;
  const showMarkers = zoom >= 2;

  if (!visible) return null;

  return (
    <>
      <Source id="protest-heatmap" type="geojson" data={geoJSON}>
        {/* Heatmap layer — glowing red/orange */}
        <Layer
          id="protest-heat"
          type="heatmap"
          paint={{
            'heatmap-weight': ['interpolate', ['linear'], ['get', 'intensity'], 0, 0, 10, 1],
            'heatmap-intensity': ['interpolate', ['linear'], ['zoom'], 0, 0.6, 5, 1.2, 10, 2],
            'heatmap-color': [
              'interpolate', ['linear'], ['heatmap-density'],
              0, 'rgba(255,200,50,0)',
              0.15, 'rgba(255,180,0,0.25)',
              0.3, 'rgba(255,140,0,0.45)',
              0.5, 'rgba(255,80,0,0.6)',
              0.7, 'rgba(255,40,0,0.75)',
              0.9, 'rgba(220,0,0,0.85)',
              1, 'rgba(180,0,0,1)',
            ],
            'heatmap-radius': ['interpolate', ['linear'], ['zoom'], 0, 15, 3, 30, 6, 50, 10, 80],
            'heatmap-opacity': ['interpolate', ['linear'], ['zoom'], 0, 0.7, 8, 0.5, 14, 0.3],
          }}
        />
      </Source>

      {/* Clickable protest markers */}
      {showMarkers && spreadProtests
        .filter((p) => !isMarkerVisible || isMarkerVisible(p.lon, p.lat))
        .map((p) => (
          <Marker key={`pm-${p.id}`} longitude={p.lon} latitude={p.lat} anchor="center">
            <ProtestMarker
              protest={p}
              showLabel={showLabels}
              isSelected={selectedProtest?.id === p.id}
              onClick={handleClick}
            />
            {selectedProtest?.id === p.id && (
              <div className="protest-popup-anchor">
                <ProtestPopup protest={p} onClose={() => setSelectedProtest(null)} />
              </div>
            )}
          </Marker>
        ))}
    </>
  );
}

export default memo(ProtestHeatmap);
