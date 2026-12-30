import { useCallback, useEffect, useMemo, useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { ENDPOINTS, RARITIES, RARITY_COLOR_VAR, TYPES, TYPE_SAMPLE_SEEDS } from './lib/constants';
import { cn } from './lib/cn';
import { SelectMenu } from './components/SelectMenu';
import { UrlBar } from './components/UrlBar';
import { JsonView } from './components/JsonView';
import { ItemCard } from './components/ItemCard';

const BASE = typeof window !== 'undefined' ? window.location.origin : 'https://lootdrop-api.r4yv.tech';

const NAV_ITEMS = [
  { id: 'playground', label: 'Try it' },
  { id: 'docs', label: 'Documentation' },
  { id: 'items', label: 'Item types' },
  { id: 'rarities', label: 'Rarities' },
  { id: 'about', label: 'About' },
];

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

function GithubIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.27-.01-1.18-.02-2.14-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.16 1.18a10.96 10.96 0 0 1 5.76 0c2.2-1.49 3.16-1.18 3.16-1.18.62 1.58.23 2.75.11 3.04.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.13 0 1.54-.01 2.78-.01 3.16 0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

/* ==================== VIEW 1: PLAYGROUND ==================== */
function PlaygroundView() {
  const [type, setType] = useState('any');
  const [rarity, setRarity] = useState('any');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lang, setLang] = useState('js');

  const url = useMemo(() => {
    const path = type !== 'any' ? `/api/item/${type}/random` : '/api/item/random';
    return `${BASE}${path}${rarity !== 'any' ? `?rarity=${rarity}` : ''}`;
  }, [type, rarity]);

  const typeOptions = useMemo(
    () => [
      { value: 'any', label: 'Any type' },
      ...TYPES.map((t) => ({
        value: t,
        label: cap(t),
        iconSrc: `${BASE}/api/icon/${TYPE_SAMPLE_SEEDS[t]}?size=32`,
      })),
    ],
    [],
  );

  const rarityOptions = useMemo(
    () => [
      { value: 'any', label: 'Any rarity' },
      ...RARITIES.map((r) => ({
        value: r.name,
        label: cap(r.name),
        dotColor: r.color,
      })),
    ],
    [],
  );

  const fetchItem = useCallback(async (targetUrl) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(targetUrl);
      const json = await res.json();
      setData(json);
    } catch {
      setError('Could not reach API.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchItem(url);
  }, [url, fetchItem]);

  const snippets = useMemo(
    () => ({
      js: `const res = await fetch('${url}');\nconst { item } = await res.json();\nconsole.log(item.name, item.icon);`,
      py: `import requests\nitem = requests.get("${url}").json()["item"]\nprint(item["name"], item["icon"])`,
      curl: `curl -s "${url}" | jq .`,
    }),
    [url],
  );

  return (
    <section aria-labelledby="pg-title" className="flex flex-col gap-5">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 id="pg-title" className="m-0 text-2xl font-bold tracking-tight text-[var(--text)]">
            Try it
          </h2>
          <p className="m-0 mt-1 text-sm text-[var(--muted)]">Random loot &amp; icons</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <SelectMenu label="Type" value={type} onValueChange={setType} options={typeOptions} />
          <SelectMenu label="Rarity" value={rarity} onValueChange={setRarity} options={rarityOptions} />
        </div>
      </header>

      <UrlBar url={url} onFetch={() => fetchItem(url)} loading={loading} />

      <div className="grid grid-cols-1 lg:grid-cols-[320px_minmax(0,1fr)] xl:grid-cols-[350px_minmax(0,1fr)] gap-5 items-start">
        <ItemCard item={data?.item} loading={loading} />

        <div className="min-w-0 flex flex-col gap-5">
          {error ? (
            <div className="rounded-xl border border-[var(--err)] bg-[var(--surface)] p-4 text-sm text-[var(--err)]">
              {error}
            </div>
          ) : (
            <JsonView data={data} title="Response JSON" maxHeight="max-h-[420px]" />
          )}

          <JsonView
            title="Quick start"
            rawText={snippets[lang]}
            maxHeight="max-h-[160px]"
            headerRight={
              <div className="inline-flex rounded-md border border-[var(--border)] bg-[var(--code-bg)] p-0.5 text-xs">
                {[
                  ['js', 'JS'],
                  ['py', 'Python'],
                  ['curl', 'cURL'],
                ].map(([id, lbl]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setLang(id)}
                    className={cn(
                      'px-2 py-0.5 rounded font-medium transition-colors duration-150 cursor-pointer',
                      lang === id ? 'bg-[var(--surface-hover)] text-[var(--text)]' : 'text-[var(--muted)] hover:text-[var(--text)]',
                    )}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            }
          />
        </div>
      </div>
    </section>
  );
}

/* ==================== VIEW 2: DOCUMENTATION ==================== */
function DocsView() {
  const [activeId, setActiveId] = useState(ENDPOINTS[0].id);
  const ep = useMemo(() => ENDPOINTS.find((e) => e.id === activeId) || ENDPOINTS[0], [activeId]);

  const [values, setValues] = useState(() => {
    const init = {};
    for (const e of ENDPOINTS) {
      init[e.id] = Object.fromEntries(e.controls.map((c) => [c.name, c.defaultValue]));
    }
    return init;
  });

  const [result, setResult] = useState(null);
  const [imgState, setImgState] = useState(null);
  const [loading, setLoading] = useState(false);

  const curVals = values[ep.id] || {};
  const fullUrl = BASE + ep.buildUrl(curVals);

  const run = useCallback(async (targetUrl, isImage, metaSeed, metaSize) => {
    setLoading(true);
    try {
      if (isImage) {
        const res = await fetch(targetUrl);
        if (!res.ok) {
          setImgState(null);
          setResult(await res.json());
          return;
        }
        const ct = res.headers.get('content-type') || '';
        const blob = await res.blob();
        const blobUrl = URL.createObjectURL(blob);
        setResult(null);
        setImgState((prev) => {
          if (prev?.blobUrl) URL.revokeObjectURL(prev.blobUrl);
          return { blobUrl, ct, seed: metaSeed, size: metaSize };
        });
      } else {
        const res = await fetch(targetUrl);
        setImgState(null);
        setResult(await res.json());
      }
    } catch {
      setImgState(null);
      setResult({ status: 'error', message: 'Request failed.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    run(fullUrl, ep.isImage, curVals.seed || 'dragon', curVals.size || '256');
  }, [ep.id, fullUrl, ep.isImage, curVals.seed, curVals.size, run]);

  function updateControl(name, val) {
    setValues((prev) => ({
      ...prev,
      [ep.id]: { ...prev[ep.id], [name]: val },
    }));
  }

  return (
    <section aria-labelledby="docs-title" className="flex flex-col gap-5">
      <header>
        <h2 id="docs-title" className="m-0 text-2xl font-bold tracking-tight text-[var(--text)]">
          Documentation
        </h2>
        <p className="m-0 mt-1 text-sm text-[var(--muted)]">GET endpoints · JSON &amp; sprites</p>
      </header>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Endpoints">
        {ENDPOINTS.map((item) => {
          const selected = item.id === ep.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveId(item.id)}
              className={cn(
                'rounded-lg border px-3.5 py-1.5 text-sm font-medium transition-colors duration-150 cursor-pointer',
                selected
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)] font-semibold'
                  : 'border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:border-[var(--border-strong)] hover:text-[var(--text)]',
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 lg:p-6 flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="m-0 text-lg font-semibold text-[var(--text)]">{ep.title}</h3>
            <p className="m-0 mt-0.5 text-sm text-[var(--muted)]">{ep.phrase}</p>
          </div>

          {ep.controls.length > 0 && (
            <div className="flex flex-wrap items-center gap-3">
              {ep.controls.map((c) => {
                if (c.kind === 'select') {
                  const opts = c.options.map((opt) => {
                    const rar = RARITIES.find((r) => r.name === opt);
                    const iconSrc = c.name === 'type' ? `${BASE}/api/icon/${TYPE_SAMPLE_SEEDS[opt]}?size=32` : undefined;
                    return {
                      value: opt,
                      label: opt === 'any' ? 'Any' : c.name === 'size' ? `${opt}px` : c.name === 'format' ? opt.toUpperCase() : cap(opt),
                      dotColor: rar?.color,
                      iconSrc,
                    };
                  });
                  return (
                    <SelectMenu
                      key={c.name}
                      label={c.label}
                      value={curVals[c.name] ?? c.defaultValue}
                      onValueChange={(val) => updateControl(c.name, val)}
                      options={opts}
                    />
                  );
                }
                return (
                  <label key={c.name} className="inline-flex items-center gap-2">
                    <span className="text-xs font-medium text-[var(--muted)]">{c.label}</span>
                    <input
                      type={c.kind === 'number' ? 'number' : 'text'}
                      min={c.min}
                      max={c.max}
                      maxLength={c.kind === 'text' ? 64 : undefined}
                      spellCheck={false}
                      autoComplete="off"
                      value={curVals[c.name] ?? c.defaultValue}
                      onChange={(e) => updateControl(c.name, e.target.value)}
                      className="h-9 w-36 rounded-lg border border-[var(--border)] bg-[var(--code-bg)] px-3 text-sm font-mono text-[var(--text)] hover:border-[var(--border-strong)]"
                    />
                  </label>
                );
              })}
            </div>
          )}
        </div>

        <UrlBar
          url={fullUrl}
          onFetch={() => run(fullUrl, ep.isImage, curVals.seed || 'dragon', curVals.size || '256')}
          loading={loading}
        />

        {imgState ? (
          <div className="flex flex-wrap items-center gap-5 rounded-xl border border-[var(--border)] bg-[var(--code-bg)] p-5">
            <img
              src={imgState.blobUrl}
              alt={`Pixel-art icon for seed ${imgState.seed}`}
              width={144}
              height={144}
              className="pixel-art size-36 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3"
            />
            <dl className="m-0 flex flex-col gap-2 text-sm">
              <div>
                <dt className="text-xs text-[var(--muted)]">Seed</dt>
                <dd className="m-0 font-mono text-[var(--text)]">{imgState.seed}</dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--muted)]">Content-Type</dt>
                <dd className="m-0 font-mono text-[var(--text)]">{imgState.ct}</dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--muted)]">Dimensions</dt>
                <dd className="m-0 font-mono text-[var(--text)] tabular-nums">{imgState.size} × {imgState.size} px</dd>
              </div>
            </dl>
          </div>
        ) : (
          <JsonView data={result} title="Response JSON" maxHeight="max-h-[460px]" />
        )}
      </div>
    </section>
  );
}

/* ==================== VIEW 3: ITEM TYPES ==================== */
function ItemTypesView() {
  const [selected, setSelected] = useState('sword');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const url = `${BASE}/api/item/${selected}/random`;

  const loadType = useCallback(async (typeName) => {
    setLoading(true);
    try {
      const res = await fetch(`${BASE}/api/item/${typeName}/random`);
      setData(await res.json());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadType(selected);
  }, [selected, loadType]);

  return (
    <section aria-labelledby="items-title" className="flex flex-col gap-5">
      <header>
        <h2 id="items-title" className="m-0 text-2xl font-bold tracking-tight text-[var(--text)]">
          Item types
        </h2>
        <p className="m-0 mt-1 text-sm text-[var(--muted)]">10 categories</p>
      </header>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        {TYPES.map((t) => {
          const active = t === selected;
          return (
            <button
              key={t}
              type="button"
              aria-pressed={active}
              onClick={() => setSelected(t)}
              className={cn(
                'flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm font-medium capitalize transition-colors duration-150 cursor-pointer text-left',
                active
                  ? 'border-[var(--accent)] bg-[var(--surface-2)] text-[var(--text)] font-semibold'
                  : 'border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:border-[var(--border-strong)] hover:text-[var(--text)]',
              )}
            >
              <img
                src={`${BASE}/api/icon/${TYPE_SAMPLE_SEEDS[t]}?size=64`}
                alt=""
                width={32}
                height={32}
                className="pixel-art size-8 shrink-0"
                loading="lazy"
              />
              <span className="truncate">{t}</span>
            </button>
          );
        })}
      </div>

      <UrlBar url={url} onFetch={() => loadType(selected)} loading={loading} />

      <div className="grid grid-cols-1 lg:grid-cols-[320px_minmax(0,1fr)] xl:grid-cols-[350px_minmax(0,1fr)] gap-5 items-start">
        <ItemCard item={data?.item} loading={loading} />
        <JsonView data={data} title="Response JSON" maxHeight="max-h-[460px]" />
      </div>
    </section>
  );
}

/* ==================== VIEW 4: RARITIES ==================== */
function RaritiesView() {
  const [selected, setSelected] = useState('legendary');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const url = `${BASE}/api/item/random?rarity=${selected}`;

  const loadRarity = useCallback(async (rarityName) => {
    setLoading(true);
    try {
      const res = await fetch(`${BASE}/api/item/random?rarity=${rarityName}`);
      setData(await res.json());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRarity(selected);
  }, [selected, loadRarity]);

  return (
    <section aria-labelledby="rar-title" className="flex flex-col gap-5">
      <header>
        <h2 id="rar-title" className="m-0 text-2xl font-bold tracking-tight text-[var(--text)]">
          Rarities
        </h2>
        <p className="m-0 mt-1 text-sm text-[var(--muted)]">Drop rates &amp; tiers</p>
      </header>

      <div className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--surface)]">
        <table className="w-full border-collapse text-sm tabular-nums">
          <thead>
            <tr className="border-b border-[var(--border)] bg-[var(--surface-2)] text-left text-xs font-semibold uppercase text-[var(--muted)]">
              <th className="px-4 py-3">Rarity</th>
              <th className="px-4 py-3 text-right">Drop rate</th>
              <th className="px-4 py-3">Hex</th>
              <th className="px-4 py-3">Query</th>
              <th className="px-4 py-3 text-right">Try</th>
            </tr>
          </thead>
          <tbody>
            {RARITIES.map((r) => {
              const active = r.name === selected;
              return (
                <tr
                  key={r.name}
                  className={cn(
                    'border-b border-[var(--border)] last:border-b-0 transition-colors duration-100',
                    active && 'bg-[var(--surface-2)]',
                  )}
                >
                  <td className="px-4 py-3">
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase"
                      style={{ borderColor: RARITY_COLOR_VAR[r.name], color: RARITY_COLOR_VAR[r.name] }}
                    >
                      <span className="size-1.5 rounded-full" style={{ backgroundColor: RARITY_COLOR_VAR[r.name] }} aria-hidden="true" />
                      {r.name}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-[var(--text)]">{r.chance}%</td>
                  <td className="px-4 py-3 font-mono text-xs text-[var(--muted)]">{r.color}</td>
                  <td className="px-4 py-3">
                    <code className="whitespace-nowrap rounded border border-[var(--border)] bg-[var(--code-bg)] px-2 py-0.5 text-xs text-[var(--text)]">
                      ?rarity={r.name}
                    </code>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => (r.name === selected ? loadRarity(r.name) : setSelected(r.name))}
                      className={cn(
                        'rounded-md border px-3 py-1 text-xs font-medium transition-colors duration-150 cursor-pointer',
                        active
                          ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)] font-semibold'
                          : 'border-[var(--border)] bg-[var(--code-bg)] text-[var(--text)] hover:border-[var(--border-strong)]',
                      )}
                    >
                      Roll
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <UrlBar url={url} onFetch={() => loadRarity(selected)} loading={loading} />

      <div className="grid grid-cols-1 lg:grid-cols-[320px_minmax(0,1fr)] xl:grid-cols-[350px_minmax(0,1fr)] gap-5 items-start">
        <ItemCard item={data?.item} loading={loading} />
        <JsonView data={data} title="Response JSON" maxHeight="max-h-[460px]" />
      </div>
    </section>
  );
}

/* ==================== VIEW 5: ABOUT ==================== */
function AboutView() {
  const cards = [
    {
      title: 'Deterministic seeds',
      body: 'Every item and 16×16 sprite is generated from a seed string with zero AI or copyrighted assets. Save item.id and query /api/item/seed/{id} or /api/icon/{id} anytime.',
    },
    {
      title: 'Edge cached & open CORS',
      body: 'Seeded routes return 1-year immutable CDN headers; random routes return no-store. Access-Control-Allow-Origin: * works directly from browser apps.',
    },
    {
      title: 'Zero auth, MIT licensed',
      body: 'No API keys or signup required. Open-source Node.js functions hosted on Vercel.',
      link: { href: 'https://github.com/rayvin04/lootdrop-API', label: 'github.com/rayvin04/lootdrop-API' },
    },
    {
      title: 'Created by Rayvin Gianan',
      body: 'API, site, and both custom pixel-art logos (32×32 chest & 16×16 icon) created by Rayvin Gianan in Aseprite.',
      link: { href: 'https://rayvingianan.r4yv.tech/', label: 'rayvingianan.r4yv.tech' },
      showLogos: true,
    },
  ];

  return (
    <section aria-labelledby="about-title" className="flex flex-col gap-5">
      <header>
        <h2 id="about-title" className="m-0 text-2xl font-bold tracking-tight text-[var(--text)]">
          About
        </h2>
        <p className="m-0 mt-1 text-sm text-[var(--muted)]">Procedural · zero auth · MIT</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {cards.map((c) => (
          <div key={c.title} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 flex flex-col gap-3">
            <div className="flex flex-col gap-2">
              <h3 className="m-0 text-base font-semibold text-[var(--text)]">{c.title}</h3>
              <p className="m-0 text-sm leading-relaxed text-[var(--muted)] text-pretty">{c.body}</p>
            </div>
            {c.showLogos && (
              <div className="flex items-center gap-3 pt-1">
                <div className="flex items-center gap-2.5 rounded-lg border border-[var(--border)] bg-[var(--code-bg)] px-3 py-2">
                  <img src="/logo.png" width={40} height={40} alt="LootDrop API 32x32 chest logo by Rayvin Gianan" className="pixel-art size-10" />
                  <div className="flex flex-col">
                    <span className="text-xs font-medium text-[var(--text)]">Main logo</span>
                    <span className="text-[11px] font-mono text-[var(--muted)]">32×32 px</span>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 rounded-lg border border-[var(--border)] bg-[var(--code-bg)] px-3 py-2">
                  <img src="/favicon.png" width={32} height={32} alt="LootDrop API 16x16 favicon logo by Rayvin Gianan" className="pixel-art size-8" />
                  <div className="flex flex-col">
                    <span className="text-xs font-medium text-[var(--text)]">Favicon</span>
                    <span className="text-[11px] font-mono text-[var(--muted)]">16×16 px</span>
                  </div>
                </div>
              </div>
            )}
            {c.link && (
              <a
                href={c.link.href}
                target="_blank"
                rel="noopener"
                className="inline-flex w-fit text-sm font-medium text-[var(--link)] hover:underline underline-offset-4"
              >
                {c.link.label}
              </a>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

/* ==================== APP SHELL ==================== */
export default function App() {
  const [view, setView] = useState(() => {
    const hash = window.location.hash.replace(/^#/, '');
    return NAV_ITEMS.some((n) => n.id === hash) ? hash : 'playground';
  });
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'dark');
  const [drawerOpen, setDrawerOpen] = useState(false);

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('lootdrop-theme', next); } catch {}
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = next === 'light' ? '#f6f7f9' : '#111315';
  }

  function navigate(id) {
    setView(id);
    setDrawerOpen(false);
    if (window.location.hash !== `#${id}`) {
      window.history.replaceState(null, '', `#${id}`);
    }
    window.scrollTo({ top: 0 });
  }

  useEffect(() => {
    const onHash = () => {
      const h = window.location.hash.replace(/^#/, '');
      if (NAV_ITEMS.some((n) => n.id === h)) setView(h);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('hashchange', onHash);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  const themeBtn = (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
      className="size-9 rounded-full border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] inline-grid place-items-center transition-colors duration-150 hover:bg-[var(--surface-hover)] hover:border-[var(--border-strong)] cursor-pointer shrink-0"
    >
      {theme === 'dark' ? <Sun className="size-4" aria-hidden="true" /> : <Moon className="size-4" aria-hidden="true" />}
    </button>
  );

  return (
    <div className="min-h-dvh flex flex-col md:flex-row bg-[var(--bg)] text-[var(--text)]">
      {/* Mobile Header */}
      <header className="md:hidden sticky top-0 z-20 flex items-center justify-between px-4 py-2.5 bg-[var(--sidebar)] border-b border-[var(--border)]">
        <button
          type="button"
          onClick={() => setDrawerOpen((o) => !o)}
          aria-label={drawerOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={drawerOpen}
          className="size-9 rounded-full border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)] inline-grid place-items-center cursor-pointer"
        >
          {drawerOpen ? <X className="size-4" aria-hidden="true" /> : <Menu className="size-4" aria-hidden="true" />}
        </button>

        <button
          type="button"
          onClick={() => navigate('playground')}
          className="inline-flex items-center gap-2.5 bg-transparent border-0 text-[var(--text)] font-bold text-base cursor-pointer"
        >
          <img src="/logo.png" width={28} height={28} alt="" className="pixel-art size-7" />
          <span>LootDrop API</span>
        </button>

        {themeBtn}
      </header>

      {/* Mobile Scrim */}
      {drawerOpen && (
        <div
          className="md:hidden fixed inset-0 z-30 bg-black/55"
          onClick={() => setDrawerOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Sidebar (Dog API style) */}
      <aside
        aria-label="Primary navigation"
        className={cn(
          'fixed md:sticky top-0 left-0 bottom-0 z-40 w-[256px] shrink-0 h-dvh overflow-y-auto bg-[var(--sidebar)] border-r border-[var(--border)] px-5 py-6 flex flex-col justify-between gap-6 transition-transform duration-200 ease-out',
          drawerOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
        )}
      >
        <div>
          <div className="flex items-start justify-between mb-4">
            <button
              type="button"
              onClick={() => navigate('playground')}
              aria-label="LootDrop API home"
              className="bg-transparent border-0 p-0 cursor-pointer rounded-lg"
            >
              <img src="/logo.png" width={56} height={56} alt="LootDrop API chest logo" className="pixel-art size-14 block" />
            </button>
            <div className="hidden md:block">{themeBtn}</div>
          </div>

          <h1 className="m-0 mb-6 text-xl font-bold tracking-tight text-[var(--text)]">
            LootDrop API
          </h1>

          <nav aria-label="Sections" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = view === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  aria-current={active ? 'page' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(item.id);
                  }}
                  className={cn(
                    'flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium no-underline transition-colors duration-150',
                    active
                      ? 'bg-[var(--surface-2)] text-[var(--text)] font-semibold'
                      : 'text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]',
                  )}
                >
                  <span>{item.label}</span>
                </a>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 border-t border-[var(--border)] flex flex-col gap-1">
          <a
            href="https://rayvingianan.r4yv.tech/"
            target="_blank"
            rel="noopener"
            className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-[var(--text)] no-underline hover:bg-[var(--surface-2)] transition-colors duration-150"
          >
            <img src="/portfolio-logo.png" width={18} height={18} alt="" className="size-[18px] object-contain shrink-0" />
            <span>Rayvin Gianan</span>
          </a>

          <a
            href="https://github.com/rayvin04/lootdrop-API"
            target="_blank"
            rel="noopener"
            className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-[var(--text)] no-underline hover:bg-[var(--surface-2)] transition-colors duration-150"
          >
            <GithubIcon className="size-[18px] shrink-0" />
            <span>View on GitHub</span>
          </a>
        </div>
      </aside>

      {/* Main Full-Width Workspace */}
      <main id="main" className="flex-1 min-w-0 px-5 py-6 md:px-8 lg:px-10 lg:py-8">
        {view === 'playground' && <PlaygroundView />}
        {view === 'docs' && <DocsView />}
        {view === 'items' && <ItemTypesView />}
        {view === 'rarities' && <RaritiesView />}
        {view === 'about' && <AboutView />}
      </main>
    </div>
  );
}
