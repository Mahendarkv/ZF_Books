import { useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent } from 'react';
import { cn } from '../../utils/cn';

/**
 * COMBO SELECT — Books' form select (`Common::AutoComplete` /
 * `Common::TypeAhead` over `@zoho/ember-auto-complete`, as the Organization
 * Profile uses it for Industry, Base Currency, Fiscal Year, Language, Time Zone
 * and Date Format), exactly:
 *  · the trigger is a `.form-control`: 34 tall, 1px #D7D5E2, radius 6, the
 *    value in #212529 (or "Select" in #838195), Books' 10 × 9
 *    `ac-down-open-mini` caret in #838195 that turns up and blue while open;
 *    focus is the #408DFB border and 3px glow; disabled is #F9F9FB.
 *  · the list drops 6 below, as wide as the field and never under 220: white,
 *    1px #EBEAF2, radius 8, `0 4px 12px #D7D5E2`; a "Search" field on top;
 *    options 13 in #4C526C, the chosen one #E9EBF3 with Books' blue tick, the
 *    highlighted one #408DFB with white text; group labels as Books' small
 *    uppercase rows.
 *  · `creatable` is Books' TypeAhead: text typed into the search that matches
 *    nothing is offered as its own row, so the user can keep their own value
 *    (Industry: "you can input your own"). `clearable` adds Books' ✕.
 *
 * The panel is absolute: it overlays the form and never moves it (`inline`
 * renders it in flow, for fields inside a scrolling overlay). Keyboard:
 * the search field is a combobox over the listbox.
 */

export interface ComboOption {
  value: string;
  label: string;
  /** Options sharing a group sit under its label, in the order given. */
  group?: string;
}

export interface ComboSelectProps {
  options: ComboOption[];
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  disabled?: boolean;
  invalid?: boolean;
  /** Books' TypeAhead: keep text that matches no option as the value. */
  creatable?: boolean;
  clearable?: boolean;
  /**
   * Render the list IN FLOW under the field instead of overlaying. For a field
   * inside a popover or dialog whose body scrolls — an overlaying list would be
   * clipped by it, and a portalled one would read as a click outside it.
   */
  inline?: boolean;
  id?: string;
  ariaLabel?: string;
  ariaLabelledby?: string;
  required?: boolean;
  className?: string;
}

function Caret({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 512 512" aria-hidden focusable="false" fill="currentColor"
      className={cn('block flex-none w-picker-caret-w h-picker-caret-h transition-transform duration-150 motion-reduce:transition-none',
        open ? 'rotate-180 text-picker-active' : 'text-pref-placeholder')}>
      <path d="M2.157 159.57c0 13.773 5.401 27.542 16.195 38.02l198.975 192.867c21.411 20.725 55.94 20.725 77.34 0L493.63 197.59c21.508-20.846 21.637-54.778.269-75.773-21.35-20.994-56.104-21.098-77.612-.26L256.004 276.93 95.721 121.562c-21.528-20.833-56.268-20.734-77.637.26C7.472 132.261 2.157 145.923 2.157 159.57z" />
    </svg>
  );
}

export function ComboSelect({
  options, value, onChange, placeholder = 'Select', disabled = false, invalid = false,
  creatable = false, clearable = false, inline = false, id, ariaLabel, ariaLabelledby, required, className,
}: ComboSelectProps) {
  const uid = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);

  const q = query.trim().toLowerCase();
  const matches = options.filter((o) => o.label.toLowerCase().includes(q));
  const exact = options.some((o) => o.label.toLowerCase() === q);
  const rows: ComboOption[] = creatable && q && !exact ? [{ value: query.trim(), label: query.trim() }, ...matches] : matches;
  const current = options.find((o) => o.value === value);
  const shown = current?.label ?? (creatable && value ? value : '');

  const close = (refocus: boolean) => {
    setOpen(false);
    setQuery('');
    if (refocus) trigger.current?.focus();
  };
  const openList = () => {
    if (disabled) return;
    setActive(Math.max(0, options.findIndex((o) => o.value === value)));
    setOpen(true);
  };
  const pick = (o: ComboOption) => {
    onChange(o.value);
    close(true);
  };

  useEffect(() => {
    if (!open) return undefined;
    search.current?.focus();
    const onDown = (e: PointerEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) close(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  const onKey = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(rows.length - 1, a + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
    else if (e.key === 'Enter') { e.preventDefault(); if (rows[active]) pick(rows[active]); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); }
    else if (e.key === 'Tab') close(false);
  };

  return (
    <div ref={root} className={cn('relative w-full', className)}>
      <button
        ref={trigger}
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel ? `${ariaLabel}: ${shown || placeholder}` : undefined}
        aria-labelledby={ariaLabelledby ? `${ariaLabelledby} ${uid}-value` : undefined}
        aria-required={required || undefined}
        aria-invalid={invalid || undefined}
        onClick={() => (open ? close(false) : openList())}
        className={cn(
          'flex items-center gap-4 box-border w-full h-control m-0 ps-4 pe-5 text-start',
          'border border-solid rounded-md outline-none text-body leading-books transition-shadow motion-reduce:transition-none',
          disabled ? 'bg-pref-disabled border-pref-edge cursor-default'
            : invalid ? 'bg-surface-default border-pref-invalid cursor-pointer focus-visible:shadow-pref-invalid'
              : open ? 'bg-surface-default border-pref-focus shadow-pref-focus cursor-pointer'
                : 'bg-surface-default border-pref-edge cursor-pointer focus-visible:border-pref-focus focus-visible:shadow-pref-focus',
        )}
      >
        <span id={`${uid}-value`} className={cn('flex-1 min-w-0 truncate', shown ? 'text-pref-ink' : 'text-pref-placeholder')}>
          {shown || placeholder}
        </span>
        <Caret open={open} />
      </button>
      {clearable && shown && !disabled ? (
        <button
          type="button"
          aria-label="Clear"
          onClick={() => onChange('')}
          className={cn(
            'absolute top-0 bottom-0 end-10 my-auto grid place-items-center size-8 p-0 m-0 border-0 bg-transparent cursor-pointer',
            'text-pref-placeholder hover:text-pref-invalid rounded-sm',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
          )}
        >
          <svg viewBox="0 0 512 512" aria-hidden focusable="false" fill="currentColor" className="block size-5">
            <path d="M318.9 243.3 457 105.2c13.7-13.7 13.7-36 0-49.7l-.5-.5c-13.7-13.7-36-13.7-49.7 0L268.7 193.1c-6.9 6.9-18.2 6.9-25.1 0L105.2 55c-13.7-13.7-36-13.7-49.7 0l-.5.5c-13.7 13.7-13.7 36 0 49.7l138.1 138.1c6.9 6.9 6.9 18.2 0 25.1L55 406.8c-13.7 13.7-13.7 36 0 49.7l.5.5c13.7 13.7 36 13.7 49.7 0l138.1-138.1c6.9-6.9 18.2-6.9 25.1 0L406.5 457c13.7 13.7 36 13.7 49.7 0l.5-.5c13.7-13.7 13.7-36 0-49.7L318.6 268.7c-6.6-7.4-6.6-18.3.3-25.4z" />
          </svg>
        </button>
      ) : null}

      {open ? (
        <div className={cn(
          inline ? 'relative mt-3 w-full' : 'absolute start-0 top-full z-100 mt-3 w-full min-w-picker',
          'box-border bg-surface-default border border-solid border-picker-edge rounded-lg shadow-picker',
        )}>
          <div className="relative px-2">
            <input
              ref={search}
              type="text"
              role="combobox"
              aria-label="Search"
              aria-expanded
              aria-controls={`${uid}-list`}
              aria-autocomplete="list"
              aria-activedescendant={rows[active] ? `${uid}-o${active}` : undefined}
              placeholder="Search"
              value={query}
              onChange={(e) => { setQuery(e.target.value); setActive(0); }}
              onKeyDown={onKey}
              className={cn(
                'block box-border w-full h-picker-field mt-2 ps-15 pe-4',
                'border border-solid border-picker-edge rounded-md bg-surface-default',
                'text-body text-picker-selected-text placeholder:text-picker-caret',
                'outline-none focus:border-picker-active',
              )}
            />
            <svg viewBox="0 0 512 512" aria-hidden focusable="false" fill="currentColor"
              className="absolute top-picker-glyph start-picker-glyph block size-icon-sm text-picker-glyph pointer-events-none">
              <path d="M455 455a25 25 0 0 1-35.4 0l-81.3-81.2a32.2 32.2 0 0 1-.9-44.7 137 137 0 0 0-101-229.5h-.5a136 136 0 0 0-97 40.9 137.3 137.3 0 0 0 .6 192.7 136.4 136.4 0 0 0 139.2 33.6 25 25 0 0 1 15.3 47.6 187 187 0 0 1-190-46 187.5 187.5 0 0 1-.8-263 185.6 185.6 0 0 1 132.5-55.8h.8A187 187 0 0 1 385 350l69.9 69.8a25 25 0 0 1 0 35.4Z" />
            </svg>
          </div>
          <ul id={`${uid}-list`} role="listbox" aria-label={ariaLabel ?? 'Options'} className="list-none m-0 p-2 max-h-picker-max overflow-y-auto">
            {rows.length === 0 ? (
              <li role="presentation" className="py-picker-item ps-5 text-body text-pref-muted">No results found</li>
            ) : null}
            {rows.map((o, i) => {
              const selected = o.value === value;
              const hot = i === active;
              const header = o.group && (i === 0 || rows[i - 1].group !== o.group) ? o.group : null;
              return [
                header ? (
                  <li key={`g-${header}`} role="presentation" className="pt-4 pb-2 ps-5 text-label font-medium uppercase text-pref-muted">
                    {header}
                  </li>
                ) : null,
                <li
                  key={`${o.group ?? ''}-${o.value}`}
                  id={`${uid}-o${i}`}
                  role="option"
                  aria-selected={selected}
                  onPointerEnter={() => setActive(i)}
                  onClick={() => pick(o)}
                  className={cn(
                    'flex items-center justify-between gap-4 py-picker-item ps-5 rounded-md cursor-pointer',
                    'my-1 first:mt-0 last:mb-0 text-body leading-books-option',
                    hot ? 'bg-picker-active text-primary-on-primary'
                      : selected ? 'bg-picker-selected text-picker-selected-text'
                        : 'text-picker-text',
                  )}
                >
                  <span className="min-w-0 truncate py-1 pe-4">{o.label}</span>
                  {selected ? (
                    <svg viewBox="0 0 365.93 274.82" aria-hidden focusable="false" fill="currentColor"
                      className={cn('block flex-none size-5 me-4', hot ? 'text-primary-on-primary' : 'text-picker-active')}>
                      <path d="M130.88 274.82c-10.23 0-20.46-3.9-28.26-11.7L11.74 172.37c-15.63-15.61-15.65-40.94-.04-56.57 15.61-15.63 40.94-15.65 56.57-.04l62.61 62.53L297.67 11.7c15.63-15.61 40.96-15.6 56.57.03 15.61 15.63 15.6 40.96-.03 56.57l-195.06 194.82c-7.81 7.8-18.04 11.7-28.27 11.7Z" />
                    </svg>
                  ) : null}
                </li>,
              ];
            })}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
