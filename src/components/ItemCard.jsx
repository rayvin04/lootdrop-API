import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { RARITY_COLOR_VAR } from '../lib/constants';
import { cn } from '../lib/cn';

function formatStatName(key) {
  return key.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase());
}

export function ItemCard({ item, loading, className }) {
  const [copiedSeed, setCopiedSeed] = useState(false);

  if (!item) {
    return (
      <div className={cn('rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5', className)}>
        <div className="aspect-square rounded-lg bg-[var(--surface-2)] animate-pulse" />
        <div className="mt-4 h-5 w-3/4 rounded bg-[var(--surface-2)] animate-pulse" />
        <div className="mt-2 h-4 w-1/2 rounded bg-[var(--surface-2)] animate-pulse" />
      </div>
    );
  }

  const rarityColor = RARITY_COLOR_VAR[item.rarity] || 'var(--border)';
  const stats = Object.entries(item.stats || {});

  async function copySeed() {
    try {
      await navigator.clipboard.writeText(item.id);
      setCopiedSeed(true);
      setTimeout(() => setCopiedSeed(false), 1400);
    } catch {}
  }

  return (
    <figure className={cn('m-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 flex flex-col gap-4', className)}>
      <div
        className="aspect-square w-full max-w-[240px] mx-auto rounded-lg bg-[var(--code-bg)] border-2 grid place-items-center transition-colors duration-150"
        style={{ borderColor: rarityColor }}
      >
        <img
          src={item.icon}
          alt={`Pixel-art icon of ${item.name}`}
          width={176}
          height={176}
          className={cn('pixel-art w-4/5 h-auto transition-opacity duration-150', loading && 'opacity-50')}
        />
      </div>

      <figcaption className="flex flex-col gap-3">
        <div>
          <h3 className="m-0 text-base font-semibold leading-snug text-[var(--text)] text-balance">
            {item.name}
          </h3>
          <div className="mt-2 flex flex-wrap items-center gap-1.5 tabular-nums">
            <span
              className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase"
              style={{ borderColor: rarityColor, color: rarityColor }}
            >
              <span className="size-1.5 rounded-full" style={{ backgroundColor: rarityColor }} aria-hidden="true" />
              {item.rarity}
            </span>
            <span className="rounded-full bg-[var(--surface-2)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--muted)] capitalize">
              {item.type}
            </span>
            <span className="rounded-full bg-[var(--surface-2)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--muted)]">
              Lv. {item.level}
            </span>
            <span className="rounded-full bg-[var(--surface-2)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--muted)]">
              {item.value}g
            </span>
          </div>
        </div>

        {stats.length > 0 && (
          <dl className="m-0 grid grid-cols-2 gap-2 pt-2 border-t border-[var(--border)] tabular-nums">
            {stats.map(([k, v]) => (
              <div key={k} className="rounded-lg bg-[var(--code-bg)] border border-[var(--border)] px-3 py-2">
                <dt className="text-[11px] text-[var(--muted)]">{formatStatName(k)}</dt>
                <dd className="m-0 text-sm font-semibold text-[var(--text)]">{v}</dd>
              </div>
            ))}
          </dl>
        )}

        {item.effect && (
          <p className="m-0 text-xs font-medium text-[var(--ok)]">
            {item.effect}
          </p>
        )}

        {item.flavorText && (
          <p className="m-0 text-xs italic text-[var(--muted)] leading-relaxed">
            “{item.flavorText}”
          </p>
        )}

        <div className="pt-2 border-t border-[var(--border)] flex items-center justify-between text-xs text-[var(--muted)]">
          <span>
            Seed <code className="text-[var(--text)]">{item.id}</code>
          </span>
          <button
            type="button"
            onClick={copySeed}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-2)] transition-colors duration-150 cursor-pointer"
          >
            {copiedSeed ? <Check className="size-3 text-[var(--ok)]" aria-hidden="true" /> : <Copy className="size-3" aria-hidden="true" />}
            <span>{copiedSeed ? 'Copied' : 'Copy seed'}</span>
          </button>
        </div>
      </figcaption>
    </figure>
  );
}
