// Builds an item from a seed. Same seed = same item, always.
import { createRng, randomSeed } from './rng.js';
import {
  RARITIES, ELEMENTS, TYPES, TYPE_NAMES, MATERIAL_TIERS, MATERIAL_LABELS, QUALITY_WORDS,
  PREFIXES, SUFFIXES, UNIQUE_FIRST, UNIQUE_SECOND, SPELLS, SCROLL_WORDS, POTION_SIZES,
  ELIXIR_NOUNS, RING_ATTRIBUTES, EFFECTS, FLAVOR,
} from './data/items.js';
import { SECONDARY, PLAIN_GEMS } from './data/palettes.js';

const RARITY_BY_NAME = Object.fromEntries(RARITIES.map((r) => [r.name, r]));
const RARITY_WEIGHTS = RARITIES.map((r) => [r.name, r.chance]);

/**
 * Type and rarity come from their own random stream, so we can check them
 * cheaply when searching for a seed that matches a filter.
 */
export function rollBasics(seed) {
  const rng = createRng(`basics:${seed}`);
  const type = rng.pick(TYPE_NAMES);
  const rarity = rng.weighted(RARITY_WEIGHTS);
  return { type, rarity };
}

/** Find a fresh random seed whose item matches the filters (type and/or rarity). */
export function findSeed({ type, rarity } = {}, maxTries = 100000) {
  for (let i = 0; i < maxTries; i++) {
    const seed = randomSeed();
    if (!type && !rarity) return seed;
    const basics = rollBasics(seed);
    if ((!type || basics.type === type) && (!rarity || basics.rarity === rarity)) return seed;
  }
  throw new Error('Could not find a matching seed');
}

const scale = (min, max, mult, rng) => Math.round(rng.int(min, max) * mult);

function fillEffect([text, min, max], mult, rng) {
  if (!text.includes('{n}')) return text;
  return text.replace('{n}', String(Math.max(1, scale(min, max, mult, rng))));
}

/**
 * Roll the full item. Returns the public item fields plus `look`, which
 * the icon generator uses to pick colors.
 */
export function rollItem(seed) {
  const { type, rarity } = rollBasics(seed);
  const spec = TYPES[type];
  const r = RARITY_BY_NAME[rarity];
  const rng = createRng(seed);

  // Element
  const element = rng.chance(r.elementChance) ? rng.pick(ELEMENTS) : null;
  const el = element ?? 'none';

  // Material
  let material;
  let potionKind = null;
  if (spec.material === 'liquid') {
    potionKind = element ?? (rng.chance(0.6) ? 'healing' : 'mana');
    material = 'glass';
  } else if (spec.material === 'paper') {
    material = 'parchment';
  } else {
    material = rng.weighted(MATERIAL_TIERS[spec.material][rarity]);
  }

  // Level
  const level = rng.int(r.level[0], r.level[1]);
  const levelMult = 1 + level / 20;

  // Stats
  const stats = {};
  for (const [name, [min, max, mode]] of Object.entries(spec.stats)) {
    const mult = mode === 'level' ? r.mult * levelMult : r.mult;
    stats[name] = scale(min, max, mult, rng);
  }
  if (type === 'potion') {
    if (potionKind === 'healing') stats.heal = scale(20, 35, r.mult * levelMult, rng);
    else if (potionKind === 'mana') stats.mana = scale(20, 35, r.mult * levelMult, rng);
    else stats.potency = scale(10, 20, r.mult, rng);
  }
  if (type === 'ring') {
    const first = rng.pick(RING_ATTRIBUTES);
    let second = rng.pick(RING_ATTRIBUTES);
    while (second === first) second = rng.pick(RING_ATTRIBUTES);
    stats[first] = scale(2, 5, r.mult * levelMult, rng);
    stats[second] = scale(1, 4, r.mult * levelMult, rng);
  }

  // Effect
  const effectPool = EFFECTS[spec.category][el];
  let effect = null;
  const effectChance = type === 'potion' && element ? 1 : r.effectChance;
  if (effectPool.length && rng.chance(effectChance)) {
    effect = fillEffect(rng.pick(effectPool), r.mult, rng);
  }

  // Name
  const name = buildName({ type, spec, rarity, el, material, potionKind, rng });

  // Flavor text: element lines are more likely for elemental items
  const flavorPool = element && rng.chance(0.7) ? FLAVOR[element] : FLAVOR.none;
  const flavorText = rng.pick(flavorPool);

  // Value in gold
  const value = Math.max(1, Math.round(spec.baseValue * r.mult * r.mult * levelMult * (0.8 + rng.next() * 0.4)));

  // Look (colors for the icon)
  const secondaryOptions = Object.keys(SECONDARY[spec.secondary]);
  const look = {
    material: type === 'potion' ? potionKind : material,
    secondary: [spec.secondary, rng.pick(secondaryOptions)],
    gem: element ?? rng.pick(PLAIN_GEMS),
  };

  const item = {
    id: seed,
    name,
    type,
    rarity,
    element,
    material,
    level,
    stats,
    effect,
    flavorText,
    value,
  };

  return { item, look };
}

function buildName({ type, spec, rarity, el, material, potionKind, rng }) {
  const base = rng.pick(spec.bases);
  const prefix = rng.pick(PREFIXES[el]);
  const suffix = rng.pick(SUFFIXES[el]);
  const label = MATERIAL_LABELS[material];

  if (type === 'potion') {
    const size = POTION_SIZES[rarity];
    if (potionKind === 'healing') return `${size} Healing Potion`;
    if (potionKind === 'mana') return `${size} Mana Potion`;
    return `${size} Elixir of ${ELIXIR_NOUNS[potionKind]}`;
  }

  if (type === 'scroll') {
    const spell = rng.pick(SPELLS[el]);
    if (rarity === 'legendary') return `${uniqueName(el, spec, rng)}, Scroll of ${spell}`;
    if (rarity === 'epic') return `${prefix} Scroll of ${spell}`;
    const word = SCROLL_WORDS[rarity];
    return `${word ? `${word} ` : ''}Scroll of ${spell}`;
  }

  switch (rarity) {
    case 'common':
      return `${rng.pick(QUALITY_WORDS[spec.material])} ${label} ${base}`;
    case 'uncommon':
      return rng.chance(0.5) ? `${label} ${base} ${suffix}` : `${prefix} ${label} ${base}`;
    case 'rare':
      return `${prefix} ${label} ${base}`;
    case 'epic':
      return `${prefix} ${base} ${suffix}`;
    default:
      return `${uniqueName(el, spec, rng)}, ${base} ${suffix}`;
  }
}

function uniqueName(el, spec, rng) {
  const firstPool = UNIQUE_FIRST[el] ?? UNIQUE_FIRST.shadow;
  return rng.pick(firstPool) + rng.pick(UNIQUE_SECOND[spec.category]);
}

/** Public item with its icon URL. */
export function generateItem(seed, baseUrl = '') {
  const { item } = rollItem(seed);
  return { ...item, icon: `${baseUrl}/api/icon/${encodeURIComponent(seed)}` };
}
