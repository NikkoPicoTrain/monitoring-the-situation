/**
 * NATO Symbol Icon Atlas for MapLibre Symbol Layers
 *
 * Pre-renders all NATO APP-6 symbol variants as high-resolution canvas bitmaps
 * and registers them with the MapLibre map instance via map.addImage().
 *
 * Uses 4x render scale for crisp output, with SVG-accurate coordinate mapping
 * from the original NATO_SVG paths in ConflictOverlay.jsx.
 *
 * Also installs a 'styleimagemissing' handler so icons are re-generated
 * if MapLibre clears images (e.g. after HMR style rebuilds).
 */

import { UA_BLUE, UA_YELLOW, RU_RED } from './conflictData';

const UNIT_TYPES = ['infantry', 'mechanized', 'armor', 'artillery', 'marines', 'airborne', 'rocket', 'special'];
const UNIT_SIZES = ['battalion', 'regiment', 'brigade', 'division', 'corps', 'army'];
const VALID_SIZES = new Set(UNIT_SIZES);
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

/* Render scale — canvas draws at 4x logical size for crisp output */
const RENDER_SCALE = 4;

/* Base dimensions (match CSS .conflict-nato-box) */
const BOX_W = 22;
const BOX_H = 15;
const PIPS_H = 10;
const PAD = 4;

/**
 * Draw the unit type symbol inside the NATO box.
 * Maps SVG viewBox (0 0 20 14) coordinates to canvas pixel coordinates.
 * Paths are identical to NATO_SVG in ConflictOverlay.jsx.
 */
function drawUnitSymbol(ctx, type, color, bx, by, bw, bh) {
  // Coordinate mappers: SVG viewBox (0,0)-(20,14) → canvas (bx,by)-(bx+bw,by+bh)
  const sx = (x) => bx + (x / 20) * bw;
  const sy = (y) => by + (y / 14) * bh;
  const sw = bw / 20; // scale factor for stroke widths

  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.globalAlpha = 0.9;

  switch (type) {
    case 'infantry':
      ctx.lineWidth = 2 * sw;
      ctx.beginPath();
      ctx.moveTo(sx(2), sy(2)); ctx.lineTo(sx(18), sy(12));
      ctx.moveTo(sx(18), sy(2)); ctx.lineTo(sx(2), sy(12));
      ctx.stroke();
      break;

    case 'mechanized':
      ctx.lineWidth = 1.8 * sw;
      ctx.beginPath();
      ctx.moveTo(sx(2), sy(2)); ctx.lineTo(sx(14), sy(12));
      ctx.moveTo(sx(14), sy(2)); ctx.lineTo(sx(2), sy(12));
      ctx.stroke();
      ctx.lineWidth = 1.5 * sw;
      ctx.beginPath();
      ctx.arc(sx(16), sy(10), 3 * sw, 0, Math.PI * 2);
      ctx.stroke();
      break;

    case 'armor':
      ctx.lineWidth = 1.8 * sw;
      ctx.beginPath();
      ctx.ellipse(sx(10), sy(7), 6 * sw, 5 * (bh / 14), 0, 0, Math.PI * 2);
      ctx.stroke();
      break;

    case 'artillery':
      ctx.beginPath();
      ctx.arc(sx(10), sy(7), 3.5 * sw, 0, Math.PI * 2);
      ctx.fill();
      break;

    case 'marines':
      ctx.lineWidth = 1.8 * sw;
      ctx.beginPath();
      ctx.moveTo(sx(2), sy(2)); ctx.lineTo(sx(18), sy(12));
      ctx.moveTo(sx(18), sy(2)); ctx.lineTo(sx(2), sy(12));
      ctx.stroke();
      ctx.lineWidth = 1.5 * sw;
      ctx.beginPath();
      ctx.moveTo(sx(6), sy(12.5));
      ctx.quadraticCurveTo(sx(10), sy(8.5), sx(14), sy(12.5));
      ctx.stroke();
      break;

    case 'airborne':
      ctx.lineWidth = 1.8 * sw;
      ctx.beginPath();
      ctx.moveTo(sx(2), sy(2)); ctx.lineTo(sx(18), sy(12));
      ctx.moveTo(sx(18), sy(2)); ctx.lineTo(sx(2), sy(12));
      ctx.stroke();
      ctx.lineWidth = 1.5 * sw;
      ctx.beginPath();
      ctx.moveTo(sx(4), sy(1));
      ctx.quadraticCurveTo(sx(10), sy(-3), sx(16), sy(1));
      ctx.stroke();
      break;

    case 'rocket':
      ctx.beginPath();
      ctx.arc(sx(10), sy(7), 3 * sw, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 1.8 * sw;
      ctx.beginPath();
      ctx.moveTo(sx(10), sy(4)); ctx.lineTo(sx(10), sy(-1));
      ctx.stroke();
      break;

    case 'special':
      ctx.lineWidth = 1.8 * sw;
      ctx.beginPath();
      ctx.moveTo(sx(4), sy(12));
      ctx.lineTo(sx(10), sy(2));
      ctx.lineTo(sx(16), sy(12));
      ctx.stroke();
      break;
  }

  ctx.globalAlpha = 1;
}

/**
 * Render one NATO symbol icon as a high-resolution canvas bitmap.
 * Returns { data, width, height } suitable for map.addImage().
 */
function renderIcon(side, unitType, unitSize) {
  const colors = SIDE_COLORS[side];
  const cfg = SIZE_CONFIGS[unitSize];
  if (!colors || !cfg) return null;

  const s = cfg.scale;
  const bw = BOX_W * s;
  const bh = BOX_H * s;
  const ph = PIPS_H * s;
  const totalW = bw + PAD * 2;
  const totalH = bh + ph + PAD * 2;

  const R = RENDER_SCALE;
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(totalW * R);
  canvas.height = Math.ceil(totalH * R);
  const ctx = canvas.getContext('2d');
  ctx.scale(R, R);

  const cx = totalW / 2;
  const bx = cx - bw / 2;
  const boxTop = ph + PAD;

  // Pips text (unit size designation: II, III, X, XX, XXX, XXXX)
  const pipsSize = (unitSize === 'battalion' || unitSize === 'regiment') ? 6 * s : 7 * s;
  ctx.font = `800 ${pipsSize}px "Courier New", monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  // Dark shadow behind pips for readability
  ctx.fillStyle = 'rgba(0,0,0,0.7)';
  ctx.fillText(cfg.pips, cx + 0.3, boxTop - 1.2 + 0.3);
  ctx.fillStyle = colors.border;
  ctx.fillText(cfg.pips, cx, boxTop - 1.2);

  // Box background
  ctx.fillStyle = colors.bg;
  ctx.fillRect(bx, boxTop, bw, bh);

  // Flag stripes (semi-transparent overlay)
  ctx.globalAlpha = 0.45;
  let flagY = boxTop;
  for (const [color, frac] of colors.flagStops) {
    const h = bh * frac;
    ctx.fillStyle = color;
    ctx.fillRect(bx, flagY, bw, h);
    flagY += h;
  }
  ctx.globalAlpha = 1;

  // Unit type symbol
  drawUnitSymbol(ctx, unitType, colors.border, bx, boxTop, bw, bh);

  // Box border
  ctx.strokeStyle = colors.border;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(bx, boxTop, bw, bh);

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  return { data: imageData.data, width: canvas.width, height: canvas.height };
}

/**
 * Try to generate and register a single icon by its key.
 * Used by the styleimagemissing handler for on-demand generation.
 */
function tryRegisterIcon(map, key) {
  const match = key.match(/^nato-(\w+)-(\w+)-(\w+)$/);
  if (!match) return false;

  const [, side, unitType, unitSize] = match;
  if (!SIDE_COLORS[side] || !SIZE_CONFIGS[unitSize]) return false;

  const icon = renderIcon(side, unitType, unitSize);
  if (!icon) return false;

  map.addImage(key, icon, { pixelRatio: RENDER_SCALE });
  return true;
}

/**
 * Register all NATO icon variants with the MapLibre map instance.
 * Also installs a 'styleimagemissing' handler so icons survive HMR/style rebuilds.
 * Call once after the map has loaded.
 */
export function generateTroopIcons(map) {
  if (!map) return 0;

  let count = 0;

  for (const side of SIDES) {
    for (const unitType of UNIT_TYPES) {
      for (const unitSize of UNIT_SIZES) {
        const key = `nato-${side}-${unitType}-${unitSize}`;
        if (map.hasImage(key)) continue;

        const icon = renderIcon(side, unitType, unitSize);
        if (icon) {
          map.addImage(key, icon, { pixelRatio: RENDER_SCALE });
          count++;
        }
      }
    }
  }

  // Handle missing images (e.g. after HMR style rebuild clears registered images)
  map.on('styleimagemissing', (e) => {
    if (e.id && e.id.startsWith('nato-')) {
      tryRegisterIcon(map, e.id);
    }
  });

  console.log(`[TroopIcons] Registered ${count} NATO symbol variants`);
  return count;
}

/**
 * Resolve the unit type from a unit object.
 * Handles both static units (have unitType) and live DeepState units (infer from name).
 */
function resolveUnitType(unit) {
  if (unit.unitType && UNIT_TYPES.includes(unit.unitType)) return unit.unitType;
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
 * Normalizes unknown unitSize values to 'battalion'.
 */
export function getTroopIconKey(unit) {
  let side;
  if (unit.side === 'ukraine') side = 'ukraine';
  else if (unit.isBelarus) side = 'belarus';
  else if (unit.isParamilitary) side = 'paramilitary';
  else side = 'russia';

  const unitType = resolveUnitType(unit);
  const unitSize = VALID_SIZES.has(unit.unitSize) ? unit.unitSize : 'battalion';

  return `nato-${side}-${unitType}-${unitSize}`;
}
