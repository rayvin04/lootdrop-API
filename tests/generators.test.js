import test from 'node:test';
import assert from 'node:assert/strict';

import { createRng, isValidSeed, randomSeed } from '../lib/rng.js';
import { generateItem, rollBasics, findSeed } from '../lib/item.js';
import { drawIcon, toSvg, toPng, GRID } from '../lib/icon.js';
import { RARITIES, RARITY_NAMES, TYPE_NAMES } from '../lib/data/items.js';
import { TEMPLATES, ROLE_CHARS } from '../lib/data/templates.js';

test('seeded RNG is deterministic', () => {
  const a = createRng('lootdrop-test');
  const b = createRng('lootdrop-test');
  for (let i = 0; i < 20; i++) assert.equal(a.next(), b.next());
});

test('randomSeed produces valid seeds', () => {
  for (let i = 0; i < 50; i++) {
    const s = randomSeed();
    assert.equal(isValidSeed(s), true);
  }
  assert.equal(isValidSeed(''), false);
  assert.equal(isValidSeed('bad seed!'), false);
  assert.equal(isValidSeed('a'.repeat(65)), false);
});

test('every template is 16x16 with valid pixel role characters', () => {
  for (const type of TYPE_NAMES) {
    assert.ok(Array.isArray(TEMPLATES[type]) && TEMPLATES[type].length >= 1, `missing templates for ${type}`);
    for (const tpl of TEMPLATES[type]) {
      assert.equal(tpl.rows.length, GRID, `${type} template height !== ${GRID}`);
      for (const row of tpl.rows) {
        assert.equal(row.length, GRID, `${type} template row width !== ${GRID}`);
        for (const ch of row) {
          assert.ok(ROLE_CHARS.has(ch), `invalid role char '${ch}' in ${type}`);
        }
      }
    }
  }
});

test('generateItem is deterministic and returns valid fields', () => {
  const a = generateItem('dragon', 'https://example.com');
  const b = generateItem('dragon', 'https://example.com');
  assert.deepEqual(a, b);
  assert.equal(a.id, 'dragon');
  assert.ok(TYPE_NAMES.includes(a.type));
  assert.ok(RARITY_NAMES.includes(a.rarity));
  assert.equal(a.icon, 'https://example.com/api/icon/dragon');
  assert.ok(a.level >= 1 && a.level <= 60);
  assert.ok(a.value >= 1);
  assert.ok(Object.keys(a.stats).length >= 1);
});

test('findSeed honors type and rarity filters', () => {
  for (const type of ['sword', 'potion', 'ring', 'scroll']) {
    const seed = findSeed({ type, rarity: 'legendary' });
    const item = generateItem(seed);
    assert.equal(item.type, type);
    assert.equal(item.rarity, 'legendary');
  }
});

test('rarity distribution roughly matches configured weights over 10,000 rolls', () => {
  const counts = Object.fromEntries(RARITY_NAMES.map((r) => [r, 0]));
  const N = 10000;
  for (let i = 0; i < N; i++) {
    const { rarity } = rollBasics(`dist-${i}`);
    counts[rarity]++;
  }
  for (const { name, chance } of RARITIES) {
    const pct = (counts[name] / N) * 100;
    assert.ok(Math.abs(pct - chance) < 2.0, `${name}: expected ~${chance}%, got ${pct.toFixed(2)}%`);
  }
});

test('drawIcon renders deterministic SVG and valid PNG', () => {
  const { pixels } = drawIcon('dragon');
  const svg1 = toSvg(pixels, 256);
  const svg2 = toSvg(drawIcon('dragon').pixels, 256);
  assert.equal(svg1, svg2);
  assert.ok(svg1.startsWith('<svg '));
  assert.ok(svg1.includes('width="256"'));
  assert.ok(svg1.includes('shape-rendering="crispEdges"'));

  const png = toPng(pixels, 128);
  assert.deepEqual([...png.subarray(0, 8)], [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  assert.equal(png.readUInt32BE(16), 128);
  assert.equal(png.readUInt32BE(20), 128);
});
