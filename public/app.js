// LootDrop API — Dog API–style interactive docs & playground (vanilla JS, zero deps)
const BASE = location.origin;
const TYPES = ['sword', 'axe', 'bow', 'staff', 'dagger', 'shield', 'helmet', 'potion', 'ring', 'scroll'];
const RARITIES = [
  { name: 'common', chance: 50, color: '#9ea6b2' },
  { name: 'uncommon', chance: 25, color: '#4cc964' },
  { name: 'rare', chance: 15, color: '#4d9aff' },
  { name: 'epic', chance: 8, color: '#b370f7' },
  { name: 'legendary', chance: 2, color: '#f59e2d' },
];
// Deterministic showcase seeds (one per item type) for crisp preview icons in the Item Types grid
const TYPE_SAMPLE_SEEDS = {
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

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const CHECK_SVG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>';

function escapeHtml(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
}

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

async function copyText(text, btn) {
  const original = btn.dataset.origLabel ?? btn.textContent.trim();
  btn.dataset.origLabel = original;
  try {
    await navigator.clipboard.writeText(text);
    btn.dataset.copied = 'true';
    btn.innerHTML = `${CHECK_SVG}<span>Copied</span>`;
  } catch {
    btn.textContent = 'Ctrl+C';
  }
  clearTimeout(btn._t);
  btn._t = setTimeout(() => {
    delete btn.dataset.copied;
    btn.textContent = original;
  }, 1400);
}

async function fetchJson(url) {
  const res = await fetch(url);
  const data = await res.json();
  return { ok: res.ok, data };
}

function setRarityVar(el, rarity) {
  el.style.setProperty('--rarity', rarity ? `var(--${rarity})` : '');
}

// ---------- Theme Toggle ----------
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem('lootdrop-theme', theme); } catch {}
  const meta = $('meta[name="theme-color"]');
  if (meta) meta.content = theme === 'light' ? '#f6f7f9' : '#141619';
  const nextLabel = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
  for (const btn of $$('.theme-toggle')) btn.setAttribute('aria-label', nextLabel);
}

for (const btn of $$('.theme-toggle')) {
  btn.addEventListener('click', () => {
    const current = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
    applyTheme(current === 'dark' ? 'light' : 'dark');
  });
}
applyTheme(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');

// ---------- Mobile Drawer ----------
const sidebar = $('#sidebar');
const scrim = $('#scrim');
const menuToggle = $('#menu-toggle');

function setDrawer(open) {
  sidebar.dataset.open = String(open);
  scrim.hidden = !open;
  menuToggle.setAttribute('aria-expanded', String(open));
}
menuToggle.addEventListener('click', () => setDrawer(sidebar.dataset.open !== 'true'));
scrim.addEventListener('click', () => setDrawer(false));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && sidebar.dataset.open === 'true') setDrawer(false);
});

// ---------- Sidebar View Routing ----------
const VIEWS = ['playground', 'docs', 'items', 'rarities', 'about'];
const initializedViews = new Set();

function showView(name, updateHash = true) {
  const view = VIEWS.includes(name) ? name : 'playground';
  for (const panel of $$('[data-view-panel]')) {
    panel.hidden = panel.dataset.viewPanel !== view;
  }
  for (const link of $$('.nav-link')) {
    if (link.dataset.view === view) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  if (updateHash && location.hash !== `#${view}`) {
    history.replaceState(null, '', `#${view}`);
  }
  setDrawer(false);
  if (!initializedViews.has(view)) {
    initializedViews.add(view);
    if (view === 'docs') initDocs();
    if (view === 'items') initItems();
    if (view === 'rarities') initRarities();
  }
}

for (const link of $$('.nav-link, .brand-logo-link, .mobile-brand')) {
  link.addEventListener('click', (e) => {
    const hash = link.getAttribute('href')?.replace(/^#/, '');
    if (hash && VIEWS.includes(hash)) {
      e.preventDefault();
      showView(hash);
      window.scrollTo({ top: 0 });
    }
  });
}
window.addEventListener('hashchange', () => showView(location.hash.replace(/^#/, ''), false));

// ---------- VIEW 1: PLAYGROUND ----------
const pgType = $('#pg-type');
const pgRarity = $('#pg-rarity');
for (const t of TYPES) pgType.add(new Option(t[0].toUpperCase() + t.slice(1), t));
for (const r of RARITIES) pgRarity.add(new Option(r.name[0].toUpperCase() + r.name.slice(1), r.name));

let lastPgJson = '';

function getPgUrl() {
  const t = pgType.value;
  const r = pgRarity.value;
  const path = t ? `/api/item/${t}/random` : '/api/item/random';
  return `${BASE}${path}${r ? `?rarity=${r}` : ''}`;
}

function updatePgUrl() {
  $('#pg-url').textContent = getPgUrl();
}

function updateStatus(ok) {
  const pill = $('#api-status');
  pill.dataset.state = ok ? 'ok' : 'err';
  $('.status-text', pill).textContent = ok ? 'API Online' : 'API Unreachable';
}

async function fetchPlayground() {
  const btn = $('#pg-fetch');
  const url = getPgUrl();
  btn.disabled = true;
  try {
    const { ok, data } = await fetchJson(url);
    updateStatus(ok);
    lastPgJson = JSON.stringify(data, null, 2);
    $('#pg-json code').innerHTML = highlight(data);
    const item = data.item;
    if (!item) return;
    const card = $('#pg-card');
    setRarityVar(card, item.rarity);
    $('#pg-icon').src = item.icon;
    $('#pg-icon').alt = `Pixel-art icon of ${item.name}`;
    $('#pg-name').textContent = item.name;
    $('#pg-rarity-label').textContent = item.rarity;
    $('#pg-level').textContent = `Lv. ${item.level}`;
    $('#pg-value').textContent = `${item.value}g`;
    $('#pg-flavor').textContent = item.flavorText ? `“${item.flavorText}”` : '';
  } catch {
    updateStatus(false);
    $('#pg-json code').innerHTML = '<span class="error-msg">Could not reach the API. Please try again.</span>';
  } finally {
    btn.disabled = false;
  }
}

pgType.addEventListener('change', () => { updatePgUrl(); fetchPlayground(); });
pgRarity.addEventListener('change', () => { updatePgUrl(); fetchPlayground(); });
$('#pg-fetch').addEventListener('click', fetchPlayground);
$('#pg-copy').addEventListener('click', (e) => copyText(getPgUrl(), e.currentTarget));
$('#pg-copy-json').addEventListener('click', (e) => lastPgJson && copyText(lastPgJson, e.currentTarget));

const quickSnippet = `const res = await fetch('${BASE}/api/item/random');
const { item } = await res.json();

console.log(item.name);   // "Frostfang, Longsword of Winter"
console.log(item.rarity); // "legendary"
console.log(item.icon);   // "${BASE}/api/icon/..."`;
$('#quick-code').textContent = quickSnippet;
$('#quick-copy').addEventListener('click', (e) => copyText(quickSnippet, e.currentTarget));

// ---------- VIEW 2: DOCUMENTATION ----------
const select = (name, label, options, value) => ({ kind: 'select', name, label, options, value });
const input = (name, label, value, attrs = {}) => ({ kind: 'input', name, label, value, attrs });

const ENDPOINTS = [
  {
    id: 'random',
    label: 'Random item',
    title: 'Random item',
    desc: 'Returns one random RPG item weighted by rarity drop chances.',
    url: () => '/api/item/random',
  },
  {
    id: 'multi',
    label: 'Multiple items',
    title: 'Multiple random items',
    desc: 'Fetch between 1 and 50 random items in a single request—useful for shops, chests, or inventories.',
    controls: [input('count', 'Count (1–50)', '3', { type: 'number', min: 1, max: 50 })],
    url: (v) => `/api/item/random/${encodeURIComponent(v.count || '3')}`,
  },
  {
    id: 'by-type',
    label: 'By type',
    title: 'Random item by type',
    desc: 'Filter random loot to a specific item type (also supports /random/{count} and ?rarity=).',
    controls: [
      select('type', 'Type', TYPES, 'sword'),
      select('rarity', 'Rarity (optional)', ['', ...RARITIES.map((r) => r.name)], ''),
    ],
    url: (v) => `/api/item/${v.type}/random${v.rarity ? `?rarity=${v.rarity}` : ''}`,
  },
  {
    id: 'by-rarity',
    label: 'By rarity',
    title: 'Random item by rarity',
    desc: 'Add ?rarity= to any random endpoint to guarantee a rarity tier.',
    controls: [select('rarity', 'Rarity', RARITIES.map((r) => r.name), 'legendary')],
    url: (v) => `/api/item/random?rarity=${v.rarity}`,
  },
  {
    id: 'seed',
    label: 'By seed',
    title: 'Deterministic item by seed',
    desc: 'Any string of 1–64 letters, numbers, hyphens, or underscores always produces the exact same item and icon.',
    controls: [input('seed', 'Seed', 'dragon', { maxlength: 64, spellcheck: 'false', autocomplete: 'off' })],
    url: (v) => `/api/item/seed/${encodeURIComponent(v.seed || 'dragon')}`,
  },
  {
    id: 'icon',
    label: 'Pixel icon',
    title: 'Procedural pixel-art icon',
    desc: 'Returns the matching 16×16 pixel-art sprite as a crisp SVG or PNG. Embed the URL directly in an <img> tag.',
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
      return `/api/icon/${encodeURIComponent(v.seed || 'dragon')}${q ? `?${q}` : ''}`;
    },
    image: true,
  },
  {
    id: 'types',
    label: 'Types list',
    title: 'List all item types',
    desc: 'Returns all 10 available item types.',
    url: () => '/api/types',
  },
  {
    id: 'rarities',
    label: 'Rarities list',
    title: 'List all rarities',
    desc: 'Returns every rarity tier with its drop chance (%) and accent color.',
    url: () => '/api/rarities',
  },
];

function buildField(def) {
  const label = document.createElement('label');
  label.className = 'field';
  const span = document.createElement('span');
  span.textContent = def.label;
  label.append(span);
  let el;
  if (def.kind === 'select') {
    el = document.createElement('select');
    for (const opt of def.options) {
      el.add(new Option(opt === '' ? 'Any' : opt, opt, false, opt === def.value));
    }
  } else {
    el = document.createElement('input');
    el.value = def.value;
    for (const [k, v] of Object.entries(def.attrs)) el.setAttribute(k, v);
  }
  el.name = def.name;
  label.append(el);
  return label;
}

function initDocs() {
  const tabs = $('#doc-tabs');
  const detail = $('#doc-detail');

  function selectEndpoint(ep) {
    for (const btn of $$('.tab-btn', tabs)) {
      btn.setAttribute('aria-selected', String(btn.dataset.ep === ep.id));
    }

    detail.innerHTML = `
      <div class="doc-detail-head">
        <h3>${escapeHtml(ep.title)}</h3>
        <p>${escapeHtml(ep.desc)}</p>
      </div>
      <div class="filter-bar" id="doc-controls"></div>
      <div class="url-bar">
        <code class="url-text" id="doc-url"></code>
        <button class="url-copy" id="doc-copy" type="button">Copy</button>
        <button class="url-fetch" id="doc-fetch" type="button">Fetch!</button>
      </div>
      <div class="doc-output" id="doc-output" aria-live="polite"></div>
    `;

    const controls = $('#doc-controls', detail);
    if (!ep.controls?.length) controls.remove();
    else for (const c of ep.controls) controls.append(buildField(c));

    const values = () =>
      Object.fromEntries($$('select, input', detail).map((el) => [el.name, el.value.trim()]));
    const fullUrl = () => BASE + ep.url(values());
    const updateUrl = () => ($('#doc-url', detail).textContent = fullUrl());

    async function run() {
      const url = fullUrl();
      const btn = $('#doc-fetch', detail);
      const out = $('#doc-output', detail);
      btn.disabled = true;
      try {
        if (ep.image) {
          const res = await fetch(url);
          if (!res.ok) {
            const data = await res.json();
            out.innerHTML = `<div class="code-panel"><pre class="json"><code>${highlight(data)}</code></pre></div>`;
            return;
          }
          const ct = res.headers.get('content-type') || '';
          const blob = await res.blob();
          const blobUrl = URL.createObjectURL(blob);
          const v = values();
          out.innerHTML = `
            <div class="icon-preview-box">
              <img class="pixel-art" width="128" height="128" alt="Pixel-art icon for seed ${escapeHtml(v.seed)}">
              <div class="icon-preview-meta">
                <strong>Seed: <code>${escapeHtml(v.seed)}</code></strong>
                <span>Content-Type: <code>${escapeHtml(ct)}</code></span>
                <span>Dimensions: ${escapeHtml(v.size)}×${escapeHtml(v.size)} px</span>
              </div>
            </div>
          `;
          const img = $('img', out);
          img.src = blobUrl;
          img.onload = () => URL.revokeObjectURL(blobUrl);
        } else {
          const { data } = await fetchJson(url);
          out.innerHTML = `<div class="code-panel"><div class="code-panel-bar"><span>JSON response</span></div><pre class="json" tabindex="0"><code>${highlight(data)}</code></pre></div>`;
        }
      } catch {
        out.innerHTML = '<p class="error-msg">Could not reach the API. Please try again.</p>';
      } finally {
        btn.disabled = false;
      }
    }

    if (ep.controls?.length) {
      controls.addEventListener('input', updateUrl);
      controls.addEventListener('change', () => { updateUrl(); run(); });
      controls.addEventListener('keydown', (e) => e.key === 'Enter' && run());
    }
    $('#doc-fetch', detail).addEventListener('click', run);
    $('#doc-copy', detail).addEventListener('click', (e) => copyText(fullUrl(), e.currentTarget));

    updateUrl();
    run();
  }

  for (const ep of ENDPOINTS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tab-btn';
    btn.role = 'tab';
    btn.dataset.ep = ep.id;
    btn.textContent = ep.label;
    btn.addEventListener('click', () => selectEndpoint(ep));
    tabs.append(btn);
  }

  selectEndpoint(ENDPOINTS[0]);
}

// ---------- VIEW 3: ITEM TYPES ----------
let selectedType = 'sword';

function initItems() {
  const grid = $('#types-grid');

  async function loadType(type) {
    selectedType = type;
    for (const tile of $$('.type-tile', grid)) {
      tile.setAttribute('aria-pressed', String(tile.dataset.type === type));
    }
    const url = `${BASE}/api/item/${type}/random`;
    $('#type-url').textContent = url;
    const btn = $('#type-fetch');
    btn.disabled = true;
    try {
      const { data } = await fetchJson(url);
      $('#type-json code').innerHTML = highlight(data);
      const item = data.item;
      if (!item) return;
      setRarityVar($('#type-card'), item.rarity);
      $('#type-icon').src = item.icon;
      $('#type-icon').alt = `Pixel-art icon of ${item.name}`;
      $('#type-name').textContent = item.name;
      $('#type-rarity-label').textContent = item.rarity;
      $('#type-level').textContent = `Lv. ${item.level}`;
    } catch {
      $('#type-json code').innerHTML = '<span class="error-msg">Could not load item.</span>';
    } finally {
      btn.disabled = false;
    }
  }

  for (const t of TYPES) {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'type-tile';
    tile.dataset.type = t;
    tile.innerHTML = `<img class="pixel-art" src="${BASE}/api/icon/${TYPE_SAMPLE_SEEDS[t]}?size=64" width="48" height="48" alt="" loading="lazy"><span>${t}</span>`;
    tile.addEventListener('click', () => loadType(t));
    grid.append(tile);
  }

  $('#type-fetch').addEventListener('click', () => loadType(selectedType));
  $('#type-copy').addEventListener('click', (e) => copyText(`${BASE}/api/item/${selectedType}/random`, e.currentTarget));

  loadType('sword');
}

// ---------- VIEW 4: RARITIES ----------
let selectedRarity = 'legendary';

function initRarities() {
  const tbody = $('#rarities-tbody');

  async function rollRarity(rarity) {
    selectedRarity = rarity;
    const url = `${BASE}/api/item/random?rarity=${rarity}`;
    $('#rar-sample').hidden = false;
    $('#rar-url').textContent = url;
    const btn = $('#rar-fetch');
    btn.disabled = true;
    try {
      const { data } = await fetchJson(url);
      $('#rar-json code').innerHTML = highlight(data);
      const item = data.item;
      if (!item) return;
      setRarityVar($('#rar-card'), item.rarity);
      $('#rar-icon').src = item.icon;
      $('#rar-icon').alt = `Pixel-art icon of ${item.name}`;
      $('#rar-name').textContent = item.name;
      $('#rar-pill').textContent = item.rarity;
    } catch {
      $('#rar-json code').innerHTML = '<span class="error-msg">Could not fetch sample.</span>';
    } finally {
      btn.disabled = false;
    }
  }

  for (const r of RARITIES) {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><span class="rarity-pill" style="--rarity: var(--${r.name})">${r.name}</span></td>
      <td class="num">${r.chance}%</td>
      <td><span class="swatch"><span class="swatch-dot" style="background:${r.color}"></span>${r.color}</span></td>
      <td><code>?rarity=${r.name}</code></td>
      <td class="num"><button class="mini-btn" type="button">Roll ${r.name}</button></td>
    `;
    $('button', tr).addEventListener('click', () => rollRarity(r.name));
    tbody.append(tr);
  }

  $('#rar-fetch').addEventListener('click', () => rollRarity(selectedRarity));
  $('#rar-copy').addEventListener('click', (e) => copyText(`${BASE}/api/item/random?rarity=${selectedRarity}`, e.currentTarget));
  rollRarity('legendary');
}

// ---------- Boot ----------
updatePgUrl();
const initialView = location.hash.replace(/^#/, '') || 'playground';
showView(initialView, false);
fetchPlayground();
