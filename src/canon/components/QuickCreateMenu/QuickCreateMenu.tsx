import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

/**
 * QUICK CREATE MENU — Books' "+" menu (zohobooks_web topband-quick-create.hbs,
 * quick-create-element.hbs, layout.scss `.multi-col-dropdown`,
 * `.quick-add-menu`): sections side by side, each headed by a 12px uppercase
 * title with its 12px glyph in #6C718A (padding 21 15 15); under it the
 * section's items in a grid of at most 12 rows that flows into further columns,
 * 5 apart. Each item is a 200-wide link, padding 5 18, black, led by Books'
 * thin plus in #B0ADBD that turns #408DFB on hover.
 *
 * Wider than the window and it scrolls sideways, capped at 1040
 * (`.dropdown-menu-center`). Render it inside a `Popover width="auto"`.
 */

export interface QuickCreateItem {
  id: string;
  label: string;
  onSelect: () => void;
}

export interface QuickCreateSection {
  id: string;
  label: string;
  /** Books' section glyph, a 12px `currentColor` mark. */
  icon: ReactNode;
  items: QuickCreateItem[];
}

export interface QuickCreateMenuProps {
  sections: QuickCreateSection[];
  /** Names the whole list. */
  label?: string;
  className?: string;
}

export function QuickCreateMenu({ sections, label = 'Quick Create', className }: QuickCreateMenuProps) {
  return (
    <ul aria-label={label} className={cn('m-0 p-0 list-none flex items-start whitespace-nowrap', className)}>
      {sections.map((s) => (
        <li key={s.id} className="flex flex-col flex-none">
          <h3 id={`zf-qc-${s.id}`} className={cn(
            'm-0 flex items-center gap-2 pt-qc-head-top pb-qc-head-pad px-qc-head-pad',
            'text-body-sm font-medium uppercase text-quickcreate-header',
          )}>
            <span aria-hidden className="grid flex-none place-items-center size-icon-xs">{s.icon}</span>
            {s.label}
          </h3>
          <ul aria-labelledby={`zf-qc-${s.id}`}
            className="m-0 p-0 list-none grid grid-flow-col grid-rows-quick-create gap-y-qc-item-y">
            {s.items.map((it) => (
              <li key={it.id}>
                <button
                  type="button"
                  title={it.label}
                  onClick={it.onSelect}
                  className={cn(
                    'group flex items-center gap-2 w-qc-item box-border m-0 py-qc-item-y px-qc-item-x',
                    'border-0 bg-transparent rounded-sm text-start cursor-pointer',
                    'text-body font-regular text-quickcreate-text',
                    'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring',
                  )}
                >
                  {/*  Books' `plus-circled-filled-thin`, 14px. */}
                  <svg viewBox="0 0 512 512" aria-hidden focusable="false" fill="currentColor"
                    className={cn('block flex-none size-icon-sm text-quickcreate-plus',
                      'transition-colors duration-300 motion-reduce:transition-none',
                      'group-hover:text-quickcreate-plus-hover group-focus-visible:text-quickcreate-plus-hover')}>
                    <path d="M255.8 40.8c-118.9 0-215.4 96.5-215.4 215.4s96.5 215.4 215.4 215.4 215.4-96.4 215.4-215.4S374.7 40.8 255.8 40.8zm94.5 237h-72.9v72.9c-.3 11.9-10.1 21.4-22.1 21.2-11.6-.2-20.9-9.6-21.2-21.2v-72.9h-72.9c-11.9 0-21.6-9.7-21.6-21.6s9.7-21.6 21.6-21.6h72.9v-72.9c.3-11.9 10.1-21.4 22.1-21.2 11.6.2 20.9 9.6 21.2 21.2v72.9h72.9c11.9 0 21.6 9.7 21.6 21.6 0 12-9.7 21.6-21.6 21.6z" />
                  </svg>
                  <span className="min-w-0 truncate">{it.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}
