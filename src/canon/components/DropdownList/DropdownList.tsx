import { useRef } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { cn } from '../../utils/cn';

/**
 * DROPDOWN LIST — the rows inside a Books dropdown (zohobooks_web dropdown.scss,
 * layout.scss `.recent-activity-menu`, zb-layout.scss `.quick-search-menu`):
 * 13px rows in #333850, padding 7 10, radius 6, 2 apart. The hovered or
 * keyboard-highlighted row turns #408DFB with white text; a chosen row sits on
 * #E9EBF3 with Books' 12px blue tick 10 from its end.
 *
 * A row may lead with a 14px entity glyph and carry a tag under its label —
 * Recent Activities' "INVOICE" at 8px uppercase, indented 19 to sit under the
 * label past the glyph. `footer` rows stick to the bottom (the search menu's
 * "Advanced Search  Alt + /"): 8 5 8 10, a rule above, #F8F8F8 on hover, an
 * optional shortcut hint on #E9EBF3.
 *
 * Arrow keys, Home and End move between rows; the rows are buttons, so Enter
 * and Space choose. `select` makes them radio items with `aria-checked`.
 */

export interface DropdownListItem {
  id: string;
  label: string;
  /** A 14px glyph before the label — a `currentColor` mark. */
  icon?: ReactNode;
  /** A line under the label, set as Books' 8px uppercase tag. */
  tag?: string;
  /** The chosen row (with `select`). */
  selected?: boolean;
  onSelect: () => void;
}

export interface DropdownListFootItem {
  id: string;
  label: string;
  /** A 14–16px glyph, a mark or an image node. */
  icon?: ReactNode;
  /** A keyboard hint drawn on the right — "Alt + /". */
  hint?: string;
  onSelect: () => void;
}

export interface DropdownListProps {
  /** The group's accessible name. */
  label: string;
  items: DropdownListItem[];
  /** Radio rows with a tick on the chosen one (the search scope list). */
  select?: boolean;
  footer?: DropdownListFootItem[];
  /** Shown instead of the rows when there are none. */
  empty?: ReactNode;
  className?: string;
}

const ROW = cn(
  'group relative flex flex-col items-start w-full box-border m-0 my-1 first:mt-0',
  'py-dropdown-row-y px-5 rounded-md border-0 text-start cursor-pointer',
  'text-body font-regular',
  'hover:bg-dropdown-active hover:text-primary-on-primary',
  'focus-visible:bg-dropdown-active focus-visible:text-primary-on-primary outline-none',
);

export function DropdownList({ label, items, select = false, footer = [], empty, className }: DropdownListProps) {
  const list = useRef<HTMLDivElement>(null);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const rows = [...(list.current?.querySelectorAll<HTMLElement>('[data-zf-dropdown-row]') ?? [])];
    if (!rows.length) return;
    const at = rows.indexOf(document.activeElement as HTMLElement);
    let next = -1;
    if (e.key === 'ArrowDown') next = at < 0 ? 0 : (at + 1) % rows.length;
    else if (e.key === 'ArrowUp') next = at <= 0 ? rows.length - 1 : at - 1;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = rows.length - 1;
    if (next < 0) return;
    e.preventDefault();
    rows[next].focus();
  };

  return (
    <div
      ref={list}
      role="menu"
      aria-label={label}
      onKeyDown={onKeyDown}
      className={cn('flex flex-col min-w-0', className)}
    >
      {items.length === 0 && empty ? empty : null}
      {items.map((it) => (
        <button
          key={it.id}
          type="button"
          role={select ? 'menuitemradio' : 'menuitem'}
          aria-checked={select ? Boolean(it.selected) : undefined}
          data-zf-dropdown-row
          onClick={it.onSelect}
          className={cn(ROW, select && 'pe-15',
            it.selected ? 'bg-dropdown-selected text-dropdown-selected-text' : 'bg-transparent text-dropdown-text')}
        >
          <span className="flex items-center gap-2 max-w-full min-w-0">
            {it.icon ? (
              <span aria-hidden
                className="grid flex-none place-items-center size-icon-sm text-dropdown-tick group-hover:text-primary-on-primary group-focus-visible:text-primary-on-primary">
                {it.icon}
              </span>
            ) : null}
            <span className="truncate">{it.label}</span>
          </span>
          {it.tag ? (
            <span className={cn(
              'block max-w-full truncate ms-dropdown-tag-indent text-micro uppercase',
              'text-dropdown-tag group-hover:text-primary-on-primary group-focus-visible:text-primary-on-primary',
            )}>
              {it.tag}
            </span>
          ) : null}
          {select && it.selected ? (
            //  Books' `selected-option` tick, path for path.
            <svg viewBox="0 0 365.93 274.82" aria-hidden focusable="false" fill="currentColor"
              className="absolute end-5 top-1/2 -translate-y-1/2 size-icon-xs text-dropdown-tick group-hover:text-primary-on-primary group-focus-visible:text-primary-on-primary">
              <path d="M130.88 274.82c-10.23 0-20.46-3.9-28.26-11.7L11.74 172.37c-15.63-15.61-15.65-40.94-.04-56.57 15.61-15.63 40.94-15.65 56.57-.04l62.61 62.53L297.67 11.7c15.63-15.61 40.96-15.6 56.57.03 15.61 15.63 15.6 40.96-.03 56.57l-195.06 194.82c-7.81 7.8-18.04 11.7-28.27 11.7Z" />
            </svg>
          ) : null}
        </button>
      ))}
      {footer.length > 0 ? (
        <div className="sticky -bottom-2 -mx-2 -mb-2 mt-1 bg-surface-default">
          {footer.map((f) => (
            <button
              key={f.id}
              type="button"
              role="menuitem"
              data-zf-dropdown-row
              onClick={f.onSelect}
              className={cn(
                'flex items-center gap-2 w-full box-border m-0 py-4 ps-5 pe-dropdown-foot-end',
                'border-0 border-t border-solid border-dropdown-border rounded-none bg-surface-default',
                'text-start text-body text-text-default cursor-pointer',
                'hover:bg-dropdown-foot-hover focus-visible:bg-dropdown-foot-hover outline-none',
              )}
            >
              {f.icon ? (
                <span aria-hidden className="grid flex-none place-items-center size-icon-sm text-dropdown-tick">{f.icon}</span>
              ) : null}
              <span className="flex-1 min-w-0 truncate">{f.label}</span>
              {f.hint ? (
                <span className="flex-none py-dropdown-hint-y px-dropdown-hint-x rounded-md bg-dropdown-selected text-dropdown-selected-text">
                  {f.hint}
                </span>
              ) : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
