import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActionBar, Avatar, Banner, Button, Checkbox, ColumnConfig, CreatePage, Field, FormRow, FormSection, Inline, InputField,
  ListIntro, Menu, MiniList, Modal, PageChrome, PageHeader, RadioGroup, ReceiptPreview, Select, SplitView, StatusBadge,
  Stack, Surface, Table, Text, Textarea, useToast,
} from '@canon';
import type { ColumnConfigItem, MenuEntry, MiniListItem, TableColumn, TableSort } from '@canon';
import {
  DEPOSIT_ACCOUNTS, PAYMENT_COPY, PAYMENT_ERRORS, PAYMENT_MODES, PAYMENT_TOASTS, PAYMENT_VIEWS, TDS_ACCOUNTS,
  nextPaymentNumber, rupeesInWords,
} from '../data/payments';
import type { Payment } from '../data/payments';
import { TODAY, isDate } from '../data/invoices';
import { ORG_BLOCK } from '../data/sales-txn';
import { formatINR } from '../data/home';
import {
  CUSTOMER_OPTIONS, customerName, customerOf, invoiceBalance, invoiceTotals, paymentUnused, peekIntent, takeIntent,
  updateSales, useSales,
} from './useSales';
import type { SalesState } from './useSales';
import { ActionBand, DetailsHeader, MenuButton } from './salesParts';
import { addressLines, downloadCsv, glyph } from './salesKit';
import {
  DELETE, EDIT, LU_EXPORT, LU_IMPORT, LU_MORE, MAIL, PDF, PRINT, REFUND,
} from '../data/books-glyphs';

/**
 * PAYMENTS RECEIVED — Books' Sales → Payments Received (zohobooks_web
 * templates/paymentsreceived/list.hbs, list/details.hbs,
 * templates/invoices/customerpayment.hbs, controllers/paymentsreceived/*),
 * composed from @canon in the ZF
 * canon's list pattern — PageChrome + PageHeader type="list" + Table placement="page"
 * (StatusBadge, Avatar, ColumnConfig, ActionBar), and SplitView + MiniList beside an
 * open record; forms on CreatePage + FormSection / FormRow:
 *  · with nothing recorded, Books' intro: "No payments received, yet", Go to
 *    Unpaid Invoices, the customer-payment life cycle and what the module does;
 *  · the list: All Received Payments / Retainer Payments / Customer Advance /
 *    Invoice Payments; Date, Payment #, Reference Number, Customer Name, Invoice#,
 *    Mode, Amount, Unused Amount; + New, ⋯ (Import / Export Payments, Refresh
 *    List), bulk Delete;
 *  · a payment beside the mini list: Edit, Send Email, PDF/Print, Refund (while
 *    any of it is unused), ⋯ Delete; the receipt (`ReceiptPreview`);
 *  · Record Payment: Customer Name, Amount Received (+ Bank Charges), Payment
 *    Date, Payment #, Payment Mode, Deposit To, Reference#, Tax deducted?, the
 *    customer's Unpaid Invoices with a Payment per invoice (filled oldest first
 *    as the amount is typed; Clear Applied Amount), the summary (Amount Received
 *    / used for Payments / Refunded / in Excess), Notes, the thank-you note;
 *    Save as Draft, Save as Paid, Cancel. A paid payment lowers the invoices'
 *    balances (useSales).
 */

interface Props {
  creating: boolean;
  onCreate: () => void;
  onCreateDone: () => void;
  onNavigate: (section: string) => void;
}

/** dd/MM/yyyy → a sortable number. Sort on the value, never on the rendered cell. */
const dayValue = (d: string) => { const [dd, mm, yy] = d.split('/').map(Number); return (yy || 0) * 10000 + (mm || 0) * 100 + (dd || 0); };

const COLUMN_LAYOUT: ColumnConfigItem[] = [
  { id: 'date', label: 'Date', visible: true },
  { id: 'number', label: 'Payment #', visible: true, locked: true },
  { id: 'reference', label: 'Reference Number', visible: true },
  { id: 'customer', label: 'Customer Name', visible: true },
  { id: 'invoices', label: 'Invoice#', visible: true },
  { id: 'mode', label: 'Mode', visible: true },
  { id: 'amount', label: 'Amount', visible: true },
  { id: 'unused', label: 'Unused Amount', visible: true },
];

const invoiceNumbers = (s: SalesState, p: Payment) =>
  p.applied.map((a) => s.invoices.find((i) => i.id === a.invoiceId)?.number).filter(Boolean).join(', ');

export function PaymentsReceived({ creating, onCreate, onCreateDone, onNavigate }: Props) {
  const toast = useToast();
  const s = useSales();
  const [intent] = useState(peekIntent);
  const [view, setView] = useState('all');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [openId, setOpenId] = useState<string | null>(intent?.kind === 'open-payment' ? intent.id : null);
  const [editId, setEditId] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<string[] | null>(null);
  const [refundFor, setRefundFor] = useState<string | null>(null);
  const kebab = useRef<HTMLButtonElement>(null);
  const [kebabOpen, setKebabOpen] = useState(false);
  const [viewMenuOpen, setViewMenuOpen] = useState(false);
  const [sort, setSort] = useState<TableSort>({ columnId: 'date', direction: 'desc' });
  const [layout, setLayout] = useState<ColumnConfigItem[]>(COLUMN_LAYOUT);
  const [configOpen, setConfigOpen] = useState(false);
  useEffect(() => { if (intent?.kind === 'open-payment') takeIntent(); }, [intent]);

  const rows = s.payments;
  const list = useMemo(() => rows.filter((p) => view === 'all'
    || (view === 'advance' ? p.applied.length === 0 : view === 'invoice' ? p.applied.length > 0 : false)), [rows, view]);

  const remove = (ids: string[]) => {
    updateSales((st) => ({ payments: st.payments.filter((p) => !ids.includes(p.id)) }));
    setSelected(new Set());
    if (openId && ids.includes(openId)) setOpenId(null);
    setConfirm(null);
    toast.success(ids.length > 1 ? PAYMENT_TOASTS.bulkDeleted : PAYMENT_TOASTS.deleted);
  };

  if (creating || editId) {
    const base = editId ? rows.find((p) => p.id === editId) : undefined;
    const close = () => { setEditId(null); if (creating) onCreateDone(); };
    return (
      <PaymentForm initial={base} onCancel={close} onSaved={(id) => { setOpenId(id); close(); }} />
    );
  }

  const kebabEntries: MenuEntry[] = [
    { id: 'import', label: PAYMENT_COPY.import, icon: glyph(LU_IMPORT), onSelect: () => toast.info('Import opens Books\' import wizard, which is not part of this preview.') },
    {
      id: 'export', label: PAYMENT_COPY.export, icon: glyph(LU_EXPORT), onSelect: () => downloadCsv('Customer_Payments.csv',
        ['Date', 'Payment Number', 'Reference Number', 'Customer Name', 'Invoice Number', 'Mode', 'Amount', 'Unused Amount'],
        rows.map((p) => [p.date, p.number, p.reference, customerName(p.customerId), invoiceNumbers(s, p), p.mode,
          p.amount.toFixed(2), paymentUnused(p).toFixed(2)])),
    },
    { separator: true },
    { id: 'refresh', label: PAYMENT_COPY.refresh, onSelect: () => setSelected(new Set()) },
  ];

  const viewLabel = PAYMENT_VIEWS.find((v) => v.id === view)?.label ?? PAYMENT_VIEWS[0].label;
  const changeView = (v: string) => { setView(v); setSelected(new Set()); setViewMenuOpen(false); };

  const sorted = [...list].sort((a, b) => {
    const key = (p: Payment): string | number => ({
      date: dayValue(p.date), number: p.number, reference: p.reference, customer: customerName(p.customerId),
      invoices: invoiceNumbers(s, p), mode: p.mode, amount: p.amount, unused: paymentUnused(p),
    }[sort.columnId] ?? dayValue(p.date));
    const [x, y] = [key(a), key(b)];
    const d = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y));
    return sort.direction === 'asc' ? d : -d;
  });

  const allColumns: TableColumn<Payment>[] = [
    { id: 'date', header: 'Date', sortable: true, cell: (p) => <Text as="span">{p.date}</Text> },
    {
      id: 'number', header: 'Payment #', sortable: true,
      cell: (p) => <Text as="a" href="#" tone="link" weight="medium" onClick={() => setOpenId(p.id)}>{p.number}</Text>,
    },
    { id: 'reference', header: 'Reference Number', sortable: true, cell: (p) => <Text as="span" tone="secondary">{p.reference}</Text> },
    {
      id: 'customer', header: 'Customer Name', sortable: true,
      cell: (p) => (
        <Inline gap={3} align="center" grow>
          <Avatar name={customerName(p.customerId)} />
          <Text as="span" truncate>{customerName(p.customerId)}</Text>
        </Inline>
      ),
    },
    { id: 'invoices', header: 'Invoice#', sortable: true, cell: (p) => <Text as="span" tone="secondary" truncate>{invoiceNumbers(s, p)}</Text> },
    {
      id: 'mode', header: 'Mode', sortable: true,
      cell: (p) => (p.state === 'draft'
        ? <Inline gap={3} align="center"><Text as="span">{p.mode}</Text><StatusBadge status="draft">Draft</StatusBadge></Inline>
        : <Text as="span">{p.mode}</Text>),
    },
    { id: 'amount', header: 'Amount', align: 'end', sortable: true, cell: (p) => <Text as="span" weight="medium">{formatINR(p.amount)}</Text> },
    {
      id: 'unused', header: 'Unused Amount', align: 'end', sortable: true,
      cell: (p) => {
        const u = paymentUnused(p);
        return <Text as="span" weight={u > 0 ? 'medium' : 'regular'} tone={u > 0 ? 'default' : 'tertiary'}>{formatINR(u)}</Text>;
      },
    },
  ];
  const byId = new Map(allColumns.map((c) => [c.id, c]));
  const columns = layout.filter((l) => l.visible).map((l) => byId.get(l.id)).filter((c): c is TableColumn<Payment> => Boolean(c));

  const bulkBar = (density?: 'compact') => (selected.size ? (
    <ActionBar
      density={density}
      count={selected.size}
      total={list.length}
      actions={[{ id: 'delete', label: 'Delete', onSelect: () => setConfirm([...selected]) }]}
      onToggleAll={(all) => setSelected(all ? new Set(list.map((r) => r.id)) : new Set())}
      onClear={() => setSelected(new Set())}
    />
  ) : undefined);

  const header = (
    <PageChrome bar={bulkBar()}>
      <PageHeader
        type="list"
        title={viewLabel}
        views={PAYMENT_VIEWS}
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

  const miniItems: MiniListItem[] = sorted.map((p) => ({
    id: p.id,
    name: customerName(p.customerId),
    amount: formatINR(p.amount),
    meta: [p.date, p.mode],
    ...(p.state === 'draft' ? { status: 'Draft', statusVariant: 'draft' as const } : {}),
  }));

  const open = openId ? rows.find((p) => p.id === openId) : undefined;
  const refundPayment = refundFor ? rows.find((p) => p.id === refundFor) : undefined;

  return (
    <>
      {rows.length === 0 ? (
        <Stack gap={0} className="h-full min-h-0">
          {header}
          <Stack gap={0} className="flex-1 min-h-0 overflow-auto">
            <ListIntro
              title={PAYMENT_COPY.emptyTitle}
              message={PAYMENT_COPY.emptyMessage}
              action={{
                label: PAYMENT_COPY.goToUnpaid,
                onSelect: () => { updateSales(() => ({ intent: { kind: 'invoice-view', view: 'unpaid' } })); onNavigate('invoices'); },
              }}
              lifecycle={{
                title: PAYMENT_COPY.lifecycle,
                image: '/illustrations/books/sales/customer-payment-workflow.png',
                image2x: '/illustrations/books/sales/customer-payment-workflow@2x.png',
              }}
              workflow={{ title: PAYMENT_COPY.workflowHead, items: PAYMENT_COPY.workflow }}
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
                views={PAYMENT_VIEWS}
                viewId={view}
                onViewChange={changeView}
                onCreate={onCreate}
                moreEntries={kebabEntries}
                bar={bulkBar('compact')}
              />
            )}
          >
            <PaymentDetails
              payment={open}
              onClose={() => setOpenId(null)}
              onEdit={() => setEditId(open.id)}
              onRefund={() => setRefundFor(open.id)}
              onDelete={() => setConfirm([open.id])}
              onOpenInvoice={(id) => { updateSales(() => ({ intent: { kind: 'open-invoice', id } })); onNavigate('invoices'); }}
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
              rowKey={(p) => p.id}
              sort={sort}
              onSortChange={setSort}
              placement="page"
              selection={{
                selected, onChange: setSelected,
                allLabel: `Select all ${list.length} payments`,
                rowLabel: (p) => `Select payment ${p.number}, ${customerName(p.customerId)}`,
              }}
              onConfigure={{ label: 'Rearrange the columns', expanded: configOpen, onSelect: () => setConfigOpen(true) }}
              empty={<Text tone="secondary">{PAYMENT_COPY.noData}</Text>}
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

      <Menu anchor={kebab} open={kebabOpen} onClose={() => setKebabOpen(false)} align="end" label="More Actions" entries={kebabEntries} />

      <Modal
        open={Boolean(confirm)}
        variant="confirm"
        width="sm"
        title="Delete payment"
        icon={<img src="/illustrations/books/caution.svg" alt="" className="size-16 object-contain" />}
        onRequestClose={() => setConfirm(null)}
        primaryAction={{ label: 'Delete', onSelect: () => confirm && remove(confirm) }}
        secondaryAction={{ label: 'Cancel', onSelect: () => setConfirm(null) }}
      >
        <Text size="body">{confirm && confirm.length > 1 ? PAYMENT_COPY.bulkDeleteConfirm : PAYMENT_COPY.deleteConfirm}</Text>
      </Modal>

      {refundPayment ? <RefundModal payment={refundPayment} onClose={() => setRefundFor(null)} /> : null}
    </>
  );
}

/* ── details ───────────────────────────────────────────────────────────────── */

function PaymentDetails({ payment: pm, onClose, onEdit, onRefund, onDelete, onOpenInvoice }: {
  payment: Payment;
  onClose: () => void;
  onEdit: () => void;
  onRefund: () => void;
  onDelete: () => void;
  onOpenInvoice: (id: string) => void;
}) {
  const toast = useToast();
  const s = useSales();
  const customer = customerOf(pm.customerId);
  const unused = paymentUnused(pm);
  return (
    <Stack gap={0} className="flex-1 min-w-0 min-h-0">
      <DetailsHeader eyebrow={PAYMENT_COPY.title} title={pm.number} onClose={onClose} />
      <ActionBand>
        <Button emphasis="secondary" size="sm" icon={glyph(EDIT)} onClick={onEdit}>{PAYMENT_COPY.edit}</Button>
        <Button emphasis="secondary" size="sm" icon={glyph(MAIL)} onClick={() => toast.success(PAYMENT_TOASTS.emailed)}>{PAYMENT_COPY.sendEmail}</Button>
        <MenuButton label={PAYMENT_COPY.pdfPrint} icon={glyph(PDF)} entries={[
          { id: 'pdf', label: 'PDF', icon: glyph(PDF), onSelect: () => window.print() },
          { id: 'print', label: 'Print', icon: glyph(PRINT), onSelect: () => window.print() },
        ]} />
        {unused > 0 && pm.state === 'paid' ? <Button emphasis="secondary" size="sm" icon={glyph(REFUND)} onClick={onRefund}>{PAYMENT_COPY.refund}</Button> : null}
        <MenuButton label="More" iconOnly icon={glyph(LU_MORE)} align="end" entries={[
          { id: 'delete', label: PAYMENT_COPY.delete, icon: glyph(DELETE), onSelect: onDelete },
        ]} />
      </ActionBand>
      <Stack gap={0} className="flex-1 min-h-0 overflow-auto px-bs-5 py-bs-6">
        <ReceiptPreview
          ribbon={pm.state === 'draft' ? { label: 'Draft', tone: 'draft' } : { label: 'Paid', tone: 'success' }}
          org={ORG_BLOCK}
          title={PAYMENT_COPY.receiptTitle}
          details={[
            { label: 'Payment Date', value: pm.date },
            { label: 'Reference Number', value: pm.reference || '—' },
            { label: 'Payment Mode', value: pm.mode },
            { label: PAYMENT_COPY.amountInWords, value: rupeesInWords(pm.amount) },
          ]}
          amount={{ label: PAYMENT_COPY.amountReceived, value: formatINR(pm.amount) }}
          receivedFrom={{ label: PAYMENT_COPY.receivedFrom, name: customer?.displayName ?? '', lines: addressLines(customer) }}
          paymentFor={pm.applied.length ? {
            title: PAYMENT_COPY.paymentFor,
            columns: [PAYMENT_COPY.colInvoice, PAYMENT_COPY.colInvoiceDate, PAYMENT_COPY.colInvoiceAmount, PAYMENT_COPY.colPaymentAmount],
            rows: pm.applied.map((a) => {
              const inv = s.invoices.find((i) => i.id === a.invoiceId);
              return {
                key: a.invoiceId,
                cells: [
                  <button key="n" type="button" onClick={() => onOpenInvoice(a.invoiceId)}
                    className="p-0 border-0 bg-transparent cursor-pointer text-body text-primary-text">{inv?.number}</button>,
                  inv?.date ?? '',
                  inv ? formatINR(invoiceTotals(inv).total) : '',
                  formatINR(a.amount),
                ],
              };
            }),
          } : undefined}
          footer={unused > 0 ? [{ label: PAYMENT_COPY.overPayment, value: formatINR(unused) }] : []}
        />
      </Stack>
    </Stack>
  );
}

/* ── refund ───────────────────────────────────────────────────────────────── */

function RefundModal({ payment, onClose }: { payment: Payment; onClose: () => void }) {
  const toast = useToast();
  const max = paymentUnused(payment);
  const [amount, setAmount] = useState(max.toFixed(2));
  const [date, setDate] = useState(TODAY);
  const [mode, setMode] = useState('Cash');
  const [from, setFrom] = useState('Petty Cash');
  const [reference, setReference] = useState('');
  const [error, setError] = useState('');
  const save = () => {
    const n = Number(amount);
    if (!(n > 0) || n > max) { setError(PAYMENT_ERRORS.amount); return; }
    if (!isDate(date)) { setError(PAYMENT_ERRORS.date); return; }
    updateSales((st) => ({ payments: st.payments.map((p) => (p.id === payment.id ? { ...p, refunded: p.refunded + n } : p)) }));
    toast.success(PAYMENT_TOASTS.refunded);
    onClose();
  };
  return (
    <Modal open title={`${PAYMENT_COPY.refund} (${customerName(payment.customerId)})`} width="md" onRequestClose={onClose}
      primaryAction={{ label: 'Save', onSelect: save }} secondaryAction={{ label: 'Cancel', onSelect: onClose }}>
      <Stack gap={6}>
        <Field label="Amount (INR)" required format="decimal" value={amount} onChange={(e) => setAmount(e.target.value)}
          error={error === PAYMENT_ERRORS.amount} message={error === PAYMENT_ERRORS.amount ? error : undefined} />
        <Field label="Refunded On" required format="date" placeholder="dd/MM/yyyy" value={date} onChange={(e) => setDate(e.target.value)}
          error={error === PAYMENT_ERRORS.date} message={error === PAYMENT_ERRORS.date ? error : undefined} />
        <Field label={PAYMENT_COPY.paymentMode}>
          {({ id }) => <Select id={id} options={PAYMENT_MODES} value={mode} onChange={setMode} />}
        </Field>
        <Field label="Paid Through" required>
          {({ id, required }) => <Select id={id} required={required} options={DEPOSIT_ACCOUNTS} value={from} onChange={setFrom} />}
        </Field>
        <Field label={PAYMENT_COPY.reference} value={reference} onChange={(e) => setReference(e.target.value)} />
      </Stack>
    </Modal>
  );
}

/* ── the form ─────────────────────────────────────────────────────────────── */

export interface PaymentFormProps {
  initial?: Payment;
  /** Opened from an invoice's Record Payment: that customer, that invoice. */
  invoiceId?: string;
  onCancel: () => void;
  onSaved: (id: string) => void;
}

export function PaymentForm({ initial, invoiceId, onCancel, onSaved }: PaymentFormProps) {
  const toast = useToast();
  const s = useSales();
  const fromInvoice = invoiceId ? s.invoices.find((i) => i.id === invoiceId) : undefined;
  const startDue = fromInvoice ? invoiceBalance(s, fromInvoice) : 0;
  const [customerId, setCustomerId] = useState(initial?.customerId ?? fromInvoice?.customerId ?? '');
  const [amount, setAmount] = useState(initial ? initial.amount.toFixed(2) : startDue ? startDue.toFixed(2) : '');
  const [bankCharges, setBankCharges] = useState(initial?.bankCharges ? initial.bankCharges.toFixed(2) : '');
  const [date, setDate] = useState(initial?.date ?? TODAY);
  const [number, setNumber] = useState(initial?.number ?? nextPaymentNumber(s.payments));
  const [mode, setMode] = useState(initial?.mode ?? 'Cash');
  const [depositTo, setDepositTo] = useState(initial?.depositTo ?? 'Petty Cash');
  const [reference, setReference] = useState(initial?.reference ?? '');
  const [tds, setTds] = useState(initial?.tds ?? { deducted: false, account: 'Advance Tax', amount: 0 });
  const [applied, setApplied] = useState<Record<string, string>>(() => Object.fromEntries(
    initial ? initial.applied.map((a) => [a.invoiceId, a.amount.toFixed(2)])
      : fromInvoice ? [[fromInvoice.id, startDue.toFixed(2)]] : [],
  ));
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [thankYou, setThankYou] = useState(initial?.thankYou ?? false);
  const [errors, setErrors] = useState<string[]>([]);

  //  The customer's open invoices, with what this payment already holds on them
  //  given back (editing), oldest first.
  const ownOn = (id: string) => initial?.applied.find((a) => a.invoiceId === id)?.amount ?? 0;
  const invoices = s.invoices
    .filter((i) => i.customerId === customerId && i.state === 'sent' && (invoiceBalance(s, i) + ownOn(i.id)) > 0)
    .map((i) => ({ inv: i, due: invoiceBalance(s, i) + (initial?.state === 'paid' ? ownOn(i.id) : 0) }));
  const used = Object.values(applied).reduce((x, v) => x + (Number(v) || 0), 0);
  const received = Number(amount) || 0;
  const withheld = tds.deducted ? tds.amount : 0;
  const excess = received + withheld - used;

  const autoApply = (total: number) => {
    let left = total;
    setApplied(Object.fromEntries(invoices.map(({ inv, due }) => {
      const take = Math.max(0, Math.min(due, left));
      left -= take;
      return [inv.id, take ? take.toFixed(2) : ''];
    })));
  };

  const save = (state: 'draft' | 'paid') => {
    const e: string[] = [];
    if (!customerId) e.push(PAYMENT_ERRORS.customer);
    if (!(received > 0)) e.push(PAYMENT_ERRORS.amount);
    if (!isDate(date)) e.push(PAYMENT_ERRORS.date);
    if (!number.trim()) e.push(PAYMENT_ERRORS.number);
    if (!depositTo) e.push(PAYMENT_ERRORS.deposit);
    if (invoices.some(({ inv, due }) => (Number(applied[inv.id]) || 0) > due + 0.001)) e.push(PAYMENT_ERRORS.overDue);
    if (used > received + withheld + 0.001) e.push(PAYMENT_ERRORS.over);
    setErrors(e);
    if (e.length) return;
    const record: Payment = {
      id: initial?.id ?? `pay-${Date.now()}`, number, customerId, date, mode, depositTo, reference,
      amount: received, bankCharges: Number(bankCharges) || 0, tds: { ...tds, amount: withheld },
      applied: Object.entries(applied).filter(([, v]) => Number(v) > 0).map(([id, v]) => ({ invoiceId: id, amount: Number(v) })),
      refunded: initial?.refunded ?? 0, notes, state, thankYou,
    };
    updateSales((st) => ({
      payments: initial ? st.payments.map((p) => (p.id === record.id ? record : p)) : [record, ...st.payments],
      invoices: st.invoices.map((i) => (record.applied.some((a) => a.invoiceId === i.id) && state === 'paid' && !initial
        ? { ...i, history: [{ date: TODAY, time: timeNow(), text: `Payment of amount ${formatINR(record.applied.find((a) => a.invoiceId === i.id)?.amount ?? 0)} received and applied for ${i.number}.`, by: i.createdBy }, ...i.history] }
        : i)),
    }));
    toast.success(initial ? PAYMENT_TOASTS.updated : PAYMENT_TOASTS.created);
    onSaved(record.id);
  };

  const title = fromInvoice && !initial ? PAYMENT_COPY.recordFor(fromInvoice.number) : initial ? PAYMENT_COPY.editTitle : PAYMENT_COPY.newTitle;
  const fieldError = (e: string) => (errors.includes(e) ? e : undefined);
  const formErrors = errors.filter((e) => e === PAYMENT_ERRORS.overDue || e === PAYMENT_ERRORS.over);
  const summary: [string, string][] = [
    [PAYMENT_COPY.amountReceivedRow, formatINR(received)],
    [PAYMENT_COPY.amountUsed, formatINR(used)],
    [PAYMENT_COPY.amountRefunded, formatINR(initial?.refunded ?? 0)],
    [PAYMENT_COPY.amountExcess, formatINR(Math.max(0, excess - (initial?.refunded ?? 0)))],
  ];

  return (
    <Stack gap={0} className="h-full min-h-0">
      <PageHeader type="create" title={title} />
      <CreatePage
        footer={(
          <>
            {/* Save FIRST — §7.1. */}
            <Button onClick={() => save('paid')}>{PAYMENT_COPY.savePaid}</Button>
            <Button emphasis="secondary" onClick={() => save('draft')}>{PAYMENT_COPY.saveDraft}</Button>
            <Button emphasis="secondary" onClick={onCancel}>{PAYMENT_COPY.cancel}</Button>
          </>
        )}
      >
        <Stack gap={0}>
          {formErrors.length ? (
            <Stack gap={0} className="pb-8">
              <Banner tone="danger">
                <Stack gap={1}>{formErrors.map((e) => <Text key={e} size="body" tone="inherit">{e}</Text>)}</Stack>
              </Banner>
            </Stack>
          ) : null}

          <FormSection dividerGap="tight">
            <FormRow label={PAYMENT_COPY.customerName} required error={fieldError(PAYMENT_ERRORS.customer)}>
              {({ id, required, error }) => (
                <Select id={id} required={required} error={error} disabled={Boolean(fromInvoice)}
                  placeholder={PAYMENT_COPY.selectCustomer} options={CUSTOMER_OPTIONS} value={customerId}
                  onChange={(v) => { setCustomerId(v); setApplied({}); }} />
              )}
            </FormRow>
          </FormSection>

          <FormSection
            dividerGap="tight"
            trailing={(
              <>
                <FormRow label={PAYMENT_COPY.paymentDate} required error={fieldError(PAYMENT_ERRORS.date)}>
                  {({ id, required, error, describedBy }) => (
                    <InputField id={id} required={required} error={error} aria-describedby={describedBy} format="date"
                      placeholder="dd/MM/yyyy" value={date} onChange={(e) => setDate(e.target.value)} />
                  )}
                </FormRow>
                <FormRow label={PAYMENT_COPY.paymentNo} required error={fieldError(PAYMENT_ERRORS.number)}>
                  {({ id, required, error, describedBy }) => (
                    <InputField id={id} required={required} error={error} aria-describedby={describedBy}
                      value={number} onChange={(e) => setNumber(e.target.value)} />
                  )}
                </FormRow>
                <FormRow label={PAYMENT_COPY.taxDeducted}>
                  {() => (
                    <RadioGroup label={PAYMENT_COPY.taxDeducted} hideLabel layout="stacked" value={tds.deducted ? 'yes' : 'no'}
                      options={[{ value: 'no', label: PAYMENT_COPY.noTds }, { value: 'yes', label: PAYMENT_COPY.yesTds }]}
                      onChange={(v) => setTds({ ...tds, deducted: v === 'yes' })} />
                  )}
                </FormRow>
                {tds.deducted ? (
                  <>
                    <FormRow label={PAYMENT_COPY.tdsAccount} required>
                      {({ id, required }) => (
                        <Select id={id} required={required} options={TDS_ACCOUNTS} value={tds.account}
                          onChange={(v) => setTds({ ...tds, account: v })} />
                      )}
                    </FormRow>
                    <FormRow label={PAYMENT_COPY.tdsAmount}>
                      {({ id }) => (
                        <InputField id={id} format="decimal" suffix="INR" value={tds.amount ? String(tds.amount) : ''}
                          onChange={(e) => setTds({ ...tds, amount: Number(e.target.value) || 0 })} />
                      )}
                    </FormRow>
                  </>
                ) : null}
              </>
            )}
          >
            <FormRow label={PAYMENT_COPY.amountReceived} required error={fieldError(PAYMENT_ERRORS.amount)}>
              {({ id, required, error, describedBy }) => (
                <InputField id={id} required={required} error={error} aria-describedby={describedBy} format="decimal" suffix="INR"
                  value={amount} onChange={(e) => { setAmount(e.target.value); autoApply((Number(e.target.value) || 0) + withheld); }} />
              )}
            </FormRow>
            <FormRow label={PAYMENT_COPY.bankCharges}>
              {({ id }) => <InputField id={id} format="decimal" value={bankCharges} onChange={(e) => setBankCharges(e.target.value)} />}
            </FormRow>
            <FormRow label={PAYMENT_COPY.paymentMode}>
              {({ id }) => <Select id={id} options={PAYMENT_MODES} value={mode} onChange={setMode} />}
            </FormRow>
            <FormRow label={PAYMENT_COPY.depositTo} required error={fieldError(PAYMENT_ERRORS.deposit)}>
              {({ id, required, error }) => (
                <Select id={id} required={required} error={error} options={DEPOSIT_ACCOUNTS} value={depositTo} onChange={setDepositTo} />
              )}
            </FormRow>
            <FormRow label={PAYMENT_COPY.reference}>
              {({ id }) => <InputField id={id} value={reference} onChange={(e) => setReference(e.target.value)} />}
            </FormRow>
          </FormSection>

          {/* ── the customer's unpaid invoices ──────────────────────────── */}
          <Stack gap={6} className="pb-8">
            <Inline gap={4} align="center" justify="between">
              <Text as="h3" size="subheading">{PAYMENT_COPY.unpaid}</Text>
              {invoices.length ? (
                <Button emphasis="tertiary" size="sm" onClick={() => setApplied({})}>{PAYMENT_COPY.clearApplied}</Button>
              ) : null}
            </Inline>
            <Table
              placement="card"
              caption={PAYMENT_COPY.unpaid}
              columns={[
                {
                  id: 'date', header: PAYMENT_COPY.colDate,
                  cell: (r) => <Stack gap={1}><Text size="body">{r.inv.date}</Text><Text size="body-sm" tone="secondary">Due Date: {r.inv.dueDate}</Text></Stack>,
                },
                { id: 'number', header: PAYMENT_COPY.colInvoice, cell: (r) => <Text as="span" weight="medium">{r.inv.number}</Text> },
                { id: 'amount', header: PAYMENT_COPY.colInvoiceAmount, align: 'end', cell: (r) => <Text as="span">{formatINR(invoiceTotals(r.inv).total)}</Text> },
                { id: 'due', header: PAYMENT_COPY.colDue, align: 'end', cell: (r) => <Text as="span">{formatINR(r.due)}</Text> },
                { id: 'on', header: PAYMENT_COPY.colReceivedOn, cell: () => <Text as="span" tone="secondary">{date}</Text> },
                {
                  id: 'pay', header: PAYMENT_COPY.colPayment, align: 'end',
                  cell: (r) => (
                    <Stack gap={1} align="end">
                      <InputField format="decimal" aria-label={`Payment for ${r.inv.number}`} value={applied[r.inv.id] ?? ''}
                        error={(Number(applied[r.inv.id]) || 0) > r.due + 0.001}
                        onChange={(e) => setApplied({ ...applied, [r.inv.id]: e.target.value })} />
                      <Button emphasis="tertiary" size="sm" onClick={() => setApplied({ ...applied, [r.inv.id]: r.due.toFixed(2) })}>
                        Pay in Full
                      </Button>
                    </Stack>
                  ),
                },
              ]}
              rows={invoices}
              rowKey={(r) => r.inv.id}
              empty={<Text tone="secondary">{customerId ? PAYMENT_COPY.noUnpaid : PAYMENT_COPY.selectCustomer}</Text>}
            />
            <Inline justify="end">
              <Surface tone="sunken" pad={8} radius="card" className="w-full max-w-modal-sm box-border">
                <Stack gap={4}>
                  {summary.map(([l, v]) => (
                    <Inline key={l} gap={6} justify="between">
                      <Text as="span" size="body">{l}</Text>
                      <Text as="span" size="body" weight="medium">{v}</Text>
                    </Inline>
                  ))}
                </Stack>
              </Surface>
            </Inline>
          </Stack>

          <FormSection
            last
          >
            {/*  Books' label is "Notes (Internal use. Not visible to customer)" —
                 too long for the label track, so the qualifier sits under the field. */}
            <FormRow label="Notes">
              {({ id }) => (
                <Stack gap={6}>
                  <Stack gap={2}>
                    <Textarea id={id} rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
                    <Text size="body-sm" tone="secondary">Internal use. Not visible to customer.</Text>
                  </Stack>
                  <Checkbox label={PAYMENT_COPY.thankYou} selection={thankYou ? 'checked' : 'unchecked'}
                    onSelectionChange={(n) => setThankYou(n === 'checked')} />
                </Stack>
              )}
            </FormRow>
          </FormSection>
        </Stack>
      </CreatePage>
    </Stack>
  );
}

const timeNow = () => new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
