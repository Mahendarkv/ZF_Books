import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActionBar, Avatar, ColumnConfig, Inline, ListIntro, Menu, MiniList, Modal, PageChrome, PageHeader, SplitView,
  StatusBadge, Stack, Surface, Table, Text, useToast,
} from '@canon';
import type {
  ColumnConfigItem, MenuEntry, MiniListItem, StatusBadgeStatus, TableColumn, TableSort,
} from '@canon';
import {
  INVOICE_COPY, INVOICE_ERRORS, INVOICE_TOASTS, INVOICE_VIEWS, TODAY, nextInvoiceNumber, statusText,
} from '../data/invoices';
import type { Invoice, InvoiceStatus } from '../data/invoices';
import { formatINR } from '../data/home';
import {
  customerName, customerOf, invoiceBalance, invoiceStatus, invoiceTotals, paidOn, creditedOn, peekIntent, takeIntent,
  updateSales, useSales,
} from './useSales';
import type { SalesState } from './useSales';
import { downloadCsv, glyph } from './salesKit';
import { InvoiceForm } from './NewInvoice';
import { InvoiceDetails } from './InvoiceDetails';
import { PaymentForm } from './PaymentsReceived';
import { CreditNoteForm, UseCreditsModal } from './CreditNotes';
import { LU_EXPORT, LU_IMPORT, LU_PLUS, PREFERENCE } from '../data/books-glyphs';

/**
 * SALES → INVOICES — Books' Invoices module (zohobooks_web
 * templates/invoices/list.hbs, list/details.hbs, new.hbs,
 * controllers/invoices/list.js, list/details.js), composed from @canon in the ZF
 * canon's list pattern — PageChrome + PageHeader type="list" + Table placement="page"
 * (StatusBadge, Avatar, ColumnConfig, ActionBar), and SplitView + MiniList beside an
 * open record; forms on CreatePage + FormSection / FormRow:
 *  · the list: "All Invoices ⌄" (All / Draft / Customer Viewed / Partially Paid /
 *    Unpaid / Overdue / Paid / Void), "New ⌄" (`createActionList`: New Recurring
 *    Invoice, New Credit Note) and ⋯ (Import / Export Invoices, Export Current
 *    View, Preferences, Refresh List, Reset Column Width); Date, Invoice#, Order
 *    Number, Customer Name, Status ("OVERDUE BY 53 DAYS", in Books' colours), Due
 *    Date, Amount, Balance Due; bulk Mark As Sent / Delete; with nothing at all,
 *    Books' intro ("It's time to get paid!");
 *  · an invoice beside the mini list (InvoiceDetails.tsx);
 *  · New / Edit / Clone (NewInvoice.tsx), Record Payment (PaymentsReceived.tsx's
 *    form, inside the invoice as Books does) and Create Credit Note (CreditNotes.tsx's
 *    form, seeded from the invoice).
 */

interface Props {
  creating: boolean;
  onCreate: () => void;
  onCreateDone: () => void;
  onNavigate: (section: string, create?: boolean) => void;
}

type Mode =
  | { kind: 'new'; seed?: Partial<Invoice> }
  | { kind: 'edit'; id: string }
  | { kind: 'payment'; invoiceId: string }
  | { kind: 'credit'; invoiceId: string }
  | null;

/**
 * Books' six invoice states onto the badge's families: Sent and Overdue are
 * Attention (`pending`, the orange `overdue`), Partially Paid is in flight,
 * Paid is terminal-good, Draft and Void are dormant.
 */
const STATUS_TONE: Record<InvoiceStatus, StatusBadgeStatus> = {
  draft: 'draft', sent: 'pending', overdue: 'overdue', partially_paid: 'in-progress', paid: 'success', void: 'void',
};

/** dd/MM/yyyy → a sortable number. Sort on the value, never on the rendered cell. */
const dayValue = (d: string) => { const [dd, mm, yy] = d.split('/').map(Number); return (yy || 0) * 10000 + (mm || 0) * 100 + (dd || 0); };

const COLUMN_LAYOUT: ColumnConfigItem[] = [
  { id: 'date', label: 'Date', visible: true },
  { id: 'number', label: 'Invoice#', visible: true, locked: true },
  { id: 'order', label: 'Order Number', visible: true },
  { id: 'customer', label: 'Customer Name', visible: true },
  { id: 'status', label: 'Status', visible: true },
  { id: 'due', label: 'Due Date', visible: true },
  { id: 'amount', label: 'Amount', visible: true },
  { id: 'balance', label: 'Balance Due', visible: true },
];

const inView = (view: string, st: InvoiceStatus) => view === 'all'
  || (view === 'unpaid' ? ['sent', 'overdue', 'partially_paid'].includes(st) : view === st);

const historyNow = (text: string, by: string) => ({
  date: TODAY, time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }), text, by,
});

const cloneOf = (inv: Invoice): Partial<Invoice> => ({
  customerId: inv.customerId, placeOfSupply: inv.placeOfSupply, orderNumber: inv.orderNumber,
  paymentTerms: inv.paymentTerms, salesperson: inv.salesperson, subject: inv.subject,
  lines: inv.lines.map((l, i) => ({ ...l, key: `clone-${Date.now()}-${i}` })), discount: inv.discount,
  adjustment: inv.adjustment, withholding: inv.withholding, taxOverride: inv.taxOverride, notes: inv.notes, terms: inv.terms,
});

export function Invoices({ creating, onCreate, onCreateDone, onNavigate }: Props) {
  const toast = useToast();
  const s = useSales();
  const [intent] = useState(peekIntent);
  const [view, setView] = useState(intent?.kind === 'invoice-view' ? intent.view : 'all');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [openId, setOpenId] = useState<string | null>(intent?.kind === 'open-invoice' ? intent.id : null);
  const [mode, setMode] = useState<Mode>(null);
  const [confirm, setConfirm] = useState<{ kind: 'delete'; ids: string[] } | { kind: 'void'; id: string } | null>(null);
  const [creditsFor, setCreditsFor] = useState<string | null>(null);
  const kebab = useRef<HTMLButtonElement>(null);
  const [kebabOpen, setKebabOpen] = useState(false);
  const [viewMenuOpen, setViewMenuOpen] = useState(false);
  const [sort, setSort] = useState<TableSort>({ columnId: 'date', direction: 'desc' });
  const [layout, setLayout] = useState<ColumnConfigItem[]>(COLUMN_LAYOUT);
  const [configOpen, setConfigOpen] = useState(false);
  useEffect(() => {
    if (intent?.kind === 'invoice-view' || intent?.kind === 'open-invoice') takeIntent();
  }, [intent]);

  const rows = s.invoices;
  const list = useMemo(() => rows.filter((inv) => inView(view, invoiceStatus(s, inv))), [rows, view, s]);

  const patch = (id: string, fn: (inv: Invoice) => Invoice) =>
    updateSales((st) => ({ invoices: st.invoices.map((i) => (i.id === id ? fn(i) : i)) }));
  const markSent = (ids: string[]) => {
    updateSales((st) => ({
      invoices: st.invoices.map((i) => (ids.includes(i.id) && i.state === 'draft'
        ? { ...i, state: 'sent', history: [historyNow('Invoice marked as sent.', i.createdBy), ...i.history] } : i)),
    }));
    setSelected(new Set());
    toast.success(INVOICE_TOASTS.sent);
  };
  const hasMoney = (st: SalesState, id: string) => paidOn(st, id) + creditedOn(st, id) > 0;
  const remove = (ids: string[]) => {
    if (ids.some((id) => hasMoney(s, id))) { toast.error(INVOICE_ERRORS.paidDelete); setConfirm(null); return; }
    updateSales((st) => ({ invoices: st.invoices.filter((i) => !ids.includes(i.id)) }));
    setSelected(new Set());
    if (openId && ids.includes(openId)) setOpenId(null);
    setConfirm(null);
    toast.success(ids.length > 1 ? INVOICE_TOASTS.bulkDeleted : INVOICE_TOASTS.deleted);
  };
  const exportCsv = (which: Invoice[]) => downloadCsv('Invoice.csv',
    ['Invoice Date', 'Invoice Number', 'Order Number', 'Customer Name', 'Invoice Status', 'Due Date', 'Total', 'Balance'],
    which.map((i) => [i.date, i.number, i.orderNumber, customerName(i.customerId), statusText(invoiceStatus(s, i), i.dueDate),
      i.dueDate, invoiceTotals(i).total.toFixed(2), invoiceBalance(s, i).toFixed(2)]));

  /* ── forms ─────────────────────────────────────────────────────────────── */
  if (creating || mode?.kind === 'new' || mode?.kind === 'edit') {
    const base = mode?.kind === 'edit' ? rows.find((i) => i.id === mode.id) : undefined;
    const close = () => { setMode(null); if (creating) onCreateDone(); };
    return (
      <InvoiceForm
        initial={base}
        seed={mode?.kind === 'new' ? mode.seed : undefined}
        number={base?.number ?? nextInvoiceNumber(rows)}
        onCancel={close}
        onSave={(inv, send) => {
          const total = formatINR(invoiceTotals(inv).total);
          const email = customerOf(inv.customerId)?.email ?? '';
          let id = inv.id;
          if (base) {
            updateSales((st) => ({
              invoices: st.invoices.map((i) => (i.id === inv.id ? {
                ...inv, history: [...(send && base.state === 'draft' ? [historyNow(`Invoice emailed to ${email}.`, inv.createdBy)] : []),
                  historyNow('Invoice updated.', inv.createdBy), ...base.history],
              } : i)),
            }));
            toast.success(INVOICE_TOASTS.updated);
          } else {
            id = `inv-${Date.now()}`;
            const created = {
              ...inv, id,
              history: [...(send ? [historyNow(`Invoice emailed to ${email}.`, inv.createdBy)] : []),
                historyNow(`Invoice created for ${total}.`, inv.createdBy)],
            };
            updateSales((st) => ({ invoices: [created, ...st.invoices] }));
            toast.success(send ? INVOICE_TOASTS.emailed : INVOICE_TOASTS.created);
          }
          setOpenId(id);
          close();
        }}
      />
    );
  }
  if (mode?.kind === 'payment') {
    return (
      <PaymentForm invoiceId={mode.invoiceId} onCancel={() => setMode(null)} onSaved={() => setMode(null)} />
    );
  }
  if (mode?.kind === 'credit') {
    const inv = rows.find((i) => i.id === mode.invoiceId);
    return (
      <CreditNoteForm
        seed={inv ? {
          customerId: inv.customerId, placeOfSupply: inv.placeOfSupply, invoiceId: inv.id, salesperson: inv.salesperson,
          lines: inv.lines.map((l) => ({ ...l, key: `cn-${l.key}` })),
        } : undefined}
        onCancel={() => setMode(null)}
        onSaved={(id) => { setMode(null); updateSales(() => ({ intent: { kind: 'open-credit-note', id } })); onNavigate('credit-notes'); }}
      />
    );
  }

  /* ── list ──────────────────────────────────────────────────────────────── */
  const kebabEntries: MenuEntry[] = [
    { id: 'import', label: INVOICE_COPY.import, icon: glyph(LU_IMPORT), onSelect: () => toast.info('Import opens Books\' import wizard, which is not part of this preview.') },
    { id: 'export', label: INVOICE_COPY.export, icon: glyph(LU_EXPORT), onSelect: () => exportCsv(rows) },
    { id: 'exportView', label: INVOICE_COPY.exportView, icon: glyph(LU_EXPORT), onSelect: () => exportCsv(list) },
    { separator: true },
    { id: 'prefs', label: INVOICE_COPY.preferences, icon: glyph(PREFERENCE), onSelect: () => toast.info('Invoice Preferences live in Settings → Preferences → Invoices.') },
    { id: 'refresh', label: INVOICE_COPY.refresh, onSelect: () => setSelected(new Set()) },
    { id: 'reset', label: INVOICE_COPY.resetColumns, onSelect: () => toast.info('Column widths have been reset.') },
  ];
  //  Books' "New ⌄" entries. The ZF list header carries one CTA, so the two
  //  other creations ride at the top of the ⋯ — still one click from the list.
  const createEntries: MenuEntry[] = [
    { id: 'recurring', label: INVOICE_COPY.newRecurring, icon: glyph(LU_PLUS), onSelect: () => onNavigate('scheduled-invoices', true) },
    { id: 'cn', label: INVOICE_COPY.newCreditNote, icon: glyph(LU_PLUS), onSelect: () => onNavigate('credit-notes', true) },
    { separator: true },
  ];
  const viewLabel = INVOICE_VIEWS.find((v) => v.id === view)?.label ?? INVOICE_VIEWS[0].label;
  const changeView = (v: string) => { setView(v); setSelected(new Set()); setViewMenuOpen(false); };

  const sorted = [...list].sort((a, b) => {
    const key = (i: Invoice): string | number => ({
      date: dayValue(i.date), number: i.number, order: i.orderNumber, customer: customerName(i.customerId),
      status: invoiceStatus(s, i), due: dayValue(i.dueDate), amount: invoiceTotals(i).total, balance: invoiceBalance(s, i),
    }[sort.columnId] ?? dayValue(i.date));
    const [x, y] = [key(a), key(b)];
    const d = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y));
    return sort.direction === 'asc' ? d : -d;
  });

  const status = (inv: Invoice) => {
    const st = invoiceStatus(s, inv);
    return <StatusBadge status={STATUS_TONE[st]}>{statusText(st, inv.dueDate)}</StatusBadge>;
  };
  const allColumns: TableColumn<Invoice>[] = [
    { id: 'date', header: 'Date', sortable: true, cell: (i) => <Text as="span">{i.date}</Text> },
    {
      id: 'number', header: 'Invoice#', sortable: true,
      cell: (i) => (
        <Text as="a" href="#" tone="link" weight="medium" onClick={() => setOpenId(i.id)}>
          {i.number}
        </Text>
      ),
    },
    { id: 'order', header: 'Order Number', sortable: true, cell: (i) => <Text as="span" tone="secondary">{i.orderNumber}</Text> },
    {
      id: 'customer', header: 'Customer Name', sortable: true,
      cell: (i) => (
        <Inline gap={3} align="center" grow>
          <Avatar name={customerName(i.customerId)} />
          <Text as="span" truncate>{customerName(i.customerId)}</Text>
        </Inline>
      ),
    },
    { id: 'status', header: 'Status', sortable: true, cell: status },
    {
      id: 'due', header: 'Due Date', sortable: true,
      cell: (i) => <Text as="span" tone={invoiceStatus(s, i) === 'overdue' ? 'danger' : 'default'}>{i.dueDate}</Text>,
    },
    { id: 'amount', header: 'Amount', align: 'end', sortable: true, cell: (i) => <Text as="span" weight="medium">{formatINR(invoiceTotals(i).total)}</Text> },
    {
      id: 'balance', header: 'Balance Due', align: 'end', sortable: true,
      cell: (i) => {
        const due = invoiceBalance(s, i);
        return <Text as="span" weight={due > 0 ? 'medium' : 'regular'} tone={due > 0 ? 'default' : 'tertiary'}>{formatINR(due)}</Text>;
      },
    },
  ];
  const byId = new Map(allColumns.map((c) => [c.id, c]));
  const columns = layout.filter((l) => l.visible).map((l) => byId.get(l.id)).filter((c): c is TableColumn<Invoice> => Boolean(c));

  const anyDraft = rows.some((i) => selected.has(i.id) && i.state === 'draft');
  const bulkBar = (density?: 'compact') => (selected.size ? (
    <ActionBar
      density={density}
      count={selected.size}
      total={list.length}
      primary={anyDraft ? { id: 'sent', label: INVOICE_COPY.bulkMarkSent, onSelect: () => markSent([...selected]) } : undefined}
      actions={[
        { id: 'pdf', label: INVOICE_COPY.bulkPdf, onSelect: () => window.print() },
        { id: 'delete', label: INVOICE_COPY.bulkDelete, onSelect: () => setConfirm({ kind: 'delete', ids: [...selected] }) },
      ]}
      onToggleAll={(all) => setSelected(all ? new Set(list.map((r) => r.id)) : new Set())}
      onClear={() => setSelected(new Set())}
    />
  ) : undefined);

  const header = (
    <PageChrome bar={bulkBar()}>
      <PageHeader
        type="list"
        title={viewLabel}
        views={INVOICE_VIEWS}
        onViewChange={changeView}
        viewMenuOpen={viewMenuOpen}
        onViewMenuToggle={() => setViewMenuOpen((o) => !o)}
        cta={{ label: 'New', icon: 'plus', onSelect: onCreate }}
        trailing={[{
          id: 'more', label: 'More Actions', icon: 'more', ref: kebab, expanded: kebabOpen,
          onSelect: () => setKebabOpen((o) => !o),
        }]}
      />
    </PageChrome>
  );

  const miniItems: MiniListItem[] = sorted.map((i) => {
    const st = invoiceStatus(s, i);
    return {
      id: i.id,
      name: customerName(i.customerId),
      amount: formatINR(invoiceTotals(i).total),
      meta: [i.number, i.date],
      status: statusText(st, i.dueDate),
      statusVariant: STATUS_TONE[st],
    };
  });

  const open = openId ? rows.find((i) => i.id === openId) : undefined;
  const creditsInvoice = creditsFor ? rows.find((i) => i.id === creditsFor) : undefined;

  return (
    <>
      {rows.length === 0 ? (
        <Stack gap={0} className="h-full min-h-0">
          {header}
          <Stack gap={0} className="flex-1 min-h-0 overflow-auto">
            <ListIntro
              title={INVOICE_COPY.emptyTitle}
              message={INVOICE_COPY.emptyMessage}
              action={{ label: INVOICE_COPY.newInvoice, onSelect: onCreate }}
              lifecycle={{
                title: INVOICE_COPY.lifecycle,
                image: '/illustrations/books/sales/zi-empty-workflow.png',
                image2x: '/illustrations/books/sales/zi-empty-workflow@2x.png',
              }}
            />
          </Stack>
        </Stack>
      ) : open ? (
        <Stack gap={0} className="h-full min-h-0">
          <SplitView
            list={(
              <MiniList
                label={viewLabel}
                items={miniItems}
                activeId={open.id}
                onActivate={setOpenId}
                selection={{ selected, onChange: setSelected }}
                views={INVOICE_VIEWS}
                viewId={view}
                onViewChange={changeView}
                onCreate={onCreate}
                moreEntries={[...createEntries, ...kebabEntries]}
                bar={bulkBar('compact')}
              />
            )}
          >
          <InvoiceDetails
            invoice={open}
            onClose={() => setOpenId(null)}
            onEdit={() => setMode({ kind: 'edit', id: open.id })}
            onSend={() => {
              patch(open.id, (i) => ({
                ...i, state: i.state === 'draft' ? 'sent' : i.state,
                history: [historyNow(`Invoice emailed to ${customerOf(i.customerId)?.email ?? ''}.`, i.createdBy), ...i.history],
              }));
              toast.success(INVOICE_TOASTS.emailed);
            }}
            onMarkSent={() => markSent([open.id])}
            onRecordPayment={() => setMode({ kind: 'payment', invoiceId: open.id })}
            onCreditNote={() => setMode({ kind: 'credit', invoiceId: open.id })}
            onApplyCredits={() => setCreditsFor(open.id)}
            onClone={() => setMode({ kind: 'new', seed: cloneOf(open) })}
            onVoid={() => setConfirm({ kind: 'void', id: open.id })}
            onConvertDraft={() => {
              patch(open.id, (i) => ({ ...i, state: 'draft', history: [historyNow('Invoice converted to draft.', i.createdBy), ...i.history] }));
              toast.success(INVOICE_TOASTS.draft);
            }}
            onDelete={() => setConfirm({ kind: 'delete', ids: [open.id] })}
            onOpenPayment={(id) => { updateSales(() => ({ intent: { kind: 'open-payment', id } })); onNavigate('payments-received'); }}
            onOpenCreditNote={(id) => { updateSales(() => ({ intent: { kind: 'open-credit-note', id } })); onNavigate('credit-notes'); }}
            onInfo={(m) => toast.info(m)}
          />
          </SplitView>
        </Stack>
      ) : (
        <Stack gap={0} className="h-full min-h-0">
          {header}
          <Surface tone="default" pad={0} radius="none" className="flex-1 min-h-0">
            <Table
              caption={`${viewLabel} — ${list.length} records`}
              columns={columns}
              rows={sorted}
              rowKey={(i) => i.id}
              sort={sort}
              onSortChange={setSort}
              placement="page"
              selection={{
                selected, onChange: setSelected,
                allLabel: `Select all ${list.length} invoices`,
                rowLabel: (i) => `Select ${i.number}, ${customerName(i.customerId)}`,
              }}
              onConfigure={{ label: 'Rearrange the columns', expanded: configOpen, onSelect: () => setConfigOpen(true) }}
              empty={<Text tone="secondary">{INVOICE_COPY.noData}</Text>}
            />
          </Surface>
        </Stack>
      )}

      <ColumnConfig
        open={configOpen}
        onClose={() => setConfigOpen(false)}
        items={layout}
        onSave={(next) => { setLayout(next); setConfigOpen(false); }}
      />

      <Menu anchor={kebab} open={kebabOpen} onClose={() => setKebabOpen(false)} align="end" label="More Actions" entries={[...createEntries, ...kebabEntries]} />

      <Modal
        open={Boolean(confirm)}
        variant="confirm"
        width="sm"
        title={confirm?.kind === 'void' ? INVOICE_COPY.voidTitle : 'Delete invoice'}
        icon={<img src="/illustrations/books/caution.svg" alt="" className="size-16 object-contain" />}
        onRequestClose={() => setConfirm(null)}
        primaryAction={{
          label: confirm?.kind === 'void' ? INVOICE_COPY.void : 'Delete',
          onSelect: () => {
            if (!confirm) return;
            if (confirm.kind === 'void') {
              patch(confirm.id, (i) => ({ ...i, state: 'void', history: [historyNow('Invoice marked as void.', i.createdBy), ...i.history] }));
              toast.success(INVOICE_TOASTS.voided);
              setConfirm(null);
            } else remove(confirm.ids);
          },
        }}
        secondaryAction={{ label: 'Cancel', onSelect: () => setConfirm(null) }}
      >
        <Text size="body">
          {confirm?.kind === 'void' ? INVOICE_COPY.voidConfirm
            : confirm && confirm.ids.length > 1 ? INVOICE_COPY.bulkDeleteConfirm : INVOICE_COPY.deleteConfirm}
        </Text>
      </Modal>

      {creditsInvoice ? <UseCreditsModal invoice={creditsInvoice} onClose={() => setCreditsFor(null)} /> : null}
    </>
  );
}
