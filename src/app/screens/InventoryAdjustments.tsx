import { useMemo, useRef, useState } from 'react';
import {
  ActionBar, Avatar, Banner, Button, ColumnConfig, CreatePage, DescriptionList, Divider, FormRow, FormSection,
  Inline, InputField, Menu, MiniList, Modal, PageChrome, PageHeader, ProductTable, RadioGroup, Select, SplitView,
  Stack, StatusBadge, Surface, Table, Text, Textarea, Toggle, Upload, useToast,
} from '@canon';
import type {
  ColumnConfigItem, MenuEntry, MiniListItem, ProductColumn, ProductRow, TableColumn, TableSort, UploadFile,
} from '@canon';
import {
  ADJUSTMENTS, ADJUSTMENT_ACCOUNTS, ADJUSTMENT_COPY, ADJUSTMENT_ERRORS, ADJUSTMENT_TOASTS, ADJUSTMENT_VIEWS, LOCATIONS,
  PERIOD_FILTERS, REASONS, STOCK, TYPE_FILTERS, formatDate, inPeriod,
} from '../data/adjustments';
import type { Adjustment, AdjustmentLine, AdjustmentType } from '../data/adjustments';
import { ITEMS } from '../data/items';
import { formatINR } from '../data/home';
import { AC_DOWN, CLOSE, DELETE, EDIT, LU_MORE } from '../data/books-glyphs';
import { ActionBand } from './salesParts';

/**
 * INVENTORY ADJUSTMENTS — Books' Items → Inventory Adjustments (zohobooks_web
 * templates/inventory/adjustments/list.hbs, list/details.hbs, new.hbs,
 * controllers/inventory/adjustments/*, models/items/inventoryadjustments.js),
 * composed the ZF canon's own way:
 *  · the list: `PageChrome` › `PageHeader type="list"` (All / Adjusted / Draft,
 *    New, the FIFO Cost Lot Tracking Report, the Type / Period filter and the ⋯
 *    with Import ▸, Export, Refresh List); a page `Table` — Date, Reason,
 *    Description, Status (`StatusBadge`), Reference Number, Type, Created By /
 *    Time, Last Modified By / Time; `ColumnConfig`; bulk Convert to Adjusted and
 *    Delete in the `ActionBar`;
 *  · a record opens in a `SplitView` beside the `MiniList` as "Adjustment
 *    Details" with Edit, PDF / Print, Convert to Adjusted (drafts), More (Clone,
 *    Delete), Books' "Show PDF View" switch, the field block and "Adjusted Items";
 *  · the form: `PageHeader type="create"` over a `CreatePage` — Mode of
 *    adjustment, Reference Number, Date, Account, Reason, Location, Description,
 *    the items as a `ProductTable` (Quantity Available → New Quantity on hand ↔
 *    Quantity Adjusted, or Current → Changed ↔ Adjusted Value), attachments, and
 *    Convert to Adjusted / Save as Draft / Cancel, with Books' validation messages.
 */

const glyph = (node: React.ReactNode) => <Stack gap={0} className="size-full">{node}</Stack>;
const caret = <Stack gap={0} className="size-full p-1 box-border">{AC_DOWN}</Stack>;
const itemName = (id: string) => ITEMS.find((it) => it.id === id)?.name ?? '';
const itemSku = (id: string) => ITEMS.find((it) => it.id === id)?.sku ?? '';
const GOODS = ITEMS.filter((it) => it.type === 'goods');
const typeLabel = (t: AdjustmentType) => (t === 'quantity' ? 'Quantity' : 'Value');
const signed = (n: number, value: boolean) => (value ? formatINR(n) : n.toFixed(2));
/** dd/mm/yyyy → a sortable yyyymmdd. */
const dayKey = (d: string) => d.slice(0, 10).split('/').reverse().join('');
const todayDdMmYyyy = () => {
  const d = new Date(2026, 11, 7);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
};

interface Props {
  creating: boolean;
  onCreate: () => void;
  onCreateDone: () => void;
  onNavigate?: (section: string) => void;
}

type FormState = { mode: 'new' } | { mode: 'edit' | 'clone'; id: string } | null;

const LAYOUT: ColumnConfigItem[] = [
  { id: 'date', label: 'Date', visible: true, locked: true },
  { id: 'reason', label: 'Reason', visible: true },
  { id: 'description', label: 'Description', visible: true },
  { id: 'status', label: 'Status', visible: true },
  { id: 'reference', label: 'Reference Number', visible: true },
  { id: 'type', label: 'Type', visible: true },
  { id: 'createdBy', label: 'Created By', visible: true },
  { id: 'createdTime', label: 'Created Time', visible: true },
  { id: 'modifiedBy', label: 'Last Modified By', visible: false },
  { id: 'modifiedTime', label: 'Last Modified Time', visible: false },
];

export function InventoryAdjustments({ creating, onCreate, onCreateDone, onNavigate }: Props) {
  const toast = useToast();
  const [rows, setRows] = useState<Adjustment[]>(ADJUSTMENTS);
  const [view, setView] = useState('all');
  const [viewMenuOpen, setViewMenuOpen] = useState(false);
  const [type, setType] = useState('all');
  const [period, setPeriod] = useState('all');
  const [sort, setSort] = useState<TableSort>({ columnId: 'date', direction: 'desc' });
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [openId, setOpenId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(null);
  const [confirm, setConfirm] = useState<string[] | null>(null);
  const kebab = useRef<HTMLButtonElement>(null);
  const [kebabOpen, setKebabOpen] = useState(false);
  const filterRef = useRef<HTMLButtonElement>(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const [layout, setLayout] = useState<ColumnConfigItem[]>(LAYOUT);
  const [configOpen, setConfigOpen] = useState(false);

  const list = useMemo(() => {
    const filtered = rows.filter((a) => (view === 'all' || a.status === view)
      && (type === 'all' || a.type === type) && inPeriod(a, period));
    //  Sort on the VALUE: a dd/mm/yyyy string sorted as text sorts by day-of-month.
    const key = (a: Adjustment): string => ({
      date: dayKey(a.date), reason: a.reason, description: a.description, status: a.status, reference: a.reference,
      type: a.type, createdBy: a.createdBy, createdTime: dayKey(a.createdTime) + a.createdTime.slice(11),
      modifiedBy: a.modifiedBy, modifiedTime: dayKey(a.modifiedTime) + a.modifiedTime.slice(11),
    }[sort.columnId] ?? dayKey(a.date));
    return [...filtered].sort((x, y) => {
      const d = key(x).localeCompare(key(y));
      return sort.direction === 'asc' ? d : -d;
    });
  }, [rows, view, type, period, sort]);

  const convert = (ids: string[]) => {
    setRows((all) => all.map((a) => (ids.includes(a.id) ? { ...a, status: 'adjusted' } : a)));
    setSelected(new Set());
    toast.success(ADJUSTMENT_TOASTS.converted);
  };
  const remove = (ids: string[]) => {
    setRows((all) => all.filter((a) => !ids.includes(a.id)));
    setSelected(new Set());
    if (openId && ids.includes(openId)) setOpenId(null);
    setConfirm(null);
    toast.success(ADJUSTMENT_TOASTS.deleted);
  };
  const exportCsv = () => {
    const head = ['Date', 'Reason', 'Description', 'Status', 'Reference Number', 'Type', 'Item Name', 'Adjusted'];
    const esc = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
    const lines = [head, ...rows.flatMap((a) => a.lines.map((l) => [a.date, a.reason, a.description,
      a.status === 'adjusted' ? 'Adjusted' : 'Draft', a.reference, typeLabel(a.type), itemName(l.itemId), l.adjusted]))]
      .map((r) => r.map(esc).join(','));
    const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'Inventory_Adjustments.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  /* ── the form ─────────────────────────────────────────────────────────── */
  if (creating || form) {
    const base = form && form.mode !== 'new' ? rows.find((a) => a.id === form.id) : undefined;
    const close = () => { setForm(null); if (creating) onCreateDone(); };
    return (
      <AdjustmentForm
        title={form?.mode === 'edit' ? 'Edit Adjustment' : 'New Adjustment'}
        initial={base ? { ...base, reference: form?.mode === 'clone' ? '' : base.reference } : undefined}
        onCancel={close}
        onSave={(adj) => {
          let id = adj.id;
          if (form?.mode === 'edit') {
            setRows((all) => all.map((x) => (x.id === adj.id ? adj : x)));
            toast.success(adj.status === 'adjusted' && base?.status === 'draft' ? ADJUSTMENT_TOASTS.converted : ADJUSTMENT_TOASTS.updated);
          } else {
            id = `adj-${Date.now()}`;
            setRows((all) => [{ ...adj, id }, ...all]);
            toast.success(ADJUSTMENT_TOASTS.added);
          }
          setOpenId(id);
          close();
        }}
      />
    );
  }

  const kebabEntries: MenuEntry[] = [
    {
      id: 'import', label: 'Import', icon: 'import',
      children: [
        { id: 'import-qty', label: 'Import Quantity Adjustments', onSelect: () => toast.info('Import opens Books\' import wizard, which is not part of this preview.') },
        { id: 'import-value', label: 'Import Value Adjustments', onSelect: () => toast.info('Import opens Books\' import wizard, which is not part of this preview.') },
      ],
    },
    { id: 'export', label: 'Export Inventory Adjustments', icon: 'export', onSelect: exportCsv },
    { separator: true },
    { id: 'refresh', label: 'Refresh List', icon: 'refresh', onSelect: () => setSelected(new Set()) },
  ];
  //  Books' "Filter By : Type ⌄  Period ⌄" strip, as the list header's filter.
  const filterEntries: MenuEntry[] = [
    {
      id: 'type', label: 'Type',
      children: TYPE_FILTERS.map((f) => ({ id: `type-${f.id}`, label: f.label, checked: type === f.id, onSelect: () => setType(f.id) })),
    },
    {
      id: 'period', label: 'Period',
      children: PERIOD_FILTERS.map((f) => ({ id: `period-${f.id}`, label: f.label, checked: period === f.id, onSelect: () => setPeriod(f.id) })),
    },
  ];

  const changeView = (v: string) => { setView(v); setSelected(new Set()); setViewMenuOpen(false); };
  const viewLabel = ADJUSTMENT_VIEWS.find((v) => v.id === view)?.label ?? ADJUSTMENT_VIEWS[0].label;
  const draftsPicked = rows.some((a) => selected.has(a.id) && a.status === 'draft');
  const bulkActions = [
    ...(draftsPicked ? [{ id: 'convert', label: 'Convert to Adjusted', onSelect: () => convert([...selected]) }] : []),
    { id: 'delete', label: 'Delete', onSelect: () => setConfirm([...selected]) },
  ];

  const statusBadge = (a: Adjustment) => (
    <StatusBadge status={a.status === 'adjusted' ? 'success' : 'draft'}>{a.status === 'adjusted' ? 'Adjusted' : 'Draft'}</StatusBadge>
  );
  const person = (name: string) => (
    <Inline gap={3} align="center" grow>
      <Avatar name={name} />
      <Text as="span" truncate>{name}</Text>
    </Inline>
  );

  const allColumns: TableColumn<Adjustment>[] = [
    {
      //  The identifying column. Not Reference Number: Books lets it be blank.
      id: 'date', header: 'Date', sortable: true,
      cell: (a) => <Text as="a" href="#" tone="link" weight="medium" truncate onClick={() => setOpenId(a.id)}>{formatDate(a.date)}</Text>,
    },
    //  One line per row, as every canon list: the reason and time never wrap, and
    //  the description is bounded at a field's width and truncated, so a long
    //  one cannot push Created Time under the config cell.
    { id: 'reason', header: 'Reason', sortable: true, cell: (a) => <Text as="span" truncate>{a.reason}</Text> },
    {
      id: 'description', header: 'Description',
      cell: (a) => (
        <Stack gap={0} className="max-w-field-sm min-w-0">
          <Text as="span" tone="secondary" truncate title={a.description}>{a.description}</Text>
        </Stack>
      ),
    },
    { id: 'status', header: 'Status', sortable: true, cell: statusBadge },
    { id: 'reference', header: 'Reference Number', sortable: true, cell: (a) => <Text as="span" tone="secondary">{a.reference}</Text> },
    { id: 'type', header: 'Type', sortable: true, cell: (a) => <Text as="span">{typeLabel(a.type)}</Text> },
    { id: 'createdBy', header: 'Created By', sortable: true, cell: (a) => person(a.createdBy) },
    { id: 'createdTime', header: 'Created Time', sortable: true, cell: (a) => <Text as="span" tone="secondary" truncate>{a.createdTime}</Text> },
    { id: 'modifiedBy', header: 'Last Modified By', sortable: true, cell: (a) => person(a.modifiedBy) },
    { id: 'modifiedTime', header: 'Last Modified Time', sortable: true, cell: (a) => <Text as="span" tone="secondary" truncate>{a.modifiedTime}</Text> },
  ];
  const byId = new Map(allColumns.map((c) => [c.id, c]));
  const columns = layout.filter((l) => l.visible).map((l) => byId.get(l.id))
    .filter((c): c is TableColumn<Adjustment> => Boolean(c));

  const open = openId ? rows.find((a) => a.id === openId) : undefined;
  const selecting = selected.size > 0;

  const miniItems: MiniListItem[] = list.map((a) => ({
    id: a.id,
    name: a.reference || a.reason,
    meta: [a.reference ? a.reason : typeLabel(a.type), formatDate(a.date)],
    status: a.status === 'adjusted' ? 'Adjusted' : 'Draft',
    statusVariant: a.status === 'adjusted' ? 'success' : 'draft',
  }));

  const confirmModal = (
    <Modal
      open={Boolean(confirm)}
      variant="confirm"
      width="sm"
      title="Delete adjustment"
      icon={<img src="/illustrations/books/caution.svg" alt="" className="size-16 object-contain" />}
      onRequestClose={() => setConfirm(null)}
      primaryAction={{ label: 'Delete', onSelect: () => confirm && remove(confirm) }}
      secondaryAction={{ label: 'Cancel', onSelect: () => setConfirm(null) }}
    >
      <Text size="body">
        {confirm && confirm.length > 1 ? `Do you really want to delete the ${confirm.length} selected adjustments?` : ADJUSTMENT_COPY.deleteConfirm}
      </Text>
    </Modal>
  );

  if (open) {
    return (
      <>
        <SplitView
          list={(
            <MiniList
              label="Inventory Adjustments"
              items={miniItems}
              activeId={open.id}
              onActivate={setOpenId}
              selection={{ selected, onChange: setSelected }}
              bar={selecting ? (
                <ActionBar
                  density="compact"
                  count={selected.size}
                  total={list.length}
                  actions={bulkActions}
                  onToggleAll={(next) => setSelected(next ? new Set(list.map((r) => r.id)) : new Set())}
                  onClear={() => setSelected(new Set())}
                />
              ) : undefined}
              views={ADJUSTMENT_VIEWS}
              viewId={view}
              onViewChange={changeView}
              onCreate={onCreate}
              moreEntries={kebabEntries}
            />
          )}
        >
          <AdjustmentDetails
            adj={open}
            onClose={() => setOpenId(null)}
            onEdit={() => setForm({ mode: 'edit', id: open.id })}
            onClone={() => setForm({ mode: 'clone', id: open.id })}
            onConvert={() => convert([open.id])}
            onDelete={() => setConfirm([open.id])}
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
          <ActionBar count={selected.size} total={list.length} actions={bulkActions} onClear={() => setSelected(new Set())} />
        ) : undefined}
      >
        <PageHeader
          type="list"
          title={viewLabel}
          views={ADJUSTMENT_VIEWS}
          onViewChange={changeView}
          viewMenuOpen={viewMenuOpen}
          onViewMenuToggle={() => setViewMenuOpen((o) => !o)}
          actions={[{
            id: 'fifo', label: ADJUSTMENT_COPY.fifo, icon: 'reports', onSelect: () => onNavigate?.('reports'),
          }]}
          cta={{ label: 'New', icon: 'plus', onSelect: onCreate }}
          trailing={[
            {
              id: 'more', label: 'More actions for Inventory Adjustments', icon: 'more', ref: kebab,
              expanded: kebabOpen, onSelect: () => setKebabOpen((o) => !o),
            },
            {
              id: 'filter', label: 'Filter inventory adjustments', icon: 'filter', ref: filterRef,
              expanded: filterOpen, onSelect: () => setFilterOpen((o) => !o),
            },
          ]}
        />
      </PageChrome>

      <Menu anchor={kebab} open={kebabOpen} onClose={() => setKebabOpen(false)} label="More actions for Inventory Adjustments" entries={kebabEntries} />
      <Menu anchor={filterRef} open={filterOpen} onClose={() => setFilterOpen(false)} align="end" label="Filter inventory adjustments" entries={filterEntries} />

      {rows.length === 0 ? (
        <Surface tone="default" pad={0} radius="none" className="flex-1 min-h-0">
          <Stack gap={6} align="center" className="py-20 px-10 text-center">
            <Text as="h2" size="subheading" weight="semibold">{ADJUSTMENT_COPY.emptyTitle}</Text>
            <Text size="body" tone="secondary">{ADJUSTMENT_COPY.emptyMessage}</Text>
            <Button onClick={onCreate}>{ADJUSTMENT_COPY.create}</Button>
          </Stack>
        </Surface>
      ) : (
        <Surface tone="default" pad={0} radius="none" className="flex-1 min-h-0">
          <Table
            caption={`${viewLabel} — ${list.length} records`}
            columns={columns}
            rows={list}
            rowKey={(a) => a.id}
            sort={sort}
            onSortChange={setSort}
            placement="page"
            onConfigure={{ label: 'Rearrange the columns', expanded: configOpen, onSelect: () => setConfigOpen(true) }}
            selection={{
              selected,
              onChange: setSelected,
              allLabel: `Select all ${list.length} adjustments`,
              rowLabel: (a) => `Select ${a.reference || formatDate(a.date)}, ${a.reason}`,
            }}
            empty={<Text tone="secondary">No Records Found</Text>}
          />
        </Surface>
      )}

      <ColumnConfig open={configOpen} onClose={() => setConfigOpen(false)} items={layout}
        onSave={(next) => { setLayout(next); setConfigOpen(false); }} />
      {confirmModal}
    </>
  );
}

/* ── details ───────────────────────────────────────────────────────────────── */

function AdjustmentDetails({ adj, onClose, onEdit, onClone, onConvert, onDelete }: {
  adj: Adjustment;
  onClose: () => void;
  onEdit: () => void;
  onClone: () => void;
  onConvert: () => void;
  onDelete: () => void;
}) {
  const [pdf, setPdf] = useState(false);
  const pdfRef = useRef<HTMLButtonElement>(null);
  const [pdfOpen, setPdfOpen] = useState(false);
  const more = useRef<HTMLButtonElement>(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const isValue = adj.type === 'value';

  const fields = [
    { label: 'Date', value: formatDate(adj.date) },
    { label: 'Reason', value: adj.reason },
    { label: 'Status', value: adj.status === 'adjusted' ? 'Adjusted' : 'Draft' },
    { label: 'Account', value: adj.account },
    { label: 'Adjustment Type', value: typeLabel(adj.type) },
    { label: 'Location Name', value: adj.location },
    ...(adj.reference ? [{ label: 'Reference Number', value: adj.reference }] : []),
    { label: 'Adjusted By', value: adj.createdBy },
    { label: 'Created Time', value: adj.createdTime },
    ...(adj.description ? [{ label: 'Description', value: adj.description }] : []),
  ];
  const items = (
    <Table
      caption="Adjusted Items"
      placement="card"
      columns={[
        {
          id: 'item', header: 'Item Details',
          cell: (l: AdjustmentLine) => (
            <Stack gap={1}>
              <Text as="span" size="body">{itemName(l.itemId)}</Text>
              {itemSku(l.itemId) ? <Text as="span" size="body-sm" tone="secondary">SKU: {itemSku(l.itemId)}</Text> : null}
            </Stack>
          ),
        },
        {
          id: 'adj', header: isValue ? 'Adjusted Value' : 'Quantity Adjusted', align: 'end',
          cell: (l: AdjustmentLine) => <Text as="span" weight="medium">{signed(Number(l.adjusted), isValue)}</Text>,
        },
      ]}
      rows={adj.lines}
      rowKey={(l) => l.key}
    />
  );

  return (
    <Stack gap={0} className="flex-1 min-w-0 min-h-0">
      <Inline gap={6} align="center" justify="between" className="px-10 py-bs-4 border-0 border-b border-solid border-list-rule">
        <Text as="h2" size="heading" weight="medium">Adjustment Details</Text>
        <Button emphasis="tertiary" intent="neutral" icon={glyph(CLOSE)} label="Close" onClick={onClose} />
      </Inline>
      <ActionBand label="Adjustment actions">
        <Button emphasis="secondary" size="sm" icon={glyph(EDIT)} onClick={onEdit}>Edit</Button>
        <Button ref={pdfRef} emphasis="secondary" size="sm" iconRight={<Stack gap={0} className="size-icon-xs">{caret}</Stack>}
          aria-haspopup="menu" aria-expanded={pdfOpen} onClick={() => setPdfOpen((o) => !o)}>PDF/Print</Button>
        {adj.status === 'draft' ? <Button size="sm" onClick={onConvert}>Convert to Adjusted</Button> : null}
        <Button ref={more} emphasis="secondary" size="sm" icon={glyph(LU_MORE)} label="More"
          aria-haspopup="menu" aria-expanded={moreOpen} onClick={() => setMoreOpen((o) => !o)} />
      </ActionBand>
      <Menu anchor={pdfRef} open={pdfOpen} onClose={() => setPdfOpen(false)} label="PDF/Print"
        entries={[
          { id: 'pdf', label: 'PDF', onSelect: () => window.print() },
          { id: 'print', label: 'Print', onSelect: () => window.print() },
        ]} />
      <Menu anchor={more} open={moreOpen} onClose={() => setMoreOpen(false)} label="More"
        entries={[
          { id: 'clone', label: 'Clone', onSelect: onClone },
          { id: 'delete', label: 'Delete', tone: 'danger', icon: glyph(DELETE), onSelect: onDelete },
        ]} />

      <Stack gap={8} className="flex-1 min-h-0 overflow-auto px-10 py-bs-6">
        <Inline justify="end">
          <Toggle label="Show PDF View" checked={pdf} onCheckedChange={setPdf} />
        </Inline>
        {pdf ? (
          <Surface tone="default" border="divider" radius="none" pad={12} className="shadow-gs-box">
            <Stack gap={8}>
              <Inline justify="between" align="start">
                <Stack gap={1}>
                  <Text size="body-lg" weight="semibold">Meedium</Text>
                  <Text size="body-sm" tone="secondary">Chennai Tamil Nadu 600001 India</Text>
                </Stack>
                <Text as="h3" size="title" weight="regular">INVENTORY ADJUSTMENT</Text>
              </Inline>
              <DescriptionList layout="inline" items={fields} />
              {items}
            </Stack>
          </Surface>
        ) : (
          <>
            <DescriptionList layout="inline" items={fields} />
            <Divider />
            <Stack gap={4}>
              <Text as="h3" size="body" weight="medium">Adjusted Items</Text>
              {items}
            </Stack>
          </>
        )}
      </Stack>
    </Stack>
  );
}

/* ── the form ──────────────────────────────────────────────────────────────── */

const newLine = (): AdjustmentLine => ({ key: `l-${Math.random().toString(36).slice(2, 8)}`, itemId: '', available: 0, adjusted: '' });

const BLANK: Adjustment = {
  id: '', type: 'quantity', reference: '', date: todayDdMmYyyy(), account: 'Cost of Goods Sold', reason: '',
  location: 'Head Office', description: '', status: 'draft', lines: [newLine()],
  createdBy: 'Jenner Dopeson', createdTime: '', modifiedBy: 'Jenner Dopeson', modifiedTime: '',
};

function AdjustmentForm({ title, initial, onCancel, onSave }: {
  title: string;
  initial?: Adjustment;
  onCancel: () => void;
  onSave: (adj: Adjustment) => void;
}) {
  const [adj, setAdj] = useState<Adjustment>(initial ?? BLANK);
  const [errors, setErrors] = useState<string[]>([]);
  const [files, setFiles] = useState<UploadFile[]>([]);
  //  What the user typed into "New Quantity on hand", kept raw so "12." survives
  //  until the next keystroke; the adjusted figure is derived from it.
  const [rawNew, setRawNew] = useState<Record<string, string>>({});
  const set = (patch: Partial<Adjustment>) => setAdj((cur) => ({ ...cur, ...patch }));
  const isValue = adj.type === 'value';
  const availableOf = (itemId: string) => (isValue ? STOCK[itemId]?.value : STOCK[itemId]?.qty) ?? 0;
  const newOf = (l: AdjustmentLine) => rawNew[l.key]
    ?? (l.itemId && l.adjusted !== '' && !Number.isNaN(Number(l.adjusted)) ? String(availableOf(l.itemId) + Number(l.adjusted)) : '');

  const save = (status: 'draft' | 'adjusted') => {
    const e: string[] = [];
    const used = adj.lines.filter((l) => l.itemId);
    if (!used.length) e.push(ADJUSTMENT_ERRORS.item);
    if (used.some((l) => !l.adjusted.trim() || Number(l.adjusted) === 0 || Number.isNaN(Number(l.adjusted)))) {
      e.push(isValue ? ADJUSTMENT_ERRORS.value : ADJUSTMENT_ERRORS.qty);
    }
    if (!adj.account) e.push(ADJUSTMENT_ERRORS.account);
    if (adj.description.length > 500) e.push(ADJUSTMENT_ERRORS.notes);
    if (!/^\d{2}\/\d{2}\/\d{4}$/.test(adj.date)) e.push(ADJUSTMENT_ERRORS.date);
    if (!adj.reason) e.push(ADJUSTMENT_ERRORS.reason);
    if (!adj.location) e.push(ADJUSTMENT_ERRORS.location);
    setErrors(e);
    if (e.length) return;
    const stamp = `${adj.date} 09:30 AM`;
    onSave({
      ...adj, status, lines: used,
      createdTime: adj.createdTime || stamp, modifiedTime: stamp,
    });
  };

  const switchMode = (t: AdjustmentType) => {
    setRawNew({});
    set({
      type: t,
      lines: adj.lines.map((l) => ({ ...l, adjusted: '', available: l.itemId ? ((t === 'value' ? STOCK[l.itemId]?.value : STOCK[l.itemId]?.qty) ?? 0) : 0 })),
    });
  };

  /* The line items, as `ProductTable` rows: the item is a select, the stock on
     hand is read-only, and New ↔ Adjusted are two inputs that drive each other. */
  const columns: ProductColumn[] = [
    {
      id: 'item', label: 'Item Details', kind: 'select', width: 320, min: 180, flex: true,
      options: GOODS.map((it) => ({ value: it.id, label: it.name })), placeholder: 'Type or click to select an item.',
    },
    { id: 'available', label: isValue ? 'Current Value' : 'Quantity Available', kind: 'read-only', width: 180, min: 120, align: 'end' },
    {
      id: 'new', label: isValue ? 'Changed Value' : 'New Quantity on hand', kind: 'input', width: 200, min: 120,
      format: 'decimal', placeholder: '0.00',
    },
    {
      id: 'adjusted', label: isValue ? 'Adjusted Value' : 'Quantity Adjusted', kind: 'input', width: 200, min: 120,
      placeholder: 'Eg. +10, -10',
    },
  ];
  const productRows: ProductRow[] = adj.lines.map((l) => ({
    id: l.key,
    kind: 'item',
    values: {
      item: l.itemId,
      available: l.itemId ? (isValue ? formatINR(availableOf(l.itemId)) : availableOf(l.itemId).toFixed(2)) : '',
      new: newOf(l),
      adjusted: l.adjusted,
    },
  }));
  const onRowsChange = (next: ProductRow[]) => {
    const raw = { ...rawNew };
    const lines = next.filter((r) => r.kind === 'item').map((r): AdjustmentLine => {
      const v = r.values ?? {};
      const prev = adj.lines.find((l) => l.key === r.id);
      const itemId = v.item ?? '';
      if (!prev || itemId !== prev.itemId) {
        delete raw[r.id];
        return { key: r.id, itemId, available: itemId ? availableOf(itemId) : 0, adjusted: prev && itemId === prev.itemId ? prev.adjusted : '' };
      }
      if ((v.new ?? '') !== newOf(prev)) {
        const typed = v.new ?? '';
        raw[r.id] = typed;
        const n = Number(typed);
        return { ...prev, adjusted: typed === '' || Number.isNaN(n) ? '' : String(Math.round((n - availableOf(itemId)) * 100) / 100) };
      }
      if ((v.adjusted ?? '') !== prev.adjusted) delete raw[r.id];
      return { ...prev, adjusted: v.adjusted ?? '' };
    });
    setRawNew(raw);
    set({ lines: lines.length ? lines : [newLine()] });
  };

  const err = (m: string) => (errors.includes(m) ? m : undefined);
  const adjusted = Boolean(initial && initial.status === 'adjusted');

  return (
    <>
      <PageHeader type="create" title={title} />
      <CreatePage
        reserveEndLane
        footer={(
          <>
            {/* The primary first — §7.1. An adjusted record only saves. */}
            {adjusted
              ? <Button onClick={() => save('adjusted')}>Save</Button>
              : <Button onClick={() => save('adjusted')}>Convert to Adjusted</Button>}
            {adjusted ? null : <Button emphasis="secondary" onClick={() => save('draft')}>Save as Draft</Button>}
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
              trailing={(
                <>
                  <FormRow label="Date" required error={err(ADJUSTMENT_ERRORS.date)}>
                    {({ id, required, error, describedBy }) => (
                      <InputField id={id} required={required} error={error} aria-describedby={describedBy}
                        placeholder="dd/MM/yyyy" value={adj.date} onChange={(e) => set({ date: e.target.value })} />
                    )}
                  </FormRow>
                  <FormRow label="Location" required error={err(ADJUSTMENT_ERRORS.location)}>
                    {({ id, required, error }) => (
                      <Select id={id} required={required} error={error} placeholder="Location"
                        options={LOCATIONS.map((l) => ({ value: l, label: l }))} value={adj.location} onChange={(v) => set({ location: v })} />
                    )}
                  </FormRow>
                </>
              )}
            >
              <FormRow label="Mode of adjustment">
                {() => (
                  <RadioGroup label="Mode of adjustment" hideLabel layout="stacked" value={adj.type} onChange={(v) => switchMode(v as AdjustmentType)}
                    options={[{ value: 'quantity', label: 'Quantity Adjustment' }, { value: 'value', label: 'Value Adjustment' }]} />
                )}
              </FormRow>
              <FormRow label="Reference Number">
                {({ id }) => <InputField id={id} value={adj.reference} onChange={(e) => set({ reference: e.target.value })} />}
              </FormRow>
              <FormRow label="Account" required error={err(ADJUSTMENT_ERRORS.account)}>
                {({ id, required, error }) => (
                  <Select id={id} required={required} error={error}
                    options={ADJUSTMENT_ACCOUNTS.map((a) => ({ value: a, label: a, group: a === 'Inventory Asset' ? 'Stock' : 'Expense' }))}
                    value={adj.account} onChange={(v) => set({ account: v })} />
                )}
              </FormRow>
              <FormRow label="Reason" required error={err(ADJUSTMENT_ERRORS.reason)}>
                {({ id, required, error }) => (
                  <Select id={id} required={required} error={error} placeholder="Select a reason"
                    options={REASONS.map((r) => ({ value: r, label: r }))} value={adj.reason} onChange={(v) => set({ reason: v })} />
                )}
              </FormRow>
              <FormRow label="Description" error={err(ADJUSTMENT_ERRORS.notes)}>
                {({ id, error, describedBy }) => (
                  <Textarea id={id} rows={3} error={error} aria-describedby={describedBy} placeholder={ADJUSTMENT_COPY.descPlaceholder}
                    value={adj.description} onChange={(e) => set({ description: e.target.value })} />
                )}
              </FormRow>
            </FormSection>

            <Stack gap={12}>
              <ProductTable
                title="Item Details"
                columns={columns}
                rows={productRows}
                onRowsChange={onRowsChange}
                onAddRow={() => set({ lines: [...adj.lines, newLine()] })}
                onAddRows={(n) => set({ lines: [...adj.lines, ...Array.from({ length: n }, newLine)] })}
              />
              <Stack gap={0} className="max-w-modal-sm">
                <Upload
                  title={ADJUSTMENT_COPY.attach}
                  hint="You can upload a maximum of 5 files, 10MB each"
                  multiple
                  maxSize={10 * 1024 * 1024}
                  files={files}
                  onAdd={(added) => setFiles((cur) => [...cur, ...added.slice(0, 5 - cur.length).map((f) => ({
                    id: `${f.name}-${f.size}`, name: f.name, size: f.size, state: 'complete' as const,
                  }))])}
                  onRemove={(id) => setFiles((cur) => cur.filter((f) => f.id !== id))}
                  onRetry={() => undefined}
                  onCancel={(id) => setFiles((cur) => cur.filter((f) => f.id !== id))}
                />
              </Stack>
            </Stack>
          </Stack>
        </Stack>
      </CreatePage>
    </>
  );
}
