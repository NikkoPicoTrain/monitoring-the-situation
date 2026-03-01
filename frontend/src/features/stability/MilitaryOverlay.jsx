/**
 * MilitaryOverlay — NATO APP-6 style map markers for military movement indicators,
 * US military installations, and US Carrier Strike Groups / fleet assets.
 *
 * CSGs have their own toggle and detailed popup showing full composition
 * (carrier, air wing squadrons, escort ships, etc.) sourced from USNI Fleet Tracker.
 */

import { useState, useMemo, useCallback, memo } from 'react';
import { Marker } from '@vis.gl/react-maplibre';
import { SEVERITY_COLORS, SEVERITY_LABELS, US_INSTALLATIONS, US_FLEET_ASSETS } from './stabilityData';

// ── Convert ISO alpha-2 → flag emoji ──
function countryFlag(code) {
  if (!code || code.length !== 2) return '';
  return String.fromCodePoint(
    ...code.toUpperCase().split('').map((c) => 0x1F1E6 + c.charCodeAt(0) - 65)
  );
}

// ── NATO APP-6 force type symbols ──
const NATO_SYMBOLS = {
  navy:        '⚓',
  army:        '╳',
  air:         '✈',
  missile:     '⬆',
  mixed:       '╬',
  militia:     '‡',
  coast_guard: '⚓',
  special:     '↯',
  // US installation types
  air_base:    '✈',
  naval_base:  '⚓',
  army_base:   '╳',
  joint_base:  '╬',
  intel:       '◉',
  logistics:   '▣',
  csl:         '◇',
  // Fleet asset types
  csg:         '⬡',  // Carrier Strike Group
  arg:         '⬢',  // Amphibious Ready Group
  ssgn:        '◈',  // Guided-missile submarine
  btf:         '✦',  // Bomber Task Force
};

// ── Movement type descriptions ──
const MOVEMENT_TYPES = {
  naval_patrol:  'Active Naval Patrol',
  buildup:       'Force Buildup',
  deployment:    'Troop Deployment',
  missile_test:  'Missile Activity',
  proxy:         'Proxy Force Movement',
  exercise:      'Military Exercise',
};

// ── Affiliation colors (which side) ──
const AFFILIATION_COLORS = {
  CN: { bg: '#8B0000', border: '#ff4444' },
  RU: { bg: '#8B0000', border: '#ff6b6b' },
  KP: { bg: '#8B0000', border: '#ff4444' },
  IR: { bg: '#8B0000', border: '#ff6b6b' },
  // NATO / Western
  US: { bg: '#003078', border: '#5baaff' },
  GB: { bg: '#003078', border: '#5baaff' },
  FR: { bg: '#003078', border: '#5baaff' },
  PL: { bg: '#003078', border: '#5baaff' },
  JP: { bg: '#003078', border: '#5baaff' },
  KR: { bg: '#003078', border: '#5baaff' },
  PH: { bg: '#003078', border: '#5baaff' },
  // Neutral / Other
  IN: { bg: '#2a4a2a', border: '#88cc88' },
  ET: { bg: '#2a4a2a', border: '#88cc88' },
  IQ: { bg: '#4a3a2a', border: '#ddaa55' },
  YE: { bg: '#4a3a2a', border: '#ddaa55' },
};
const DEFAULT_AFF = { bg: '#2a2a2a', border: '#999' };

const ZOOM_SHOW = 2;
const ZOOM_LABELS = 3;

// ── Status colors ──
const STATUS_COLORS = {
  'Deployed': '#22cc66',
  'Forward Deployed (FDNF)': '#5baaff',
  'In Port': '#999',
  'In Port / Maintenance': '#666',
  'Maintenance (RCOH)': '#ff6600',
  'Patrol (est.)': '#aa88ff',
  'Rotational': '#ddaa55',
};

// ── News search helper ──
function buildNewsSearchUrl(query) {
  return `https://news.google.com/search?q=${encodeURIComponent(query)}&hl=en`;
}

// ── CSG/Fleet Detail Popup ──
function CSGPopup({ item, onClose }) {
  const flag = countryFlag(item.code);
  const statusColor = STATUS_COLORS[item.status] || '#999';
  const searchQuery = `${item.name || ''} US Navy`;
  const hasArticles = item.articles?.length > 0;

  return (
    <div className="mil-popup mil-popup--csg" onClick={(e) => e.stopPropagation()}>
      <div className="mil-popup-header">
        <div className="mil-popup-title-row">
          <span className="mil-popup-flag">{flag}</span>
          <span className="mil-popup-title">{item.name}</span>
        </div>
        <button className="mil-popup-close" onClick={onClose}>✕</button>
      </div>

      {/* Status + Type badge */}
      <div className="csg-popup-badges">
        <span className="csg-popup-status" style={{ background: statusColor }}>
          {item.status}
        </span>
        <span className="mil-popup-base-type">{item.type}</span>
      </div>

      <div className="mil-popup-body">
        {/* Region */}
        {item.region && (
          <div className="mil-popup-row">
            <span className="mil-popup-key">Region</span>
            <span className="mil-popup-val">{item.region}</span>
          </div>
        )}

        {/* Hull */}
        {item.hull && (
          <div className="mil-popup-row">
            <span className="mil-popup-key">Hull</span>
            <span className="mil-popup-val">{item.hull}</span>
          </div>
        )}

        {/* COCOM */}
        {item.cocom && (
          <div className="mil-popup-row">
            <span className="mil-popup-key">COCOM</span>
            <span className="mil-popup-val">{item.cocom}</span>
          </div>
        )}

        {/* Homeport */}
        {item.homeport && (
          <div className="mil-popup-row">
            <span className="mil-popup-key">Homeport</span>
            <span className="mil-popup-val">{item.homeport}</span>
          </div>
        )}

        {/* Deployed since */}
        {item.deployedSince && (
          <div className="mil-popup-row">
            <span className="mil-popup-key">Deployed</span>
            <span className="mil-popup-val">{item.deployedSince}</span>
          </div>
        )}

        {/* Personnel */}
        {item.personnel && (
          <div className="mil-popup-row">
            <span className="mil-popup-key">Personnel</span>
            <span className="mil-popup-val">~{item.personnel.toLocaleString()}</span>
          </div>
        )}

        {/* DESRON */}
        {item.desron && (
          <div className="mil-popup-row">
            <span className="mil-popup-key">DESRON</span>
            <span className="mil-popup-val">{item.desron}</span>
          </div>
        )}

        {/* Carrier info */}
        {item.carrier && (
          <div className="csg-popup-section">
            <div className="csg-popup-section-title">Carrier</div>
            <div className="csg-popup-ship">
              <span className="csg-popup-ship-name">{item.carrier.name}</span>
              <span className="csg-popup-ship-hull">{item.carrier.hull}</span>
              <span className="csg-popup-ship-detail">{item.carrier.class} ({item.carrier.displacement})</span>
            </div>
          </div>
        )}

        {/* Escort ships */}
        {item.escorts?.length > 0 && (
          <div className="csg-popup-section">
            <div className="csg-popup-section-title">Escort Ships ({item.escorts.length})</div>
            {item.escorts.map((ship, i) => (
              <div key={i} className="csg-popup-ship">
                <span className="csg-popup-ship-name">{ship.name}</span>
                <span className="csg-popup-ship-hull">{ship.hull}</span>
                <span className="csg-popup-ship-detail">{ship.type}</span>
              </div>
            ))}
          </div>
        )}

        {/* Composition (for ARGs, SSGNs) */}
        {item.composition?.length > 0 && !item.carrier && (
          <div className="csg-popup-section">
            <div className="csg-popup-section-title">Composition ({item.composition.length})</div>
            {item.composition.map((ship, i) => (
              <div key={i} className="csg-popup-ship">
                <span className="csg-popup-ship-name">{ship.name}</span>
                <span className="csg-popup-ship-hull">{ship.hull}</span>
                <span className="csg-popup-ship-detail">{ship.type}</span>
              </div>
            ))}
          </div>
        )}

        {/* Embarked unit (for ARGs) */}
        {item.embarkedUnit && (
          <div className="mil-popup-row">
            <span className="mil-popup-key">Embarked</span>
            <span className="mil-popup-val">{item.embarkedUnit}</span>
          </div>
        )}

        {/* Air Wing */}
        {item.airWing && (
          <div className="csg-popup-section">
            <div className="csg-popup-section-title">
              {item.airWing.name} ({item.airWing.totalAircraft} aircraft)
            </div>
            <div className="csg-popup-squadrons">
              {item.airWing.squadrons.map((sq, i) => (
                <div key={i} className="csg-popup-squadron">
                  <div className="csg-popup-sq-top">
                    <span className="csg-popup-sq-desig">{sq.designation}</span>
                    <span className="csg-popup-sq-nick">"{sq.nickname}"</span>
                  </div>
                  <div className="csg-popup-sq-bottom">
                    <span className="csg-popup-sq-aircraft">{sq.aircraft}</span>
                    <span className="csg-popup-sq-role">{sq.role}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Position source */}
        {item.positionSource && (
          <div className="mil-popup-row">
            <span className="mil-popup-key">Position</span>
            <span className="mil-popup-val" style={{ color: item.positionSource === 'GDELT' ? '#5baaff' : '#999' }}>
              {item.positionSource === 'GDELT' ? 'Updated from news reports' : 'Baseline estimate'}
            </span>
          </div>
        )}

        {/* Coordinates */}
        <div className="mil-popup-row">
          <span className="mil-popup-key">Coordinates</span>
          <span className="mil-popup-val mil-popup-coords">
            {item.lat?.toFixed(2)}°N, {item.lon?.toFixed(2)}°E
          </span>
        </div>
      </div>

      {/* Articles from GDELT (live data) */}
      {hasArticles && (
        <div className="mil-popup-articles">
          <div className="mil-popup-articles-title">Recent OSINT</div>
          {item.articles.slice(0, 4).map((a, i) => (
            <a key={i} className="mil-popup-article" href={a.url} target="_blank" rel="noopener noreferrer">
              {a.title}
            </a>
          ))}
        </div>
      )}

      <div className="mil-popup-footer">
        <a
          className="mil-popup-news-link"
          href={buildNewsSearchUrl(searchQuery)}
          target="_blank"
          rel="noopener noreferrer"
        >
          Search latest news
        </a>
        {item.sourceUrl ? (
          <a
            className="mil-popup-source mil-popup-source-link"
            href={item.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            {item.source || 'USNI News Fleet Tracker'}
          </a>
        ) : (
          <span className="mil-popup-source">
            {item.source || 'OSINT / GDELT Fleet Tracking'}
          </span>
        )}
      </div>
    </div>
  );
}

// ── Format freshness ──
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

// ── Installation / generic Detail Popup ──
function MilPopup({ item, isBase, onClose }) {
  const flag = countryFlag(item.code || item.countryCode);
  const color = SEVERITY_COLORS[item.severity] || '#999';
  const hasArticles = item.articles?.length > 0;
  const searchQuery = isBase
    ? `${item.name || ''} military`
    : `${item.country || ''} military ${(item.label || '').split(' ').slice(0, 3).join(' ')}`;

  // Latest article freshness
  const newestDate = hasArticles
    ? item.articles.reduce((latest, a) => {
        if (!a.date) return latest;
        const d = new Date(a.date);
        return d > latest ? d : latest;
      }, new Date(0))
    : null;
  const freshnessText = newestDate && newestDate.getTime() > 0 ? formatFreshness(newestDate) : null;

  return (
    <div className="mil-popup" onClick={(e) => e.stopPropagation()}>
      <div className="mil-popup-header">
        <div className="mil-popup-title-row">
          <span className="mil-popup-flag">{flag}</span>
          <span className="mil-popup-title">{isBase ? item.name : item.country}</span>
          {item.live ? (
            <span className="mil-popup-live-badge">LIVE</span>
          ) : !isBase && (
            <span className="mil-popup-live-badge" style={{ background: 'rgba(150,150,150,0.2)', color: '#999' }}>BASELINE</span>
          )}
        </div>
        <button className="mil-popup-close" onClick={onClose}>✕</button>
      </div>

      {!isBase && item.severity && (
        <span className="mil-popup-severity" style={{ background: color }}>
          {SEVERITY_LABELS[item.severity] || item.severity}
        </span>
      )}

      {isBase && item.type && (
        <span className="mil-popup-base-type">{item.type}</span>
      )}

      <div className="mil-popup-body">
        {!isBase && !item.live && (
          <div style={{ fontSize: '9px', color: '#ff8c00', padding: '2px 0 4px', opacity: 0.8 }}>
            Static baseline data — live GDELT feed unavailable
          </div>
        )}
        {freshnessText && (
          <div style={{ fontSize: '9px', opacity: 0.6, padding: '0 0 4px' }}>
            Latest article: {freshnessText}
          </div>
        )}

        <div className="mil-popup-row">
          <span className="mil-popup-key">
            {isBase ? 'Installation' : 'Activity'}
          </span>
          <span className="mil-popup-val">{item.label || item.description}</span>
        </div>

        {!isBase && item.force && (
          <div className="mil-popup-row">
            <span className="mil-popup-key">Force Type</span>
            <span className="mil-popup-val" style={{ textTransform: 'capitalize' }}>
              {item.force.replace(/_/g, ' ')}
            </span>
          </div>
        )}

        {!isBase && item.type && (
          <div className="mil-popup-row">
            <span className="mil-popup-key">Movement</span>
            <span className="mil-popup-val">
              {MOVEMENT_TYPES[item.type] || item.type.replace(/_/g, ' ')}
            </span>
          </div>
        )}

        {!isBase && item.live && item.gdeltArticleCount > 0 && (
          <div className="mil-popup-row">
            <span className="mil-popup-key">GDELT Articles (30d)</span>
            <span className="mil-popup-val" style={{ color: '#5baaff' }}>{item.gdeltArticleCount}</span>
          </div>
        )}

        {!isBase && item.live && item.ucdpEventCount > 0 && (
          <div className="mil-popup-row">
            <span className="mil-popup-key">UCDP Conflict Events</span>
            <span className="mil-popup-val" style={{ color: '#ff6b6b' }}>{item.ucdpEventCount}</span>
          </div>
        )}

        {!isBase && item.live && item.totalFatalities > 0 && (
          <div className="mil-popup-row">
            <span className="mil-popup-key">Fatalities (UCDP)</span>
            <span className="mil-popup-val" style={{ color: '#ff4444' }}>{item.totalFatalities}</span>
          </div>
        )}

        {isBase && item.branch && (
          <div className="mil-popup-row">
            <span className="mil-popup-key">Branch</span>
            <span className="mil-popup-val">{item.branch}</span>
          </div>
        )}

        {isBase && item.hull && (
          <div className="mil-popup-row">
            <span className="mil-popup-key">Hull</span>
            <span className="mil-popup-val">{item.hull}</span>
          </div>
        )}

        {isBase && item.cocom && (
          <div className="mil-popup-row">
            <span className="mil-popup-key">COCOM</span>
            <span className="mil-popup-val">{item.cocom}</span>
          </div>
        )}

        {isBase && item.personnel && (
          <div className="mil-popup-row">
            <span className="mil-popup-key">Personnel</span>
            <span className="mil-popup-val">~{item.personnel.toLocaleString()}</span>
          </div>
        )}

        <div className="mil-popup-row">
          <span className="mil-popup-key">Coordinates</span>
          <span className="mil-popup-val mil-popup-coords">
            {item.lat?.toFixed(2)}°N, {item.lon?.toFixed(2)}°E
          </span>
        </div>
      </div>

      {/* UCDP conflict events (structured data) */}
      {!isBase && item.events?.length > 0 && (
        <div className="mil-popup-articles">
          <div className="mil-popup-articles-title">Conflict Events (UCDP)</div>
          {item.events.slice(0, 5).map((evt, i) => (
            <div key={i} className="mil-popup-ucdp-event">
              <div className="mil-popup-ucdp-date">{evt.date}</div>
              <div className="mil-popup-ucdp-detail">
                <span className="mil-popup-ucdp-type">{evt.type}</span>
                {evt.deaths > 0 && <span className="mil-popup-ucdp-deaths">{evt.deaths} killed</span>}
              </div>
              <div className="mil-popup-ucdp-actors">
                {evt.sideA}{evt.sideB ? ` vs ${evt.sideB}` : ''}
              </div>
              {evt.location && <div className="mil-popup-ucdp-loc">{evt.location}</div>}
            </div>
          ))}
        </div>
      )}

      {/* Articles from GDELT (live data) */}
      {hasArticles && (
        <div className="mil-popup-articles">
          <div className="mil-popup-articles-title">Recent OSINT</div>
          {item.articles.slice(0, 4).map((a, i) => (
            <a key={i} className="mil-popup-article" href={a.url} target="_blank" rel="noopener noreferrer">
              {a.title}
            </a>
          ))}
        </div>
      )}

      <div className="mil-popup-footer">
        <a
          className="mil-popup-news-link"
          href={buildNewsSearchUrl(searchQuery)}
          target="_blank"
          rel="noopener noreferrer"
        >
          Search latest news
        </a>
        <span className="mil-popup-source">
          {isBase
            ? 'Public OSINT / DOD'
            : (item.live
              ? (item.dataSource === 'UCDP+GDELT' ? 'UCDP + GDELT (live)' : 'GDELT (live 30d)')
              : 'Baseline OSINT')}
        </span>
      </div>
    </div>
  );
}

// ── NATO Unit Symbol ──
function NatoMilSymbol({ item, showLabel, onClick, isBase, isCSG }) {
  const aff = AFFILIATION_COLORS[item.code || item.countryCode] || DEFAULT_AFF;
  const sevColor = isBase ? aff.border : (SEVERITY_COLORS[item.severity] || '#999');
  const symbol = isBase
    ? (NATO_SYMBOLS[item.milType] || '★')
    : (NATO_SYMBOLS[item.force] || '╳');
  const flag = countryFlag(item.code || item.countryCode);
  const isPulsing = !isBase && (item.severity === 'critical' || item.severity === 'high');
  const isDeployed = isCSG && (item.status === 'Deployed' || item.status === 'Forward Deployed (FDNF)');
  const isBaseline = !isBase && !isCSG && !item.live;

  return (
    <div
      className={`mil-nato ${isBase ? 'mil-nato--base' : ''} ${isPulsing ? 'mil-nato--pulse' : ''} ${isCSG ? 'mil-nato--csg' : ''} ${isBaseline ? 'mil-nato--baseline' : ''}`}
      onClick={(e) => { e.stopPropagation(); onClick?.(item); }}
    >
      {/* Severity / type pip above the box */}
      {!isBase && !isCSG && item.severity && (
        <div className="mil-nato-pip" style={{ color: sevColor }}>
          {SEVERITY_LABELS[item.severity]?.[0] || ''}
        </div>
      )}
      {isBase && !isCSG && (
        <div className="mil-nato-pip mil-nato-pip--base">★</div>
      )}
      {isCSG && (
        <div className="mil-nato-pip mil-nato-pip--base" style={{ color: isDeployed ? '#22cc66' : '#5baaff' }}>
          {isDeployed ? '●' : '⬟'}
        </div>
      )}

      {/* The NATO rectangle */}
      <div className="mil-nato-row">
        <div
          className={`mil-nato-box ${isCSG ? 'mil-nato-box--csg' : ''}`}
          style={{
            '--nato-bg': isCSG ? '#002050' : aff.bg,
            '--nato-border': isCSG ? (isDeployed ? '#22cc66' : '#5baaff') : (isBase ? aff.border : sevColor),
          }}
        >
          {isPulsing && <span className="mil-nato-pulse-ring" style={{ borderColor: sevColor }} />}
          <span className="mil-nato-icon">{symbol}</span>
        </div>
        <span className="mil-nato-flag">{flag}</span>
      </div>

      {/* Label below */}
      {showLabel && (
        <span className="mil-nato-label" style={{ color: isCSG ? (isDeployed ? '#22cc66' : '#5baaff') : (isBase ? aff.border : sevColor) }}>
          {isBase || isCSG ? item.name : (item.label?.split(' ').slice(0, 4).join(' ') || item.country)}
        </span>
      )}
    </div>
  );
}

function MilitaryOverlay({ visible, indicators = [], zoom = 2, showBases = true, showCSGs = false, isMarkerVisible, fleetPositions }) {
  const [selectedItem, setSelectedItem] = useState(null);
  const [selectedType, setSelectedType] = useState(null); // 'indicator' | 'base' | 'csg'

  const showMarkers = zoom >= ZOOM_SHOW;
  const showLabels = zoom >= ZOOM_LABELS;

  const handleClick = useCallback((item, type) => {
    setSelectedItem((prev) => prev?.id === item.id ? null : item);
    setSelectedType(type);
  }, []);

  const clearSelection = useCallback(() => setSelectedItem(null), []);

  // Merge baseline fleet assets with live GDELT position overrides,
  // then spread co-located markers so they don't stack on top of each other.
  const allFleet = useMemo(() => {
    if (!showCSGs) return [];
    const fm = fleetPositions || {};
    const merged = US_FLEET_ASSETS.map((asset) => {
      const live = fm[asset.id];
      if (!live) return { ...asset, positionSource: 'Baseline' };
      return {
        ...asset,
        lat: live.lat,
        lon: live.lon,
        positionSource: 'GDELT',
        articles: live.articles || asset.articles,
        label: live.region ? `${asset.label} (Reported: ${live.region})` : asset.label,
      };
    });

    // Group by approximate location (within ~0.1 degree ≈ 11 km)
    const buckets = {};
    merged.forEach((a) => {
      const key = `${Math.round(a.lat * 10)}:${Math.round(a.lon * 10)}`;
      (buckets[key] ||= []).push(a);
    });

    // Spread co-located markers in a circle
    const OFFSET = 0.6; // degrees offset (~66 km — visible at low zoom)
    Object.values(buckets).forEach((group) => {
      if (group.length < 2) return;
      const cx = group.reduce((s, a) => s + a.lat, 0) / group.length;
      const cy = group.reduce((s, a) => s + a.lon, 0) / group.length;
      const step = (2 * Math.PI) / group.length;
      group.forEach((a, i) => {
        a.lat = cx + OFFSET * Math.cos(step * i - Math.PI / 2);
        a.lon = cy + OFFSET * Math.sin(step * i - Math.PI / 2);
      });
    });

    return merged;
  }, [showCSGs, fleetPositions]);

  if (!visible || !showMarkers) return null;

  const bases = showBases ? US_INSTALLATIONS : [];

  return (
    <>
      {/* Military movement indicators */}
      {indicators
        .filter((m) => m.lat && m.lon && (!isMarkerVisible || isMarkerVisible(m.lon, m.lat)))
        .map((item) => (
          <Marker key={item.id} longitude={item.lon} latitude={item.lat} anchor="center">
            <NatoMilSymbol
              item={item}
              showLabel={showLabels}
              onClick={(it) => handleClick(it, 'indicator')}
            />
            {selectedItem?.id === item.id && selectedType === 'indicator' && (
              <div className="mil-popup-anchor">
                <MilPopup item={item} isBase={false} onClose={clearSelection} />
              </div>
            )}
          </Marker>
        ))}

      {/* US military installations */}
      {bases
        .filter((b) => b.lat && b.lon && (!isMarkerVisible || isMarkerVisible(b.lon, b.lat)))
        .map((base) => (
          <Marker key={base.id} longitude={base.lon} latitude={base.lat} anchor="center">
            <NatoMilSymbol
              item={base}
              isBase={true}
              showLabel={showLabels}
              onClick={(it) => handleClick(it, 'base')}
            />
            {selectedItem?.id === base.id && selectedType === 'base' && (
              <div className="mil-popup-anchor">
                <MilPopup item={base} isBase={true} onClose={clearSelection} />
              </div>
            )}
          </Marker>
        ))}

      {/* US Fleet Assets (CSGs, ARGs, SSGNs, BTFs) — separate toggle */}
      {allFleet
        .filter((f) => f.lat && f.lon && (!isMarkerVisible || isMarkerVisible(f.lon, f.lat)))
        .map((asset) => (
          <Marker key={asset.id} longitude={asset.lon} latitude={asset.lat} anchor="center">
            <NatoMilSymbol
              item={asset}
              isBase={true}
              isCSG={true}
              showLabel={showLabels}
              onClick={(it) => handleClick(it, 'csg')}
            />
            {selectedItem?.id === asset.id && selectedType === 'csg' && (
              <div className="mil-popup-anchor">
                <CSGPopup item={asset} onClose={clearSelection} />
              </div>
            )}
          </Marker>
        ))}
    </>
  );
}

export default memo(MilitaryOverlay);
