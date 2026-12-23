import { useMemo, useRef, useState } from 'react';
import {
  ActionBar, Avatar, Banner, Button, ColumnConfig, CreatePage, DescriptionList, Divider, FormRow, FormSection,
  Inline, InputField, ListIntro, Menu, MiniList, Modal, PageChrome, PageHeader, ProductTable, Select, SplitButton,
  SplitView, Stack, StatusBadge, StatusRibbon, Surface, Table, Text, Textarea, Toggle, useToast,
} from '@canon';
import type {
  ColumnConfigItem, MenuEntry, MiniListItem, ProductColumn, ProductRow, StatusBadgeStatus, StatusRibbonTone,
  TableColumn, TableSort,
} from '@canon';
import {
  ASSEMBLIES, ASSEMBLY_COPY, ASSEMBLY_ERRORS, ASSEMBLY_TOASTS, ASSEMBLY_VIEWS, COMPOSITES, COST, STATUS_LABEL,
  nextReference,
} from '../data/assemblies';
import type { Assembly, AssemblyLine, AssemblyStatus } from '../data/assemblies';
import { LOCATIONS, STOCK, formatDate } from '../data/adjustments';
import { ITEMS } from '../data/items';
import { formatINR } from '../data/home';
import { AC_DOWN, CLOSE, DELETE, EDIT, PDF, TICK_BADGE, UNIFIED_TICK } from '../data/books-glyphs';
import { ActionBand } from './salesParts';

/**
 * ASSEMBLIES — Books' Inventory → Assemblies (zohobooks_web
 * templates/inventory/bundling/list.hbs, list/details.hbs, new.hbs,
 * controllers/inventory/bundling/*, components/common/bundles/list-item.ts,
 * models/items/bundling.js), composed the ZF canon's own way:
 *  · the list: `PageChrome` › `PageHeader type="list"` (All / Draft / Bundled
 *    Assemblies, New, the ⋯ with Import, Export, Refresh List); a page `Table` —
 *    Date, Assembly #, Composite Item, Created By, Quantity, Status
 *    (`StatusBadge`), Total — `ColumnConfig`, bulk Delete in the `ActionBar`;
 *    with nothing to list, Books' intro page (`ListIntro`);
 *  · a record opens in a `SplitView` beside the `MiniList`: the assembly number,
 *    Edit (draft and confirmed), PDF/Print, Mark as Confirmed / Mark As
 *    Assembled, Delete, the "Show PDF View" switch (with Books' corner status
 *    ribbon), the details block and the Items / Services tables;
 *  · the form: `PageHeader type="create"` over a `CreatePage` — Composite Item,
 *    Assembly# (with its auto-number cog), Description, Assembled Date, Quantity
 *    to Assemble ("You can Assemble N units…"), Selling Price, MRP, Location,
 *    Project; Associated Items and Associated Services as `ProductTable`s;
 *    Assemble ▴ Save and Confirm, Save as Draft, Cancel. Assembling consumes the
 *    components' stock.
 */

const glyph = (node: React.ReactNode) => <Stack gap={0} className="size-full">{node}</Stack>;
const caret = <Stack gap={0} className="size-full p-1 box-border">{AC_DOWN}</Stack>;
const itemOf = (id: string) => ITEMS.find((it) => it.id === id);
const compositeOf = (id: string) => COMPOSITES.find((c) => c.id === id);
const qtyText = (n: number) => (Number.isInteger(n) ? n.toFixed(2) : String(n));
const cost = (a: Assembly) => a.components.concat(a.services)
  .reduce((sum, l) => sum + (COST[l.itemId] ?? 0) * Number(l.qty || 0) * a.quantity, 0);
const RIBBON: Record<AssemblyStatus, StatusRibbonTone> = { draft: 'draft', confirmed: 'open', bundled: 'success' };
/** Draft is dormant, Confirmed is in flight, Assembled is done. */
const TONE: Record<AssemblyStatus, StatusBadgeStatus> = { draft: 'draft', confirmed: 'in-progress', bundled: 'success' };
const todayDdMmYyyy = () => '07/12/2026';
/** dd/mm/yyyy → a sortable yyyymmdd. */
const dayKey = (d: string) => d.split('/').reverse().join('');

interface Props {
  creating: boolean;
  onCreate: () => void;
  onCreateDone: () => void;
}

type FormState = { mode: 'new' } | { mode: 'edit'; id: string } | null;

const LAYOUT: ColumnConfigItem[] = [
  { id: 'date', label: 'Date', visible: true },
  { id: 'reference', label: 'Assembly #', visible: true, locked: true },
  { id: 'composite', label: 'Composite Item', visible: true },
  { id: 'createdBy', label: 'Created By', visible: true },
  { id: 'quantity', label: 'Quantity', visible: true },
  { id: 'status', label: 'Status', visible: true },
  { id: 'total', label: 'Total', visible: true },
];

export function Assemblies({ creating, onCreate, onCreateDone }: Props) {
  const toast = useToast();
  const [rows, setRows] = useState<Assembly[]>(ASSEMBLIES);
  //  Stock on hand, consumed as assemblies are assembled.
  const [stock, setStock] = useState<Record<string, number>>(() => Object.fromEntries(
    Object.entries(STOCK).map(([k, v]) => [k, v.qty]),
  ));
  const [view, setView] = useState('all');
  const [viewMenuOpen, setViewMenuOpen] = useState(false);
  const [sort, setSort] = useState<TableSort>({ columnId: 'date', direction: 'desc' });
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [openId, setOpenId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(null);
  const [confirm, setConfirm] = useState<string[] | null>(null);
  const kebab = useRef<HTMLButtonElement>(null);
  const [kebabOpen, setKebabOpen] = useState(false);
  const [layout, setLayout] = useState<ColumnConfigItem[]>(LAYOUT);
  const [configOpen, setConfigOpen] = useState(false);

  //  "Draft Assemblies" is Books' Status.Pending — everything not yet assembled.
  const list = useMemo(() => {
    const filtered = rows.filter((a) => view === 'all'
      || (view === 'draft' ? a.status !== 'bundled' : a.status === 'bundled'));
    const key = (a: Assembly): string | number => ({
      date: dayKey(a.date), reference: a.reference, composite: compositeOf(a.compositeId)?.name ?? '',
      createdBy: a.createdBy, quantity: a.quantity, status: STATUS_LABEL[a.status], total: cost(a),
    }[sort.columnId] ?? dayKey(a.date));
    return [...filtered].sort((x, y) => {
      const [p, q] = [key(x), key(y)];
      const d = typeof p === 'number' && typeof q === 'number' ? p - q : String(p).localeCompare(String(q));
      return sort.direction === 'asc' ? d : -d;
    });
  }, [rows, view, sort]);

  const consume = (a: Assembly) => setStock((cur) => {
    const next = { ...cur };
    a.components.forEach((l) => { next[l.itemId] = (next[l.itemId] ?? 0) - Number(l.qty || 0) * a.quantity; });
    return next;
  });
  const shortOf = (a: Assembly) => a.components.some((l) => Number(l.qty || 0) * a.quantity > (stock[l.itemId] ?? 0));

  const setStatus = (id: string, status: AssemblyStatus) => {
    const a = rows.find((x) => x.id === id);
    if (!a) return;
    if (status === 'bundled') {
      if (shortOf(a)) { toast.error(ASSEMBLY_ERRORS.stock); return; }
      consume(a);
    }
    setRows((all) => all.map((x) => (x.id === id ? { ...x, status } : x)));
    toast.success(status === 'bundled' ? ASSEMBLY_TOASTS.bundled : ASSEMBLY_TOASTS.confirmed);
  };
  const remove = (ids: string[]) => {
    setRows((all) => all.filter((a) => !ids.includes(a.id)));
    setSelected(new Set());
    if (openId && ids.includes(openId)) setOpenId(null);
    setConfirm(null);
    toast.success(ids.length > 1 ? ASSEMBLY_TOASTS.bulkDeleted : ASSEMBLY_TOASTS.deleted);
  };
  const exportCsv = () => {
    const head = ['Date', 'Assembly#', 'Composite Item', 'Status', 'Quantity', 'Item Name', 'Quantity Consumed', 'Location'];
    const esc = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
    const lines = [head, ...rows.flatMap((a) => a.components.map((l) => [a.date, a.reference, compositeOf(a.compositeId)?.name ?? '',
      STATUS_LABEL[a.status], String(a.quantity), itemOf(l.itemId)?.name ?? '', String(Number(l.qty) * a.quantity), a.location]))]
      .map((r) => r.map(esc).join(','));
    const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv' }));
    const link = document.createElement('a');
    link.href = url; link.download = 'Assemblies.csv'; link.click();
    URL.revokeObjectURL(url);
  };

  /* ── the form ─────────────────────────────────────────────────────────── */
  if (creating || form) {
    const base = form && form.mode === 'edit' ? rows.find((a) => a.id === form.id) : undefined;
    const close = () => { setForm(null); if (creating) onCreateDone(); };
    return (
      <AssemblyForm
        initial={base}
        reference={base?.reference ?? nextReference(rows)}
        stock={stock}
        onCancel={close}
        onSave={(asm) => {
          if (asm.status === 'bundled' && shortOf(asm)) return ASSEMBLY_ERRORS.stock;
          if (asm.status === 'bundled') consume(asm);
          let id = asm.id;
          if (base) {
            setRows((all) => all.map((x) => (x.id === asm.id ? asm : x)));
            toast.success(asm.status === 'bundled' && base.status !== 'bundled' ? ASSEMBLY_TOASTS.bundled : ASSEMBLY_TOASTS.updated);
          } else {
            id = `asm-${Date.now()}`;
            setRows((all) => [{ ...asm, id }, ...all]);
            toast.success(asm.status === 'bundled' ? ASSEMBLY_TOASTS.bundled : ASSEMBLY_TOASTS.added);
          }
          setOpenId(id);
          close();
          return null;
        }}
      />
    );
  }

  const kebabEntries: MenuEntry[] = [
    { id: 'import', label: ASSEMBLY_COPY.import, icon: 'import', onSelect: () => toast.info('Import opens Books\' import wizard, which is not part of this preview.') },
    { id: 'export', label: ASSEMBLY_COPY.export, icon: 'export', onSelect: exportCsv },
    { separator: true },
    { id: 'refresh', label: ASSEMBLY_COPY.refresh, icon: 'refresh', onSelect: () => setSelected(new Set()) },
  ];

  const changeView = (v: string) => { setView(v); setSelected(new Set()); setViewMenuOpen(false); };
  const viewLabel = ASSEMBLY_VIEWS.find((v) => v.id === view)?.label ?? ASSEMBLY_VIEWS[0].label;
  const bulkActions = [{ id: 'delete', label: 'Delete', onSelect: () => setConfirm([...selected]) }];

  const allColumns: TableColumn<Assembly>[] = [
    { id: 'date', header: 'Date', sortable: true, cell: (a) => <Text as="span">{formatDate(a.date)}</Text> },
    {
      id: 'reference', header: 'Assembly #', sortable: true,
      cell: (a) => <Text as="a" href="#" tone="link" weight="medium" onClick={() => setOpenId(a.id)}>{a.reference}</Text>,
    },
    { id: 'composite', header: 'Composite Item', sortable: true, cell: (a) => <Text as="span" truncate>{compositeOf(a.compositeId)?.name ?? ''}</Text> },
    {
      id: 'createdBy', header: 'Created By', sortable: true,
      cell: (a) => (
        <Inline gap={3} align="center" grow>
          <Avatar name={a.createdBy} />
          <Text as="span" truncate>{a.createdBy}</Text>
        </Inline>
      ),
    },
    { id: 'quantity', header: 'Quantity', align: 'end', sortable: true, cell: (a) => <Text as="span">{qtyText(a.quantity)}</Text> },
    { id: 'status', header: 'Status', sortable: true, cell: (a) => <StatusBadge status={TONE[a.status]}>{STATUS_LABEL[a.status]}</StatusBadge> },
    { id: 'total', header: 'Total', align: 'end', sortable: true, cell: (a) => <Text as="span" weight="medium">{formatINR(cost(a))}</Text> },
  ];
  const byId = new Map(allColumns.map((c) => [c.id, c]));
  const columns = layout.filter((l) => l.visible).map((l) => byId.get(l.id))
    .filter((c): c is TableColumn<Assembly> => Boolean(c));

  const open = openId ? rows.find((a) => a.id === openId) : undefined;
  const selecting = selected.size > 0;

  const miniItems: MiniListItem[] = list.map((a) => ({
    id: a.id,
    name: compositeOf(a.compositeId)?.name ?? a.reference,
    amount: formatINR(cost(a)),
    meta: [a.reference, formatDate(a.date)],
    status: STATUS_LABEL[a.status],
    statusVariant: TONE[a.status],
  }));

  const confirmModal = (
    <Modal
      open={Boolean(confirm)}
      variant="confirm"
      width="sm"
      title="Delete assembly"
      icon={<img src="/illustrations/books/caution.svg" alt="" className="size-16 object-contain" />}
      onRequestClose={() => setConfirm(null)}
      primaryAction={{ label: 'Delete', onSelect: () => confirm && remove(confirm) }}
      secondaryAction={{ label: 'Cancel', onSelect: () => setConfirm(null) }}
    >
      <Text size="body">{confirm && confirm.length > 1 ? ASSEMBLY_COPY.bulkDeleteConfirm : ASSEMBLY_COPY.deleteConfirm}</Text>
    </Modal>
  );

  if (open) {
    return (
      <>
        <SplitView
          list={(
            <MiniList
              label="Assemblies"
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
              views={ASSEMBLY_VIEWS}
              viewId={view}
              onViewChange={changeView}
              onCreate={onCreate}
              moreEntries={kebabEntries}
            />
          )}
        >
          <AssemblyDetails
            asm={open}
            onClose={() => setOpenId(null)}
            onEdit={() => setForm({ mode: 'edit', id: open.id })}
            onConfirm={() => setStatus(open.id, 'confirmed')}
            onAssemble={() => setStatus(open.id, 'bundled')}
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
          views={ASSEMBLY_VIEWS}
          onViewChange={changeView}
          viewMenuOpen={viewMenuOpen}
          onViewMenuToggle={() => setViewMenuOpen((o) => !o)}
          cta={{ label: 'New', icon: 'plus', onSelect: onCreate }}
          trailing={[{
            id: 'more', label: 'More actions for Assemblies', icon: 'more', ref: kebab,
            expanded: kebabOpen, onSelect: () => setKebabOpen((o) => !o),
          }]}
        />
      </PageChrome>

      <Menu anchor={kebab} open={kebabOpen} onClose={() => setKebabOpen(false)} label="More actions for Assemblies" entries={kebabEntries} />

      <Surface tone="default" pad={0} radius="none" className={rows.length === 0 ? 'flex-1 min-h-0 overflow-auto' : 'flex-1 min-h-0'}>
        {rows.length === 0 ? (
          //  Books' Common::EmptyDetails + EmptylistWorkflow — only when nothing
          //  exists at all; a filtered view with no rows says "No data to display".
          <ListIntro
            title={ASSEMBLY_COPY.emptyTitle}
            message={ASSEMBLY_COPY.emptyMessage}
            action={{ label: ASSEMBLY_COPY.create, onSelect: onCreate }}
            lifecycle={{
              title: ASSEMBLY_COPY.lifecycle,
              image: '/illustrations/books/inventory/assembly-workflow.png',
              image2x: '/illustrations/books/inventory/assembly-workflow@2x.png',
            }}
            workflow={{ title: ASSEMBLY_COPY.workflowHead, items: ASSEMBLY_COPY.workflow }}
          />
        ) : (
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
              allLabel: `Select all ${list.length} assemblies`,
              rowLabel: (a) => `Select ${a.reference}`,
            }}
            empty={<Text tone="secondary">{ASSEMBLY_COPY.noData}</Text>}
          />
        )}
      </Surface>

      <ColumnConfig open={configOpen} onClose={() => setConfigOpen(false)} items={layout}
        onSave={(next) => { setLayout(next); setConfigOpen(false); }} />
      {confirmModal}
    </>
  );
}

/* ── details ───────────────────────────────────────────────────────────────── */

function AssemblyDetails({ asm, onClose, onEdit, onConfirm, onAssemble, onDelete }: {
  asm: Assembly;
  onClose: () => void;
  onEdit: () => void;
  onConfirm: () => void;
  onAssemble: () => void;
  onDelete: () => void;
}) {
  const [pdf, setPdf] = useState(false);
  const pdfRef = useRef<HTMLButtonElement>(null);
  const [pdfOpen, setPdfOpen] = useState(false);
  const comp = compositeOf(asm.compositeId);

  const badge = <StatusBadge status={TONE[asm.status]}>{STATUS_LABEL[asm.status]}</StatusBadge>;
  const fields = [
    { label: ASSEMBLY_COPY.assembledDate, value: formatDate(asm.date) },
    ...(asm.description ? [{ label: 'Description', value: asm.description }] : []),
    { label: 'Location Name', value: asm.location },
    { label: ASSEMBLY_COPY.composite, value: <Text as="span" size="body" tone="link">{comp?.name}</Text> },
    ...(comp?.sku ? [{ label: ASSEMBLY_COPY.compositeSku, value: comp.sku }] : []),
    { label: 'Status', value: badge },
  ];
  const lineTable = (lines: AssemblyLine[], caption: string, head: string) => (
    <Table
      caption={caption}
      placement="card"
      columns={[
        {
          id: 'item', header: head,
          cell: (l: AssemblyLine) => (
            <Stack gap={1}>
              <Text as="span" size="body" tone="link" weight="medium">{itemOf(l.itemId)?.name}</Text>
              {itemOf(l.itemId)?.sku ? <Text as="span" size="body-sm" tone="secondary">SKU: {itemOf(l.itemId)?.sku}</Text> : null}
            </Stack>
          ),
        },
        {
          id: 'per', header: ASSEMBLY_COPY.qtyConsumed, align: 'end',
          cell: (l: AssemblyLine) => (
            <Inline gap={2} align="center" justify="end">
              <Text as="span" size="body">{qtyText(Number(l.qty))}</Text>
              <Text as="span" size="body-sm" tone="secondary">X</Text>
              <Text as="span" size="body">{asm.quantity}</Text>
              <Text as="span" size="body-sm" tone="secondary">{ASSEMBLY_COPY.assemblies}</Text>
            </Inline>
          ),
        },
        {
          id: 'total', header: ASSEMBLY_COPY.totalQtyConsumed, align: 'end',
          cell: (l: AssemblyLine) => <Text as="span">{`${qtyText(Number(l.qty) * asm.quantity)} ${itemOf(l.itemId)?.unit ?? ''}`}</Text>,
        },
        { id: 'rate', header: ASSEMBLY_COPY.costPerUnit, align: 'end', cell: (l: AssemblyLine) => <Text as="span">{formatINR(COST[l.itemId] ?? 0)}</Text> },
        {
          id: 'amount', header: ASSEMBLY_COPY.amount, align: 'end',
          cell: (l: AssemblyLine) => <Text as="span" weight="medium">{formatINR((COST[l.itemId] ?? 0) * Number(l.qty) * asm.quantity)}</Text>,
        },
      ]}
      rows={lines}
      rowKey={(l) => l.key}
    />
  );
  const body = (
    <>
      <DescriptionList layout="inline" items={fields} />
      <Stack gap={4}>
        <Text as="h3" size="body" weight="medium">{ASSEMBLY_COPY.items}</Text>
        {lineTable(asm.components, 'Component items', ASSEMBLY_COPY.itemDetails)}
      </Stack>
      {asm.services.length ? (
        <Stack gap={4}>
          <Text as="h3" size="body" weight="medium">{ASSEMBLY_COPY.services}</Text>
          {lineTable(asm.services, 'Service items', ASSEMBLY_COPY.serviceDetails)}
        </Stack>
      ) : null}
    </>
  );

  return (
    <Stack gap={0} className="flex-1 min-w-0 min-h-0">
      <Inline gap={6} align="center" justify="between" className="px-10 py-bs-4 border-0 border-b border-solid border-list-rule">
        <Text as="h2" size="heading" weight="medium">{asm.reference}</Text>
        <Button emphasis="tertiary" intent="neutral" icon={glyph(CLOSE)} label="Close" onClick={onClose} />
      </Inline>
      <ActionBand label="Assembly actions">
        {asm.status !== 'bundled' ? <Button emphasis="secondary" size="sm" icon={glyph(EDIT)} onClick={onEdit}>Edit</Button> : null}
        <Button ref={pdfRef} emphasis="secondary" size="sm" icon={glyph(PDF)} iconRight={<Stack gap={0} className="size-icon-xs">{caret}</Stack>}
          aria-haspopup="menu" aria-expanded={pdfOpen} onClick={() => setPdfOpen((o) => !o)}>PDF/Print</Button>
        {asm.status === 'draft'
          ? <Button emphasis="secondary" size="sm" icon={glyph(TICK_BADGE)} onClick={onConfirm}>{ASSEMBLY_COPY.markConfirmed}</Button>
          : asm.status === 'confirmed'
            ? <Button emphasis="secondary" size="sm" icon={glyph(UNIFIED_TICK)} onClick={onAssemble}>{ASSEMBLY_COPY.markAssembled}</Button>
            : null}
        <Button emphasis="secondary" size="sm" icon={glyph(DELETE)} onClick={onDelete}>Delete</Button>
      </ActionBand>
      <Menu anchor={pdfRef} open={pdfOpen} onClose={() => setPdfOpen(false)} label="PDF/Print"
        entries={[
          { id: 'pdf', label: 'PDF', onSelect: () => window.print() },
          { id: 'print', label: 'Print', onSelect: () => window.print() },
        ]} />

      <Stack gap={8} className="flex-1 min-h-0 overflow-auto px-10 py-bs-6">
        <Inline justify="end">
          <Toggle label={ASSEMBLY_COPY.showPdf} checked={pdf} onCheckedChange={setPdf} />
        </Inline>
        {pdf ? (
          <Surface tone="default" border="divider" radius="none" pad={12} className="relative shadow-gs-box">
            <StatusRibbon label={STATUS_LABEL[asm.status]} tone={RIBBON[asm.status]} />
            <Stack gap={8}>
              <Inline justify="between" align="start">
                <Stack gap={1} className="ps-16">
                  <Text size="body-lg" weight="semibold">Meedium</Text>
                  <Text size="body-sm" tone="secondary">Chennai Tamil Nadu 600001 India</Text>
                </Stack>
                <Stack gap={1} align="end">
                  <Text as="h3" size="title" weight="regular">ASSEMBLY</Text>
                  <Text size="body-sm" tone="secondary">{ASSEMBLY_COPY.number} {asm.reference}</Text>
                </Stack>
              </Inline>
              {body}
            </Stack>
          </Surface>
        ) : (
          <>
            <Stack gap={2}>
              <Text as="h3" size="heading" weight="regular" className="uppercase">{ASSEMBLY_COPY.details}</Text>
              <Inline gap={2} align="center">
                <Text as="span" size="body" tone="secondary">{ASSEMBLY_COPY.number}</Text>
                <Text as="span" size="body" weight="semibold">{asm.reference}</Text>
              </Inline>
            </Stack>
            <Divider />
            {body}
          </>
        )}
      </Stack>
    </Stack>
  );
}

/* ── the form ──────────────────────────────────────────────────────────────── */

const newLine = (itemId = '', qty = ''): AssemblyLine => ({ key: `l-${Math.random().toString(36).slice(2, 8)}`, itemId, qty });
const GOODS = ITEMS.filter((it) => it.type === 'goods');
const SERVICES = ITEMS.filter((it) => it.type === 'service');

function AssemblyForm({ initial, reference, stock, onCancel, onSave }: {
  initial?: Assembly;
  reference: string;
  stock: Record<string, number>;
  onCancel: () => void;
  /** Returns an error to show, or null when saved. */
  onSave: (asm: Assembly) => string | null;
}) {
  const toast = useToast();
  const [asm, setAsm] = useState<Assembly>(initial ?? {
    id: '', reference, compositeId: '', date: todayDdMmYyyy(), quantity: 1, status: 'draft', description: '',
    location: 'Head Office', project: '', sellingPrice: '', mrp: '', components: [newLine()], services: [],
    createdBy: 'Jenner Dopeson',
  });
  const [qtyInput, setQtyInput] = useState(String(initial?.quantity ?? 1));
  const [errors, setErrors] = useState<string[]>([]);
  const set = (patch: Partial<Assembly>) => setAsm((cur) => ({ ...cur, ...patch }));
  const isEdit = Boolean(initial);
  const comp = compositeOf(asm.compositeId);
  const qty = Number(qtyInput) || 0;
  const used = asm.components.filter((l) => l.itemId && Number(l.qty) > 0);
  const maxAssemble = used.length
    ? Math.max(0, Math.min(...used.map((l) => Math.floor((stock[l.itemId] ?? 0) / Number(l.qty)))))
    : 0;
  const short = used.filter((l) => Number(l.qty || 0) * qty > (stock[l.itemId] ?? 0));

  const pickComposite = (id: string) => {
    const c = compositeOf(id);
    if (!c) { set({ compositeId: '' }); return; }
    set({
      compositeId: id, sellingPrice: String(c.sellingPrice), mrp: String(c.mrp),
      components: c.components.map((x) => newLine(x.itemId, String(x.qty))),
      services: c.services.map((x) => newLine(x.itemId, String(x.qty))),
    });
  };

  const save = (status: AssemblyStatus) => {
    const e: string[] = [];
    if (!asm.compositeId) e.push(ASSEMBLY_ERRORS.composite);
    if (!asm.reference.trim()) e.push(ASSEMBLY_ERRORS.number);
    if (!/^\d{2}\/\d{2}\/\d{4}$/.test(asm.date)) e.push(ASSEMBLY_ERRORS.date);
    if (!(qty > 0)) e.push(ASSEMBLY_ERRORS.qty);
    if (!asm.location) e.push(ASSEMBLY_ERRORS.location);
    setErrors(e);
    if (e.length) return;
    const result = onSave({
      ...asm, quantity: qty, status,
      components: asm.components.filter((l) => l.itemId),
      services: asm.services.filter((l) => l.itemId),
    });
    if (result) setErrors([result]);
  };

  /* The two line tables, as `ProductTable`s: the item is a select, the quantity
     per assembly an input, and the totals / stock / cost read-only. */
  const lineColumns = (which: 'components' | 'services'): ProductColumn[] => [
    {
      id: 'item', label: which === 'components' ? ASSEMBLY_COPY.itemDetails : ASSEMBLY_COPY.serviceDetails,
      kind: 'select', width: 300, min: 180, flex: true, placeholder: 'Type or click to select an item.',
      options: (which === 'components' ? GOODS : SERVICES).map((it) => ({ value: it.id, label: it.name })),
    },
    { id: 'qty', label: ASSEMBLY_COPY.qtyRequired, kind: 'input', width: 160, min: 100, format: 'decimal', placeholder: '0.00' },
    { id: 'total', label: ASSEMBLY_COPY.totalQtyRequired, kind: 'read-only', width: 180, min: 120, align: 'end' },
    ...(which === 'components'
      ? [
        { id: 'available', label: ASSEMBLY_COPY.qtyAvailable, kind: 'read-only' as const, width: 170, min: 120, align: 'end' as const },
        { id: 'cost', label: ASSEMBLY_COPY.costPrice, kind: 'read-only' as const, width: 150, min: 100, align: 'end' as const, muted: true },
      ]
      : [{ id: 'rate', label: ASSEMBLY_COPY.costPerUnit, kind: 'read-only' as const, width: 150, min: 100, align: 'end' as const }]),
  ];
  const lineRows = (lines: AssemblyLine[]): ProductRow[] => lines.map((l) => ({
    id: l.key,
    kind: 'item',
    values: {
      item: l.itemId,
      qty: l.qty,
      total: l.itemId ? qtyText(Number(l.qty || 0) * qty) : '',
      available: l.itemId ? qtyText(stock[l.itemId] ?? 0) : '',
      cost: l.itemId ? formatINR(COST[l.itemId] ?? 0) : '',
      rate: l.itemId ? formatINR(COST[l.itemId] ?? 0) : '',
    },
  }));
  const fromRows = (next: ProductRow[]): AssemblyLine[] => next.filter((r) => r.kind === 'item')
    .map((r) => ({ key: r.id, itemId: r.values?.item ?? '', qty: r.values?.qty ?? '' }));

  return (
    <>
      <PageHeader type="create" title={isEdit ? ASSEMBLY_COPY.editTitle : ASSEMBLY_COPY.newTitle} />
      <CreatePage
        reserveEndLane
        footer={(
          <>
            {/* Books' footer (bundling/new.js firstButton / secondButton), the
                primary first — §7.1: new — Assemble ▴ Save and Confirm, then
                Save as Draft; edit — Save (keeps the status), then Assemble. */}
            {isEdit ? (
              <Button disabled={!asm.compositeId} onClick={() => save(initial?.status === 'confirmed' ? 'confirmed' : 'draft')}>
                {ASSEMBLY_COPY.save}
              </Button>
            ) : null}
            {!isEdit || initial?.status === 'draft' ? (
              <SplitButton emphasis={isEdit ? 'secondary' : 'primary'} size="md" disabled={!asm.compositeId}
                onSelect={() => save('bundled')}
                entries={[{ id: 'confirm', label: ASSEMBLY_COPY.saveConfirm, icon: glyph(TICK_BADGE), onSelect: () => save('confirmed') }]}>
                {ASSEMBLY_COPY.assemble}
              </SplitButton>
            ) : (
              <Button emphasis="secondary" disabled={!asm.compositeId} onClick={() => save('bundled')}>{ASSEMBLY_COPY.assemble}</Button>
            )}
            {isEdit ? null : (
              <Button emphasis="secondary" disabled={!asm.compositeId} onClick={() => save('draft')}>{ASSEMBLY_COPY.saveDraft}</Button>
            )}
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
                  <FormRow label={ASSEMBLY_COPY.assembledDate} required error={errors.includes(ASSEMBLY_ERRORS.date) ? ASSEMBLY_ERRORS.date : undefined}>
                    {({ id, required, error, describedBy }) => (
                      <InputField id={id} required={required} error={error} aria-describedby={describedBy}
                        placeholder="dd/MM/yyyy" value={asm.date} onChange={(e) => set({ date: e.target.value })} />
                    )}
                  </FormRow>
                  <FormRow label={ASSEMBLY_COPY.qtyToAssemble} required error={errors.includes(ASSEMBLY_ERRORS.qty) ? ASSEMBLY_ERRORS.qty : undefined}>
                    {({ id, required, error, describedBy }) => (
                      <Stack gap={2}>
                        <InputField id={id} required={required} error={error} aria-describedby={describedBy} format="decimal"
                          value={qtyInput} onChange={(e) => setQtyInput(e.target.value)} />
                        {asm.compositeId ? <Text as="span" size="body-sm" tone="secondary">{ASSEMBLY_COPY.maxAssemble(maxAssemble)}</Text> : null}
                      </Stack>
                    )}
                  </FormRow>
                  {asm.compositeId ? (
                    <>
                      <FormRow label={ASSEMBLY_COPY.sellingPrice}>
                        {({ id }) => (
                          <InputField id={id} format="decimal" suffix="INR" value={asm.sellingPrice} onChange={(e) => set({ sellingPrice: e.target.value })} />
                        )}
                      </FormRow>
                      <FormRow label={ASSEMBLY_COPY.mrp}>
                        {({ id }) => <InputField id={id} format="decimal" suffix="INR" value={asm.mrp} onChange={(e) => set({ mrp: e.target.value })} />}
                      </FormRow>
                    </>
                  ) : null}
                </>
              )}
            >
              <FormRow label={ASSEMBLY_COPY.composite} required error={errors.includes(ASSEMBLY_ERRORS.composite) ? ASSEMBLY_ERRORS.composite : undefined}>
                {({ id, required, error }) => (
                  <Stack gap={2}>
                    <Select id={id} required={required} error={error} placeholder={ASSEMBLY_COPY.selectComposite}
                      options={COMPOSITES.map((c) => ({ value: c.id, label: c.name }))} value={asm.compositeId} onChange={pickComposite} />
                    {comp?.sku ? <Text as="span" size="caption" tone="secondary">SKU: {comp.sku}</Text> : null}
                  </Stack>
                )}
              </FormRow>
              <FormRow label={ASSEMBLY_COPY.number} required error={errors.includes(ASSEMBLY_ERRORS.number) ? ASSEMBLY_ERRORS.number : undefined}>
                {({ id, required, error, describedBy }) => (
                  <Inline gap={2} align="center">
                    <InputField id={id} required={required} error={error} aria-describedby={describedBy}
                      value={asm.reference} onChange={(e) => set({ reference: e.target.value })} />
                    <Button emphasis="tertiary" intent="neutral" icon="settings" label="Configure assembly number preferences"
                      onClick={() => toast.info('Your assembly numbers are set on auto-generate mode to save your time.')} />
                  </Inline>
                )}
              </FormRow>
              <FormRow label="Description">
                {({ id }) => <Textarea id={id} rows={2} value={asm.description} onChange={(e) => set({ description: e.target.value })} />}
              </FormRow>
              <FormRow label={ASSEMBLY_COPY.location} required error={errors.includes(ASSEMBLY_ERRORS.location) ? ASSEMBLY_ERRORS.location : undefined}>
                {({ id, required, error }) => (
                  <Select id={id} required={required} error={error} placeholder={ASSEMBLY_COPY.location}
                    options={LOCATIONS.map((l) => ({ value: l, label: l }))} value={asm.location} onChange={(v) => set({ location: v })} />
                )}
              </FormRow>
              <FormRow label={ASSEMBLY_COPY.project}>
                {({ id }) => (
                  <Select id={id} placeholder={ASSEMBLY_COPY.selectProject}
                    options={[{ value: 'Warehouse Automation', label: 'Warehouse Automation' }]} value={asm.project} onChange={(v) => set({ project: v })} />
                )}
              </FormRow>
            </FormSection>

            <Stack gap={12}>
              {short.length ? (
                <Banner tone="warning">{ASSEMBLY_COPY.qtyExceed}</Banner>
              ) : null}
              <ProductTable
                title={`${ASSEMBLY_COPY.associatedItems} *`}
                titleTrailing={<Text size="body-sm" tone="secondary">{ASSEMBLY_COPY.addServicesTip}</Text>}
                columns={lineColumns('components')}
                rows={lineRows(asm.components)}
                onRowsChange={(next) => { const lines = fromRows(next); set({ components: lines.length ? lines : [newLine()] }); }}
                onAddRow={() => set({ components: [...asm.components, newLine()] })}
                onAddRows={(n) => set({ components: [...asm.components, ...Array.from({ length: n }, () => newLine())] })}
              />
              {asm.services.length ? (
                <ProductTable
                  title={`${ASSEMBLY_COPY.associatedServices} *`}
                  columns={lineColumns('services')}
                  rows={lineRows(asm.services)}
                  onRowsChange={(next) => set({ services: fromRows(next) })}
                  onAddRow={() => set({ services: [...asm.services, newLine()] })}
                  onAddRows={(n) => set({ services: [...asm.services, ...Array.from({ length: n }, () => newLine())] })}
                />
              ) : (
                <Inline>
                  <Button emphasis="tertiary" icon="plus-circle" onClick={() => set({ services: [newLine()] })}>{ASSEMBLY_COPY.addServices}</Button>
                </Inline>
              )}
            </Stack>
          </Stack>
        </Stack>
      </CreatePage>
    </>
  );
}
