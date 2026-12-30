import test from 'node:test';
import assert from 'node:assert/strict';

import itemHandler from '../api/item.js';
import iconHandler from '../api/icon.js';
import typesHandler from '../api/types.js';
import raritiesHandler from '../api/rarities.js';
import { TYPE_NAMES, RARITY_NAMES } from '../lib/data/items.js';

function invoke(handler, { method = 'GET', url = '/', query = {} } = {}) {
  return new Promise((resolve) => {
    const headers = {};
    const req = {
      method,
      url,
      query,
      headers: { host: 'lootdrop.test', 'x-forwarded-proto': 'https' },
    };
    const res = {
      statusCode: 200,
      setHeader: (k, v) => { headers[k.toLowerCase()] = v; },
      end: (body = '') => resolve({ status: res.statusCode, headers, body }),
    };
    handler(req, res);
  });
}

test('GET /api/item/random returns an item with CORS and no-store', async () => {
  const res = await invoke(itemHandler, { url: '/api/item?mode=random', query: { mode: 'random' } });
  assert.equal(res.status, 200);
  assert.equal(res.headers['access-control-allow-origin'], '*');
  assert.equal(res.headers['cache-control'], 'no-store');
  const json = JSON.parse(res.body);
  assert.equal(json.status, 'success');
  assert.ok(json.item.icon.startsWith('https://lootdrop.test/api/icon/'));
});

test('GET /api/item/random/{count} respects count and rejects invalid counts', async () => {
  const ok = await invoke(itemHandler, { query: { mode: 'random', count: '5', type: 'sword', rarity: 'rare' } });
  assert.equal(ok.status, 200);
  const { items } = JSON.parse(ok.body);
  assert.equal(items.length, 5);
  for (const it of items) {
    assert.equal(it.type, 'sword');
    assert.equal(it.rarity, 'rare');
  }

  const tooMany = await invoke(itemHandler, { query: { mode: 'random', count: '999' } });
  assert.equal(tooMany.status, 400);
  assert.equal(JSON.parse(tooMany.body).status, 'error');
});

test('GET /api/item/{type}/random returns 404 on unknown type', async () => {
  const res = await invoke(itemHandler, { query: { mode: 'random', type: 'spoon' } });
  assert.equal(res.status, 404);
  const json = JSON.parse(res.body);
  assert.equal(json.status, 'error');
  assert.equal(json.code, 404);
});

test('GET /api/item/seed/{seed} is deterministic and immutable-cached', async () => {
  const a = await invoke(itemHandler, { query: { mode: 'seed', seed: 'k3x9q2' } });
  const b = await invoke(itemHandler, { query: { mode: 'seed', seed: 'k3x9q2' } });
  assert.equal(a.status, 200);
  assert.equal(a.body, b.body);
  assert.ok(a.headers['cache-control'].includes('immutable'));

  const bad = await invoke(itemHandler, { query: { mode: 'seed', seed: 'bad seed!' } });
  assert.equal(bad.status, 400);
});

test('GET /api/icon/{seed} serves SVG and PNG with immutable caching', async () => {
  const svg = await invoke(iconHandler, { query: { seed: 'dragon' } });
  assert.equal(svg.status, 200);
  assert.ok(svg.headers['content-type'].includes('image/svg+xml'));
  assert.ok(svg.headers['cache-control'].includes('immutable'));

  const png = await invoke(iconHandler, { query: { seed: 'dragon', format: 'png', size: '64' } });
  assert.equal(png.status, 200);
  assert.equal(png.headers['content-type'], 'image/png');
  assert.equal(Buffer.isBuffer(png.body), true);

  const badSize = await invoke(iconHandler, { query: { seed: 'dragon', size: '9999' } });
  assert.equal(badSize.status, 400);
});

test('GET /api/types and /api/rarities return metadata', async () => {
  const typesRes = await invoke(typesHandler);
  assert.equal(typesRes.status, 200);
  assert.deepEqual(JSON.parse(typesRes.body).types, TYPE_NAMES);

  const rarRes = await invoke(raritiesHandler);
  assert.equal(rarRes.status, 200);
  assert.deepEqual(JSON.parse(rarRes.body).rarities.map((r) => r.name), RARITY_NAMES);
});

test('OPTIONS returns 204 and POST returns 405', async () => {
  const opt = await invoke(typesHandler, { method: 'OPTIONS' });
  assert.equal(opt.status, 204);
  assert.equal(opt.headers['access-control-allow-origin'], '*');

  const post = await invoke(typesHandler, { method: 'POST' });
  assert.equal(post.status, 405);
});
