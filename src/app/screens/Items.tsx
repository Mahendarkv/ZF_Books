import { useMemo, useRef, useState } from 'react';
import {
  ActionBar, Avatar, Banner, Button, Checkbox, ColumnConfig, CreatePage, DescriptionList, FilterDropdown, FormRow,
  FormSection, Inline, InputField, LogoUpload, Menu, MiniList, Modal, PageChrome, PageHeader, RadioGroup, Select,
  SplitView, Stack, StatusBadge, Surface, Table, Tabs, Text, Textarea, useToast,
} from '@canon';
import type {
  ColumnConfigItem, MenuEntry, MiniListItem, StatusBadgeStatus, TableColumn, TableSort,
} from '@canon';
import {
  INTER_RATES, INTRA_RATES, ITEMS, ITEM_HELP, ITEM_SORTS, ITEM_TOASTS, ITEM_TRANSACTIONS, ITEM_VIEWS,
  PURCHASE_ACCOUNTS, SALES_ACCOUNTS, TAX_PREFERENCES, UNITS, VENDORS, matchesView, rateLabel,
} from '../data/items';
import type { Item, ItemType, TaxPreference } from '../data/items';
import { formatINR } from '../data/home';
import { AC_DOWN, CLOSE, EDIT } from '../data/books-glyphs';

/**
 * ITEMS — Books' Items menu (zohobooks_web templates/inventory/items/list.hbs,
 * list/details.hbs, components/items/item-creation-form.hbs), composed the ZF
 * canon's own way (CLAUDE.md "Every list view is the same list view"):
 *  · the list: `PageChrome` › `PageHeader type="list"` (Books' views — All /
 *    Active / Inactive / Goods / Services — New, and the ⋯ with Sort by, Import /
 *    Export, Preferences, Refresh List), a page `Table` (Name, SKU, Purchase
 *    Description, Purchase Rate, Description, Rate, Usage Unit) with controlled
 *    sorting, `ColumnConfig`, and the bulk `ActionBar` (Mark as Active / Inactive,
 *    Delete);
 *  · a record opens in a `SplitView` beside the `MiniList` with Overview /
 *    Transactions / History, Edit, More (Clone Item, Mark as Inactive, Delete), ✕;
 *  · New / Edit / Clone: `PageHeader type="create"` over a `CreatePage` —
 *    `FormSection`s of `FormRow`s, Save / Cancel in its footer.
 */

const SALES_ITEM_TYPE = (it: Item) => (it.sellable && it.purchasable ? 'Sales and Purchase Items'
  : it.purchasable ? 'Purchase Items' : 'Sales Items');
const money = (n: number | null) => (n == null ? '' : formatINR(n));
const glyph = (node: React.ReactNode) => <Stack gap={0} className="size-full">{node}</Stack>;
const caret = <Stack gap={0} className="size-full p-1 box-border">{AC_DOWN}</Stack>;

/** A transaction's state onto the badge's families (as HEAD Invoices' STATUS_TONE). */
const TXN_TONE: Record<string, StatusBadgeStatus> = {
  Draft: 'draft', Sent: 'pending', Overdue: 'overdue', Paid: 'success', 'Partially Paid': 'in-progress', Void: 'void',
};

interface ItemsProps {
  /** The section's create mode (nav "+", Quick Create "Item"). */
  creating: boolean;
  onCreate: () => void;
  onCreateDone: () => void;
}

type FormState = { mode: 'new' } | { mode: 'edit' | 'clone'; id: string } | null;

const LAYOUT: ColumnConfigItem[] = [
  { id: 'name', label: 'Name', visible: true, locked: true },
  { id: 'sku', label: 'SKU', visible: true },
  { id: 'purchaseDescription', label: 'Purchase Description', visible: true },
  { id: 'purchaseRate', label: 'Purchase Rate', visible: true },
  { id: 'description', label: 'Description', visible: true },
  { id: 'rate', label: 'Rate', visible: true },
  { id: 'unit', label: 'Usage Unit', visible: true },
];

export function Items({ creating, onCreate, onCreateDone }: ItemsProps) {
  const toast = useToast();
  const [items, setItems] = useState<Item[]>(ITEMS);
  const [view, setView] = useState('all');
  const [viewMenuOpen, setViewMenuOpen] = useState(false);
  const [sort, setSort] = useState<TableSort>({ columnId: 'name', direction: 'asc' });
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [openId, setOpenId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(null);
  const [confirm, setConfirm] = useState<string[] | null>(null);
  const kebab = useRef<HTMLButtonElement>(null);
  const [kebabOpen, setKebabOpen] = useState(false);
  const [layout, setLayout] = useState<ColumnConfigItem[]>(LAYOUT);
  const [configOpen, setConfigOpen] = useState(false);

  const rows = useMemo(() => {
    const list = items.filter((it) => matchesView(it, view));
    const key = sort.columnId;
    //  Sort on the VALUE, never on what the cell renders.
    const val = (it: Item): string | number => (key === 'rate' ? it.rate ?? -1 : key === 'purchaseRate' ? it.purchaseRate ?? -1
      : key === 'sku' ? it.sku.toLowerCase() : key === 'unit' ? it.unit.toLowerCase()
        : key === 'created' || key === 'modified' ? it.createdOn : it.name.toLowerCase());
    return [...list].sort((a, b) => {
      const x = val(a); const y = val(b);
      const c = x < y ? -1 : x > y ? 1 : 0;
      return sort.direction === 'asc' ? c : -c;
    });
  }, [items, view, sort]);

  const setActive = (ids: string[], active: boolean) => {
    setItems((all) => all.map((it) => (ids.includes(it.id) ? { ...it, active } : it)));
    setSelected(new Set());
    toast.success(active ? ITEM_TOASTS.active : ITEM_TOASTS.inactive);
  };
  const remove = (ids: string[]) => {
    setItems((all) => all.filter((it) => !ids.includes(it.id)));
    setSelected(new Set());
    if (openId && ids.includes(openId)) setOpenId(null);
    setConfirm(null);
    toast.success(ITEM_TOASTS.deleted);
  };
  const exportCsv = (list: Item[]) => {
    const head = ['Item Name', 'SKU', 'HSN/SAC', 'Usage Unit', 'Rate', 'Purchase Rate', 'Description', 'Status'];
    const esc = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
    const lines = [head, ...list.map((it) => [it.name, it.sku, it.hsn, it.unit, it.rate?.toFixed(2) ?? '',
      it.purchaseRate?.toFixed(2) ?? '', it.description, it.active ? 'Active' : 'Inactive'])]
      .map((r) => r.map(esc).join(','));
    const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'Item.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  /* ── the form ─────────────────────────────────────────────────────────── */
  if (creating || form) {
    const base = form && form.mode !== 'new' ? items.find((it) => it.id === form.id) : undefined;
    const close = () => { setForm(null); if (creating) onCreateDone(); };
    return (
      <ItemForm
        title={form?.mode === 'edit' ? `Edit ${base?.name ?? ''}`.trim() : 'New Item'}
        initial={base ? { ...base, name: form?.mode === 'clone' ? `${base.name} (copy)` : base.name } : undefined}
        onCancel={close}
        onSave={(it) => {
          let id = it.id;
          if (form?.mode === 'edit') {
            setItems((all) => all.map((x) => (x.id === it.id ? it : x)));
            toast.success(ITEM_TOASTS.updated);
          } else {
            id = `item-${Date.now()}`;
            setItems((all) => [{ ...it, id, createdOn: new Date().toLocaleDateString('en-GB') }, ...all]);
            toast.success(form?.mode === 'clone' ? ITEM_TOASTS.cloned : ITEM_TOASTS.created);
          }
          setOpenId(id);
          close();
        }}
      />
    );
  }

  const kebabEntries: MenuEntry[] = [
    {
      id: 'sort', label: 'Sort by', icon: 'sort',
      children: ITEM_SORTS.map((s) => ({
        id: s.id, label: s.label, checked: sort.columnId === s.id,
        onSelect: () => setSort((cur) => ({ columnId: s.id, direction: cur.columnId === s.id && cur.direction === 'asc' ? 'desc' : 'asc' })),
      })),
    },
    { separator: true },
    { id: 'import', label: 'Import Items', icon: 'import', onSelect: () => toast.info('Import Items opens Books\' import wizard, which is not part of this preview.') },
    {
      id: 'export', label: 'Export', icon: 'export',
      children: [
        { id: 'export-items', label: 'Export Items', onSelect: () => exportCsv(items) },
        { id: 'export-view', label: 'Export Current View', onSelect: () => exportCsv(rows) },
      ],
    },
    { separator: true },
    { id: 'prefs', label: 'Preferences', icon: 'settings', onSelect: () => toast.info('Item preferences live in Settings → Items.') },
    { id: 'refresh', label: 'Refresh List', icon: 'refresh', onSelect: () => setSelected(new Set()) },
  ];

  const changeView = (v: string) => { setView(v); setSelected(new Set()); setViewMenuOpen(false); };
  const viewLabel = ITEM_VIEWS.find((v) => v.id === view)?.label ?? ITEM_VIEWS[0].label;
  const bulkActions = [
    { id: 'active', label: 'Mark as Active', onSelect: () => setActive([...selected], true) },
    { id: 'inactive', label: 'Mark as Inactive', onSelect: () => setActive([...selected], false) },
    { id: 'delete', label: 'Delete', onSelect: () => setConfirm([...selected]) },
  ];

  const allColumns: TableColumn<Item>[] = [
    {
      //  The identifying column, so it is the link.
      id: 'name', header: 'Name', sortable: true,
      cell: (it) => (
        <Inline gap={3} align="center">
          <Text as="a" href="#" tone="link" weight="medium" truncate onClick={() => setOpenId(it.id)}>{it.name}</Text>
          {it.active ? null : <StatusBadge status="inactive">Inactive</StatusBadge>}
        </Inline>
      ),
    },
    { id: 'sku', header: 'SKU', sortable: true, cell: (it) => <Text as="span" tone="secondary">{it.sku}</Text> },
    { id: 'purchaseDescription', header: 'Purchase Description', cell: (it) => <Text as="span" truncate>{it.purchaseDescription}</Text> },
    { id: 'purchaseRate', header: 'Purchase Rate', align: 'end', sortable: true, cell: (it) => <Text as="span">{money(it.purchaseRate)}</Text> },
    { id: 'description', header: 'Description', cell: (it) => <Text as="span" truncate>{it.description}</Text> },
    { id: 'rate', header: 'Rate', align: 'end', sortable: true, cell: (it) => <Text as="span" weight="medium">{money(it.rate)}</Text> },
    { id: 'unit', header: 'Usage Unit', sortable: true, cell: (it) => <Text as="span" tone="secondary">{it.unit}</Text> },
  ];
  const byId = new Map(allColumns.map((c) => [c.id, c]));
  const columns = layout.filter((l) => l.visible).map((l) => byId.get(l.id))
    .filter((c): c is TableColumn<Item> => Boolean(c));

  const open = openId ? items.find((it) => it.id === openId) : undefined;
  const selecting = selected.size > 0;

  const miniItems: MiniListItem[] = rows.map((it) => ({
    id: it.id,
    name: it.name,
    amount: money(it.rate ?? it.purchaseRate),
    ...(it.sku ? { meta: [`SKU: ${it.sku}`] } : {}),
    ...(it.active ? {} : { status: 'Inactive', statusVariant: 'inactive' as const }),
  }));

  const confirmModal = (
    <Modal
      open={Boolean(confirm)}
      variant="confirm"
      width="sm"
      title="Delete item"
      icon={<img src="/illustrations/books/caution.svg" alt="" className="size-16 object-contain" />}
      onRequestClose={() => setConfirm(null)}
      primaryAction={{ label: 'Delete', onSelect: () => confirm && remove(confirm) }}
      secondaryAction={{ label: 'Cancel', onSelect: () => setConfirm(null) }}
    >
      <Text size="body">
        {confirm && confirm.length > 1
          ? `Are you sure you want to delete the ${confirm.length} selected items?`
          : 'Are you sure you want to delete this item?'}
      </Text>
    </Modal>
  );

  if (open) {
    return (
      <>
        <SplitView
          list={(
            <MiniList
              label="Items"
              items={miniItems}
              activeId={open.id}
              onActivate={setOpenId}
              selection={{ selected, onChange: setSelected }}
              bar={selecting ? (
                <ActionBar
                  density="compact"
                  count={selected.size}
                  total={rows.length}
                  actions={bulkActions}
                  onToggleAll={(next) => setSelected(next ? new Set(rows.map((r) => r.id)) : new Set())}
                  onClear={() => setSelected(new Set())}
                />
              ) : undefined}
              views={ITEM_VIEWS}
              viewId={view}
              onViewChange={changeView}
              onCreate={onCreate}
              moreEntries={kebabEntries}
            />
          )}
        >
          <ItemDetails
            item={open}
            onClose={() => setOpenId(null)}
            onEdit={() => setForm({ mode: 'edit', id: open.id })}
            onClone={() => setForm({ mode: 'clone', id: open.id })}
            onToggleActive={() => setActive([open.id], !open.active)}
            onDelete={() => setConfirm([open.id])}
            onImage={(image) => setItems((all) => all.map((x) => (x.id === open.id ? { ...x, image } : x)))}
          />
        </SplitView>
        {confirmModal}
      </>
    );
  }

  return (
    <>
      <PageChrome
        bar={selecting ? (
          <ActionBar
            count={selected.size}
            total={rows.length}
            actions={bulkActions}
            onClear={() => setSelected(new Set())}
          />
        ) : undefined}
      >
        <PageHeader
          type="list"
          title={viewLabel}
          views={ITEM_VIEWS}
          onViewChange={changeView}
          viewMenuOpen={viewMenuOpen}
          onViewMenuToggle={() => setViewMenuOpen((o) => !o)}
          cta={{ label: 'New', icon: 'plus', onSelect: onCreate }}
          trailing={[{
            id: 'more', label: 'More actions for Items', icon: 'more', ref: kebab,
            expanded: kebabOpen, onSelect: () => setKebabOpen((o) => !o),
          }]}
        />
      </PageChrome>

      <Menu anchor={kebab} open={kebabOpen} onClose={() => setKebabOpen(false)} label="More actions for Items" entries={kebabEntries} />

      {items.length === 0 ? (
        <Surface tone="default" pad={0} radius="none" className="flex-1 min-h-0">
          <Stack gap={6} align="center" className="py-20 px-10 text-center">
            <Text as="h2" size="subheading" weight="semibold">Items</Text>
            <img src="/illustrations/books/items/item-tshirt.svg" alt="" width={100} height={100} />
            <Text size="body" tone="secondary">{ITEM_HELP.intro}</Text>
            <Button onClick={onCreate}>New Item</Button>
          </Stack>
        </Surface>
      ) : (
        <Surface tone="default" pad={0} radius="none" className="flex-1 min-h-0">
          <Table
            caption={`${viewLabel} — ${rows.length} records`}
            columns={columns}
            rows={rows}
            rowKey={(it) => it.id}
            sort={sort}
            onSortChange={setSort}
            placement="page"
            onConfigure={{ label: 'Rearrange the columns', expanded: configOpen, onSelect: () => setConfigOpen(true) }}
            selection={{
              selected,
              onChange: setSelected,
              allLabel: `Select all ${rows.length} items`,
              rowLabel: (it) => `Select ${it.name}`,
            }}
            empty={<Text tone="secondary">{view === 'inactive' ? 'There are no inactive items.' : 'There are no items.'}</Text>}
          />
        </Surface>
      )}

      <ColumnConfig
        open={configOpen}
        onClose={() => setConfigOpen(false)}
        items={layout}
        onSave={(next) => { setLayout(next); setConfigOpen(false); }}
      />
      {confirmModal}
    </>
  );
}

/* ── details ───────────────────────────────────────────────────────────────── */

function ItemDetails({ item, onClose, onEdit, onClone, onToggleActive, onDelete, onImage }: {
  item: Item;
  onClose: () => void;
  onEdit: () => void;
  onClone: () => void;
  onToggleActive: () => void;
  onDelete: () => void;
  onImage: (src: string | null) => void;
}) {
  const [tab, setTab] = useState('overview');
  const more = useRef<HTMLButtonElement>(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const [txType, setTxType] = useState('invoices');
  const [txStatus, setTxStatus] = useState('all');
  const tx = (ITEM_TRANSACTIONS[item.id] ?? []).filter(() => txType === 'invoices')
    .filter((t) => txStatus === 'all' || t.status.toLowerCase() === txStatus);
  const isGoods = item.type === 'goods';
  const tax = TAX_PREFERENCES.find((t) => t.id === item.taxPreference)?.label ?? '';

  return (
    <Stack gap={0} className="flex-1 min-w-0 min-h-0">
      <Inline gap={6} align="center" justify="between" className="px-10 py-bs-4 border-0 border-b border-solid border-list-rule">
        <Inline gap={4} align="center" className="min-w-0">
          <Text as="h2" size="heading" weight="medium" truncate>{item.name}</Text>
          {item.active ? null : <Text size="body-sm" tone="secondary">Inactive</Text>}
        </Inline>
        <Inline gap={3} align="center">
          <Button emphasis="secondary" icon={glyph(EDIT)} label="Edit" onClick={onEdit} />
          <Button ref={more} emphasis="secondary" iconRight={<Stack gap={0} className="size-icon-xs">{caret}</Stack>}
            aria-haspopup="menu" aria-expanded={moreOpen} onClick={() => setMoreOpen((o) => !o)}>More</Button>
          <Button emphasis="tertiary" intent="neutral" icon={glyph(CLOSE)} label="Close" onClick={onClose} />
        </Inline>
      </Inline>
      <Menu
        anchor={more}
        open={moreOpen}
        onClose={() => setMoreOpen(false)}
        align="end"
        label="More"
        entries={[
          { id: 'clone', label: 'Clone Item', onSelect: onClone },
          { id: 'active', label: item.active ? 'Mark as Inactive' : 'Mark as Active', onSelect: onToggleActive },
          { id: 'delete', label: 'Delete', tone: 'danger', onSelect: onDelete },
        ]}
      />

      <Stack gap={0} className="flex-1 min-h-0 overflow-auto">
        <Tabs
          items={[{ id: 'overview', label: 'Overview' }, { id: 'transactions', label: 'Transactions' }, { id: 'history', label: 'History' }]}
          size="md"
          labels="plain"
          label={`${item.name} details`}
          value={tab}
          onChange={setTab}
          inset="bleed"
        >
          {tab === 'overview' ? (
            <Inline gap={20} align="start" className="pb-bs-6">
              <Stack gap={10} className="flex-1 min-w-0">
                <DescriptionList layout="inline" items={[
                  { label: 'Item Type', value: SALES_ITEM_TYPE(item) },
                  { label: 'Product Type', value: isGoods ? 'Goods' : 'Service' },
                  ...(item.sku ? [{ label: 'SKU', value: item.sku }] : []),
                  { label: isGoods ? 'HSN Code' : 'SAC', value: item.hsn || '–' },
                  ...(item.unit ? [{ label: 'Unit', value: item.unit }] : []),
                  { label: 'Created Source', value: 'User' },
                  { label: 'Tax Preference', value: tax },
                  ...(item.taxPreference === 'taxable' ? [
                    { label: 'Intra State Tax Rate', value: rateLabel(item.intraTax) },
                    { label: 'Inter State Tax Rate', value: rateLabel(item.interTax) },
                  ] : []),
                ]} />
                {item.purchasable ? (
                  <Stack gap={5}>
                    <Text as="h3" size="body-lg" weight="semibold">Purchase Information</Text>
                    <DescriptionList layout="inline" items={[
                      { label: 'Cost Price', value: money(item.purchaseRate) },
                      { label: 'Purchase Account', value: item.purchaseAccount },
                      ...(item.purchaseDescription ? [{ label: 'Description', value: item.purchaseDescription }] : []),
                      ...(item.preferredVendor ? [{ label: 'Preferred Vendor', value: item.preferredVendor }] : []),
                    ]} />
                  </Stack>
                ) : null}
                {item.sellable ? (
                  <Stack gap={5}>
                    <Text as="h3" size="body-lg" weight="semibold">Sales Information</Text>
                    <DescriptionList layout="inline" items={[
                      { label: 'Selling Price', value: money(item.rate) },
                      { label: 'Sales Account', value: item.salesAccount },
                      ...(item.description ? [{ label: 'Description', value: item.description }] : []),
                    ]} />
                  </Stack>
                ) : null}
              </Stack>
              <Stack gap={0} className="flex-none w-item-image">
                <LogoUpload variant="box" src={item.image} label="Drag image(s) here or Browse images"
                  maxBytes={5 * 1024 * 1024} onUpload={(src) => onImage(src)} onRemove={() => onImage(null)} />
              </Stack>
            </Inline>
          ) : tab === 'transactions' ? (
            <Stack gap={6} className="pb-bs-6">
              <Inline gap={10} align="center">
                <Inline gap={3} align="center">
                  <Text size="body" tone="secondary">Filter By:</Text>
                  <FilterDropdown label="Transaction type" value={txType} onChange={setTxType} options={[
                    { id: 'quotes', label: 'Quotes' }, { id: 'sales-orders', label: 'Sales Orders' },
                    { id: 'invoices', label: 'Invoices' }, { id: 'credit-notes', label: 'Credit Notes' },
                    { id: 'recurring', label: 'Recurring Invoices' }, { id: 'purchase-orders', label: 'Purchase Orders' },
                    { id: 'bills', label: 'Bills' }, { id: 'vendor-credits', label: 'Vendor Credits' },
                  ]} />
                </Inline>
                <Inline gap={3} align="center">
                  <Text size="body" tone="secondary">Status:</Text>
                  <FilterDropdown label="Status" value={txStatus} onChange={setTxStatus} options={[
                    { id: 'all', label: 'All' }, { id: 'draft', label: 'Draft' }, { id: 'sent', label: 'Sent' },
                    { id: 'overdue', label: 'Overdue' }, { id: 'paid', label: 'Paid' }, { id: 'void', label: 'Void' },
                  ]} />
                </Inline>
              </Inline>
              <Table
                caption="Transactions"
                placement="card"
                columns={[
                  { id: 'date', header: 'Date', cell: (t) => <Text as="span">{t.date}</Text> },
                  { id: 'number', header: 'Invoice#', cell: (t) => <Text as="span" tone="link" weight="medium">{t.number}</Text> },
                  {
                    id: 'party', header: 'Customer Name',
                    cell: (t) => (
                      <Inline gap={3} align="center" grow>
                        <Avatar name={t.party} />
                        <Text as="span" truncate>{t.party}</Text>
                      </Inline>
                    ),
                  },
                  { id: 'qty', header: 'Quantity Sold', align: 'end', cell: (t) => <Text as="span">{t.qty}</Text> },
                  { id: 'price', header: 'Price', align: 'end', cell: (t) => <Text as="span">{money(t.price)}</Text> },
                  { id: 'total', header: 'Total', align: 'end', cell: (t) => <Text as="span" weight="medium">{money(t.price)}</Text> },
                  { id: 'status', header: 'Status', cell: (t) => <StatusBadge status={TXN_TONE[t.status] ?? 'unclassified'}>{t.status}</StatusBadge> },
                ]}
                rows={tx}
                rowKey={(t) => t.number}
                empty={<Text tone="secondary">No Records Found</Text>}
              />
            </Stack>
          ) : (
            <Stack gap={6} className="pb-bs-6">
              <Table
                caption="History"
                placement="card"
                columns={[
                  { id: 'date', header: 'Date', cell: (h) => <Text as="span">{h.date}</Text> },
                  { id: 'details', header: 'Details', cell: (h) => <Text as="span">{h.details}</Text> },
                ]}
                rows={[{ id: 'created', date: `${item.createdOn} 10:30 AM`, details: 'Item created by Jenner Dopeson' }]}
                rowKey={(h) => h.id}
                empty={<Text tone="secondary">No Recent History</Text>}
              />
            </Stack>
          )}
        </Tabs>
      </Stack>
    </Stack>
  );
}

/* ── the form ──────────────────────────────────────────────────────────────── */

const BLANK: Item = {
  id: '', name: '', type: 'goods', sku: '', unit: '', hsn: '', taxPreference: 'taxable', intraTax: 'GST18', interTax: 'IGST18',
  sellable: true, rate: null, salesAccount: 'Sales', description: '',
  purchasable: true, purchaseRate: null, purchaseAccount: 'Cost of Goods Sold', purchaseDescription: '', preferredVendor: '',
  active: true, image: null, createdOn: '',
};

/** A select's options, keeping a saved value the list no longer offers. */
const optionsOf = (values: string[], current: string, label: (v: string) => string = (v) => v) =>
  (current && !values.includes(current) ? [current, ...values] : values).map((v) => ({ value: v, label: label(v) }));

function ItemForm({ title, initial, onCancel, onSave }: {
  title: string;
  initial?: Item;
  onCancel: () => void;
  onSave: (item: Item) => void;
}) {
  const [it, setIt] = useState<Item>(initial ?? BLANK);
  const [rate, setRate] = useState(initial?.rate != null ? String(initial.rate) : '');
  const [cost, setCost] = useState(initial?.purchaseRate != null ? String(initial.purchaseRate) : '');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (patch: Partial<Item>) => setIt((cur) => ({ ...cur, ...patch }));

  const save = () => {
    const e: Record<string, string> = {};
    if (!it.name.trim()) e.name = 'Enter the item name.';
    if (it.sellable && !rate.trim()) e.rate = 'Enter the selling price.';
    if (it.sellable && !it.salesAccount) e.salesAccount = 'Select a sales account.';
    if (it.purchasable && !cost.trim()) e.cost = 'Enter the cost price.';
    if (it.purchasable && !it.purchaseAccount) e.purchaseAccount = 'Select a purchase account.';
    if (!it.sellable && !it.purchasable) e.info = 'Select Sales Information or Purchase Information.';
    setErrors(e);
    if (Object.keys(e).length) return;
    onSave({ ...it, name: it.name.trim(), rate: it.sellable ? Number(rate) : null, purchaseRate: it.purchasable ? Number(cost) : null });
  };

  const messages = Object.values(errors);
  const taxable = it.taxPreference === 'taxable';

  return (
    <>
      <PageHeader type="create" title={title} />
      <CreatePage
        footer={(
          <>
            {/* Save FIRST — §7.1. */}
            <Button onClick={save}>Save</Button>
            <Button emphasis="secondary" onClick={onCancel}>Cancel</Button>
          </>
        )}
      >
        <Stack gap={10}>
          {messages.length ? (
            <Banner tone="danger">
              <Stack gap={1}>{messages.map((m) => <Text key={m} as="span" size="body" tone="inherit">{m}</Text>)}</Stack>
            </Banner>
          ) : null}
          <Stack gap={0}>
            <FormSection
              dividerGap="tight"
              trailing={(
                <Stack gap={0} className="w-item-image">
                  <LogoUpload variant="box" src={it.image} label="Drag image(s) here or Browse images" maxBytes={5 * 1024 * 1024}
                    onUpload={(src) => set({ image: src })} onRemove={() => set({ image: null })} />
                </Stack>
              )}
            >
              <FormRow label="Type">
                {() => (
                  <RadioGroup label="Type" hideLabel layout="inline" value={it.type} onChange={(v) => set({ type: v as ItemType })}
                    options={[{ value: 'goods', label: 'Goods' }, { value: 'service', label: 'Service' }]} />
                )}
              </FormRow>
              <FormRow label="Name" required error={errors.name}>
                {({ id, required, error, describedBy }) => (
                  <InputField id={id} required={required} aria-required={required || undefined} error={error}
                    aria-describedby={describedBy} value={it.name} onChange={(e) => set({ name: e.target.value })} />
                )}
              </FormRow>
              <FormRow label="SKU">
                {({ id }) => (
                  <InputField id={id} value={it.sku} placeholder={ITEM_HELP.sku} onChange={(e) => set({ sku: e.target.value })} />
                )}
              </FormRow>
              <FormRow label="Unit">
                {({ id }) => (
                  <Select id={id} placeholder="Select or type to add" options={optionsOf(UNITS, it.unit)}
                    value={it.unit} onChange={(v) => set({ unit: v })} />
                )}
              </FormRow>
              <FormRow label={it.type === 'goods' ? 'HSN Code' : 'SAC'}>
                {({ id }) => <InputField id={id} value={it.hsn} onChange={(e) => set({ hsn: e.target.value })} />}
              </FormRow>
              <FormRow label="Tax Preference" required>
                {({ id, required }) => (
                  <Select id={id} required={required} options={TAX_PREFERENCES.map((t) => ({ value: t.id, label: t.label }))}
                    value={it.taxPreference} onChange={(v) => set({ taxPreference: v as TaxPreference })} />
                )}
              </FormRow>
            </FormSection>

            <FormSection
              last={!taxable}
              dividerGap="tight"
              trailing={(
                <>
                  <Checkbox label="Purchase Information" selection={it.purchasable ? 'checked' : 'unchecked'}
                    onSelectionChange={() => set({ purchasable: !it.purchasable })} />
                  <FormRow label="Cost Price" required={it.purchasable} error={errors.cost}>
                    {({ id, required, error, describedBy }) => (
                      <InputField id={id} required={required} error={error} aria-describedby={describedBy} format="decimal" suffix="INR"
                        disabled={!it.purchasable} value={cost} onChange={(e) => setCost(e.target.value)} />
                    )}
                  </FormRow>
                  <FormRow label="Account" required={it.purchasable} error={errors.purchaseAccount}>
                    {({ id, required, error }) => (
                      <Select id={id} required={required} error={error} disabled={!it.purchasable}
                        options={PURCHASE_ACCOUNTS.map((a) => ({ value: a, label: a, group: 'Expense' }))}
                        value={it.purchaseAccount} onChange={(v) => set({ purchaseAccount: v })} />
                    )}
                  </FormRow>
                  <FormRow label="Description">
                    {({ id }) => (
                      <Textarea id={id} rows={3} disabled={!it.purchasable} value={it.purchaseDescription}
                        onChange={(e) => set({ purchaseDescription: e.target.value })} />
                    )}
                  </FormRow>
                  <FormRow label="Preferred Vendor">
                    {({ id }) => (
                      <Select id={id} placeholder="Select a vendor" disabled={!it.purchasable}
                        options={optionsOf(VENDORS, it.preferredVendor)} value={it.preferredVendor}
                        onChange={(v) => set({ preferredVendor: v })} />
                    )}
                  </FormRow>
                </>
              )}
            >
              <Checkbox label="Sales Information" selection={it.sellable ? 'checked' : 'unchecked'}
                onSelectionChange={() => set({ sellable: !it.sellable })} />
              <FormRow label="Selling Price" required={it.sellable} error={errors.rate}>
                {({ id, required, error, describedBy }) => (
                  <InputField id={id} required={required} error={error} aria-describedby={describedBy} format="decimal" suffix="INR"
                    disabled={!it.sellable} value={rate} onChange={(e) => setRate(e.target.value)} />
                )}
              </FormRow>
              <FormRow label="Account" required={it.sellable} error={errors.salesAccount}>
                {({ id, required, error }) => (
                  <Select id={id} required={required} error={error} disabled={!it.sellable}
                    options={SALES_ACCOUNTS.map((a) => ({ value: a, label: a, group: 'Income' }))}
                    value={it.salesAccount} onChange={(v) => set({ salesAccount: v })} />
                )}
              </FormRow>
              <FormRow label="Description">
                {({ id }) => (
                  <Textarea id={id} rows={3} disabled={!it.sellable} value={it.description}
                    onChange={(e) => set({ description: e.target.value })} />
                )}
              </FormRow>
            </FormSection>

            {taxable ? (
              <FormSection
                last
                trailing={(
                  <FormRow label="Inter State Tax Rate">
                    {({ id }) => (
                      <Select id={id} options={INTER_RATES.map((r) => ({ value: r, label: rateLabel(r) }))}
                        value={it.interTax} onChange={(v) => set({ interTax: v })} />
                    )}
                  </FormRow>
                )}
              >
                <FormRow label="Intra State Tax Rate">
                  {({ id }) => (
                    <Select id={id} options={INTRA_RATES.map((r) => ({ value: r, label: rateLabel(r) }))}
                      value={it.intraTax} onChange={(v) => set({ intraTax: v })} />
                  )}
                </FormRow>
              </FormSection>
            ) : null}
          </Stack>
        </Stack>
      </CreatePage>
    </>
  );
}
