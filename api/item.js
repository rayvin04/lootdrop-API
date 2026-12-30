// /api/item/random            one random item
// /api/item/random/{count}    1-50 random items
// /api/item/{type}/random     random item of one type (also accepts /{count})
// /api/item/seed/{seed}       the same item every time
// Optional: ?rarity=legendary on the random endpoints.
import { handle, sendJson, sendError, getBaseUrl, CACHE_FOREVER, NO_CACHE } from '../lib/http.js';
import { generateItem, findSeed } from '../lib/item.js';
import { isValidSeed } from '../lib/rng.js';
import { TYPE_NAMES, RARITY_NAMES } from '../lib/data/items.js';

const MAX_COUNT = 50;

export default handle((req, res, query) => {
  const base = getBaseUrl(req);
  const mode = query.mode ?? 'random';

  if (mode === 'seed') {
    const seed = query.seed;
    if (!isValidSeed(seed)) {
      return sendError(res, 400, 'Seeds can use letters, numbers, - and _ (1 to 64 characters).');
    }
    return sendJson(res, 200, { status: 'success', item: generateItem(seed, base) }, CACHE_FOREVER);
  }

  const type = query.type ? String(query.type).toLowerCase() : undefined;
  if (type && !TYPE_NAMES.includes(type)) {
    return sendError(res, 404, `Unknown item type '${type}'. See /api/types for the list.`);
  }

  const rarity = query.rarity ? String(query.rarity).toLowerCase() : undefined;
  if (rarity && !RARITY_NAMES.includes(rarity)) {
    return sendError(res, 400, `Unknown rarity '${rarity}'. Use one of: ${RARITY_NAMES.join(', ')}.`);
  }

  if (query.count !== undefined) {
    const count = Number(query.count);
    if (!Number.isInteger(count) || count < 1 || count > MAX_COUNT) {
      return sendError(res, 400, `Count must be a whole number from 1 to ${MAX_COUNT}.`);
    }
    const items = Array.from({ length: count }, () => generateItem(findSeed({ type, rarity }), base));
    return sendJson(res, 200, { status: 'success', items }, NO_CACHE);
  }

  const item = generateItem(findSeed({ type, rarity }), base);
  return sendJson(res, 200, { status: 'success', item }, NO_CACHE);
});
