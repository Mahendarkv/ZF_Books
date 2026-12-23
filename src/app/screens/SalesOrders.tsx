import { useMemo, useRef, useState } from 'react';
import {
  ActionBar, Avatar, Button, ColumnConfig, DocumentPreview, Inline, ListIntro, Menu, MiniList, Modal, PageChrome, PageHeader,
  SplitView, Stack, StatusBadge, Surface, Table, Text, useToast,
} from '@canon';
import type {
  ColumnConfigItem, MenuEntry, StatusBadgeStatus, StatusRibbonTone, TableColumn, TableSort,
} from '@canon';
import { SALES_ORDERS, SO_COPY as S, SO_STATUS, SO_VIEWS } from '../data/salesorders';
import type { Progress, SalesOrder, SoStatus } from '../data/salesorders';
import { customerOf, billTo, docLines, docTotals, placeOfSupplyLine, txnTotal } from '../data/sales-doc';
import { ORG_BLOCK, emptyTxn, todayDdMmYyyy } from '../data/sales-txn';
import type { TxnValues } from '../data/sales-txn';
import { paymentTermLabel } from '../data/customers';
import { formatINR } from '../data/home';
import {
  AC_DOWN, DELETE, EDIT, LU_COG, LU_EXPORT, LU_IMPORT, LU_MORE, MAIL, PDF, TICK_BADGE,
} from '../data/books-glyphs';
import { SalesTxnForm } from './SalesTxnForm';
import { SalesTxnDetails } from './SalesTxnDetails';

/**
 * SALES ORDERS — Books' Sales → Sales Orders (zohobooks_web
 * templates/salesorders/list.hbs, salesorders/list/details.hbs,
 * salesorders/new.hbs), from @canon:
 *  · the list: "All Sales Orders ⌄" (Books' views), "+ New", the ⋯ menu,
 *    Date · Sales Order# · Reference# · Customer Name · Order Status · Invoiced ·
 *    Payment · Amount · Expected Shipment Date — Invoiced / Payment as Books'
 *    empty / half / full progress dots; bulk Mark as Confirmed / Delete;
 *  · details: Edit · Send · PDF/Print ▾ · Convert to Invoice · ⋯ (Mark as
 *    Confirmed / Void, Clone, Delete), the "WHAT'S NEXT?" band on a draft,
 *    Books' "Invoice : … | Payment : …" status line, the PDF view and ribbon;
 *  · New / Edit / Clone: the shared sales form with Payment Terms and Delivery
 *    Method, Save as Draft / Save and Send / Cancel.
 */

const glyph = (node: React.ReactNode) => <Stack gap={0} className="size-full">{node}</Stack>;
const caretSm = <Stack gap={0} className="size-icon-xs"><Stack gap={0} className="size-full p-1 box-border">{AC_DOWN}</Stack></Stack>;

/**
 * The order states onto StatusBadge's families: a confirmed order is in flight,
 * a closed one is done, a void one dormant. Invoiced / Payment progress —
 * Books' empty / half / full dots — become a badge that says the state in words.
 */
const TONE: Record<SoStatus, StatusBadgeStatus> = { draft: 'draft', confirmed: 'in-progress', closed: 'success', void: 'void' };
const PROGRESS: Record<Progress, StatusBadgeStatus> = { none: 'draft', partial: 'in-progress', full: 'success' };
const RIBBON: Record<SoStatus, StatusRibbonTone> = { draft: 'draft', confirmed: 'open', closed: 'success', void: 'void' };
const INVOICED: Record<Progress, string> = { none: 'Not Invoiced', partial: 'Partially Invoiced', full: 'Invoiced' };
const PAID: Record<Progress, string> = { none: 'Unpaid', partial: 'Partially Paid', full: 'Paid' };
const nextNumber = (rows: SalesOrder[]) => `SO-${String(rows.reduce((m, s) => Math.max(m, Number(s.number.replace(/\D/g, '')) || 0), 0) + 1).padStart(5, '0')}`;

const toValues = (s: SalesOrder): TxnValues => ({
  customerId: s.customerId, placeOfSupply: customerOf(s.customerId)?.placeOfSupply ?? 'TN', number: s.number, reference: s.reference,
  date: s.date, second: s.shipmentDate, salesperson: s.salesperson, subject: '', paymentTerms: s.paymentTerms,
  deliveryMethod: s.deliveryMethod, lines: s.lines, discount: s.discount, adjustment: s.adjustment, notes: s.notes, terms: s.terms,
});

type FormState = { mode: 'new' } | { mode: 'edit'; id: string } | { mode: 'clone'; id: string } | null;

interface Props {
  creating: boolean;
  onCreate: () => void;
  onCreateDone: () => void;
}

export function SalesOrders({ creating, onCreate, onCreateDone }: Props) {
  const toast = useToast();
  const [rows, setRows] = useState<SalesOrder[]>(SALES_ORDERS);
  const [view, setView] = useState('all');
  const [sort, setSort] = useState<TableSort>({ columnId: 'date', direction: 'desc' });
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [viewMenuOpen, setViewMenuOpen] = useState(false);
  const [configOpen, setConfigOpen] = useState(false);
  const [layout, setLayout] = useState<ColumnConfigItem[]>([
    { id: 'date', label: 'Date', visible: true },
    { id: 'number', label: 'Sales Order#', visible: true, locked: true },
    { id: 'reference', label: 'Reference#', visible: true },
    { id: 'customer', label: 'Customer Name', visible: true },
    { id: 'status', label: 'Order Status', visible: true },
    { id: 'invoiced', label: 'Invoiced', visible: true },
    { id: 'payment', label: 'Payment', visible: true },
    { id: 'amount', label: 'Amount', visible: true },
    { id: 'shipment', label: 'Expected Shipment Date', visible: true },
  ]);
  const [openId, setOpenId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(null);
  const [confirm, setConfirm] = useState<string[] | null>(null);
  const kebab = useRef<HTMLButtonElement>(null);
  const [kebabOpen, setKebabOpen] = useState(false);

  const list = useMemo(() => {
    const filtered = rows.filter((s) => {
      switch (view) {
        case 'all': return true;
        case 'partially_invoiced': return s.invoiced === 'partial';
        case 'invoiced': return s.invoiced === 'full';
        default: return s.status === view;
      }
    });
    const stamp = (d: string) => d.split('/').reverse().join('');
    const key = (s: SalesOrder) => (sort.columnId === 'amount' ? txnTotal(s.lines, s.discount, s.adjustment)
      : sort.columnId === 'number' ? s.number : sort.columnId === 'customer' ? customerOf(s.customerId)?.displayName ?? ''
        : sort.columnId === 'shipment' ? stamp(s.shipmentDate) : stamp(s.date));
    return [...filtered].sort((a, b) => {
      const x = key(a); const y = key(b);
      const r = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y));
      return sort.direction === 'asc' ? r : -r;
    });
  }, [rows, view, sort]);

  const patch = (ids: string[], p: Partial<SalesOrder>, message: string) => {
    setRows((all) => all.map((s) => (ids.includes(s.id) ? { ...s, ...p } : s)));
    setSelected(new Set());
    toast.success(message);
  };
  const remove = (ids: string[]) => {
    setRows((all) => all.filter((s) => !ids.includes(s.id)));
    setSelected(new Set());
    if (openId && ids.includes(openId)) setOpenId(null);
    setConfirm(null);
    toast.success(S.deleted);
  };
  const exportCsv = (current: boolean) => {
    const src = current ? list : rows;
    const lines = [['Order Date', 'SalesOrder Number', 'Reference#', 'Customer Name', 'Status', 'Expected Shipment Date', 'Total'],
      ...src.map((s) => [s.date, s.number, s.reference, customerOf(s.customerId)?.displayName ?? '', SO_STATUS[s.status], s.shipmentDate,
        txnTotal(s.lines, s.discount, s.adjustment).toFixed(2)])];
    const url = URL.createObjectURL(new Blob([lines.map((r) => r.map((v) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)).join(',')).join('\n')], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'Sales_Orders.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  /* ── the form ─────────────────────────────────────────────────────────── */
  if (creating || form) {
    const base = form && form.mode !== 'new' ? rows.find((s) => s.id === form.id) : undefined;
    const close = () => { setForm(null); if (creating) onCreateDone(); };
    const number = form?.mode === 'edit' && base ? base.number : nextNumber(rows);
    const initial = base ? { ...toValues(base), number, ...(form?.mode === 'clone' ? { date: todayDdMmYyyy(), second: '' } : {}) }
      : emptyTxn(number, todayDdMmYyyy());
    return (
      <SalesTxnForm
        kind="so"
        title={form?.mode === 'edit' ? S.editSo : S.newSo}
        initial={initial}
        onCancel={close}
        onSave={(v, mode) => {
          const status: SoStatus = mode === 'send' ? 'confirmed' : form?.mode === 'edit' && base ? base.status : 'draft';
          const next: Omit<SalesOrder, 'id'> = {
            number: v.number, reference: v.reference, customerId: v.customerId, date: v.date, shipmentDate: v.second,
            paymentTerms: v.paymentTerms, deliveryMethod: v.deliveryMethod, salesperson: v.salesperson,
            lines: v.lines.filter((l) => l.itemId), discount: v.discount, adjustment: v.adjustment, notes: v.notes, terms: v.terms,
            status, invoiced: form?.mode === 'edit' && base ? base.invoiced : 'none', paid: form?.mode === 'edit' && base ? base.paid : 'none',
          };
          let id = base?.id ?? '';
          if (form?.mode === 'edit' && base) {
            setRows((all) => all.map((s) => (s.id === base.id ? { ...s, ...next } : s)));
            toast.success(S.updated);
          } else {
            id = `so-${Date.now()}`;
            setRows((all) => [{ id, ...next }, ...all]);
            toast.success(S.added);
          }
          setOpenId(id);
          close();
        }}
      />
    );
  }

  const kebabEntries: MenuEntry[] = [
    { id: 'import', label: S.importSos, icon: glyph(LU_IMPORT), onSelect: () => toast.info('Import opens Books\' import wizard, which is not part of this preview.') },
    { id: 'export', label: S.exportSos, icon: glyph(LU_EXPORT), onSelect: () => exportCsv(false) },
    { id: 'export-v', label: 'Export Current View', onSelect: () => exportCsv(true) },
    { separator: true },
    { id: 'prefs', label: 'Preferences', icon: glyph(LU_COG), onSelect: () => toast.info('Preferences open Settings → Sales Orders.') },
    { id: 'refresh', label: 'Refresh List', onSelect: () => setSelected(new Set()) },
    { id: 'reset', label: 'Reset Column Width', onSelect: () => undefined },
  ];

  const viewLabel = (id: string) => (id === 'all' ? 'All Sales Orders' : SO_VIEWS.find((v) => v.id === id)?.label ?? '');
  const views = SO_VIEWS.map((v) => ({ id: v.id, label: viewLabel(v.id) }));
  const changeView = (v: string) => { setView(v); setSelected(new Set()); setViewMenuOpen(false); };
  const total = (s: SalesOrder) => txnTotal(s.lines, s.discount, s.adjustment);
  const name = (s: SalesOrder) => customerOf(s.customerId)?.displayName ?? '';

  const bulkActions = [
    { id: 'bulk', label: 'Bulk Update', onSelect: () => toast.info('Bulk Update opens Books\' field picker, which is not part of this preview.') },
    { id: 'confirm', label: S.markConfirmed, onSelect: () => patch([...selected].filter((id) => rows.find((s) => s.id === id)?.status === 'draft'), { status: 'confirmed' }, S.confirmed) },
    { id: 'delete', label: 'Delete', onSelect: () => setConfirm([...selected]) },
  ];
  const bulkIcons = [{ id: 'pdf', label: 'PDF', icon: 'pdf' as const, onSelect: () => window.print() }];

  const allColumns: TableColumn<SalesOrder>[] = [
    { id: 'date', header: 'Date', sortable: true, cell: (s) => <Text as="span">{s.date}</Text> },
    {
      id: 'number', header: 'Sales Order#', sortable: true,
      cell: (s) => <Text as="a" href="#" tone="link" weight="medium" onClick={() => setOpenId(s.id)}>{s.number}</Text>,
    },
    { id: 'reference', header: 'Reference#', cell: (s) => <Text as="span" tone="secondary">{s.reference}</Text> },
    {
      id: 'customer', header: 'Customer Name', sortable: true,
      cell: (s) => (
        <Inline gap={3} align="center" grow>
          <Avatar name={name(s)} />
          <Text as="span" truncate>{name(s)}</Text>
        </Inline>
      ),
    },
    { id: 'status', header: 'Order Status', cell: (s) => <StatusBadge status={TONE[s.status]}>{SO_STATUS[s.status]}</StatusBadge> },
    { id: 'invoiced', header: 'Invoiced', cell: (s) => <StatusBadge status={PROGRESS[s.invoiced]}>{INVOICED[s.invoiced]}</StatusBadge> },
    { id: 'payment', header: 'Payment', cell: (s) => <StatusBadge status={PROGRESS[s.paid]}>{PAID[s.paid]}</StatusBadge> },
    { id: 'amount', header: 'Amount', align: 'end', sortable: true, cell: (s) => <Text as="span" weight="medium">{formatINR(total(s))}</Text> },
    { id: 'shipment', header: 'Expected Shipment Date', sortable: true, cell: (s) => <Text as="span">{s.shipmentDate}</Text> },
  ];
  const byId = new Map(allColumns.map((c) => [c.id, c]));
  const columns = layout.filter((l) => l.visible).map((l) => byId.get(l.id)).filter((c): c is TableColumn<SalesOrder> => Boolean(c));

  const open = openId ? rows.find((s) => s.id === openId) : undefined;

  const listHeader = (
    <PageChrome
      bar={selected.size ? (
        <ActionBar count={selected.size} total={list.length} iconActions={bulkIcons} actions={bulkActions} onClear={() => setSelected(new Set())} />
      ) : undefined}
    >
      <PageHeader
        type="list"
        title={viewLabel(view)}
        views={views}
        onViewChange={changeView}
        viewMenuOpen={viewMenuOpen}
        onViewMenuToggle={() => setViewMenuOpen((o) => !o)}
        cta={{ label: 'New', icon: 'plus', onSelect: onCreate }}
        trailing={[{
          id: 'more', label: 'More actions for Sales Orders', icon: 'more', ref: kebab, expanded: kebabOpen,
          onSelect: () => setKebabOpen((o) => !o),
        }]}
      />
    </PageChrome>
  );

  return (
    <>
      {open ? (
        <SplitView
          list={(
            <MiniList
              label="Sales Orders"
              items={list.map((s) => ({
                id: s.id, name: name(s), amount: formatINR(total(s)), meta: [s.number, s.date],
                status: SO_STATUS[s.status], statusVariant: TONE[s.status],
              }))}
              activeId={open.id}
              onActivate={setOpenId}
              selection={{ selected, onChange: setSelected }}
              bar={selected.size ? (
                <ActionBar density="compact" count={selected.size} total={list.length} actions={bulkActions}
                  onToggleAll={(all) => setSelected(all ? new Set(list.map((s) => s.id)) : new Set())}
                  onClear={() => setSelected(new Set())} />
              ) : undefined}
              views={views}
              viewId={view}
              onViewChange={changeView}
              onCreate={onCreate}
              moreEntries={kebabEntries}
            />
          )}
        >
          <SalesOrderDetails
            so={open}
            onClose={() => setOpenId(null)}
            onEdit={() => setForm({ mode: 'edit', id: open.id })}
            onClone={() => setForm({ mode: 'clone', id: open.id })}
            onPatch={(p, msg) => patch([open.id], p, msg)}
            onDelete={() => setConfirm([open.id])}
          />
        </SplitView>
      ) : (
        <Stack gap={0} className="h-full min-h-0">
          {listHeader}
          {rows.length === 0 ? (
            <Stack gap={0} className="flex-1 min-h-0 overflow-auto">
              <ListIntro title={S.emptyTitle} message={S.emptyMessage} action={{ label: S.emptyAction, onSelect: onCreate }} />
            </Stack>
          ) : (
            <Surface tone="default" pad={0} radius="none" className="flex-1 min-h-0">
              <Table
                caption={`${viewLabel(view)} — ${list.length} records`}
                columns={columns}
                rows={list}
                rowKey={(s) => s.id}
                sort={sort}
                onSortChange={setSort}
                placement="page"
                onConfigure={{ label: 'Rearrange the columns', expanded: configOpen, onSelect: () => setConfigOpen(true) }}
                selection={{ selected, onChange: setSelected, allLabel: `Select all ${list.length} sales orders`, rowLabel: (s) => `Select ${s.number}, ${name(s)}` }}
                empty={<Text tone="secondary">There are no sales orders in this view.</Text>}
              />
            </Surface>
          )}
        </Stack>
      )}

      <Menu anchor={kebab} open={kebabOpen} onClose={() => setKebabOpen(false)} align="end" label="More actions for Sales Orders" entries={kebabEntries} />
      <ColumnConfig open={configOpen} onClose={() => setConfigOpen(false)} items={layout} onSave={(next) => { setLayout(next); setConfigOpen(false); }} />

      <Modal
        open={Boolean(confirm)}
        variant="confirm"
        width="sm"
        title="Delete sales order"
        icon={<img src="/illustrations/books/caution.svg" alt="" className="size-16 object-contain" />}
        onRequestClose={() => setConfirm(null)}
        primaryAction={{ label: 'Delete', onSelect: () => confirm && remove(confirm) }}
        secondaryAction={{ label: 'Cancel', onSelect: () => setConfirm(null) }}
      >
        <Text size="body">{confirm && confirm.length > 1 ? `Are you sure you want to delete the ${confirm.length} selected sales orders?` : S.deleteConfirm}</Text>
      </Modal>
    </>
  );
}

function SalesOrderDetails({ so: s, onClose, onEdit, onClone, onPatch, onDelete }: {
  so: SalesOrder;
  onClose: () => void;
  onEdit: () => void;
  onClone: () => void;
  onPatch: (p: Partial<SalesOrder>, message: string) => void;
  onDelete: () => void;
}) {
  const pdfRef = useRef<HTMLButtonElement>(null);
  const moreRef = useRef<HTMLButtonElement>(null);
  const [menu, setMenu] = useState<'pdf' | 'more' | null>(null);
  const toggle = (m: 'pdf' | 'more') => setMenu((cur) => (cur === m ? null : m));
  const confirmIt = () => onPatch({ status: 'confirmed' }, S.confirmed);
  const editable = s.status === 'draft' || s.status === 'confirmed';

  const moreEntries: MenuEntry[] = [
    ...(s.status === 'draft' ? [{ id: 'confirm', label: S.markConfirmed, icon: glyph(TICK_BADGE), onSelect: confirmIt }] : []),
    ...(s.status === 'confirmed' && s.invoiced === 'none' ? [{ id: 'void', label: S.void, onSelect: () => onPatch({ status: 'void' }, S.voided) }] : []),
    { id: 'clone', label: 'Clone', onSelect: onClone },
    { separator: true },
    { id: 'delete', label: 'Delete', icon: glyph(DELETE), onSelect: onDelete },
  ];

  return (
    <SalesTxnDetails
      number={s.number}
      onClose={onClose}
      toolbar={(
        <>
          {editable ? <Button emphasis="secondary" size="sm" icon={glyph(EDIT)} onClick={onEdit}>Edit</Button> : null}
          {s.status !== 'void' ? <Button emphasis="secondary" size="sm" icon={glyph(MAIL)} onClick={() => onPatch(s.status === 'draft' ? { status: 'confirmed' } : {}, S.confirmed)}>Send</Button> : null}
          <Button ref={pdfRef} emphasis="secondary" size="sm" icon={glyph(PDF)} iconRight={caretSm}
            aria-haspopup="menu" aria-expanded={menu === 'pdf'} onClick={() => toggle('pdf')}>PDF/Print</Button>
          {s.status === 'confirmed' ? (
            <Button emphasis="secondary" size="sm" onClick={() => onPatch({ status: 'closed', invoiced: 'full' }, S.converted)}>{S.convertInvoice}</Button>
          ) : null}
          <Button ref={moreRef} emphasis="secondary" size="sm" icon={glyph(LU_MORE)} label="More"
            aria-haspopup="menu" aria-expanded={menu === 'more'} onClick={() => toggle('more')} />
        </>
      )}
      next={s.status === 'draft' ? {
        description: S.sendDesc,
        primary: { label: S.sendTitle, onSelect: confirmIt },
        secondary: { label: S.markConfirmed, onSelect: confirmIt },
      } : null}
    >
      <Menu anchor={pdfRef} open={menu === 'pdf'} onClose={() => setMenu(null)} label="PDF/Print" entries={[
        { id: 'pdf', label: 'PDF', onSelect: () => window.print() },
        { id: 'print', label: 'Print', onSelect: () => window.print() },
      ]} />
      <Menu anchor={moreRef} open={menu === 'more'} onClose={() => setMenu(null)} align="end" label="More" entries={moreEntries} />
      {s.status !== 'draft' && s.status !== 'void' ? (
        <Inline gap={4} align="center">
          <Inline gap={1} align="center">
            <Text as="span" size="body-sm">Invoice</Text>
            <Stack gap={0} className={s.invoiced === 'none' ? 'text-txn-draft' : 'text-txn-accepted'}>
              <Text as="span" size="body-sm" tone="inherit" className="uppercase">: {INVOICED[s.invoiced]}</Text>
            </Stack>
          </Inline>
          <Stack gap={0} className="h-books-icon-lg border-0 border-s border-solid border-list-rule" />
          <Inline gap={1} align="center">
            <Text as="span" size="body-sm">Payment</Text>
            <Stack gap={0} className={s.paid === 'none' ? 'text-txn-draft' : 'text-txn-accepted'}>
              <Text as="span" size="body-sm" tone="inherit" className="uppercase">: {PAID[s.paid]}</Text>
            </Stack>
          </Inline>
        </Inline>
      ) : null}
      <DocumentPreview
        ribbon={{ label: SO_STATUS[s.status], tone: RIBBON[s.status] }}
        org={ORG_BLOCK}
        title="Sales Order"
        number={`Sales Order# ${s.number}`}
        billTo={billTo(s.customerId)}
        meta={[
          { label: 'Order Date', value: s.date },
          ...(s.shipmentDate ? [{ label: 'Expected Shipment Date', value: s.shipmentDate }] : []),
          ...(s.reference ? [{ label: 'Ref#', value: s.reference }] : []),
          { label: 'Payment Terms', value: paymentTermLabel(s.paymentTerms) },
          ...(s.deliveryMethod ? [{ label: 'Delivery Method', value: s.deliveryMethod }] : []),
          ...(s.salesperson ? [{ label: 'Sales person', value: s.salesperson }] : []),
          { label: 'Place Of Supply', value: placeOfSupplyLine(s.customerId) },
        ]}
        lines={docLines(s.lines)}
        totals={docTotals(s.lines, s.discount, s.adjustment)}
        notes={s.notes}
        terms={s.terms}
      />
    </SalesTxnDetails>
  );
}
