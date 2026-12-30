// /api/rarities   rarities with drop chances (%) and colors
import { handle, sendJson, CACHE_DAY } from '../lib/http.js';
import { RARITIES } from '../lib/data/items.js';

export default handle((req, res) => {
  const rarities = RARITIES.map(({ name, chance, color }) => ({ name, chance, color }));
  sendJson(res, 200, { status: 'success', rarities }, CACHE_DAY);
});
