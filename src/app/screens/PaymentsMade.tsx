import { useEffect, useMemo, useState } from 'react';
import {
  Avatar, Banner, Button, CreatePage, FormRow, FormSection, Inline, InputField, ListIntro, Modal, PageHeader, ProductTotals,
  ReceiptPreview, Select, Stack, StatusBadge, Table, Tabs, Text, Textarea, useToast,
} from '@canon';
import type { MenuEntry, TableSort } from '@canon';
import {
  PAID_THROUGH, VP_COPY as C, VP_ERRORS as E, VP_TOASTS, VP_VIEWS, nextVendorPaymentNumber,
} from '../data/paymentsmade';
import type { VendorPayment } from '../data/paymentsmade';
import { PAYMENT_MODES, rupeesInWords } from '../data/payments';
import { TODAY, isDate } from '../data/invoices';
import { ORG_BLOCK } from '../data/sales-txn';
import { formatINR } from '../data/home';
import {
  VENDOR_OPTIONS, billBalance, billTotals, peekPayablesIntent, takePayablesIntent, updatePayables, usePayables,
  vendorLines, vendorName, vendorOf, vpUnused,
} from './usePayables';
import type { PayablesState } from './usePayables';
import { ActionBand, DetailsHeader, MenuButton } from './salesParts';
import { downloadCsv, glyph } from './salesKit';
import { PurchaseListPage } from './purchaseList';
import type { PurchaseColumn } from './purchaseList';
import { dateKey, sortRows } from './purchaseSort';
import {
  DELETE, EDIT, LU_EXPORT, LU_IMPORT, LU_MORE, MAIL, PDF, PRINT,
} from '../data/books-glyphs';

/**
 * PAYMENTS MADE — Books' Purchases → Payments Made (zohobooks_web
 * templates/paymentsmade/list.hbs, list/details.hbs, templates/bills/vendorpayment.hbs,
 * controllers/paymentsmade/*), the twin of Payments Received, composed from @canon:
 *  · with nothing paid, Books' intro: "You haven’t made any payments yet.", Go to
 *    Unpaid Bills, the vendor-payment life cycle and what the module does;
 *  · the list: All Payments; Date, Payment #, Reference Number, Vendor Name,
 *    Bill#, Mode, Amount, Unused Amount; + New, ⋯ (Import / Export Payments,
 *    Refresh List), bulk Delete;
 *  · a payment beside the 360 list: Edit, Send Email, PDF/Print, ⋯ Delete; the
 *    voucher (`ReceiptPreview`, PAYMENTS MADE);
 *  · Record Payment — Bill Payment | Vendor Advance: Vendor Name, Payment #,
 *    Payment Made (+ Bank Charges), Payment Date, Payment Mode, Paid Through,
 *    Reference#, the vendor's unpaid Bills with a Payment per bill (filled oldest
 *    first as the amount is typed; Pay in Full; Clear Applied Amount), the
 *    summary (Amount Paid / used for Payments / Refunded / in Excess), Notes;
 *    Save as Draft, Save as Paid, Cancel. A paid payment lowers the bills'
 *    balances (usePayables).
 */

interface Props {
  creating: boolean;
  onCreate: () => void;
  onCreateDone: () => void;
  onNavigate: (section: string) => void;
}

const billNumbers = (s: PayablesState, p: VendorPayment) =>
  p.applied.map((a) => s.bills.find((b) => b.id === a.billId)?.number).filter(Boolean).join(', ');

export function PaymentsMade({ creating, onCreate, onCreateDone, onNavigate }: Props) {
  const toast = useToast();
  const s = usePayables();
  const [intent] = useState(peekPayablesIntent);
  const [view, setView] = useState('all');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [openId, setOpenId] = useState<string | null>(intent?.kind === 'open-payment' ? intent.id : null);
  const [editId, setEditId] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<string[] | null>(null);
  const [sort, setSort] = useState<TableSort>({ columnId: 'date', direction: 'desc' });
  useEffect(() => { if (intent?.kind === 'open-payment') takePayablesIntent(); }, [intent]);

  const rows = s.payments;
  const list = useMemo(() => rows.filter(() => view === 'all'), [rows, view]);

  const remove = (ids: string[]) => {
    updatePayables((st) => ({ payments: st.payments.filter((p) => !ids.includes(p.id)) }));
    setSelected(new Set());
    if (openId && ids.includes(openId)) setOpenId(null);
    setConfirm(null);
    toast.success(ids.length > 1 ? VP_TOASTS.bulkDeleted : VP_TOASTS.deleted);
  };

  if (creating || editId) {
    const base = editId ? rows.find((p) => p.id === editId) : undefined;
    const close = () => { setEditId(null); if (creating) onCreateDone(); };
    return <VendorPaymentForm initial={base} onCancel={close} onSaved={(id) => { setOpenId(id); close(); }} />;
  }

  const kebabEntries: MenuEntry[] = [
    { id: 'import', label: C.import, icon: glyph(LU_IMPORT), onSelect: () => toast.info('Import opens Books\' import wizard, which is not part of this preview.') },
    {
      id: 'export', label: C.export, icon: glyph(LU_EXPORT), onSelect: () => downloadCsv('Vendor_Payment.csv',
        ['Date', 'Payment Number', 'Reference Number', 'Vendor Name', 'Bill Number', 'Mode', 'Amount', 'Unused Amount'],
        rows.map((p) => [p.date, p.number, p.reference, vendorName(p.vendorId), billNumbers(s, p), p.mode,
          p.amount.toFixed(2), vpUnused(p).toFixed(2)])),
    },
    { separator: true },
    { id: 'refresh', label: C.refresh, onSelect: () => setSelected(new Set()) },
  ];

  const columns: PurchaseColumn<VendorPayment>[] = [
    { id: 'date', header: 'Date', sortable: true, cell: (p) => <Text as="span">{p.date}</Text> },
    {
      id: 'number', header: 'Payment #', sortable: true, locked: true,
      cell: (p) => <Text as="a" href="#" tone="link" weight="medium" onClick={() => setOpenId(p.id)}>{p.number}</Text>,
    },
    { id: 'reference', header: 'Reference Number', sortable: true, cell: (p) => <Text as="span" tone="secondary">{p.reference}</Text> },
    {
      id: 'vendor', header: 'Vendor Name', sortable: true,
      cell: (p) => (
        <Inline gap={3} align="center" grow>
          <Avatar name={vendorName(p.vendorId)} />
          <Text as="span" truncate>{vendorName(p.vendorId)}</Text>
        </Inline>
      ),
    },
    { id: 'bills', header: 'Bill#', cell: (p) => <Text as="span" tone="secondary">{billNumbers(s, p)}</Text> },
    { id: 'mode', header: 'Mode', sortable: true, cell: (p) => <Text as="span">{p.mode}</Text> },
    { id: 'status', header: 'Status', sortable: true, cell: (p) => <StatusBadge status={p.state === 'draft' ? 'draft' : 'success'}>{p.state === 'draft' ? 'Draft' : 'Paid'}</StatusBadge> },
    { id: 'amount', header: 'Amount', align: 'end', sortable: true, cell: (p) => <Text as="span" weight="medium">{formatINR(p.amount)}</Text> },
    {
      id: 'unused', header: 'Unused Amount', align: 'end', sortable: true,
      cell: (p) => <Text as="span" tone={vpUnused(p) > 0 ? 'default' : 'tertiary'}>{formatINR(vpUnused(p))}</Text>,
    },
  ];
  const sorted = sortRows(list, sort, (p, col) => ({
    date: dateKey(p.date), number: p.number, reference: p.reference, vendor: vendorName(p.vendorId), mode: p.mode,
    status: p.state, amount: p.amount, unused: vpUnused(p),
  }[col] ?? dateKey(p.date)));

  const open = openId ? rows.find((p) => p.id === openId) : undefined;

  return (
    <>
      <PurchaseListPage
        caption={C.title}
        views={VP_VIEWS}
        view={view}
        onViewChange={(v) => { setView(v); setSelected(new Set()); }}
        onCreate={onCreate}
        more={kebabEntries}
        columns={columns}
        rows={sorted}
        rowKey={(p) => p.id}
        sort={sort}
        onSortChange={setSort}
        selected={selected}
        onSelectedChange={setSelected}
        allLabel={`Select all ${sorted.length} payments`}
        rowLabel={(p) => `Select payment ${p.number}`}
        bulk={{ actions: [{ id: 'delete', label: 'Delete', onSelect: () => setConfirm([...selected]) }] }}
        empty={<Text tone="secondary">{C.noData}</Text>}
        intro={rows.length === 0 ? (
          <ListIntro
            title={C.emptyTitle}
            message={C.emptyMessage}
            action={{
              label: C.goToUnpaid,
              onSelect: () => { updatePayables(() => ({ intent: { kind: 'bill-view', view: 'unpaid' } })); onNavigate('bills'); },
            }}
            lifecycle={{
              title: C.lifecycle,
              image: '/illustrations/books/purchases/vendor-payment-workflow.png',
              image2x: '/illustrations/books/purchases/vendor-payment-workflow@2x.png',
            }}
            workflow={{ title: C.workflowHead, items: C.workflow }}
          />
        ) : undefined}
        open={open ? {
          id: open.id,
          onActivate: setOpenId,
          item: (p) => ({
            id: p.id, name: vendorName(p.vendorId), amount: formatINR(p.amount), meta: [p.date, p.mode],
            ...(p.state === 'draft' ? { status: 'Draft', statusVariant: 'draft' as const } : {}),
          }),
          record: (
            <PaymentMadeDetails
              payment={open}
              onClose={() => setOpenId(null)}
              onEdit={() => setEditId(open.id)}
              onDelete={() => setConfirm([open.id])}
              onOpenBill={(id) => { updatePayables(() => ({ intent: { kind: 'open-bill', id } })); onNavigate('bills'); }}
            />
          ),
        } : undefined}
      />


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
        <Text size="body">{confirm && confirm.length > 1 ? C.bulkDeleteConfirm : C.deleteConfirm}</Text>
      </Modal>
    </>
  );
}

/* ── details ───────────────────────────────────────────────────────────────── */

function PaymentMadeDetails({ payment: pm, onClose, onEdit, onDelete, onOpenBill }: {
  payment: VendorPayment;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onOpenBill: (id: string) => void;
}) {
  const toast = useToast();
  const s = usePayables();
  const vendor = vendorOf(pm.vendorId);
  const unused = vpUnused(pm);
  return (
    <Stack gap={0} className="flex-1 min-w-0 min-h-0">
      <DetailsHeader eyebrow={C.title} title={pm.number} onClose={onClose} />
      <ActionBand>
        <Button emphasis="secondary" size="sm" icon={glyph(EDIT)} onClick={onEdit}>{C.edit}</Button>
        <Button emphasis="secondary" size="sm" icon={glyph(MAIL)} onClick={() => toast.success(VP_TOASTS.emailed)}>{C.sendEmail}</Button>
        <MenuButton label={C.pdfPrint} icon={glyph(PDF)} entries={[
          { id: 'pdf', label: 'PDF', icon: glyph(PDF), onSelect: () => window.print() },
          { id: 'print', label: 'Print', icon: glyph(PRINT), onSelect: () => window.print() },
        ]} />
        <MenuButton label="More" iconOnly icon={glyph(LU_MORE)} align="end" entries={[
          { id: 'delete', label: C.delete, icon: glyph(DELETE), onSelect: onDelete },
        ]} />
      </ActionBand>
      <Stack gap={0} className="flex-1 min-h-0 overflow-auto px-bs-5 py-bs-6">
        <ReceiptPreview
          ribbon={pm.state === 'draft' ? { label: 'Draft', tone: 'draft' } : { label: 'Paid', tone: 'success' }}
          org={ORG_BLOCK}
          title={C.receiptTitle}
          details={[
            { label: C.paymentDate, value: pm.date },
            { label: C.referenceNumber, value: pm.reference || '—' },
            { label: C.paymentMode, value: pm.mode },
            { label: C.paidThrough, value: pm.paidThrough },
            { label: C.amountInWords, value: rupeesInWords(pm.amount) },
          ]}
          amount={{ label: C.amountPaid, value: formatINR(pm.amount) }}
          receivedFrom={{ label: C.paidTo, name: vendor?.displayName ?? '', lines: vendorLines(vendor) }}
          paymentFor={pm.applied.length ? {
            title: C.paymentFor,
            columns: [C.colBill, C.colBillDate, C.colBillAmount, C.colPaymentAmount],
            rows: pm.applied.map((a) => {
              const bill = s.bills.find((b) => b.id === a.billId);
              return {
                key: a.billId,
                cells: [
                  <Text key="n" as="a" href="#" tone="link" onClick={() => onOpenBill(a.billId)}>{bill?.number}</Text>,
                  bill?.date ?? '',
                  bill ? formatINR(billTotals(bill).total) : '',
                  formatINR(a.amount),
                ],
              };
            }),
          } : undefined}
          footer={unused > 0 ? [{ label: C.overPayment, value: formatINR(unused) }] : []}
        />
      </Stack>
    </Stack>
  );
}

/* ── the form ─────────────────────────────────────────────────────────────── */

export interface VendorPaymentFormProps {
  initial?: VendorPayment;
  /** Opened from a bill's Record Payment: that vendor, that bill. */
  billId?: string;
  onCancel: () => void;
  onSaved: (id: string) => void;
}

export function VendorPaymentForm({ initial, billId, onCancel, onSaved }: VendorPaymentFormProps) {
  const toast = useToast();
  const s = usePayables();
  const fromBill = billId ? s.bills.find((b) => b.id === billId) : undefined;
  const startDue = fromBill ? billBalance(s, fromBill) : 0;
  const [tab, setTab] = useState(initial && !initial.applied.length ? 'advance' : 'bill');
  const [vendorId, setVendorId] = useState(initial?.vendorId ?? fromBill?.vendorId ?? '');
  const [amount, setAmount] = useState(initial ? initial.amount.toFixed(2) : startDue ? startDue.toFixed(2) : '');
  const [bankCharges, setBankCharges] = useState(initial?.bankCharges ? initial.bankCharges.toFixed(2) : '');
  const [date, setDate] = useState(initial?.date ?? TODAY);
  const [number, setNumber] = useState(initial?.number ?? nextVendorPaymentNumber(s.payments));
  const [mode, setMode] = useState(initial?.mode ?? 'Cash');
  const [paidThrough, setPaidThrough] = useState(initial?.paidThrough ?? 'Petty Cash');
  const [reference, setReference] = useState(initial?.reference ?? '');
  const [applied, setApplied] = useState<Record<string, string>>(() => Object.fromEntries(
    initial ? initial.applied.map((a) => [a.billId, a.amount.toFixed(2)])
      : fromBill ? [[fromBill.id, startDue.toFixed(2)]] : [],
  ));
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [errors, setErrors] = useState<string[]>([]);

  //  The vendor's open bills, with what this payment already holds on them given back (editing), oldest first.
  const ownOn = (id: string) => initial?.applied.find((a) => a.billId === id)?.amount ?? 0;
  const bills = tab === 'advance' ? [] : s.bills
    .filter((b) => b.vendorId === vendorId && b.state === 'open' && (billBalance(s, b) + ownOn(b.id)) > 0)
    .map((b) => ({ bill: b, due: billBalance(s, b) + (initial?.state === 'paid' ? ownOn(b.id) : 0) }));
  const used = tab === 'advance' ? 0 : Object.values(applied).reduce((x, v) => x + (Number(v) || 0), 0);
  const paid = Number(amount) || 0;
  const excess = paid - used;

  const autoApply = (total: number) => {
    let left = total;
    setApplied(Object.fromEntries(bills.map(({ bill, due }) => {
      const take = Math.max(0, Math.min(due, left));
      left -= take;
      return [bill.id, take ? take.toFixed(2) : ''];
    })));
  };

  const save = (state: 'draft' | 'paid') => {
    const e: string[] = [];
    if (!vendorId) e.push(E.vendor);
    if (!(paid > 0)) e.push(E.amount);
    if (!isDate(date)) e.push(E.date);
    if (!number.trim()) e.push(E.number);
    if (!paidThrough) e.push(E.paidThrough);
    if (bills.some(({ bill, due }) => (Number(applied[bill.id]) || 0) > due + 0.001)) e.push(E.overDue);
    if (used > paid + 0.001) e.push(E.over);
    setErrors(e);
    if (e.length) return;
    const record: VendorPayment = {
      id: initial?.id ?? `vp-${Date.now()}`, number, vendorId, date, mode, paidThrough, reference,
      amount: paid, bankCharges: Number(bankCharges) || 0,
      applied: tab === 'advance' ? [] : Object.entries(applied).filter(([, v]) => Number(v) > 0).map(([id, v]) => ({ billId: id, amount: Number(v) })),
      notes, state,
    };
    updatePayables((st) => ({
      payments: initial ? st.payments.map((p) => (p.id === record.id ? record : p)) : [record, ...st.payments],
      bills: st.bills.map((b) => (record.applied.some((a) => a.billId === b.id) && state === 'paid' && !initial
        ? { ...b, history: [{ date: TODAY, time: timeNow(), text: `Payment of amount ${formatINR(record.applied.find((a) => a.billId === b.id)?.amount ?? 0)} made and applied for ${b.number}.`, by: b.createdBy }, ...b.history] }
        : b)),
    }));
    toast.success(initial ? VP_TOASTS.updated : VP_TOASTS.created);
    onSaved(record.id);
  };

  const title = fromBill && !initial ? C.recordFor(fromBill.number) : initial ? C.editTitle : C.newTitle;

  const fieldError = (msg: string) => (errors.includes(msg) ? msg : undefined);
  const general = errors.filter((e) => ![E.vendor, E.amount, E.date, E.number, E.paidThrough].includes(e));

  const page = (
    <CreatePage
      reserveEndLane
      footer={(
        <>
          {/* Save FIRST — §7.1. */}
          <Button onClick={() => save('paid')}>{C.savePaid}</Button>
          <Button emphasis="secondary" onClick={() => save('draft')}>{C.saveDraft}</Button>
          <Button emphasis="secondary" onClick={onCancel}>{C.cancel}</Button>
        </>
      )}
    >
      <Stack gap={0}>
        {general.length ? (
          <Stack gap={0} className="pb-8">
            <Banner tone="danger">
              <Stack gap={1}>{general.map((e) => <Text key={e} size="body" tone="inherit">{e}</Text>)}</Stack>
            </Banner>
          </Stack>
        ) : null}

        <FormSection
          dividerGap="tight"
          trailing={(
            <>
              <FormRow label={C.paymentDate} required error={fieldError(E.date)}>
                {({ id, required, error }) => (
                  <InputField id={id} required={required} aria-required={required || undefined} error={error}
                    format="date" placeholder="dd/MM/yyyy" value={date} onChange={(e) => setDate(e.target.value)} />
                )}
              </FormRow>
              <FormRow label={C.paymentMode}>
                {({ id }) => <Select id={id} options={PAYMENT_MODES} value={mode} onChange={setMode} />}
              </FormRow>
              <FormRow label={C.paidThrough} required error={fieldError(E.paidThrough)}>
                {({ id, required, error }) => (
                  <Select id={id} required={required} error={error} options={PAID_THROUGH} value={paidThrough} onChange={setPaidThrough} />
                )}
              </FormRow>
              <FormRow label={C.reference}>
                {({ id }) => <InputField id={id} value={reference} onChange={(e) => setReference(e.target.value)} />}
              </FormRow>
            </>
          )}
        >
          <FormRow label={C.vendorName} required error={fieldError(E.vendor)}>
            {({ id, required, error }) => (
              <Select id={id} required={required} error={error} placeholder={C.selectVendor} disabled={Boolean(fromBill)}
                options={VENDOR_OPTIONS} value={vendorId} onChange={(v) => { setVendorId(v); setApplied({}); }} />
            )}
          </FormRow>
          <FormRow label={C.paymentNo} required error={fieldError(E.number)}>
            {({ id, required, error }) => (
              <InputField id={id} required={required} aria-required={required || undefined} error={error}
                value={number} onChange={(e) => setNumber(e.target.value)} />
            )}
          </FormRow>
          <FormRow label={C.paymentMade} required error={fieldError(E.amount)}>
            {({ id, required, error }) => (
              <InputField id={id} required={required} aria-required={required || undefined} error={error}
                format="decimal" suffix="INR" value={amount}
                onChange={(e) => { setAmount(e.target.value); autoApply(Number(e.target.value) || 0); }} />
            )}
          </FormRow>
          <FormRow label={C.bankCharges}>
            {({ id }) => <InputField id={id} format="decimal" value={bankCharges} onChange={(e) => setBankCharges(e.target.value)} />}
          </FormRow>
        </FormSection>

        {tab === 'bill' ? (
          <Stack gap={6} className="pb-12">
            <Inline gap={4} align="center" justify="between">
              <Text as="h3" size="subheading" weight="semibold">{C.unpaid}</Text>
              {bills.length ? <Button emphasis="tertiary" size="sm" onClick={() => setApplied({})}>{C.clearApplied}</Button> : null}
            </Inline>
            <Table
              caption={C.unpaid}
              columns={[
                {
                  id: 'date', header: C.colDate,
                  cell: (r) => <Stack gap={1}><Text size="body">{r.bill.date}</Text><Text size="body-sm" tone="secondary">Due Date: {r.bill.dueDate}</Text></Stack>,
                },
                { id: 'number', header: C.colBillNo, cell: (r) => <Text as="span" weight="medium">{r.bill.number}</Text> },
                { id: 'po', header: C.colPo, cell: (r) => <Text as="span" tone="secondary">{r.bill.orderNumber}</Text> },
                { id: 'amount', header: C.colBillAmount, align: 'end', cell: (r) => <Text as="span">{formatINR(billTotals(r.bill).total)}</Text> },
                { id: 'due', header: C.colDue, align: 'end', cell: (r) => <Text as="span" weight="medium">{formatINR(r.due)}</Text> },
                { id: 'on', header: C.colMadeOn, cell: () => <Text as="span">{date}</Text> },
                {
                  id: 'pay', header: C.colPayment, align: 'end',
                  cell: (r) => (
                    <Stack gap={1} align="end">
                      <InputField format="decimal" aria-label={`Payment for ${r.bill.number}`} value={applied[r.bill.id] ?? ''}
                        error={(Number(applied[r.bill.id]) || 0) > r.due + 0.001}
                        onChange={(e) => setApplied({ ...applied, [r.bill.id]: e.target.value })} />
                      <Button emphasis="tertiary" size="sm" onClick={() => setApplied({ ...applied, [r.bill.id]: r.due.toFixed(2) })}>
                        {C.payInFull}
                      </Button>
                    </Stack>
                  ),
                },
              ]}
              rows={bills}
              rowKey={(r) => r.bill.id}
              empty={<Text tone="secondary">{vendorId ? C.noUnpaid : C.selectVendor}</Text>}
            />
            <Inline justify="end">
              <ProductTotals rows={[
                { id: 'paid', label: C.amountPaidRow, kind: 'static', amount: formatINR(paid) },
                { id: 'used', label: C.amountUsed, kind: 'static', amount: formatINR(used) },
                { id: 'refunded', label: C.amountRefunded, kind: 'static', amount: formatINR(0) },
                { id: 'excess', label: C.amountExcess, kind: 'emphasis', amount: formatINR(Math.max(0, excess)) },
              ]} />
            </Inline>
          </Stack>
        ) : null}

        <FormSection last>
          <FormRow label={C.notes}>
            {({ id }) => <Textarea id={id} rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />}
          </FormRow>
        </FormSection>
      </Stack>
    </CreatePage>
  );

  return (
    <Stack gap={0} className="h-full min-h-0">
      <PageHeader type="create" title={title} />
      {fromBill ? page : (
        //  Books' two kinds of vendor payment, as tabs over the form.
        <Tabs items={[{ id: 'bill', label: C.billPayment }, { id: 'advance', label: C.vendorAdvance }]} label="Payment type"
          inset="bleed" value={tab} onChange={(v) => { setTab(v); setApplied({}); }} className="flex-1 min-h-0">
          {/*  `bleed` pads the panel to the first tab's edge; the create page pads its own body, so it reaches back out. */}
          <Stack gap={0} className="h-full min-h-0 -mx-10">{page}</Stack>
        </Tabs>
      )}
    </Stack>
  );
}

const timeNow = () => new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
