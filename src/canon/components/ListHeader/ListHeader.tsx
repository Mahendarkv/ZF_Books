import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { Text } from '../../primitives';
import { BooksGlyph } from '../../icons/books';
import { Checkbox } from '../Checkbox/Checkbox';
import { DropdownList } from '../DropdownList/DropdownList';
import { Popover } from '../Popover/Popover';

/**
 * LIST HEADER — the band above a Books module list (zohobooks_web
 * common/list/entity-header-section.hbs, list-view-select.hbs,
 * bulk-action-header.hbs, zb-layout.scss `.modern-ba-header`):
 *  · the view picker — the current view as the page title, 18 semibold in
 *    #212529, with Books' blue caret (`fill-dropdown-blue`); it opens the view
 *    list (the chosen view ticked) with "+ New Custom View" at its foot;
 *  · `actions` on the right — "+ New", the ⋯ menu;
 *  · while records are selected the band becomes Books' bulk header instead:
 *    a raised strip (radius 8, Books' three-layer shadow, sliding up) with a
 *    select-all box, the bulk actions, a rule, the count in a 28 #EBF3FE disc
 *    + "Selected", and "esc ✕" on the right. Escape clears the selection.
 */

export interface ListView {
  id: string;
  label: string;
}

export interface ListHeaderProps {
  views: ListView[];
  view: string;
  onViewChange: (id: string) => void;
  /** "+ New Custom View" — the view list's footer. */
  onNewView?: () => void;
  /** The right-hand controls. */
  actions?: ReactNode;
  bulk?: {
    count: number;
    allSelected: boolean;
    onToggleAll: () => void;
    onClear: () => void;
    /** The bulk buttons and the ⋯ menu. */
    actions: ReactNode;
  };
  /** The narrow list beside an open record: the title at 16, no gutters to spare. */
  compact?: boolean;
  className?: string;
}

const PLUS = 'M256 15C122.9 15 15 122.9 15 256s107.9 241 241 241 241-107.9 241-241S389.1 15 256 15zm122 263H278v100c0 12.2-9.8 22-22 22s-22-9.8-22-22V278H134c-12.2 0-22-9.8-22-22s9.8-22 22-22h100V134c0-12.2 9.8-22 22-22s22 9.8 22 22v100h100c12.2 0 22 9.8 22 22s-9.8 22-22 22z';

export function ListHeader({ views, view, onViewChange, onNewView, actions, bulk, compact = false, className }: ListHeaderProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const current = views.find((v) => v.id === view) ?? views[0];
  const bulkOn = Boolean(bulk && bulk.count > 0);

  useEffect(() => {
    if (!bulkOn || !bulk) return undefined;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') bulk.onClear(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [bulkOn, bulk]);

  if (bulkOn && bulk) {
    return (
      <div className={cn('box-border px-bs-4 py-bs-2', className)}>
        <div
          role="toolbar"
          aria-label="Bulk actions"
          className={cn(
            'flex items-center justify-between gap-5 box-border ps-5 pe-bs-4 py-4 rounded-lg',
            'bg-surface-default shadow-bulk-header animate-panel-in motion-reduce:animate-none',
          )}
        >
          <div className="flex flex-wrap items-center gap-bs-3 min-w-0">
            <Checkbox
              selection={bulk.allSelected ? 'checked' : 'unchecked'}
              onSelectionChange={bulk.onToggleAll}
              label={bulk.allSelected ? 'Unselect All' : 'Select All'}
            />
            {bulk.actions}
            <span aria-hidden className="self-stretch w-px my-2 bg-list-cell" />
            <span className="inline-flex items-center gap-2 text-body text-list-cell">
              <span className="grid place-items-center size-count-badge rounded-full bg-list-count text-body-sm font-semibold text-list-count-text">
                {bulk.count}
              </span>
              Selected
            </span>
          </div>
          <button
            type="button"
            onClick={bulk.onClear}
            aria-label="Clear selection"
            className={cn(
              'inline-flex items-center gap-2 p-0 m-0 border-0 bg-transparent cursor-pointer',
              'text-body text-list-head-text',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring rounded-sm',
            )}
          >
            esc
            <svg viewBox="0 0 512 512" aria-hidden focusable="false" fill="currentColor" className="block size-icon-sm text-danger-default">
              <path d="M318.9 243.3 457 105.2c13.7-13.7 13.7-36 0-49.7l-.5-.5c-13.7-13.7-36-13.7-49.7 0L268.7 193.1c-6.9 6.9-18.2 6.9-25.1 0L105.2 55c-13.7-13.7-36-13.7-49.7 0l-.5.5c-13.7 13.7-13.7 36 0 49.7l138.1 138.1c6.9 6.9 6.9 18.2 0 25.1L55 406.8c-13.7 13.7-13.7 36 0 49.7l.5.5c13.7 13.7 36 13.7 49.7 0l138.1-138.1c6.9-6.9 18.2-6.9 25.1 0L406.5 457c13.7 13.7 36 13.7 49.7 0l.5-.5c13.7-13.7 13.7-36 0-49.7L318.6 268.7c-6.6-7.4-6.6-18.3.3-25.4z" />
            </svg>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('flex items-center gap-bs-3 box-border min-h-control py-bs-4', compact ? 'ps-bs-4 pe-bs-2' : 'ps-10 pe-10', className)}>
      <button
        ref={trigger}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={Boolean(anchor)}
        onClick={(e) => setAnchor(anchor ? null : e.currentTarget)}
        className={cn(
          'inline-flex items-center gap-3 min-w-0 me-auto p-0 m-0 border-0 bg-transparent cursor-pointer',
          compact ? 'text-subheading' : 'text-heading',
          'font-semibold text-list-cell',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring rounded-sm',
        )}
      >
        <Text as="h1" size="inherit" weight="inherit" tone="inherit" truncate className="m-0">{current?.label}</Text>
        <BooksGlyph name="caret-down" className={cn('size-5 text-list-caret transition-transform duration-200 motion-reduce:transition-none', anchor && 'rotate-180')} />
      </button>
      {actions ? <div className="flex flex-none items-center gap-bs-3">{actions}</div> : null}
      <Popover anchor={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)} label="Views" width="wide">
        <DropdownList
          label="Views"
          select
          items={views.map((v) => ({
            id: v.id, label: v.label, selected: v.id === view,
            onSelect: () => { onViewChange(v.id); setAnchor(null); },
          }))}
          footer={onNewView ? [{
            id: 'new-view', label: 'New Custom View',
            icon: (
              <svg viewBox="0 0 512 512" aria-hidden focusable="false" fill="currentColor" className="block size-icon-md text-list-caret">
                <path d={PLUS} />
              </svg>
            ),
            onSelect: () => { setAnchor(null); onNewView(); },
          }] : undefined}
        />
      </Popover>
    </div>
  );
}
