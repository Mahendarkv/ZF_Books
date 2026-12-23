import { useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent } from 'react';
import { cn } from '../../utils/cn';
import { Icon } from '../../icons';

/**
 * TOKEN SELECT — Books' multi-select (`Common::MultiAutocomplete`), exactly:
 * a 34px field with a 1px #EBEAF2 border (#408DFB while focused) holding each
 * chosen option as a chip with its ×, then a text input that filters a list
 * overlaying the page — options grouped under small uppercase labels ("Users"),
 * 13px rows in #4C526C turning #408DFB / white when highlighted.
 *
 * Keyboard: the input is a combobox over a multi-select listbox — arrows move,
 * Enter adds, Backspace in an empty input removes the last chip, Escape closes.
 * Chosen options leave the list.
 */

export interface TokenOption {
  value: string;
  label: string;
  /** A second muted line — a user's email. */
  description?: string;
  /** The group heading the option sits under. */
  group?: string;
}

export interface TokenSelectProps {
  options: TokenOption[];
  value: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  id?: string;
  ariaLabel?: string;
  ariaLabelledby?: string;
  invalid?: boolean;
  disabled?: boolean;
  /** No border of its own — for a field joined into a larger bordered row. */
  bare?: boolean;
  /**
   * Sits inside a sentence: a dashed underline instead of a box, the chips on
   * it and a caret at its end, so the blank reads as something to pick from.
   * The input is read-only there — there is no room to type a filter.
   */
  inline?: boolean;
  className?: string;
}

const X = 'M318.9 243.3 457 105.2c13.7-13.7 13.7-36 0-49.7l-.5-.5c-13.7-13.7-36-13.7-49.7 0L268.7 193.1c-6.9 6.9-18.2 6.9-25.1 0L105.2 55c-13.7-13.7-36-13.7-49.7 0l-.5.5c-13.7 13.7-13.7 36 0 49.7l138.1 138.1c6.9 6.9 6.9 18.2 0 25.1L55 406.8c-13.7 13.7-13.7 36 0 49.7l.5.5c13.7 13.7 36 13.7 49.7 0l138.1-138.1c6.9-6.9 18.2-6.9 25.1 0L406.5 457c13.7 13.7 36 13.7 49.7 0l.5-.5c13.7-13.7 13.7-36 0-49.7L318.6 268.7c-6.6-7.4-6.6-18.3.3-25.4z';

export function TokenSelect({
  options, value, onChange, placeholder, id, ariaLabel, ariaLabelledby, invalid = false, disabled = false, bare = false, inline = false, className,
}: TokenSelectProps) {
  const uid = useId();
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);

  const q = query.trim().toLowerCase();
  const rows = options.filter((o) => !value.includes(o.value)
    && (!q || o.label.toLowerCase().includes(q) || (o.description ?? '').toLowerCase().includes(q)));

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e: PointerEvent) => { if (root.current && !root.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  const add = (v: string) => { onChange([...value, v]); setQuery(''); setActive(0); input.current?.focus(); };
  const remove = (v: string) => onChange(value.filter((x) => x !== v));

  const onKey = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setActive((a) => Math.min(rows.length - 1, a + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
    else if (e.key === 'Enter') { if (open && rows[active]) { e.preventDefault(); add(rows[active].value); } }
    else if (e.key === 'Escape') { if (open) { e.preventDefault(); e.stopPropagation(); setOpen(false); } }
    else if (e.key === 'Backspace' && !query && value.length) remove(value[value.length - 1]);
  };

  let lastGroup: string | undefined;
  return (
    <div ref={root} className={cn('relative', inline ? 'inline-block align-middle max-w-full' : 'w-full', className)}>
      <div
        onClick={() => { if (!disabled) { input.current?.focus(); setOpen(true); } }}
        className={cn(
          'flex flex-wrap items-center gap-bs-1 box-border overflow-y-auto',
          inline
            ? 'min-h-0 px-0 py-0 border-0 border-b border-dashed border-text-secondary rounded-none cursor-pointer focus-within:border-picker-active'
            : 'min-h-picker-field max-h-token-max px-bs-2 py-bs-1 bg-surface-default cursor-text',
          inline ? '' : bare ? 'border-0' : cn('border border-solid rounded-md',
            invalid ? 'border-danger-default' : 'border-picker-edge focus-within:border-picker-active'),
          disabled && 'opacity-60 cursor-not-allowed',
        )}
      >
        {value.map((v) => {
          const o = options.find((x) => x.value === v);
          const label = o?.label ?? v;
          return (
            <span key={v} className="inline-flex items-center gap-bs-2 max-w-full py-px ps-bs-2 pe-bs-1 rounded-sm bg-reports-head-band border border-solid border-reports-rule text-body text-text-default">
              <span className="min-w-0 truncate">{label}</span>
              <button
                type="button"
                disabled={disabled}
                onClick={(e) => { e.stopPropagation(); remove(v); }}
                aria-label={`Remove ${label}`}
                className="grid flex-none place-items-center p-0 border-0 bg-transparent cursor-pointer text-reports-head-text rounded-sm focus-visible:outline-2 focus-visible:outline-focus-ring"
              >
                <svg viewBox="0 0 512 512" aria-hidden focusable="false" fill="currentColor" className="block size-4"><path d={X} /></svg>
              </button>
            </span>
          );
        })}
        <input
          ref={input}
          id={id}
          type="text"
          role="combobox"
          disabled={disabled}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledby}
          aria-invalid={invalid || undefined}
          aria-expanded={open}
          aria-controls={`${uid}-list`}
          aria-autocomplete="list"
          aria-activedescendant={open && rows[active] ? `${uid}-${rows[active].value}` : undefined}
          placeholder={value.length ? undefined : placeholder}
          readOnly={inline}
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => { setQuery(e.target.value); setActive(0); setOpen(true); }}
          onKeyDown={onKey}
          className={cn(
            'h-8 p-0 m-0 border-0 outline-none bg-transparent text-body text-text-default placeholder:text-picker-caret',
            inline ? cn('flex-none', value.length ? 'w-1 cursor-pointer' : 'w-20 cursor-pointer') : 'flex-1 min-w-reports-select',
          )}
        />
        {inline ? <Icon name="chevron-down" size="xs" tone="muted" /> : null}
      </div>

      {open && !disabled ? (
        <ul
          id={`${uid}-list`}
          role="listbox"
          aria-multiselectable
          aria-label={ariaLabel ?? placeholder}
          className={cn(
            'absolute start-0 top-full z-100 mt-1 list-none m-0 p-2 max-h-picker-max overflow-y-auto box-border',
            'bg-surface-default border border-solid border-picker-edge rounded-lg shadow-picker',
            inline ? 'end-auto w-max min-w-reports-select' : 'end-0',
          )}
        >
          {rows.length ? rows.map((o, i) => {
            const head = o.group && o.group !== lastGroup ? o.group : null;
            lastGroup = o.group;
            return (
              <li key={o.value} role="presentation">
                {head ? <p className="m-0 px-bs-3 pt-bs-2 pb-bs-1 text-body-sm uppercase text-reports-head-text">{head}</p> : null}
                <div
                  id={`${uid}-${o.value}`}
                  role="option"
                  aria-selected={false}
                  onPointerEnter={() => setActive(i)}
                  onClick={() => add(o.value)}
                  className={cn(
                    'py-picker-item ps-5 pe-4 rounded-md cursor-pointer text-body leading-books-option',
                    i === active ? 'bg-picker-active text-primary-on-primary' : 'text-picker-text',
                  )}
                >
                  <span className="block truncate">{o.label}</span>
                  {o.description ? (
                    <span className={cn('block truncate text-body-sm', i === active ? 'text-primary-on-primary' : 'text-reports-head-text')}>{o.description}</span>
                  ) : null}
                </div>
              </li>
            );
          }) : (
            <li role="presentation" className="px-bs-3 py-bs-2 text-body text-reports-head-text">No results found</li>
          )}
        </ul>
      ) : null}
    </div>
  );
}
