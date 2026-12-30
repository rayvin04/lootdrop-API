// /api/types   list of item types
import { handle, sendJson, CACHE_DAY } from '../lib/http.js';
import { TYPE_NAMES } from '../lib/data/items.js';

export default handle((req, res) => {
  sendJson(res, 200, { status: 'success', types: TYPE_NAMES }, CACHE_DAY);
});
