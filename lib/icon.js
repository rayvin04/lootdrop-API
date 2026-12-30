// Draws an item's pixel-art icon from its seed. No AI, just templates + colors.
import { createRng } from './rng.js';
import { rollItem } from './item.js';
import { TEMPLATES } from './data/templates.js';
import { FIXED, MATERIALS, LIQUIDS, SECONDARY, GEMS, AURA } from './data/palettes.js';
import { RARITY_NAMES } from './data/items.js';
import { encodePng } from './png.js';

export const GRID = 16;

/**
 * Returns a 16x16 array of pixels: null (empty) or { color, opacity }.
 */
export function drawIcon(seed) {
  const { item, look } = rollItem(seed);
  const rng = createRng(`icon:${seed}`);
  const template = rng.pick(TEMPLATES[item.type]);
  const rarityIndex = RARITY_NAMES.indexOf(item.rarity);

  const ramp = item.type === 'potion' ? LIQUIDS[look.material] : MATERIALS[look.material];
  const [secGroup, secKey] = look.secondary;
  const secondary = SECONDARY[secGroup][secKey];
  const gem = GEMS[look.gem];

  const colors = {
    O: FIXED.outline,
    S: ramp[0], M: ramp[1], H: ramp[2],
    a: secondary[0], A: secondary[1],
    g: gem[0], G: gem[1],
    W: FIXED.white, X: FIXED.glass, T: FIXED.string,
  };

  const showGem = rarityIndex >= template.gemMin;
  const pixels = template.rows.map((row) =>
    [...row].map((ch) => {
      if (ch === '.') return null;
      let role = ch;
      if (!showGem && (ch === 'G' || ch === 'g')) role = template.gemFallback[ch] ?? ch;
      return { color: colors[role], opacity: 1 };
    }),
  );

  if (item.rarity === 'epic' || item.rarity === 'legendary') {
    addAura(pixels, AURA[item.rarity]);
    addSparkles(pixels, rng, item.rarity === 'legendary' ? 3 : 1);
  }

  return { pixels, item };
}

const inside = (x, y) => x >= 0 && y >= 0 && x < GRID && y < GRID;
const NEIGHBORS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

/** Soft glow: empty pixels touching the item get a see-through rarity color. */
function addAura(pixels, { color, opacity }) {
  const solid = pixels.map((row) => row.map((p) => p !== null));
  for (let y = 0; y < GRID; y++) {
    for (let x = 0; x < GRID; x++) {
      if (solid[y][x]) continue;
      const touches = NEIGHBORS.some(([dx, dy]) => inside(x + dx, y + dy) && solid[y + dy][x + dx]);
      if (touches) pixels[y][x] = { color, opacity };
    }
  }
}

/** Little "+" shaped sparkles placed in empty space. */
function addSparkles(pixels, rng, count) {
  const fits = (x, y) =>
    inside(x - 1, y - 1) && inside(x + 1, y + 1) &&
    [[0, 0], ...NEIGHBORS].every(([dx, dy]) => pixels[y + dy][x + dx] === null);

  const spots = [];
  for (let y = 1; y < GRID - 1; y++) for (let x = 1; x < GRID - 1; x++) if (fits(x, y)) spots.push([x, y]);

  for (let i = 0; i < count && spots.length; i++) {
    const [x, y] = spots.splice(Math.floor(rng.next() * spots.length), 1)[0];
    if (!fits(x, y)) continue; // an earlier sparkle took this space
    pixels[y][x] = { color: FIXED.white, opacity: 1 };
    for (const [dx, dy] of NEIGHBORS) pixels[y + dy][x + dx] = { color: FIXED.white, opacity: 0.55 };
  }
}

export function toSvg(pixels, size = 256) {
  const rects = [];
  pixels.forEach((row, y) =>
    row.forEach((p, x) => {
      if (!p) return;
      const op = p.opacity < 1 ? ` fill-opacity="${p.opacity}"` : '';
      rects.push(`<rect x="${x}" y="${y}" width="1" height="1" fill="${p.color}"${op}/>`);
    }),
  );
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${GRID} ${GRID}" shape-rendering="crispEdges">` +
    rects.join('') +
    '</svg>'
  );
}

export function toPng(pixels, size = 256) {
  const scale = Math.max(1, Math.round(size / GRID));
  const width = GRID * scale;
  const rgba = new Uint8Array(width * width * 4);
  for (let y = 0; y < GRID; y++) {
    for (let x = 0; x < GRID; x++) {
      const p = pixels[y][x];
      if (!p) continue;
      const r = parseInt(p.color.slice(1, 3), 16);
      const g = parseInt(p.color.slice(3, 5), 16);
      const b = parseInt(p.color.slice(5, 7), 16);
      const a = Math.round(p.opacity * 255);
      for (let sy = 0; sy < scale; sy++) {
        for (let sx = 0; sx < scale; sx++) {
          const i = ((y * scale + sy) * width + (x * scale + sx)) * 4;
          rgba[i] = r; rgba[i + 1] = g; rgba[i + 2] = b; rgba[i + 3] = a;
        }
      }
    }
  }
  return encodePng(width, width, rgba);
}
