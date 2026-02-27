/**
 * NATO Symbol Icon Atlas for MapLibre Symbol Layers
 *
 * Renders all NATO APP-6 symbol variants as SVG, rasterizes them via the
 * browser's native SVG renderer, and registers the resulting bitmaps with
 * the MapLibre map instance via map.addImage().
 *
 * This replaces 450+ individual DOM-based <NatoSymbol> Marker components with
 * GPU-rendered symbol layer icons — eliminating DOM overhead during pan/zoom.
 */

import { UA_BLUE, UA_YELLOW, RU_RED } from './conflictData';

const UNIT_TYPES = ['infantry', 'mechanized', 'armor', 'artillery', 'marines', 'airborne', 'rocket', 'special'];
const UNIT_SIZES = ['battalion', 'regiment', 'brigade', 'division', 'corps', 'army'];
const SIDES = ['ukraine', 'russia', 'paramilitary', 'belarus'];

const SIZE_CONFIGS = {
  battalion: { scale: 0.85, pips: 'II' },
  regiment:  { scale: 0.95, pips: 'III' },
  brigade:   { scale: 1.05, pips: 'X' },
  division:  { scale: 1.2,  pips: 'XX' },
  corps:     { scale: 1.35, pips: 'XXX' },
  army:      { scale: 1.5,  pips: 'XXXX' },
};

const SIDE_COLORS = {
  ukraine:      { bg: UA_BLUE, border: UA_YELLOW, flagStops: [[UA_BLUE, 0.5], [UA_YELLOW, 0.5]] },
  russia:       { bg: RU_RED, border: '#ffffff', flagStops: [['#ffffff', 0.33], ['#0039a6', 0.34], [RU_RED, 0.33]] },
  paramilitary: { bg: '#4a1a1a', border: '#ff6b6b', flagStops: [['#ffffff', 0.33], ['#0039a6', 0.34], [RU_RED, 0.33]] },
  belarus:      { bg: '#2a4a2a', border: '#88cc88', flagStops: [['#c8313e', 0.6], ['#4aa02c', 0.4]] },
};

/* ── SVG symbol paths for each unit type ──
   Identical to NATO_SVG in ConflictOverlay.jsx — viewBox "0 0 20 14" */
const SYMBOL_SVG = {
  infantry: `
    <line x1="2" y1="2" x2="18" y2="12" stroke-width="2"/>
    <line x1="18" y1="2" x2="2" y2="12" stroke-width="2"/>`,
  mechanized: `
    <line x1="2" y1="2" x2="14" y2="12" stroke-width="1.8"/>
    <line x1="14" y1="2" x2="2" y2="12" stroke-width="1.8"/>
    <ellipse cx="16" cy="10" rx="3" ry="3" stroke-width="1.5" fill="none"/>`,
  armor: `
    <ellipse cx="10" cy="7" rx="6" ry="5" stroke-width="1.8" fill="none"/>`,
  artillery: `
    <circle cx="10" cy="7" r="3.5"/>`,
  marines: `
    <line x1="2" y1="2" x2="18" y2="12" stroke-width="1.8"/>
    <line x1="18" y1="2" x2="2" y2="12" stroke-width="1.8"/>
    <path d="M6 12.5 Q10 8.5 14 12.5" stroke-width="1.5" fill="none"/>`,
  airborne: `
    <line x1="2" y1="2" x2="18" y2="12" stroke-width="1.8"/>
    <line x1="18" y1="2" x2="2" y2="12" stroke-width="1.8"/>
    <path d="M4 1 Q10 -3 16 1" stroke-width="1.5" fill="none"/>`,
  rocket: `
    <circle cx="10" cy="7" r="3"/>
    <line x1="10" y1="4" x2="10" y2="-1" stroke-width="1.8"/>`,
  special: `
    <path d="M4 12 L10 2 L16 12" stroke-width="1.8" fill="none"/>`,
};

/* Unit types where the circle/dot is filled (not just stroked) */
const FILLED_TYPES = new Set(['artillery', 'rocket']);

/* Render scale — SVG is drawn at 3x logical size for crisp rasterization */
const RENDER_SCALE = 3;

/* Base dimensions (match CSS .conflict-nato-box) */
const BOX_W = 22;
const BOX_H = 15;
const PIPS_H = 10;
const PAD = 4;

/**
 * Build an SVG string for one NATO symbol variant.
 * Mirrors the structure and styling of the NatoSymbol React component.
 * Avoids SVG filters (feDropShadow etc.) for reliable SVG-as-image rendering.
 */
function buildSvg(side, unitType, unitSize) {
  const colors = SIDE_COLORS[side];
  const cfg = SIZE_CONFIGS[unitSize];
  const s = cfg.scale;

  const bw = BOX_W * s;
  const bh = BOX_H * s;
  const ph = PIPS_H * s;
  const totalW = bw + PAD * 2;
  const totalH = bh + ph + PAD * 2;
  const cx = totalW / 2;
  const bx = cx - bw / 2;
  const boxTop = ph + PAD;

  // Flag gradient stops (hard color transitions for national flag stripes)
  let gradStops = '';
  let offset = 0;
  for (const [color, frac] of colors.flagStops) {
    gradStops += `<stop offset="${(offset * 100).toFixed(1)}%" stop-color="${color}"/>`;
    offset += frac;
    gradStops += `<stop offset="${(offset * 100).toFixed(1)}%" stop-color="${color}"/>`;
  }

  // Pips font size — matches CSS (6px for battalion/regiment, 7px for brigade+)
  const pipsFontSize = (unitSize === 'battalion' || unitSize === 'regiment')
    ? (6 * s).toFixed(1)
    : (7 * s).toFixed(1);

  // Symbol fill: artillery and rocket circles are filled, rest are stroke-only
  const symbolFill = FILLED_TYPES.has(unitType) ? colors.border : 'none';

  const symbolContent = SYMBOL_SVG[unitType] || SYMBOL_SVG.infantry;

  // SVG pixel dimensions = logical size x render scale
  const svgW = Math.ceil(totalW * RENDER_SCALE);
  const svgH = Math.ceil(totalH * RENDER_SCALE);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${svgW}" height="${svgH}" viewBox="0 0 ${totalW.toFixed(2)} ${totalH.toFixed(2)}">
  <defs>
    <linearGradient id="f" x1="0" y1="0" x2="0" y2="1">${gradStops}</linearGradient>
  </defs>
  <g>
    <text x="${cx.toFixed(2)}" y="${(boxTop - 1.5).toFixed(2)}" text-anchor="middle" font-size="${pipsFontSize}" font-weight="800" font-family="Courier New, monospace" fill="${colors.border}" stroke="rgba(0,0,0,0.6)" stroke-width="0.3">${cfg.pips}</text>
    <rect x="${bx.toFixed(2)}" y="${boxTop.toFixed(2)}" width="${bw.toFixed(2)}" height="${bh.toFixed(2)}" fill="${colors.bg}" rx="1"/>
    <rect x="${bx.toFixed(2)}" y="${boxTop.toFixed(2)}" width="${bw.toFixed(2)}" height="${bh.toFixed(2)}" fill="url(#f)" opacity="0.45" rx="1"/>
    <svg x="${bx.toFixed(2)}" y="${boxTop.toFixed(2)}" width="${bw.toFixed(2)}" height="${bh.toFixed(2)}" viewBox="0 0 20 14" overflow="visible">
      <g stroke="${colors.border}" stroke-opacity="0.9" stroke-linecap="round" stroke-linejoin="round" fill="${symbolFill}">${symbolContent}
      </g>
    </svg>
    <rect x="${bx.toFixed(2)}" y="${boxTop.toFixed(2)}" width="${bw.toFixed(2)}" height="${bh.toFixed(2)}" fill="none" stroke="${colors.border}" stroke-width="1.5" rx="1"/>
  </g>
</svg>`;
}

/**
 * Rasterize an SVG string to ImageData via Image + Canvas.
 * Uses data URI (more reliable than Blob URL for SVG-as-image).
 */
function rasterizeSvg(svgString) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const dataUri = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgString);

    img.onload = () => {
      const w = img.naturalWidth || img.width;
      const h = img.naturalHeight || img.height;
      if (!w || !h) {
        reject(new Error('SVG image has zero dimensions'));
        return;
      }
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);

      const imageData = ctx.getImageData(0, 0, w, h);
      resolve({ data: imageData.data, width: w, height: h });
    };
    img.onerror = (e) => {
      console.error('[TroopIcons] Failed to rasterize SVG:', e);
      reject(new Error('Failed to rasterize SVG icon'));
    };
    img.src = dataUri;
  });
}

/**
 * Register all NATO icon variants with the MapLibre map instance.
 * Call once after the map has loaded.
 * Returns a Promise that resolves when all icons are registered.
 */
export async function generateTroopIcons(map) {
  if (!map) return 0;

  const entries = [];

  for (const side of SIDES) {
    for (const unitType of UNIT_TYPES) {
      for (const unitSize of UNIT_SIZES) {
        const key = `nato-${side}-${unitType}-${unitSize}`;
        if (map.hasImage(key)) continue;
        entries.push({ key, svgString: buildSvg(side, unitType, unitSize) });
      }
    }
  }

  const results = await Promise.allSettled(
    entries.map(({ key, svgString }) =>
      rasterizeSvg(svgString).then(icon => {
        map.addImage(key, icon, { pixelRatio: RENDER_SCALE });
        return key;
      })
    )
  );

  const succeeded = results.filter(r => r.status === 'fulfilled').length;
  const failed = results.filter(r => r.status === 'rejected');
  if (failed.length > 0) {
    console.warn(`[TroopIcons] ${failed.length} icons failed to render:`, failed[0].reason);
  }
  console.log(`[TroopIcons] Registered ${succeeded}/${entries.length} NATO symbol variants`);
  return succeeded;
}

/**
 * Resolve the unit type from a unit object.
 * Handles both static units (have unitType) and live DeepState units (infer from name).
 */
function resolveUnitType(unit) {
  if (unit.unitType) return unit.unitType;
  if (!unit.name) return 'infantry';
  const n = unit.name.toLowerCase();
  if (n.includes('tank') || n.includes('armor') || n.includes('танк')) return 'armor';
  if (n.includes('artiller') || n.includes('артил')) return 'artillery';
  if (n.includes('air') || n.includes('airborne') || n.includes('десант')) return 'airborne';
  if (n.includes('marine') || n.includes('naval') || n.includes('морськ')) return 'marines';
  if (n.includes('motor') || n.includes('mech') || n.includes('механіз')) return 'mechanized';
  if (n.includes('rocket') || n.includes('missile') || n.includes('ракет')) return 'rocket';
  if (n.includes('special') || n.includes('спец')) return 'special';
  return 'infantry';
}

/**
 * Get the icon key for a given unit object.
 * Returns the image ID registered with map.addImage().
 */
export function getTroopIconKey(unit) {
  let side;
  if (unit.side === 'ukraine') side = 'ukraine';
  else if (unit.isBelarus) side = 'belarus';
  else if (unit.isParamilitary) side = 'paramilitary';
  else side = 'russia';

  const unitType = resolveUnitType(unit);
  const unitSize = unit.unitSize || 'battalion';

  return `nato-${side}-${unitType}-${unitSize}`;
}
