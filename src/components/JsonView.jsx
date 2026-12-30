import { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { cn } from '../lib/cn';

function escapeHtml(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
}

function highlightJson(data) {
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

export function JsonView({ data, rawText, title = 'JSON', maxHeight = 'max-h-[460px]', className, headerRight }) {
  const [copied, setCopied] = useState(false);

  const text = useMemo(() => {
    if (rawText !== undefined) return rawText;
    if (data === undefined || data === null) return '';
    return JSON.stringify(data, null, 2);
  }, [data, rawText]);

  const highlighted = useMemo(() => {
    if (rawText !== undefined || data === undefined || data === null) return null;
    return highlightJson(data);
  }, [data, rawText]);

  async function handleCopy() {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {}
  }

  return (
    <div className={cn('min-w-0 rounded-xl border border-[var(--border)] bg-[var(--code-bg)] overflow-hidden flex flex-col', className)}>
      <div className="flex items-center justify-between gap-2 px-3.5 py-2 border-b border-[var(--border)] bg-[var(--surface)]">
        <span className="text-xs font-medium text-[var(--muted)]">{title}</span>
        <div className="flex items-center gap-2">
          {headerRight}
          <button
            type="button"
            onClick={handleCopy}
            disabled={!text}
            className={cn(
              'inline-flex items-center gap-1 rounded-md border border-[var(--border)] px-2.5 py-1 text-xs font-medium transition-colors duration-150 hover:bg-[var(--surface-2)] cursor-pointer disabled:opacity-50',
              copied ? 'border-[var(--ok)] text-[var(--ok)]' : 'text-[var(--muted)] hover:text-[var(--text)]',
            )}
          >
            {copied ? <Check className="size-3" aria-hidden="true" /> : <Copy className="size-3" aria-hidden="true" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>

      <pre className={cn('m-0 p-4 overflow-auto text-[13px] leading-relaxed font-mono flex-1', maxHeight)} tabIndex={0}>
        {highlighted ? (
          <code dangerouslySetInnerHTML={{ __html: highlighted }} />
        ) : (
          <code className="text-[var(--text)]">{text || 'Loading…'}</code>
        )}
      </pre>
    </div>
  );
}
