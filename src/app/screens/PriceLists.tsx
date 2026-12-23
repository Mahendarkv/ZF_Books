import { useMemo, useRef, useState } from 'react';
import {
  Banner, Button, Checkbox, ColumnConfig, CreatePage, FormRow, FormSection, Inline, InputField, Menu, Modal,
  OptionCardGroup, PageChrome, PageHeader, Popover, RadioGroup, Select, Stack, StatusBadge, Surface, Table, Text,
  Textarea, useToast,
} from '@canon';
import type { ColumnConfigItem, MenuEntry, TableColumn, TableSort } from '@canon';
import {
  CURRENCIES, PRICE_LISTS, PRICE_LIST_COPY, PRICE_LIST_ERRORS, PRICE_LIST_TOASTS, PRICE_LIST_VIEWS, ROUNDING_TYPES,
  detailsLabel, roundingLabel,
} from '../data/pricelists';
import type { PriceList, PriceListItemRate, PriceListTxn, PriceListType, RoundingType } from '../data/pricelists';
import { ITEMS } from '../data/items';
import { formatINR } from '../data/home';

/**
 * PRICE LISTS — Books' Items → Price Lists (zohobooks_web
 * templates/inventory/pricebooks/list.hbs + pricebooks-item.hbs, new.hbs,
 * controllers/inventory/pricebooks/*), composed the ZF canon's own way:
 *  · the list: `PageChrome` › `PageHeader type="list"` (All / Sales / Purchase,
 *    New, the ⋯ with Import ▸ / Export ▸ sales and purchase, Disable Price List);
 *    a page `Table` — Name and Description, Currency, Details, Pricing Scheme,
 *    Round Off Preference — and `ColumnConfig`. Books' hover row actions (Edit |
 *    Mark as Inactive | Delete) are a trailing ⋯ per row: `Table` has no hover
 *    action slot. Books opens a price list straight into its edit form (no
 *    details page), so the name link does the same;
 *  · the form: `PageHeader type="create"` over a `CreatePage` — Name,
 *    Transaction Type, Price List Type (`OptionCardGroup`), Description; then
 *    either Percentage (Markup / Markdown) + Round Off To with its "View
 *    Examples" table, or Pricing Scheme (Unit / Volume) + Currency + Discount and
 *    the items' rate `Table` (Custom Rate, ranges for volume, Discount %) with
 *    Books' search and "Update Rates in Bulk"; Save / Cancel in the footer.
 */

const money = (n: number | null | undefined) => (n == null ? '' : formatINR(n));

interface PriceListsProps {
  creating: boolean;
  onCreate: () => void;
  onCreateDone: () => void;
}

const LAYOUT: ColumnConfigItem[] = [
  { id: 'name', label: 'Name and Description', visible: true, locked: true },
  { id: 'currency', label: 'Currency', visible: true },
  { id: 'details', label: 'Details', visible: true },
  { id: 'scheme', label: 'Pricing Scheme', visible: true },
  { id: 'rounding', label: 'Round Off Preference', visible: true },
];

const schemeLabel = (pl: PriceList) => (pl.type === 'fixed_percentage' ? '-' : pl.scheme === 'volume' ? 'Volume Pricing' : 'Unit Pricing');

export function PriceLists({ creating, onCreate, onCreateDone }: PriceListsProps) {
  const toast = useToast();
  const [lists, setLists] = useState<PriceList[]>(PRICE_LISTS);
  const [view, setView] = useState('all');
  const [viewMenuOpen, setViewMenuOpen] = useState(false);
  const [sort, setSort] = useState<TableSort>({ columnId: 'name', direction: 'asc' });
  const [editId, setEditId] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<string | null>(null);
  const kebab = useRef<HTMLButtonElement>(null);
  const [kebabOpen, setKebabOpen] = useState(false);
  //  The row ⋯ — one menu, anchored on whichever row's trigger opened it.
  const [rowMenu, setRowMenu] = useState<{ id: string; anchor: HTMLElement } | null>(null);
  const [layout, setLayout] = useState<ColumnConfigItem[]>(LAYOUT);
  const [configOpen, setConfigOpen] = useState(false);

  const rows = useMemo(() => {
    const filtered = lists.filter((pl) => view === 'all' || pl.txn === view);
    const key = (pl: PriceList): string => ({
      name: pl.name.toLowerCase(), currency: pl.currency, details: detailsLabel(pl), scheme: schemeLabel(pl), rounding: roundingLabel(pl),
    }[sort.columnId] ?? pl.name.toLowerCase());
    return [...filtered].sort((a, b) => {
      const d = key(a).localeCompare(key(b));
      return sort.direction === 'asc' ? d : -d;
    });
  }, [lists, view, sort]);

  const exportCsv = (txn: PriceListTxn) => {
    const head = ['Price List Name', 'Description', 'Currency', 'Details', 'Round Off Preference', 'Status'];
    const esc = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
    const lines = [head, ...lists.filter((pl) => pl.txn === txn).map((pl) => [pl.name, pl.description, pl.currency,
      detailsLabel(pl), roundingLabel(pl), pl.active ? 'Active' : 'Inactive'])].map((r) => r.map(esc).join(','));
    const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url; a.download = txn === 'sales' ? 'Price_List.csv' : 'Purchase_Price_List.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  const editing = editId ? lists.find((pl) => pl.id === editId) : undefined;
  if (creating || editing) {
    const close = () => { setEditId(null); if (creating) onCreateDone(); };
    return (
      <PriceListForm
        initial={editing}
        onCancel={close}
        onSave={(pl) => {
          if (editing) {
            setLists((all) => all.map((x) => (x.id === pl.id ? pl : x)));
            toast.success(PRICE_LIST_TOASTS.updated);
          } else {
            setLists((all) => [{ ...pl, id: `pl-${Date.now()}` }, ...all]);
            toast.success(PRICE_LIST_TOASTS.created);
          }
          close();
        }}
      />
    );
  }

  const kebabEntries: MenuEntry[] = [
    {
      id: 'import', label: 'Import', icon: 'import',
      children: [
        { id: 'import-sales', label: 'Import Price List', onSelect: () => toast.info('Import opens Books\' import wizard, which is not part of this preview.') },
        { id: 'import-purchase', label: 'Import Purchase Price List', onSelect: () => toast.info('Import opens Books\' import wizard, which is not part of this preview.') },
      ],
    },
    {
      id: 'export', label: 'Export', icon: 'export',
      children: [
        { id: 'export-sales', label: 'Export Price List', onSelect: () => exportCsv('sales') },
        { id: 'export-purchase', label: 'Export Purchase Price List', onSelect: () => exportCsv('purchases') },
      ],
    },
    { separator: true },
    { id: 'disable', label: 'Disable Price List', icon: 'settings', onSelect: () => toast.info('Price lists are switched off in Settings → Preferences → Items.') },
  ];

  const toggleActive = (pl: PriceList) => {
    setLists((all) => all.map((x) => (x.id === pl.id ? { ...x, active: !x.active } : x)));
    toast.success(pl.active ? PRICE_LIST_TOASTS.inactive : PRICE_LIST_TOASTS.active);
  };
  const rowList = rowMenu ? lists.find((pl) => pl.id === rowMenu.id) : undefined;

  const allColumns: TableColumn<PriceList>[] = [
    {
      //  The identifying column. Books opens a price list into its edit form.
      id: 'name', header: 'Name and Description', sortable: true,
      cell: (pl) => (
        <Stack gap={1}>
          <Inline gap={3} align="center">
            <Text as="a" href="#" tone="link" weight="medium" onClick={() => setEditId(pl.id)}>{pl.name}</Text>
            {pl.active ? null : <StatusBadge status="inactive">Inactive</StatusBadge>}
          </Inline>
          {pl.description ? <Text as="span" size="body-sm" tone="secondary" truncate>{pl.description}</Text> : null}
        </Stack>
      ),
    },
    { id: 'currency', header: 'Currency', sortable: true, cell: (pl) => <Text as="span">{pl.currency}</Text> },
    { id: 'details', header: 'Details', sortable: true, cell: (pl) => <Text as="span">{detailsLabel(pl)}</Text> },
    { id: 'scheme', header: 'Pricing Scheme', sortable: true, cell: (pl) => <Text as="span" tone="secondary">{schemeLabel(pl)}</Text> },
    { id: 'rounding', header: 'Round Off Preference', sortable: true, cell: (pl) => <Text as="span" tone="secondary">{roundingLabel(pl)}</Text> },
  ];
  const byId = new Map(allColumns.map((c) => [c.id, c]));
  const columns: TableColumn<PriceList>[] = [
    ...layout.filter((l) => l.visible).map((l) => byId.get(l.id)).filter((c): c is TableColumn<PriceList> => Boolean(c)),
    {
      id: 'actions', header: 'Actions', align: 'end',
      cell: (pl) => (
        <Button emphasis="tertiary" intent="neutral" size="sm" icon="more" label={`Actions for ${pl.name}`}
          aria-haspopup="menu" aria-expanded={rowMenu?.id === pl.id}
          onClick={(e) => setRowMenu(rowMenu?.id === pl.id ? null : { id: pl.id, anchor: e.currentTarget })} />
      ),
    },
  ];

  const viewLabel = PRICE_LIST_VIEWS.find((v) => v.id === view)?.label ?? PRICE_LIST_VIEWS[0].label;

  return (
    <>
      <PageChrome>
        <PageHeader
          type="list"
          title={viewLabel}
          views={PRICE_LIST_VIEWS}
          onViewChange={(v) => { setView(v); setViewMenuOpen(false); }}
          viewMenuOpen={viewMenuOpen}
          onViewMenuToggle={() => setViewMenuOpen((o) => !o)}
          cta={{ label: 'New', icon: 'plus', onSelect: onCreate }}
          trailing={[{
            id: 'more', label: 'More actions for Price Lists', icon: 'more', ref: kebab,
            expanded: kebabOpen, onSelect: () => setKebabOpen((o) => !o),
          }]}
        />
      </PageChrome>

      <Menu anchor={kebab} open={kebabOpen} onClose={() => setKebabOpen(false)} label="More actions for Price Lists" entries={kebabEntries} />

      <Surface tone="default" pad={0} radius="none" className="flex-1 min-h-0">
        {lists.length === 0 ? (
          <Stack gap={6} align="center" className="py-20 px-10 text-center">
            <Text as="h2" size="subheading" weight="semibold">{PRICE_LIST_COPY.emptyTitle}</Text>
            <Text size="body" tone="secondary">{PRICE_LIST_COPY.emptyMessage}</Text>
            <Button onClick={onCreate}>{PRICE_LIST_COPY.create}</Button>
          </Stack>
        ) : (
          <Table
            caption={`${viewLabel} — ${rows.length} records`}
            columns={columns}
            rows={rows}
            rowKey={(pl) => pl.id}
            sort={sort}
            onSortChange={setSort}
            placement="page"
            onConfigure={{ label: 'Rearrange the columns', expanded: configOpen, onSelect: () => setConfigOpen(true) }}
            empty={<Text tone="secondary">Special deals for regular customers? Or customized prices for overseas clients? Price Lists are the way to go.</Text>}
          />
        )}
      </Surface>

      <Menu
        anchor={rowMenu?.anchor ?? null}
        open={Boolean(rowMenu && rowList)}
        onClose={() => setRowMenu(null)}
        align="end"
        label={rowList ? `Actions for ${rowList.name}` : 'Actions'}
        entries={rowList ? [
          { id: 'edit', label: 'Edit', icon: 'edit', onSelect: () => setEditId(rowList.id) },
          { id: 'active', label: rowList.active ? 'Mark as Inactive' : 'Mark as Active', onSelect: () => toggleActive(rowList) },
          { separator: true },
          { id: 'delete', label: 'Delete', icon: 'delete', tone: 'danger', onSelect: () => setConfirm(rowList.id) },
        ] : []}
      />

      <ColumnConfig open={configOpen} onClose={() => setConfigOpen(false)} items={layout}
        onSave={(next) => { setLayout(next); setConfigOpen(false); }} />

      <Modal
        open={Boolean(confirm)}
        variant="confirm"
        width="sm"
        title="Delete price list"
        icon={<img src="/illustrations/books/caution.svg" alt="" className="size-16 object-contain" />}
        onRequestClose={() => setConfirm(null)}
        primaryAction={{
          label: 'OK',
          onSelect: () => {
            setLists((all) => all.filter((x) => x.id !== confirm));
            setConfirm(null);
            toast.success(PRICE_LIST_TOASTS.deleted);
          },
        }}
        secondaryAction={{ label: 'Cancel', onSelect: () => setConfirm(null) }}
      >
        <Text size="body">Are you sure about deleting this price list?</Text>
      </Modal>
    </>
  );
}

/* ── the form ──────────────────────────────────────────────────────────────── */

const BLANK: PriceList = {
  id: '', name: '', description: '', txn: 'sales', type: 'fixed_percentage', isIncrease: true, percentage: '',
  rounding: 'no_rounding', decimalPlace: '', scheme: 'unit', currency: 'INR', discountEnabled: false, items: [], active: true,
};

/** Every active item that can be priced in this kind of list. */
const priceable = (txn: PriceListTxn) => ITEMS.filter((it) => (txn === 'sales' ? it.sellable : it.purchasable));
type Priceable = ReturnType<typeof priceable>[number];

function PriceListForm({ initial, onCancel, onSave }: {
  initial?: PriceList;
  onCancel: () => void;
  onSave: (pl: PriceList) => void;
}) {
  const isEdit = Boolean(initial);
  const [pl, setPl] = useState<PriceList>(initial ?? BLANK);
  const [errors, setErrors] = useState<string[]>([]);
  const [bad, setBad] = useState<Set<string>>(new Set());
  const [query, setQuery] = useState('');
  const [examples, setExamples] = useState<HTMLElement | null>(null);
  const [bulkOpen, setBulkOpen] = useState(false);
  const set = (patch: Partial<PriceList>) => setPl((cur) => ({ ...cur, ...patch }));

  const catalogue = priceable(pl.txn);
  const rateOf = (itemId: string): PriceListItemRate => pl.items.find((r) => r.itemId === itemId)
    ?? { itemId, rate: '', discount: '', ranges: [{ start: '1', end: '', rate: '' }] };
  const setRate = (itemId: string, patch: Partial<PriceListItemRate>) => setPl((cur) => {
    const has = cur.items.some((r) => r.itemId === itemId);
    const base = has ? cur.items : [...cur.items, { itemId, rate: '', discount: '', ranges: [{ start: '1', end: '', rate: '' }] }];
    return { ...cur, items: base.map((r) => (r.itemId === itemId ? { ...r, ...patch } : r)) };
  });
  const shown = catalogue.filter((it) => `${it.name} ${it.sku}`.toLowerCase().includes(query.trim().toLowerCase()));

  const save = () => {
    const e: string[] = [];
    const badRates = new Set<string>();
    if (!pl.name.trim()) e.push(PRICE_LIST_ERRORS.name);
    else if (pl.name.trim().length > 100) e.push(PRICE_LIST_ERRORS.nameLength);
    if (pl.description.length > 2000) e.push(PRICE_LIST_ERRORS.description);
    if (pl.type === 'fixed_percentage') {
      if (!pl.percentage.trim()) e.push(PRICE_LIST_ERRORS.percentage);
      if (pl.rounding === 'round_based_on_decimal' && !pl.decimalPlace) e.push(PRICE_LIST_ERRORS.roundoff);
    } else {
      for (const r of pl.items) {
        const values = pl.scheme === 'volume' ? r.ranges.map((g) => g.rate) : [r.rate];
        if (values.some((v) => v.trim() !== '' && (Number.isNaN(Number(v)) || Number(v) < 0))) badRates.add(r.itemId);
      }
      if (badRates.size) e.push(PRICE_LIST_ERRORS.customRate);
    }
    setErrors(e);
    setBad(badRates);
    if (e.length) return;
    onSave({ ...pl, name: pl.name.trim() });
  };

  const err = (...m: string[]) => m.find((x) => errors.includes(x));
  const rateHeader = pl.txn === 'sales' ? 'Sales Rate' : 'Purchase Rate';
  const percent = pl.type === 'fixed_percentage';

  const rateColumns: TableColumn<Priceable>[] = [
    {
      id: 'item', header: 'Item Details',
      cell: (it) => (
        <Stack gap={1}>
          <Text as="span">{it.name}</Text>
          {it.sku ? <Text as="span" size="body-sm" tone="secondary">SKU: {it.sku}</Text> : null}
        </Stack>
      ),
    },
    { id: 'rate', header: rateHeader, align: 'end', cell: (it) => <Text as="span">{money(pl.txn === 'sales' ? it.rate : it.purchaseRate)}</Text> },
    ...(pl.scheme === 'volume' ? [{
      id: 'ranges', header: 'Start Quantity · End Quantity · Custom Rate',
      cell: (it: Priceable) => {
        const r = rateOf(it.id);
        return (
          <Stack gap={2}>
            {r.ranges.map((g, i) => (
              <Inline key={`${it.id}-range-${i}`} gap={2} align="center">
                <InputField aria-label={`${it.name} start quantity ${i + 1}`} format="numeric" value={g.start}
                  onChange={(e) => setRate(it.id, { ranges: r.ranges.map((x, j) => (j === i ? { ...x, start: e.target.value } : x)) })} />
                <InputField aria-label={`${it.name} end quantity ${i + 1}`} format="numeric" value={g.end}
                  onChange={(e) => setRate(it.id, { ranges: r.ranges.map((x, j) => (j === i ? { ...x, end: e.target.value } : x)) })} />
                <InputField aria-label={`${it.name} custom rate ${i + 1}`} format="decimal" suffix={pl.currency} value={g.rate}
                  error={bad.has(it.id)}
                  onChange={(e) => setRate(it.id, { ranges: r.ranges.map((x, j) => (j === i ? { ...x, rate: e.target.value } : x)) })} />
              </Inline>
            ))}
            <Inline>
              <Button emphasis="tertiary" size="sm" icon="plus"
                onClick={() => setRate(it.id, { ranges: [...r.ranges, { start: '', end: '', rate: '' }] })}>Add New Range</Button>
            </Inline>
          </Stack>
        );
      },
    }] : [{
      id: 'custom', header: 'Custom Rate', align: 'end' as const,
      cell: (it: Priceable) => (
        <InputField aria-label={`${it.name} custom rate`} format="decimal" suffix={pl.currency} value={rateOf(it.id).rate}
          error={bad.has(it.id)} onChange={(e) => setRate(it.id, { rate: e.target.value })} />
      ),
    }]),
    ...(pl.discountEnabled ? [{
      id: 'discount', header: 'Discount (%)', align: 'end' as const,
      cell: (it: Priceable) => (
        <InputField aria-label={`${it.name} discount`} format="decimal" suffix="%" value={rateOf(it.id).discount}
          onChange={(e) => setRate(it.id, { discount: e.target.value })} />
      ),
    }] : []),
  ];

  return (
    <>
      <PageHeader type="create" title={isEdit ? 'Edit Price List' : 'New Price List'} />
      <CreatePage
        footer={(
          <>
            <Button onClick={save}>Save</Button>
            <Button emphasis="secondary" onClick={onCancel}>Cancel</Button>
          </>
        )}
      >
        <Stack gap={10}>
          {errors.length ? (
            <Banner tone="danger">
              <Stack gap={1}>{errors.map((m) => <Text key={m} as="span" size="body" tone="inherit">{m}</Text>)}</Stack>
            </Banner>
          ) : null}
          <Stack gap={0}>
            <FormSection
              dividerGap="tight"
              full={(
                <FormRow label="Price List Type" span="full">
                  {() => (
                    <OptionCardGroup
                      label="Price List Type"
                      hideLabel
                      layout="columns"
                      disabled={isEdit}
                      value={pl.type}
                      onChange={(v) => set({ type: v as PriceListType })}
                      options={[
                        { value: 'fixed_percentage', title: PRICE_LIST_COPY.allItems, description: PRICE_LIST_COPY.allItemsMsg },
                        { value: 'per_item', title: PRICE_LIST_COPY.individual, description: PRICE_LIST_COPY.individualMsg },
                      ]}
                    />
                  )}
                </FormRow>
              )}
            >
              <FormRow label="Name" required error={err(PRICE_LIST_ERRORS.name, PRICE_LIST_ERRORS.nameLength)}>
                {({ id, required, error, describedBy }) => (
                  <InputField id={id} required={required} aria-required={required || undefined} error={error}
                    aria-describedby={describedBy} value={pl.name} onChange={(e) => set({ name: e.target.value })} />
                )}
              </FormRow>
              <FormRow label="Transaction Type">
                {() => (
                  <RadioGroup label="Transaction Type" hideLabel layout="inline" value={pl.txn} disabled={isEdit}
                    onChange={(v) => set({ txn: v as PriceListTxn, items: [] })}
                    options={[{ value: 'sales', label: 'Sales' }, { value: 'purchases', label: 'Purchase' }]} />
                )}
              </FormRow>
              <FormRow label="Description" error={err(PRICE_LIST_ERRORS.description)}>
                {({ id, error, describedBy }) => (
                  <Textarea id={id} rows={3} error={error} aria-describedby={describedBy} placeholder="Enter the description"
                    value={pl.description} onChange={(e) => set({ description: e.target.value })} />
                )}
              </FormRow>
            </FormSection>

            {percent ? (
              <FormSection last>
                <FormRow label="Percentage" required error={err(PRICE_LIST_ERRORS.percentage)}>
                  {({ id, required, error, describedBy }) => (
                    <Inline gap={3} align="center">
                      <Stack gap={0} className="flex-none w-field-sm">
                        <Select ariaLabel="Markup or markdown" options={[{ value: 'up', label: 'Markup' }, { value: 'down', label: 'Markdown' }]}
                          value={pl.isIncrease ? 'up' : 'down'} onChange={(v) => set({ isIncrease: v === 'up' })} />
                      </Stack>
                      <InputField id={id} required={required} error={error} aria-describedby={describedBy} format="decimal" suffix="%"
                        value={pl.percentage} onChange={(e) => set({ percentage: e.target.value })} />
                    </Inline>
                  )}
                </FormRow>
                <FormRow label="Round Off To" required>
                  {({ id, required }) => (
                    <Stack gap={2}>
                      <Select id={id} required={required} options={ROUNDING_TYPES.map((r) => ({ value: r.type, label: r.label }))}
                        value={pl.rounding} onChange={(v) => set({ rounding: v as RoundingType })} />
                      <Inline>
                        <Button emphasis="tertiary" size="sm" aria-expanded={Boolean(examples)}
                          onClick={(e) => setExamples(examples ? null : e.currentTarget)}>View Examples</Button>
                      </Inline>
                    </Stack>
                  )}
                </FormRow>
                {pl.rounding === 'round_based_on_decimal' ? (
                  <FormRow label="Decimal Places" required error={err(PRICE_LIST_ERRORS.roundoff)}>
                    {({ id, required, error }) => (
                      <Select id={id} required={required} error={error} placeholder="Select"
                        options={['1', '2', '3'].map((d) => ({ value: d, label: d }))} value={pl.decimalPlace} onChange={(v) => set({ decimalPlace: v })} />
                    )}
                  </FormRow>
                ) : null}
              </FormSection>
            ) : (
              <>
                <FormSection
                  dividerGap="tight"
                  trailing={(
                    <FormRow label="Discount">
                      {() => (
                        <Checkbox label={PRICE_LIST_COPY.discountCheck} description={PRICE_LIST_COPY.discountInfo}
                          selection={pl.discountEnabled ? 'checked' : 'unchecked'}
                          onSelectionChange={() => set({ discountEnabled: !pl.discountEnabled })} />
                      )}
                    </FormRow>
                  )}
                >
                  <FormRow label="Pricing Scheme">
                    {() => (
                      <RadioGroup label="Pricing Scheme" hideLabel layout="inline" value={pl.scheme}
                        onChange={(v) => set({ scheme: v as 'unit' | 'volume' })}
                        options={[{ value: 'unit', label: 'Unit Pricing' }, { value: 'volume', label: 'Volume Pricing' }]} />
                    )}
                  </FormRow>
                  <FormRow label="Currency">
                    {({ id }) => (
                      <Select id={id} options={CURRENCIES.map((c) => ({ value: c.code, label: c.label }))}
                        value={pl.currency} onChange={(v) => set({ currency: v })} />
                    )}
                  </FormRow>
                </FormSection>

                <Stack gap={6}>
                  <Inline gap={6} align="center" justify="between" wrap>
                    <Inline gap={4} align="center">
                      <Text as="h3" size="body-lg" weight="semibold">{PRICE_LIST_COPY.customizeBulk}</Text>
                      <Button emphasis="tertiary" size="sm" onClick={() => undefined}>{PRICE_LIST_COPY.importForItems}</Button>
                    </Inline>
                    <Inline gap={4} align="center">
                      <Stack gap={0} className="w-field-md">
                        <InputField icon="search" value={query} onChange={(e) => setQuery(e.target.value)}
                          placeholder={PRICE_LIST_COPY.search} aria-label={PRICE_LIST_COPY.search} />
                      </Stack>
                      <Button emphasis="secondary" icon="settings" onClick={() => setBulkOpen(true)}>{PRICE_LIST_COPY.updateBulk}</Button>
                    </Inline>
                  </Inline>
                  <Table
                    caption="Items in this price list"
                    placement="card"
                    columns={rateColumns}
                    rows={shown}
                    rowKey={(it) => it.id}
                    empty={<Text tone="secondary">{PRICE_LIST_COPY.noItems}</Text>}
                  />
                </Stack>
              </>
            )}
          </Stack>
        </Stack>
      </CreatePage>

      <Popover anchor={examples} open={Boolean(examples)} onClose={() => setExamples(null)} label="Rounding Examples" width="wide">
        <Stack gap={4} className="p-6">
          <Text as="h3" size="body" weight="semibold">Rounding Examples</Text>
          <Table
            caption="Rounding Examples"
            placement="card"
            columns={[
              {
                id: 'to', header: 'Round Off To',
                cell: (r) => (
                  <Text as="a" href="#" tone="link" onClick={() => { set({ rounding: r.type }); setExamples(null); }}>{r.label}</Text>
                ),
              },
              { id: 'in', header: 'Input Value', align: 'end', cell: (r) => <Text as="span">{r.input}</Text> },
              { id: 'out', header: 'Rounded Value', align: 'end', cell: (r) => <Text as="span" weight="medium">{r.rounded}</Text> },
            ]}
            rows={ROUNDING_TYPES.filter((r) => r.input)}
            rowKey={(r) => r.type}
          />
        </Stack>
      </Popover>

      <BulkRates
        open={bulkOpen}
        onClose={() => setBulkOpen(false)}
        onApply={(increase, pct) => {
          for (const it of catalogue) {
            const base = (pl.txn === 'sales' ? it.rate : it.purchaseRate) ?? 0;
            const next = base * (1 + (increase ? pct : -pct) / 100);
            setRate(it.id, { rate: String(Math.round(next * 100) / 100) });
          }
          setBulkOpen(false);
        }}
      />
    </>
  );
}

/*  Books' "Update Rates in Bulk": mark every item's custom rate up or down by a
    percentage of its own rate. */
function BulkRates({ open, onClose, onApply }: { open: boolean; onClose: () => void; onApply: (increase: boolean, pct: number) => void }) {
  const [increase, setIncrease] = useState(true);
  const [pct, setPct] = useState('');
  return (
    <Modal
      open={open}
      variant="classic"
      width="sm"
      title="Update Rates in Bulk"
      onRequestClose={onClose}
      primaryAction={{ label: 'Update', disabled: !pct.trim() || Number.isNaN(Number(pct)), onSelect: () => onApply(increase, Number(pct)) }}
      secondaryAction={{ label: 'Cancel', onSelect: onClose }}
    >
      <Stack gap={6}>
        <RadioGroup label="Update by" layout="inline" value={increase ? 'up' : 'down'} onChange={(v) => setIncrease(v === 'up')}
          options={[{ value: 'up', label: 'Markup' }, { value: 'down', label: 'Markdown' }]} />
        <InputField aria-label="Percentage" format="decimal" value={pct} onChange={(e) => setPct(e.target.value)} suffix="%" placeholder="Percentage" />
      </Stack>
    </Modal>
  );
}
