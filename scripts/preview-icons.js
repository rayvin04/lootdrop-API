// Renders a contact sheet of icons: one row per type, one column per rarity.
// Usage: node scripts/preview-icons.js [output.png] [variantsPerRarity]
import { writeFileSync } from 'node:fs';
import { drawIcon, GRID } from '../lib/icon.js';
import { rollBasics } from '../lib/item.js';
import { TYPE_NAMES, RARITY_NAMES } from '../lib/data/items.js';
import { encodePng } from '../lib/png.js';

const out = process.argv[2] ?? 'icon-preview.png';
const perRarity = Number(process.argv[3] ?? 2);
const SCALE = 5;
const PAD = 4;
const CELL = GRID * SCALE + PAD * 2;
const cols = RARITY_NAMES.length * perRarity;
const rows = TYPE_NAMES.length;
const W = cols * CELL;
const H = rows * CELL;
const img = new Uint8Array(W * H * 4);

// background
for (let i = 0; i < W * H; i++) img.set([0x2a, 0x24, 0x36, 255], i * 4);

// find seeds deterministically
function seedFor(type, rarity, n) {
  let found = 0;
  for (let i = 0; ; i++) {
    const s = `preview${i}`;
    const b = rollBasics(s);
    if (b.type === type && b.rarity === rarity && found++ === n) return s;
  }
}

TYPE_NAMES.forEach((type, row) => {
  RARITY_NAMES.forEach((rarity, ri) => {
    for (let v = 0; v < perRarity; v++) {
      const { pixels } = drawIcon(seedFor(type, rarity, v));
      const col = ri * perRarity + v;
      for (let y = 0; y < GRID; y++) {
        for (let x = 0; x < GRID; x++) {
          const p = pixels[y][x];
          if (!p) continue;
          const c = [1, 3, 5].map((k) => parseInt(p.color.slice(k, k + 2), 16));
          for (let sy = 0; sy < SCALE; sy++) {
            for (let sx = 0; sx < SCALE; sx++) {
              const px = col * CELL + PAD + x * SCALE + sx;
              const py = row * CELL + PAD + y * SCALE + sy;
              const i = (py * W + px) * 4;
              for (let k = 0; k < 3; k++) img[i + k] = Math.round(img[i + k] * (1 - p.opacity) + c[k] * p.opacity);
            }
          }
        }
      }
    }
  });
});

writeFileSync(out, encodePng(W, H, img));
console.log(`Wrote ${out} (${W}x${H}). Rows: ${TYPE_NAMES.join(', ')}`);
