import { useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent } from 'react';
import { cn } from '../../utils/cn';

/**
 * FILTER DROPDOWN — an inline filter: a muted label with a small caret that
 * opens a searchable option list. Books' Home "All Locations" picker
 * (`Common::AutoComplete` over `@zoho/ember-auto-complete`, home.hbs:27-45,
 * auto-complete.scss, layout.scss:3213-3243), exactly:
 *  · the trigger is borderless and fillless — the label in #6C718A and the
 *    10 × 9 `ac-down-open-mini` caret in #838195, 8 after it; open, the caret
 *    turns up and blue. Disabled (any tab but Dashboard) it sits on #F9F9FB
 *    with a not-allowed cursor and opens nothing.
 *  · the panel is ABSOLUTE, under the trigger, 6 below it, at least 220 wide:
 *    it overlays the page and never takes a layout slot (the Home header jumped
 *    when it did). White, 1px #EBEAF2, radius 8, `0 4px 12px #D7D5E2`.
 *  · a "Search" field on top: 34 tall, 30 of padding for its 14 glyph
 *    (#B0ADBD), 1px #EBEAF2 turning #408DFB on focus.
 *  · options: 13 in #4C526C, padding 9 / 8 / 9 / 10, radius 6, 2 apart; the
 *    selected one #E9EBF3 with #21263C text and Books' blue tick; the
 *    highlighted one (pointer or arrow keys) #408DFB with white text. Opening
 *    highlights the selected option.
 *
 * Keyboard: the search field is a combobox over the listbox — arrows move the
 * highlight, Enter picks, Escape closes and returns focus to the trigger.
 */

export interface FilterOption {
  id: string;
  label: string;
}

export interface FilterDropdownProps {
  /** The accessible name of the filter — "Location". */
  label: string;
  options: FilterOption[];
  value: string;
  onChange: (id: string) => void;
  disabled?: boolean;
  searchPlaceholder?: string;
  className?: string;
}

/*  Books' ac-down-open-mini.  */
function Caret({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 512 512" aria-hidden focusable="false" fill="currentColor"
      className={cn('block flex-none w-picker-caret-w h-picker-caret-h',
        open ? 'rotate-180 text-picker-active' : 'text-picker-caret')}>
      <path d="M2.157 159.57c0 13.773 5.401 27.542 16.195 38.02l198.975 192.867c21.411 20.725 55.94 20.725 77.34 0L493.63 197.59c21.508-20.846 21.637-54.778.269-75.773-21.35-20.994-56.104-21.098-77.612-.26L256.004 276.93 95.721 121.562c-21.528-20.833-56.268-20.734-77.637.26C7.472 132.261 2.157 145.923 2.157 159.57z" />
    </svg>
  );
}

export function FilterDropdown({
  label, options, value, onChange, disabled = false, searchPlaceholder = 'Search', className,
}: FilterDropdownProps) {
  const uid = useId();
  const root = useRef<HTMLSpanElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);

  const shown = options.filter((o) => o.label.toLowerCase().includes(query.trim().toLowerCase()));
  const current = options.find((o) => o.id === value) ?? options[0];

  const close = (refocus: boolean) => {
    setOpen(false);
    setQuery('');
    if (refocus) trigger.current?.focus();
  };
  const openList = () => {
    if (disabled) return;
    setActive(Math.max(0, options.findIndex((o) => o.id === value)));
    setOpen(true);
  };
  const pick = (o: FilterOption) => {
    onChange(o.id);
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
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(shown.length - 1, a + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
    else if (e.key === 'Enter') { e.preventDefault(); if (shown[active]) pick(shown[active]); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); }
    else if (e.key === 'Tab') close(false);
  };

  return (
    <span ref={root} className={cn('relative inline-flex', className)}>
      <button
        ref={trigger}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${label}: ${current?.label ?? ''}`}
        onClick={() => (open ? close(false) : openList())}
        className={cn(
          'inline-flex items-center gap-4 p-0 m-0 border-0 rounded-md text-body',
          'text-homehead-muted',
          disabled ? 'bg-picker-disabled cursor-not-allowed' : 'bg-transparent cursor-pointer',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
        )}
      >
        <span className="truncate">{current?.label}</span>
        <Caret open={open} />
      </button>

      {open ? (
        <div className={cn(
          'absolute start-0 top-full z-100 mt-3 min-w-picker box-border',
          'bg-surface-default border border-solid border-picker-edge rounded-lg shadow-picker',
        )}>
          <div className="relative px-2">
            <input
              ref={search}
              type="text"
              role="combobox"
              aria-label={`Search ${label.toLowerCase()}`}
              aria-expanded
              aria-controls={`${uid}-list`}
              aria-autocomplete="list"
              aria-activedescendant={shown[active] ? `${uid}-${shown[active].id}` : undefined}
              placeholder={searchPlaceholder}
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
          <ul
            id={`${uid}-list`}
            role="listbox"
            aria-label={label}
            className="list-none m-0 p-2 max-h-picker-max overflow-y-auto"
          >
            {shown.map((o, i) => {
              const selected = o.id === value;
              const hot = i === active;
              return (
                <li
                  key={o.id}
                  id={`${uid}-${o.id}`}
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
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </span>
  );
}
