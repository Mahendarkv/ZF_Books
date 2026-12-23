import { useId } from 'react';
import type { KeyboardEvent } from 'react';
import { cn } from '../../utils/cn';
import { BooksGlyph } from '../../icons/books';

/**
 * CHOICE BAND — a row of side-by-side choices drawn as Books' "pricebook
 * bands" (zohobooks_web templates/inventory/pricebooks/new.hbs "Price List
 * Type", settings.scss `.pricebooks-form .pricebook-band` and
 * `.pricing-apply-type-selector`), exactly: each band is #F9F9FB with a 1px
 * #EBEAF2 border, radius 10, padding 8 (10 / 15 inline), its border turning
 * #408DFB on hover; Books' 18px `tick-circled-filled` leads it in #D7D5E2 and
 * turns #2762D9 when the band is chosen; a 13px title over a 12px muted line.
 *
 * One choice at a time — a radiogroup with arrow-key movement. `disabled`
 * locks it (Books locks the type once a price list exists) and shows Books'
 * not-allowed cursor.
 */

export interface ChoiceBandOption {
  value: string;
  title: string;
  description?: string;
}

export interface ChoiceBandProps {
  /** The group's accessible name — "Price List Type". */
  label: string;
  options: ChoiceBandOption[];
  value: string;
  onChange: (next: string) => void;
  disabled?: boolean;
  className?: string;
}

export function ChoiceBand({ label, options, value, onChange, disabled = false, className }: ChoiceBandProps) {
  const uid = useId();
  const move = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!d || disabled) return;
    e.preventDefault();
    const next = options[(i + d + options.length) % options.length];
    onChange(next.value);
    document.getElementById(`${uid}-${next.value}`)?.focus();
  };
  return (
    <div role="radiogroup" aria-label={label} aria-disabled={disabled || undefined} className={cn('flex flex-wrap gap-bs-4', className)}>
      {options.map((o, i) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            id={`${uid}-${o.value}`}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            disabled={disabled}
            onClick={() => onChange(o.value)}
            onKeyDown={(e) => move(e, i)}
            className={cn(
              'inline-flex items-center gap-bs-2 m-0 py-4 ps-bs-3 pe-bs-4 box-border text-start',
              'rounded-xlg border border-solid border-stock-band-edge bg-stock-band',
              'transition-colors duration-150 motion-reduce:transition-none',
              disabled ? 'cursor-not-allowed' : 'cursor-pointer hover:border-stock-band-hover',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
            )}
          >
            <span aria-hidden className={cn('block flex-none size-books-icon-lg', on ? 'text-stock-band-tick-on' : 'text-stock-band-tick')}>
              <BooksGlyph name="tick-circled" className="size-full" />
            </span>
            <span className="flex flex-col">
              <span className="text-body text-text-default">{o.title}</span>
              {o.description ? <span className="text-body-sm text-text-secondary">{o.description}</span> : null}
            </span>
          </button>
        );
      })}
    </div>
  );
}
