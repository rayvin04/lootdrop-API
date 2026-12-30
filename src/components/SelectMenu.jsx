import * as Select from '@radix-ui/react-select';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '../lib/cn';

/**
 * Custom accessible dropdown built on Radix Select.
 * Supports optional leading dotColor (for rarities) or iconSrc (for item types).
 */
export function SelectMenu({ label, value, onValueChange, options, className, ariaLabel }) {
  const current = options.find((o) => o.value === value);

  return (
    <div className={cn('inline-flex items-center gap-2', className)}>
      {label && (
        <span className="text-xs font-medium text-[var(--muted)] select-none">{label}</span>
      )}
      <Select.Root value={value} onValueChange={onValueChange}>
        <Select.Trigger
          aria-label={ariaLabel || label}
          className="inline-flex h-9 min-w-[144px] items-center justify-between gap-2.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm font-medium text-[var(--text)] transition-colors duration-150 hover:border-[var(--border-strong)] hover:bg-[var(--surface-2)] data-[state=open]:border-[var(--accent)] cursor-pointer outline-none"
        >
          <span className="inline-flex items-center gap-2 truncate">
            {current?.dotColor && (
              <span
                className="size-2 shrink-0 rounded-full"
                style={{ backgroundColor: current.dotColor }}
                aria-hidden="true"
              />
            )}
            {current?.iconSrc && (
              <img
                src={current.iconSrc}
                alt=""
                width={16}
                height={16}
                className="pixel-art size-4 shrink-0"
              />
            )}
            <Select.Value />
          </span>
          <Select.Icon className="text-[var(--muted)]">
            <ChevronDown className="size-4" aria-hidden="true" />
          </Select.Icon>
        </Select.Trigger>

        <Select.Portal>
          <Select.Content
            position="popper"
            sideOffset={6}
            align="start"
            className="z-50 min-w-[var(--radix-select-trigger-width)] max-h-72 overflow-hidden rounded-lg border border-[var(--border-strong)] bg-[var(--sidebar)] p-1 shadow-xl"
          >
            <Select.Viewport className="flex flex-col gap-0.5">
              {options.map((opt) => (
                <Select.Item
                  key={opt.value}
                  value={opt.value}
                  className="relative flex items-center justify-between gap-3 rounded-md py-1.5 pl-2.5 pr-8 text-sm font-medium text-[var(--text)] select-none cursor-pointer outline-none transition-colors duration-100 data-[highlighted]:bg-[var(--surface-hover)] data-[state=checked]:text-[var(--text)]"
                >
                  <span className="inline-flex items-center gap-2 truncate">
                    {opt.dotColor && (
                      <span
                        className="size-2 shrink-0 rounded-full"
                        style={{ backgroundColor: opt.dotColor }}
                        aria-hidden="true"
                      />
                    )}
                    {opt.iconSrc && (
                      <img
                        src={opt.iconSrc}
                        alt=""
                        width={16}
                        height={16}
                        className="pixel-art size-4 shrink-0"
                      />
                    )}
                    <Select.ItemText>{opt.label}</Select.ItemText>
                  </span>
                  <Select.ItemIndicator className="absolute right-2 text-[var(--accent)]">
                    <Check className="size-3.5" aria-hidden="true" />
                  </Select.ItemIndicator>
                </Select.Item>
              ))}
            </Select.Viewport>
          </Select.Content>
        </Select.Portal>
      </Select.Root>
    </div>
  );
}
