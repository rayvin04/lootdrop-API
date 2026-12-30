// /api/icon/{seed}   pixel-art icon for the item with that seed
// Optional: ?size=256 (16-1024 px), ?format=png (default svg)
import { handle, sendBody, sendError, CACHE_FOREVER } from '../lib/http.js';
import { drawIcon, toSvg, toPng } from '../lib/icon.js';
import { isValidSeed } from '../lib/rng.js';

export default handle((req, res, query) => {
  const seed = query.seed;
  if (!isValidSeed(seed)) {
    return sendError(res, 400, 'Seeds can use letters, numbers, - and _ (1 to 64 characters).');
  }

  const size = query.size === undefined ? 256 : Number(query.size);
  if (!Number.isInteger(size) || size < 16 || size > 1024) {
    return sendError(res, 400, 'Size must be a whole number from 16 to 1024.');
  }

  const format = String(query.format ?? 'svg').toLowerCase();
  if (format !== 'svg' && format !== 'png') {
    return sendError(res, 400, "Format must be 'svg' or 'png'.");
  }

  const { pixels } = drawIcon(seed);
  if (format === 'png') return sendBody(res, 'image/png', toPng(pixels, size), CACHE_FOREVER);
  return sendBody(res, 'image/svg+xml; charset=utf-8', toSvg(pixels, size), CACHE_FOREVER);
});
