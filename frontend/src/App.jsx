import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Map as MapGL, Source, Layer, Marker, NavigationControl } from '@vis.gl/react-maplibre';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { feature } from 'topojson-client';
import { geoCentroid } from 'd3-geo';
import worldData from 'world-atlas/countries-50m.json';
import usData from 'us-atlas/states-10m.json';
import cdData from './features/elections/congressional-districts.json';
import countries from 'world-countries';
import canadaProvinces from './canadaProvinces.json';
import CAPITAL_COORDS from './capitalCoords';
import US_STATE_INFO from './usStateInfo';
import CA_PROVINCE_INFO from './caProvinceInfo';
import POPULATION_POINTS from './populationData';
import { WATER_CANALS } from './waterFeatures';
import { useFeed } from './hooks/useFeed';
import { useFlights } from './hooks/useFlights';
import NewsFeed, { NewsItem } from './features/news/NewsFeed';
import { CountryPanel } from './features/country/CountryPanel';
import { useCountryPanel } from './features/country/useCountryPanel';
import { useWeather } from './hooks/useWeather';
import { useSevereWeather } from './hooks/useSevereWeather';
import { SevereWeatherPanel } from './features/severeWeather/SevereWeatherPanel';
import { TariffPanel } from './features/tariffs/TariffPanel';
import { getUniversalRate, getTariffColor, getTariffColorLight, TARIFF_LEGEND } from './features/tariffs/tariffData';
import { timeAgo } from './utils/time';
import { resolveDisplayName, isLegacyGuestName } from './utils/guestName';
import Navbar, { PagePanel } from './navbar/Navbar';
import { useStarfield } from './StarfieldCanvas';
import EarthOverlay from './EarthOverlay';
import { useSettings } from './hooks/useSettings';
import { getStoredTheme, applyTheme } from './themes/index.js';
import { useChat } from './hooks/useChat';
import { useAuth } from './hooks/useAuth';
import { clearChat, banUser, shadowbanUser, setUserRole, muteUser, adminDeleteUser, adminFilterWords, deleteMessage, listMutedUsers } from './firebase/firestore.js';
import ConflictOverlay from './features/conflicts/ConflictOverlay';
import ConflictHeatmap from './features/conflicts/ConflictHeatmap';
import ConflictPanel from './features/conflicts/ConflictPanel';
import { CONFLICT_SUMMARY, COAT_OF_ARMS } from './features/conflicts/conflictData';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfUse from './pages/TermsOfUse';
import GenericConflictOverlay from './features/conflicts/GenericConflictOverlay';
import GenericConflictPanel from './features/conflicts/GenericConflictPanel';
import * as iranIsraelData from './features/conflicts/iranIsraelData';
import { ElectionPanel } from './features/elections/ElectionPanel';
import { getElectionColor, getHouseColor, getDistrictColor, hasElectionRaces, RATING_COLORS, RATING_LABELS, PARTY_COLORS, HOUSE_FORECAST, HOUSE_DISTRICTS, FIPS_TO_STATE, STATE_ABBR_TO_NAME } from './features/elections/electionData';
import { useElectionLive } from './hooks/useElectionLive';
import WorldElectionPanel from './features/elections/WorldElectionPanel';
import { WORLD_ELECTIONS } from './features/elections/worldElectionData';
import ProtestHeatmap from './features/stability/ProtestHeatmap';
import MilitaryOverlay from './features/stability/MilitaryOverlay';
import StabilityPanel from './features/stability/StabilityPanel';
import { useStability } from './hooks/useStability';
import useConflictData from './hooks/useConflictData';
import useIranConflictData from './hooks/useIranConflictData';
import { generateTroopIcons } from './features/conflicts/troopIcons';

import { getCountryFillColor } from './features/country/countryColors';
import { WindowManagerProvider } from './hooks/useWindowManager.jsx';
import PanelWindow from './components/PanelWindow';
import MinimizedTray from './components/MinimizedTray';
import AccountPanel from './components/AccountPanel';
import GlobalStatusBar from './components/GlobalStatusBar';
import NewsTicker from './components/NewsTicker';
import { useDisasters } from './hooks/useDisasters';
import { useCyber } from './hooks/useCyber';
import { useHealth } from './hooks/useHealth';
import { useCommodities } from './hooks/useCommodities';
import { useShipping } from './hooks/useShipping';
import { useTension } from './hooks/useTension';
import { useBriefing } from './hooks/useBriefing';
import { useCountryRisk } from './hooks/useCountryRisk';
import { useRefugees } from './hooks/useRefugees';
import DisasterOverlay from './features/disasters/DisasterOverlay';
import { CyberPanel } from './features/cyber/CyberPanel';
import { HealthPanel } from './features/health/HealthPanel';
import { CommoditiesPanel } from './features/commodities/CommoditiesPanel';
import { RefugeePanel } from './features/refugees/RefugeePanel';
import { ShippingPanel } from './features/shipping/ShippingPanel';
import ShippingOverlay from './features/shipping/ShippingOverlay';
import { VesselOverlay } from './features/shipping/VesselOverlay';
import { VesselPopup } from './features/shipping/VesselPopup';
import { useVessels } from './hooks/useVessels';
import { FlightOverlay } from './features/flights/FlightOverlay';
import { RefugeeOverlay } from './features/refugees/RefugeeOverlay';
import { RiskOverlay } from './features/risk/RiskOverlay';
import { TensionPanel } from './features/tension/TensionPanel';
import { BriefingPanel } from './features/briefing/BriefingPanel';
import { CourtPanel } from './features/court/CourtPanel';
import { SanctionsPanel } from './features/sanctions/SanctionsPanel';
import { CountryRiskPanel } from './features/risk/CountryRiskPanel';
import { WatchlistPanel } from './features/watchlist/WatchlistPanel';
import { useCourt } from './hooks/useCourt';
import { useSanctions } from './hooks/useSanctions';
import { useNarrative } from './hooks/useNarrative';
import { useRegime } from './hooks/useRegime';
import { useAlliance } from './hooks/useAlliance';
import { useInfrastructure } from './hooks/useInfrastructure';
import { useDemographic } from './hooks/useDemographic';
import { useCredibility } from './hooks/useCredibility';
import { useLeadership } from './hooks/useLeadership';
import { NarrativePanel } from './features/narrative/NarrativePanel';
import { RegimePanel } from './features/regime/RegimePanel';
import { AlliancePanel } from './features/alliance/AlliancePanel';
import { InfrastructurePanel } from './features/infrastructure/InfrastructurePanel';
import { DemographicPanel } from './features/demographic/DemographicPanel';
import { CredibilityPanel } from './features/credibility/CredibilityPanel';
import { LeadershipPanel } from './features/leadership/LeadershipPanel';
import StreamPanel from './features/streaming/StreamPanel';
import { TimelineNavigator } from './components/TimelineNavigator';
import { useI18n } from './i18n/I18nContext';
import IN_STATE_INFO from './indiaStateInfo';
import RU_OBLAST_INFO from './ruOblastInfo';
import UK_NATION_INFO from './ukNationInfo';
import { useIndiaStates } from './hooks/useIndiaStates';
import { useRussianOblasts } from './hooks/useRussianOblasts';
import { useUKNations } from './hooks/useUKNations';
import { useMultiPanel } from './hooks/useMultiPanel';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { OnboardingTour } from './components/OnboardingTour';
import { FreshnessIndicator } from './components/FreshnessIndicator';
import { CommandPalette, PANEL_INDEX, CONFLICT_INDEX, COUNTRY_INDEX } from './components/CommandPalette';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ClimatePanel } from './features/climate/ClimatePanel';
import { NuclearPanel } from './features/nuclear/NuclearPanel';
import NuclearSimOverlay from './features/nuclear/NuclearSimOverlay';
import { calculateBlastZones } from './features/nuclear/blastCalc';
import { apiFetch } from './services/api.js';
import { AITechPanel } from './features/aitech/AITechPanel';
import { useClimate } from './hooks/useClimate';
import { useNuclear } from './hooks/useNuclear';
import { useAiTech } from './hooks/useAiTech';
import { useEarthquakes } from './hooks/useEarthquakes';
import { useEnergy } from './hooks/useEnergy';
import { useEdgar } from './hooks/useEdgar';
import { useFoodSecurity } from './hooks/useFoodSecurity';
import { EarthquakePanel } from './features/earthquakes/EarthquakePanel';
import EarthquakeOverlay from './features/earthquakes/EarthquakeOverlay';
import { EnergyPanel } from './features/energy/EnergyPanel';
import { EdgarPanel } from './features/edgar/EdgarPanel';
import { FoodSecurityPanel } from './features/food-security/FoodSecurityPanel';
import { useDeepLink } from './hooks/useDeepLink';
import { useNotifications } from './hooks/useNotifications';
import { useIsMobile } from './hooks/useIsMobile';

// Fix polygons for MapLibre rendering:
// 1. Clamp latitudes to ±85 (Mercator can't handle ±90)
// 2. Shift negative longitudes by +360 in rings that cross the antimeridian
function fixGeoJSON(geojson) {
  function fixRing(ring) {
    let crosses = false;
    for (let i = 1; i < ring.length; i++) {
      if (Math.abs(ring[i][0] - ring[i - 1][0]) > 180) { crosses = true; break; }
    }
    return ring.map(([lon, lat]) => [
      crosses && lon < 0 ? lon + 360 : lon,
      Math.max(-85, Math.min(85, lat)),
    ]);
  }
  function fixGeometry(geom) {
    if (geom.type === 'Polygon') {
      return { ...geom, coordinates: geom.coordinates.map(fixRing) };
    }
    if (geom.type === 'MultiPolygon') {
      return { ...geom, coordinates: geom.coordinates.map(poly => poly.map(fixRing)) };
    }
    return geom;
  }
  return geojson.map(f => ({ ...f, geometry: fixGeometry(f.geometry) }));
}

// Safe guard in case topojson fails to load
const GEO_FEATURES = fixGeoJSON(
  worldData?.objects?.countries
    ? feature(worldData, worldData.objects.countries).features
    : []
);
const US_STATE_FEATURES = usData?.objects?.states
  ? feature(usData, usData.objects.states).features
  : [];

// Congressional district features from Census Bureau TopoJSON
const CD_FEATURES = cdData?.objects?.districts
  ? feature(cdData, cdData.objects.districts).features
  : [];

const CA_PROVINCE_FEATURES = fixGeoJSON(canadaProvinces?.features || []);

// EU member state names as they appear in the TopoJSON world-atlas data
const EU_MEMBER_NAMES = new Set([
  'Austria', 'Belgium', 'Bulgaria', 'Croatia', 'Cyprus', 'Czechia', 'Czech Rep.',
  'Denmark', 'Estonia', 'Finland', 'France', 'Germany', 'Greece', 'Hungary',
  'Ireland', 'Italy', 'Latvia', 'Lithuania', 'Luxembourg', 'Malta', 'Netherlands',
  'Poland', 'Portugal', 'Romania', 'Slovakia', 'Slovenia', 'Spain', 'Sweden',
]);

// Pre-compute how many EU features exist so hover-all loops have a stable count
const EU_FEATURE_COUNT = GEO_FEATURES.filter((f) => EU_MEMBER_NAMES.has(f.properties?.name)).length;

const COUNTRIES_DATA = Array.isArray(countries)
  ? countries
  : (countries?.default && Array.isArray(countries.default) ? countries.default : []);

const COUNTRY_BY_CCN3 = new Map(
  (COUNTRIES_DATA || [])
    .filter((country) => country?.ccn3)
    .map((country) => [String(country.ccn3).padStart(3, '0'), country])
);

const CAPITAL_MARKERS = GEO_FEATURES.map((geo, idx) => {
  const ccn3 = String(geo.id).padStart(3, '0');
  const country = COUNTRY_BY_CCN3.get(ccn3);
  const capitalName = Array.isArray(country?.capital) ? country.capital[0] : country?.capital;
  if (!capitalName) return null;

  const coords = CAPITAL_COORDS[ccn3];
  let lat, lon;

  if (coords) {
    [lat, lon] = coords;
  } else {
    [lon, lat] = geoCentroid(geo);
  }

  if (!Number.isFinite(lon) || !Number.isFinite(lat)) return null;

  return {
    id: `capital-${geo.id || idx}`,
    name: capitalName,
    lon,
    lat,
  };
}).filter(Boolean);

// Build marker list for every country and US state
const COUNTRY_MARKERS = GEO_FEATURES.map((geo, idx) => {
  const ccn3 = String(geo.id).padStart(3, '0');
  const coords = CAPITAL_COORDS[ccn3];
  let lon, lat;
  if (coords) {
    [lat, lon] = coords;
  } else {
    [lon, lat] = geoCentroid(geo);
  }
  if (!Number.isFinite(lon) || !Number.isFinite(lat)) return null;
  return {
    id: geo.id || `country-${idx}`,
    name: geo.properties?.name || `Country ${idx}`,
    lon,
    lat,
    match: (geo.properties?.name || '').toLowerCase(),
    scope: 'country',
  };
}).filter(Boolean);

const STATE_MARKERS = US_STATE_FEATURES.map((geo, idx) => {
  const [lon, lat] = geoCentroid(geo);
  if (!Number.isFinite(lon) || !Number.isFinite(lat)) return null;
  return {
    id: `us-${geo.id || idx}`,
    name: geo.properties?.name || `State ${idx}`,
    lon,
    lat,
    match: (geo.properties?.name || '').toLowerCase(),
    scope: 'state',
  };
}).filter(Boolean);

const PROVINCE_MARKERS = CA_PROVINCE_FEATURES.map((geo, idx) => {
  const [lon, lat] = geoCentroid(geo);
  if (!Number.isFinite(lon) || !Number.isFinite(lat)) return null;
  return {
    id: `ca-${geo.id || idx}`,
    name: geo.properties?.name || `Province ${idx}`,
    lon,
    lat,
    match: (geo.properties?.name || '').toLowerCase(),
    scope: 'province',
  };
}).filter(Boolean);

const GEO_MARKERS = [...COUNTRY_MARKERS, ...STATE_MARKERS, ...PROVINCE_MARKERS];

// Pre-generate static GeoJSON data for MapLibre layers
// Build graticule manually — d3's geoGraticule generates latitude lines that
// span the full -180→180 longitude as single LineStrings, which MapLibre clips
// on globe projection. Splitting parallels into two halves fixes this.
const GRATICULE_GEOJSON = {
  type: 'FeatureCollection',
  features: [
    // Meridians (vertical lines) every 10° — from -85 to 85 latitude
    ...Array.from({ length: 36 }, (_, i) => {
      const lon = -180 + i * 10;
      return {
        type: 'Feature',
        properties: {},
        geometry: {
          type: 'LineString',
          coordinates: Array.from({ length: 171 }, (_, j) => [lon, -85 + j]),
        },
      };
    }),
    // Parallels (horizontal lines) every 10° — split into western and eastern halves
    ...Array.from({ length: 17 }, (_, i) => {
      const lat = -80 + i * 10;
      return [
        {
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'LineString',
            coordinates: Array.from({ length: 181 }, (_, j) => [-180 + j, lat]),
          },
        },
        {
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'LineString',
            coordinates: Array.from({ length: 181 }, (_, j) => [j, lat]),
          },
        },
      ];
    }).flat(),
  ],
};

const EQUATOR_GEOJSON = {
  type: 'Feature',
  properties: {},
  geometry: {
    type: 'LineString',
    coordinates: Array.from({ length: 361 }, (_, i) => [i - 180, 0]),
  },
};

// Compass crosshair: vertical line (prime meridian) + horizontal line (equator)
const COMPASS_LINES_GEOJSON = {
  type: 'FeatureCollection',
  features: [
    { type: 'Feature', properties: { axis: 'ns' }, geometry: { type: 'LineString', coordinates: [[0, -85], [0, 85]] } },
    { type: 'Feature', properties: { axis: 'ew' }, geometry: { type: 'LineString', coordinates: [[-180, 0], [180, 0]] } },
  ],
};

const TIMEZONE_LINES_GEOJSON = {
  type: 'FeatureCollection',
  features: [-180, -150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150].map(lon => ({
    type: 'Feature',
    properties: { lon, isPrimeMeridian: lon === 0 },
    geometry: {
      type: 'LineString',
      coordinates: [[lon, -85], [lon, 85]],
    },
  })),
};

// Ambiguous location names that are also common first names, words, or overlap
// with another region. Require these to appear as whole words with context.
const AMBIGUOUS_NAMES = new Set([
  'georgia', 'jordan', 'chad', 'niger', 'guinea', 'mali', 'ireland',
  'turkey', 'china', 'japan', 'india', 'france', 'brazil', 'cuba',
  'panama', 'monaco', 'malta', 'cyprus', 'togo', 'nauru', 'oman',
  'peru', 'fiji', 'laos', 'iran', 'iraq', 'israel', 'congo',
]);

// Words that commonly cause false-positive matches for country names.
// Maps country name (lowercase) → regex that EXCLUDES the match.
// If the exclusion regex matches the text, skip the country match.
const FALSE_POSITIVE_EXCLUSIONS = {
  'oman': /\b(woman|women|roman|ottoman|yeoman|omani(?:a)?s?\b(?!.*\b(?:muscat|sultan)))/i,
  'turkey': /\b(turkey(?:\s+(?:breast|leg|dinner|sandwich|recipe|thanksgiving|stuffing|cranberry|giblet|roast|carve)))/i,
  'iran': /\b(iran(?:ting|dom|ge|ium)|(?:(?:out)?ran|veteran|durango?))\b/i,
  'niger': /\b(nigeria)/i,
  'guinea': /\b(guinea\s+pig)/i,
  'chad': /\b(chad(?:\s+(?:smith|johnson|michael|ochocinco|kroeger)))/i,
  'jordan': /\b(michael\s+jordan|jordan(?:\s+(?:peele|peterson|spieth|brand|sneaker|shoe)))/i,
  'georgia': /\b(georgia(?:\s+(?:peach|bulldog|tech|o'keeffe)))/i,
  'mali': /\b(somali|animal|normal|anomal)/i,
  'cuba': /\b(cuba(?:\s+(?:gooding|libre)))/i,
  'panama': /\b(panama(?:\s+(?:hat|jack)))/i,
  'malta': /\b(malta(?:se))/i,
  'togo': /\b(togos|together)/i,
};

// Build a word-boundary regex for a name; uses \b for strict whole-word matching
function buildMatchRegex(name) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // Use strict word boundaries (\b) to prevent substring matches like Woman→Oman
  return new RegExp(`\\b${escaped}\\b`, 'i');
}

// Pre-compile the geographic context regex once (used inside deriveHotspots inner loop)
const GEO_CONTEXT_RE = /\b(government|president|prime\s+minister|minister|military|troops|war|conflict|crisis|protest|election|capital|border|region|province|state of|country|nation|attack|bomb|strike|sanction|embassy|diplomat|foreign|amid|unrest|ceasefire|treaty|nuclear|regime|coup|dictator|parliament|congress|senate|geopolitical|defense|army|navy|airforce|missile|terrorism|insurgent)\b/;

// Pre-build bucket templates once (avoid re-creating regex per call)
const BUCKET_TEMPLATES = GEO_MARKERS.map(marker => ({
  ...marker,
  regex: marker.match ? buildMatchRegex(marker.match) : null,
}));

function deriveHotspots(items) {
  const buckets = BUCKET_TEMPLATES.map(t => ({ ...t, items: [] }));

  // Pre-compute text + lowered text for each item once (avoids repeated string concat in inner loop)
  const itemTexts = items.map(item => {
    const text = `${item.title || ''} ${item.summary || ''} ${item.content || ''} ${item.sourceName || ''} ${item.source || ''}`;
    return { item, text, textLower: text.toLowerCase() };
  });

  for (const { item, text, textLower } of itemTexts) {
    for (const bucket of buckets) {
      if (!bucket.regex) continue;
      // Strict word-boundary match to avoid substring false positives
      if (!bucket.regex.test(text)) continue;

      // Check for known false-positive patterns (turkey recipes, Woman, etc.)
      const exclusion = FALSE_POSITIVE_EXCLUSIONS[bucket.match];
      if (exclusion && exclusion.test(text)) continue;

      // For ambiguous names, require at least one geographic context word nearby
      if (AMBIGUOUS_NAMES.has(bucket.match)) {
        if (!GEO_CONTEXT_RE.test(textLower)) continue;
      }
      bucket.items.push(item);
    }
  }

  // Require minimum 2 items for a hotspot to appear (reduces noise)
  return buckets
    .filter(bucket => bucket.items.length >= 2)
    .map(bucket => {
      const byType = {};
      bucket.items.forEach(entry => {
        byType[entry.contentType] = (byType[entry.contentType] || 0) + 1;
      });
      let mostRecentTs = 0;
      for (const item of bucket.items) {
        const ts = new Date(item.publishedAt).getTime();
        if (ts > mostRecentTs) mostRecentTs = ts;
      }
      return {
        ...bucket,
        count: bucket.items.length,
        byType,
        items: bucket.items.slice(0, 30),
        lastUpdated: new Date(mostRecentTs || 0),
      };
    })
    .sort((a, b) => b.count - a.count);
}

// Get current time for a UTC offset
function getCurrentTimeForOffset(offsetHours) {
  const now = new Date();
  const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
  const targetTime = new Date(utc + (3600000 * offsetHours));
  const hours = targetTime.getHours();
  const minutes = targetTime.getMinutes().toString().padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 || 12;
  return `${displayHours}:${minutes} ${ampm}`;
}

// Timezone info
const TIMEZONES = [
  { offset: -12, name: 'UTC-12', lon: -180 },
  { offset: -10, name: 'UTC-10', lon: -150 },
  { offset: -8, name: 'UTC-8', lon: -120 },
  { offset: -6, name: 'UTC-6', lon: -90 },
  { offset: -4, name: 'UTC-4', lon: -60 },
  { offset: -2, name: 'UTC-2', lon: -30 },
  { offset: 0, name: 'UTC', lon: 0 },
  { offset: 2, name: 'UTC+2', lon: 30 },
  { offset: 4, name: 'UTC+4', lon: 60 },
  { offset: 6, name: 'UTC+6', lon: 90 },
  { offset: 8, name: 'UTC+8', lon: 120 },
  { offset: 10, name: 'UTC+10', lon: 150 },
];

// Compact news item for sidebar

// Hotspot Popover Component
function HotspotPopover({ hotspot, position, onClose, onOpenInPanel, onPositionChange }) {
  const popoverRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target)) {
        onClose();
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [onClose]);

  const handleDragStart = (e) => {
    if (e.target.closest('button, a')) return;
    setIsDragging(true);
    setDragOffset({
      x: e.clientX - position.x,
      y: e.clientY - position.y
    });
  };

  const handleDragMove = (e) => {
    if (isDragging && onPositionChange) {
      onPositionChange({
        x: e.clientX - dragOffset.x,
        y: e.clientY - dragOffset.y
      });
    }
  };

  const handleDragEnd = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleDragMove);
      document.addEventListener('mouseup', handleDragEnd);
      return () => {
        document.removeEventListener('mousemove', handleDragMove);
        document.removeEventListener('mouseup', handleDragEnd);
      };
    }
  }, [isDragging, dragOffset]);

  if (!hotspot || !position) return null;

  const typeLabel = (t) => ({ article: 'news', rumor: 'rumor', tweet: 'twitter', reddit_post: 'reddit', flight: 'flights', stock: 'stocks' }[t] || t);

  return (
    <div
      ref={popoverRef}
      className="hs-popover"
      style={{
        position: 'absolute',
        left: position.x,
        top: position.y,
        zIndex: 1000,
        cursor: isDragging ? 'grabbing' : 'default'
      }}
      onMouseDown={handleDragStart}
    >
      <div className="hs-popover-inner">
        <div className="hs-popover-head" style={{ cursor: 'grab' }}>
          <div className="hs-popover-title-row">
            <h3 className="hs-popover-title">{hotspot.name}</h3>
            <span className="hs-popover-count">{hotspot.count}</span>
          </div>
          <button className="hs-popover-close" onClick={onClose} aria-label="Close">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
          </button>
        </div>
        {Object.keys(hotspot.byType).length > 1 && (
          <div className="hs-popover-tags">
            {Object.entries(hotspot.byType).sort((a,b) => b[1] - a[1]).map(([type, count]) => (
              <span key={type} className="hs-popover-tag">{count} {typeLabel(type)}</span>
            ))}
          </div>
        )}
        <div className="hs-popover-items">
          {hotspot.items.slice(0, 4).map((item, idx) => (
            <a key={item.id || idx} className="hs-popover-item" href={item.url} target="_blank" rel="noopener noreferrer">
              <span className="hs-popover-item-title">{item.title || 'Untitled'}</span>
              <span className="hs-popover-item-meta">{item.sourceName || item.source} &middot; {timeAgo(item.publishedAt)}</span>
            </a>
          ))}
        </div>
        {hotspot.items.length > 4 && (
          <button className="hs-popover-more" onClick={onOpenInPanel}>
            View all {hotspot.count} items
          </button>
        )}
      </div>
      <div className="hs-popover-arrow" />
    </div>
  );
}

// News Panel Component
function NewsPanel({ hotspot, position, onClose, onPositionChange }) {
  const panelRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [onClose]);

  const handleDragStart = (e) => {
    if (e.target.closest('button, a')) return;
    setIsDragging(true);
    setDragOffset({
      x: e.clientX - position.x,
      y: e.clientY - position.y
    });
  };

  const handleDragMove = (e) => {
    if (isDragging && onPositionChange) {
      onPositionChange({
        x: e.clientX - dragOffset.x,
        y: e.clientY - dragOffset.y
      });
    }
  };

  const handleDragEnd = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleDragMove);
      document.addEventListener('mouseup', handleDragEnd);
      return () => {
        document.removeEventListener('mousemove', handleDragMove);
        document.removeEventListener('mouseup', handleDragEnd);
      };
    }
  }, [isDragging, dragOffset]);

  if (!hotspot || !position) return null;

  return (
    <div
      ref={panelRef}
      className="hs-panel"
      style={{
        position: 'absolute',
        left: position.x,
        top: position.y,
        zIndex: 1001,
        cursor: isDragging ? 'grabbing' : 'default'
      }}
      onMouseDown={handleDragStart}
    >
      <div className="hs-panel-head" style={{ cursor: 'grab' }}>
        <div>
          <h3 className="hs-panel-title">{hotspot.name}</h3>
          <div className="hs-panel-subtitle">{hotspot.count} items</div>
        </div>
        <button className="hs-popover-close" onClick={onClose} aria-label="Close">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
        </button>
      </div>
      <div className="hs-panel-content">
        {hotspot.items.map((item, idx) => (
          <NewsItem key={item.id || idx} item={item} />
        ))}
      </div>
    </div>
  );
}

const THEMES = [
  { id: 'cyber-control-room', label: 'Cyber Control Room', swatch: '#00d4ff' },
  { id: 'dark-minimal', label: 'Obsidian', swatch: '#9060ff' },
  { id: 'light-analytic', label: 'Light Analytic', swatch: '#2060c0' },
  { id: 'dune', label: 'Dune', swatch: '#e0a020' },
  { id: 'ruby', label: 'Ruby', swatch: '#e03050' },
  { id: 'terra', label: 'Terra', swatch: '#30c050' },
  { id: 'amber', label: 'Amber', swatch: '#ff8c00' },
];

// Chat Panel Component (sidebar inline)
function ChatPanel({ chatId, onSignInClick }) {
  const { user, isAuthenticated, isAdmin, isMod, guestDisplayName } = useAuth();
  const { messages, loading, error, sending, send, cooldownLeft } = useChat(chatId || 'global');
  const [draft, setDraft] = useState('');
  const messagesEndRef = useRef(null);
  const [activeMenu, setActiveMenu] = useState(null);
  const [adminAction, setAdminAction] = useState(null);
  const [clearing, setClearing] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [adminFeedback, setAdminFeedback] = useState(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const [filterWords, setFilterWords] = useState([]);
  const [filterDraft, setFilterDraft] = useState('');
  const [filterLoading, setFilterLoading] = useState(false);
  const [mutedPanelOpen, setMutedPanelOpen] = useState(false);
  const [mutedUsers, setMutedUsers] = useState([]);
  const [mutedLoading, setMutedLoading] = useState(false);
  const [muteDuration, setMuteDuration] = useState(30);
  const [muteMenuFor, setMuteMenuFor] = useState(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!draft.trim() || sending || cooldownLeft > 0) return;
    const text = draft;
    setDraft('');
    await send(text);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Auto-dismiss admin feedback after 4 seconds
  useEffect(() => {
    if (!adminFeedback) return;
    const t = setTimeout(() => setAdminFeedback(null), 4000);
    return () => clearTimeout(t);
  }, [adminFeedback]);

  const showFeedback = (ok, msg) => setAdminFeedback({ ok, msg });

  const friendlyError = (err, fallback) => {
    const msg = err?.message || '';
    if (msg === 'INTERNAL' || err?.code === 'functions/internal') {
      return `${fallback} — deploy functions first: firebase deploy --only functions`;
    }
    if (msg === 'NOT_FOUND' || err?.code === 'functions/not-found') {
      return `${fallback} — function not found, redeploy functions`;
    }
    return msg || fallback;
  };

  const handleClearChat = async () => {
    if (!confirmClear) { setConfirmClear(true); return; }
    setClearing(true);
    try {
      const result = await clearChat({ chatId: chatId || 'global' });
      if (result.data?.success) {
        showFeedback(true, `Cleared ${result.data.deleted || 0} messages`);
      } else {
        showFeedback(false, result.data?.error || 'Clear failed');
      }
    } catch (err) {
      showFeedback(false, friendlyError(err, 'Clear failed'));
    } finally {
      setClearing(false);
      setConfirmClear(false);
    }
  };

  const handleAdminAction = async (action, targetUserId) => {
    // Delete requires a confirmation step
    if (action === 'delete_account' && confirmDelete !== targetUserId) {
      setConfirmDelete(targetUserId);
      return;
    }

    setAdminAction({ action, targetUserId });
    setActiveMenu(null);
    setConfirmDelete(null);
    try {
      let result;
      if (action === 'ban') {
        result = await banUser({ targetUserId, banned: true, reason: 'Banned by admin via chat' });
      } else if (action === 'shadowban') {
        result = await shadowbanUser({ targetUserId, shadowbanned: true, reason: 'Shadowbanned via chat' });
      } else if (action === 'make_mod') {
        result = await setUserRole({ targetUserId, role: 'mod' });
      } else if (action === 'make_admin') {
        result = await setUserRole({ targetUserId, role: 'admin' });
      } else if (action === 'demote') {
        result = await setUserRole({ targetUserId, role: 'user' });
      } else if (action === 'mute') {
        result = await muteUser({ targetUserId, muted: true, duration: 30, reason: 'Muted by admin via chat' });
      } else if (action === 'delete_account') {
        result = await adminDeleteUser({ targetUserId });
      }
      if (result?.data?.success) {
        showFeedback(true, result.data.message || `${action} succeeded`);
      } else {
        showFeedback(false, result?.data?.error || `${action} failed`);
      }
    } catch (err) {
      showFeedback(false, friendlyError(err, `${action} failed`));
    } finally {
      setAdminAction(null);
    }
  };

  const loadFilterWords = async () => {
    setFilterLoading(true);
    try {
      const result = await adminFilterWords({ action: 'list' });
      if (result.data?.success) setFilterWords(result.data.words || []);
    } catch (err) {
      showFeedback(false, friendlyError(err, 'Failed to load filters'));
    } finally {
      setFilterLoading(false);
    }
  };

  const handleAddFilter = async () => {
    if (!filterDraft.trim()) return;
    try {
      const result = await adminFilterWords({ action: 'add', word: filterDraft.trim() });
      if (result.data?.success) {
        setFilterWords(result.data.words || []);
        setFilterDraft('');
      } else {
        showFeedback(false, result.data?.error || 'Failed to add filter');
      }
    } catch (err) {
      showFeedback(false, friendlyError(err, 'Failed to add filter'));
    }
  };

  const handleRemoveFilter = async (word) => {
    try {
      const result = await adminFilterWords({ action: 'remove', word });
      if (result.data?.success) setFilterWords(result.data.words || []);
    } catch (err) {
      showFeedback(false, friendlyError(err, 'Failed to remove filter'));
    }
  };

  const handleToggleFilter = () => {
    const next = !filterOpen;
    setFilterOpen(next);
    if (next) loadFilterWords();
  };

  const handleDeleteMessage = async (messageId) => {
    try {
      const result = await deleteMessage({ chatId: chatId || 'global', messageId });
      if (result.data?.success) {
        showFeedback(true, 'Message deleted');
      } else {
        showFeedback(false, result.data?.error || 'Delete failed');
      }
    } catch (err) {
      showFeedback(false, friendlyError(err, 'Delete failed'));
    }
  };

  const loadMutedUsers = async () => {
    setMutedLoading(true);
    try {
      const result = await listMutedUsers({});
      if (result.data?.success) setMutedUsers(result.data.users || []);
    } catch (err) {
      showFeedback(false, friendlyError(err, 'Failed to load moderation list'));
    } finally {
      setMutedLoading(false);
    }
  };

  const handleToggleMutedPanel = () => {
    const next = !mutedPanelOpen;
    setMutedPanelOpen(next);
    if (next) loadMutedUsers();
  };

  const handleUnmute = async (targetUserId) => {
    try {
      const result = await muteUser({ targetUserId, muted: false });
      if (result.data?.success) {
        showFeedback(true, 'User unmuted');
        loadMutedUsers();
      } else {
        showFeedback(false, result.data?.error || 'Unmute failed');
      }
    } catch (err) {
      showFeedback(false, friendlyError(err, 'Unmute failed'));
    }
  };

  const handleUnban = async (targetUserId) => {
    try {
      const result = await banUser({ targetUserId, banned: false });
      if (result.data?.success) {
        showFeedback(true, 'User unbanned');
        loadMutedUsers();
      } else {
        showFeedback(false, result.data?.error || 'Unban failed');
      }
    } catch (err) {
      showFeedback(false, friendlyError(err, 'Unban failed'));
    }
  };

  const handleUnshadowban = async (targetUserId) => {
    try {
      const result = await shadowbanUser({ targetUserId, shadowbanned: false });
      if (result.data?.success) {
        showFeedback(true, 'Shadowban removed');
        loadMutedUsers();
      } else {
        showFeedback(false, result.data?.error || 'Unshadowban failed');
      }
    } catch (err) {
      showFeedback(false, friendlyError(err, 'Unshadowban failed'));
    }
  };

  const handleMuteWithDuration = async (targetUserId, duration) => {
    setActiveMenu(null);
    setMuteMenuFor(null);
    try {
      const result = await muteUser({ targetUserId, muted: true, duration, reason: 'Muted by admin via chat' });
      if (result.data?.success) {
        showFeedback(true, result.data.message || `Muted for ${duration} min`);
      } else {
        showFeedback(false, result.data?.error || 'Mute failed');
      }
    } catch (err) {
      showFeedback(false, friendlyError(err, 'Mute failed'));
    }
  };

  return (
    <div className="chat-panel">
      {/* Admin toolbar */}
      {isAdmin && (
        <div className="chat-admin-bar">
          <span className="chat-admin-badge">Admin</span>
          <button
            type="button"
            className={`chat-admin-btn ${confirmClear ? 'chat-admin-btn--confirm' : ''}`}
            onClick={handleClearChat}
            disabled={clearing}
            title="Delete all messages in this chat"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
            </svg>
            {clearing ? 'Clearing...' : confirmClear ? 'Confirm clear' : 'Clear chat'}
          </button>
          {confirmClear && !clearing && (
            <button
              type="button"
              className="chat-admin-btn"
              onClick={() => setConfirmClear(false)}
            >
              Cancel
            </button>
          )}
          <button
            type="button"
            className={`chat-admin-btn ${filterOpen ? 'chat-admin-btn--confirm' : ''}`}
            onClick={handleToggleFilter}
            title="Manage word filters"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
            </svg>
            Filters
          </button>
          <button
            type="button"
            className={`chat-admin-btn ${mutedPanelOpen ? 'chat-admin-btn--confirm' : ''}`}
            onClick={handleToggleMutedPanel}
            title="View muted/banned users"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4-4v2" /><circle cx="9" cy="7" r="4" /><line x1="23" y1="11" x2="17" y2="11" />
            </svg>
            Moderation
          </button>
        </div>
      )}

      {/* Filter words panel */}
      {filterOpen && isAdmin && (
        <div className="chat-filter-panel">
          <div className="chat-filter-input-row">
            <input
              type="text"
              className="chat-filter-input"
              placeholder="Add word to filter..."
              value={filterDraft}
              onChange={(e) => setFilterDraft(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleAddFilter(); }}
              maxLength={50}
            />
            <button type="button" className="chat-admin-btn" onClick={handleAddFilter} disabled={!filterDraft.trim()}>Add</button>
          </div>
          <div className="chat-filter-tags">
            {filterLoading && <span className="chat-filter-hint">Loading...</span>}
            {!filterLoading && filterWords.length === 0 && <span className="chat-filter-hint">No filter words set</span>}
            {filterWords.map((w) => (
              <span key={w} className="chat-filter-tag">
                {w}
                <button type="button" onClick={() => handleRemoveFilter(w)} title="Remove">&times;</button>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Muted/banned users panel */}
      {mutedPanelOpen && isAdmin && (
        <div className="chat-filter-panel chat-mod-panel">
          {mutedLoading && <span className="chat-filter-hint">Loading...</span>}
          {!mutedLoading && mutedUsers.length === 0 && <span className="chat-filter-hint">No muted, banned, or shadowbanned users</span>}
          {!mutedLoading && mutedUsers.map((u) => (
            <div key={`${u.uid}-${u.type}`} className="chat-mod-row">
              <span className="chat-mod-name">{u.display_name}</span>
              <span className={`chat-mod-type chat-mod-type--${u.type}`}>{u.type}</span>
              {u.type === 'muted' && u.muted_until && (
                <span className="chat-mod-detail">until {new Date(u.muted_until).toLocaleTimeString()}</span>
              )}
              <button
                type="button"
                className="chat-mod-action"
                onClick={() => {
                  if (u.type === 'muted') handleUnmute(u.uid);
                  else if (u.type === 'banned') handleUnban(u.uid);
                  else if (u.type === 'shadowbanned') handleUnshadowban(u.uid);
                }}
              >
                {u.type === 'muted' ? 'Unmute' : u.type === 'banned' ? 'Unban' : 'Unshadowban'}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Admin action feedback toast */}
      {adminFeedback && (
        <div className={`chat-admin-toast ${adminFeedback.ok ? 'chat-admin-toast--ok' : 'chat-admin-toast--err'}`}>
          {adminFeedback.msg}
        </div>
      )}

      <div className="chat-messages">
        {loading && messages.length === 0 && (
          <div className="chat-loading">Loading messages...</div>
        )}
        {error && (
          <div className="chat-error">{error}</div>
        )}
        {!loading && messages.length === 0 && !error && (
          <div className="chat-empty">{isAuthenticated ? 'No messages yet. Start the conversation!' : 'No messages yet.'}</div>
        )}
        {messages.map((msg) => {
          const isOwn = isAuthenticated && msg.sender_id === user?.uid;
          const canModerate = (isAdmin || isMod) && !isOwn && msg.sender_id !== '[deleted]';
          return (
            <div key={msg.id} className={`chat-msg ${isOwn ? 'chat-msg-own' : ''}`}>
              <div className="chat-msg-header">
                <span className="chat-msg-sender">
                  {resolveDisplayName(msg.sender_display_name, msg.sender_id) || (isOwn && guestDisplayName) || 'Anonymous'}
                  {isOwn ? ' (You)' : ''}
                  {msg.sender_role === 'admin' && (
                    <span className="chat-msg-admin-badge">admin</span>
                  )}
                  {msg.sender_role === 'mod' && (
                    <span className="chat-msg-mod-badge">mod</span>
                  )}
                  {(msg.sender_anonymous === true || isLegacyGuestName(msg.sender_display_name)) && (
                    <span className="chat-msg-anon-badge">anon</span>
                  )}
                </span>
                <span className="chat-msg-time">{msg.created_at ? new Date(msg.created_at).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : ''}</span>
                {/* Self-delete for own messages */}
                {isOwn && (
                  <button
                    type="button"
                    className="chat-msg-delete-btn"
                    onClick={() => handleDeleteMessage(msg.id)}
                    title="Delete message"
                  >
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                )}
                {canModerate && (
                  <span className="chat-msg-admin-wrap">
                    <button
                      type="button"
                      className="chat-msg-admin-btn"
                      onClick={() => { setActiveMenu(activeMenu === msg.id ? null : msg.id); setMuteMenuFor(null); }}
                      title="Moderation actions"
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="5" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="12" cy="19" r="1" />
                      </svg>
                    </button>
                    {activeMenu === msg.id && (
                      <div className="chat-msg-admin-menu">
                        <button type="button" className="chat-msg-admin-menu-danger" onClick={() => handleDeleteMessage(msg.id)}>Delete message</button>
                        {isAdmin && (
                          <>
                            <button type="button" onClick={() => handleAdminAction('make_mod', msg.sender_id)}>Set as Mod</button>
                            <button type="button" onClick={() => handleAdminAction('make_admin', msg.sender_id)}>Set as Admin</button>
                            <button type="button" onClick={() => handleAdminAction('demote', msg.sender_id)}>Set as User</button>
                          </>
                        )}
                        <button type="button" onClick={() => setMuteMenuFor(muteMenuFor === msg.id ? null : msg.id)}>
                          Mute...
                        </button>
                        {muteMenuFor === msg.id && (
                          <div className="chat-mute-durations">
                            {[5, 15, 30, 60, 1440].map((d) => (
                              <button key={d} type="button" onClick={() => handleMuteWithDuration(msg.sender_id, d)}>
                                {d < 60 ? `${d}m` : d === 60 ? '1h' : '24h'}
                              </button>
                            ))}
                            <div className="chat-mute-custom">
                              <input
                                type="number"
                                min="1"
                                max="10080"
                                value={muteDuration}
                                onChange={(e) => setMuteDuration(Number(e.target.value))}
                                className="chat-mute-input"
                                placeholder="min"
                              />
                              <button type="button" onClick={() => handleMuteWithDuration(msg.sender_id, muteDuration)}>Mute</button>
                            </div>
                          </div>
                        )}
                        <button type="button" onClick={() => handleAdminAction('shadowban', msg.sender_id)}>Shadowban</button>
                        {isAdmin && (
                          <>
                            <button type="button" className="chat-msg-admin-menu-danger" onClick={() => handleAdminAction('ban', msg.sender_id)}>Ban user</button>
                            <button type="button" className="chat-msg-admin-menu-danger" onClick={() => handleAdminAction('delete_account', msg.sender_id)}>
                              {confirmDelete === msg.sender_id ? 'Confirm delete?' : 'Delete account'}
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </span>
                )}
              </div>
              <div className="chat-msg-body">{msg.message}</div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>
      {isAuthenticated ? (
        <div className="chat-input-row">
          <input
            type="text"
            className="chat-input"
            placeholder={cooldownLeft > 0 ? `Wait ${cooldownLeft}s...` : 'Type a message...'}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={sending || cooldownLeft > 0}
            maxLength={250}
          />
          <button
            className={`chat-send-btn ${cooldownLeft > 0 ? 'chat-send-btn--cooldown' : ''}`}
            onClick={handleSend}
            disabled={sending || !draft.trim() || cooldownLeft > 0}
            aria-label={cooldownLeft > 0 ? `Wait ${cooldownLeft} seconds` : 'Send message'}
          >
            {cooldownLeft > 0 ? (
              <span className="chat-cooldown-num">{cooldownLeft}</span>
            ) : sending ? '...' : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            )}
          </button>
        </div>
      ) : (
        <button
          type="button"
          className="chat-readonly-bar"
          onClick={onSignInClick}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
          Sign in to chat
        </button>
      )}
    </div>
  );
}

function InfoTip({ tip }) {
  return (
    <span className="info-tip" data-tip={tip} onClick={e => { e.preventDefault(); e.stopPropagation(); }}>
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" />
      </svg>
    </span>
  );
}

const getInitialNavCollapsed = () => {
  if (typeof window === 'undefined') return false;
  const stored = window.localStorage.getItem('navCollapsed');
  if (stored === 'true' || stored === 'false') return stored === 'true';
  return window.innerWidth < 1100;
};

const VISUAL_LAYER_DEFAULTS = {
  atmosphere: false,
  earthGlow: true,
  contours: true,
  hillshade: true,
  heatmap: false,
  countryFill: true,
};

const getInitialVisualLayers = () => {
  if (typeof window === 'undefined') return VISUAL_LAYER_DEFAULTS;
  try {
    const stored = window.localStorage.getItem('visualLayers');
    if (stored) {
      const parsed = JSON.parse(stored);
      // Only restore known keys to avoid stale data from old schema
      const result = { ...VISUAL_LAYER_DEFAULTS };
      for (const key of Object.keys(VISUAL_LAYER_DEFAULTS)) {
        if (typeof parsed[key] === 'boolean') result[key] = parsed[key];
      }
      return result;
    }
  } catch {}
  return VISUAL_LAYER_DEFAULTS;
};

function App({ initialPath }) {
  const { user, profile, loading: authLoading, isAuthenticated } = useAuth();
  const { t, lang, setLang, languages: supportedLanguages } = useI18n();
  const isMobile = useIsMobile();

  // View state machine: 'world' | 'region' | 'hotspot'
  const [viewMode, setViewMode] = useState('world');
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [selectedHotspotId, setSelectedHotspotId] = useState(null);
  const [theme, setTheme] = useState(getStoredTheme);
  const [activePage, setActivePage] = useState(null);
  const [showPrivacy, setShowPrivacy] = useState(initialPath === '/privacy');
  const [showTerms, setShowTerms] = useState(initialPath === '/terms');
  const [showAccount, setShowAccount] = useState(false);
  const [navCollapsed, setNavCollapsed] = useState(getInitialNavCollapsed);

  // Settings persistence — restores theme/layout from Firestore after login.
  // onThemeRestored syncs the Firestore theme into local state without flicker.
  const { saveTheme, saveDashboardLayout, saveDesktopPreferences } = useSettings({
    onThemeRestored: (restoredTheme) => setTheme(restoredTheme),
  });

  // Country panel hook
  const {
    countryPanel,
    currencyData,
    currencyLoading,
    approvalData,
    approvalLoading,
    economicData,
    economicLoading,
    marketData,
    marketLoading,
    // US government data (auto-fetched when US panel is open)
    fredData: cpFredData,
    fredLoading: cpFredLoading,
    blsData: cpBlsData,
    blsLoading: cpBlsLoading,
    treasuryData: cpTreasuryData,
    treasuryLoading: cpTreasuryLoading,
    censusData: cpCensusData,
    censusLoading: cpCensusLoading,
    energyData: cpEnergyData,
    energyLoading: cpEnergyLoading,
    recessionData: cpRecessionData,
    recessionLoading: cpRecessionLoading,
    openCountryPanel,
    openStatePanel,
    openProvincePanel,
    openIndiaStatePanel,
    openRUOblastPanel,
    openUKNationPanel,
    openEUPanel,
    closeCountryPanel,
  } = useCountryPanel();

  // Temperature unit: 'F' (default) or 'C'
  const [tempUnit, setTempUnit] = useState('F');

  // Weather for the currently open country panel (fetches by capital city)
  const weatherCity = countryPanel.open ? countryPanel.data?.capital : null;
  const { weather: panelWeather, loading: panelWeatherLoading } = useWeather(weatherCity);

  // Sidebar state — start collapsed on mobile so the map is visible
  const [sidebarExpanded, setSidebarExpanded] = useState(() => !window.matchMedia('(max-width: 768px)').matches);
  const [sidebarWidth, setSidebarWidth] = useState(400);
  const [sidebarResizing, setSidebarResizing] = useState(false);
  const [sidebarTab, setSidebarTab] = useState('world');
  const [sidebarTabOrder, setSidebarTabOrder] = useState([
    { id: 'world', label: 'World' },
    { id: 'overlays', label: 'Overlays' },
    { id: 'sources', label: 'Sources' },
    { id: 'themes', label: 'Themes' },
    { id: 'settings', label: 'Settings' },
  ]);
  const [chatOpen, setChatOpen] = useState(false);

  // Auto-collapse sidebar when switching to mobile viewport
  useEffect(() => {
    if (isMobile) setSidebarExpanded(false);
  }, [isMobile]);

  const navbarRef = useRef(null);
  const dragTabRef = useRef(null);
  const handleSidebarResizeStart = useCallback((e) => {
    e.preventDefault();
    const startX = e.clientX;
    const startW = sidebarWidth;
    setSidebarResizing(true);
    const onMove = (ev) => {
      const newW = Math.max(280, Math.min(560, startW + (ev.clientX - startX)));
      setSidebarWidth(newW);
    };
    const onUp = () => {
      setSidebarResizing(false);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }, [sidebarWidth]);

  // Collapsible sidebar sections — all closed by default for a clean start
  const [openSections, setOpenSections] = useState(new Set());
  const [panelOpacity, setPanelOpacity] = useState(0.75);
  const [textSize, setTextSize] = useState('medium'); // 'small' | 'medium' | 'large'
  const [showNewsTicker, setShowNewsTicker] = useState(true);
  const [drawerStates, setDrawerStates] = useState({});
  const [minimizedDrawers, setMinimizedDrawers] = useState(new Set());
  const [drawerZ, setDrawerZ] = useState({});
  const drawerZCounter = useRef(10);
  const dragInfoRef = useRef(null);

  const toggleMinimize = useCallback((id) => {
    setMinimizedDrawers(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }, []);

  const bringDrawerToFront = useCallback((id) => {
    setDrawerZ(prev => ({ ...prev, [id]: drawerZCounter.current++ }));
  }, []);

  // Each drawer gets a unique position so they don't overlap
  const DRAWER_POSITIONS = {
    'live-data':    { top: 42, left: 12 },
    'us-politics':  { top: 42, left: 350 },
    'conflicts':    { top: 42, left: 690 },
    'intel':        { top: 260, left: 12 },
    'disasters':    { top: 260, left: 350 },
    'env-tech':     { top: 260, left: 690 },
    'trade':        { bottom: 80, left: 12 },
    'elections':    { bottom: 80, left: 350 },
    'geopolitical': { bottom: 80, left: 690 },
    'lifestyle':    { bottom: 300, left: 690 },
  };

  const toggleSection = (id) => {
    setOpenSections(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  // ─── Text Size ───
  useEffect(() => {
    document.documentElement.setAttribute('data-text-size', textSize);
  }, [textSize]);

  // ─── Drawer Drag & Resize ───
  const startDrawerDrag = useCallback((e, drawerId, action) => {
    e.preventDefault();
    e.stopPropagation();
    const el = e.target.closest('.snap-zone-drawer');
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const containerRect = mapContainerRef.current?.getBoundingClientRect() || { left: 0, top: 0 };
    dragInfoRef.current = {
      drawerId, action, el,
      startMouseX: e.clientX,
      startMouseY: e.clientY,
      startLeft: rect.left - containerRect.left,
      startTop: rect.top - containerRect.top,
      startW: rect.width,
      startH: rect.height,
      currentLeft: null, currentTop: null, currentW: null, currentH: null,
    };
    document.body.style.userSelect = 'none';
    document.body.style.cursor =
      action === 'move' ? 'grabbing' :
      action === 'nw' || action === 'se' ? (action === 'nw' ? 'nw-resize' : 'se-resize') :
      action === 'ne' || action === 'sw' ? (action === 'ne' ? 'ne-resize' : 'sw-resize') :
      action === 'n' || action === 's' ? 'ns-resize' : 'ew-resize';
  }, []);

  useEffect(() => {
    const onMove = (e) => {
      const d = dragInfoRef.current;
      if (!d) return;
      const dx = e.clientX - d.startMouseX;
      const dy = e.clientY - d.startMouseY;
      let l = d.startLeft, t = d.startTop, w = d.startW, h = d.startH;
      if (d.action === 'move') { l += dx; t += dy; }
      else {
        if (d.action.includes('e')) w = Math.max(200, d.startW + dx);
        if (d.action.includes('w')) { w = Math.max(200, d.startW - dx); l = d.startLeft + d.startW - w; }
        if (d.action.includes('s')) h = Math.max(80, d.startH + dy);
        if (d.action.includes('n')) { h = Math.max(80, d.startH - dy); t = d.startTop + d.startH - h; }
      }
      d.el.style.left = l + 'px';
      d.el.style.top = t + 'px';
      d.el.style.right = 'auto';
      d.el.style.bottom = 'auto';
      d.el.style.width = w + 'px';
      if (d.action !== 'move') { d.el.style.height = h + 'px'; d.el.style.maxHeight = 'none'; }
      d.currentLeft = l; d.currentTop = t; d.currentW = w;
      d.currentH = d.action !== 'move' ? h : null;
    };
    const onUp = () => {
      const d = dragInfoRef.current;
      if (!d) return;
      if (d.currentLeft != null) {
        setDrawerStates(prev => {
          const existing = prev[d.drawerId] || {};
          return {
            ...prev,
            [d.drawerId]: {
              x: d.currentLeft, y: d.currentTop,
              w: d.currentW ?? existing.w ?? d.startW,
              h: d.action === 'move' ? (existing.h ?? null) : (d.currentH ?? null),
            }
          };
        });
      }
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      dragInfoRef.current = null;
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
    return () => { document.removeEventListener('mousemove', onMove); document.removeEventListener('mouseup', onUp); };
  }, []);

  // ─── Preset Profiles ───
  // Wrap each preset apply() so auto-zoom effects (electionMode, conflictMode)
  // are suppressed during batch state changes from presets.
  const wrapPresetApply = (fn) => () => {
    presetApplyingRef.current = true;
    fn();
    // Clear after React batches the state updates (next microtask)
    Promise.resolve().then(() => { presetApplyingRef.current = false; });
  };

  const PRESETS = [
    {
      id: 'clean',
      label: 'Clean',
      desc: 'News + protests only',
      apply: wrapPresetApply(() => {
        setStabilityMode(true); setShowStabilityPanel(false); setShowProtestHeatmap(true);
        setShowMilitaryOverlay(false); setShowRefugeePanel(false);
        setConflictMode(false); setActiveConflicts({});
        setElectionMode(false); setShowTariffHeatmap(false); setShowUSBases(false);
        setShowBriefingPanel(false); setShowTensionPanel(false); setShowCountryRiskMode(false); setShowCountryRiskPanel(false); setShowNarrativePanel(false);
        setShowHealthPanel(false); setShowCyberPanel(false); setShowCourtPanel(false); setShowSanctionsPanel(false); setShowInfrastructurePanel(false); setShowNuclearPanel(false);
        setShowClimatePanel(false); setShowAiTechPanel(false);
        setShowCommoditiesPanel(false); setShowShippingMode(false); setShowShippingPanel(false);
        setShowWatchlistPanel(false); setShowDemographicPanel(false);
        setShowRegimePanel(false); setShowAlliancePanel(false); setShowLeadershipPanel(false); setShowTimeline(false);
        setShowSeverePanel(false);
        setShowEarthquakePanel(false); setShowEnergyPanel(false); setShowEdgarPanel(false); setShowFoodSecurityPanel(false);
        setOpenSections(new Set());
      }),
    },
    {
      id: 'conflict',
      label: 'Conflict',
      desc: 'Wars, military, tensions',
      apply: wrapPresetApply(() => {
        setStabilityMode(true); setShowProtestHeatmap(true); setShowMilitaryOverlay(true); setShowRefugeePanel(true);
        setConflictMode(true); setConflictShowTroops(true);
        setShowTensionPanel(true); setShowCountryRiskMode(true); setShowCountryRiskPanel(true); setShowNuclearPanel(true);
        setShowSanctionsPanel(true);
        setOpenSections(new Set(['live-data', 'conflicts', 'intel']));
      }),
    },
    {
      id: 'markets',
      label: 'Markets',
      desc: 'Trade, commodities, shipping, economics',
      apply: wrapPresetApply(() => {
        setShowTariffHeatmap(true); setShowCommoditiesPanel(true);
        setShowShippingMode(true); setShowShippingPanel(true);
        setShowSanctionsPanel(true);
        setShowEnergyPanel(true); setShowEdgarPanel(true);
        setConflictMode(false); setActiveConflicts({});
        setShowMilitaryOverlay(false);
        setOpenSections(new Set(['live-data', 'us-politics', 'trade']));
      }),
    },
    {
      id: 'everything',
      label: 'Everything',
      desc: 'All layers on',
      apply: wrapPresetApply(() => {
        setStabilityMode(true); setShowStabilityPanel(true); setShowProtestHeatmap(true); setShowMilitaryOverlay(true); setShowRefugeePanel(true);
        setConflictMode(true); setConflictShowTroops(true);
        setElectionMode(true); setShowTariffHeatmap(true); setShowUSBases(true);
        setShowBriefingPanel(true); setShowTensionPanel(true); setShowCountryRiskMode(true); setShowCountryRiskPanel(true); setShowNarrativePanel(true);
        setShowHealthPanel(true); setShowCyberPanel(true); setShowCourtPanel(true); setShowSanctionsPanel(true); setShowInfrastructurePanel(true); setShowNuclearPanel(true);
        setShowClimatePanel(true); setShowAiTechPanel(true);
        setShowCommoditiesPanel(true); setShowShippingMode(true); setShowShippingPanel(true);
        setShowWatchlistPanel(true); setShowDemographicPanel(true);
        setShowRegimePanel(true); setShowAlliancePanel(true); setShowLeadershipPanel(true);
        setShowSeverePanel(true); setEnabledLayers(prev => ({ ...prev, severeWeather: true }));
        setShowEarthquakePanel(true); setShowEnergyPanel(true); setShowEdgarPanel(true); setShowFoodSecurityPanel(true);
        setOpenSections(new Set(['live-data', 'us-politics', 'conflicts', 'intel', 'disasters', 'env-tech', 'trade', 'elections', 'geopolitical', 'lifestyle']));
      }),
    },
  ];

  const [showTimezones, setShowTimezones] = useState(false);
  // Tick counter to force timezone label re-renders every 30s
  const [, setTzTick] = useState(0);
  useEffect(() => {
    if (!showTimezones) return;
    const timer = setInterval(() => setTzTick(t => t + 1), 30000);
    return () => clearInterval(timer);
  }, [showTimezones]);
  const [selectedCapital, setSelectedCapital] = useState(null);
  const [useGlobe, setUseGlobe] = useState(() => !window.matchMedia('(max-width: 768px)').matches);
  const [miniGlobe, setMiniGlobe] = useState(false); // shrink globe to corner when country selected
  const [sidebarCountryView, setSidebarCountryView] = useState(null); // country name for sidebar country schematic view
  const [countryViewTab, setCountryViewTab] = useState('info'); // 'info' | 'overlays' | 'news'
  const [projectionTransition, setProjectionTransition] = useState(null); // null | 'to-2d' | 'to-3d'
  const [autoRotate, setAutoRotate] = useState(true);
  const [rotateSpeed, setRotateSpeed] = useState(0.06);
  const [rotateCCW, setRotateCCW] = useState(false);
  const [mapControlsCollapsed, setMapControlsCollapsed] = useState(false);
  const [mapControlsPos, setMapControlsPos] = useState(null); // null = default CSS position
  const mapControlsDragRef = useRef(null);
  const [holoMode, setHoloMode] = useState(true);
  const [transparentGlobe, setTransparentGlobe] = useState(false);
  const mapCenterRef = useRef({ lng: 0, lat: 20 });
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [musicVolume, setMusicVolume] = useState(0.5);
  const [streamOpen, setStreamOpen] = useState(false);
  const [visualLayers, setVisualLayers] = useState(getInitialVisualLayers);
  const [conflictMode, setConflictMode] = useState(false);
  const [conflictPanelOpen, setConflictPanelOpen] = useState(false);
  const [conflictShowTroops, setConflictShowTroops] = useState(false);
  const { frontline: conflictFrontline, hotspots: conflictHotspots, uaTroops: conflictUATroops } = useConflictData(conflictMode);
  // ─── Additional conflict modes ───
  const [activeConflicts, setActiveConflicts] = useState({});
  const [conflictPanels, setConflictPanels] = useState({});
  const [conflictTroops, setConflictTroops] = useState({});
  const [conflictLegends, setConflictLegends] = useState({});
  // ─── Iran conflict live data (GDELT events, FIRMS satellite hotspots, news) ───
  const { hotspots: iranHotspots, events: iranLiveEvents, news: iranLiveNews, dynamicStrikes: iranDynamicStrikes, lastUpdated: iranDataUpdated } = useIranConflictData(!!activeConflicts['iran-israel']);
  const ADDITIONAL_CONFLICTS = [
    { id: 'iran-israel', label: 'Iran War (Active)', data: iranIsraelData },
  ];

  // Map country names to conflict IDs for auto-toggle on country click
  const COUNTRY_CONFLICT_MAP = {
    'Ukraine': 'russia-ukraine',
    'Russia': 'russia-ukraine',
    'Iran': 'iran-israel',
    'Israel': 'iran-israel',
  };
  const [showUSStates, setShowUSStates] = useState(false);
  const [showCAProvinces, setShowCAProvinces] = useState(false);
  const [showINStates, setShowINStates] = useState(false);
  const [showRUOblasts, setShowRUOblasts] = useState(false);
  const [showUKNations, setShowUKNations] = useState(false);
  const [showEUCountries, setShowEUCountries] = useState(false);
  const [mapZoom, setMapZoom] = useState(2);
  const [showTariffHeatmap, setShowTariffHeatmap] = useState(false);
  const [electionMode, setElectionMode] = useState(false);
  const [electionMapView, setElectionMapView] = useState('senate'); // 'senate' | 'house'
  const [showDistrictLayer, setShowDistrictLayer] = useState(false); // show congressional district boundaries
  const [districtStateFilter, setDistrictStateFilter] = useState(null); // state name to filter districts
  const [selectedDistrictCode, setSelectedDistrictCode] = useState(null); // e.g. 'TX-23'
  const [electionPanel, setElectionPanel] = useState({ open: false, state: null, pos: { x: 160, y: 120 } });


  // Tariff panel state
  const [tariffPanel, setTariffPanel] = useState({ open: false, country: null, pos: { x: 160, y: 120 } });

  // Audio ref for background music
  const audioRef = useRef(null);

  // Set initial volume on audio element (music starts paused)
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = musicVolume;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Popover state
  const [popoverHotspot, setPopoverHotspot] = useState(null);
  const [popoverPosition, setPopoverPosition] = useState(null);
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const presetApplyingRef = useRef(false);
  const [mapLoaded, setMapLoaded] = useState(false);

  const autoRotateRef = useRef(autoRotate);
  const rotateSpeedRef = useRef(rotateSpeed);
  const rotateCCWRef = useRef(rotateCCW);
  const useGlobeRef = useRef(useGlobe);
  const userInteractingRef = useRef(false);
  const wasAutoRotatingRef = useRef(false);
  const hoveredCountryIdRef = useRef(null);
  const hoveredStateIdRef = useRef(null);
  const hoveredProvinceIdRef = useRef(null);
  const hoveredINStateIdRef = useRef(null);
  const hoveredRUOblastIdRef = useRef(null);
  const hoveredUKNationIdRef = useRef(null);
  const hoveredEUIdRef = useRef(null);
  const hoveredDistrictIdRef = useRef(null);

  // News panel state
  const [newsPanelHotspot, setNewsPanelHotspot] = useState(null);
  const [newsPanelPosition, setNewsPanelPosition] = useState(null);


  // Tooltip — ref-based to avoid React re-renders on every mousemove
  const tooltipRef = useRef(null);
  const tooltipDataRef = useRef({ show: false, text: '', x: 0, y: 0 });
  const setTooltip = useCallback((val) => {
    const el = tooltipRef.current;
    const prev = tooltipDataRef.current;
    tooltipDataRef.current = val;
    if (!el) return;
    if (val.show) {
      el.style.display = '';
      if (val.text !== prev.text) el.textContent = val.text;

      // Measure tooltip dimensions and clamp within viewport
      const rect = el.getBoundingClientRect();
      const pad = 8;
      const parent = el.parentElement;
      const pw = parent ? parent.clientWidth : window.innerWidth;
      const ph = parent ? parent.clientHeight : window.innerHeight;
      const tw = rect.width;
      const th = rect.height;

      let x = val.x;
      let y = val.y;

      // Default transform positions tooltip centered-above cursor.
      // Clamp horizontal so it doesn't go off left/right edges.
      const halfW = tw / 2;
      if (x - halfW < pad) x = halfW + pad;
      else if (x + halfW > pw - pad) x = pw - halfW - pad;

      // If too close to top, show below cursor instead
      if (y - th - 12 < pad) {
        el.style.transform = 'translate(-50%, 12px)';
      } else {
        el.style.transform = '';
      }

      el.style.left = x + 'px';
      el.style.top = y + 'px';
    } else {
      el.style.display = 'none';
    }
  }, []);

  // Multi-instance panel support (allows opening multiple country panels, etc.)
  const {
    panels: extraPanels,
    openPanel: openExtraPanel,
    closePanel: closeExtraPanel,
    bringToFront: bringExtraPanelToFront,
  } = useMultiPanel();

  // Layer toggles (flights disabled by default)
  const [enabledLayers, setEnabledLayers] = useState({
    news: true,
    twitter: true,
    reddit: true,
    flights: false,
    severeWeather: false,
    vessels: false,
  });
  const [vesselFilter, setVesselFilter] = useState('all');
  const [selectedVessel, setSelectedVessel] = useState(null);
  const [vesselPopupPos, setVesselPopupPos] = useState(null);
  const [selectedFlight, setSelectedFlight] = useState(null);
  const [flightPopupPos, setFlightPopupPos] = useState(null);
  const [showSeverePanel, setShowSeverePanel] = useState(false);
  const [selectedSevereEventId, setSelectedSevereEventId] = useState(null);

  // Stability state (protests, military, instability)
  const [stabilityMode, setStabilityMode] = useState(true);
  const [showProtestHeatmap, setShowProtestHeatmap] = useState(false);
  const [showMilitaryOverlay, setShowMilitaryOverlay] = useState(false);
  const [showStabilityPanel, setShowStabilityPanel] = useState(false);
  const [showUSBases, setShowUSBases] = useState(false);
  const [showCSGs, setShowCSGs] = useState(false);

  const { feed, loading: feedLoading, error: feedError } = useFeed(80);
  const { data: flightData, flights, loading: flightsLoading, error: flightsError } = useFlights(enabledLayers.flights);
  const {
    events: severeEvents,
    loading: severeLoading,
    refresh: refreshSevere,
  } = useSevereWeather(enabledLayers.severeWeather);

  const {
    data: stabilityData,
    loading: stabilityLoading,
    refresh: refreshStability,
  } = useStability(stabilityMode);

  // Indian states GeoJSON (lazy-loaded)
  const { data: indiaStatesGeoJSON } = useIndiaStates(showINStates);
  // Russian oblasts GeoJSON (lazy-loaded)
  const { data: ruOblastsGeoJSON } = useRussianOblasts(showRUOblasts);
  // UK nations GeoJSON (lazy-loaded)
  const { data: ukNationsGeoJSON } = useUKNations(showUKNations);

  // ── New feature state ──
  const [showHealthPanel, setShowHealthPanel] = useState(false);
  const [showCyberPanel, setShowCyberPanel] = useState(false);
  const [showCommoditiesPanel, setShowCommoditiesPanel] = useState(false);
  const [showRefugeePanel, setShowRefugeePanel] = useState(false);
  const [showShippingMode, setShowShippingMode] = useState(false);
  const [showShippingPanel, setShowShippingPanel] = useState(false);
  const [showTensionPanel, setShowTensionPanel] = useState(false);
  const [showBriefingPanel, setShowBriefingPanel] = useState(false);
  const [showCourtPanel, setShowCourtPanel] = useState(false);
  const [showSanctionsPanel, setShowSanctionsPanel] = useState(false);
  const [showCountryRiskPanel, setShowCountryRiskPanel] = useState(false);
  const [showCountryRiskMode, setShowCountryRiskMode] = useState(false);
  const [showWatchlistPanel, setShowWatchlistPanel] = useState(false);
  const [showNarrativePanel, setShowNarrativePanel] = useState(false);
  const [showRegimePanel, setShowRegimePanel] = useState(false);
  const [showAlliancePanel, setShowAlliancePanel] = useState(false);
  const [showInfrastructurePanel, setShowInfrastructurePanel] = useState(false);
  const [showDemographicPanel, setShowDemographicPanel] = useState(false);
  const [showCredibilityPanel, setShowCredibilityPanel] = useState(false);
  const [showLeadershipPanel, setShowLeadershipPanel] = useState(false);
  const [showTimeline, setShowTimeline] = useState(false);
  const [showShortcutsHelp, setShowShortcutsHelp] = useState(false);
  const [showClimatePanel, setShowClimatePanel] = useState(false);
  const [showNuclearPanel, setShowNuclearPanel] = useState(false);
  const [nuclearSimMode, setNuclearSimMode] = useState(false);
  const [nuclearSimData, setNuclearSimData] = useState(null);
  const [showAiTechPanel, setShowAiTechPanel] = useState(false);
  const [showEarthquakePanel, setShowEarthquakePanel] = useState(false);
  const [showEnergyPanel, setShowEnergyPanel] = useState(false);
  const [showEdgarPanel, setShowEdgarPanel] = useState(false);
  const [showFoodSecurityPanel, setShowFoodSecurityPanel] = useState(false);
  const [worldElections, setWorldElections] = useState({});
  const toggleWorldElection = (code) => setWorldElections(prev => {
    const cur = prev[code];
    return { ...prev, [code]: cur ? false : code };
  });
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [sidebarSearchQuery, setSidebarSearchQuery] = useState('');
  const [sidebarSearchFocused, setSidebarSearchFocused] = useState(false);
  const sidebarSearchRef = useRef(null);

  // ── Dashboard config save/load ──
  const [dashboardSaveMsg, setDashboardSaveMsg] = useState('');
  const dashboardSaveMsgTimer = useRef(null);

  const collectDashboardConfig = useCallback(() => ({
    openSections: [...openSections],
    stabilityMode, showProtestHeatmap, showMilitaryOverlay,
    conflictMode, conflictShowTroops,
    electionMode, showTariffHeatmap, showUSBases, showCSGs,
    showBriefingPanel, showTensionPanel, showCountryRiskMode,
    showNarrativePanel, showHealthPanel, showCyberPanel,
    showCourtPanel, showSanctionsPanel, showInfrastructurePanel,
    showNuclearPanel, showDemographicPanel,
    showClimatePanel, showAiTechPanel,
    showCommoditiesPanel, showShippingMode,
    showWatchlistPanel, showRegimePanel, showAlliancePanel,
    showLeadershipPanel, showTimeline,
    showNewsTicker, panelOpacity, textSize, tempUnit, theme,
    visualLayers, holoMode, transparentGlobe,
    showUSStates, showCAProvinces, showINStates, showRUOblasts,
    showUKNations, showEUCountries,
    sidebarTab,
    enabledLayers: { ...enabledLayers },
    activeConflicts: { ...activeConflicts },
    worldElections: { ...worldElections },
    drawerStates: { ...drawerStates },
  }), [openSections, stabilityMode, showProtestHeatmap, showMilitaryOverlay,
    conflictMode, conflictShowTroops, electionMode, showTariffHeatmap,
    showUSBases, showCSGs, showBriefingPanel, showTensionPanel,
    showCountryRiskMode, showNarrativePanel, showHealthPanel, showCyberPanel,
    showCourtPanel, showSanctionsPanel, showInfrastructurePanel,
    showNuclearPanel, showDemographicPanel, showClimatePanel, showAiTechPanel,
    showCommoditiesPanel, showShippingMode, showWatchlistPanel, showRegimePanel,
    showAlliancePanel, showLeadershipPanel, showTimeline, showNewsTicker,
    panelOpacity, textSize, tempUnit, theme, visualLayers, holoMode,
    transparentGlobe, showUSStates, showCAProvinces, showINStates,
    showRUOblasts, showUKNations, showEUCountries, sidebarTab,
    enabledLayers, activeConflicts, worldElections, drawerStates]);

  const restoreDashboardConfig = useCallback((cfg) => {
    if (!cfg) return;
    if (cfg.openSections) setOpenSections(new Set(cfg.openSections));
    if (typeof cfg.stabilityMode === 'boolean') setStabilityMode(cfg.stabilityMode);
    if (typeof cfg.showProtestHeatmap === 'boolean') setShowProtestHeatmap(cfg.showProtestHeatmap);
    if (typeof cfg.showMilitaryOverlay === 'boolean') setShowMilitaryOverlay(cfg.showMilitaryOverlay);
    if (typeof cfg.conflictMode === 'boolean') setConflictMode(cfg.conflictMode);
    if (typeof cfg.conflictShowTroops === 'boolean') setConflictShowTroops(cfg.conflictShowTroops);
    if (typeof cfg.electionMode === 'boolean') setElectionMode(cfg.electionMode);
    if (typeof cfg.showTariffHeatmap === 'boolean') setShowTariffHeatmap(cfg.showTariffHeatmap);
    if (typeof cfg.showUSBases === 'boolean') setShowUSBases(cfg.showUSBases);
    if (typeof cfg.showCSGs === 'boolean') setShowCSGs(cfg.showCSGs);
    if (typeof cfg.showBriefingPanel === 'boolean') setShowBriefingPanel(cfg.showBriefingPanel);
    if (typeof cfg.showTensionPanel === 'boolean') setShowTensionPanel(cfg.showTensionPanel);
    if (typeof cfg.showCountryRiskMode === 'boolean') { setShowCountryRiskMode(cfg.showCountryRiskMode); setShowCountryRiskPanel(cfg.showCountryRiskMode); }
    if (typeof cfg.showNarrativePanel === 'boolean') setShowNarrativePanel(cfg.showNarrativePanel);
    if (typeof cfg.showHealthPanel === 'boolean') setShowHealthPanel(cfg.showHealthPanel);
    if (typeof cfg.showCyberPanel === 'boolean') setShowCyberPanel(cfg.showCyberPanel);
    if (typeof cfg.showCourtPanel === 'boolean') setShowCourtPanel(cfg.showCourtPanel);
    if (typeof cfg.showSanctionsPanel === 'boolean') setShowSanctionsPanel(cfg.showSanctionsPanel);
    if (typeof cfg.showInfrastructurePanel === 'boolean') setShowInfrastructurePanel(cfg.showInfrastructurePanel);
    if (typeof cfg.showNuclearPanel === 'boolean') setShowNuclearPanel(cfg.showNuclearPanel);
    if (typeof cfg.showDemographicPanel === 'boolean') setShowDemographicPanel(cfg.showDemographicPanel);
    if (typeof cfg.showClimatePanel === 'boolean') setShowClimatePanel(cfg.showClimatePanel);
    if (typeof cfg.showAiTechPanel === 'boolean') setShowAiTechPanel(cfg.showAiTechPanel);
    if (typeof cfg.showCommoditiesPanel === 'boolean') setShowCommoditiesPanel(cfg.showCommoditiesPanel);
    if (typeof cfg.showShippingMode === 'boolean') setShowShippingMode(cfg.showShippingMode);
    if (typeof cfg.showWatchlistPanel === 'boolean') setShowWatchlistPanel(cfg.showWatchlistPanel);
    if (typeof cfg.showRegimePanel === 'boolean') setShowRegimePanel(cfg.showRegimePanel);
    if (typeof cfg.showAlliancePanel === 'boolean') setShowAlliancePanel(cfg.showAlliancePanel);
    if (typeof cfg.showLeadershipPanel === 'boolean') setShowLeadershipPanel(cfg.showLeadershipPanel);
    if (typeof cfg.showTimeline === 'boolean') setShowTimeline(cfg.showTimeline);
    if (typeof cfg.showNewsTicker === 'boolean') setShowNewsTicker(cfg.showNewsTicker);
    if (typeof cfg.panelOpacity === 'number') setPanelOpacity(cfg.panelOpacity);
    if (cfg.textSize) setTextSize(cfg.textSize);
    if (cfg.tempUnit) setTempUnit(cfg.tempUnit);
    if (cfg.theme) { setTheme(cfg.theme); saveTheme(cfg.theme); }
    if (cfg.sidebarTab) setSidebarTab(cfg.sidebarTab);
    if (cfg.enabledLayers) setEnabledLayers(prev => ({ ...prev, ...cfg.enabledLayers }));
    if (cfg.activeConflicts) setActiveConflicts(cfg.activeConflicts);
    if (cfg.worldElections) setWorldElections(cfg.worldElections);
    if (cfg.drawerStates) setDrawerStates(cfg.drawerStates);
    if (cfg.visualLayers) setVisualLayers(cfg.visualLayers);
    if (typeof cfg.holoMode === 'boolean') setHoloMode(cfg.holoMode);
    if (typeof cfg.transparentGlobe === 'boolean') setTransparentGlobe(cfg.transparentGlobe);
    if (typeof cfg.showUSStates === 'boolean') setShowUSStates(cfg.showUSStates);
    if (typeof cfg.showCAProvinces === 'boolean') setShowCAProvinces(cfg.showCAProvinces);
    if (typeof cfg.showINStates === 'boolean') setShowINStates(cfg.showINStates);
    if (typeof cfg.showRUOblasts === 'boolean') setShowRUOblasts(cfg.showRUOblasts);
    if (typeof cfg.showUKNations === 'boolean') setShowUKNations(cfg.showUKNations);
    if (typeof cfg.showEUCountries === 'boolean') setShowEUCountries(cfg.showEUCountries);
  }, [saveTheme]);

  const handleSaveDashboard = useCallback(() => {
    const cfg = collectDashboardConfig();
    try {
      localStorage.setItem('monitr:dashboardConfig', JSON.stringify(cfg));
    } catch { /* quota */ }
    saveDashboardLayout(cfg);
    clearTimeout(dashboardSaveMsgTimer.current);
    setDashboardSaveMsg('Saved');
    dashboardSaveMsgTimer.current = setTimeout(() => setDashboardSaveMsg(''), 2000);
  }, [collectDashboardConfig, saveDashboardLayout]);

  const handleLoadDashboard = useCallback(() => {
    // Try Firestore profile first, then localStorage
    const cfg = profile?.dashboard_layout_settings
      || (() => { try { return JSON.parse(localStorage.getItem('monitr:dashboardConfig')); } catch { return null; } })();
    if (!cfg) {
      setDashboardSaveMsg('No saved layout found');
      clearTimeout(dashboardSaveMsgTimer.current);
      dashboardSaveMsgTimer.current = setTimeout(() => setDashboardSaveMsg(''), 2000);
      return;
    }
    restoreDashboardConfig(cfg);
    setDashboardSaveMsg('Restored');
    clearTimeout(dashboardSaveMsgTimer.current);
    dashboardSaveMsgTimer.current = setTimeout(() => setDashboardSaveMsg(''), 2000);
  }, [profile, restoreDashboardConfig]);

  // ── New data hooks ──
  const { data: disasterData, loading: disasterLoading, refresh: refreshDisasters } = useDisasters(enabledLayers.severeWeather || showTimeline);
  const { data: cyberData, loading: cyberLoading, refresh: refreshCyber } = useCyber(showCyberPanel || showTimeline);
  const { data: healthData, loading: healthLoading, refresh: refreshHealth } = useHealth(showHealthPanel);
  const { data: commoditiesData, loading: commoditiesLoading, refresh: refreshCommodities } = useCommodities(showCommoditiesPanel);
  const { data: shippingData, loading: shippingLoading, refresh: refreshShipping } = useShipping(showShippingMode || showShippingPanel);
  const { data: vesselData, loading: vesselLoading, refresh: refreshVessels } = useVessels(enabledLayers.vessels, vesselFilter);
  const { data: tensionData, loading: tensionLoading, refresh: refreshTension } = useTension(true);
  const { data: briefingData, loading: briefingLoading, refresh: refreshBriefing } = useBriefing(showBriefingPanel);
  const { data: countryRiskData, loading: countryRiskLoading, refresh: refreshCountryRisk } = useCountryRisk(showCountryRiskMode);
  const { data: refugeeData, loading: refugeeLoading, refresh: refreshRefugees } = useRefugees(showRefugeePanel);
  const { data: courtData, loading: courtLoading, error: courtError, refresh: refreshCourt } = useCourt(showCourtPanel);
  const { data: sanctionsData, loading: sanctionsLoading, refresh: refreshSanctions } = useSanctions(showSanctionsPanel);
  const { data: narrativeData, loading: narrativeLoading, refresh: refreshNarrative } = useNarrative(showNarrativePanel);
  const { data: regimeData, loading: regimeLoading, refresh: refreshRegime } = useRegime(showRegimePanel);
  const { data: allianceData, loading: allianceLoading, refresh: refreshAlliance } = useAlliance(showAlliancePanel);
  const { data: infrastructureData, loading: infrastructureLoading, refresh: refreshInfrastructure } = useInfrastructure(showInfrastructurePanel);
  const { data: demographicData, loading: demographicLoading, refresh: refreshDemographic } = useDemographic(showDemographicPanel);
  const { data: credibilityData, loading: credibilityLoading, refresh: refreshCredibility } = useCredibility(showTimeline);
  const { data: leadershipData, loading: leadershipLoading, refresh: refreshLeadership } = useLeadership(showLeadershipPanel || showTimeline);
  const { data: climateData, loading: climateLoading, refresh: refreshClimate } = useClimate(showClimatePanel);
  const { data: nuclearData, loading: nuclearLoading, refresh: refreshNuclear } = useNuclear(showNuclearPanel);
  const { data: aitechData, loading: aitechLoading, refresh: refreshAiTech } = useAiTech(showAiTechPanel);
  const { data: earthquakeData, loading: earthquakeLoading, refresh: refreshEarthquakes } = useEarthquakes(showEarthquakePanel || showSeverePanel);
  const { data: energyData, loading: energyLoading, refresh: refreshEnergy } = useEnergy(showEnergyPanel);
  const { data: edgarData, loading: edgarLoading, refresh: refreshEdgar } = useEdgar(showEdgarPanel);
  const { data: foodSecurityData, loading: foodSecurityLoading, refresh: refreshFoodSecurity } = useFoodSecurity(showFoodSecurityPanel);

  // Nuclear simulator handler
  const nuclearSimModeRef = useRef(false);
  nuclearSimModeRef.current = nuclearSimMode;
  const nuclearSimDataRef = useRef(null);
  nuclearSimDataRef.current = nuclearSimData;

  const handleNuclearSimulate = useCallback(async (lat, lon, yieldKt, burstType = 'airburst') => {
    const zones = calculateBlastZones(yieldKt, burstType);
    const outerRadius = zones.length > 0 ? Math.max(...zones.map(z => z.radiusKm)) : 10;

    // Set zones immediately (client-side math)
    setNuclearSimData({ lat, lon, yieldKt, burstType, zones, population: null, populationLoading: true });

    // Pause auto-rotate when simulating
    setAutoRotate(false);

    // Fly to detonation point — fitBounds so blast circles are visible in context
    if (mapRef.current) {
      const kmPerDegLat = 111.32;
      const kmPerDegLng = 111.32 * Math.cos((lat * Math.PI) / 180);
      const padFactor = 2.2;
      const dLat = (outerRadius * padFactor) / kmPerDegLat;
      const dLng = (outerRadius * padFactor) / kmPerDegLng;
      mapRef.current.fitBounds(
        [[lon - dLng, lat - dLat], [lon + dLng, lat + dLat]],
        { duration: 1800, essential: true, maxZoom: 10, padding: 60 }
      );
    }

    // Fetch population estimate from backend
    try {
      const zonesParam = encodeURIComponent(JSON.stringify(zones.map(z => ({
        id: z.id, label: z.label, radiusKm: z.radiusKm, fatalityRate: z.fatalityRate,
      }))));
      const res = await apiFetch(`/api/nuclear/population?lat=${lat}&lon=${lon}&radiusKm=${outerRadius}&zones=${zonesParam}`);
      const json = await res.json();
      if (json.success && json.data) {
        setNuclearSimData(prev => prev ? { ...prev, population: json.data, populationLoading: false } : prev);
      } else {
        setNuclearSimData(prev => prev ? { ...prev, populationLoading: false } : prev);
      }
    } catch (err) {
      console.error('[NuclearSim] Population fetch error:', err);
      setNuclearSimData(prev => prev ? { ...prev, populationLoading: false } : prev);
    }
  }, []);

  // Notifications system
  const notifications = useNotifications();

  const isLightTheme = theme === 'light-analytic';
  const isDuneTheme = theme === 'dune';
  const isRubyTheme = theme === 'ruby';
  const isTerraTheme = theme === 'terra';
  const isObsidianTheme = theme === 'dark-minimal';
  const isAmberTheme = theme === 'amber';
  const isThemedDark = isDuneTheme || isRubyTheme || isTerraTheme || isAmberTheme || isObsidianTheme;
  // Helper: pick color by themed-dark variant; optional 5th=obsidian, 6th=amber overrides
  const themedColor = (duneVal, rubyVal, terraVal, defaultVal, obsidianVal, amberVal) =>
    isDuneTheme ? duneVal : isRubyTheme ? rubyVal : isTerraTheme ? terraVal
    : isObsidianTheme ? (obsidianVal !== undefined ? obsidianVal : defaultVal)
    : isAmberTheme ? (amberVal !== undefined ? amberVal : duneVal)
    : defaultVal;

  // Keyboard shortcuts
  useKeyboardShortcuts({
    onSearch: () => setShowCommandPalette(true),
    onEscape: () => {
      if (showCommandPalette) { setShowCommandPalette(false); return; }
      // Close the most recently opened panel
      const panelSetters = [
        [showShortcutsHelp, setShowShortcutsHelp],
        [showAiTechPanel, setShowAiTechPanel],
        [showNuclearPanel, setShowNuclearPanel],
        [showClimatePanel, setShowClimatePanel],
        [showLeadershipPanel, setShowLeadershipPanel],
        [showCredibilityPanel, setShowCredibilityPanel],
        [showDemographicPanel, setShowDemographicPanel],
        [showInfrastructurePanel, setShowInfrastructurePanel],
        [showAlliancePanel, setShowAlliancePanel],
        [showRegimePanel, setShowRegimePanel],
        [showNarrativePanel, setShowNarrativePanel],
        [showWatchlistPanel, setShowWatchlistPanel],
        [showCountryRiskPanel, setShowCountryRiskPanel],
        [showSanctionsPanel, setShowSanctionsPanel],
        [showCourtPanel, setShowCourtPanel],
        [showBriefingPanel, setShowBriefingPanel],
        [showTensionPanel, setShowTensionPanel],
        [showShippingPanel, setShowShippingPanel],
        [showRefugeePanel, setShowRefugeePanel],
        [showCommoditiesPanel, setShowCommoditiesPanel],
        [showCyberPanel, setShowCyberPanel],
        [showHealthPanel, setShowHealthPanel],
        [showStabilityPanel, setShowStabilityPanel],
        [showTimeline, setShowTimeline],
      ];
      for (const [isOpen, setter] of panelSetters) {
        if (isOpen) { setter(false); return; }
      }
      if (countryPanel.open) { closeCountryPanel(); setMiniGlobe(false); setSidebarCountryView(null); }
    },
    onHelp: () => setShowShortcutsHelp(prev => !prev),
    onToggleRotate: () => setAutoRotate(prev => !prev),
    onPrevTab: () => setSidebarTab(t => t === 'country' ? 'world' : t === 'timeline' ? 'country' : t === 'chat' ? 'timeline' : 'chat'),
    onNextTab: () => setSidebarTab(t => t === 'world' ? 'country' : t === 'country' ? 'timeline' : t === 'timeline' ? 'chat' : 'world'),
  });

  useEffect(() => {
    applyTheme(theme);
    window.localStorage.setItem('theme', theme);
  }, [theme, isLightTheme]);

  useEffect(() => {
    document.documentElement.style.setProperty('--nav-height', navCollapsed ? '22px' : '64px');
  }, [navCollapsed]);

  useEffect(() => {
    window.localStorage.setItem('navCollapsed', String(navCollapsed));
  }, [navCollapsed]);

  useEffect(() => {
    document.documentElement.classList.toggle('cp-panel-open', !!countryPanel.open);
  }, [countryPanel.open]);

  useEffect(() => {
    window.localStorage.setItem('visualLayers', JSON.stringify(visualLayers));
  }, [visualLayers]);

  const toggleVisualLayer = useCallback((key) => {
    setVisualLayers(prev => ({ ...prev, [key]: !prev[key] }));
  }, []);

  // Animated projection toggle — flash overlay, switch midway, then fade out
  const handleToggleGlobe = useCallback(() => {
    if (projectionTransition) return; // prevent double-click during animation
    const goingTo3D = !useGlobe;
    setProjectionTransition(goingTo3D ? 'to-3d' : 'to-2d');
    // Switch projection midway through the animation
    setTimeout(() => setUseGlobe(prev => !prev), 250);
    // Clear transition state after animation completes
    setTimeout(() => setProjectionTransition(null), 700);
  }, [useGlobe, projectionTransition]);

  // Sync hillshade visibility to native style layer when toggle changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    try {
      if (map.getLayer('hillshade-layer')) {
        map.setLayoutProperty('hillshade-layer', 'visibility', visualLayers.hillshade ? 'visible' : 'none');
      }
    } catch {}
  }, [visualLayers.hillshade]);

  // Enable 3D terrain when conflict mode is active (mercator only — globe doesn't support terrain)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;
    try {
      if (conflictMode && !useGlobe) {
        map.setTerrain({ source: 'terrain-dem', exaggeration: 1.5 });
        map.easeTo({ pitch: 45, duration: 1200 });
      } else {
        map.setTerrain(null);
        map.easeTo({ pitch: 0, duration: 800 });
      }
    } catch {}
  }, [conflictMode, mapLoaded, useGlobe]);

  // Clean up hover states and update background on projection switch
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    try {
      // Clear stale hover feature states
      if (hoveredCountryIdRef.current !== null) {
        map.setFeatureState({ source: 'countries', id: hoveredCountryIdRef.current }, { hover: false });
        hoveredCountryIdRef.current = null;
      }
      if (hoveredStateIdRef.current !== null && map.getSource('us-states')) {
        map.setFeatureState({ source: 'us-states', id: hoveredStateIdRef.current }, { hover: false });
        hoveredStateIdRef.current = null;
      }
      if (hoveredProvinceIdRef.current !== null && map.getSource('ca-provinces')) {
        map.setFeatureState({ source: 'ca-provinces', id: hoveredProvinceIdRef.current }, { hover: false });
        hoveredProvinceIdRef.current = null;
      }
      if (hoveredINStateIdRef.current !== null && map.getSource('in-states')) {
        map.setFeatureState({ source: 'in-states', id: hoveredINStateIdRef.current }, { hover: false });
        hoveredINStateIdRef.current = null;
      }
      if (hoveredRUOblastIdRef.current !== null && map.getSource('ru-oblasts')) {
        map.setFeatureState({ source: 'ru-oblasts', id: hoveredRUOblastIdRef.current }, { hover: false });
        hoveredRUOblastIdRef.current = null;
      }
      if (hoveredUKNationIdRef.current !== null && map.getSource('uk-nations')) {
        map.setFeatureState({ source: 'uk-nations', id: hoveredUKNationIdRef.current }, { hover: false });
        hoveredUKNationIdRef.current = null;
      }
      if (hoveredEUIdRef.current !== null && map.getSource('eu-countries')) {
        for (let i = 0; i < EU_FEATURE_COUNT; i++) {
          map.setFeatureState({ source: 'eu-countries', id: i }, { hover: false });
        }
        hoveredEUIdRef.current = null;
      }
      // Update background color without triggering full style reload
      if (map.getLayer('background')) {
        const bg = isLightTheme ? '#3a7ab0'
          : isThemedDark ? themedColor('#0e0a04', '#0c0408', '#040c06', '#060e18', '#08060e', '#0e0804')
          : (holoMode ? '#020810' : '#060e18');
        map.setPaintProperty('background', 'background-color', bg);
      }
    } catch {}
  }, [useGlobe, isLightTheme, isThemedDark, isDuneTheme, isRubyTheme, isTerraTheme, isObsidianTheme, isAmberTheme, holoMode]);

  // Disable MapLibre's built-in atmosphere (it's directional/one-sided).
  // The uniform halo is rendered by EarthOverlay instead.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;
    try { map.setSky({ 'atmosphere-blend': 0 }); } catch {}
  }, [mapLoaded]);

  // Starfield — WebGL custom layer rendered directly in the map's pipeline
  // Disabled on mobile: sharing Three.js WebGLRenderer with MapLibre's GL
  // context causes WebGL context loss on iOS Safari and low-end Android GPUs.
  useStarfield(mapRef.current, !isMobile && useGlobe && mapLoaded);

  // ── Keyboard Navigation ──
  useEffect(() => {
    const handleKeyboard = (e) => {
      // Don't intercept when typing in inputs
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
      // Ctrl/Cmd shortcuts
      if (e.ctrlKey || e.metaKey) return;

      switch (e.key) {
        case '1': setShowBriefingPanel(p => !p); break;
        case '2': setShowTensionPanel(p => !p); break;
        case '3': setShowCountryRiskPanel(p => !p); setShowCountryRiskMode(true); break;
        case '4': setShowCommoditiesPanel(p => !p); break;
        case '5': toggleLayer('severeWeather'); break;
        case '6': setShowCyberPanel(p => !p); break;
        case '7': setShowShippingMode(p => { if (!p) setShowShippingPanel(true); return !p; }); break;
        case '0': setShowWatchlistPanel(p => !p); break;
        case 'Escape':
          setPopoverHotspot(null);
          setNewsPanelHotspot(null);
          break;
        default: break;
      }
    };
    document.addEventListener('keydown', handleKeyboard);
    return () => document.removeEventListener('keydown', handleKeyboard);
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1100) {
        setNavCollapsed(true);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Close tariff panel when heatmap is turned off
  useEffect(() => {
    if (!showTariffHeatmap) {
      setTariffPanel({ open: false, country: null, pos: { x: 160, y: 120 } });
    }
  }, [showTariffHeatmap]);

  // When election mode changes: zoom to US + stop spinning on enable, cleanup on disable
  // Skip auto-zoom when triggered by a preset (presetApplyingRef)
  useEffect(() => {
    if (electionMode) {
      if (!presetApplyingRef.current) {
        setAutoRotate(false);
        const map = mapRef.current;
        if (map) {
          map.stop();
          map.flyTo({
            center: [-98, 39],
            zoom: useGlobe ? 3.5 : 4,
            duration: 1800,
            essential: true,
          });
        }
      }
    } else {
      setElectionPanel({ open: false, state: null, pos: { x: 160, y: 120 } });
    }
  }, [electionMode]);

  const flightPaths = useMemo(() => {
    return (flights || [])
      .map((flight) => {
        const fromArray = Array.isArray(flight.from) ? flight.from : [flight.from?.lon, flight.from?.lat];
        const toArray = Array.isArray(flight.to) ? flight.to : [flight.to?.lon, flight.to?.lat];
        if (!fromArray || !toArray) return null;
        if (!Number.isFinite(fromArray[0]) || !Number.isFinite(fromArray[1]) || !Number.isFinite(toArray[0]) || !Number.isFinite(toArray[1])) {
          return null;
        }
        return {
          id: flight.id || `${fromArray.join(',')}-${toArray.join(',')}`,
          from: fromArray,
          to: toArray,
        };
      })
      .filter(Boolean);
  }, [flights]);

  const toggleLayer = (layer) => {
    setEnabledLayers(prev => {
      const newState = { ...prev, [layer]: !prev[layer] };
      // Show severe weather panel when toggled on
      if (layer === 'severeWeather' && newState.severeWeather) {
        setShowSeverePanel(true);
      } else if (layer === 'severeWeather' && !newState.severeWeather) {
        setShowSeverePanel(false);
      }
      // Clear open overlays when turning layers off to avoid stale items
      if (!newState[layer]) {
        setPopoverHotspot(null);
        setPopoverPosition(null);
        setNewsPanelHotspot(null);
        setNewsPanelPosition(null);
        if (layer === 'twitter') {
          setSelectedHotspotId(null);
          setViewMode('world');
        }
      }
      return newState;
    });
  };

  // Filter feed by enabled layers
  const layerFilteredFeed = useMemo(() => {
    return feed.filter(item => {
      if (enabledLayers.news && (item.contentType === 'article' || item.contentType === 'rumor')) return true;
      if (enabledLayers.twitter && item.contentType === 'tweet') return true;
      if (enabledLayers.reddit && item.contentType === 'reddit_post') return true;
      if (enabledLayers.flights && item.contentType === 'flight') return true;
      return false;
    });
  }, [feed, enabledLayers]);

  const hotspots = useMemo(() => deriveHotspots(layerFilteredFeed), [layerFilteredFeed]);

  // Spread co-located hotspots so overlapping bubbles can be clicked
  const spreadHotspots = useMemo(() => {
    const buckets = {};
    hotspots.forEach((h) => {
      const key = `${Math.round(h.lat * 10)}:${Math.round(h.lon * 10)}`;
      (buckets[key] ||= []).push(h);
    });
    const result = [];
    const OFFSET = 0.8;
    Object.values(buckets).forEach((group) => {
      if (group.length < 2) { result.push(...group); return; }
      const cx = group.reduce((s, h) => s + h.lat, 0) / group.length;
      const cy = group.reduce((s, h) => s + h.lon, 0) / group.length;
      const step = (2 * Math.PI) / group.length;
      group.forEach((h, i) => {
        result.push({ ...h, lat: cx + OFFSET * Math.cos(step * i - Math.PI / 2), lon: cy + OFFSET * Math.sin(step * i - Math.PI / 2) });
      });
    });
    return result;
  }, [hotspots]);

  // Get display feed based on view mode
  const displayFeed = useMemo(() => {
    if (viewMode === 'world') {
      return layerFilteredFeed.slice(0, 50);
    } else if (viewMode === 'region' && selectedRegion) {
      const regionName = selectedRegion.name.toLowerCase();
      return layerFilteredFeed.filter(item => {
        const text = `${item.title || ''} ${item.summary || ''} ${item.content || ''} ${item.sourceName || ''} ${item.source || ''}`.toLowerCase();
        return text.includes(regionName);
      });
    } else if (viewMode === 'hotspot' && selectedHotspotId) {
      const hotspot = hotspots.find(h => h.id === selectedHotspotId);
      return hotspot ? hotspot.items : [];
    }
    return [];
  }, [viewMode, selectedRegion, selectedHotspotId, layerFilteredFeed, hotspots]);

  const filteredDisplayFeed = useMemo(() => {
    return displayFeed.filter(item => {
      if (item.contentType === 'tweet' && !enabledLayers.twitter) return false;
      return true;
    });
  }, [displayFeed, enabledLayers.twitter]);

  // ---- MapLibre GeoJSON data ----

  const countriesGeoJSON = useMemo(() => ({
    type: 'FeatureCollection',
    features: GEO_FEATURES
      .filter((f) => {
        const name = f.properties?.name || '';
        return !(String(f.id).padStart(3, '0') === '010' || name === 'Antarctica');
      })
      .map((f, i) => {
        const name = f.properties?.name || `Country ${i}`;
        const tariffRate = getUniversalRate(name);
        return {
          type: 'Feature',
          id: i,
          geometry: f.geometry,
          properties: {
            name,
            originalId: String(f.id),
            isEU: EU_MEMBER_NAMES.has(name),
            fillColor: getCountryFillColor(name, i, theme),
            tariffColor: isLightTheme ? getTariffColorLight(tariffRate) : getTariffColor(tariffRate),
            tariffRate,
          },
        };
      }),
  }), [theme]);

  const usStatesGeoJSON = useMemo(() => ({
    type: 'FeatureCollection',
    features: US_STATE_FEATURES.map((f, i) => {
      const name = f.properties?.name || `State ${i}`;
      return {
        type: 'Feature',
        id: i,
        geometry: f.geometry,
        properties: {
          name,
          originalId: String(f.id),
          electionColor: getElectionColor(name),
          houseColor: getHouseColor(name),
          houseDistricts: HOUSE_FORECAST[name]?.total || 0,
          houseCompetitive: HOUSE_FORECAST[name]?.competitive || 0,
          hasElection: hasElectionRaces(name),
        },
      };
    }),
  }), []);

  // Congressional district GeoJSON, filtered by state when a state panel is open on House tab
  const cdGeoJSON = useMemo(() => {
    const stateNameToFips = {};
    for (const [fips, abbr] of Object.entries(FIPS_TO_STATE)) {
      const name = STATE_ABBR_TO_NAME[abbr];
      if (name) stateNameToFips[name] = fips;
    }
    const stateFips = districtStateFilter ? stateNameToFips[districtStateFilter] : null;

    const filtered = stateFips
      ? CD_FEATURES.filter(f => f.properties?.STATEFP === stateFips)
      : CD_FEATURES;

    return {
      type: 'FeatureCollection',
      features: filtered.map((f, i) => {
        const props = f.properties || {};
        const stateAbbr = FIPS_TO_STATE[props.STATEFP] || '??';
        const distNum = props.CD118FP === '00' ? 'AL' : String(parseInt(props.CD118FP, 10));
        const distCode = `${stateAbbr}-${distNum === 'AL' ? 'AL' : distNum.padStart(2, '0')}`;
        const color = getDistrictColor(stateAbbr, distNum === 'AL' ? 0 : parseInt(distNum, 10));
        const districtData = HOUSE_DISTRICTS[distCode];

        return {
          type: 'Feature',
          id: i,
          geometry: f.geometry,
          properties: {
            districtCode: distCode,
            stateAbbr,
            districtNum: distNum,
            stateFips: props.STATEFP,
            color,
            rating: districtData?.rating || (color === RATING_COLORS['safe-r'] ? 'safe-r' : color === RATING_COLORS['safe-d'] ? 'safe-d' : 'unknown'),
            isCompetitive: !!districtData,
            incumbent: districtData?.incumbent || null,
          },
        };
      }),
    };
  }, [districtStateFilter]);

  const caProvincesGeoJSON = useMemo(() => ({
    type: 'FeatureCollection',
    features: CA_PROVINCE_FEATURES.map((f, i) => ({
      type: 'Feature',
      id: i,
      geometry: f.geometry,
      properties: {
        name: f.properties?.name || `Province ${i}`,
        originalId: String(f.id ?? i),
      },
    })),
  }), []);

  const euCountriesGeoJSON = useMemo(() => {
    const euFeatures = GEO_FEATURES.filter((f) => {
      const name = f.properties?.name;
      return name && EU_MEMBER_NAMES.has(name);
    });
    return {
      type: 'FeatureCollection',
      features: euFeatures.map((f, i) => ({
        type: 'Feature',
        id: i,
        geometry: f.geometry,
        properties: {
          name: f.properties?.name || `EU Country ${i}`,
          originalId: String(f.id),
        },
      })),
    };
  }, []);

  const flightPathsGeoJSON = useMemo(() => ({
    type: 'FeatureCollection',
    features: flightPaths.map((flight, i) => ({
      type: 'Feature',
      id: i,
      properties: { id: flight.id },
      geometry: {
        type: 'LineString',
        coordinates: [flight.from, flight.to],
      },
    })),
  }), [flightPaths]);

  // Aggregate events from all data sources for the TimelineNavigator
  const timelineEvents = useMemo(() => {
    const events = [];
    let id = 0;
    // Tension conflicts — use updatedAt (last refresh) as date, not c.since
    // (c.since is the conflict start year, often years ago, outside timeline range)
    if (tensionData?.activeConflicts) {
      const conflictDate = tensionData.updatedAt || new Date().toISOString();
      for (const c of tensionData.activeConflicts) {
        events.push({
          id: `conflict-${id++}`,
          title: c.name || c.label,
          date: conflictDate,
          category: 'conflict',
          severity: c.nuclearRisk === 'elevated' || c.nuclearRisk === 'high' ? 3 : c.intensity >= 70 ? 3 : c.intensity >= 40 ? 2 : 1,
          country: c.region || c.parties?.[0],
          lat: c.lat,
          lon: c.lon,
        });
      }
    }
    // Tension flashpoints
    if (tensionData?.flashpoints) {
      for (const f of tensionData.flashpoints) {
        events.push({
          id: `flash-${id++}`,
          title: f.name || f.label,
          date: tensionData.updatedAt || new Date().toISOString(),
          category: 'conflict',
          severity: f.nuclear ? 3 : f.tension >= 70 ? 3 : f.tension >= 40 ? 2 : 1,
          country: f.category || f.parties?.[0],
          lat: f.lat,
          lon: f.lon,
        });
      }
    }
    // Disaster events (EONET active events + ReliefWeb recent disasters)
    const allDisasters = [
      ...(disasterData?.activeEvents || []),
      ...(disasterData?.recentDisasters || []),
    ];
    for (const ev of allDisasters) {
      events.push({
        id: `disaster-${id++}`,
        title: ev.title || ev.name,
        date: ev.date || disasterData?.lastUpdated || new Date().toISOString(),
        category: 'disaster',
        severity: ev.severity === 'critical' ? 3 : ev.severity === 'high' ? 2 : 1,
        country: ev.country || ev.region,
        lat: ev.lat,
        lon: ev.lon,
      });
    }
    // Cyber incidents
    if (cyberData?.incidents) {
      for (const inc of cyberData.incidents) {
        events.push({
          id: `cyber-${id++}`,
          title: inc.title || inc.name,
          date: inc.date || inc.publishedAt || new Date().toISOString(),
          category: 'cyber',
          severity: inc.severity === 'critical' ? 3 : inc.severity === 'high' ? 2 : 1,
          country: inc.country,
        });
      }
    }
    // Leadership change alerts
    if (leadershipData?.changeAlerts) {
      for (const alert of leadershipData.changeAlerts) {
        events.push({
          id: `leader-${id++}`,
          title: `${alert.country}: ${alert.description || alert.type}`,
          date: alert.detectedAt || new Date().toISOString(),
          category: 'politics',
          severity: alert.severity === 'critical' ? 3 : alert.severity === 'high' ? 2 : 1,
          country: alert.country,
        });
      }
    }
    // Credibility manipulation alerts
    if (credibilityData?.manipulationAlerts) {
      for (const alert of credibilityData.manipulationAlerts) {
        events.push({
          id: `manip-${id++}`,
          title: alert.title || alert.pattern,
          date: alert.detectedAt || new Date().toISOString(),
          category: 'politics',
          severity: alert.severity === 'critical' ? 3 : alert.severity === 'high' ? 2 : 1,
        });
      }
    }
    return events.sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [tensionData, disasterData, cyberData, leadershipData, credibilityData]);

  // MapLibre style — basemap baked in for reliable globe rendering
  // NOTE: useGlobe is NOT a dependency — background is updated via map API
  // to avoid full style reloads on projection switch
  const mapStyle = useMemo(() => {
    let bgColor;
    // TNO-inspired: midnight blue ocean, cool and muted
    if (isLightTheme) {
      bgColor = '#488FACFB';
    } else if (isThemedDark) {
      bgColor = themedColor('#0e0a04', '#0c0408', '#040c06', '#060e18', '#08060e', '#0e0804');
    } else {
      bgColor = holoMode ? '#020810' : '#060e18';
    }

    // Positron basemap desaturated and heavily darkened — provides subtle
    // terrain texture (rivers, coastlines, mountains) without its own colors
    const basemapUrl = isLightTheme
      ? 'https://basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}{r}.png'
      : 'https://basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}{r}.png';

    let basemapPaint;
    if (isLightTheme) {
      basemapPaint = { 'raster-opacity': 0.55, 'raster-saturation': -0.5 };
    } else if (isThemedDark) {
      basemapPaint = {
        'raster-opacity': 0.22,
        'raster-brightness-max': 0.30,
        'raster-saturation': -0.8,
        'raster-contrast': 0.10,
        'raster-hue-rotate': themedColor(30, -10, 90, 0, 270, 20),
      };
    } else {
      basemapPaint = {
        'raster-opacity': 0.18,
        'raster-brightness-max': 0.35,
        'raster-saturation': -1,
        'raster-contrast': 0.15,
      };
    }

    let hillshadePaint;
    if (isThemedDark) {
      hillshadePaint = {
        'hillshade-exaggeration': 0.35,
        'hillshade-shadow-color': themedColor('rgba(10,5,0,0.35)', 'rgba(10,0,2,0.35)', 'rgba(0,5,2,0.35)', 'rgba(0,0,10,0.3)', 'rgba(5,0,10,0.35)', 'rgba(10,5,0,0.35)'),
        'hillshade-highlight-color': themedColor('rgba(224,180,100,0.10)', 'rgba(224,100,120,0.10)', 'rgba(100,224,120,0.10)', 'rgba(180,200,230,0.08)', 'rgba(180,160,224,0.10)', 'rgba(224,160,80,0.10)'),
        'hillshade-accent-color': themedColor('rgba(20,12,4,0.15)', 'rgba(20,4,8,0.15)', 'rgba(4,20,8,0.15)', 'rgba(5,10,25,0.12)', 'rgba(12,4,20,0.15)', 'rgba(20,10,4,0.15)'),
        'hillshade-illumination-direction': 315,
      };
    } else {
      hillshadePaint = {
        'hillshade-exaggeration': 0.3,
        'hillshade-shadow-color': isLightTheme ? 'rgba(30,30,50,0.4)' : 'rgba(0,0,10,0.3)',
        'hillshade-highlight-color': isLightTheme ? 'rgba(255,255,255,0.3)' : 'rgba(180,200,230,0.08)',
        'hillshade-accent-color': isLightTheme ? 'rgba(50,50,70,0.15)' : 'rgba(5,10,25,0.12)',
        'hillshade-illumination-direction': 315,
      };
    }

    const sources = {
      'basemap-tiles': {
        type: 'raster',
        tiles: [basemapUrl],
        tileSize: 256,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>',
      },
    };

    const layers = [
      {
        id: 'background',
        type: 'background',
        paint: { 'background-color': bgColor },
      },
      {
        id: 'basemap-raster',
        type: 'raster',
        source: 'basemap-tiles',
        paint: basemapPaint,
      },
    ];

    // Skip terrain DEM + hillshade on mobile — saves a full texture pipeline
    // and avoids GPU memory pressure that causes WebGL context loss.
    if (!isMobile) {
      sources['terrain-dem'] = {
        type: 'raster-dem',
        tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],
        encoding: 'terrarium',
        tileSize: 256,
        maxzoom: 7,
      };
      layers.push({
        id: 'hillshade-layer',
        type: 'hillshade',
        source: 'terrain-dem',
        paint: hillshadePaint,
      });
    }

    return {
      version: 8,
      name: 'monitoring',
      sources,
      layers,
      glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
    };
  }, [isLightTheme, isThemedDark, isDuneTheme, isRubyTheme, isTerraTheme, isObsidianTheme, isAmberTheme, holoMode, isMobile]);

  // Selected region filters for MapLibre layers
  const selectedCountryFilter = useMemo(() => {
    if (selectedRegion?.type === 'country' && selectedRegion.id != null) {
      return ['==', ['get', 'originalId'], String(selectedRegion.id)];
    }
    return ['==', ['get', 'originalId'], '__none__'];
  }, [selectedRegion]);

  const selectedStateFilter = useMemo(() => {
    if (selectedRegion?.type === 'state' && selectedRegion.id != null) {
      return ['==', ['get', 'originalId'], String(selectedRegion.id)];
    }
    return ['==', ['get', 'originalId'], '__none__'];
  }, [selectedRegion]);

  const selectedProvinceFilter = useMemo(() => {
    if (selectedRegion?.type === 'province' && selectedRegion.id != null) {
      return ['==', ['get', 'originalId'], String(selectedRegion.id)];
    }
    return ['==', ['get', 'originalId'], '__none__'];
  }, [selectedRegion]);

  const selectedINStateFilter = useMemo(() => {
    if (selectedRegion?.type === 'inState' && selectedRegion.name) {
      return ['==', ['get', 'name'], selectedRegion.name];
    }
    return ['==', ['get', 'name'], '__none__'];
  }, [selectedRegion]);

  const selectedRUOblastFilter = useMemo(() => {
    if (selectedRegion?.type === 'ruOblast' && selectedRegion.name) {
      return ['==', ['get', 'name'], selectedRegion.name];
    }
    return ['==', ['get', 'name'], '__none__'];
  }, [selectedRegion]);

  const selectedUKNationFilter = useMemo(() => {
    if (selectedRegion?.type === 'ukNation' && selectedRegion.name) {
      return ['==', ['get', 'name'], selectedRegion.name];
    }
    return ['==', ['get', 'name'], '__none__'];
  }, [selectedRegion]);

  // ---- Map interaction handlers ----

  // Throttled panel hit-test to avoid calling document.elementsFromPoint every mousemove
  const panelHitRef = useRef(false);
  const panelHitTimerRef = useRef(null);

  const handleMapMouseMove = useCallback((event) => {
    if (popoverHotspot) return;
    const map = mapRef.current;
    if (!map) return;

    // Throttled panel hit-test (~60ms) — elementsFromPoint is expensive
    if (!panelHitTimerRef.current) {
      panelHitTimerRef.current = setTimeout(() => { panelHitTimerRef.current = null; }, 60);
      const els = document.elementsFromPoint(event.originalEvent.clientX, event.originalEvent.clientY);
      panelHitRef.current = els.some(el =>
        el.closest('.mil-popup, .mil-popup-anchor, .conflict-infra-popup, .conflict-battle-popup, .conflict-city-popup, .conflict-troop-popup, .osint-strike-popup, .osint-hud-container, .osint-dashboard, .osint-casualties, .conflict-dynamic-strike, [class*="-popup"], [class*="-panel"]')
      );
    }
    if (panelHitRef.current) {
      setTooltip({ show: false, text: '', x: 0, y: 0 });
      return;
    }

    // In globe mode, ignore interactions on "space" outside the globe surface.
    // Unproject the screen point to a coordinate and project it back — if the
    // round-trip deviates significantly the cursor is off the visible globe.
    if (useGlobeRef.current) {
      const lngLat = map.unproject(event.point);
      const reprojected = map.project(lngLat);
      const dx = reprojected.x - event.point.x;
      const dy = reprojected.y - event.point.y;
      if (dx * dx + dy * dy > 100) {
        // Off globe — clear any hover state
        if (hoveredCountryIdRef.current !== null) {
          map.setFeatureState({ source: 'countries', id: hoveredCountryIdRef.current }, { hover: false });
          hoveredCountryIdRef.current = null;
        }
        if (hoveredStateIdRef.current !== null && map.getSource('us-states')) {
          map.setFeatureState({ source: 'us-states', id: hoveredStateIdRef.current }, { hover: false });
          hoveredStateIdRef.current = null;
        }
        if (hoveredProvinceIdRef.current !== null && map.getSource('ca-provinces')) {
          map.setFeatureState({ source: 'ca-provinces', id: hoveredProvinceIdRef.current }, { hover: false });
          hoveredProvinceIdRef.current = null;
        }
        if (hoveredINStateIdRef.current !== null && map.getSource('in-states')) {
          map.setFeatureState({ source: 'in-states', id: hoveredINStateIdRef.current }, { hover: false });
          hoveredINStateIdRef.current = null;
        }
        if (hoveredRUOblastIdRef.current !== null && map.getSource('ru-oblasts')) {
          map.setFeatureState({ source: 'ru-oblasts', id: hoveredRUOblastIdRef.current }, { hover: false });
          hoveredRUOblastIdRef.current = null;
        }
        if (hoveredUKNationIdRef.current !== null && map.getSource('uk-nations')) {
          map.setFeatureState({ source: 'uk-nations', id: hoveredUKNationIdRef.current }, { hover: false });
          hoveredUKNationIdRef.current = null;
        }
        if (hoveredEUIdRef.current !== null && map.getSource('eu-countries')) {
          for (let i = 0; i < EU_FEATURE_COUNT; i++) {
            map.setFeatureState({ source: 'eu-countries', id: i }, { hover: false });
          }
          hoveredEUIdRef.current = null;
        }
        setTooltip({ show: false, text: '', x: 0, y: 0 });
        map.getCanvas().style.cursor = '';
        return;
      }
    }

    const features = event.features;

    // Clear previous hover states
    if (hoveredCountryIdRef.current !== null) {
      map.setFeatureState(
        { source: 'countries', id: hoveredCountryIdRef.current },
        { hover: false }
      );
      hoveredCountryIdRef.current = null;
    }
    if (hoveredStateIdRef.current !== null && map.getSource('us-states')) {
      map.setFeatureState(
        { source: 'us-states', id: hoveredStateIdRef.current },
        { hover: false }
      );
      hoveredStateIdRef.current = null;
    }
    if (hoveredProvinceIdRef.current !== null && map.getSource('ca-provinces')) {
      map.setFeatureState(
        { source: 'ca-provinces', id: hoveredProvinceIdRef.current },
        { hover: false }
      );
      hoveredProvinceIdRef.current = null;
    }
    if (hoveredINStateIdRef.current !== null && map.getSource('in-states')) {
      map.setFeatureState(
        { source: 'in-states', id: hoveredINStateIdRef.current },
        { hover: false }
      );
      hoveredINStateIdRef.current = null;
    }
    if (hoveredRUOblastIdRef.current !== null && map.getSource('ru-oblasts')) {
      map.setFeatureState(
        { source: 'ru-oblasts', id: hoveredRUOblastIdRef.current },
        { hover: false }
      );
      hoveredRUOblastIdRef.current = null;
    }
    if (hoveredUKNationIdRef.current !== null && map.getSource('uk-nations')) {
      map.setFeatureState(
        { source: 'uk-nations', id: hoveredUKNationIdRef.current },
        { hover: false }
      );
      hoveredUKNationIdRef.current = null;
    }
    if (features && features.length > 0) {
      const feat = features[0];
      const sourceId = feat.source;

      // Skip EU clear/set entirely if still hovering EU (avoids 54 setFeatureState calls)
      const stayingOnEU = sourceId === 'eu-countries' && hoveredEUIdRef.current !== null;
      if (!stayingOnEU && hoveredEUIdRef.current !== null && map.getSource('eu-countries')) {
        for (let i = 0; i < EU_FEATURE_COUNT; i++) {
          map.setFeatureState({ source: 'eu-countries', id: i }, { hover: false });
        }
        hoveredEUIdRef.current = null;
      }

      if (sourceId === 'countries' && feat.id !== undefined) {
        map.setFeatureState(
          { source: 'countries', id: feat.id },
          { hover: true }
        );
        hoveredCountryIdRef.current = feat.id;
      } else if (sourceId === 'us-states' && feat.id !== undefined) {
        map.setFeatureState(
          { source: 'us-states', id: feat.id },
          { hover: true }
        );
        hoveredStateIdRef.current = feat.id;
      } else if (sourceId === 'ca-provinces' && feat.id !== undefined) {
        map.setFeatureState(
          { source: 'ca-provinces', id: feat.id },
          { hover: true }
        );
        hoveredProvinceIdRef.current = feat.id;
      } else if (sourceId === 'in-states' && feat.id !== undefined) {
        map.setFeatureState(
          { source: 'in-states', id: feat.id },
          { hover: true }
        );
        hoveredINStateIdRef.current = feat.id;
      } else if (sourceId === 'ru-oblasts' && feat.id !== undefined) {
        map.setFeatureState(
          { source: 'ru-oblasts', id: feat.id },
          { hover: true }
        );
        hoveredRUOblastIdRef.current = feat.id;
      } else if (sourceId === 'uk-nations' && feat.id !== undefined) {
        map.setFeatureState(
          { source: 'uk-nations', id: feat.id },
          { hover: true }
        );
        hoveredUKNationIdRef.current = feat.id;
      } else if (sourceId === 'eu-countries' && feat.id !== undefined) {
        if (hoveredEUIdRef.current === null) {
          // Only set all EU features when first entering — skip if already highlighted
          for (let i = 0; i < EU_FEATURE_COUNT; i++) {
            map.setFeatureState({ source: 'eu-countries', id: i }, { hover: true });
          }
        }
        hoveredEUIdRef.current = -1; // sentinel: all highlighted
      }

      // Congressional district hover
      if (sourceId === 'cd-districts' && feat.id !== undefined) {
        if (hoveredDistrictIdRef.current !== null && hoveredDistrictIdRef.current !== feat.id && map.getSource('cd-districts')) {
          map.setFeatureState({ source: 'cd-districts', id: hoveredDistrictIdRef.current }, { hover: false });
        }
        map.setFeatureState({ source: 'cd-districts', id: feat.id }, { hover: true });
        hoveredDistrictIdRef.current = feat.id;
      } else if (hoveredDistrictIdRef.current !== null && map.getSource('cd-districts')) {
        map.setFeatureState({ source: 'cd-districts', id: hoveredDistrictIdRef.current }, { hover: false });
        hoveredDistrictIdRef.current = null;
      }

      const tooltipName = sourceId === 'cd-districts'
        ? (feat.properties?.districtCode || 'District')
        : sourceId === 'eu-countries'
        ? 'European Union'
        : sourceId === 'flight-positions'
        ? (feat.properties?.callsign || feat.properties?.icao24 || 'Aircraft')
        : (feat.properties?.name || 'Unknown');
      const tariffRate = feat.properties?.tariffRate;
      let tooltipText = tooltipName;
      if (showTariffHeatmap && tariffRate != null) {
        tooltipText = tariffRate === -1
          ? `${tooltipName} — EMBARGO`
          : `${tooltipName} — ${tariffRate}% tariff`;
      }
      setTooltip({
        show: true,
        text: tooltipText,
        x: event.point.x,
        y: event.point.y,
      });
      map.getCanvas().style.cursor = 'pointer';
    } else {
      // No features hovered — clear hover state
      if (hoveredEUIdRef.current !== null && map.getSource('eu-countries')) {
        for (let i = 0; i < EU_FEATURE_COUNT; i++) {
          map.setFeatureState({ source: 'eu-countries', id: i }, { hover: false });
        }
        hoveredEUIdRef.current = null;
      }
      if (hoveredDistrictIdRef.current !== null && map.getSource('cd-districts')) {
        map.setFeatureState({ source: 'cd-districts', id: hoveredDistrictIdRef.current }, { hover: false });
        hoveredDistrictIdRef.current = null;
      }
      setTooltip({ show: false, text: '', x: 0, y: 0 });
      map.getCanvas().style.cursor = '';
    }
  }, [popoverHotspot, showTariffHeatmap]);

  const handleMapMouseLeave = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;

    if (hoveredCountryIdRef.current !== null) {
      map.setFeatureState(
        { source: 'countries', id: hoveredCountryIdRef.current },
        { hover: false }
      );
      hoveredCountryIdRef.current = null;
    }
    if (hoveredStateIdRef.current !== null && map.getSource('us-states')) {
      map.setFeatureState(
        { source: 'us-states', id: hoveredStateIdRef.current },
        { hover: false }
      );
      hoveredStateIdRef.current = null;
    }
    if (hoveredProvinceIdRef.current !== null && map.getSource('ca-provinces')) {
      map.setFeatureState(
        { source: 'ca-provinces', id: hoveredProvinceIdRef.current },
        { hover: false }
      );
      hoveredProvinceIdRef.current = null;
    }
    if (hoveredINStateIdRef.current !== null && map.getSource('in-states')) {
      map.setFeatureState(
        { source: 'in-states', id: hoveredINStateIdRef.current },
        { hover: false }
      );
      hoveredINStateIdRef.current = null;
    }
    if (hoveredRUOblastIdRef.current !== null && map.getSource('ru-oblasts')) {
      map.setFeatureState(
        { source: 'ru-oblasts', id: hoveredRUOblastIdRef.current },
        { hover: false }
      );
      hoveredRUOblastIdRef.current = null;
    }
    if (hoveredUKNationIdRef.current !== null && map.getSource('uk-nations')) {
      map.setFeatureState(
        { source: 'uk-nations', id: hoveredUKNationIdRef.current },
        { hover: false }
      );
      hoveredUKNationIdRef.current = null;
    }
    if (hoveredEUIdRef.current !== null && map.getSource('eu-countries')) {
      for (let i = 0; i < EU_FEATURE_COUNT; i++) {
        map.setFeatureState({ source: 'eu-countries', id: i }, { hover: false });
      }
      hoveredEUIdRef.current = null;
    }
    setTooltip({ show: false, text: '', x: 0, y: 0 });
  }, []);

  // Debounce single click so it doesn't fire on double-click
  const clickTimerRef = useRef(null);

  const handleMapClick = useCallback((event) => {
    // Nuclear simulator: intercept click when sim mode is active
    if (nuclearSimModeRef.current && event.lngLat) {
      const { lat, lng } = event.lngLat;
      // Use current yield from the sim data or default to 100kt
      const currentSim = nuclearSimDataRef.current;
      const yieldKt = currentSim?.yieldKt || 100;
      const burstType = currentSim?.burstType || 'airburst';
      handleNuclearSimulate(lat, lng, yieldKt, burstType);
      return; // Don't process other click handlers
    }

    // Clear popups on any map click (re-set if target is clicked below)
    setSelectedVessel(null);
    setVesselPopupPos(null);
    setSelectedFlight(null);
    setFlightPopupPos(null);

    // In globe mode, ignore clicks on "space" outside the globe
    if (useGlobeRef.current) {
      const map = mapRef.current;
      if (map) {
        const lngLat = map.unproject(event.point);
        const reprojected = map.project(lngLat);
        const dx = reprojected.x - event.point.x;
        const dy = reprojected.y - event.point.y;
        if (dx * dx + dy * dy > 100) return;
      }
    }

    // Capture values synchronously before the event object is recycled
    const features = event.features ? [...event.features] : [];
    const point = event.point ? { x: event.point.x, y: event.point.y } : null;

    if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
    clickTimerRef.current = setTimeout(() => {
      clickTimerRef.current = null;

      // Check for vessel click
      const map = mapRef.current;
      if (map && point && map.getLayer('vessel-points')) {
        try {
          const vesselHits = map.queryRenderedFeatures([point.x, point.y], { layers: ['vessel-points'] });
          if (vesselHits.length > 0) {
            const props = vesselHits[0].properties;
            const coords = vesselHits[0].geometry.coordinates;
            setSelectedVessel({
              ...props,
              lon: coords[0],
              lat: coords[1],
              speed: typeof props.speed === 'string' ? parseFloat(props.speed) : props.speed,
              course: typeof props.course === 'string' ? parseFloat(props.course) : props.course,
              heading: typeof props.heading === 'string' ? parseFloat(props.heading) : props.heading,
            });
            setVesselPopupPos({ x: point.x, y: point.y });
            return;
          }
        } catch (_) { /* layer may not exist */ }
      }

      // Check for flight click
      if (map && point && map.getLayer('flight-points')) {
        try {
          const flightHits = map.queryRenderedFeatures([point.x, point.y], { layers: ['flight-points'] });
          if (flightHits.length > 0) {
            const props = flightHits[0].properties;
            const coords = flightHits[0].geometry.coordinates;
            setSelectedFlight({
              ...props,
              lon: coords[0],
              lat: coords[1],
            });
            setFlightPopupPos({ x: point.x, y: point.y });
            return;
          }
        } catch (_) { /* layer may not exist */ }
      }

      // Skip country selection if click hit a conflict troop symbol
      if (map && point) {
        try {
          const troopHit = map.getLayer('conflict-troops-symbols')
            && map.queryRenderedFeatures([point.x, point.y], { layers: ['conflict-troops-symbols'] }).length > 0;
          if (troopHit) return;
        } catch (_) { /* layer may not exist */ }
      }

      if (!features || features.length === 0) {
        setSelectedCapital(null);
        return;
      }

      // Check for congressional district click FIRST (before state handler consumes the click)
      if (map && point && map.getLayer('cd-districts-fill')) {
        try {
          const cdHits = map.queryRenderedFeatures([point.x, point.y], { layers: ['cd-districts-fill'] });
          if (cdHits.length > 0) {
            const districtCode = cdHits[0].properties?.districtCode;
            if (districtCode) {
              setSelectedDistrictCode(districtCode);
              if (electionPanel.open) {
                window.dispatchEvent(new CustomEvent('select-district', { detail: { code: districtCode } }));
              }
              return; // Don't process state click
            }
          }
        } catch (_) { /* layer may not exist */ }
      }

      const feat = features[0];
      const sourceId = feat.source;

      // Skip flight features — handled by queryRenderedFeatures above
      if (sourceId === 'flight-positions') return;

      const name = feat.properties?.name || 'Unknown';
      const originalId = feat.properties?.originalId;

      // Auto-pause globe rotation when user clicks into a region
      if (sourceId && autoRotateRef.current) {
        setAutoRotate(false);
      }

      if (sourceId === 'countries') {
        setSelectedRegion({ type: 'country', id: originalId, name });
        setViewMode('region');

        const capital = CAPITAL_MARKERS.find(m => m.id === `capital-${originalId}`);
        setSelectedCapital(capital || null);

        // Auto-toggle conflict mode when clicking a conflict-related country
        const conflictId = COUNTRY_CONFLICT_MAP[name];
        if (conflictId) {
          if (conflictId === 'russia-ukraine') {
            if (!conflictMode) { setConflictMode(true); setConflictShowTroops(true); }
          } else {
            if (!activeConflicts[conflictId]) {
              setActiveConflicts(prev => ({ ...prev, [conflictId]: true }));
              setConflictTroops(prev => ({ ...prev, [conflictId]: true }));
            }
          }
        }

        if (mapContainerRef.current && point) {
          const mapRect = mapContainerRef.current.getBoundingClientRect();
          const clickX = point.x;
          const clickY = point.y;

          const panelWidth = 300;
          const panelHeight = 200;
          const padding = 32;

          let x = clickX + 24;
          let y = clickY + 24;

          x = Math.max(padding, Math.min(x, mapRect.width - panelWidth - padding));
          y = Math.max(padding, Math.min(y, mapRect.height - panelHeight - padding));

          if (showTariffHeatmap && name !== 'United States of America' && name !== 'United States') {
            setTariffPanel({ open: true, country: name, pos: { x, y } });
          }

          // Skip country info panel when tariff heatmap is active
          if (!showTariffHeatmap) {
            // Close conflict panel to avoid overlap with country panel
            setConflictPanelOpen(false);
            // Prevent duplicate country panels — if the same country is already open, just focus it
            const alreadyOpen = countryPanel.open && countryPanel.data?.name === name;
            const alreadyExtra = extraPanels.some(p => p.type === 'country' && p.data?.name === name);
            if (!alreadyOpen && !alreadyExtra) {
              if (countryPanel.open && countryPanel.data?.name !== name) {
                // Replace the main country panel with the new country (no duplicates)
                openCountryPanel(name);
              } else {
                openCountryPanel(name);
              }
            }
            // Activate sidebar country view
            setSidebarCountryView(name);
            setCountryViewTab('info');
            // Shrink globe to mini-view in corner when a country is selected in 3D mode
            if (useGlobeRef.current) {
              setMiniGlobe(true);
              // Re-enable rotation so the mini globe keeps spinning
              setAutoRotate(true);
            }
          }
        }
      } else if (sourceId === 'us-states') {
        setSelectedRegion({ type: 'state', id: originalId, name });
        setViewMode('region');
        const stateInfo = US_STATE_INFO[name];
        if (stateInfo?.capitalCoords) {
          setSelectedCapital({ name: stateInfo.capital, lat: stateInfo.capitalCoords[0], lon: stateInfo.capitalCoords[1] });
        } else {
          setSelectedCapital(null);
        }

        if (mapContainerRef.current && point) {
          const mapRect = mapContainerRef.current.getBoundingClientRect();
          const clickX = point.x;
          const clickY = point.y;
          const panelWidth = 300;
          const panelHeight = 200;
          const padding = 32;
          let x = clickX + 24;
          let y = clickY + 24;
          x = Math.max(padding, Math.min(x, mapRect.width - panelWidth - padding));
          y = Math.max(padding, Math.min(y, mapRect.height - panelHeight - padding));

          if (electionMode && hasElectionRaces(name)) {
            setElectionPanel({ open: true, state: name, pos: { x, y } });
          } else {
            openStatePanel(name);
          }
        }
      } else if (sourceId === 'ca-provinces') {
        setSelectedRegion({ type: 'province', id: originalId, name });
        setViewMode('region');
        const provInfo = CA_PROVINCE_INFO[name] || CA_PROVINCE_INFO[name.replace(' Territory', '')];
        if (provInfo?.capitalCoords) {
          setSelectedCapital({ name: provInfo.capital, lat: provInfo.capitalCoords[0], lon: provInfo.capitalCoords[1] });
        } else {
          setSelectedCapital(null);
        }

        if (mapContainerRef.current && point) {
          const mapRect = mapContainerRef.current.getBoundingClientRect();
          const clickX = point.x;
          const clickY = point.y;
          const panelWidth = 300;
          const panelHeight = 200;
          const padding = 32;
          let x = clickX + 24;
          let y = clickY + 24;
          x = Math.max(padding, Math.min(x, mapRect.width - panelWidth - padding));
          y = Math.max(padding, Math.min(y, mapRect.height - panelHeight - padding));
          openProvincePanel(name);
        }
      } else if (sourceId === 'in-states') {
        const stateInfo = IN_STATE_INFO[name];
        if (stateInfo) {
          setSelectedRegion({ type: 'inState', id: originalId || name, name });
          setViewMode('region');
          if (stateInfo.capitalCoords) {
            setSelectedCapital({ name: stateInfo.capital, lat: stateInfo.capitalCoords[0], lon: stateInfo.capitalCoords[1] });
          } else {
            setSelectedCapital(null);
          }
          openIndiaStatePanel(name);
        }
      } else if (sourceId === 'ru-oblasts') {
        const oblastInfo = RU_OBLAST_INFO[name];
        if (oblastInfo) {
          setSelectedRegion({ type: 'ruOblast', id: originalId || name, name });
          setViewMode('region');
          if (oblastInfo.capitalCoords) {
            setSelectedCapital({ name: oblastInfo.capital, lat: oblastInfo.capitalCoords[0], lon: oblastInfo.capitalCoords[1] });
          } else {
            setSelectedCapital(null);
          }
          openRUOblastPanel(name);
        }
      } else if (sourceId === 'uk-nations') {
        const nationInfo = UK_NATION_INFO[name];
        if (nationInfo) {
          setSelectedRegion({ type: 'ukNation', id: originalId || name, name });
          setViewMode('region');
          if (nationInfo.capitalCoords) {
            setSelectedCapital({ name: nationInfo.capital, lat: nationInfo.capitalCoords[0], lon: nationInfo.capitalCoords[1] });
          } else {
            setSelectedCapital(null);
          }
          openUKNationPanel(name);
        }
      } else if (sourceId === 'eu-countries') {
        setSelectedRegion({ type: 'eu', id: 'EU', name: 'European Union' });
        setViewMode('region');
        setSelectedCapital(null);
        openEUPanel();
      }
    }, 250);
  }, [openCountryPanel, openStatePanel, openProvincePanel, openRUOblastPanel, openUKNationPanel, openEUPanel, showTariffHeatmap, electionMode, electionPanel.open]);

  // Hotspot interaction handlers (DOM-based markers)
  const handleHotspotClick = (hotspot, event) => {
    event.stopPropagation();
    event.preventDefault();

    // Pause globe rotation while popover is open
    if (autoRotate) {
      wasAutoRotatingRef.current = true;
      setAutoRotate(false);
    }

    if (mapContainerRef.current && event.currentTarget) {
      const mapRect = mapContainerRef.current.getBoundingClientRect();
      const markerRect = event.currentTarget.getBoundingClientRect();

      const popoverWidth = 320;
      const popoverHeight = 450;
      const padding = 40;

      const markerCenterX = markerRect.left - mapRect.left + markerRect.width / 2;
      const markerCenterY = markerRect.top - mapRect.top + markerRect.height / 2;

      let x = markerCenterX;
      let y = markerCenterY;

      const spaceTop = markerCenterY;
      const spaceBottom = mapRect.height - markerCenterY;
      const spaceLeft = markerCenterX;
      const spaceRight = mapRect.width - markerCenterX;

      if (spaceTop >= popoverHeight + padding) {
        y = markerCenterY - 20;
      } else if (spaceBottom >= popoverHeight + padding) {
        y = markerCenterY + 40;
      } else if (spaceRight >= popoverWidth + padding) {
        x = markerCenterX + popoverWidth / 2 + 20;
        y = Math.max(popoverHeight / 2 + padding, Math.min(markerCenterY, mapRect.height - popoverHeight / 2 - padding));
      } else if (spaceLeft >= popoverWidth + padding) {
        x = markerCenterX - popoverWidth / 2 - 20;
        y = Math.max(popoverHeight / 2 + padding, Math.min(markerCenterY, mapRect.height - popoverHeight / 2 - padding));
      } else {
        y = markerCenterY + 40;
      }

      x = Math.max(popoverWidth / 2 + padding, Math.min(x, mapRect.width - popoverWidth / 2 - padding));
      y = Math.max(padding + 60, Math.min(y, mapRect.height - padding - 60));

      setPopoverPosition({ x, y });
      setPopoverHotspot(hotspot);
      setTooltip({ show: false, text: '', x: 0, y: 0 });
    }
  };

  const handleOpenHotspotInPanel = () => {
    if (popoverHotspot && mapContainerRef.current) {
      const mapRect = mapContainerRef.current.getBoundingClientRect();
      const x = mapRect.width / 2;
      const y = mapRect.height / 2;

      setNewsPanelPosition({ x, y });
      setNewsPanelHotspot(popoverHotspot);
      setPopoverHotspot(null);
      setPopoverPosition(null);
    }
  };

  const handleClosePopover = () => {
    setPopoverHotspot(null);
    setPopoverPosition(null);
    // Resume globe rotation if it was spinning before the popover opened
    if (wasAutoRotatingRef.current) {
      wasAutoRotatingRef.current = false;
      setAutoRotate(true);
    }
  };

  const handleCloseNewsPanel = () => {
    setNewsPanelHotspot(null);
    setNewsPanelPosition(null);
  };

  const updateNewsPanelPosition = (newPosition) => {
    setNewsPanelPosition(newPosition);
  };

  const handleToggleTheme = () => {
    setTheme(prev => {
      const idx = THEMES.findIndex(t => t.id === prev);
      const next = THEMES[(idx + 1) % THEMES.length].id;
      saveTheme(next);
      return next;
    });
  };

  const handleToggleMusic = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (musicPlaying) {
      audio.pause();
      setMusicPlaying(false);
    } else {
      audio.volume = musicVolume;
      audio.play().then(() => setMusicPlaying(true)).catch(() => {});
    }
  };

  const handleVolumeChange = (vol) => {
    setMusicVolume(vol);
    if (audioRef.current) audioRef.current.volume = vol;
  };

  // ─── Fullscreen (includes webkit prefix for Safari / Mac) ───
  const [isFullscreen, setIsFullscreen] = useState(
    !!(document.fullscreenElement || document.webkitFullscreenElement)
  );

  useEffect(() => {
    const onChange = () =>
      setIsFullscreen(!!(document.fullscreenElement || document.webkitFullscreenElement));
    document.addEventListener('fullscreenchange', onChange);
    document.addEventListener('webkitfullscreenchange', onChange);
    return () => {
      document.removeEventListener('fullscreenchange', onChange);
      document.removeEventListener('webkitfullscreenchange', onChange);
    };
  }, []);

  const handleToggleFullscreen = useCallback(() => {
    const el = document.documentElement;
    const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
    if (!fsEl) {
      (el.requestFullscreen || el.webkitRequestFullscreen)?.call(el).catch(() => {});
    } else {
      (document.exitFullscreen || document.webkitExitFullscreen)?.call(document).catch(() => {});
    }
  }, []);

  const handleNavigate = (pageId) => {
    if (pageId === 'privacy') {
      setShowPrivacy(true);
      window.history.pushState(null, '', '/privacy');
      setActivePage(null);
      setShowAccount(false);
      return;
    }
    if (pageId === 'terms') {
      setShowTerms(true);
      window.history.pushState(null, '', '/terms');
      setActivePage(null);
      setShowAccount(false);
      return;
    }
    setActivePage(prev => (prev === pageId ? null : pageId));
    setShowAccount(false);
  };

  const handleClosePrivacy = () => {
    setShowPrivacy(false);
    window.history.pushState(null, '', '/');
  };

  const handleCloseTerms = () => {
    setShowTerms(false);
    window.history.pushState(null, '', '/');
  };

  const handleToggleNav = () => {
    setNavCollapsed(prev => !prev);
  };

  const handleBackToWorld = () => {
    setViewMode('world');
    setSelectedRegion(null);
    setSelectedHotspotId(null);
    setSelectedCapital(null);
    setMiniGlobe(false);
    setSidebarCountryView(null);
  };

  // Double-click: zoom into the clicked country/state centered on click point
  const handleMapDblClick = useCallback((event) => {
    // Cancel pending single-click so it doesn't interfere
    if (clickTimerRef.current) {
      clearTimeout(clickTimerRef.current);
      clickTimerRef.current = null;
    }

    const map = mapRef.current;
    if (!map) return;

    // In globe mode, ignore double-clicks on "space"
    if (useGlobeRef.current) {
      const lngLat = map.unproject(event.point);
      const reprojected = map.project(lngLat);
      const dx = reprojected.x - event.point.x;
      const dy = reprojected.y - event.point.y;
      if (dx * dx + dy * dy > 100) return;
    }

    const features = event.features;
    if (!features || features.length === 0) return;

    // Stop any in-progress animation so flyTo takes effect immediately
    map.stop();

    // Auto-pause globe rotation on double-click zoom
    if (autoRotateRef.current) {
      setAutoRotate(false);
    }

    // Zoom to click location — country-overview level (not too close)
    map.flyTo({
      center: [event.lngLat.lng, event.lngLat.lat],
      zoom: 4,
      duration: 1000,
      essential: true,
    });
  }, []);

  const handleHotspotMouseEnter = (hotspot, event) => {
    if (mapContainerRef.current && !popoverHotspot) {
      const mapRect = mapContainerRef.current.getBoundingClientRect();
      const ageMs = Date.now() - new Date(hotspot.lastUpdated).getTime();
      const text = ageMs < 3600000 ? `${hotspot.name} - Updated ${timeAgo(hotspot.lastUpdated)}` : hotspot.name;
      setTooltip({
        show: true,
        text,
        x: event.clientX - mapRect.left,
        y: event.clientY - mapRect.top
      });
    }
  };

  const handleHotspotMouseLeave = () => {
    setTooltip({ show: false, text: '', x: 0, y: 0 });
  };

  const updatePopoverPosition = (newPosition) => {
    setPopoverPosition(newPosition);
  };

  const getBreadcrumb = () => {
    if (viewMode === 'world') {
      return [{ label: 'World', active: true }];
    } else if (viewMode === 'region') {
      return [
        { label: 'World', active: false, onClick: handleBackToWorld },
        { label: selectedRegion?.name || 'Region', active: true },
      ];
    } else if (viewMode === 'hotspot') {
      const hotspot = hotspots.find(h => h.id === selectedHotspotId);
      return [
        { label: 'World', active: false, onClick: handleBackToWorld },
        { label: hotspot?.name || 'Hotspot', active: true },
      ];
    }
    return [];
  };

  const breadcrumb = getBreadcrumb();

  // Store map ref on load
  const onMapLoad = useCallback((evt) => {
    mapRef.current = evt.target;
    setMapLoaded(true);
    // Smooth, Apple-Maps-like scroll zoom (slower = more controlled)
    const sh = evt.target.scrollZoom;
    if (sh) {
      sh.setWheelZoomRate(1 / 250);
      sh.setZoomRate(1 / 60);
    }
    // Pre-render NATO troop symbol icons for GPU-accelerated symbol layer
    generateTroopIcons(evt.target);
  }, []);

  // Track map center for globe hemisphere visibility check
  const lastZoomRef = useRef(2);
  const [mapCenter, setMapCenter] = useState({ lng: 0, lat: 20 });
  const mapCenterThrottleRef = useRef(null);
  const handleMapMove = useCallback((evt) => {
    const c = evt.viewState;
    if (c) {
      mapCenterRef.current = { lng: c.longitude, lat: c.latitude };
      // Throttled mapCenter state update (~200ms) for components that need reactive hemisphere filtering
      if (!mapCenterThrottleRef.current) {
        mapCenterThrottleRef.current = setTimeout(() => {
          mapCenterThrottleRef.current = null;
          setMapCenter({ lng: mapCenterRef.current.lng, lat: mapCenterRef.current.lat });
        }, 200);
      }
      // Only update zoom state when it changes meaningfully (avoids re-render every frame).
      // Round to nearest 0.5 — overlay components use integer thresholds (2, 3, etc.)
      // so finer resolution just causes unnecessary re-renders during smooth zoom.
      if (c.zoom !== undefined) {
        const rounded = Math.round(c.zoom * 2) / 2;
        if (rounded !== lastZoomRef.current) {
          lastZoomRef.current = rounded;
          setMapZoom(rounded);
        }
      }
    }
  }, []);

  /**
   * Check if a lng/lat is on the visible hemisphere of the globe.
   * Uses great-circle angular distance from map center — if > 90°, it's on the far side.
   * Returns true (visible) when transparent mode is on, globe is off, or point is in front.
   */
  const isMarkerVisible = useCallback((lng, lat) => {
    if (transparentGlobe || !useGlobe) return true;
    const toRad = Math.PI / 180;
    const c = mapCenterRef.current;
    const lat1 = c.lat * toRad;
    const lat2 = lat * toRad;
    const dLng = (lng - c.lng) * toRad;
    const cosAngle = Math.sin(lat1) * Math.sin(lat2) + Math.cos(lat1) * Math.cos(lat2) * Math.cos(dLng);
    return cosAngle > 0.1; // tighter margin — cull before visual edge of globe
  }, [transparentGlobe, useGlobe]);

  const handleRecenter = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    map.flyTo({
      center: [0, 20],
      zoom: 2.0,
      pitch: 0,
      bearing: 0,
      duration: 1400,
      essential: true,
    });
  }, []);

  // ── Memoized overlay callbacks (stable refs prevent overlay re-renders) ──
  const handleConflictTroopClick = useCallback(() => {
    closeCountryPanel();
    setMiniGlobe(false);
    setConflictPanelOpen(true);
  }, [closeCountryPanel]);

  const flyToMarker = useCallback((item, zoomLevel = 5) => {
    if (item.lat && item.lon && mapRef.current) {
      setAutoRotate(false);
      mapRef.current.flyTo({ center: [item.lon, item.lat], zoom: zoomLevel, duration: 1400, essential: true });
    }
  }, []);

  const handleDisasterEventClick = useCallback((event) => flyToMarker(event, 5), [flyToMarker]);
  const handleShippingChokepointClick = useCallback((cp) => flyToMarker(cp, 5), [flyToMarker]);
  const handleRefugeeSituationClick = useCallback((s) => flyToMarker(s, 4), [flyToMarker]);
  const handleRiskCountryClick = useCallback((c) => flyToMarker(c, 5), [flyToMarker]);

  // Keep refs in sync with state
  useEffect(() => { autoRotateRef.current = autoRotate; }, [autoRotate]);
  useEffect(() => { rotateSpeedRef.current = rotateSpeed; }, [rotateSpeed]);
  useEffect(() => { rotateCCWRef.current = rotateCCW; }, [rotateCCW]);
  useEffect(() => { useGlobeRef.current = useGlobe; }, [useGlobe]);

  // Resize map when mini-globe mode changes (container size changes via CSS transition)
  // Also reduce rendering overhead in mini mode for performance
  const miniGlobeRef = useRef(false);
  miniGlobeRef.current = miniGlobe;
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    // Wait for CSS transition to complete before triggering resize
    const timer = setTimeout(() => {
      map.resize();
      // In mini mode, zoom out a bit for a nice globe overview
      if (miniGlobe) {
        map.easeTo({ zoom: Math.min(map.getZoom(), 1.8), duration: 600 });
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [miniGlobe]);

  // Fly to conflict center and stop rotation when a conflict is toggled on
  const prevConflictModeRef = useRef(conflictMode);
  const prevActiveConflictsRef = useRef(activeConflicts);
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;

    // Russia-Ukraine toggled on (skip auto-zoom during preset application)
    if (conflictMode && !prevConflictModeRef.current && !presetApplyingRef.current) {
      setAutoRotate(false);
      setConflictShowTroops(true);
      const center = COAT_OF_ARMS.ukraine; // lat: 49.0, lon: 32.0
      map.flyTo({ center: [center.lon, center.lat], zoom: 5, duration: 2000, essential: true });
    }
    prevConflictModeRef.current = conflictMode;

    // Additional conflicts toggled on (skip during preset application)
    const CONFLICT_CENTERS = {
      'iran-israel': { lat: 32.5, lon: 53.0 },
    };
    for (const id of Object.keys(activeConflicts)) {
      if (!prevActiveConflictsRef.current[id] && CONFLICT_CENTERS[id] && !presetApplyingRef.current) {
        setAutoRotate(false);
        const c = CONFLICT_CENTERS[id];
        map.flyTo({ center: [c.lon, c.lat], zoom: 5, duration: 2000, essential: true });
        // Auto-enable US Installations & Fleet for Iran conflict
        if (id === 'iran-israel') {
          setShowUSBases(true);
          setShowCSGs(true);
        }
        break; // only fly to the first newly-toggled conflict
      }
    }
    prevActiveConflictsRef.current = activeConflicts;
  }, [conflictMode, activeConflicts, mapLoaded]);

  // Auto-rotate globe
  useEffect(() => {
    if (!useGlobe || !autoRotate || !mapLoaded) return;
    const map = mapRef.current;
    if (!map) return;

    let animId;
    let resumeTimer = null;
    let frameCount = 0;

    function rotate() {
      if (!autoRotateRef.current || userInteractingRef.current) {
        animId = requestAnimationFrame(rotate);
        return;
      }
      // Update every 3rd frame (~20fps) to reduce render pressure while staying smooth
      frameCount++;
      if (frameCount % 3 === 0) {
        const center = map.getCenter();
        const delta = rotateCCWRef.current ? rotateSpeedRef.current : -rotateSpeedRef.current;
        map.setCenter([center.lng + delta * 3, center.lat]);
      }
      animId = requestAnimationFrame(rotate);
    }

    // Pause rotation while user interacts (including zoom)
    const onInteractionStart = () => {
      clearTimeout(resumeTimer);
      userInteractingRef.current = true;
    };
    const onInteractionEnd = () => {
      // Small delay before resuming so zoom animations can finish
      clearTimeout(resumeTimer);
      resumeTimer = setTimeout(() => { userInteractingRef.current = false; }, 800);
    };

    map.on('mousedown', onInteractionStart);
    map.on('touchstart', onInteractionStart);
    map.on('dragstart', onInteractionStart);
    map.on('zoomstart', onInteractionStart);
    map.on('wheel', onInteractionStart);
    map.on('mouseup', onInteractionEnd);
    map.on('touchend', onInteractionEnd);
    map.on('dragend', onInteractionEnd);
    map.on('zoomend', onInteractionEnd);

    animId = requestAnimationFrame(rotate);

    return () => {
      cancelAnimationFrame(animId);
      clearTimeout(resumeTimer);
      map.off('mousedown', onInteractionStart);
      map.off('touchstart', onInteractionStart);
      map.off('dragstart', onInteractionStart);
      map.off('zoomstart', onInteractionStart);
      map.off('wheel', onInteractionStart);
      map.off('mouseup', onInteractionEnd);
      map.off('touchend', onInteractionEnd);
      map.off('dragend', onInteractionEnd);
      map.off('zoomend', onInteractionEnd);
    };
  }, [useGlobe, autoRotate, mapLoaded]);

  return (
    <WindowManagerProvider>
    <>
    <div className={`app ${sidebarExpanded ? '' : 'sidebar-is-collapsed'}`}>
      <audio ref={audioRef} src="/suspense_music.mp3" loop preload="auto" />
      <Navbar
        ref={navbarRef}
        title="monitr"
        logoSrc="/earth.png"
        activePage={activePage}
        onNavigate={handleNavigate}
        theme={theme}
        themes={THEMES}
        onToggleTheme={handleToggleTheme}
        onSetTheme={setTheme}
        useGlobe={useGlobe}
        onToggleGlobe={handleToggleGlobe}
        streamOpen={streamOpen}
        onToggleStream={() => setStreamOpen(prev => !prev)}
        chatOpen={chatOpen}
        onToggleChat={() => setChatOpen(prev => !prev)}
        musicPlaying={musicPlaying}
        onToggleMusic={handleToggleMusic}
        musicVolume={musicVolume}
        onVolumeChange={handleVolumeChange}
        isFullscreen={isFullscreen}
        onToggleFullscreen={handleToggleFullscreen}
        collapsed={navCollapsed}
        onToggleCollapse={handleToggleNav}
        onOpenAccount={() => { setShowAccount(true); setActivePage(null); }}
      />

      <div className="app-body">
        {/* Mobile sidebar backdrop — tap to close */}
        {isMobile && sidebarExpanded && (
          <div className="mobile-sidebar-backdrop" onClick={() => setSidebarExpanded(false)} />
        )}
        {/* Sidebar */}
        <div className={`sidebar ${sidebarExpanded ? 'expanded' : 'collapsed'}${sidebarResizing ? ' sidebar-resizing' : ''}`} style={{ '--panel-opacity': panelOpacity, ...(sidebarExpanded ? (isMobile ? {} : { width: sidebarWidth }) : {}) }}>
          <div className="sidebar-header">
            {viewMode !== 'world' && (
              <div className="sidebar-breadcrumb">
                {breadcrumb.map((item, idx) => (
                  <span key={idx}>
                    <span
                      className={`breadcrumb-item ${item.active ? 'active' : ''}`}
                      onClick={item.onClick}
                    >
                      {item.label}
                    </span>
                    {idx < breadcrumb.length - 1 && <span className="breadcrumb-separator"> / </span>}
                  </span>
                ))}
              </div>
            )}
            {sidebarExpanded && (
              <div className="sidebar-search-wrapper">
                <div className="sidebar-search-container">
                  <svg className="sidebar-search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                  <input
                    ref={sidebarSearchRef}
                    type="text"
                    className="sidebar-search-input"
                    placeholder="Search panels, conflicts..."
                    value={sidebarSearchQuery}
                    onChange={(e) => setSidebarSearchQuery(e.target.value)}
                    onFocus={() => setSidebarSearchFocused(true)}
                    onBlur={() => setTimeout(() => setSidebarSearchFocused(false), 200)}
                  />
                  {sidebarSearchQuery && (
                    <button className="sidebar-search-clear" onClick={() => { setSidebarSearchQuery(''); sidebarSearchRef.current?.focus(); }}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                      </svg>
                    </button>
                  )}
                </div>
                {sidebarSearchFocused && sidebarSearchQuery.trim() && (() => {
                  const q = sidebarSearchQuery.toLowerCase();
                  const all = [
                    ...PANEL_INDEX.map(p => ({ ...p, category: 'Panel' })),
                    ...CONFLICT_INDEX.map(c => ({ ...c, category: 'Conflict' })),
                    ...COUNTRY_INDEX,
                  ];
                  const filtered = all.filter(item => `${item.label} ${item.keywords}`.toLowerCase().includes(q)).slice(0, 8);
                  if (!filtered.length) return (
                    <div className="sidebar-search-results">
                      <div className="sidebar-search-empty">No results</div>
                    </div>
                  );
                  return (
                    <div className="sidebar-search-results">
                      {filtered.map((item, i) => (
                        <button
                          key={`${item.category}-${item.id}-${i}`}
                          className="sidebar-search-result"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            setSidebarSearchQuery('');
                            setSidebarSearchFocused(false);
                            if (item.category === 'Panel') {
                              const panelMap = {
                                health: setShowHealthPanel, cyber: setShowCyberPanel,
                                commodities: setShowCommoditiesPanel, refugees: setShowRefugeePanel,
                                shipping: () => { setShowShippingMode(true); setShowShippingPanel(true); },
                                sanctions: setShowSanctionsPanel, court: setShowCourtPanel,
                                stability: setShowStabilityPanel, tension: setShowTensionPanel,
                                briefing: setShowBriefingPanel, elections: () => setElectionMode(true),
                                climate: setShowClimatePanel, nuclear: setShowNuclearPanel, aitech: setShowAiTechPanel,
                                fred: () => openCountryPanel('United States'), earthquakes: setShowEarthquakePanel,
                                bls: () => openCountryPanel('United States'),
                                energy: setShowEnergyPanel, edgar: setShowEdgarPanel,
                                treasury: () => openCountryPanel('United States'), 'food-security': setShowFoodSecurityPanel,
                                'recession-index': () => openCountryPanel('United States'), 'supply-chain': () => { setShowShippingPanel(true); setShowShippingMode(true); },
                                census: () => openCountryPanel('United States'),
                              };
                              const setter = panelMap[item.id];
                              if (typeof setter === 'function') setter(true);
                            } else if (item.category === 'Conflict') {
                              if (item.id === 'ukraine-russia') {
                                setActiveConflicts(prev => ({ ...prev, 'ukraine-russia': true }));
                              } else {
                                setActiveConflicts(prev => ({ ...prev, [item.id]: true }));
                                setConflictPanels(prev => ({ ...prev, [item.id]: true }));
                              }
                            }
                          }}
                        >
                          <span className={`sidebar-search-badge sidebar-search-badge--${item.category.toLowerCase()}`}>
                            {item.category}
                          </span>
                          <span className="sidebar-search-label">{item.label}</span>
                        </button>
                      ))}
                    </div>
                  );
                })()}
              </div>
            )}
            {sidebarExpanded && (
              <div className="sidebar-tabs-row">
                <div className="sidebar-tabs" role="tablist" aria-label="Sidebar">
                  {sidebarTabOrder.map(tab => (
                    <button
                      key={tab.id}
                      type="button"
                      className={`sidebar-tab ${sidebarTab === tab.id ? 'active' : ''}`}
                      draggable
                      onDragStart={(e) => {
                        dragTabRef.current = tab.id;
                        e.currentTarget.classList.add('dragging');
                        e.dataTransfer.effectAllowed = 'move';
                      }}
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.currentTarget.classList.add('drag-over');
                      }}
                      onDragLeave={(e) => {
                        e.currentTarget.classList.remove('drag-over');
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        e.currentTarget.classList.remove('drag-over');
                        const from = dragTabRef.current;
                        const to = tab.id;
                        if (from && from !== to) {
                          setSidebarTabOrder(prev => {
                            const arr = [...prev];
                            const fromIdx = arr.findIndex(t => t.id === from);
                            const toIdx = arr.findIndex(t => t.id === to);
                            if (fromIdx === -1 || toIdx === -1) return prev;
                            const [moved] = arr.splice(fromIdx, 1);
                            arr.splice(toIdx, 0, moved);
                            return arr;
                          });
                        }
                        dragTabRef.current = null;
                      }}
                      onDragEnd={(e) => {
                        e.currentTarget.classList.remove('dragging');
                        dragTabRef.current = null;
                      }}
                      onClick={() => {
                        if (sidebarTab === tab.id) {
                          setSidebarExpanded(false);
                        } else {
                          setSidebarTab(tab.id);
                          setSidebarExpanded(true);
                        }
                      }}
                      role="tab"
                      aria-selected={sidebarTab === tab.id}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
                <button
                  className="sidebar-toggle"
                  onClick={() => setSidebarExpanded(false)}
                  aria-label="Collapse sidebar"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="15 18 9 12 15 6" />
                  </svg>
                </button>
              </div>
            )}
          </div>

          <div className={`sidebar-content${miniGlobe && sidebarExpanded && sidebarTab === 'world' ? ' sidebar-content--with-earth' : ''}${sidebarCountryView && sidebarExpanded ? ' sidebar-content--country-view' : ''}`}>
            {/* ═══ Country View (schematic) ═══ */}
            {sidebarExpanded && sidebarCountryView && sidebarTab === 'world' && countryPanel.data && (() => {
              const d = countryPanel.data;
              // Determine suggested overlays based on country & active conflicts
              const suggestedOverlays = [];
              if (activeConflicts && Object.keys(activeConflicts).some(k => activeConflicts[k])) {
                suggestedOverlays.push({ label: 'Conflict Zones', badge: 'Active' });
              }
              suggestedOverlays.push({ label: 'Stability Monitor' });
              suggestedOverlays.push({ label: 'Country Risk' });
              if (d.name === 'United States') {
                suggestedOverlays.push({ label: 'US State Borders' });
                suggestedOverlays.push({ label: 'Tariffs & Trade' });
              }
              if (['Russia', 'Ukraine', 'Iran', 'Israel', 'China', 'North Korea'].includes(d.name)) {
                suggestedOverlays.push({ label: 'Nuclear Threats', badge: 'Relevant' });
                suggestedOverlays.push({ label: 'Sanctions' });
              }
              if (['Syria', 'Yemen', 'Sudan', 'Ethiopia', 'Somalia', 'Afghanistan'].includes(d.name)) {
                suggestedOverlays.push({ label: 'Food Security', badge: 'Critical' });
                suggestedOverlays.push({ label: 'Health & Pandemics' });
              }
              return (
                <div className="sidebar-country-view">
                  {/* Header: back + flag + name */}
                  <div className="scv-header">
                    <button className="scv-back-btn" onClick={() => { setSidebarCountryView(null); closeCountryPanel(); setMiniGlobe(false); }} title="Back to World">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg>
                    </button>
                    {d.flagUrl ? (
                      <img className="scv-flag" src={d.flagUrl} alt={`${d.name} flag`} loading="lazy" />
                    ) : d.flag ? (
                      <span style={{ fontSize: 32 }}>{d.flag}</span>
                    ) : null}
                    <div className="scv-title-block">
                      <h2 className="scv-country-name">{d.name}</h2>
                      <div className="scv-region">{d.region}{d.subregion ? ` / ${d.subregion}` : ''}</div>
                    </div>
                  </div>

                  {/* Leader card */}
                  <div className="scv-leader-card">
                    {d.leaderPhoto ? (
                      <img className="scv-leader-photo" src={d.leaderPhoto} alt={d.leader} loading="lazy" />
                    ) : (
                      <div className="scv-leader-photo-placeholder">👤</div>
                    )}
                    <div className="scv-leader-info">
                      <div className="scv-leader-name">{d.leader || 'Unknown'}</div>
                      <div className="scv-leader-title">{d.leaderTitle || 'Head of State'}</div>
                    </div>
                  </div>

                  {/* Info grid */}
                  <div className="scv-info-grid">
                    <div className="scv-info-item">
                      <div className="scv-info-label">Capital</div>
                      <div className="scv-info-value">{d.capital || '—'}</div>
                    </div>
                    <div className="scv-info-item">
                      <div className="scv-info-label">Population</div>
                      <div className="scv-info-value">{d.population || '—'}</div>
                    </div>
                    <div className="scv-info-item">
                      <div className="scv-info-label">Currency</div>
                      <div className="scv-info-value">{d.currency?.name || '—'}</div>
                    </div>
                    <div className="scv-info-item">
                      <div className="scv-info-label">Languages</div>
                      <div className="scv-info-value">{d.languages?.slice(0, 2).join(', ') || '—'}</div>
                    </div>
                    <div className="scv-info-item">
                      <div className="scv-info-label">Area</div>
                      <div className="scv-info-value">{d.area ? `${d.area.toLocaleString()} km²` : '—'}</div>
                    </div>
                    <div className="scv-info-item">
                      <div className="scv-info-label">Continent</div>
                      <div className="scv-info-value">{d.continent || d.region || '—'}</div>
                    </div>
                    {d.cca2 && (
                      <div className="scv-info-item">
                        <div className="scv-info-label">ISO Code</div>
                        <div className="scv-info-value">{d.cca2}</div>
                      </div>
                    )}
                    {d.dialingCode && (
                      <div className="scv-info-item">
                        <div className="scv-info-label">Dialing</div>
                        <div className="scv-info-value">{d.dialingCode}</div>
                      </div>
                    )}
                  </div>

                  {/* Tabs: Info | Suggested Overlays | News */}
                  <div className="scv-tabs">
                    <button className={`scv-tab ${countryViewTab === 'info' ? 'active' : ''}`} onClick={() => setCountryViewTab('info')}>Info</button>
                    <button className={`scv-tab ${countryViewTab === 'overlays' ? 'active' : ''}`} onClick={() => setCountryViewTab('overlays')}>Overlays</button>
                    <button className={`scv-tab ${countryViewTab === 'news' ? 'active' : ''}`} onClick={() => setCountryViewTab('news')}>News</button>
                  </div>

                  {/* Tab content */}
                  {countryViewTab === 'info' && (
                    <div>
                      <div className="scv-section-title">Additional Details</div>
                      <div className="scv-info-grid" style={{ marginTop: 8 }}>
                        {d.tld && <div className="scv-info-item"><div className="scv-info-label">TLD</div><div className="scv-info-value">{d.tld}</div></div>}
                        {d.drivingSide && <div className="scv-info-item"><div className="scv-info-label">Driving Side</div><div className="scv-info-value" style={{ textTransform: 'capitalize' }}>{d.drivingSide}</div></div>}
                        {d.demonym && <div className="scv-info-item"><div className="scv-info-label">Demonym</div><div className="scv-info-value">{d.demonym}</div></div>}
                        {d.gini && <div className="scv-info-item"><div className="scv-info-label">GINI Index</div><div className="scv-info-value">{typeof d.gini === 'object' ? Object.values(d.gini)[0] : d.gini}</div></div>}
                        {d.borders?.length > 0 && <div className="scv-info-item" style={{ gridColumn: '1 / -1' }}><div className="scv-info-label">Borders</div><div className="scv-info-value" style={{ whiteSpace: 'normal' }}>{d.borders.join(', ')}</div></div>}
                      </div>
                      {marketData && (
                        <>
                          <div className="scv-section-title" style={{ marginTop: 12 }}>Markets</div>
                          <div className="scv-info-grid" style={{ marginTop: 8 }}>
                            {marketData.index && <div className="scv-info-item"><div className="scv-info-label">Index</div><div className="scv-info-value">{marketData.index.name}: {marketData.index.value}</div></div>}
                            {currencyData && <div className="scv-info-item"><div className="scv-info-label">vs USD</div><div className="scv-info-value">{currencyData.rate?.toFixed(4)}</div></div>}
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  {countryViewTab === 'overlays' && (
                    <div>
                      <div className="scv-section-title">Suggested Overlays</div>
                      <div className="scv-overlays-list" style={{ marginTop: 8 }}>
                        {suggestedOverlays.map((ov, i) => (
                          <div key={i} className="scv-overlay-item">
                            <span>{ov.label}</span>
                            {ov.badge && <span className="scv-overlay-badge">{ov.badge}</span>}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {countryViewTab === 'news' && (
                    <div>
                      <div className="scv-section-title">Country News</div>
                      <NewsFeed
                        items={filteredDisplayFeed.filter(item => {
                          const t = (item.title || '').toLowerCase() + ' ' + (item.description || '').toLowerCase();
                          return t.includes((d.name || '').toLowerCase());
                        }).slice(0, 20)}
                        viewMode="region"
                        selectedRegion={{ type: 'country', name: d.name }}
                        onBackToWorld={() => {}}
                      />
                    </div>
                  )}
                </div>
              );
            })()}

            {/* ═══ Normal sidebar content (when no country view) ═══ */}
            {!(sidebarCountryView && sidebarExpanded && sidebarTab === 'world' && countryPanel.data) && (
            <>
            {/* Controls section wrapper for mini-earth layout */}
            {miniGlobe && sidebarExpanded && sidebarTab === 'world' ? (
              <div className="sidebar-section-controls">
                {feedLoading && (
                  <div className="notice" style={{ marginBottom: '12px' }}>Loading live feed...</div>
                )}
                {feedError && (
                  <div className="notice" style={{ marginBottom: '12px' }}>Feed unavailable: {feedError.message}</div>
                )}
                <div className="source-toggles">
                  <div className="preset-tabs">
                    {PRESETS.map(p => (
                      <div key={p.id} className="preset-tab" onClick={p.apply} title={p.desc}>
                        <span className="preset-tab-icon">{p.id === 'clean' ? '◇' : p.id === 'conflict' ? '⬡' : p.id === 'markets' ? '◈' : '⬢'}</span>
                        <span className="preset-tab-label">{p.label}</span>
                      </div>
                    ))}
                  </div>
                  <div className="folder-grid">
                    {[
                      { id: 'live-data', icon: '◉', label: 'Live Data' },
                      { id: 'us-politics', icon: '⚑', label: 'US Politics' },
                      { id: 'conflicts', icon: '⚔', label: 'Conflicts' },
                      { id: 'intel', icon: '◎', label: 'Intel' },
                      { id: 'disasters', icon: '⚠', label: 'Security' },
                      { id: 'env-tech', icon: '❖', label: 'Env & Tech' },
                      { id: 'trade', icon: '⬙', label: 'Trade' },
                      { id: 'elections', icon: '⬡', label: 'Elections' },
                      { id: 'geopolitical', icon: '◆', label: 'Geopolitics' },
                      { id: 'lifestyle', icon: '✦', label: 'Lifestyle' },
                    ].map(f => (
                      <div
                        key={f.id}
                        className={`folder-card ${openSections.has(f.id) ? 'folder-card--open' : ''}`}
                        onClick={() => toggleSection(f.id)}
                      >
                        <span className="folder-card-icon">{f.icon}</span>
                        <span className="folder-card-label">{f.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : null}

            {/* News section wrapper for mini-earth layout */}
            {miniGlobe && sidebarExpanded && sidebarTab === 'world' ? (
              <div className="sidebar-section-news">
                <NewsFeed
                  items={filteredDisplayFeed}
                  viewMode={viewMode}
                  selectedRegion={selectedRegion}
                  onBackToWorld={handleBackToWorld}
                />
              </div>
            ) : null}

            {/* Mini Earth is positioned via CSS over the sidebar bottom-left area */}

            {/* ═══ Standard (non-split) content when NOT in mini-globe mode ═══ */}
            {!(miniGlobe && sidebarTab === 'world') && (
            <>
            {sidebarTab === 'world' && feedLoading && sidebarExpanded && (
              <div className="notice" style={{ marginBottom: '12px' }}>
                Loading live feed...
              </div>
            )}
            {sidebarTab === 'world' && feedError && sidebarExpanded && (
              <div className="notice" style={{ marginBottom: '12px' }}>
                Feed unavailable: {feedError.message}
              </div>
            )}

            {/* ═══ Folder-Card Layer Grid ═══ */}
            {sidebarExpanded && sidebarTab === 'world' && (
              <div className="source-toggles">
                {/* ── Preset Tabs ── */}
                <div className="preset-tabs">
                  {PRESETS.map(p => (
                    <div key={p.id} className="preset-tab" onClick={p.apply} title={p.desc}>
                      <span className="preset-tab-icon">{p.id === 'clean' ? '◇' : p.id === 'conflict' ? '⬡' : p.id === 'markets' ? '◈' : '⬢'}</span>
                      <span className="preset-tab-label">{p.label}</span>
                    </div>
                  ))}
                </div>

                {/* ── Folder Card Grid ── */}
                <div className="folder-grid">
                  {[
                    { id: 'live-data', icon: '◉', label: 'Live Data' },
                    { id: 'us-politics', icon: '⚑', label: 'US Politics' },
                    { id: 'conflicts', icon: '⚔', label: 'Conflicts' },
                    { id: 'intel', icon: '◎', label: 'Intel' },
                    { id: 'disasters', icon: '⚠', label: 'Security' },
                    { id: 'env-tech', icon: '❖', label: 'Env & Tech' },
                    { id: 'trade', icon: '⬙', label: 'Trade' },
                    { id: 'elections', icon: '⬡', label: 'Elections' },
                    { id: 'geopolitical', icon: '◆', label: 'Geopolitics' },
                    { id: 'lifestyle', icon: '✦', label: 'Lifestyle' },
                  ].map(f => (
                    <div
                      key={f.id}
                      className={`folder-card ${openSections.has(f.id) ? 'folder-card--open' : ''}`}
                      onClick={() => toggleSection(f.id)}
                    >
                      <span className="folder-card-icon">{f.icon}</span>
                      <span className="folder-card-label">{f.label}</span>
                    </div>
                  ))}
                </div>

                {/* Drawers render as snap-zone panels over the map */}
              </div>
            )}

            {/* News Feed */}
            {sidebarExpanded && sidebarTab === 'world' && (
              <NewsFeed
                items={filteredDisplayFeed}
                viewMode={viewMode}
                selectedRegion={selectedRegion}
                onBackToWorld={handleBackToWorld}
              />
            )}

            {/* Overlays Tab */}
            {sidebarExpanded && sidebarTab === 'overlays' && (
              <div className="settings-panel">
                <div className="toggle-group-title">Map Overlays</div>
                <div className="settings-group">
                  <label className="switch switch-neutral switch-disabled">
                    <span className="switch-label">Timezones (WIP)<InfoTip tip="Timezone boundary overlay with live local times. Coming soon." /></span>
                    <input type="checkbox" checked={false} disabled />
                    <span className="slider" />
                  </label>
                  {[
                    { id: 'us', label: 'US State Borders', state: showUSStates, set: setShowUSStates, tip: 'Show US state boundary lines on the map. Sources: US Census Bureau TIGER/Line.' },
                    { id: 'ca', label: 'CA Province Borders', state: showCAProvinces, set: setShowCAProvinces, tip: 'Show Canadian province and territory boundaries. Sources: Statistics Canada geographic data.' },
                    { id: 'in', label: 'IN State Borders', state: showINStates, set: setShowINStates, tip: 'Show Indian state and union territory boundaries. Sources: Survey of India.' },
                    { id: 'ru', label: 'RU Oblast Borders', state: showRUOblasts, set: setShowRUOblasts, tip: 'Show Russian federal subject (oblast) boundaries. Sources: OpenStreetMap administrative data.' },
                    { id: 'uk', label: 'UK Nation Borders', state: showUKNations, set: setShowUKNations, tip: 'Show UK constituent nation boundaries (England, Scotland, Wales, N. Ireland). Sources: ONS Geography.' },
                    { id: 'eu', label: 'EU Country Borders', state: showEUCountries, set: setShowEUCountries, tip: 'Show EU member state boundaries. Sources: Eurostat GISCO geographic data.' },
                  ].map(b => (
                    <label key={b.id} className="switch switch-neutral">
                      <span className="switch-label">{b.label}<InfoTip tip={b.tip} /></span>
                      <input type="checkbox" checked={b.state} onChange={() => b.set(prev => !prev)} />
                      <span className="slider" />
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Sources Tab */}
            {sidebarExpanded && sidebarTab === 'sources' && (
              <div className="settings-panel">
                <div className="toggle-group-title">Data Sources</div>
                <div className="settings-group">
                  {[
                    { id: 'news', label: 'Major News', tone: 'news', tip: 'Major news outlet aggregation — Reuters, AP, BBC, Al Jazeera, and more. Sources: RSS/API feeds from top-tier news organizations.' },
                    { id: 'reddit', label: 'Reddit', tone: 'reddit', tip: 'Reddit posts from geopolitics, worldnews, and conflict subreddits. Sources: Reddit API.' },
                    { id: 'twitter', label: 'Twitter', tone: 'twitter', tip: 'Twitter/X posts from verified journalists, officials, and OSINT accounts. Sources: Twitter/X API.' },
                  ].map((layer) => (
                    <label key={layer.id} className={`switch switch-${layer.tone}`}>
                      <span className="switch-label">{layer.label}<InfoTip tip={layer.tip} /></span>
                      <input
                        type="checkbox"
                        checked={enabledLayers[layer.id]}
                        onChange={() => toggleLayer(layer.id)}
                      />
                      <span className="slider" />
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Themes Tab */}
            {sidebarExpanded && sidebarTab === 'themes' && (
              <div className="themes-panel">
                <div className="toggle-group-title">Theme</div>
                <div className="themes-grid">
                  {THEMES.map(t => (
                    <button
                      key={t.id}
                      className={`theme-card ${theme === t.id ? 'theme-card-active' : ''}`}
                      onClick={() => { setTheme(t.id); saveTheme(t.id); }}
                    >
                      <div className={`theme-card-preview theme-preview-${t.id}`}>
                        <div className="theme-preview-bar" />
                        <div className="theme-preview-body">
                          <div className="theme-preview-sidebar" />
                          <div className="theme-preview-map" />
                        </div>
                      </div>
                      <span className="theme-card-label">{t.label.split(' ')[0]}</span>
                    </button>
                  ))}
                </div>

                <div className="toggle-group-title" style={{ marginTop: '20px' }}>Globe Effects</div>
                <div className="settings-group">
                  <label className="switch switch-neutral">
                    <span className="switch-label">Holographic Borders</span>
                    <input
                      type="checkbox"
                      checked={holoMode}
                      onChange={() => setHoloMode(prev => !prev)}
                    />
                    <span className="slider" />
                  </label>
                  <label className={`switch switch-neutral ${!useGlobe ? 'switch-disabled' : ''}`}>
                    <span className="switch-label">Transparent Globe</span>
                    <input
                      type="checkbox"
                      checked={transparentGlobe}
                      onChange={() => setTransparentGlobe(prev => !prev)}
                      disabled={!useGlobe}
                    />
                    <span className="slider" />
                  </label>
                  <label className={`switch switch-neutral ${!useGlobe ? 'switch-disabled' : ''}`}>
                    <span className="switch-label">Earth Atmosphere Halo</span>
                    <input
                      type="checkbox"
                      checked={visualLayers.earthGlow}
                      onChange={() => toggleVisualLayer('earthGlow')}
                      disabled={!useGlobe}
                    />
                    <span className="slider" />
                  </label>
                </div>

                <div className="toggle-group-title" style={{ marginTop: '20px' }}>Map Visuals</div>
                <div className="settings-group">
                  {[
                    { key: 'contours', label: 'Micro Topographic Contours' },
                    { key: 'countryFill', label: 'Country Fill Color' },
                    { key: 'hillshade', label: 'Elevation / Hillshade (WIP)' },
                    { key: 'heatmap', label: 'Population Heatmap (WIP)' },
                  ].map(({ key, label }) => (
                    <label key={key} className="switch switch-neutral">
                      <span className="switch-label">{label}</span>
                      <input
                        type="checkbox"
                        checked={visualLayers[key]}
                        onChange={() => toggleVisualLayer(key)}
                      />
                      <span className="slider" />
                    </label>
                  ))}
                </div>
              </div>
            )}

            {sidebarExpanded && sidebarTab === 'settings' && (
              <div className="settings-panel">
                {/* ─── Display ─── */}
                <div className="toggle-group-title">Display</div>
                <div className="settings-group">
                  <div className="opacity-slider-group">
                    <span className="switch-label">Text Size</span>
                    <div className="text-size-selector">
                      {[
                        { id: 'small', label: 'S' },
                        { id: 'medium', label: 'M' },
                        { id: 'large', label: 'L' },
                      ].map(s => (
                        <button
                          key={s.id}
                          className={`text-size-btn${textSize === s.id ? ' active' : ''}`}
                          onClick={() => setTextSize(s.id)}
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="opacity-slider-group">
                    <span className="switch-label">Panel Opacity</span>
                    <input
                      type="range"
                      className="opacity-slider"
                      min="0.15"
                      max="1"
                      step="0.05"
                      value={panelOpacity}
                      onChange={(e) => setPanelOpacity(Number(e.target.value))}
                    />
                    <span className="opacity-value">{Math.round(panelOpacity * 100)}%</span>
                  </div>
                  <label className="switch switch-neutral">
                    <span className="switch-label">News Ticker</span>
                    <input type="checkbox" checked={showNewsTicker} onChange={() => setShowNewsTicker(p => !p)} />
                    <span className="slider" />
                  </label>
                </div>

                {/* ─── Units & Language ─── */}
                <div className="toggle-group-title" style={{ marginTop: '16px' }}>Units & Language</div>
                <div className="settings-group">
                  <div className="temp-unit-toggle">
                    <span className="switch-label">Temperature</span>
                    <div className="temp-unit-btns">
                      <button
                        className={`temp-unit-btn${tempUnit === 'F' ? ' active' : ''}`}
                        onClick={() => setTempUnit('F')}
                      >°F</button>
                      <button
                        className={`temp-unit-btn${tempUnit === 'C' ? ' active' : ''}`}
                        onClick={() => setTempUnit('C')}
                      >°C</button>
                    </div>
                  </div>
                  <div className="lang-selector">
                    <span className="switch-label" style={{ marginBottom: 4, display: 'block' }}>Language</span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                      <button
                        className={`lang-btn active`}
                        title="English"
                      >
                        English
                      </button>
                      {supportedLanguages.filter(l => l.code !== 'en').map(l => (
                        <button
                          key={l.code}
                          className="lang-btn"
                          title={`${l.label} — coming soon`}
                          disabled
                          style={{ opacity: 0.35, cursor: 'not-allowed' }}
                        >
                          {l.nativeLabel}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* ─── Dashboard Layout ─── */}
                <div className="toggle-group-title" style={{ marginTop: '16px' }}>Dashboard Layout</div>
                <div className="settings-group">
                  <div className="dashboard-config-row">
                    <button
                      className="dashboard-config-btn"
                      onClick={handleSaveDashboard}
                      title="Save your current panel layout, open sections, and preferences"
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" /><polyline points="17 21 17 13 7 13 7 21" /><polyline points="7 3 7 8 15 8" /></svg>
                      Save Layout
                    </button>
                    <button
                      className="dashboard-config-btn"
                      onClick={handleLoadDashboard}
                      title="Restore your previously saved layout"
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="1 4 1 10 7 10" /><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" /></svg>
                      Load Layout
                    </button>
                  </div>
                  {dashboardSaveMsg && (
                    <div className="dashboard-config-msg">{dashboardSaveMsg}</div>
                  )}
                  <div className="dashboard-config-note">
                    {isAuthenticated
                      ? 'Layout syncs to your account across devices.'
                      : 'Sign in to save layout across devices.'}
                  </div>
                </div>
              </div>
            )}


            {/* Chat moved to navbar PanelWindow */}
            </>
            )}
            {/* end standard non-split content */}
            </>
            )}
            {/* end normal sidebar content (not country view) */}

            {!sidebarExpanded && (
              <div className="sidebar-expand-area" onClick={() => setSidebarExpanded(true)} title="Expand sidebar">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </div>
            )}
          </div>
          {/* Right-edge resize handle */}
          {sidebarExpanded && (
            <div className="sidebar-resize-handle" onMouseDown={handleSidebarResizeStart} />
          )}
        </div>

        {/* Map */}
        <div className={`map-container${useGlobe ? ' globe-mode' : ''}${miniGlobe ? ' mini-globe-mode' : ''}${mapControlsCollapsed ? ' map-controls-hidden' : ''}`} ref={mapContainerRef}>
        {/* Projection transition overlay */}
        {projectionTransition && (
          <div className={`projection-transition projection-transition--${projectionTransition}`} />
        )}
        {/* Earth Overlay - scan line, atmospheric glow */}
        <EarthOverlay useGlobe={!isMobile && useGlobe} earthGlow={visualLayers.earthGlow} map={mapRef.current} />

        {/* ═══ Snap-Zone Floating Drawers ═══ */}
        {[
          { id: 'live-data', icon: '◉', label: 'Live Data', content: (
            <>
              <div className="source-group-items">
                <label className="switch switch-neutral">
                  <span className="switch-label">Stability Monitor<InfoTip tip="Tracks global instability: protests, military movements, coups, and assassinations. Includes protest heatmap, military indicator overlays, and refugee flow tracking. Sources: ACLED, OSINT aggregators." /></span>
                  <input type="checkbox" checked={stabilityMode} onChange={() => { setStabilityMode(prev => { if (prev) setShowStabilityPanel(false); return !prev; }); }} />
                  <span className="slider" />
                </label>
                {[
                  { id: 'severeWeather', label: 'Severe Weather', tone: 'flights', disabled: false, kbd: '5', tip: 'Earthquakes, storms, volcanoes, and natural disaster tracking with map overlays. Sources: USGS, NWS, NASA EONET, ReliefWeb API.' },
                  { id: 'flights', label: 'Flights', tone: 'flights', disabled: false, tip: 'Real-time global flight tracking — 10,000+ live aircraft positions from OpenSky Network ADS-B data.' },
                ].map((layer) => (
                  <label key={layer.id} className={`switch switch-${layer.tone} ${layer.disabled ? 'switch-disabled' : ''}`}>
                    <span className="switch-label">{layer.label}{layer.kbd && <kbd style={{fontSize:'10px',padding:'0 3px',border:'1px solid rgba(255,255,255,0.15)',borderRadius:'2px',marginLeft:'4px'}}>{layer.kbd}</kbd>}<InfoTip tip={layer.tip} /></span>
                    <input type="checkbox" checked={enabledLayers[layer.id]} onChange={() => !layer.disabled && toggleLayer(layer.id)} disabled={layer.disabled} />
                    <span className="slider" />
                  </label>
                ))}
              </div>
              {stabilityMode && (
                <div className="stability-sidebar-info" style={{ marginTop: '8px' }}>
                  <div className="stability-sidebar-stats">
                    <div className="stability-sidebar-stat"><span className="stability-sidebar-stat-value">{stabilityData?.protests?.length || '—'}</span><span className="stability-sidebar-stat-label">Protests</span></div>
                    <div className="stability-sidebar-stat"><span className="stability-sidebar-stat-value">{stabilityData?.military?.length || '—'}</span><span className="stability-sidebar-stat-label">Military</span></div>
                    <div className="stability-sidebar-stat"><span className="stability-sidebar-stat-value">{stabilityData?.instability?.length || '—'}</span><span className="stability-sidebar-stat-label">Alerts</span></div>
                  </div>
                  <div className="conflict-sidebar-toggles">
                    <label className="switch switch-neutral" style={{ fontSize: '11px' }}><span className="switch-label">Protest Heatmap</span><input type="checkbox" checked={showProtestHeatmap} onChange={() => setShowProtestHeatmap(p => !p)} /><span className="slider" /></label>
                    <label className="switch switch-neutral" style={{ fontSize: '11px' }}><span className="switch-label">Military Indicators</span><input type="checkbox" checked={showMilitaryOverlay} onChange={() => setShowMilitaryOverlay(p => !p)} /><span className="slider" /></label>
                    <label className="switch switch-neutral" style={{ fontSize: '11px' }}><span className="switch-label">Refugee Flows</span><input type="checkbox" checked={showRefugeePanel} onChange={() => setShowRefugeePanel(p => !p)} /><span className="slider" /></label>
                  </div>
                  <button className="stability-sidebar-open-btn" onClick={() => setShowStabilityPanel(prev => !prev)}>{showStabilityPanel ? 'Close' : 'Open'} Stability Panel</button>
                </div>
              )}
            </>
          )},
          { id: 'us-politics', icon: '⚑', label: 'US Politics', content: (
            <>
              <div className="source-group-items">
                <label className="switch switch-neutral"><span className="switch-label">Tariffs & Trade<InfoTip tip="Heatmap of US import tariff rates by country. Click any country for detailed sectoral rates, legal authorities (Sec 122/232/301/IEEPA), Federal Register orders, and live news. Sources: Federal Register, USTR." /></span><input type="checkbox" checked={showTariffHeatmap} onChange={() => setShowTariffHeatmap(prev => !prev)} /><span className="slider" /></label>
                <label className="switch switch-neutral"><span className="switch-label">US Installations<InfoTip tip="Map overlay of US military bases and installations worldwide. Sources: DoD public records." /></span><input type="checkbox" checked={showUSBases} onChange={() => setShowUSBases(p => !p)} /><span className="slider" /></label>
                <label className="switch switch-neutral"><span className="switch-label">US CSGs / Fleet<InfoTip tip="Tracks US Navy Carrier Strike Group positions and fleet deployments globally. Sources: OSINT naval tracking, public DoD updates." /></span><input type="checkbox" checked={showCSGs} onChange={() => setShowCSGs(p => !p)} /><span className="slider" /></label>
              </div>
              {showTariffHeatmap && (
                <div className="tariff-sidebar" style={{ marginTop: '8px' }}>
                  <div className="tariff-heatmap-active-badge"><span className="tariff-heatmap-active-dot" />Heatmap active</div>
                  <div className="tariff-legend"><div className="tariff-legend-title">Tariff Rate Legend</div><div className="tariff-legend-items">{TARIFF_LEGEND.map((item) => (<div key={item.label} className="tariff-legend-item"><span className="tariff-legend-swatch" style={{ background: isLightTheme ? item.colorLight : item.color }} /><span>{item.label}</span></div>))}</div></div>
                </div>
              )}
            </>
          )},
          { id: 'conflicts', icon: '⚔', label: 'Conflicts', content: (
            <>
              <div className="source-group-items">
                <label className="switch switch-frontline"><span className="switch-label">Russia–Ukraine<InfoTip tip="Live war dashboard: casualties, equipment losses, drone/missile strikes, humanitarian impact, sanctions tracker, frontline map, and live news feed. Sources: russianwarship.rip, Ukrinform, OSINT." /></span><input type="checkbox" checked={conflictMode} onChange={() => { setConflictMode(prev => { if (prev) setConflictPanelOpen(false); return !prev; }); }} /><span className="slider" /></label>
              </div>
              {conflictMode && (
                <div className="conflict-sidebar-info" style={{ marginTop: '8px' }}>
                  <span className="conflict-sidebar-day">Day {CONFLICT_SUMMARY.daysSince()}</span>
                  <strong>Russia–Ukraine War</strong>
                  <div className="conflict-sidebar-toggles"><label className="switch switch-neutral" style={{ fontSize: '11px' }}><span className="switch-label">Troop Positions</span><input type="checkbox" checked={conflictShowTroops} onChange={() => setConflictShowTroops(prev => !prev)} /><span className="slider" /></label></div>
                  <button className="conflict-sidebar-open-btn" style={{ marginTop:'8px',width:'100%',padding:'7px 10px',background:'rgba(255,50,50,0.12)',border:'1px solid rgba(255,50,50,0.25)',borderRadius:'6px',color:'#ff6b6b',fontSize:'11px',fontWeight:600,cursor:'pointer' }} onClick={() => { setConflictPanelOpen(prev => { if (!prev) { closeCountryPanel(); setMiniGlobe(false); } return !prev; }); }}>{conflictPanelOpen ? 'Close' : 'Open'} Statistics</button>
                </div>
              )}
              {ADDITIONAL_CONFLICTS.map((c) => (
                <div key={c.id}>
                  <div className="source-group-items" style={{ marginTop: 4 }}><label className="switch switch-frontline"><span className="switch-label">{c.label}</span><input type="checkbox" checked={!!activeConflicts[c.id]} onChange={() => { setActiveConflicts(prev => { const next = { ...prev }; if (next[c.id]) { delete next[c.id]; setConflictPanels(p => { const n = { ...p }; delete n[c.id]; return n; }); if (c.id === 'iran-israel') { setShowUSBases(false); setShowCSGs(false); } } else { next[c.id] = true; setConflictTroops(p => ({ ...p, [c.id]: true })); } return next; }); }} /><span className="slider" /></label></div>
                  {activeConflicts[c.id] && (<div className="conflict-sidebar-info" style={{ marginTop:'6px',marginBottom:'4px' }}><span className="conflict-sidebar-day">Day {c.data.CONFLICT_SUMMARY.daysSince()}</span><strong>{c.data.CONFLICT_SUMMARY.name}</strong><p style={{ fontSize:'10px',margin:'4px 0',opacity:0.8 }}>{c.data.CONFLICT_SUMMARY.phase}</p><button className="conflict-sidebar-open-btn" style={{ marginTop:'6px',width:'100%',padding:'6px 10px',background:`${c.data.CONFLICT_SUMMARY.sideA.color}1f`,border:`1px solid ${c.data.CONFLICT_SUMMARY.sideA.color}40`,borderRadius:'6px',color:c.data.CONFLICT_SUMMARY.sideA.color,fontSize:'11px',fontWeight:600,cursor:'pointer' }} onClick={() => { if (!conflictPanels[c.id]) closeCountryPanel(); setConflictPanels(prev => ({ ...prev, [c.id]: !prev[c.id] })); }}>{conflictPanels[c.id] ? 'Close' : 'Open'} Statistics</button></div>)}
                </div>
              ))}
            </>
          )},
          { id: 'intel', icon: '◎', label: 'Intelligence', content: (
            <>
              <div className="source-group-items">
                <label className="switch switch-neutral"><span className="switch-label">Daily Briefing<InfoTip tip="Executive intelligence summary with top global risks, key developments, and curated strategic insights. Sources: Curated OSINT, news aggregation." /> <kbd style={{fontSize:'10px',padding:'0 3px',border:'1px solid rgba(255,255,255,0.15)',borderRadius:'2px',marginLeft:'4px'}}>1</kbd></span><input type="checkbox" checked={showBriefingPanel} onChange={() => setShowBriefingPanel(p => !p)} /><span className="slider" /></label>
                <label className="switch switch-neutral"><span className="switch-label">Tension Index<InfoTip tip="Global tension score (0–100) with regional escalation breakdown. Tracks active conflicts, nuclear flashpoints, and economic stress indicators. Sources: Composite conflict/nuclear/economic models." /> <kbd style={{fontSize:'10px',padding:'0 3px',border:'1px solid rgba(255,255,255,0.15)',borderRadius:'2px',marginLeft:'4px'}}>2</kbd></span><input type="checkbox" checked={showTensionPanel} onChange={() => setShowTensionPanel(p => !p)} /><span className="slider" /></label>
                <label className="switch switch-neutral"><span className="switch-label">Country Risk<InfoTip tip="Country-by-country risk scoring with macroeconomic indicators, political stability, and composite risk rankings. Sources: Risk assessment models, World Bank, IMF." /> <kbd style={{fontSize:'10px',padding:'0 3px',border:'1px solid rgba(255,255,255,0.15)',borderRadius:'2px',marginLeft:'4px'}}>3</kbd></span><input type="checkbox" checked={showCountryRiskMode} onChange={() => { setShowCountryRiskMode(p => !p); setShowCountryRiskPanel(p => !p); }} /><span className="slider" /></label>
                <label className="switch switch-neutral"><span className="switch-label">Narrative Tracking<InfoTip tip="Media narrative analysis and sentiment tracking across global news. Identifies dominant themes, sentiment shifts, and social media trends. Sources: Media/social sentiment analysis engines." /></span><input type="checkbox" checked={showNarrativePanel} onChange={() => setShowNarrativePanel(p => !p)} /><span className="slider" /></label>
                <label className="switch switch-neutral"><span className="switch-label">SEC Insider Monitor<InfoTip tip="SEC EDGAR Form 4 insider trades, 8-K material event filings, and geopolitical keyword alerts for defense, energy, and tech sectors. Sources: SEC EDGAR API." /></span><input type="checkbox" checked={showEdgarPanel} onChange={() => setShowEdgarPanel(p => !p)} /><span className="slider" /></label>
              </div>
              {showTensionPanel && tensionData && (<div className="stability-sidebar-info" style={{ marginTop:'8px' }}><strong>Tension: <span style={{ color: tensionData.index >= 65 ? '#ff6b6b' : '#ffd700' }}>{tensionData.index}/100</span></strong><p>{tensionData.summary?.totalConflicts || 0} conflicts, {tensionData.summary?.nuclearFlashpoints || 0} nuclear</p></div>)}
            </>
          )},
          { id: 'disasters', icon: '⚠', label: 'Security', content: (
            <div className="source-group-items">
              <label className="switch switch-neutral"><span className="switch-label">Health & Pandemics<InfoTip tip="Disease outbreaks, WHO alerts, and pandemic monitoring by disease type and region. Sources: WHO API, disease surveillance databases." /></span><input type="checkbox" checked={showHealthPanel} onChange={() => setShowHealthPanel(p => !p)} /><span className="slider" /></label>
              <label className="switch switch-neutral"><span className="switch-label">Cyber Threats<InfoTip tip="Live cyber attack incidents, outages, and CISA Known Exploited Vulnerabilities (KEV). Includes threat summaries and vulnerability tracking. Sources: CISA API, cyber incident databases." /> <kbd style={{fontSize:'10px',padding:'0 3px',border:'1px solid rgba(255,255,255,0.15)',borderRadius:'2px',marginLeft:'4px'}}>6</kbd></span><input type="checkbox" checked={showCyberPanel} onChange={() => setShowCyberPanel(p => !p)} /><span className="slider" /></label>
              <label className="switch switch-neutral"><span className="switch-label">Court Rulings<InfoTip tip="Supreme Court (SCOTUS), ICC, ICJ, ECHR, and WTO case tracking with rulings, oral arguments, and legal analysis. Sources: Court databases, legal news." /></span><input type="checkbox" checked={showCourtPanel} onChange={() => setShowCourtPanel(p => !p)} /><span className="slider" /></label>
              <label className="switch switch-neutral"><span className="switch-label">Sanctions<InfoTip tip="International sanctions, embargoes, and trade restrictions by country. Tracks OFAC, EU, and UN sanctions programs and their economic impact. Sources: OFAC, EU sanctions lists." /></span><input type="checkbox" checked={showSanctionsPanel} onChange={() => setShowSanctionsPanel(p => !p)} /><span className="slider" /></label>
              <label className="switch switch-neutral"><span className="switch-label">Infrastructure<InfoTip tip="Critical infrastructure vulnerability assessment across sectors — energy, water, telecom, transport. Risk scoring and threat analysis. Sources: Infrastructure risk databases." /></span><input type="checkbox" checked={showInfrastructurePanel} onChange={() => setShowInfrastructurePanel(p => !p)} /><span className="slider" /></label>
              <label className="switch switch-neutral"><span className="switch-label">Nuclear Threats<InfoTip tip="Nuclear weapons status, ICBM readiness, proliferation risks, and command authority tracking. Monitors global nuclear posture and treaty compliance. Sources: Nuclear threat databases, SIPRI." /></span><input type="checkbox" checked={showNuclearPanel} onChange={() => setShowNuclearPanel(p => !p)} /><span className="slider" /></label>
              <label className="switch switch-neutral"><span className="switch-label">Demographic Risk<InfoTip tip="Population trends, age distribution, migration pressure indices, and demographic risk scoring. Sources: Census data, UN Population Division." /></span><input type="checkbox" checked={showDemographicPanel} onChange={() => setShowDemographicPanel(p => !p)} /><span className="slider" /></label>

              <label className="switch switch-neutral"><span className="switch-label">Food Security<InfoTip tip="Global food price index, country vulnerability rankings, and import dependency tracking. Connected to conflict zones where food price spikes drive instability. Sources: FAO, World Bank." /></span><input type="checkbox" checked={showFoodSecurityPanel} onChange={() => setShowFoodSecurityPanel(p => !p)} /><span className="slider" /></label>
            </div>
          )},
          { id: 'env-tech', icon: '❖', label: 'Env & Tech', content: (
            <div className="source-group-items">
              <label className="switch switch-neutral"><span className="switch-label">Climate & Environment<InfoTip tip="Extreme weather events, climate policy updates, emissions data, and environmental news. Sources: NOAA, climate APIs, environmental agencies." /></span><input type="checkbox" checked={showClimatePanel} onChange={() => setShowClimatePanel(p => !p)} /><span className="slider" /></label>
              <label className="switch switch-neutral"><span className="switch-label">AI & Technology<InfoTip tip="AI regulation, cryptocurrency/CBDC developments, disinformation tracking, and tech breakthroughs. Sources: Tech news feeds, regulatory databases." /></span><input type="checkbox" checked={showAiTechPanel} onChange={() => setShowAiTechPanel(p => !p)} /><span className="slider" /></label>
            </div>
          )},
          { id: 'trade', icon: '⬙', label: 'Trade', content: (
            <>
              <div className="source-group-items">
                <label className="switch switch-neutral"><span className="switch-label">Commodities<InfoTip tip="Live commodity pricing for energy, metals, agriculture, and softs. Includes price sparklines, trends, and market data. Sources: Market data APIs, commodity exchanges." /> <kbd style={{fontSize:'10px',padding:'0 3px',border:'1px solid rgba(255,255,255,0.15)',borderRadius:'2px',marginLeft:'4px'}}>4</kbd></span><input type="checkbox" checked={showCommoditiesPanel} onChange={() => setShowCommoditiesPanel(p => !p)} /><span className="slider" /></label>
                <label className="switch switch-neutral"><span className="switch-label">Shipping<InfoTip tip="Global maritime trade routes, port activity, vessel tracking, and chokepoint disruption monitoring. Sources: Maritime tracking data, AIS." /> <kbd style={{fontSize:'10px',padding:'0 3px',border:'1px solid rgba(255,255,255,0.15)',borderRadius:'2px',marginLeft:'4px'}}>7</kbd></span><input type="checkbox" checked={showShippingMode} onChange={() => { setShowShippingMode(p => { if (!p) setShowShippingPanel(true); return !p; }); }} /><span className="slider" /></label>
                <label className="switch switch-neutral"><span className="switch-label">Energy (EIA)<InfoTip tip="US energy data: crude oil inventories, natural gas storage, SPR levels, petroleum production, electricity generation mix. Sources: EIA Open Data API." /></span><input type="checkbox" checked={showEnergyPanel} onChange={() => setShowEnergyPanel(p => !p)} /><span className="slider" /></label>
                <label className="switch switch-neutral"><span className="switch-label">Supply Chain Risk<InfoTip tip="Maritime chokepoint vulnerability assessment — Suez, Hormuz, Malacca, Panama, Bab el-Mandeb. Composite risk scoring from shipping, sanctions, conflict, earthquake, and live incident data. Now merged into Maritime Security panel." /></span><input type="checkbox" checked={showShippingPanel} onChange={() => { setShowShippingPanel(p => !p); if (!showShippingMode) setShowShippingMode(true); }} /><span className="slider" /></label>
                <label className="switch switch-neutral"><span className="switch-label">Maritime Traffic<InfoTip tip="Live vessel positions from AIS (Automatic Identification System). Shows commercial ships, tankers, cargo vessels, and military vessels that broadcast AIS. Updates every 30 seconds. Source: aisstream.io" /></span><input type="checkbox" checked={enabledLayers.vessels} onChange={() => { setEnabledLayers(p => ({ ...p, vessels: !p.vessels })); if (!enabledLayers.vessels) { setSelectedVessel(null); setVesselPopupPos(null); } }} /><span className="slider" /></label>
              </div>
              {enabledLayers.vessels && (
                <div style={{ padding: '6px 12px 2px', display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 10, color: '#667788' }}>Filter:</span>
                  {[
                    { value: 'all', label: 'All', color: '#8899aa' },
                    { value: 'tanker', label: 'Tankers', color: '#f59e0b' },
                    { value: 'cargo', label: 'Cargo', color: '#3b82f6' },
                    { value: 'passenger', label: 'Passenger', color: '#10b981' },
                    { value: 'military', label: 'Military', color: '#ff4444' },
                    { value: 'fishing', label: 'Fishing', color: '#06b6d4' },
                  ].map(f => (
                    <button key={f.value} onClick={() => setVesselFilter(f.value)} style={{
                      fontSize: 9, padding: '2px 6px', borderRadius: 8, cursor: 'pointer',
                      border: `1px solid ${vesselFilter === f.value ? f.color : 'rgba(255,255,255,0.1)'}`,
                      background: vesselFilter === f.value ? `${f.color}22` : 'transparent',
                      color: vesselFilter === f.value ? f.color : '#8899aa',
                      fontWeight: vesselFilter === f.value ? 600 : 400,
                    }}>{f.label}</button>
                  ))}
                </div>
              )}
              {enabledLayers.vessels && vesselData && (
                <div className="stability-sidebar-info" style={{ marginTop:'4px' }}>
                  <strong>Live Vessels</strong>
                  <p>{vesselData.summary?.filtered || 0} tracked{vesselFilter !== 'all' ? ` (${vesselFilter})` : ''} · {vesselData.summary?.connected ? 'Connected' : 'Disconnected'}</p>
                  <p style={{ fontSize: 9, color: '#667788', marginTop: 2 }}>Coverage: Baltic Sea &amp; Nordic waters (Digitraffic AIS)</p>
                </div>
              )}
              {showShippingMode && shippingData && (<div className="stability-sidebar-info" style={{ marginTop:'4px' }}><strong>Maritime Security</strong><p>{shippingData.summary?.disrupted || 0} disrupted · {shippingData.summary?.criticalCount || 0} critical · {shippingData.summary?.totalIncidents || 0} incidents</p><button className="stability-sidebar-open-btn" onClick={() => setShowShippingPanel(p => !p)}>{showShippingPanel ? 'Close' : 'Open'} Panel</button></div>)}
            </>
          )},
          { id: 'elections', icon: '⬡', label: 'Elections', content: (
            <div className="source-group-items" style={{ maxHeight: '260px', overflowY: 'auto' }}>
              <label className="switch switch-elections"><span className="switch-label">2026 Midterms<InfoTip tip="US midterm election tracking — Senate, House, and Governor races with live polling data, race ratings, and state-by-state results. Sources: Ballotpedia, polling aggregators." /></span><input type="checkbox" checked={electionMode} onChange={() => { setElectionMode(prev => { if (prev) { setElectionPanel({ open: false, state: null, pos: { x: 160, y: 120 } }); } else { setShowUSStates(true); } return !prev; }); }} /><span className="slider" /></label>
              <div className="wel-drawer-section-title">Completed <InfoTip tip="World election tracking — toggle individual countries to open election panels with polling data, race types, and results. Sources: Ballotpedia, national election commissions." /></div>
              {[
                { code: 'PT', flag: '\u{1F1F5}\u{1F1F9}', label: 'Portugal', date: 'Jan 18' },
                { code: 'CR', flag: '\u{1F1E8}\u{1F1F7}', label: 'Costa Rica', date: 'Feb 1' },
                { code: 'JP', flag: '\u{1F1EF}\u{1F1F5}', label: 'Japan', date: 'Feb 8' },
                { code: 'TH', flag: '\u{1F1F9}\u{1F1ED}', label: 'Thailand', date: 'Feb 8' },
                { code: 'BD', flag: '\u{1F1E7}\u{1F1E9}', label: 'Bangladesh', date: 'Feb 12' },
              ].map(c => (
                <label key={c.code} className="switch switch-neutral">
                  <span className="switch-label"><span className="wel-country-flag">{c.flag}</span> {c.label} <span className="wel-country-date">{c.date}</span></span>
                  <input type="checkbox" checked={!!worldElections[c.code]} onChange={() => toggleWorldElection(c.code)} />
                  <span className="slider" />
                </label>
              ))}
              <div className="wel-drawer-section-title" style={{ marginTop: '4px' }}>Upcoming</div>
              {[
                { code: 'NP', flag: '\u{1F1F3}\u{1F1F5}', label: 'Nepal', date: 'Mar 5' },
                { code: 'SI', flag: '\u{1F1F8}\u{1F1EE}', label: 'Slovenia', date: 'Mar 22' },
                { code: 'HU', flag: '\u{1F1ED}\u{1F1FA}', label: 'Hungary', date: 'Apr 12' },
                { code: 'PE', flag: '\u{1F1F5}\u{1F1EA}', label: 'Peru', date: 'Apr 13' },
                { code: 'BG', flag: '\u{1F1E7}\u{1F1EC}', label: 'Bulgaria', date: 'Apr 19' },
                { code: 'LB', flag: '\u{1F1F1}\u{1F1E7}', label: 'Lebanon', date: 'May 10' },
                { code: 'CO', flag: '\u{1F1E8}\u{1F1F4}', label: 'Colombia', date: 'May 31' },
                { code: 'ET', flag: '\u{1F1EA}\u{1F1F9}', label: 'Ethiopia', date: 'Jun 1' },
                { code: 'KR', flag: '\u{1F1F0}\u{1F1F7}', label: 'S. Korea', date: 'Jun 3' },
                { code: 'AM', flag: '\u{1F1E6}\u{1F1F2}', label: 'Armenia', date: 'Jun 7' },
                { code: 'SE', flag: '\u{1F1F8}\u{1F1EA}', label: 'Sweden', date: 'Sep 13' },
                { code: 'MA', flag: '\u{1F1F2}\u{1F1E6}', label: 'Morocco', date: '~Sep' },
                { code: 'RU', flag: '\u{1F1F7}\u{1F1FA}', label: 'Russia', date: 'Sep 18' },
                { code: 'LV', flag: '\u{1F1F1}\u{1F1FB}', label: 'Latvia', date: 'Oct 3' },
                { code: 'BR', flag: '\u{1F1E7}\u{1F1F7}', label: 'Brazil', date: 'Oct 4' },
                { code: 'IL', flag: '\u{1F1EE}\u{1F1F1}', label: 'Israel', date: '~Oct' },
                { code: 'DK', flag: '\u{1F1E9}\u{1F1F0}', label: 'Denmark', date: '~Oct' },
                { code: 'NZ', flag: '\u{1F1F3}\u{1F1FF}', label: 'New Zealand', date: 'Nov 7' },
              ].map(c => (
                <label key={c.code} className="switch switch-neutral">
                  <span className="switch-label"><span className="wel-country-flag">{c.flag}</span> {c.label} <span className="wel-country-date">{c.date}</span></span>
                  <input type="checkbox" checked={!!worldElections[c.code]} onChange={() => toggleWorldElection(c.code)} />
                  <span className="slider" />
                </label>
              ))}
            </div>
          )},
          { id: 'geopolitical', icon: '◆', label: 'Geopolitics', content: (
            <div className="source-group-items">
              <label className="switch switch-neutral"><span className="switch-label">Regime Stability<InfoTip tip="Government stability indices, coup risk analysis, and regime change probability by country. Sources: Political stability indices, OSINT." /></span><input type="checkbox" checked={showRegimePanel} onChange={() => setShowRegimePanel(p => !p)} /><span className="slider" /></label>
              <label className="switch switch-neutral"><span className="switch-label">Alliance Networks<InfoTip tip="Alliance network visualization showing bilateral relations, treaty organizations, and geopolitical alignment. Sources: Geopolitical relationship databases." /></span><input type="checkbox" checked={showAlliancePanel} onChange={() => setShowAlliancePanel(p => !p)} /><span className="slider" /></label>
              <label className="switch switch-neutral"><span className="switch-label">Leadership Intel<InfoTip tip="Political and military leadership profiles, succession risks, and power structure analysis for key countries. Sources: Government/military intelligence databases." /></span><input type="checkbox" checked={showLeadershipPanel} onChange={() => setShowLeadershipPanel(p => !p)} /><span className="slider" /></label>
              <label className="switch switch-neutral"><span className="switch-label">Timeline Navigator<InfoTip tip="Interactive historical event timeline for tracking geopolitical developments and conflict milestones chronologically." /></span><input type="checkbox" checked={showTimeline} onChange={() => setShowTimeline(p => !p)} /><span className="slider" /></label>
            </div>
          )},
          { id: 'lifestyle', icon: '✦', label: 'Lifestyle', content: (
            <div className="source-group-items">
              <label className="switch switch-neutral"><span className="switch-label">Watchlist<InfoTip tip="Your personal watchlist of countries, regions, and indicators. Customize what you track and get quick access. Sources: User-defined." /> <kbd style={{fontSize:'10px',padding:'0 3px',border:'1px solid rgba(255,255,255,0.15)',borderRadius:'2px',marginLeft:'4px'}}>0</kbd></span><input type="checkbox" checked={showWatchlistPanel} onChange={() => setShowWatchlistPanel(p => !p)} /><span className="slider" /></label>
              {[{ id: 'sports', label: 'Major Sports', tip: 'Major sports events and scores tracking. Coming soon.' }, { id: 'pizzaIndex', label: 'Pizza Index', tip: 'Global pizza price index — a lighthearted economic indicator. Coming soon.' }].map((l) => (
                <label key={l.id} className="switch switch-neutral switch-disabled"><span className="switch-label">{l.label} (WIP)<InfoTip tip={l.tip} /></span><input type="checkbox" checked={false} disabled /><span className="slider" /></label>
              ))}
            </div>
          )},
        ].map(drawer => openSections.has(drawer.id) && (
          <div
            key={drawer.id}
            className={`snap-zone-drawer${minimizedDrawers.has(drawer.id) ? ' snap-zone-drawer--minimized' : ''}`}
            style={{
              ...(drawerStates[drawer.id]
                ? { left: drawerStates[drawer.id].x, top: drawerStates[drawer.id].y, right: 'auto', bottom: 'auto',
                    width: drawerStates[drawer.id].w || 320,
                    ...(!minimizedDrawers.has(drawer.id) && drawerStates[drawer.id].h ? { height: drawerStates[drawer.id].h, maxHeight: 'none' } : {}) }
                : DRAWER_POSITIONS[drawer.id]),
              background: `rgba(var(--snap-bg-rgb, 8,12,20), ${panelOpacity})`,
              zIndex: drawerZ[drawer.id] || 8,
            }}
            onMouseDown={() => bringDrawerToFront(drawer.id)}
          >
            <div className="folder-drawer-header" onMouseDown={e => startDrawerDrag(e, drawer.id, 'move')} style={{ cursor: 'grab' }}>
              <span className="folder-drawer-icon">{drawer.icon}</span> {drawer.label}
              <span className="folder-drawer-minimize" onClick={() => toggleMinimize(drawer.id)} onMouseDown={e => e.stopPropagation()} title={minimizedDrawers.has(drawer.id) ? 'Expand' : 'Minimize'}>{minimizedDrawers.has(drawer.id) ? '▢' : '▁'}</span>
              <span className="folder-drawer-close" onClick={() => toggleSection(drawer.id)} onMouseDown={e => e.stopPropagation()}>✕</span>
            </div>
            {!minimizedDrawers.has(drawer.id) && drawer.content}
            {/* Resize handles — all edges + corners */}
            {!minimizedDrawers.has(drawer.id) && <>
              <div className="drawer-resize drawer-resize-n" onMouseDown={e => startDrawerDrag(e, drawer.id, 'n')} />
              <div className="drawer-resize drawer-resize-s" onMouseDown={e => startDrawerDrag(e, drawer.id, 's')} />
              <div className="drawer-resize drawer-resize-e" onMouseDown={e => startDrawerDrag(e, drawer.id, 'e')} />
              <div className="drawer-resize drawer-resize-w" onMouseDown={e => startDrawerDrag(e, drawer.id, 'w')} />
              <div className="drawer-resize drawer-resize-nw" onMouseDown={e => startDrawerDrag(e, drawer.id, 'nw')} />
              <div className="drawer-resize drawer-resize-ne" onMouseDown={e => startDrawerDrag(e, drawer.id, 'ne')} />
              <div className="drawer-resize drawer-resize-sw" onMouseDown={e => startDrawerDrag(e, drawer.id, 'sw')} />
              <div className="drawer-resize drawer-resize-se" onMouseDown={e => startDrawerDrag(e, drawer.id, 'se')} />
            </>}
          </div>
        ))}

        {/* Timezone Labels Top */}
        {showTimezones && (
          <div className="timezone-labels timezone-labels-top">
            {TIMEZONES.map(tz => (
              <div key={`top-${tz.name}`} className="timezone-label">
                <div className="timezone-name">{tz.name}</div>
                <div className="timezone-time">{getCurrentTimeForOffset(tz.offset)}</div>
              </div>
            ))}
          </div>
        )}

        {/* Timezone Labels Bottom */}
        {showTimezones && (
          <div className="timezone-labels timezone-labels-bottom">
            {TIMEZONES.map(tz => (
              <div key={`bottom-${tz.name}`} className="timezone-label">
                <div className="timezone-time">{getCurrentTimeForOffset(tz.offset)}</div>
                <div className="timezone-name">{tz.name}</div>
              </div>
            ))}
          </div>
        )}

        {enabledLayers.flights && flightsLoading && (
          <div className="notice map-notice">Loading flights...</div>
        )}
        {enabledLayers.flights && flightsError && (
          <div className="notice map-notice">Flights unavailable: {flightsError.message}</div>
        )}
        {/* Hotspot Popover */}
        {popoverHotspot && (
          <HotspotPopover
            hotspot={popoverHotspot}
            position={popoverPosition}
            onClose={handleClosePopover}
            onOpenInPanel={handleOpenHotspotInPanel}
            onPositionChange={updatePopoverPosition}
          />
        )}

        {/* Vessel info popup */}
        {selectedVessel && vesselPopupPos && (
          <VesselPopup
            vessel={selectedVessel}
            position={vesselPopupPos}
            onClose={() => { setSelectedVessel(null); setVesselPopupPos(null); }}
          />
        )}

        {selectedFlight && flightPopupPos && (
          <div
            className="vessel-popup"
            style={{
              position: 'fixed',
              left: Math.min(flightPopupPos.x + 12, window.innerWidth - 240),
              top: Math.max(flightPopupPos.y - 80, 10),
              zIndex: 9999,
              background: 'rgba(12, 20, 30, 0.95)',
              border: '1px solid rgba(100, 160, 255, 0.25)',
              borderRadius: 8,
              padding: '10px 14px',
              minWidth: 200,
              backdropFilter: 'blur(12px)',
              boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <strong style={{ fontSize: 13, color: '#a5b4fc' }}>{selectedFlight.callsign || selectedFlight.icao24}</strong>
              <button onClick={() => { setSelectedFlight(null); setFlightPopupPos(null); }} style={{ background: 'none', border: 'none', color: '#667', cursor: 'pointer', fontSize: 14 }}>x</button>
            </div>
            <div style={{ fontSize: 11, color: '#8899aa', lineHeight: 1.7 }}>
              {selectedFlight.callsign && <div>ICAO24: {selectedFlight.icao24}</div>}
              <div>Country: {selectedFlight.originCountry}</div>
              <div>Altitude: {Number(selectedFlight.altitudeFt || 0).toLocaleString()} ft ({Number(selectedFlight.altitude || 0).toLocaleString()} m)</div>
              <div>Speed: {selectedFlight.speedKts || 0} kts ({Math.round(Number(selectedFlight.velocity || 0) * 3.6)} km/h)</div>
              <div>Heading: {Math.round(Number(selectedFlight.heading || 0))}&deg;</div>
            </div>
          </div>
        )}

        {/* News Panel */}
        {newsPanelHotspot && (
          <NewsPanel
            hotspot={newsPanelHotspot}
            position={newsPanelPosition}
            onClose={handleCloseNewsPanel}
            onPositionChange={updateNewsPanelPosition}
          />
        )}

        {/* Severe Weather Panel */}
        {showSeverePanel && (
          <PanelWindow
            id="severe-weather"
            title="Severe Weather & Disasters"
            onClose={() => { setShowSeverePanel(false); setSelectedSevereEventId(null); setEnabledLayers(prev => ({ ...prev, severeWeather: false })); }}
            defaultWidth={440}
            defaultHeight={600}
            defaultMode="floating"
          >
            <SevereWeatherPanel
              visible={true}
              events={severeEvents}
              loading={severeLoading}
              selectedEventId={selectedSevereEventId}
              onClose={() => { setShowSeverePanel(false); setSelectedSevereEventId(null); setEnabledLayers(prev => ({ ...prev, severeWeather: false })); }}
              onRefresh={refreshSevere}
              onEventClick={(event) => {
                setSelectedSevereEventId(event.id);
                if (event.lon && event.lat && mapRef.current) {
                  setAutoRotate(false);
                  mapRef.current.flyTo({ center: [event.lon, event.lat], zoom: 5, duration: 1400, essential: true });
                }
              }}
              disasterData={disasterData}
              disasterLoading={disasterLoading}
              onRefreshDisasters={refreshDisasters}
              onDisasterEventClick={(event) => {
                if (event.lat && event.lon && mapRef.current) {
                  setAutoRotate(false);
                  mapRef.current.flyTo({ center: [event.lon, event.lat], zoom: 5, duration: 1400, essential: true });
                }
              }}
              earthquakeData={earthquakeData}
              earthquakeLoading={earthquakeLoading}
              onRefreshEarthquakes={refreshEarthquakes}
              onQuakeClick={(eq) => {
                if (eq.lon && eq.lat && mapRef.current) {
                  setAutoRotate(false);
                  mapRef.current.flyTo({ center: [eq.lon, eq.lat], zoom: 6, duration: 1400, essential: true });
                }
              }}
            />
          </PanelWindow>
        )}

        {/* Tariff Panel */}
        {tariffPanel.open && tariffPanel.country && (
          <PanelWindow
            id="tariff"
            title={`Tariffs — ${tariffPanel.country}`}
            onClose={() => setTariffPanel({ open: false, country: null, pos: { x: 160, y: 120 } })}
            defaultWidth={360}
            defaultHeight={520}
            defaultMode="floating"
            defaultPosition={tariffPanel.pos}
          >
            <TariffPanel
              countryName={tariffPanel.country}
              position={tariffPanel.pos}
              bounds={
                mapContainerRef.current
                  ? {
                      width: mapContainerRef.current.getBoundingClientRect().width,
                      height: mapContainerRef.current.getBoundingClientRect().height,
                    }
                  : null
              }
              onPositionChange={(pos) => setTariffPanel(prev => ({ ...prev, pos }))}
              onClose={() => setTariffPanel({ open: false, country: null, pos: { x: 160, y: 120 } })}
            />
          </PanelWindow>
        )}

        {/* Election Panel */}
        {electionPanel.open && electionPanel.state && (
          <PanelWindow
            id="election"
            title={`Election — ${electionPanel.state}`}
            onClose={() => setElectionPanel({ open: false, state: null, pos: { x: 160, y: 120 } })}
            defaultWidth={400}
            defaultHeight={520}
            defaultMode="floating"
            defaultPosition={electionPanel.pos}
          >
            <ElectionPanel
              stateName={electionPanel.state}
              position={electionPanel.pos}
              bounds={
                mapContainerRef.current
                  ? {
                      width: mapContainerRef.current.getBoundingClientRect().width,
                      height: mapContainerRef.current.getBoundingClientRect().height,
                    }
                  : null
              }
              onPositionChange={(pos) => setElectionPanel(prev => ({ ...prev, pos }))}
              onClose={() => {
                setElectionPanel({ open: false, state: null, pos: { x: 160, y: 120 } });
                setShowDistrictLayer(false);
                setDistrictStateFilter(null);
                setSelectedDistrictCode(null);
              }}
              onTabChange={(tab) => {
                if (tab === 'house') {
                  setShowDistrictLayer(true);
                  setDistrictStateFilter(electionPanel.state);
                  setElectionMapView('house');
                } else {
                  setShowDistrictLayer(false);
                  setDistrictStateFilter(null);
                  setSelectedDistrictCode(null);
                  setElectionMapView('senate');
                }
              }}
              onDistrictSelect={(code) => setSelectedDistrictCode(code)}
              selectedDistrictFromMap={selectedDistrictCode}
            />
          </PanelWindow>
        )}

        {/* Conflict panel */}
        {conflictMode && conflictPanelOpen && (
          <PanelWindow
            id="conflict"
            title="Ukraine-Russia Conflict"
            onClose={() => setConflictPanelOpen(false)}
            defaultWidth={420}
            defaultHeight={600}
          >
            <ConflictPanel
              open={true}
              onClose={() => setConflictPanelOpen(false)}
            />
          </PanelWindow>
        )}

        {/* ══════════ Additional Conflict Panels ══════════ */}
        {ADDITIONAL_CONFLICTS.map((conflict) => (
          activeConflicts[conflict.id] && conflictPanels[conflict.id] && (
            <PanelWindow
              key={`conflict-panel-${conflict.id}`}
              id={`conflict-${conflict.id}`}
              title={conflict.data.CONFLICT_SUMMARY.name}
              onClose={() => setConflictPanels(prev => ({ ...prev, [conflict.id]: false }))}
              defaultWidth={420}
              defaultHeight={600}
            >
              <GenericConflictPanel
                open={true}
                onClose={() => setConflictPanels(prev => ({ ...prev, [conflict.id]: false }))}
                conflictData={conflict.data}
              />
            </PanelWindow>
          )
        ))}

        {/* ══════════ Stability Panel ══════════ */}
        {stabilityMode && showStabilityPanel && (
          <PanelWindow
            id="stability"
            title="Global Stability Monitor"
            onClose={() => setShowStabilityPanel(false)}
            defaultWidth={440}
            defaultHeight={600}
            defaultMode="floating"
          >
            <StabilityPanel
              data={stabilityData}
              loading={stabilityLoading}
              onRefresh={refreshStability}
              onAlertClick={(alert) => {
                if (alert.lat && alert.lon && mapRef.current) {
                  mapRef.current.flyTo({ center: [alert.lon, alert.lat], zoom: 5, duration: 1400, essential: true });
                }
              }}
              onMilitaryClick={(item) => {
                if (item.lat && item.lon && mapRef.current) {
                  mapRef.current.flyTo({ center: [item.lon, item.lat], zoom: 5, duration: 1400, essential: true });
                }
              }}
              onProtestClick={(item) => {
                if (item.lat && item.lon && mapRef.current) {
                  mapRef.current.flyTo({ center: [item.lon, item.lat], zoom: 5, duration: 1400, essential: true });
                }
              }}
            />
          </PanelWindow>
        )}


        {/* ══════════ Health & Pandemic Panel ══════════ */}
        {showHealthPanel && (
          <PanelWindow
            id="health"
            title="Health & Pandemic Monitor"
            onClose={() => setShowHealthPanel(false)}
            defaultWidth={420}
            defaultHeight={560}
            defaultMode="floating"
          >
            <HealthPanel
              data={healthData}
              loading={healthLoading}
              onRefresh={refreshHealth}
            />
          </PanelWindow>
        )}


        {/* ══════════ Climate Panel ══════════ */}
        {showClimatePanel && (
          <PanelWindow
            id="climate"
            title="Climate & Environment"
            onClose={() => setShowClimatePanel(false)}
            defaultWidth={420}
            defaultHeight={560}
            defaultMode="floating"
          >
            <ClimatePanel
              data={climateData}
              loading={climateLoading}
              onRefresh={refreshClimate}
            />
          </PanelWindow>
        )}

        {/* ══════════ Nuclear Panel ══════════ */}
        {showNuclearPanel && (
          <PanelWindow
            id="nuclear"
            title="Nuclear Threat Monitor"
            onClose={() => { setShowNuclearPanel(false); setNuclearSimMode(false); setNuclearSimData(null); }}
            defaultWidth={420}
            defaultHeight={560}
            defaultMode="floating"
          >
            <NuclearPanel
              data={nuclearData}
              loading={nuclearLoading}
              onRefresh={refreshNuclear}
              simMode={nuclearSimMode}
              onSimModeToggle={setNuclearSimMode}
              simData={nuclearSimData}
              onSimulate={handleNuclearSimulate}
              onClearSim={() => { setNuclearSimData(null); setNuclearSimMode(false); }}
            />
          </PanelWindow>
        )}

        {/* ══════════ AI & Tech Panel ══════════ */}
        {showAiTechPanel && (
          <PanelWindow
            id="aitech"
            title="AI & Technology Monitor"
            onClose={() => setShowAiTechPanel(false)}
            defaultWidth={440}
            defaultHeight={560}
            defaultMode="floating"
          >
            <AITechPanel
              data={aitechData}
              loading={aitechLoading}
              onRefresh={refreshAiTech}
            />
          </PanelWindow>
        )}

        {/* ══════════ Cyber Panel ══════════ */}
        {showCyberPanel && (
          <PanelWindow
            id="cyber"
            title="Cyber Threats & Outages"
            onClose={() => setShowCyberPanel(false)}
            defaultWidth={420}
            defaultHeight={560}
            defaultMode="floating"
          >
            <CyberPanel
              data={cyberData}
              loading={cyberLoading}
              onRefresh={refreshCyber}
            />
          </PanelWindow>
        )}

        {/* ══════════ Commodities Panel ══════════ */}
        {showCommoditiesPanel && (
          <PanelWindow
            id="commodities"
            title="Commodity Prices"
            onClose={() => setShowCommoditiesPanel(false)}
            defaultWidth={440}
            defaultHeight={600}
            defaultMode="floating"
          >
            <CommoditiesPanel
              data={commoditiesData}
              loading={commoditiesLoading}
              onRefresh={refreshCommodities}
            />
          </PanelWindow>
        )}

        {/* ══════════ Refugee Panel ══════════ */}
        {showRefugeePanel && (
          <PanelWindow
            id="refugees"
            title="Refugee Flows & Migration"
            onClose={() => setShowRefugeePanel(false)}
            defaultWidth={400}
            defaultHeight={560}
            defaultMode="floating"
          >
            <RefugeePanel
              data={refugeeData}
              loading={refugeeLoading}
              onRefresh={refreshRefugees}
              onSituationClick={(item) => {
                if (item.lat && item.lon && mapRef.current) {
                  mapRef.current.flyTo({ center: [item.lon, item.lat], zoom: 4, duration: 1400, essential: true });
                }
              }}
            />
          </PanelWindow>
        )}

        {/* ══════════ Shipping Panel ══════════ */}
        {(showShippingMode || showShippingPanel) && showShippingPanel && (
          <PanelWindow
            id="shipping"
            title="Maritime Security & Trade Flows"
            onClose={() => setShowShippingPanel(false)}
            defaultWidth={480}
            defaultHeight={640}
            defaultMode="floating"
          >
            <ShippingPanel
              data={shippingData}
              loading={shippingLoading}
              onRefresh={refreshShipping}
              onChokepointClick={(cp) => {
                if (cp.lat && cp.lon && mapRef.current) {
                  mapRef.current.flyTo({ center: [cp.lon, cp.lat], zoom: 5, duration: 1400, essential: true });
                }
              }}
            />
          </PanelWindow>
        )}

        {/* ══════════ Tension Panel ══════════ */}
        {showTensionPanel && (
          <PanelWindow
            id="tension"
            title="Global Tension Index"
            onClose={() => setShowTensionPanel(false)}
            defaultWidth={420}
            defaultHeight={600}
            defaultMode="floating"
          >
            <TensionPanel
              data={tensionData}
              loading={tensionLoading}
              onRefresh={refreshTension}
            />
          </PanelWindow>
        )}

        {/* ══════════ Briefing Panel ══════════ */}
        {showBriefingPanel && (
          <PanelWindow
            id="briefing"
            title="Intelligence Briefing"
            onClose={() => setShowBriefingPanel(false)}
            defaultWidth={440}
            defaultHeight={620}
            defaultMode="floating"
          >
            <BriefingPanel
              data={briefingData}
              loading={briefingLoading}
              onRefresh={refreshBriefing}
            />
          </PanelWindow>
        )}

        {/* ══════════ Court Panel ══════════ */}
        {showCourtPanel && (
          <PanelWindow
            id="court"
            title="Court Rulings & Legal Monitor"
            onClose={() => setShowCourtPanel(false)}
            defaultWidth={420}
            defaultHeight={580}
            defaultMode="floating"
          >
            <CourtPanel
              data={courtData}
              loading={courtLoading}
              onRefresh={refreshCourt}
            />
          </PanelWindow>
        )}

        {/* ══════════ Sanctions Panel ══════════ */}
        {showSanctionsPanel && (
          <PanelWindow
            id="sanctions"
            title="Sanctions Monitor"
            onClose={() => setShowSanctionsPanel(false)}
            defaultWidth={400}
            defaultHeight={520}
            defaultMode="floating"
          >
            <SanctionsPanel
              data={sanctionsData}
              loading={sanctionsLoading}
              onRefresh={refreshSanctions}
              onRegimeClick={(regime) => {
                if (regime.lat && regime.lon && mapRef.current) {
                  mapRef.current.flyTo({ center: [regime.lon, regime.lat], zoom: 5, duration: 1400, essential: true });
                }
              }}
            />
          </PanelWindow>
        )}


        {/* ══════════ Country Risk Panel ══════════ */}
        {showCountryRiskMode && showCountryRiskPanel && (
          <PanelWindow
            id="country-risk"
            title="Country Risk Scores"
            onClose={() => setShowCountryRiskPanel(false)}
            defaultWidth={380}
            defaultHeight={580}
            defaultMode="floating"
          >
            <CountryRiskPanel
              data={countryRiskData}
              loading={countryRiskLoading}
              onRefresh={refreshCountryRisk}
              onCountryClick={(item) => {
                if (item.lat && item.lon && mapRef.current) {
                  mapRef.current.flyTo({ center: [item.lon, item.lat], zoom: 5, duration: 1400, essential: true });
                }
              }}
            />
          </PanelWindow>
        )}

        {/* ══════════ Watchlist Panel ══════════ */}
        {showWatchlistPanel && (
          <PanelWindow
            id="watchlist"
            title="My Watchlist"
            onClose={() => setShowWatchlistPanel(false)}
            defaultWidth={340}
            defaultHeight={460}
            defaultMode="floating"
          >
            <WatchlistPanel
              onCountryClick={(item) => {
                const name = typeof item === 'string' ? item : item.name;
                const marker = GEO_MARKERS.find(m => m.name.toLowerCase() === name.toLowerCase());
                if (marker && mapRef.current) {
                  mapRef.current.flyTo({ center: [marker.lon, marker.lat], zoom: marker.scope === 'country' ? 5 : 6, duration: 1400, essential: true });
                }
              }}
              suggestions={GEO_MARKERS}
              isAuthenticated={isAuthenticated}
              savedItems={profile?.dashboard_layout_settings?.watchlist}
              onSave={(watchlistItems) => {
                saveDashboardLayout({
                  ...(profile?.dashboard_layout_settings || {}),
                  watchlist: watchlistItems,
                });
              }}
            />
          </PanelWindow>
        )}

        {/* ══════════ Narrative & Sentiment Panel ══════════ */}
        {showNarrativePanel && (
          <PanelWindow
            id="narrative"
            title="Narrative & Sentiment Tracking"
            onClose={() => setShowNarrativePanel(false)}
            defaultWidth={440}
            defaultHeight={600}
            defaultMode="floating"
          >
            <NarrativePanel
              data={narrativeData}
              loading={narrativeLoading}
              onRefresh={refreshNarrative}
              onCountryClick={(item) => {
                if (item.lat && item.lon && mapRef.current) {
                  mapRef.current.flyTo({ center: [item.lon, item.lat], zoom: 5, duration: 1400, essential: true });
                }
              }}
            />
          </PanelWindow>
        )}

        {/* ══════════ Regime Stability Panel ══════════ */}
        {showRegimePanel && (
          <PanelWindow
            id="regime"
            title="Regime Stability & Coup Risk"
            onClose={() => setShowRegimePanel(false)}
            defaultWidth={420}
            defaultHeight={600}
            defaultMode="floating"
          >
            <RegimePanel
              data={regimeData}
              loading={regimeLoading}
              onRefresh={refreshRegime}
              onCountryClick={(item) => {
                if (item.lat && item.lon && mapRef.current) {
                  mapRef.current.flyTo({ center: [item.lon, item.lat], zoom: 5, duration: 1400, essential: true });
                }
              }}
            />
          </PanelWindow>
        )}

        {/* ══════════ Alliance Network Panel ══════════ */}
        {showAlliancePanel && (
          <PanelWindow
            id="alliance"
            title="Alliance Network Analysis"
            onClose={() => setShowAlliancePanel(false)}
            defaultWidth={440}
            defaultHeight={580}
            defaultMode="floating"
          >
            <AlliancePanel
              data={allianceData}
              loading={allianceLoading}
              onRefresh={refreshAlliance}
              onCountryClick={(item) => {
                if (item.lat && item.lon && mapRef.current) {
                  mapRef.current.flyTo({ center: [item.lon, item.lat], zoom: 4, duration: 1400, essential: true });
                }
              }}
            />
          </PanelWindow>
        )}

        {/* ══════════ Infrastructure Vulnerability Panel ══════════ */}
        {showInfrastructurePanel && (
          <PanelWindow
            id="infrastructure"
            title="Infrastructure Vulnerability"
            onClose={() => setShowInfrastructurePanel(false)}
            defaultWidth={420}
            defaultHeight={580}
            defaultMode="floating"
          >
            <InfrastructurePanel
              data={infrastructureData}
              loading={infrastructureLoading}
              onRefresh={refreshInfrastructure}
            />
          </PanelWindow>
        )}

        {/* ══════════ Demographic Risk Panel ══════════ */}
        {showDemographicPanel && (
          <PanelWindow
            id="demographic"
            title="Demographic Risk Analysis"
            onClose={() => setShowDemographicPanel(false)}
            defaultWidth={420}
            defaultHeight={580}
            defaultMode="floating"
          >
            <DemographicPanel
              data={demographicData}
              loading={demographicLoading}
              onRefresh={refreshDemographic}
              onCountryClick={(item) => {
                if (item.lat && item.lon && mapRef.current) {
                  mapRef.current.flyTo({ center: [item.lon, item.lat], zoom: 5, duration: 1400, essential: true });
                }
              }}
            />
          </PanelWindow>
        )}

        {/* ══════════ World Election Panels ══════════ */}
        {Object.entries(worldElections).filter(([, open]) => open).map(([code, displayedCode]) => {
          const currentCode = typeof displayedCode === 'string' ? displayedCode : code;
          const elData = WORLD_ELECTIONS[currentCode];
          if (!elData) return null;
          return (
            <PanelWindow
              key={`wel-${code}`}
              id={`world-election-${code}`}
              title={`${elData.flag} ${elData.country} — ${elData.electionType}`}
              onClose={() => toggleWorldElection(code)}
              defaultWidth={420}
              defaultHeight={560}
              defaultMode="floating"
              defaultPosition={{ x: 120 + (Object.keys(worldElections).indexOf(code) * 30), y: 80 + (Object.keys(worldElections).indexOf(code) * 20) }}
            >
              <WorldElectionPanel
                countryCode={code}
                onClose={() => toggleWorldElection(code)}
                onCountryChange={(newCode) => setWorldElections(prev => ({ ...prev, [code]: newCode }))}
              />
            </PanelWindow>
          );
        })}

        {/* Source Credibility Panel removed — lean indicators shown inline on news articles */}

        {/* ══════════ Leadership Intelligence Panel ══════════ */}
        {showLeadershipPanel && (
          <PanelWindow
            id="leadership"
            title="Leadership Intelligence"
            onClose={() => setShowLeadershipPanel(false)}
            defaultWidth={440}
            defaultHeight={620}
            defaultMode="floating"
          >
            <LeadershipPanel
              data={leadershipData}
              loading={leadershipLoading}
              onRefresh={refreshLeadership}
              onCountryClick={(item) => {
                if (item.lat && item.lon && mapRef.current) {
                  mapRef.current.flyTo({ center: [item.lon, item.lat], zoom: 5, duration: 1400, essential: true });
                }
              }}
            />
          </PanelWindow>
        )}

        {/* FRED/BLS/Treasury/Census/Recession panels merged into US Country Panel */}

        {/* ══════════ Earthquake Monitor ══════════ */}
        {/* Earthquake Monitor removed — earthquakes are now integrated into Severe Weather & Disasters panel */}


        {/* ══════════ EIA Energy Dashboard ══════════ */}
        {showEnergyPanel && (
          <PanelWindow
            id="energy"
            title="EIA Energy Dashboard"
            onClose={() => setShowEnergyPanel(false)}
            defaultWidth={440}
            defaultHeight={580}
            defaultMode="floating"
          >
            <EnergyPanel
              data={energyData}
              loading={energyLoading}
              onRefresh={refreshEnergy}
            />
          </PanelWindow>
        )}

        {/* ══════════ SEC EDGAR Insider Monitor ══════════ */}
        {showEdgarPanel && (
          <PanelWindow
            id="edgar"
            title="SEC EDGAR Insider Monitor"
            onClose={() => setShowEdgarPanel(false)}
            defaultWidth={440}
            defaultHeight={580}
            defaultMode="floating"
          >
            <EdgarPanel
              data={edgarData}
              loading={edgarLoading}
              onRefresh={refreshEdgar}
            />
          </PanelWindow>
        )}


        {/* ══════════ Food Security Monitor ══════════ */}
        {showFoodSecurityPanel && (
          <PanelWindow
            id="food-security"
            title="Food Security Monitor"
            onClose={() => setShowFoodSecurityPanel(false)}
            defaultWidth={420}
            defaultHeight={580}
            defaultMode="floating"
          >
            <FoodSecurityPanel
              data={foodSecurityData}
              loading={foodSecurityLoading}
              onRefresh={refreshFoodSecurity}
            />
          </PanelWindow>
        )}


        {/* Supply Chain is now merged into Maritime Security & Trade Flows panel */}


        {/* ══════════ Timeline Navigator ══════════ */}
        {showTimeline && (
          <TimelineNavigator
            events={timelineEvents}
            onTimeSelect={(date) => {
              // Timeline scrub — no-op for now, events handle navigation
            }}
            onEventClick={(event) => {
              if (mapRef.current && event.lat && event.lon) {
                mapRef.current.flyTo({ center: [event.lon, event.lat], zoom: 5, duration: 1400, essential: true });
              }
            }}
          />
        )}

        {/* News Ticker */}
        <NewsTicker items={feed} visible={showNewsTicker && !activeConflicts['iran-israel']} />

        {/* Global Status Bar — removed, time moved to navbar */}

        {/* Keyboard shortcut hint */}
        <div className="keyboard-hint">
          <kbd>1</kbd>-<kbd>9</kbd> panels · <kbd>0</kbd> watchlist · <kbd>Esc</kbd> close
        </div>

        {/* Election mode map legend */}
        {electionMode && (
          <div className="el-map-legend">
            {[
              { rating: 'safe-d', label: 'Safe D' },
              { rating: 'likely-d', label: 'Likely D' },
              { rating: 'lean-d', label: 'Lean D' },
              { rating: 'toss-up', label: 'Toss-Up' },
              { rating: 'lean-r', label: 'Lean R' },
              { rating: 'likely-r', label: 'Likely R' },
              { rating: 'safe-r', label: 'Safe R' },
            ].map((item, idx) => (
              <span key={item.rating}>
                {idx > 0 && <span className="el-legend-sep" />}
                <span className="el-legend-item">
                  <span className="el-legend-swatch" style={{ background: RATING_COLORS[item.rating] }} />
                  {item.label}
                </span>
              </span>
            ))}
          </div>
        )}

        {countryPanel.open && countryPanel.data && (
          <PanelWindow
            id="country"
            title={countryPanel.data?.name || 'Country'}
            onClose={() => { closeCountryPanel(); setMiniGlobe(false); setSidebarCountryView(null); }}
            defaultWidth={360}
            defaultHeight={600}
          >
            <CountryPanel
              data={countryPanel.data}
              onClose={() => { closeCountryPanel(); setSidebarCountryView(null); }}
              weather={panelWeather}
              weatherLoading={panelWeatherLoading}
              tempUnit={tempUnit}
              currencyData={currencyData}
              currencyLoading={currencyLoading}
              approvalData={approvalData}
              approvalLoading={approvalLoading}
              economicData={economicData}
              economicLoading={economicLoading}
              marketData={marketData}
              marketLoading={marketLoading}
              fredData={cpFredData}
              fredLoading={cpFredLoading}
              blsData={cpBlsData}
              blsLoading={cpBlsLoading}
              treasuryData={cpTreasuryData}
              treasuryLoading={cpTreasuryLoading}
              censusData={cpCensusData}
              censusLoading={cpCensusLoading}
              energyData={cpEnergyData}
              energyLoading={cpEnergyLoading}
              recessionData={cpRecessionData}
              recessionLoading={cpRecessionLoading}
            />
          </PanelWindow>
        )}

        {/* Extra panels (multi-instance — opened when clicking countries while a panel is already open) */}
        {extraPanels.filter(p => p.type === 'country' && !p.minimized).map(panel => (
          <PanelWindow
            key={panel.id}
            id={panel.id}
            title={panel.data?.name || 'Country'}
            onClose={() => closeExtraPanel(panel.id)}
            defaultWidth={360}
            defaultHeight={600}
            defaultMode="floating"
            defaultPosition={panel.position}
          >
            <CountryPanel
              data={panel.data}
              onClose={() => closeExtraPanel(panel.id)}
              tempUnit={tempUnit}
            />
          </PanelWindow>
        ))}

        <MapGL
          mapLib={maplibregl}
          mapStyle={mapStyle}
          projection={useGlobe ? 'globe' : 'mercator'}
          onLoad={onMapLoad}
          initialViewState={{
            longitude: 0,
            latitude: 20,
            zoom: 2.0,
          }}
          style={{ width: '100%', height: '100%' }}
          interactiveLayerIds={[
            'countries-fill',
            ...(showUSStates ? ['us-states-fill'] : []),
            ...(showCAProvinces ? ['ca-provinces-fill'] : []),
            ...(showINStates && indiaStatesGeoJSON ? ['in-states-fill'] : []),
            ...(showRUOblasts && ruOblastsGeoJSON ? ['ru-oblasts-fill'] : []),
            ...(showUKNations && ukNationsGeoJSON ? ['uk-nations-fill'] : []),
            ...(showEUCountries ? ['eu-countries-fill'] : []),
            ...(showDistrictLayer && electionMode ? ['cd-districts-fill'] : []),
            ...(enabledLayers.vessels ? ['vessel-points'] : []),
            ...(enabledLayers.flights ? ['flight-points'] : []),
          ]}
          onMove={miniGlobe ? undefined : handleMapMove}
          onMouseMove={miniGlobe ? undefined : handleMapMouseMove}
          onMouseLeave={miniGlobe ? undefined : handleMapMouseLeave}
          onClick={miniGlobe ? undefined : handleMapClick}
          onDblClick={miniGlobe ? undefined : handleMapDblClick}
          doubleClickZoom={!miniGlobe}
          dragRotate={!miniGlobe && useGlobe}
          pitchWithRotate={!miniGlobe && conflictMode && !useGlobe}
          touchPitch={!miniGlobe && conflictMode && !useGlobe}
          scrollZoom={!miniGlobe}
          renderWorldCopies={!useGlobe}
          maxBounds={useGlobe ? undefined : [[-Infinity, -50], [Infinity, 85]]}
          maxZoom={8}
          minZoom={useGlobe ? 0.8 : 1}
        >
          {/* Basemap raster + hillshade are baked into mapStyle for globe compatibility */}

          {/* Graticule (Micro Topographic Contours) */}
          <Source id="graticule" type="geojson" data={GRATICULE_GEOJSON}>
            <Layer
              id="graticule-lines"
              type="line"
              layout={{ visibility: visualLayers.contours ? 'visible' : 'none' }}
              paint={{
                'line-color': isLightTheme ? 'rgba(100, 120, 160, 0.18)' : isThemedDark ? themedColor('rgba(224, 160, 32, 0.14)', 'rgba(224, 48, 80, 0.14)', 'rgba(48, 192, 80, 0.14)', 'rgba(73, 198, 255, 0.16)', 'rgba(144, 96, 255, 0.16)', 'rgba(255, 140, 0, 0.14)') : 'rgba(73, 198, 255, 0.16)',
                'line-width': 0.7,
              }}
            />
          </Source>

          {/* Compass crosshair lines — holographic glow through globe */}
          <Source id="compass-lines" type="geojson" data={COMPASS_LINES_GEOJSON}>
            {/* Outer glow layer */}
            <Layer
              id="compass-lines-glow"
              type="line"
              paint={{
                'line-color': isLightTheme ? 'rgba(194, 120, 62, 0.08)' : isThemedDark ? themedColor('rgba(224, 160, 32, 0.08)', 'rgba(224, 48, 80, 0.08)', 'rgba(48, 192, 80, 0.08)', 'rgba(73, 198, 255, 0.10)', 'rgba(144, 96, 255, 0.10)', 'rgba(255, 140, 0, 0.08)') : 'rgba(73, 198, 255, 0.10)',
                'line-width': useGlobe ? 4 : 2,
                'line-blur': 4,
              }}
            />
            {/* Core line */}
            <Layer
              id="compass-lines-layer"
              type="line"
              paint={{
                'line-color': isLightTheme ? 'rgba(0, 4, 255, 0.28)' : isThemedDark ? themedColor('rgba(224, 160, 32, 0.22)', 'rgba(224, 48, 80, 0.22)', 'rgba(48, 192, 80, 0.22)', 'rgba(73, 198, 255, 0.25)', 'rgba(144, 96, 255, 0.25)', 'rgba(255, 140, 0, 0.22)') : 'rgba(73, 198, 255, 0.25)',
                'line-width': useGlobe ? 1.2 : 0.8,
                'line-dasharray': [8, 6],
              }}
            />
          </Source>

          {/* Equator line (always visible) */}
          <Source id="equator" type="geojson" data={EQUATOR_GEOJSON}>
            <Layer
              id="equator-line"
              type="line"
              paint={{
                'line-color': isLightTheme ? 'rgba(50, 8, 167, 0)' : isThemedDark ? themedColor('rgba(224, 160, 32, 0.22)', 'rgba(224, 48, 80, 0.22)', 'rgba(48, 192, 80, 0.22)', 'rgba(73, 198, 255, 0.25)', 'rgba(144, 96, 255, 0.25)', 'rgba(255, 140, 0, 0.22)') : 'rgba(73, 198, 255, 0.25)',
                'line-width': 1,
                'line-dasharray': [6, 4],
              }}
            />
          </Source>

          {/* Timezone Lines (dashed) */}
          <Source id="timezone-lines" type="geojson" data={TIMEZONE_LINES_GEOJSON}>
            <Layer
              id="timezone-lines-dashed"
              type="line"
              filter={['!=', ['get', 'isPrimeMeridian'], true]}
              paint={{
                'line-color': isLightTheme ? 'rgba(80, 93, 166, 0.2)' : isThemedDark ? themedColor('rgba(224, 160, 32, 0.18)', 'rgba(224, 48, 80, 0.18)', 'rgba(48, 192, 80, 0.18)', 'rgba(73, 198, 255, 0.2)', 'rgba(144, 96, 255, 0.2)', 'rgba(255, 140, 0, 0.18)') : 'rgba(73, 198, 255, 0.2)',
                'line-width': 0.8,
                'line-dasharray': [3, 3],
              }}
            />
            <Layer
              id="timezone-lines-prime"
              type="line"
              filter={['==', ['get', 'isPrimeMeridian'], true]}
              paint={{
                'line-color': isLightTheme ? 'rgba(86, 80, 166, 0.2)' : isThemedDark ? themedColor('rgba(224, 160, 32, 0.18)', 'rgba(224, 48, 80, 0.18)', 'rgba(48, 192, 80, 0.18)', 'rgba(73, 198, 255, 0.2)', 'rgba(144, 96, 255, 0.2)', 'rgba(255, 140, 0, 0.18)') : 'rgba(73, 198, 255, 0.2)',
                'line-width': 1.5,
              }}
            />
          </Source>

          {/* Countries */}
          <Source id="countries" type="geojson" data={countriesGeoJSON}>
            <Layer
              id="countries-fill"
              type="fill"
              paint={{
                'fill-color': showTariffHeatmap
                  ? [
                      'case',
                      ['boolean', ['feature-state', 'hover'], false],
                      isLightTheme ? '#a8c090' : isThemedDark ? themedColor('#2a2010', '#2a1018', '#102a14', '#1c3040', '#1c1830', '#2a1808') : '#1c3040',
                      ['get', 'tariffColor'],
                    ]
                  : showEUCountries
                    ? [
                        'case',
                        ['boolean', ['get', 'isEU'], false],
                        'rgba(0,0,0,0)',
                        ['case',
                          ['boolean', ['feature-state', 'hover'], false],
                          isLightTheme ? '#a8c090' : isThemedDark ? themedColor('#2a2010', '#2a1018', '#102a14', '#1c3040', '#1c1830', '#2a1808') : '#1c3040',
                          ['get', 'fillColor'],
                        ],
                      ]
                    : [
                        'case',
                        ['boolean', ['feature-state', 'hover'], false],
                        isLightTheme ? '#FFFD7C' : isThemedDark ? themedColor('#2a2010', '#2a1018', '#102a14', '#1c3040', '#1c1830', '#2a1808') : '#1c3040',
                        ['get', 'fillColor'],
                      ],
                'fill-opacity': showTariffHeatmap ? 0.85 : (visualLayers.countryFill ? 0.75 : 0),
              }}
            />
            {/* Holo glow layers: outer blur, mid glow, inner bright */}
            {holoMode && (
              <Layer
                id="countries-glow-outer"
                type="line"
                paint={{
                  'line-color': isLightTheme ? '#3dc2d0' : isThemedDark ? themedColor('#e0a020', '#e03050', '#30c050', '#a070ff') : '#49c6ff',
                  'line-width': 4,
                  'line-blur': 6,
                  'line-opacity': showEUCountries
                    ? ['case', ['boolean', ['get', 'isEU'], false], 0, 0.2]
                    : 0.2,
                }}
              />
            )}
            {holoMode && (
              <Layer
                id="countries-glow-mid"
                type="line"
                paint={{
                  'line-color': isLightTheme ? '#2a8a94' : isThemedDark ? themedColor('#c89020', '#c83040', '#28a040', '#8855dd') : '#49c6ff',
                  'line-width': 2,
                  'line-blur': 3,
                  'line-opacity': showEUCountries
                    ? ['case', ['boolean', ['get', 'isEU'], false], 0, 0.4]
                    : 0.4,
                }}
              />
            )}
            <Layer
              id="countries-line"
              type="line"
              paint={{
                'line-color': showTariffHeatmap
                  ? (isLightTheme ? 'rgba(30, 20, 50, 0.75)' : 'rgba(200, 210, 235, 0.6)')
                  : holoMode
                    ? (isLightTheme ? 'rgba(39, 35, 12, 0.82)' : isThemedDark ? themedColor('rgba(224, 160, 32, 0.60)', 'rgba(224, 48, 80, 0.60)', 'rgba(48, 192, 80, 0.60)', 'rgba(160, 112, 255, 0.65)') : 'rgba(73, 198, 255, 0.65)')
                    : (isLightTheme
                        ? 'rgba(30, 25, 50, 0.5)'
                        : isThemedDark ? themedColor('rgba(20, 16, 8, 0.7)', 'rgba(20, 8, 12, 0.7)', 'rgba(8, 20, 10, 0.7)', 'rgba(20, 15, 35, 0.7)') : 'rgba(15, 20, 30, 0.7)'),
                'line-width': showTariffHeatmap
                  ? [
                      'case',
                      ['boolean', ['feature-state', 'hover'], false],
                      2.8,
                      1.4,
                    ]
                  : holoMode
                    ? [
                        'case',
                        ['boolean', ['feature-state', 'hover'], false],
                        2.5,
                        1.6,
                      ]
                    : [
                        'case',
                        ['boolean', ['feature-state', 'hover'], false],
                        1.8,
                        0.8,
                      ],
                'line-opacity': showEUCountries
                  ? ['case', ['boolean', ['get', 'isEU'], false], 0, 1]
                  : 1,
              }}
            />
            {/* Selected country highlight */}
            <Layer
              id="countries-selected-fill"
              type="fill"
              filter={selectedCountryFilter}
              paint={{
                'fill-color': holoMode
                  ? (isLightTheme ? 'rgba(100, 189, 169, 0.47)' : isThemedDark ? themedColor('rgba(224, 160, 32, 0.1)', 'rgba(224, 48, 80, 0.1)', 'rgba(48, 192, 80, 0.1)', 'rgba(160, 112, 255, 0.1)') : 'rgba(73, 198, 255, 0.1)')
                  : (isLightTheme
                      ? 'rgba(194, 120, 62, 0.25)'
                      : isThemedDark ? themedColor('rgba(224, 160, 32, 0.20)', 'rgba(224, 48, 80, 0.20)', 'rgba(48, 192, 80, 0.20)', 'rgba(140, 90, 220, 0.25)') : 'rgba(61, 194, 208, 0.25)'),
              }}
            />
            {holoMode && (
              <Layer
                id="countries-selected-glow"
                type="line"
                filter={selectedCountryFilter}
                paint={{
                  'line-color': isLightTheme ? '#2a8a94' : isThemedDark ? themedColor('#e0a020', '#e03050', '#30c050', '#a070ff') : '#49c6ff',
                  'line-width': 5,
                  'line-blur': 6,
                  'line-opacity': 0.5,
                }}
              />
            )}
            <Layer
              id="countries-selected-line"
              type="line"
              filter={selectedCountryFilter}
              paint={{
                'line-color': holoMode
                  ? (isLightTheme ? '#2a8a94' : isThemedDark ? themedColor('#e0a020', '#e03050', '#30c050', '#a070ff') : '#49c6ff')
                  : (isLightTheme ? '#2a8a94' : isThemedDark ? themedColor('#c89020', '#c83040', '#28a040', '#9060dd') : '#3dc2d0'),
                'line-width': holoMode ? 1.2 : 1.6,
              }}
            />
          </Source>

          {/* Water features — Suez Canal */}
          <Source id="water-canals" type="geojson" data={WATER_CANALS}>
            <Layer
              id="water-canals-line"
              type="line"
              paint={{
                'line-color': isLightTheme ? '#488FACFB' : isThemedDark ? themedColor('#0e0a04', '#0c0408', '#040c06', (holoMode ? '#0a1a30' : '#0a1525'), '#0e0a18', '#0e0a04') : (holoMode ? '#0a1a30' : '#0a1525'),
                'line-width': [
                  'interpolate', ['linear'], ['zoom'],
                  2, 1,
                  5, 2.5,
                  8, 5,
                  12, 10,
                ],
                'line-opacity': 1,
              }}
            />
            {holoMode && (
              <Layer
                id="water-canals-glow"
                type="line"
                paint={{
                  'line-color': isLightTheme ? '#3dc2d0' : isThemedDark ? themedColor('#e0a020', '#e03050', '#30c050', '#a070ff') : '#49c6ff',
                  'line-width': [
                    'interpolate', ['linear'], ['zoom'],
                    2, 2,
                    5, 4,
                    8, 7,
                  ],
                  'line-blur': 4,
                  'line-opacity': 0.15,
                }}
              />
            )}
          </Source>

          {/* Water bodies, rivers & labels — from OpenFreeMap vector tiles */}
          <Source id="water-vector-labels" type="vector" url="https://tiles.openfreemap.org/planet">
            {/* Water body fills — lakes, reservoirs */}
            <Layer
              id="water-fill"
              type="fill"
              source-layer="water"
              paint={{
                'fill-color': isLightTheme ? 'rgba(72,143,172,0.3)' : isThemedDark ? themedColor('rgba(12,8,2,0.85)', 'rgba(10,4,6,0.85)', 'rgba(3,10,5,0.85)', 'rgba(6,16,32,0.85)', 'rgba(10,6,20,0.85)', 'rgba(12,8,2,0.85)') : (holoMode ? 'rgba(4,14,28,0.85)' : 'rgba(6,16,32,0.85)'),
              }}
            />
            {/* River/canal lines */}
            <Layer
              id="waterway-lines"
              type="line"
              source-layer="waterway"
              filter={['in', 'class', 'river', 'canal']}
              paint={{
                'line-color': isLightTheme ? 'rgba(72,143,172,0.4)' : isThemedDark ? themedColor('rgba(12,8,2,0.7)', 'rgba(10,4,6,0.7)', 'rgba(3,10,5,0.7)', 'rgba(8,20,40,0.7)', 'rgba(14,8,28,0.7)', 'rgba(12,8,2,0.7)') : (holoMode ? 'rgba(6,18,35,0.7)' : 'rgba(8,20,40,0.7)'),
                'line-width': ['interpolate', ['linear'], ['zoom'], 5, 0.5, 8, 1.5, 12, 3],
              }}
            />
            {/* Water body labels */}
            <Layer
              id="water-name-labels"
              type="symbol"
              source-layer="water_name"
              minzoom={2}
              filter={['has', 'name']}
              layout={{
                'text-field': ['coalesce', ['get', 'name:en'], ['get', 'name']],
                'text-font': ['Noto Sans Bold'],
                'text-size': ['interpolate', ['linear'], ['zoom'], 3, 11, 6, 13, 10, 15],
                'text-transform': 'uppercase',
                'text-letter-spacing': 0.12,
                'text-max-width': 8,
                'text-padding': 4,
                'symbol-sort-key': ['case', ['==', ['get', 'class'], 'ocean'], 0, ['==', ['get', 'class'], 'sea'], 1, 2],
              }}
              paint={{
                'text-color': isLightTheme ? '#2a5d7c' : isThemedDark ? themedColor('rgba(180,150,90,0.75)', 'rgba(200,120,140,0.75)', 'rgba(110,180,130,0.75)', 'rgba(120,185,230,0.75)', 'rgba(160,140,220,0.75)', 'rgba(200,150,80,0.75)') : (holoMode ? 'rgba(80,200,240,0.65)' : 'rgba(120,185,230,0.75)'),
                'text-halo-color': isLightTheme ? 'rgba(255,255,255,0.9)' : isThemedDark ? themedColor('rgba(14,10,4,0.9)', 'rgba(12,4,8,0.9)', 'rgba(4,12,6,0.9)', 'rgba(6,14,24,0.9)', 'rgba(10,6,18,0.9)', 'rgba(14,10,4,0.9)') : (holoMode ? 'rgba(2,8,16,0.9)' : 'rgba(6,14,24,0.9)'),
                'text-halo-width': 1.5,
              }}
            />
            <Layer
              id="waterway-labels"
              type="symbol"
              source-layer="waterway"
              minzoom={5}
              filter={['all', ['has', 'name'], ['in', 'class', 'river', 'canal']]}
              layout={{
                'symbol-placement': 'line',
                'text-field': ['coalesce', ['get', 'name:en'], ['get', 'name']],
                'text-font': ['Noto Sans Regular'],
                'text-size': ['interpolate', ['linear'], ['zoom'], 5, 10, 8, 11, 12, 13],
                'text-letter-spacing': 0.05,
                'text-max-angle': 30,
                'text-padding': 8,
              }}
              paint={{
                'text-color': isLightTheme ? '#3a6d8c' : isThemedDark ? themedColor('rgba(170,140,80,0.65)', 'rgba(190,110,130,0.65)', 'rgba(100,170,120,0.65)', 'rgba(110,170,215,0.65)', 'rgba(145,125,200,0.65)', 'rgba(185,135,70,0.65)') : (holoMode ? 'rgba(70,185,225,0.55)' : 'rgba(110,170,215,0.65)'),
                'text-halo-color': isLightTheme ? 'rgba(255,255,255,0.85)' : isThemedDark ? themedColor('rgba(14,10,4,0.85)', 'rgba(12,4,8,0.85)', 'rgba(4,12,6,0.85)', 'rgba(6,14,24,0.85)', 'rgba(10,6,18,0.85)', 'rgba(14,10,4,0.85)') : (holoMode ? 'rgba(2,8,16,0.85)' : 'rgba(6,14,24,0.85)'),
                'text-halo-width': 1.2,
              }}
            />
          </Source>

          {/* US States — only shown when toggled on */}
          {showUSStates && (
            <Source id="us-states" type="geojson" data={usStatesGeoJSON}>
              <Layer
                id="us-states-fill"
                type="fill"
                paint={{
                  'fill-color': electionMode
                    ? [
                        'case',
                        ['boolean', ['feature-state', 'hover'], false],
                        isLightTheme ? 'rgba(153, 0, 0, 0.8)' : isThemedDark ? themedColor('rgba(224, 160, 32, 0.3)', 'rgba(224, 48, 80, 0.3)', 'rgba(48, 192, 80, 0.3)', 'rgba(200, 180, 255, 0.3)', undefined, 'rgba(255, 140, 0, 0.3)') : 'rgba(200, 180, 255, 0.3)',
                        ['get', electionMapView === 'house' ? 'houseColor' : 'electionColor'],
                      ]
                    : [
                        'case',
                        ['boolean', ['feature-state', 'hover'], false],
                        isLightTheme
                          ? 'rgba(0, 18, 22, 0.15)'
                          : isThemedDark ? themedColor('rgba(224, 160, 32, 0.12)', 'rgba(224, 48, 80, 0.12)', 'rgba(48, 192, 80, 0.12)', 'rgba(61, 194, 208, 0.15)', 'rgba(144, 96, 255, 0.15)', 'rgba(255, 140, 0, 0.12)') : 'rgba(61, 194, 208, 0.15)',
                        'rgba(0, 0, 0, 0)',
                      ],
                  'fill-opacity': electionMode ? 0.7 : 1,
                }}
              />
              <Layer
                id="us-states-line"
                type="line"
                paint={{
                  'line-color': isLightTheme
                    ? 'rgba(11, 84, 167, 0.35)'
                    : isThemedDark ? themedColor('rgba(224, 160, 32, 0.30)', 'rgba(224, 48, 80, 0.30)', 'rgba(48, 192, 80, 0.30)', 'rgba(35, 220, 245, 0.35)', 'rgba(144, 96, 255, 0.35)', 'rgba(255, 140, 0, 0.30)') : 'rgba(35, 220, 245, 0.35)',
                  'line-width': 2,
                }}
              />
              <Layer
                id="us-states-selected-fill"
                type="fill"
                filter={selectedStateFilter}
                paint={{
                  'fill-color': isLightTheme
                    ? 'rgba(0, 153, 255, 0.22)'
                    : isThemedDark ? themedColor('rgba(224, 160, 32, 0.20)', 'rgba(224, 48, 80, 0.20)', 'rgba(48, 192, 80, 0.20)', 'rgba(61, 194, 208, 0.25)', 'rgba(140, 90, 220, 0.25)', 'rgba(255, 140, 0, 0.20)') : 'rgba(61, 194, 208, 0.25)',
                }}
              />
              <Layer
                id="us-states-selected-line"
                type="line"
                filter={selectedStateFilter}
                paint={{
                  'line-color': isLightTheme ? '#3F3CD896' : isThemedDark ? themedColor('#c89020', '#c83040', '#28a040', '#9060dd') : '#3dc2d0',
                  'line-width': 2.5,
                }}
              />
            </Source>
          )}

          {/* Congressional district boundaries — shown when House tab is active */}
          {showDistrictLayer && electionMode && (
            <Source id="cd-districts" type="geojson" data={cdGeoJSON}>
              <Layer
                id="cd-districts-fill"
                type="fill"
                paint={{
                  'fill-color': [
                    'case',
                    ['boolean', ['feature-state', 'hover'], false],
                    'rgba(255, 255, 255, 0.25)',
                    ['get', 'color'],
                  ],
                  'fill-opacity': 0.75,
                }}
              />
              <Layer
                id="cd-districts-line"
                type="line"
                paint={{
                  'line-color': 'rgba(255, 255, 255, 0.35)',
                  'line-width': [
                    'case',
                    ['boolean', ['feature-state', 'hover'], false],
                    2,
                    0.8,
                  ],
                }}
              />
              <Layer
                id="cd-districts-selected-line"
                type="line"
                filter={['==', ['get', 'districtCode'], selectedDistrictCode || '']}
                paint={{
                  'line-color': '#ffffff',
                  'line-width': 2.5,
                }}
              />
            </Source>
          )}

          {/* Canadian provinces — only shown when toggled on */}
          {showCAProvinces && (
            <Source id="ca-provinces" type="geojson" data={caProvincesGeoJSON}>
              {/* Invisible fill for click/hover interactivity */}
              <Layer
                id="ca-provinces-fill"
                type="fill"
                paint={{ 'fill-color': 'rgba(37, 96, 173, 0.15)', 'fill-opacity': 1 }}
              />
              {/* Province border lines */}
              <Layer
                id="ca-provinces-line"
                type="line"
                paint={{
                  'line-color': [
                    'case',
                    ['boolean', ['feature-state', 'hover'], false],
                    isLightTheme ? 'rgba(20, 51, 136, 0.7)' : isThemedDark ? themedColor('rgba(224, 160, 32, 0.55)', 'rgba(224, 48, 80, 0.55)', 'rgba(48, 192, 80, 0.55)', 'rgba(3, 165, 157, 0.6)', 'rgba(144, 96, 255, 0.6)', 'rgba(255, 140, 0, 0.55)') : 'rgba(3, 165, 157, 0.6)',
                    isLightTheme ? 'rgba(27, 84, 189, 0.3)' : isThemedDark ? themedColor('rgba(200, 144, 32, 0.5)', 'rgba(200, 48, 80, 0.5)', 'rgba(48, 160, 64, 0.5)', 'rgb(0, 238, 226)', 'rgba(120, 80, 200, 0.5)', 'rgba(200, 120, 0, 0.5)') : 'rgb(0, 238, 226)',
                  ],
                  'line-width': [
                    'case',
                    ['boolean', ['feature-state', 'hover'], false],
                    1.5,
                    0.8,
                  ],
                }}
              />
              {/* Selected province highlight — just a brighter border */}
              <Layer
                id="ca-provinces-selected-line"
                type="line"
                filter={selectedProvinceFilter}
                paint={{
                  'line-color': isLightTheme ? '#2a8a94' : isThemedDark ? themedColor('#c89020', '#c83040', '#28a040', '#9060dd') : '#3dc2d0',
                  'line-width': 2,
                }}
              />
            </Source>
          )}

          {/* Indian States — boundaries with hover & selection highlighting */}
          {showINStates && indiaStatesGeoJSON && (
            <Source id="in-states" type="geojson" data={indiaStatesGeoJSON}>
              <Layer
                id="in-states-fill"
                type="fill"
                paint={{
                  'fill-color': [
                    'case',
                    ['boolean', ['feature-state', 'hover'], false],
                    isLightTheme ? 'rgba(255, 140, 20, 0.18)' : 'rgba(255, 153, 51, 0.2)',
                    'rgba(255, 153, 51, 0.05)',
                  ],
                  'fill-opacity': 1,
                }}
              />
              <Layer
                id="in-states-line"
                type="line"
                paint={{
                  'line-color': [
                    'case',
                    ['boolean', ['feature-state', 'hover'], false],
                    isLightTheme ? 'rgba(255, 120, 20, 0.8)' : 'rgba(255, 180, 60, 0.8)',
                    isLightTheme ? 'rgba(255, 120, 20, 0.5)' : 'rgba(255, 153, 51, 0.6)',
                  ],
                  'line-width': [
                    'case',
                    ['boolean', ['feature-state', 'hover'], false],
                    1.5,
                    0.8,
                  ],
                }}
              />
              {/* Selected state highlight — fill + border */}
              <Layer
                id="in-states-selected-fill"
                type="fill"
                filter={selectedINStateFilter}
                paint={{
                  'fill-color': isLightTheme
                    ? 'rgba(255, 140, 20, 0.25)'
                    : 'rgba(255, 153, 51, 0.3)',
                }}
              />
              <Layer
                id="in-states-selected-line"
                type="line"
                filter={selectedINStateFilter}
                paint={{
                  'line-color': isLightTheme ? '#e07020' : '#ff9933',
                  'line-width': 2.5,
                }}
              />
            </Source>
          )}

          {/* Russian Oblasts — boundaries with hover & selection highlighting */}
          {showRUOblasts && ruOblastsGeoJSON && (
            <Source id="ru-oblasts" type="geojson" data={ruOblastsGeoJSON}>
              <Layer
                id="ru-oblasts-fill"
                type="fill"
                paint={{
                  'fill-color': [
                    'case',
                    ['boolean', ['feature-state', 'hover'], false],
                    isLightTheme ? 'rgba(220, 50, 50, 0.18)' : 'rgba(230, 70, 70, 0.2)',
                    'rgba(200, 60, 60, 0.05)',
                  ],
                  'fill-opacity': 1,
                }}
              />
              <Layer
                id="ru-oblasts-line"
                type="line"
                paint={{
                  'line-color': [
                    'case',
                    ['boolean', ['feature-state', 'hover'], false],
                    isLightTheme ? 'rgba(200, 50, 50, 0.8)' : 'rgba(230, 100, 80, 0.8)',
                    isLightTheme ? 'rgba(200, 50, 50, 0.5)' : 'rgba(200, 80, 60, 0.6)',
                  ],
                  'line-width': [
                    'case',
                    ['boolean', ['feature-state', 'hover'], false],
                    1.5,
                    0.8,
                  ],
                }}
              />
              <Layer
                id="ru-oblasts-selected-fill"
                type="fill"
                filter={selectedRUOblastFilter}
                paint={{
                  'fill-color': isLightTheme
                    ? 'rgba(220, 50, 50, 0.25)'
                    : 'rgba(230, 70, 70, 0.3)',
                }}
              />
              <Layer
                id="ru-oblasts-selected-line"
                type="line"
                filter={selectedRUOblastFilter}
                paint={{
                  'line-color': isLightTheme ? '#c03030' : '#e06040',
                  'line-width': 2.5,
                }}
              />
            </Source>
          )}

          {/* UK Nations — boundaries with hover & selection highlighting */}
          {showUKNations && ukNationsGeoJSON && (
            <Source id="uk-nations" type="geojson" data={ukNationsGeoJSON}>
              <Layer
                id="uk-nations-fill"
                type="fill"
                paint={{
                  'fill-color': [
                    'case',
                    ['boolean', ['feature-state', 'hover'], false],
                    isLightTheme ? 'rgba(30, 120, 180, 0.18)' : 'rgba(50, 160, 220, 0.2)',
                    'rgba(40, 140, 200, 0.05)',
                  ],
                  'fill-opacity': 1,
                }}
              />
              <Layer
                id="uk-nations-line"
                type="line"
                paint={{
                  'line-color': [
                    'case',
                    ['boolean', ['feature-state', 'hover'], false],
                    isLightTheme ? 'rgba(30, 100, 160, 0.8)' : 'rgba(60, 180, 230, 0.8)',
                    isLightTheme ? 'rgba(30, 100, 160, 0.5)' : 'rgba(50, 160, 220, 0.6)',
                  ],
                  'line-width': [
                    'case',
                    ['boolean', ['feature-state', 'hover'], false],
                    1.5,
                    0.8,
                  ],
                }}
              />
              <Layer
                id="uk-nations-selected-fill"
                type="fill"
                filter={selectedUKNationFilter}
                paint={{
                  'fill-color': isLightTheme
                    ? 'rgba(30, 120, 180, 0.25)'
                    : 'rgba(50, 160, 220, 0.3)',
                }}
              />
              <Layer
                id="uk-nations-selected-line"
                type="line"
                filter={selectedUKNationFilter}
                paint={{
                  'line-color': isLightTheme ? '#1e6ea0' : '#30a0e0',
                  'line-width': 2.5,
                }}
              />
            </Source>
          )}

          {/* EU unified entity — holographic gold glow when toggled on */}
          {showEUCountries && (
            <Source id="eu-countries" type="geojson" data={euCountriesGeoJSON}>
              {/* Outer glow — wide soft halo */}
              <Layer
                id="eu-countries-glow-outer"
                type="line"
                paint={{
                  'line-color': isLightTheme ? '#b8960a' : '#ffd700',
                  'line-width': 5,
                  'line-blur': 8,
                  'line-opacity': 0.2,
                }}
              />
              {/* Mid glow — tighter bloom */}
              <Layer
                id="eu-countries-glow-mid"
                type="line"
                paint={{
                  'line-color': isLightTheme ? '#c4a000' : '#ffd700',
                  'line-width': 3,
                  'line-blur': 4,
                  'line-opacity': 0.35,
                }}
              />
              {/* Crisp holographic EU border */}
              <Layer
                id="eu-countries-border"
                type="line"
                paint={{
                  'line-color': isLightTheme ? 'rgba(180, 150, 20, 0.7)' : 'rgba(255, 215, 0, 0.6)',
                  'line-width': [
                    'case',
                    ['boolean', ['feature-state', 'hover'], false],
                    2.5,
                    1.8,
                  ],
                }}
              />
              {/* Subtle EU tinted fill — interactive */}
              <Layer
                id="eu-countries-fill"
                type="fill"
                paint={{
                  'fill-color': [
                    'case',
                    ['boolean', ['feature-state', 'hover'], false],
                    isLightTheme ? 'rgba(180, 160, 30, 0.18)' : 'rgba(255, 215, 0, 0.12)',
                    isLightTheme ? 'rgba(180, 160, 30, 0.08)' : 'rgba(255, 215, 0, 0.05)',
                  ],
                  'fill-opacity': 1,
                }}
              />
            </Source>
          )}

          {/* Battle intensity heatmap — rendered before conflict overlay so markers sit on top */}
          <ConflictHeatmap visible={conflictMode} frontline={conflictFrontline} hotspots={conflictHotspots} />

          {/* Conflict Overlay — frontlines, occupied territory, coat of arms, NATO symbols */}
          <ConflictOverlay
            visible={conflictMode}
            showTroops={conflictShowTroops}
            zoom={mapZoom}
            isMarkerVisible={isMarkerVisible}
            onTroopClick={handleConflictTroopClick}
            frontline={conflictFrontline}
            uaTroops={conflictUATroops}
            mapRef={mapRef}
          />

          {/* ══════════ Additional Conflict Overlays ══════════ */}
          {ADDITIONAL_CONFLICTS.map((conflict) => (
            <GenericConflictOverlay
              key={`conflict-overlay-${conflict.id}`}
              visible={!!activeConflicts[conflict.id]}
              conflictData={conflict.data}
              showTroops={conflictTroops[conflict.id] !== false}
              zoom={mapZoom}
              isMarkerVisible={isMarkerVisible}
              showLegend={!!conflictLegends[conflict.id]}
              onLegendToggle={() => setConflictLegends(prev => ({ ...prev, [conflict.id]: !prev[conflict.id] }))}
              onTroopClick={() => {
                if (!conflictPanels[conflict.id]) {
                  setConflictPanels(prev => ({ ...prev, [conflict.id]: true }));
                }
              }}
              {...(conflict.id === 'iran-israel' ? { liveNews: iranLiveNews, liveEvents: iranLiveEvents, liveDataUpdated: iranDataUpdated, dynamicStrikes: iranDynamicStrikes, hotspots: iranHotspots } : {})}
            />
          ))}

          {/* ══════════ Iran Conflict FIRMS Satellite Heatmap ══════════ */}
          {!!activeConflicts['iran-israel'] && iranHotspots?.geojson?.features?.length > 0 && (
            <Source id="iran-conflict-heat-source" type="geojson" data={iranHotspots.geojson}>
              <Layer
                id="iran-conflict-heat"
                type="heatmap"
                paint={{
                  'heatmap-weight': ['interpolate', ['linear'], ['get', 'intensity'], 0, 0, 10, 1],
                  'heatmap-intensity': ['interpolate', ['linear'], ['zoom'], 0, 0.4, 4, 0.8, 8, 1.5],
                  'heatmap-color': [
                    'interpolate', ['linear'], ['heatmap-density'],
                    0, 'rgba(255,60,40,0)',
                    0.2, 'rgba(255,40,20,0.15)',
                    0.4, 'rgba(255,60,0,0.3)',
                    0.6, 'rgba(255,100,0,0.45)',
                    0.8, 'rgba(255,160,40,0.55)',
                    1, 'rgba(255,220,100,0.65)',
                  ],
                  'heatmap-radius': ['interpolate', ['linear'], ['zoom'], 0, 8, 4, 18, 8, 35],
                  'heatmap-opacity': ['interpolate', ['linear'], ['zoom'], 0, 0.5, 8, 0.3],
                }}
              />
            </Source>
          )}

          {/* ══════════ Protest / Unrest Heatmap ══════════ */}
          <ProtestHeatmap
            visible={stabilityMode && showProtestHeatmap}
            protests={stabilityData?.protests || []}
            zoom={mapZoom}
            isMarkerVisible={isMarkerVisible}
            mapCenter={mapCenter}
            useGlobe={useGlobe}
            transparentGlobe={transparentGlobe}
          />

          {/* ══════════ Military Movement Indicators ══════════ */}
          <MilitaryOverlay
            visible={(stabilityMode && showMilitaryOverlay) || showUSBases || showCSGs}
            indicators={stabilityMode && showMilitaryOverlay ? (stabilityData?.military || []) : []}
            zoom={mapZoom}
            showBases={showUSBases}
            showCSGs={showCSGs}
            isMarkerVisible={isMarkerVisible}
            fleetPositions={stabilityData?.fleetPositions}
          />

          {/* Nuclear blast simulator overlay (hidden in mini globe) */}
          {!miniGlobe && nuclearSimData && nuclearSimData.zones && (
            <NuclearSimOverlay simData={nuclearSimData} />
          )}

          {/* Disaster markers on map */}
          {enabledLayers.severeWeather && disasterData?.activeEvents && (
            <DisasterOverlay
              events={disasterData.activeEvents}
              isMarkerVisible={isMarkerVisible}
              onEventClick={handleDisasterEventClick}
            />
          )}

          {/* Earthquake markers on map */}
          {showEarthquakePanel && earthquakeData?.earthquakes && (
            <EarthquakeOverlay
              earthquakes={earthquakeData.earthquakes}
              isMarkerVisible={isMarkerVisible}
            />
          )}

          {/* Shipping chokepoint markers on map */}
          {showShippingMode && shippingData?.chokepoints && (
            <ShippingOverlay
              chokepoints={shippingData.chokepoints}
              isMarkerVisible={isMarkerVisible}
              onChokepointClick={handleShippingChokepointClick}
            />
          )}

          {/* Live AIS vessel positions (hidden in mini globe) */}
          {!miniGlobe && enabledLayers.vessels && vesselData?.vessels && (
            <VesselOverlay vessels={vesselData.vessels} />
          )}

          {/* Refugee displacement markers on map (hidden in mini globe) */}
          {!miniGlobe && showRefugeePanel && refugeeData?.situations && (
            <RefugeeOverlay
              situations={refugeeData.situations}
              isMarkerVisible={isMarkerVisible}
              onSituationClick={handleRefugeeSituationClick}
            />
          )}

          {/* Country risk markers on map (hidden in mini globe) */}
          {!miniGlobe && showCountryRiskMode && countryRiskData?.scores && (
            <RiskOverlay
              scores={countryRiskData.scores}
              isMarkerVisible={isMarkerVisible}
              onCountryClick={handleRiskCountryClick}
            />
          )}

          {/* Population heatmap */}
          <Source id="population-heat" type="geojson" data={POPULATION_POINTS}>
            <Layer
              id="population-heatmap"
              type="heatmap"
              layout={{ visibility: 'none' /* WIP — disabled until tuned */ }}
              paint={{
                'heatmap-weight': ['interpolate', ['linear'], ['get', 'pop'], 1, 0.08, 15, 0.5, 37, 1],
                'heatmap-intensity': ['interpolate', ['linear'], ['zoom'], 1, 0.4, 3, 0.7, 6, 1],
                'heatmap-radius': ['interpolate', ['linear'], ['zoom'], 1, 8, 3, 14, 6, 25, 8, 40],
                'heatmap-opacity': ['interpolate', ['linear'], ['zoom'], 1, 0.55, 6, 0.4, 8, 0.25],
                'heatmap-color': [
                  'interpolate', ['linear'], ['heatmap-density'],
                  0, 'rgba(0,0,0,0)',
                  0.15, isLightTheme ? 'rgba(100,160,220,0.4)' : isThemedDark ? themedColor('rgba(180,140,40,0.25)', 'rgba(180,48,60,0.25)', 'rgba(48,160,60,0.25)', 'rgba(73,198,255,0.25)', 'rgba(120,80,200,0.25)', 'rgba(255,140,0,0.25)') : 'rgba(73,198,255,0.25)',
                  0.4, isLightTheme ? 'rgba(60,190,170,0.55)' : isThemedDark ? themedColor('rgba(200,120,20,0.45)', 'rgba(200,48,60,0.45)', 'rgba(48,160,50,0.45)', 'rgba(100,80,220,0.5)', 'rgba(130,80,220,0.5)', 'rgba(255,106,0,0.45)') : 'rgba(100,80,220,0.5)',
                  0.65, isLightTheme ? 'rgba(240,170,50,0.65)' : isThemedDark ? themedColor('rgba(220,80,20,0.55)', 'rgba(220,48,40,0.55)', 'rgba(48,180,50,0.55)', 'rgba(220,80,200,0.6)', 'rgba(180,60,220,0.6)', 'rgba(255,80,0,0.55)') : 'rgba(220,80,200,0.6)',
                  1.0, isLightTheme ? 'rgba(220,60,40,0.75)' : isThemedDark ? themedColor('rgba(200,40,20,0.65)', 'rgba(200,30,40,0.65)', 'rgba(40,160,40,0.65)', 'rgba(255,85,85,0.7)', 'rgba(255,85,85,0.7)', 'rgba(255,50,20,0.65)') : 'rgba(255,85,85,0.7)',
                ],
              }}
            />
          </Source>

          {/* Flight paths (legacy from/to line rendering) */}
          {enabledLayers.flights && flightPaths.length > 0 && (
            <Source id="flights" type="geojson" data={flightPathsGeoJSON}>
              <Layer
                id="flight-lines"
                type="line"
                paint={{
                  'line-color': isLightTheme
                    ? 'rgba(59, 141, 255, 0.7)'
                    : isThemedDark ? themedColor('rgba(200, 144, 32, 0.6)', 'rgba(200, 48, 80, 0.6)', 'rgba(48, 160, 64, 0.6)', 'rgba(73, 198, 255, 0.7)', 'rgba(144, 96, 255, 0.7)', 'rgba(255, 140, 0, 0.6)') : 'rgba(73, 198, 255, 0.7)',
                  'line-width': 2,
                  'line-dasharray': [6, 6],
                }}
                layout={{
                  'line-cap': 'round',
                }}
              />
            </Source>
          )}

          {/* Live aircraft positions from OpenSky (hidden in mini globe) */}
          {!miniGlobe && enabledLayers.flights && flightData?.flights && (
            <FlightOverlay flights={flightData.flights} />
          )}

          {/* Severe weather event markers (hidden in mini globe) */}
          {!miniGlobe && enabledLayers.severeWeather && severeEvents
            .filter((e) => isMarkerVisible(e.lon, e.lat))
            .slice(0, 150)
            .map((event) => {
            const color = { earthquake: '#ff4444', storm: '#6ee6ff', wildfire: '#ff8c00', volcano: '#ff5555', flood: '#4488ff' }[event.type] || '#f5c542';
            const size = event.type === 'earthquake'
              ? Math.max(8, Math.min(20, (event.magnitude || 5) * 2.5))
              : 10;
            const shouldPulse = event.severity === 'extreme' || event.severity === 'severe';
            return (
              <Marker key={event.id} longitude={event.lon} latitude={event.lat} anchor="center">
                <div
                  className="severe-marker"
                  title={event.title}
                  onClick={() => {
                    setSelectedSevereEventId(event.id);
                    setShowSeverePanel(true);
                  }}
                  style={{ position: 'relative', width: size * 2, height: size * 2 }}
                >
                  <div
                    className="severe-marker-dot"
                    style={{
                      width: size,
                      height: size,
                      background: color,
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      transform: 'translate(-50%, -50%)',
                    }}
                  />
                  {shouldPulse && <div className="severe-marker-pulse pulse-active" style={{ borderColor: color }} />}
                </div>
              </Marker>
            );
          })}

          {/* Infrastructure vulnerability markers */}
          {showInfrastructurePanel && infrastructureData?.infrastructure?.map((infra) => {
            if (!infra.location?.lat || !infra.location?.lon) return null;
            if (!isMarkerVisible(infra.location.lon, infra.location.lat)) return null;
            const catColors = { energy: '#f59e0b', digital: '#3b82f6', transport: '#06b6d4', financial: '#22c55e', food_water: '#8b5cf6' };
            const color = catColors[infra.category] || '#888';
            const vulnColor = infra.vulnerabilityScore >= 75 ? '#ef4444' : infra.vulnerabilityScore >= 50 ? '#f97316' : color;
            return (
              <Marker key={infra.id} longitude={infra.location.lon} latitude={infra.location.lat} anchor="center">
                <div
                  title={`${infra.name} (${infra.category}) — Vulnerability: ${infra.vulnerabilityScore}`}
                  style={{
                    width: 12, height: 12, borderRadius: '50%',
                    background: vulnColor, border: '2px solid rgba(0,0,0,0.4)',
                    boxShadow: `0 0 6px ${vulnColor}80`,
                    cursor: 'pointer',
                  }}
                  onClick={() => {
                    mapRef.current?.flyTo({ center: [infra.location.lon, infra.location.lat], zoom: 6, duration: 1200, essential: true });
                  }}
                />
              </Marker>
            );
          })}

          {/* Cardinal Direction Indicators (on-surface for 2D) */}
          {!useGlobe && (
            <>
              <Marker longitude={0} latitude={78} anchor="center">
                <span className="cardinal-label-dom">N</span>
              </Marker>
              <Marker longitude={0} latitude={-52} anchor="center">
                <span className="cardinal-label-dom">S</span>
              </Marker>
              <Marker longitude={175} latitude={0} anchor="center">
                <span className="cardinal-label-dom">E</span>
              </Marker>
              <Marker longitude={-175} latitude={0} anchor="center">
                <span className="cardinal-label-dom">W</span>
              </Marker>
            </>
          )}

          {/* Selected country capital — hidden when conflict overlay is active or in mini globe */}
          {selectedCapital && !conflictMode && !miniGlobe && isMarkerVisible(selectedCapital.lon, selectedCapital.lat) && (
            <Marker longitude={selectedCapital.lon} latitude={selectedCapital.lat} anchor="center">
              <div className="selected-capital-marker">
                <svg width="14" height="14" viewBox="-7 -7 14 14">
                  <polygon
                    points="0,-6 1.9,-1.9 6,-1.9 2.6,1.2 3.8,5.5 0,3.1 -3.8,5.5 -2.6,1.2 -6,-1.9 -1.9,-1.9"
                    fill="white"
                    stroke="rgba(255,255,255,0.6)"
                    strokeWidth="0.5"
                  />
                </svg>
                <span className="selected-capital-name">{selectedCapital.name}</span>
              </div>
            </Marker>
          )}

          {/* Hotspots — dot size scales with article count (hidden in mini globe for perf) */}
          {!miniGlobe && spreadHotspots.filter((h) => isMarkerVisible(h.lon, h.lat)).filter((h) => !(conflictMode && /^(ukraine|russia)$/i.test(h.name))).map((hotspot) => {
            const isActive = hotspot.id === selectedHotspotId;
            const ageMs = Date.now() - new Date(hotspot.lastUpdated).getTime();
            const isRecent = ageMs < 3600000;
            const isStale = !isRecent && ageMs > 86400000;
            // Tier: high (10+), mid (5-9), low (2-4) items
            const tier = hotspot.count >= 10 ? 'high' : hotspot.count >= 5 ? 'mid' : 'low';
            // Dynamic dot size: 10px at 2 items → 28px at 20+ items
            const dotSize = Math.round(10 + Math.min(18, (hotspot.count / 20) * 18));

            return (
              <Marker
                key={hotspot.id}
                longitude={hotspot.lon}
                latitude={hotspot.lat}
                anchor="center"
              >
                <div
                  className={`hs-wrap ${isStale ? 'hs-stale' : ''} ${isActive ? 'hs-selected' : ''} hs-${tier}`}
                  onMouseEnter={(e) => handleHotspotMouseEnter(hotspot, e)}
                  onMouseLeave={handleHotspotMouseLeave}
                  onClick={(e) => handleHotspotClick(hotspot, e)}
                >
                  {/* Ping ring for active hotspots */}
                  {!isStale && tier !== 'low' && <span className="hs-ping" style={{ width: dotSize, height: dotSize }} />}
                  <span className="hs-dot" style={{ width: dotSize, height: dotSize }} />
                  <div className="hs-label">
                    <span className="hs-name">{hotspot.name}</span>
                    <span className="hs-count">{hotspot.count}</span>
                  </div>
                </div>
              </Marker>
            );
          })}

          {/* Pole markers — 3D globe only */}
          {useGlobe && (
            <>
              <Marker longitude={0} latitude={90} anchor="center">
                <div className="pole-marker">
                  <div className="pole-ring" />
                  <span className="pole-label">N</span>
                </div>
              </Marker>
              <Marker longitude={0} latitude={-90} anchor="center">
                <div className="pole-marker">
                  <div className="pole-ring" />
                  <span className="pole-label">S</span>
                </div>
              </Marker>
            </>
          )}

          <NavigationControl position="bottom-left" showCompass={false} />
        </MapGL>

        {/* Fixed cardinal directions for 3D globe */}
        {useGlobe && (
          <div className="cardinal-overlay">
            <span className="cardinal-fixed cardinal-n">N</span>
            <span className="cardinal-fixed cardinal-s">S</span>
            <span className="cardinal-fixed cardinal-e">E</span>
            <span className="cardinal-fixed cardinal-w">W</span>
          </div>
        )}

        {/* Mini-globe expand button — click to restore full earth view */}
        {miniGlobe && (
          <button
            className="mini-globe-expand-btn"
            title="Expand to full Earth view"
            onClick={() => { setMiniGlobe(false); setAutoRotate(false); setSidebarCountryView(null); closeCountryPanel(); }}
            aria-label="Expand globe"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 3 21 3 21 9" />
              <polyline points="9 21 3 21 3 15" />
              <line x1="21" y1="3" x2="14" y2="10" />
              <line x1="3" y1="21" x2="10" y2="14" />
            </svg>
          </button>
        )}

        {/* Map controls - bottom left, grouped with zoom */}
        {(() => {
          // Determine if arrow is in top or bottom half of map — controls expand away from the edge
          const containerH = mapContainerRef.current?.getBoundingClientRect().height || 600;
          const bottomPx = mapControlsPos ? mapControlsPos.y : 150;
          const arrowInBottomHalf = bottomPx < containerH / 2;
          // When arrow is in bottom half → controls above arrow (column, arrow last)
          // When arrow is in top half → controls below arrow (column-reverse, arrow first)

          const collapseBtn = (
            <div className="map-collapse-toggle-bl">
              <button
                className={`map-autorotate-btn map-controls-collapse-btn${mapControlsCollapsed ? ' map-controls-draggable' : ''}`}
                onClick={() => {
                  if (!mapControlsDragRef.current?.dragged) {
                    setMapControlsCollapsed(prev => !prev);
                  }
                  if (mapControlsDragRef.current) mapControlsDragRef.current.dragged = false;
                }}
                onMouseDown={mapControlsCollapsed ? (e) => {
                  const startX = e.clientX;
                  const startY = e.clientY;
                  const container = mapContainerRef.current;
                  if (!container) return;
                  const rect = container.getBoundingClientRect();
                  const group = e.currentTarget.closest('.map-controls-group');
                  const groupRect = group.getBoundingClientRect();
                  const startLeft = groupRect.left - rect.left;
                  const startBottom = rect.bottom - groupRect.bottom;
                  mapControlsDragRef.current = { dragged: false };

                  const onMove = (ev) => {
                    const dx = ev.clientX - startX;
                    const dy = ev.clientY - startY;
                    if (!mapControlsDragRef.current.dragged && (Math.abs(dx) > 3 || Math.abs(dy) > 3)) {
                      mapControlsDragRef.current.dragged = true;
                    }
                    if (mapControlsDragRef.current.dragged) {
                      const newLeft = Math.max(0, Math.min(rect.width - 40, startLeft + dx));
                      const newBottom = Math.max(0, Math.min(rect.height - 40, startBottom - dy));
                      setMapControlsPos({ x: newLeft, y: newBottom });
                    }
                  };
                  const onUp = () => {
                    window.removeEventListener('mousemove', onMove);
                    window.removeEventListener('mouseup', onUp);
                  };
                  window.addEventListener('mousemove', onMove);
                  window.addEventListener('mouseup', onUp);
                } : undefined}
                title={mapControlsCollapsed ? 'Show controls (drag to reposition)' : 'Hide controls'}
                aria-label="Toggle map controls"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  {/* Arrow points toward the controls: down when controls below, up when controls above */}
                  {mapControlsCollapsed
                    ? (arrowInBottomHalf
                        ? <polyline points="6 15 12 9 18 15" />
                        : <polyline points="6 9 12 15 18 9" />)
                    : (arrowInBottomHalf
                        ? <polyline points="6 9 12 15 18 9" />
                        : <polyline points="6 15 12 9 18 15" />)
                  }
                </svg>
              </button>
            </div>
          );

          const controls = (
            <div className="map-controls-bl">
              {useGlobe && !mapControlsCollapsed && (
                <div className="map-rotation-controls">
                  {autoRotate && (
                    <input
                      type="range"
                      className="rotate-speed-slider"
                      min="0.005"
                      max="0.2"
                      step="0.005"
                      value={rotateSpeed}
                      onChange={(e) => setRotateSpeed(Number(e.target.value))}
                      title={`Rotation speed: ${Math.round(rotateSpeed * 60)}°/s`}
                      aria-label="Rotation speed"
                    />
                  )}
                  <button
                    className={`map-autorotate-btn ${autoRotate ? 'active' : ''}`}
                    onClick={() => setAutoRotate(prev => !prev)}
                    title={autoRotate ? 'Stop rotation' : 'Start rotation'}
                    aria-label="Toggle auto-rotation"
                  >
                    {autoRotate ? (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="none">
                        <rect x="5" y="4" width="5" height="16" rx="1" />
                        <rect x="14" y="4" width="5" height="16" rx="1" />
                      </svg>
                    ) : (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="none">
                        <polygon points="6,3 20,12 6,21" />
                      </svg>
                    )}
                  </button>
                  {autoRotate && (
                    <button
                      className="map-autorotate-btn map-rotate-dir-btn active"
                      onClick={() => setRotateCCW(prev => !prev)}
                      title={rotateCCW ? 'Switch to clockwise' : 'Switch to counterclockwise'}
                      aria-label="Toggle rotation direction"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        {rotateCCW ? (
                          <>
                            <line x1="19" y1="12" x2="5" y2="12" />
                            <polyline points="12 19 5 12 12 5" />
                          </>
                        ) : (
                          <>
                            <line x1="5" y1="12" x2="19" y2="12" />
                            <polyline points="12 5 19 12 12 19" />
                          </>
                        )}
                      </svg>
                    </button>
                  )}
                </div>
              )}
              {!mapControlsCollapsed && (
                <button
                  className="map-recenter-btn"
                  onClick={handleRecenter}
                  title="Recenter map"
                  aria-label="Recenter map to default view"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <ellipse cx="12" cy="12" rx="4" ry="10" />
                    <line x1="2" y1="12" x2="22" y2="12" />
                  </svg>
                </button>
              )}
            </div>
          );

          return (
            <div
              className="map-controls-group"
              style={mapControlsPos ? { left: mapControlsPos.x, bottom: mapControlsPos.y } : undefined}
            >
              {arrowInBottomHalf ? (
                <>{controls}{collapseBtn}</>
              ) : (
                <>{collapseBtn}{controls}</>
              )}
            </div>
          );
        })()}

        {/* Tooltip — ref-based, updated imperatively to avoid re-renders */}
        <div
          ref={tooltipRef}
          className="map-tooltip"
          style={{ position: 'absolute', pointerEvents: 'none', display: 'none' }}
        />
      </div>
    </div>
    </div>
    <PagePanel pageId={activePage} onClose={() => setActivePage(null)} onNavigate={handleNavigate} />
    {showPrivacy && <PrivacyPolicy onClose={handleClosePrivacy} />}
    {showTerms && <TermsOfUse onClose={handleCloseTerms} />}
    {showAccount && <AccountPanel onClose={() => setShowAccount(false)} />}
    {streamOpen && <StreamPanel onClose={() => setStreamOpen(false)} />}
    {chatOpen && (
      <PanelWindow
        id="chat"
        title="Chat"
        onClose={() => setChatOpen(false)}
        defaultWidth={360}
        defaultHeight={480}
        defaultMode="floating"
      >
        <ChatPanel chatId="global" onSignInClick={() => navbarRef.current?.openLoginMenu()} />
      </PanelWindow>
    )}
    <MinimizedTray />
    {showShortcutsHelp && (
      <div
        onClick={() => setShowShortcutsHelp(false)}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 99998,
          background: 'rgba(0,0,0,0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backdropFilter: 'blur(4px)',
        }}
      >
        <div
          onClick={e => e.stopPropagation()}
          style={{
            background: 'linear-gradient(135deg, rgba(20,25,35,0.98), rgba(30,40,55,0.98))',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '12px',
            padding: '28px 32px',
            minWidth: '320px',
            color: '#fff',
          }}
        >
          <h3 style={{ margin: '0 0 16px', fontSize: '16px', fontWeight: 600 }}>Keyboard Shortcuts</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px' }}>
            {[
              ['Ctrl+K', 'Global search'],
              ['Esc', 'Close latest panel'],
              ['Space', 'Toggle auto-rotate'],
              ['[ / ]', 'Cycle sidebar tabs'],
              ['?', 'Show/hide this help'],
            ].map(([key, desc]) => (
              <div key={key} style={{ display: 'flex', justifyContent: 'space-between', gap: '24px' }}>
                <kbd style={{
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(255,255,255,0.15)',
                  borderRadius: '4px',
                  padding: '2px 8px',
                  fontFamily: 'monospace',
                  fontSize: '12px',
                  minWidth: '48px',
                  textAlign: 'center',
                }}>{key}</kbd>
                <span style={{ color: 'rgba(255,255,255,0.6)' }}>{desc}</span>
              </div>
            ))}
          </div>
          <div style={{ marginTop: '20px', textAlign: 'center' }}>
            <button
              onClick={() => setShowShortcutsHelp(false)}
              style={{
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.12)',
                borderRadius: '6px',
                color: 'rgba(255,255,255,0.5)',
                padding: '6px 20px',
                cursor: 'pointer',
                fontSize: '12px',
              }}
            >Close</button>
          </div>
        </div>
      </div>
    )}
    <CommandPalette
      open={showCommandPalette}
      onClose={() => setShowCommandPalette(false)}
      onSelect={(item) => {
        // Handle navigation based on selected item
        if (item.category === 'Panel') {
          const panelMap = {
            health: setShowHealthPanel,
            cyber: setShowCyberPanel,
            commodities: setShowCommoditiesPanel,
            refugees: setShowRefugeePanel,
            shipping: () => { setShowShippingMode(true); setShowShippingPanel(true); },
            sanctions: setShowSanctionsPanel,
            court: setShowCourtPanel,
            stability: setShowStabilityPanel,
            tension: setShowTensionPanel,
            briefing: setShowBriefingPanel,
            climate: setShowClimatePanel,
            nuclear: setShowNuclearPanel,
            aitech: setShowAiTechPanel,
            fred: () => openCountryPanel('United States'),
            earthquakes: setShowEarthquakePanel,
            bls: () => openCountryPanel('United States'),
            energy: setShowEnergyPanel,
            edgar: setShowEdgarPanel,
            treasury: () => openCountryPanel('United States'),
            'food-security': setShowFoodSecurityPanel,
            'recession-index': () => openCountryPanel('United States'),
            'supply-chain': () => { setShowShippingPanel(true); setShowShippingMode(true); },
            census: () => openCountryPanel('United States'),
            narrative: setShowNarrativePanel,
            regime: setShowRegimePanel,
            alliance: setShowAlliancePanel,
            infrastructure: setShowInfrastructurePanel,
            demographic: setShowDemographicPanel,
            leadership: setShowLeadershipPanel,
            watchlist: setShowWatchlistPanel,
            'severe-weather': () => { setEnabledLayers(prev => ({ ...prev, severeWeather: true })); setShowSeverePanel(true); },
            'country-risk': () => { setShowCountryRiskMode(true); setShowCountryRiskPanel(true); },
          };
          const setter = panelMap[item.id];
          if (typeof setter === 'function') setter(true);
        }
      }}
    />
    <OfflineIndicator />
    <OnboardingTour />
    </>
    </WindowManagerProvider>
  );
}

export default App;
