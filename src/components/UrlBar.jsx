import { useState } from 'react';
import { Check, Copy, RefreshCw } from 'lucide-react';
import { cn } from '../lib/cn';

/**
 * Dog API–inspired segmented bar: [ URL | Copy | Fetch! ]
 */
export function UrlBar({ url, onFetch, loading = false, fetchLabel = 'Fetch!', className }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  }

  return (
    <div
      role="group"
      aria-label="API endpoint URL"
      className={cn(
        'flex flex-col sm:flex-row items-stretch rounded-lg border border-[var(--border)] bg-[var(--surface-2)] overflow-hidden',
        className,
      )}
    >
      <div className="flex-1 min-w-0 flex items-center px-4 py-2.5 sm:py-0 sm:min-h-[44px] border-b sm:border-b-0 border-[var(--border)]">
        <code className="text-[13.5px] text-[var(--text)] whitespace-nowrap overflow-x-auto block w-full">
          {url}
        </code>
      </div>

      <div className="flex items-stretch shrink-0">
        <button
          type="button"
          onClick={handleCopy}
          className={cn(
            'flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 min-w-[92px] h-10 sm:h-auto px-4 text-sm font-medium sm:border-l border-r sm:border-r-0 border-[var(--border)] bg-[var(--surface-2)] transition-colors duration-150 hover:bg-[var(--surface-hover)] cursor-pointer',
            copied ? 'text-[var(--ok)]' : 'text-[var(--muted)] hover:text-[var(--text)]',
          )}
        >
          {copied ? <Check className="size-3.5" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>

        <button
          type="button"
          onClick={onFetch}
          disabled={loading}
          className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 min-w-[104px] h-10 sm:h-auto px-5 text-sm font-semibold bg-[var(--accent)] text-[var(--accent-fg)] transition-colors duration-150 hover:bg-[var(--accent-hover)] disabled:opacity-65 cursor-pointer disabled:cursor-wait"
        >
          <RefreshCw className={cn('size-3.5', loading && 'animate-spin')} aria-hidden="true" />
          <span>{fetchLabel}</span>
        </button>
      </div>
    </div>
  );
}
