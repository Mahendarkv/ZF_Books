import { useRef, useState } from 'react';
import type { ReactNode } from 'react';
import {
  ActionBar, ColumnConfig, Menu, MiniList, PageChrome, PageHeader, SplitView, Stack, Surface, Table,
} from '@canon';
import type {
  ActionBarAction, ActionBarIconAction, ColumnConfigItem, MenuEntry, MiniListItem, TableColumn, TableSort,
} from '@canon';

/**
 * The Purchases menu's list view — CLAUDE.md's "Every list view is the same list
 * view", composed once for Vendors, Expenses, Bills, Payments Made and Purchase
 * Orders so the five cannot drift apart:
 *  · full width: `PageChrome` (the `ActionBar` swaps in while rows are ticked)
 *    around `PageHeader type="list"` — the view switcher, New, ⋯ — then a bounded
 *    `Surface` holding `Table placement="page"`, with `ColumnConfig` behind the
 *    table's config square;
 *  · with a record open: `SplitView` — the `MiniList` you came from (its own bar
 *    while rows are ticked) and the record column.
 * Only the columns, the data and the labels are the screen's.
 */

export interface PurchaseColumn<Row> extends TableColumn<Row> {
  /** The identifying column — cannot be hidden or moved in ColumnConfig. */
  locked?: boolean;
}

export interface PurchaseListPageProps<Row> {
  /** Names the table and the mini list — "Bills". */
  caption: string;
  views: { id: string; label: string }[];
  view: string;
  onViewChange: (id: string) => void;
  /** The header's New. */
  onCreate: () => void;
  newLabel?: string;
  /** The ⋯ — import / export / preferences, plus any extra "New …" entries. */
  more: MenuEntry[];
  columns: PurchaseColumn<Row>[];
  rows: Row[];
  rowKey: (row: Row) => string;
  sort: TableSort;
  onSortChange: (next: TableSort) => void;
  selected: ReadonlySet<string>;
  onSelectedChange: (next: Set<string>) => void;
  /** "Select all bills". */
  allLabel: string;
  rowLabel: (row: Row) => string;
  /** The bulk bar's actions while rows are ticked. */
  bulk: { primary?: ActionBarAction; actions?: ActionBarAction[]; iconActions?: ActionBarIconAction[] };
  /** The Table's empty body — no record matches this view. */
  empty: ReactNode;
  /** Shown instead of the table when the module has no records at all (Books' intro). */
  intro?: ReactNode;
  /** A record is open: the mini list's row for each record, and the record column. */
  open?: {
    id: string;
    item: (row: Row) => MiniListItem;
    onActivate: (id: string) => void;
    record: ReactNode;
  };
}

export function PurchaseListPage<Row>({
  caption, views, view, onViewChange, onCreate, newLabel = 'New', more, columns, rows, rowKey, sort, onSortChange,
  selected, onSelectedChange, allLabel, rowLabel, bulk, empty, intro, open,
}: PurchaseListPageProps<Row>) {
  const moreRef = useRef<HTMLButtonElement>(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const [viewMenuOpen, setViewMenuOpen] = useState(false);
  const [configOpen, setConfigOpen] = useState(false);
  const [layout, setLayout] = useState<ColumnConfigItem[]>(
    () => columns.map((c) => ({ id: c.id, label: c.header, visible: true, locked: c.locked })),
  );
  const byId = new Map(columns.map((c) => [c.id, c]));
  const shown = layout.filter((l) => l.visible).map((l) => byId.get(l.id)).filter((c): c is PurchaseColumn<Row> => Boolean(c));
  const title = views.find((v) => v.id === view)?.label ?? caption;
  const clear = () => onSelectedChange(new Set());
  const bar = (density: 'default' | 'compact') => (selected.size ? (
    <ActionBar
      density={density}
      count={selected.size}
      total={rows.length}
      primary={bulk.primary}
      iconActions={density === 'compact' ? undefined : bulk.iconActions}
      actions={bulk.actions}
      onToggleAll={(all) => onSelectedChange(all ? new Set(rows.map(rowKey)) : new Set())}
      onClear={clear}
    />
  ) : undefined);

  if (open) {
    return (
      <SplitView
        list={(
          <MiniList
            label={caption}
            items={rows.map(open.item)}
            activeId={open.id}
            onActivate={open.onActivate}
            selection={{ selected, onChange: onSelectedChange }}
            views={views}
            viewId={view}
            onViewChange={onViewChange}
            onCreate={onCreate}
            moreEntries={more}
            bar={bar('compact')}
          />
        )}
      >
        {open.record}
      </SplitView>
    );
  }

  return (
    <Stack gap={0} className="h-full min-h-0">
      <PageChrome bar={bar('default')}>
        <PageHeader
          type="list"
          title={title}
          views={views}
          onViewChange={(id) => { setViewMenuOpen(false); onViewChange(id); }}
          viewMenuOpen={viewMenuOpen}
          onViewMenuToggle={() => setViewMenuOpen((o) => !o)}
          cta={{ label: newLabel, icon: 'plus', onSelect: onCreate }}
          trailing={[{
            id: 'more',
            label: `More actions for ${caption}`,
            icon: 'more',
            ref: moreRef,
            expanded: moreOpen,
            onSelect: () => setMoreOpen((o) => !o),
          }]}
        />
      </PageChrome>

      <Menu anchor={moreRef} open={moreOpen} onClose={() => setMoreOpen(false)} align="end"
        label={`More actions for ${caption}`} entries={more} />

      <Surface tone="default" pad={0} radius="none" className="flex-1 min-h-0 overflow-auto">
        {intro ?? (
          <Table
            caption={`${title} — ${rows.length} records`}
            columns={shown}
            rows={rows}
            rowKey={rowKey}
            sort={sort}
            onSortChange={onSortChange}
            placement="page"
            onConfigure={{ label: 'Rearrange the columns', expanded: configOpen, onSelect: () => setConfigOpen(true) }}
            selection={{ selected, onChange: onSelectedChange, allLabel, rowLabel }}
            empty={empty}
          />
        )}
      </Surface>

      <ColumnConfig
        open={configOpen}
        onClose={() => setConfigOpen(false)}
        items={layout}
        onSave={(next) => { setLayout(next); setConfigOpen(false); }}
      />
    </Stack>
  );
}
