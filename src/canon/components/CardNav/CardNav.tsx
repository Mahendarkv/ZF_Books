import { useState } from 'react';
import type { DragEvent as ReactDragEvent, KeyboardEvent as ReactKeyboardEvent, ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { ToolButton } from '../ToolButton/ToolButton';

/**
 * CARD NAV — a navigation card with a list of views and one titled group:
 * Books' Reports Center left column (zohobooks_web
 * quick-navigation-for-reports.hbs, reports.scss `.reports-tab-column`), exactly:
 *  · 250 wide, white, 1px #EBEDF6, radius 10, `0 5px 10px #F1F1FA`, 40 under
 *    the list, scrolling on its own;
 *  · rows 13px in #21263C, padding 9 6, radius 6, a 16px glyph in #A5ADB0 10
 *    before the label; the current row #F1F1FA at 500 with its glyph blue;
 *  · the group's title ("FOLDER") 12 / 500 uppercase in #6C7184, 20 above and
 *    13 below, with its action (a ⋯ menu) at the end; group rows sit 5 in from
 *    the list rows with their glyph 5 from the label.
 *  · a group row may carry its own action — Books' custom-folder ⋯ (Edit /
 *    Delete) — shown on hover or focus at the row's end;
 *  · `group.reorder` is Books' "Reorder Folders": the rows become draggable
 *    tiles (#F9F9FB, 1px border, a blue drag grip and the folder glyph) with
 *    Save and Cancel under them. Alt + ↑ / ↓ moves a focused tile.
 */

export interface CardNavItem {
  id: string;
  label: string;
  /** A 16px `currentColor` glyph. */
  icon: ReactNode;
  /** A trailing control on a group row — Books' folder ⋯ menu. */
  action?: ReactNode;
}

export interface CardNavReorder {
  /** Move the row at `from` to `to`. */
  onMove: (from: number, to: number) => void;
  onSave: () => void;
  onCancel: () => void;
}

export interface CardNavProps {
  /** The accessible name of the navigation — "Reports". */
  label: string;
  items: CardNavItem[];
  group?: { title: string; action?: ReactNode; items: CardNavItem[]; reorder?: CardNavReorder };
  currentId?: string;
  onSelect: (id: string) => void;
  className?: string;
}

function Row({ item, current, inGroup, onSelect }: {
  item: CardNavItem; current: boolean; inGroup?: boolean; onSelect: (id: string) => void;
}) {
  return (
    <li className={cn('group/navrow relative', inGroup && 'mx-bs-2')}>
      <button
        type="button"
        aria-current={current ? 'page' : undefined}
        title={item.label}
        onClick={() => onSelect(item.id)}
        className={cn(
          'box-border flex items-center w-full m-0 py-reports-nav-y px-3 rounded-md border-0 text-start cursor-pointer',
          'text-body leading-books-normal text-reports-nav-text',
          'transition-colors motion-reduce:transition-none',
          current ? 'bg-reports-nav-current font-medium' : 'bg-transparent hover:bg-reports-head-band',
          'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring',
        )}
      >
        <span aria-hidden className={cn(
          'block flex-none size-8',
          inGroup ? 'me-bs-2' : 'me-bs-3',
          current ? 'text-reports-nav-glyph-current' : 'text-reports-nav-glyph',
        )}>
          {item.icon}
        </span>
        <span className="min-w-0 truncate">{item.label}</span>
      </button>
      {item.action ? (
        <span className="absolute end-bs-2 top-1/2 -translate-y-1/2 invisible group-hover/navrow:visible group-focus-within/navrow:visible">
          {item.action}
        </span>
      ) : null}
    </li>
  );
}

/*  Books' drag grip (drag.svg), blue, 10px.  */
const GRIP = (
  <svg viewBox="0 0 512 512" aria-hidden focusable="false" fill="currentColor" className="block size-5">
    <circle cx="153.6" cy="451" r="61" /><circle cx="153.6" cy="256" r="61" /><circle cx="153.6" cy="61" r="61" />
    <circle cx="358.4" cy="256" r="61" /><circle cx="358.4" cy="61" r="61" /><circle cx="358.4" cy="451" r="61" />
  </svg>
);

function ReorderList({ items, reorder }: { items: CardNavItem[]; reorder: CardNavReorder }) {
  const [drag, setDrag] = useState<number | null>(null);
  const drop = (e: ReactDragEvent<HTMLLIElement>, to: number) => {
    e.preventDefault();
    if (drag !== null && drag !== to) reorder.onMove(drag, to);
    setDrag(null);
  };
  const key = (e: ReactKeyboardEvent<HTMLLIElement>, i: number) => {
    if (!e.altKey || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
    e.preventDefault();
    const to = i + (e.key === 'ArrowUp' ? -1 : 1);
    if (to >= 0 && to < items.length) reorder.onMove(i, to);
  };
  return (
    <>
      <ul aria-label="Reorder Folders" className="list-none m-0 p-0 flex flex-col">
        {items.map((it, i) => (
          <li
            key={it.id}
            draggable
            tabIndex={0}
            aria-label={`${it.label} — Alt + arrow keys to move`}
            onDragStart={() => setDrag(i)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => drop(e, i)}
            onKeyDown={(e) => key(e, i)}
            className={cn(
              'flex items-center gap-bs-2 my-1 mx-bs-2 p-bs-2 box-border rounded-xs cursor-move',
              'bg-reports-head-band border border-solid border-reports-rule text-body leading-books-normal text-reports-nav-text',
              drag === i && 'opacity-60',
              'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring',
            )}
          >
            <span aria-hidden className="text-reports-link">{GRIP}</span>
            <span aria-hidden className="block flex-none size-8 text-reports-nav-glyph">{it.icon}</span>
            <span className="min-w-0 truncate">{it.label}</span>
          </li>
        ))}
      </ul>
      <div className="flex gap-bs-3 pt-bs-4 px-bs-2">
        <ToolButton tone="primary" label="Save" onClick={reorder.onSave} />
        <ToolButton label="Cancel" onClick={reorder.onCancel} />
      </div>
    </>
  );
}

export function CardNav({ label, items, group, currentId, onSelect, className }: CardNavProps) {
  return (
    <nav
      aria-label={label}
      className={cn(
        'box-border flex flex-col flex-none w-reports-nav min-h-0 overflow-y-auto pb-20',
        'bg-surface-default border border-solid border-reports-card-edge rounded-xlg shadow-reports-card',
        className,
      )}
    >
      <ul className="list-none m-0 pt-bs-4 px-bs-3 flex flex-col">
        {items.map((it) => <Row key={it.id} item={it} current={it.id === currentId} onSelect={onSelect} />)}
      </ul>
      {group ? (
        <div className="px-bs-3 pt-bs-4">
          <h2 className={cn(
            'flex items-center justify-between m-0 mt-10 mb-books-13 ps-5 pe-bs-2',
            'text-body-sm leading-books-normal font-medium uppercase text-reports-group-title',
          )}>
            {group.title}
            {group.action}
          </h2>
          {group.reorder ? <ReorderList items={group.items} reorder={group.reorder} /> : (
            <ul aria-label={group.title} className="list-none m-0 p-0 flex flex-col">
              {group.items.map((it) => <Row key={it.id} item={it} current={it.id === currentId} inGroup onSelect={onSelect} />)}
            </ul>
          )}
        </div>
      ) : null}
    </nav>
  );
}
