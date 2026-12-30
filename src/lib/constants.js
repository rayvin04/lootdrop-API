export const TYPES = ['sword', 'axe', 'bow', 'staff', 'dagger', 'shield', 'helmet', 'potion', 'ring', 'scroll'];

export const RARITIES = [
  { name: 'common', chance: 50, color: '#9ea6b2' },
  { name: 'uncommon', chance: 25, color: '#4cc964' },
  { name: 'rare', chance: 15, color: '#4d9aff' },
  { name: 'epic', chance: 8, color: '#b370f7' },
  { name: 'legendary', chance: 2, color: '#f59e2d' },
];

export const TYPE_SAMPLE_SEEDS = {
  sword: 'sample38',
  axe: 'sample72',
  bow: 'sample21',
  staff: 'sample138',
  dagger: 'sample4',
  shield: 'sample149',
  helmet: 'sample8',
  potion: 'sample0',
  ring: 'sample34',
  scroll: 'sample3',
};

export const RARITY_COLOR_VAR = {
  common: 'var(--rarity-common)',
  uncommon: 'var(--rarity-uncommon)',
  rare: 'var(--rarity-rare)',
  epic: 'var(--rarity-epic)',
  legendary: 'var(--rarity-legendary)',
};

export const ENDPOINTS = [
  {
    id: 'random',
    label: 'Random',
    title: 'Random item',
    phrase: 'One weighted drop',
    controls: [],
    buildUrl: () => '/api/item/random',
  },
  {
    id: 'multi',
    label: 'Batch',
    title: 'Multiple items',
    phrase: '1–50 items per request',
    controls: [{ kind: 'number', name: 'count', label: 'Count', defaultValue: '3', min: 1, max: 50 }],
    buildUrl: (v) => `/api/item/random/${encodeURIComponent(v.count || '3')}`,
  },
  {
    id: 'by-type',
    label: 'By type',
    title: 'Random by type',
    phrase: 'Filter to one category',
    controls: [
      { kind: 'select', name: 'type', label: 'Type', defaultValue: 'sword', options: TYPES },
      { kind: 'select', name: 'rarity', label: 'Rarity', defaultValue: 'any', options: ['any', ...RARITIES.map((r) => r.name)] },
    ],
    buildUrl: (v) => `/api/item/${v.type}/random${v.rarity && v.rarity !== 'any' ? `?rarity=${v.rarity}` : ''}`,
  },
  {
    id: 'by-rarity',
    label: 'By rarity',
    title: 'Random by rarity',
    phrase: 'Force a rarity tier',
    controls: [{ kind: 'select', name: 'rarity', label: 'Rarity', defaultValue: 'legendary', options: RARITIES.map((r) => r.name) }],
    buildUrl: (v) => `/api/item/random?rarity=${v.rarity}`,
  },
  {
    id: 'seed',
    label: 'By seed',
    title: 'Item by seed',
    phrase: 'Deterministic lookup',
    controls: [{ kind: 'text', name: 'seed', label: 'Seed', defaultValue: 'dragon' }],
    buildUrl: (v) => `/api/item/seed/${encodeURIComponent(v.seed || 'dragon')}`,
  },
  {
    id: 'icon',
    label: 'Icon',
    title: 'Pixel-art icon',
    phrase: '16×16 SVG or PNG sprite',
    controls: [
      { kind: 'text', name: 'seed', label: 'Seed', defaultValue: 'dragon' },
      { kind: 'select', name: 'size', label: 'Size', defaultValue: '256', options: ['64', '128', '256', '512'] },
      { kind: 'select', name: 'format', label: 'Format', defaultValue: 'svg', options: ['svg', 'png'] },
    ],
    buildUrl: (v) => {
      const params = new URLSearchParams();
      if (v.size && v.size !== '256') params.set('size', v.size);
      if (v.format && v.format !== 'svg') params.set('format', v.format);
      const q = params.toString();
      return `/api/icon/${encodeURIComponent(v.seed || 'dragon')}${q ? `?${q}` : ''}`;
    },
    isImage: true,
  },
  {
    id: 'types',
    label: 'Types',
    title: 'Item types',
    phrase: 'All 10 categories',
    controls: [],
    buildUrl: () => '/api/types',
  },
  {
    id: 'rarities',
    label: 'Rarities',
    title: 'Rarities & weights',
    phrase: 'Drop chances & colors',
    controls: [],
    buildUrl: () => '/api/rarities',
  },
];
