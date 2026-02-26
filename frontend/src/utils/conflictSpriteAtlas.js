/**
 * conflictSpriteAtlas — SVG data URI icons for Deck.gl IconLayer auto-packing
 *
 * Pre-computes all icon variants as SVG data URIs. Deck.gl's IconLayer
 * auto-packing loads each URL and builds its own internal atlas texture.
 * No manual canvas rendering needed.
 */

const ICON_SIZE = 48;

// ─── NATO symbol SVG paths (matching ConflictOverlay.jsx) ───
const NATO_PATHS = {
  infantry: '<g stroke-linecap="round" stroke-linejoin="round"><line x1="2" y1="2" x2="18" y2="12" stroke-width="2"/><line x1="18" y1="2" x2="2" y2="12" stroke-width="2"/></g>',
  mechanized: '<g stroke-linecap="round" stroke-linejoin="round"><line x1="2" y1="2" x2="14" y2="12" stroke-width="1.8"/><line x1="14" y1="2" x2="2" y2="12" stroke-width="1.8"/><ellipse cx="16" cy="10" rx="3" ry="3" stroke-width="1.5" fill="none"/></g>',
  armor: '<g><ellipse cx="10" cy="7" rx="6" ry="5" stroke-width="1.8" fill="none"/></g>',
  artillery: '<g><circle cx="10" cy="7" r="3.5" fill="currentColor"/></g>',
  marines: '<g stroke-linecap="round"><line x1="2" y1="2" x2="18" y2="12" stroke-width="1.8"/><line x1="18" y1="2" x2="2" y2="12" stroke-width="1.8"/><path d="M6 12.5 Q10 8.5 14 12.5" stroke-width="1.5" fill="none"/></g>',
  airborne: '<g stroke-linecap="round"><line x1="2" y1="2" x2="18" y2="12" stroke-width="1.8"/><line x1="18" y1="2" x2="2" y2="12" stroke-width="1.8"/><path d="M4 1 Q10 -3 16 1" stroke-width="1.5" fill="none"/></g>',
  rocket: '<g stroke-linecap="round"><circle cx="10" cy="7" r="3" fill="currentColor"/><line x1="10" y1="4" x2="10" y2="-1" stroke-width="1.8"/></g>',
  special: '<g stroke-linecap="round"><path d="M4 12 L10 2 L16 12" stroke-width="1.8" fill="none"/></g>',
};

const SIDES = {
  ukraine: { bg: '#005BBB', border: '#FFD500', stroke: '#FFD500' },
  russia:  { bg: '#D52B1E', border: '#ffffff', stroke: '#ffffff' },
};

const UNIT_PIPS = {
  battalion: 'II',
  regiment: 'III',
  brigade: 'X',
  division: 'XX',
  corps: 'XXX',
  army: 'XXXX',
};

function buildNatoSvg(type, side, unitSize = 'battalion') {
  const c = SIDES[side] || SIDES.russia;
  const paths = NATO_PATHS[type] || NATO_PATHS.infantry;
  const pips = UNIT_PIPS[unitSize] || 'II';
  const coloredPaths = paths.replace(/currentColor/g, c.stroke);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${ICON_SIZE}" height="${ICON_SIZE}" viewBox="-2 -12 24 28">
    <rect x="-1" y="-1" width="22" height="16" rx="1" fill="${c.bg}" stroke="${c.border}" stroke-width="1.5" opacity="0.9"/>
    <g stroke="${c.stroke}" stroke-opacity="0.9">${coloredPaths}</g>
    <text x="10" y="-4" text-anchor="middle" font-size="6" font-weight="bold" fill="${c.border}" font-family="sans-serif">${pips}</text>
  </svg>`;
}

function buildInfraSvg(type) {
  const icons = {
    airbase: '<circle cx="12" cy="12" r="8" fill="none" stroke="#5baaff" stroke-width="1.5"/><path d="M12 6 L8 16 L12 14 L16 16 Z" fill="#5baaff"/>',
    naval_base: '<circle cx="12" cy="12" r="8" fill="none" stroke="#5baaff" stroke-width="1.5"/><path d="M6 14 Q9 8 12 14 Q15 8 18 14" fill="none" stroke="#5baaff" stroke-width="1.5"/>',
    depot: '<rect x="5" y="7" width="14" height="10" rx="1" fill="none" stroke="#5baaff" stroke-width="1.5"/><line x1="5" y1="12" x2="19" y2="12" stroke="#5baaff" stroke-width="1"/>',
    bridge: '<path d="M4 16 Q12 4 20 16" fill="none" stroke="#5baaff" stroke-width="2"/>',
    air_defense: '<circle cx="12" cy="14" r="3" fill="#5baaff"/><line x1="12" y1="11" x2="12" y2="4" stroke="#5baaff" stroke-width="2"/><line x1="8" y1="6" x2="16" y2="6" stroke="#5baaff" stroke-width="1.5"/>',
  };
  const inner = icons[type] || icons.depot;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${ICON_SIZE}" height="${ICON_SIZE}" viewBox="0 0 24 24">${inner}</svg>`;
}

function buildBattleSvg(resultClass) {
  const color = resultClass === 'ru' ? '#ff6b6b' : resultClass === 'ua' ? '#5baaff' : '#ffa500';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${ICON_SIZE}" height="${ICON_SIZE}" viewBox="0 0 28 14">
    <line x1="4" y1="7" x2="10" y2="7" stroke="${color}" stroke-width="2.5" stroke-linecap="round"/>
    <line x1="18" y1="7" x2="24" y2="7" stroke="${color}" stroke-width="2.5" stroke-linecap="round"/>
    <circle cx="7" cy="7" r="2" fill="${color}" opacity="0.6"/>
    <circle cx="21" cy="7" r="2" fill="${color}" opacity="0.6"/>
  </svg>`;
}

function buildCitySvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${ICON_SIZE}" height="${ICON_SIZE}" viewBox="0 0 12 12">
    <circle cx="6" cy="6" r="3" fill="rgba(200,200,200,0.7)" stroke="rgba(255,255,255,0.5)" stroke-width="0.8"/>
  </svg>`;
}

function buildNppSvg(status) {
  const color = status === 'occupied' ? '#ff6b6b' : status === 'operational' ? '#f0c040' : '#888';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${ICON_SIZE}" height="${ICON_SIZE}" viewBox="0 0 20 20">
    <circle cx="10" cy="10" r="6" fill="none" stroke="${color}" stroke-width="1.5"/>
    <circle cx="10" cy="10" r="2" fill="${color}"/>
    <path d="M10 4 L10 2 M10 16 L10 18 M4 10 L2 10 M16 10 L18 10" stroke="${color}" stroke-width="1.2"/>
  </svg>`;
}

function buildNavalSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${ICON_SIZE}" height="${ICON_SIZE}" viewBox="0 0 20 20">
    <path d="M4 14 Q7 8 10 14 Q13 8 16 14" fill="none" stroke="rgba(100,180,255,0.8)" stroke-width="1.5"/>
    <circle cx="10" cy="10" r="2" fill="rgba(100,180,255,0.8)"/>
  </svg>`;
}

function svgToDataUrl(svg) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/**
 * Pre-computed map of icon name → SVG data URI.
 * Used with Deck.gl IconLayer auto-packing (getIcon returns { url, width, height }).
 */
export const ICON_URLS = (() => {
  const urls = {};

  // NATO troop symbols: type × side
  for (const type of Object.keys(NATO_PATHS)) {
    for (const side of Object.keys(SIDES)) {
      urls[`nato-${type}-${side}`] = svgToDataUrl(buildNatoSvg(type, side));
    }
  }

  // Infrastructure
  for (const type of ['airbase', 'naval_base', 'depot', 'bridge', 'air_defense']) {
    urls[`infra-${type}`] = svgToDataUrl(buildInfraSvg(type));
  }

  // Battle site icons
  for (const rc of ['ru', 'ua', 'contested']) {
    urls[`battle-${rc}`] = svgToDataUrl(buildBattleSvg(rc));
  }

  // City dot
  urls['city-major'] = svgToDataUrl(buildCitySvg());

  // NPP
  for (const s of ['operational', 'occupied', 'shutdown']) {
    urls[`npp-${s}`] = svgToDataUrl(buildNppSvg(s));
  }

  // Naval
  urls['naval'] = svgToDataUrl(buildNavalSvg());

  return urls;
})();

/**
 * Return a Deck.gl auto-pack icon descriptor for a given icon name.
 */
export function getIconDescriptor(name) {
  return { url: ICON_URLS[name] || ICON_URLS['city-major'], width: ICON_SIZE, height: ICON_SIZE };
}

/**
 * Resolve a troop unit to its icon name
 */
export function getTroopIconName(unit) {
  const isUA = unit.side === 'ukraine';
  const side = isUA ? 'ukraine' : 'russia';
  let type = unit.unitType || 'infantry';
  if (!unit.unitType && unit.name) {
    const n = unit.name.toLowerCase();
    if (n.includes('tank') || n.includes('armor') || n.includes('танк')) type = 'armor';
    else if (n.includes('artiller') || n.includes('артил')) type = 'artillery';
    else if (n.includes('air') || n.includes('airborne') || n.includes('десант')) type = 'airborne';
    else if (n.includes('marine') || n.includes('naval') || n.includes('морськ')) type = 'marines';
    else if (n.includes('motor') || n.includes('mech') || n.includes('механіз')) type = 'mechanized';
    else if (n.includes('rocket') || n.includes('missile') || n.includes('ракет')) type = 'rocket';
    else if (n.includes('special') || n.includes('спец')) type = 'special';
  }
  return `nato-${type}-${side}`;
}

/**
 * Resolve a battle site to its icon name
 */
export function getBattleIconName(site) {
  if (site.result.startsWith('RU')) return 'battle-ru';
  if (site.result.startsWith('UA')) return 'battle-ua';
  return 'battle-contested';
}

/**
 * Map infra item type to icon name
 */
export function getInfraIconName(item) {
  const t = (item.type || '').toLowerCase().replace(/[\s-]/g, '_');
  const typeMap = { port: 'naval_base', airdefense: 'air_defense' };
  const mapped = typeMap[t] || t;
  const known = ['airbase', 'naval_base', 'depot', 'bridge', 'air_defense'];
  return known.includes(mapped) ? `infra-${mapped}` : 'infra-depot';
}
