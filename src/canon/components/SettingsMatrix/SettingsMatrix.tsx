import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { Text } from '../../primitives';
import { cn } from '../../utils/cn';

/**
 * SETTINGS MATRIX — a feature per row, a control per column.
 *
 * ── IT IS NEITHER OF THE TWO TABLES, AND THAT IS WHY IT EXISTS ──────────────
 * CLAUDE.md is explicit: `Table` reads, `ProductTable` writes. This does
 * neither. It does not sort, paginate or select, so it is not `Table`; and
 * rows cannot be added, removed or reordered and no cell takes free text, so
 * it is not `ProductTable` either. It is a fixed list of settings, each with
 * one or two controls — a shape both of those would have to grow a mode for.
 *
 * ── GRID, WITH TABLE ROLES ──────────────────────────────────────────────────
 * A real `<table>` would give the semantics for free, but its column widths
 * would need a `<colgroup>` of percentages, and a percentage is a raw value a
 * screen is not allowed to pass. The tracks therefore live in
 * `--grid-template-columns-settings-matrix` and the roles are supplied by
 * hand, which is the same trade `Table` makes.
 *
 * The token defines FOUR tracks, so this expects the feature column plus three
 * more. Passing a different number silently misaligns every row, so it is
 * asserted in development rather than left to be noticed in a screenshot.
 */

export interface SettingsMatrixColumn {
  id: string;
  /** Empty renders the cell with no label — the mock's status column. */
  header: string;
}

export interface SettingsMatrixRow {
  id: string;
  title: string;
  description: string;
  /** Keyed by column id. A column with no entry renders an empty cell. */
  cells: Record<string, ReactNode>;
  /**
   * An inline strip under the description — "This feature is enabled for 25
   * users. Configure ›". Inside the feature cell, not spanning the row: it
   * qualifies the feature, not the settings beside it.
   */
  note?: ReactNode;
}

export interface SettingsMatrixProps {
  /** The columns AFTER the feature column. Exactly three — see above. */
  columns: SettingsMatrixColumn[];
  rows: SettingsMatrixRow[];
  /** The feature column's own header. */
  featureHeader?: string;
  /** Names the table for assistive tech — "AI feature preferences". */
  label: string;
  className?: string;
}

const CELL = 'px-10 py-8 min-w-0';
/*  The header keeps the body's inline padding and drops its block padding
    entirely: the row's own 34px height and `items-center` place the label, so
    padding here would only fight it.  */
const HEAD_CELL = 'px-10 min-w-0 flex items-center';

export function SettingsMatrix({
  columns, rows, featureHeader = 'Feature', label, className,
}: SettingsMatrixProps) {
  useEffect(() => {
    if (import.meta.env.PROD) return;
    if (columns.length !== 3) {
      // eslint-disable-next-line no-console
      console.error(
        `SettingsMatrix: ${columns.length} columns after the feature column, but the `
        + 'grid token defines four tracks. Every row is now misaligned. Pass three, or '
        + 'add a second template to scale.css.',
      );
    }
  }, [columns.length]);

  return (
    <div
      role="table"
      aria-label={label}
      className={cn(
        //  `overflow-hidden` so the header row's fill is clipped to the card's
        //  radius. Without it the grey corners square off over the rounding.
        'box-border w-full rounded-card border border-border-default overflow-hidden',
        'bg-surface-default',
        className,
      )}
    >
      {/*  THE HEADER. `overline` is exactly what the mock draws — 11 semibold
           upper at 0.6 tracking — which is the system's only uppercase style
           and already carries the case and the tracking, so nothing has to be
           restated beside it. */}
      <div
        role="row"
        className={cn(
          //  `box-border`, so the 34 INCLUDES the bottom rule. Without it the
          //  row is 35 and the number in the spec is not the number on screen.
          'box-border grid grid-cols-settings-matrix items-stretch h-matrix-head',
          'bg-surface-plate border-b border-border-default',
        )}
      >
        <div role="columnheader" className={HEAD_CELL}>
          <Text size="overline" tone="secondary">{featureHeader}</Text>
        </div>
        {columns.map((c) => (
          <div key={c.id} role="columnheader" className={cn(HEAD_CELL, 'border-s border-border-default')}>
            {/*  An empty header still renders its cell: the column rule is on
                 the cell, so dropping it would break the vertical line the
                 whole table is drawn on. */}
            {c.header ? <Text size="overline" tone="secondary">{c.header}</Text> : null}
          </div>
        ))}
      </div>

      {rows.map((r, i) => (
        <div
          key={r.id}
          role="row"
          className={cn(
            'grid grid-cols-settings-matrix items-stretch',
            //  `not-first`, not `not-last`: the header already drew the rule
            //  above row one, and a second there would double it.
            i > 0 && 'border-t border-border-default',
          )}
        >
          <div role="cell" className={cn(CELL, 'flex flex-col gap-3')}>
            <Text size="body-lg" weight="medium">{r.title}</Text>
            <Text size="body" tone="secondary">{r.description}</Text>
            {/*  THE NOTE STRIP, and the matrix owns its paint rather than the
                 page. `Banner` was the obvious reuse and is wrong twice: its
                 `info` tone puts `primary/text` on ALL the text, where the
                 mock has dark body copy with only the action in blue; and it
                 is a page-level alert with a dismiss, not a qualifier inside a
                 cell.

                 EXACTLY 28 TALL, and SET rather than computed. 6 + `body-sm`'s
                 16 line + 6 does come to 28, and that is how this was first
                 built — but the strip also holds a `Button`, which is 28 tall
                 by itself at `sm`, so the padding stacked on top and the strip
                 rendered at 40. A height is 28 whatever the tallest child turns
                 out to be, and a strip that holds a control has one.

                 `primary/subtle` for the mock's #F2F6FC (8/255) and
                 `primary/border` for its #D3E3FA. That second one is 42 away —
                 the mock's border is much lighter than our only primary border
                 role. The alternative was `primary/subtle-hover`, which is 16
                 away but is a FILL role used as a stroke, and this repo already
                 has one of those (`border/divider` IS `surface/pressed`) and
                 calls it a defect. Right role, stated delta. */}
            {r.note ? (
              <div
                className={cn(
                  'mt-4 box-border w-full max-w-matrix-note h-matrix-note-h',
                  'flex items-center gap-3 px-4',
                  'rounded-sm border border-primary-border bg-primary-subtle',
                )}
              >
                {r.note}
              </div>
            ) : null}
          </div>
          {columns.map((c) => (
            <div
              key={c.id}
              role="cell"
              //  NO `items-*`. It is a COLUMN, so `align-items` is the
              //  horizontal axis — `items-start` shrank every child to its
              //  content and left `Progress` at its 48px minimum, a pill
              //  instead of a bar. The default `stretch` is what fills the
              //  cell. The vertical "hang from the top" this cell does want is
              //  `justify-content: flex-start`, which is already the default.
              className={cn(CELL, 'flex flex-col gap-3', 'border-s border-border-default')}
            >
              {r.cells[c.id] ?? null}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
