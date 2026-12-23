import { useState } from 'react';
import type { DragEvent as ReactDragEvent, KeyboardEvent as ReactKeyboardEvent } from 'react';
import { cn } from '../../utils/cn';

/**
 * COLUMN PICKER — Books' Show / Hide Columns (zohobooks_web
 * draggable-supported-field.hbs, settings.scss `.customview-creation`),
 * exactly: two 330-tall lists side by side, each a 1px #DADADA box padded 10
 * with rows padded 5 / 15 under a small uppercase heading — "Available
 * Columns" and "Selected Columns" — and Books' circled arrow between them.
 *
 *  · An available row adds itself with its + (shown on hover or focus) or a
 *    double-click.
 *  · A selected row shows its group in muted parentheses — "(Reports)" — and
 *    a × to remove it; a locked row (the report's own key columns) can't be
 *    removed or moved and shows a not-allowed cursor, as Books does.
 *  · Selected rows reorder by drag, or with Alt + ↑ / ↓ from the keyboard.
 */

export interface ColumnOption {
  id: string;
  label: string;
  /** Books' group label — "Reports". */
  group?: string;
  /** Always shown; can't be removed or reordered. */
  locked?: boolean;
}

export interface ColumnPickerProps {
  /** Every column the report can show. */
  columns: ColumnOption[];
  /** The ids shown, in order. */
  selected: string[];
  onChange: (next: string[]) => void;
  className?: string;
}

const PLUS = 'M484 227H284V28c0-15.5-12.5-28-28-28-15.5 0-28 12.5-28 28v199H28c-15.5 0-28 12.5-28 28v1c0 15.5 12.5 28 28 28h200v200c0 15.5 12.5 28 28 28 15.5 0 28-12.5 28-28V284h200c15.5 0 28-12.5 28-28v-1c0-15.5-12.5-28-28-28z';
const REMOVE = 'M455.2 9.2 256 208.4 56.8 9.2C44.5-3.1 24.6-3.1 12.2 9.2l-2.9 2.9C-3 24.4-3 44.4 9.3 56.7L208.4 256 9.2 455.2c-12.3 12.3-12.3 32.3 0 44.6l2.9 2.9c12.3 12.3 32.3 12.3 44.6 0L256 303.6l199.2 199.2c12.3 12.3 32.3 12.3 44.6 0l2.9-2.9c12.3-12.3 12.3-32.3 0-44.6L303.6 256 502.8 56.8c12.3-12.3 12.3-32.3 0-44.6l-2.9-2.9c-12.5-12.3-32.4-12.3-44.7 0z';
const ARROW = [
  'M256 32c30.3 0 59.6 5.9 87.2 17.6 26.7 11.3 50.6 27.4 71.2 48 20.6 20.6 36.7 44.5 48 71.2 11.7 27.6 17.6 56.9 17.6 87.2s-5.9 59.6-17.6 87.2c-11.3 26.7-27.4 50.6-48 71.2-20.6 20.6-44.5 36.7-71.2 48C315.6 474.1 286.3 480 256 480s-59.6-5.9-87.2-17.6c-26.7-11.3-50.6-27.4-71.2-48-20.6-20.6-36.7-44.5-48-71.2C37.9 315.6 32 286.3 32 256s5.9-59.6 17.6-87.2c11.3-26.7 27.4-50.6 48-71.2 20.6-20.6 44.5-36.7 71.2-48C196.4 37.9 225.7 32 256 32M256 0C114.6 0 0 114.6 0 256s114.6 256 256 256 256-114.6 256-256S397.4 0 256 0z',
  'M288.8 356.4c-3.9 0-7.7-1.5-10.6-4.4-5.8-5.8-5.8-15.4 0-21.3l74.5-74.6-74.5-74.6c-5.8-5.8-5.8-15.4 0-21.3 5.8-5.8 15.4-5.8 21.3 0l85.2 85.2c5.8 5.8 5.8 15.4 0 21.3l-85.2 85.2c-3 2.9-6.8 4.5-10.7 4.5z',
  'M366 272H119c-8.8 0-16-7.2-16-16s7.2-16 16-16h247c8.8 0 16 7.2 16 16s-7.2 16-16 16z',
];

const LIST = 'list-none m-0 p-bs-3 h-column-list overflow-y-auto box-border border border-solid border-reports-criteria-edge rounded-md';
const ROW = 'group flex items-center gap-bs-2 py-bs-2 px-bs-4 text-body leading-books rounded-sm';
const HEAD = 'm-0 mb-bs-2 ms-bs-2 text-body-sm font-regular uppercase text-reports-head-text';
const GLYPH_BTN = cn(
  'grid flex-none place-items-center ms-auto p-0 border-0 bg-transparent cursor-pointer text-reports-head-text rounded-sm',
  'invisible group-hover:visible focus-visible:visible',
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
);

export function ColumnPicker({ columns, selected, onChange, className }: ColumnPickerProps) {
  const [dragId, setDragId] = useState<string | null>(null);
  const byId = (id: string) => columns.find((c) => c.id === id);
  const available = columns.filter((c) => !selected.includes(c.id));

  const add = (id: string) => onChange([...selected, id]);
  const remove = (id: string) => onChange(selected.filter((x) => x !== id));
  const move = (id: string, to: number) => {
    const from = selected.indexOf(id);
    if (from < 0 || to < 0 || to >= selected.length || byId(selected[to])?.locked) return;
    const next = selected.filter((x) => x !== id);
    next.splice(to, 0, id);
    onChange(next);
  };
  const onDrop = (e: ReactDragEvent<HTMLLIElement>, targetId: string) => {
    e.preventDefault();
    if (dragId && dragId !== targetId) move(dragId, selected.indexOf(targetId));
    setDragId(null);
  };
  const onKey = (e: ReactKeyboardEvent<HTMLLIElement>, id: string) => {
    if (!e.altKey || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
    e.preventDefault();
    move(id, selected.indexOf(id) + (e.key === 'ArrowUp' ? -1 : 1));
  };

  return (
    <div className={cn('grid grid-cols-column-picker items-center gap-bs-4', className)}>
      <div className="min-w-0">
        <h4 className={HEAD} id="zf-columns-available">Available Columns</h4>
        <ul aria-labelledby="zf-columns-available" className={LIST}>
          {available.map((c) => (
            <li key={c.id} onDoubleClick={() => add(c.id)} className={cn(ROW, 'hover:bg-reports-head-band')}>
              <span className="min-w-0 truncate">{c.label}</span>
              <button type="button" onClick={() => add(c.id)} aria-label={`Add the ${c.label} column to the report`} className={GLYPH_BTN}>
                <svg viewBox="0 0 512 512" aria-hidden focusable="false" fill="currentColor" className="block size-icon-sm"><path d={PLUS} /></svg>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <svg viewBox="0 0 512 512" aria-hidden focusable="false" fill="currentColor" className="block size-books-icon-xxlg justify-self-center text-reports-head-text">
        {ARROW.map((d) => <path key={d.slice(0, 16)} d={d} />)}
      </svg>
      <div className="min-w-0">
        <h4 className={HEAD} id="zf-columns-selected">Selected Columns</h4>
        <ul aria-labelledby="zf-columns-selected" className={LIST}>
          {selected.map((id) => {
            const c = byId(id);
            if (!c) return null;
            return (
              <li
                key={id}
                draggable={!c.locked}
                tabIndex={c.locked ? undefined : 0}
                aria-label={c.locked ? undefined : `${c.label} — Alt + arrow keys to move`}
                onDragStart={() => setDragId(id)}
                onDragOver={(e) => { if (!c.locked) e.preventDefault(); }}
                onDrop={(e) => onDrop(e, id)}
                onKeyDown={(e) => onKey(e, id)}
                className={cn(
                  ROW,
                  c.locked ? 'cursor-not-allowed text-reports-head-text' : 'cursor-move hover:bg-reports-head-band',
                  dragId === id && 'opacity-60',
                  'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring',
                )}
              >
                <span className="min-w-0 truncate">
                  {c.label}
                  {c.group ? <span className="text-reports-head-text">{` (${c.group})`}</span> : null}
                </span>
                {c.locked ? null : (
                  <button type="button" onClick={() => remove(id)} aria-label={`Remove the ${c.label} column`} className={GLYPH_BTN}>
                    <svg viewBox="0 0 512 512" aria-hidden focusable="false" fill="currentColor" className="block size-icon-xs"><path d={REMOVE} /></svg>
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
