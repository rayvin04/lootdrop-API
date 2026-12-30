// LootDrop API website. Vanilla JS, no build step.
const BASE = location.origin;
const TYPES = ['sword', 'axe', 'bow', 'staff', 'dagger', 'shield', 'helmet', 'potion', 'ring', 'scroll'];
const RARITIES = ['common', 'uncommon', 'rare', 'epic', 'legendary'];

// ---------- helpers ----------
const $ = (sel, root = document) => root.querySelector(sel);

function escapeHtml(s) {
  return s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
}

/** Pretty JSON with simple syntax colors. */
function highlight(data) {
  const json = escapeHtml(JSON.stringify(data, null, 2));
  return json.replace(
    /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false)\b|\bnull\b|-?\d+(?:\.\d+)?/g,
    (m, str, colon, bool) => {
      if (str) return colon ? `<span class="j-key">${str}</span>${colon}` : `<span class="j-str">${str}</span>`;
      if (bool) return `<span class="j-bool">${m}</span>`;
      if (m === 'null') return `<span class="j-null">${m}</span>`;
      return `<span class="j-num">${m}</span>`;
    },
  );
}

async function copyText(text, button) {
  try {
    await navigator.clipboard.writeText(text);
    flash(button, 'Copied!');
  } catch {
    flash(button, 'Press Ctrl+C');
  }
}

function flash(button, label) {
  const original = button.dataset.label ?? button.textContent;
  button.dataset.label = original;
  button.textContent = label;
  clearTimeout(button._t);
  button._t = setTimeout(() => (button.textContent = original), 1400);
}

async function getJson(url) {
  const res = await fetch(url);
  const data = await res.json();
  return { ok: res.ok, data };
}

function setRarity(el, rarity) {
  el.style.setProperty('--rarity', rarity ? `var(--${rarity})` : '');
}

// ---------- hero ----------
const heroUrl = `${BASE}/api/item/random`;
$('#hero-url').textContent = heroUrl;

async function roll() {
  const button = $('#roll');
  button.disabled = true;
  try {
    const { data } = await getJson(heroUrl);
    $('#hero-json code').innerHTML = highlight(data);
    const item = data.item;
    if (!item) return;
    const card = $('#hero-card');
    setRarity(card, item.rarity);
    $('#hero-icon').src = item.icon;
    $('#hero-icon').alt = `Pixel-art icon of ${item.name}`;
    $('#hero-name').textContent = item.name;
    $('#hero-rarity').textContent = item.rarity;
  } catch {
    $('#hero-json code').innerHTML = '<span class="error">Could not reach the API. Try again in a moment.</span>';
  } finally {
    button.disabled = false;
  }
}
$('#roll').addEventListener('click', roll);

// ---------- endpoints ----------
const select = (name, label, options, value) => ({ kind: 'select', name, label, options, value });
const input = (name, label, value, attrs = {}) => ({ kind: 'input', name, label, value, attrs });

const ENDPOINTS = [
  {
    title: 'Random item',
    desc: 'One random item. Rarer items show up less often, just like in a real game.',
    url: () => '/api/item/random',
  },
  {
    title: 'Multiple random items',
    desc: 'Up to 50 random items at once. Great for filling a shop or an inventory.',
    controls: [input('count', 'Count (1-50)', '3', { type: 'number', min: 1, max: 50 })],
    url: (v) => `/api/item/random/${encodeURIComponent(v.count)}`,
  },
  {
    title: 'Random item by type',
    desc: 'Only swords, only potions, and so on.',
    controls: [select('type', 'Type', TYPES, 'sword')],
    url: (v) => `/api/item/${v.type}/random`,
  },
  {
    title: 'Random item by rarity',
    desc: 'Add ?rarity= to any random endpoint. Mix it with a type too, e.g. /api/item/bow/random?rarity=epic.',
    controls: [select('rarity', 'Rarity', RARITIES, 'legendary')],
    url: (v) => `/api/item/random?rarity=${v.rarity}`,
  },
  {
    title: 'Same item every time (seed)',
    desc: 'Any word works as a seed. The same seed always gives the same item and icon.',
    controls: [input('seed', 'Seed', 'dragon', { maxlength: 64, spellcheck: 'false', autocomplete: 'off' })],
    url: (v) => `/api/item/seed/${encodeURIComponent(v.seed)}`,
  },
  {
    title: 'Item icon',
    desc: 'The pixel-art icon for a seed. Drop the URL straight into an <img> tag.',
    controls: [
      input('seed', 'Seed', 'dragon', { maxlength: 64, spellcheck: 'false', autocomplete: 'off' }),
      select('size', 'Size (px)', ['64', '128', '256', '512'], '256'),
      select('format', 'Format', ['svg', 'png'], 'svg'),
    ],
    url: (v) => {
      const params = new URLSearchParams();
      if (v.size !== '256') params.set('size', v.size);
      if (v.format !== 'svg') params.set('format', v.format);
      const q = params.toString();
      return `/api/icon/${encodeURIComponent(v.seed)}${q ? `?${q}` : ''}`;
    },
    image: true,
  },
  {
    title: 'List all types',
    desc: 'Every item type you can ask for.',
    url: () => '/api/types',
  },
  {
    title: 'List all rarities',
    desc: 'Rarities with their drop chance (%) and color.',
    url: () => '/api/rarities',
  },
];

function buildControl(def) {
  const label = document.createElement('label');
  label.className = 'control';
  label.textContent = def.label;
  let el;
  if (def.kind === 'select') {
    el = document.createElement('select');
    for (const opt of def.options) el.add(new Option(opt, opt, false, opt === def.value));
  } else {
    el = document.createElement('input');
    el.value = def.value;
    for (const [k, v] of Object.entries(def.attrs)) el.setAttribute(k, v);
  }
  el.name = def.name;
  label.append(el);
  return label;
}

function renderEndpoint(ep) {
  const node = $('#endpoint-template').content.firstElementChild.cloneNode(true);
  $('.endpoint-title', node).textContent = ep.title;
  $('.endpoint-desc', node).textContent = ep.desc;

  const controls = $('.controls', node);
  for (const def of ep.controls ?? []) controls.append(buildControl(def));

  const urlEl = $('.endpoint-url', node);
  const output = $('.output', node);
  const values = () => Object.fromEntries([...controls.querySelectorAll('select, input')].map((el) => [el.name, el.value.trim()]));
  const fullUrl = () => BASE + ep.url(values());
  const updateUrl = () => (urlEl.textContent = fullUrl());

  async function run() {
    const url = fullUrl();
    const tryBtn = $('.try', node);
    tryBtn.disabled = true;
    try {
      if (ep.image) {
        const res = await fetch(url);
        if (!res.ok) {
          const data = await res.json();
          output.innerHTML = `<pre class="json"><code>${highlight(data)}</code></pre>`;
          return;
        }
        const blobUrl = URL.createObjectURL(await res.blob());
        output.innerHTML = '<div class="icon-output"><div class="icon-tile"><img width="128" height="128" alt=""></div></div>';
        const img = $('img', output);
        img.src = blobUrl;
        img.alt = `Pixel-art icon for seed ${values().seed}`;
        img.onload = () => URL.revokeObjectURL(blobUrl);
      } else {
        const { data } = await getJson(url);
        output.innerHTML = `<pre class="json" tabindex="0"><code>${highlight(data)}</code></pre>`;
      }
    } catch {
      output.innerHTML = '<p class="error">Could not reach the API. Try again in a moment.</p>';
    } finally {
      tryBtn.disabled = false;
    }
  }

  controls.addEventListener('input', updateUrl);
  controls.addEventListener('keydown', (e) => e.key === 'Enter' && run());
  $('.try', node).addEventListener('click', run);
  $('.copy', node).addEventListener('click', (e) => copyText(fullUrl(), e.currentTarget));

  updateUrl();
  run(); // show a live example right away
  return node;
}

const list = $('#endpoints');
for (const ep of ENDPOINTS) list.append(renderEndpoint(ep));

// Hero copy button
$('[data-copy-target="hero-url"]').addEventListener('click', (e) => copyText(heroUrl, e.currentTarget));

// ---------- quick start ----------
$('#quick-code').textContent = `fetch('${BASE}/api/item/random')
  .then((res) => res.json())
  .then((data) => {
    console.log(data.item.name);   // "Frostfang, Longsword of Winter"
    console.log(data.item.icon);   // pixel-art icon URL
  });`;

roll();
