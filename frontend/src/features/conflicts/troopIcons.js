/**
 * NATO Symbol Icon Atlas for MapLibre Symbol Layers
 *
 * Pre-renders all NATO APP-6 symbol variants as canvas bitmaps and registers
 * them with the MapLibre map instance via map.addImage().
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

// Base box dimensions (before scaling)
const BOX_W = 22;
const BOX_H = 14;
const PIPS_H = 10;
const PADDING = 3;

function drawUnitSymbol(ctx, type, borderColor, cx, cy, bw, bh) {
  ctx.strokeStyle = borderColor;
  ctx.fillStyle = borderColor;
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const hw = bw / 2 - 2;
  const hh = bh / 2 - 1;

  switch (type) {
    case 'infantry':
      ctx.beginPath();
      ctx.moveTo(cx - hw, cy - hh);
      ctx.lineTo(cx + hw, cy + hh);
      ctx.moveTo(cx + hw, cy - hh);
      ctx.lineTo(cx - hw, cy + hh);
      ctx.stroke();
      break;
    case 'mechanized':
      ctx.beginPath();
      ctx.moveTo(cx - hw, cy - hh);
      ctx.lineTo(cx + hw * 0.5, cy + hh);
      ctx.moveTo(cx + hw * 0.5, cy - hh);
      ctx.lineTo(cx - hw, cy + hh);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + hw * 0.7, cy + hh * 0.5, 2.5, 0, Math.PI * 2);
      ctx.stroke();
      break;
    case 'armor':
      ctx.beginPath();
      ctx.ellipse(cx, cy, hw * 0.7, hh * 0.8, 0, 0, Math.PI * 2);
      ctx.stroke();
      break;
    case 'artillery':
      ctx.beginPath();
      ctx.arc(cx, cy, 3, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'marines':
      ctx.beginPath();
      ctx.moveTo(cx - hw, cy - hh);
      ctx.lineTo(cx + hw, cy + hh);
      ctx.moveTo(cx + hw, cy - hh);
      ctx.lineTo(cx - hw, cy + hh);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - hw * 0.5, cy + hh);
      ctx.quadraticCurveTo(cx, cy - hh * 0.3, cx + hw * 0.5, cy + hh);
      ctx.stroke();
      break;
    case 'airborne':
      ctx.beginPath();
      ctx.moveTo(cx - hw, cy - hh + 1);
      ctx.lineTo(cx + hw, cy + hh);
      ctx.moveTo(cx + hw, cy - hh + 1);
      ctx.lineTo(cx - hw, cy + hh);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - hw * 0.6, cy - hh);
      ctx.quadraticCurveTo(cx, cy - hh - 3.5, cx + hw * 0.6, cy - hh);
      ctx.stroke();
      break;
    case 'rocket':
      ctx.beginPath();
      ctx.arc(cx, cy + 1, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx, cy - 1.5);
      ctx.lineTo(cx, cy - hh);
      ctx.stroke();
      break;
    case 'special':
      ctx.beginPath();
      ctx.moveTo(cx - hw * 0.6, cy + hh * 0.5);
      ctx.lineTo(cx, cy - hh * 0.5);
      ctx.lineTo(cx + hw * 0.6, cy + hh * 0.5);
      ctx.stroke();
      break;
  }
}

function renderIcon(side, unitType, unitSize, pixelRatio) {
  const colors = SIDE_COLORS[side];
  const cfg = SIZE_CONFIGS[unitSize];
  const scale = cfg.scale;

  const bw = Math.round(BOX_W * scale);
  const bh = Math.round(BOX_H * scale);
  const ph = Math.round(PIPS_H * scale);
  const totalW = bw + PADDING * 2;
  const totalH = bh + ph + PADDING * 2;

  const canvas = document.createElement('canvas');
  canvas.width = totalW * pixelRatio;
  canvas.height = totalH * pixelRatio;
  const ctx = canvas.getContext('2d');
  ctx.scale(pixelRatio, pixelRatio);

  const cx = totalW / 2;
  const boxTop = ph + PADDING;

  // Pips text
  ctx.font = `800 ${Math.round(7 * scale)}px "Arial Narrow", Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.fillStyle = colors.border;
  ctx.fillText(cfg.pips, cx, boxTop - 1);

  // Box background
  const bx = cx - bw / 2;
  ctx.fillStyle = colors.bg;
  ctx.fillRect(bx, boxTop, bw, bh);

  // Flag stripes (semi-transparent overlay)
  ctx.globalAlpha = 0.4;
  let flagY = boxTop;
  for (const [color, frac] of colors.flagStops) {
    const h = bh * frac;
    ctx.fillStyle = color;
    ctx.fillRect(bx, flagY, bw, h);
    flagY += h;
  }
  ctx.globalAlpha = 1;

  // Unit type symbol
  drawUnitSymbol(ctx, unitType, colors.border, cx, boxTop + bh / 2, bw, bh);

  // Box border
  ctx.strokeStyle = colors.border;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(bx, boxTop, bw, bh);

  // Extract pixel data for map.addImage() (it doesn't accept raw canvas elements)
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

  return { data: imageData.data, width: canvas.width, height: canvas.height };
}

/**
 * Register all NATO icon variants with the MapLibre map instance.
 * Call once after the map has loaded.
 */
export function generateTroopIcons(map) {
  if (!map) return;

  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  let count = 0;

  for (const side of SIDES) {
    for (const unitType of UNIT_TYPES) {
      for (const unitSize of UNIT_SIZES) {
        const key = `nato-${side}-${unitType}-${unitSize}`;
        if (map.hasImage(key)) continue;

        const icon = renderIcon(side, unitType, unitSize, pixelRatio);

        map.addImage(key, icon, { pixelRatio });
        count++;
      }
    }
  }

  console.log(`[TroopIcons] Registered ${count} NATO symbol variants`);
  return count;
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
