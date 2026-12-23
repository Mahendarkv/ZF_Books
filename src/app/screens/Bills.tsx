import { useEffect, useMemo, useState } from 'react';
import {
  Avatar, Button, Disclosure, DocumentPreview, Inline, ListIntro, Modal, Stack, StatusBadge, Table, Text, WhatsNext, useToast,
} from '@canon';
import type { MenuEntry, StatusBadgeStatus, StatusRibbonTone, TableSort } from '@canon';
import { BILL_COPY as C, BILL_ERRORS, BILL_STATUS_TEXT, BILL_TOASTS, BILL_VIEWS } from '../data/bills';
import type { Bill, BillStatus } from '../data/bills';
import { TODAY, daysBetween } from '../data/invoices';
import { ITEMS } from '../data/items';
import { PAYMENT_TERMS, placeLabel } from '../data/customers';
import { ORG_BLOCK, fmt2 } from '../data/sales-txn';
import { formatINR } from '../data/home';
import {
  billBalance, billStatus, billTotals, paidOnBill, peekPayablesIntent, takePayablesIntent, updatePayables, usePayables,
  vendorLines, vendorName, vendorOf,
} from './usePayables';
import { ActionBand, DetailsHeader, MenuButton } from './salesParts';
import { PurchaseListPage } from './purchaseList';
import type { PurchaseColumn } from './purchaseList';
import { dateKey, sortRows } from './purchaseSort';
import { downloadCsv, glyph, sparkle } from './salesKit';
import { BillForm } from './NewBill';
import { VendorPaymentForm } from './PaymentsMade';
import {
  ATTACH, CLONE, COMMENTS, CONVERT_DRAFT, CREATE_CREDIT_NOTE, DELETE, EDIT, LU_EXPORT, LU_IMPORT, LU_MORE,
  MAKE_RECURRING, MARK_AS, PAYMENTS_MADE, PDF, PREFERENCE, PRINT, VIEW_JOURNAL_ACTION, VOID,
} from '../data/books-glyphs';

/**
 * PURCHASES → BILLS — Books' Bills module (zohobooks_web templates/bills/list.hbs,
 * list/details.hbs, new.hbs, controllers/bills/list.js, list/details.js), the
 * twin of Invoices, composed from @canon:
 *  · the list: "All Bills ⌄" (All / Draft / Open / Overdue / Unpaid / Partially
 *    Paid / Paid / Void), "New ⌄" (New Recurring Bill, New Vendor Credits) and ⋯
 *    (Import / Export Bills, Export Current View, Preferences, Refresh List, Reset
 *    Column Width); Date, Bill#, Reference Number, Vendor Name, Status (Books'
 *    colours), Due Date, Amount, Balance Due; bulk Mark as Open / Delete; with no
 *    bill at all, Books' intro ("Owe money? It's good to pay bills on time!");
 *  · a bill beside the 360 list: Edit, PDF/Print ⌄, Convert to Open / Record
 *    Payment, ⋯ (Make Recurring, Create Vendor Credits, Clone, Convert to Draft,
 *    Void, View Journal, Delete, Bill Preferences) in the states Books shows
 *    them; WHAT'S NEXT?; the Payments Made against it; the bill sheet
 *    (`DocumentPreview`, BILL) with the status ribbon;
 *  · New / Edit / Clone (NewBill.tsx) and Record Payment (PaymentsMade.tsx's
 *    form, inside the bill as Books does).
 */

interface Props {
  creating: boolean;
  onCreate: () => void;
  onCreateDone: () => void;
  onNavigate: (section: string, create?: boolean) => void;
}

type Mode = { kind: 'new'; seed?: Partial<Bill> } | { kind: 'edit'; id: string } | { kind: 'payment'; billId: string } | null;

/**
 * A bill's six states onto the badge's fourteen, by §2.1.8's families: an open
 * bill is waiting on us to pay — Attention, `pending`; overdue is the orange
 * `overdue`; partly paid is in flight; paid is terminal-good; draft and void
 * are dormant.
 */
const BILL_TONE: Record<BillStatus, StatusBadgeStatus> = {
  draft: 'draft', open: 'pending', overdue: 'overdue', partially_paid: 'in-progress', paid: 'success', void: 'void',
};
const BILL_RIBBON: Record<BillStatus, StatusRibbonTone> = {
  draft: 'draft', open: 'open', overdue: 'overdue', partially_paid: 'open', paid: 'success', void: 'void',
};

const inView = (view: string, st: BillStatus) => view === 'all'
  || (view === 'unpaid' ? ['open', 'overdue', 'partially_paid'].includes(st) : view === st);

/** Books' list status text — "Overdue by 4 days" for an overdue bill. */
const billStatusText = (st: BillStatus, dueDate: string) => {
  if (st !== 'overdue') return BILL_STATUS_TEXT[st];
  const n = daysBetween(dueDate, TODAY);
  return `Overdue by ${n} ${n === 1 ? 'day' : 'days'}`;
};

const historyNow = (text: string, by: string) => ({
  date: TODAY, time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }), text, by,
});

const cloneOf = (b: Bill): Partial<Bill> => ({
  vendorId: b.vendorId, sourceOfSupply: b.sourceOfSupply, destinationOfSupply: b.destinationOfSupply,
  paymentTerms: b.paymentTerms, subject: b.subject,
  lines: b.lines.map((l, i) => ({ ...l, key: `clone-${Date.now()}-${i}` })), discount: b.discount,
  adjustment: b.adjustment, withholding: b.withholding, notes: b.notes,
});

export function Bills({ creating, onCreate, onCreateDone, onNavigate }: Props) {
  const toast = useToast();
  const s = usePayables();
  const [intent] = useState(peekPayablesIntent);
  const [view, setView] = useState(intent?.kind === 'bill-view' ? intent.view : 'all');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [openId, setOpenId] = useState<string | null>(intent?.kind === 'open-bill' ? intent.id : null);
  const [mode, setMode] = useState<Mode>(null);
  const [confirm, setConfirm] = useState<{ kind: 'delete'; ids: string[] } | { kind: 'void'; id: string } | null>(null);
  const [sort, setSort] = useState<TableSort>({ columnId: 'date', direction: 'desc' });
  useEffect(() => {
    if (intent?.kind === 'bill-view' || intent?.kind === 'open-bill') takePayablesIntent();
  }, [intent]);

  const rows = s.bills;
  const list = useMemo(() => rows.filter((b) => inView(view, billStatus(s, b))), [rows, view, s]);

  const patch = (id: string, fn: (b: Bill) => Bill) =>
    updatePayables((st) => ({ bills: st.bills.map((b) => (b.id === id ? fn(b) : b)) }));
  const markOpen = (ids: string[]) => {
    updatePayables((st) => ({
      bills: st.bills.map((b) => (ids.includes(b.id) && b.state === 'draft'
        ? { ...b, state: 'open', history: [historyNow('Bill marked as open.', b.createdBy), ...b.history] } : b)),
    }));
    setSelected(new Set());
    toast.success(BILL_TOASTS.opened);
  };
  const remove = (ids: string[]) => {
    if (ids.some((id) => paidOnBill(s, id) > 0)) { toast.error(BILL_ERRORS.paidDelete); setConfirm(null); return; }
    updatePayables((st) => ({ bills: st.bills.filter((b) => !ids.includes(b.id)) }));
    setSelected(new Set());
    if (openId && ids.includes(openId)) setOpenId(null);
    setConfirm(null);
    toast.success(ids.length > 1 ? BILL_TOASTS.bulkDeleted : BILL_TOASTS.deleted);
  };
  const exportCsv = (which: Bill[]) => downloadCsv('Bill.csv',
    ['Bill Date', 'Bill Number', 'Reference Number', 'Vendor Name', 'Bill Status', 'Due Date', 'Total', 'Balance'],
    which.map((b) => [b.date, b.number, b.orderNumber, vendorName(b.vendorId), billStatusText(billStatus(s, b), b.dueDate),
      b.dueDate, billTotals(b).total.toFixed(2), billBalance(s, b).toFixed(2)]));

  /* ── forms ─────────────────────────────────────────────────────────────── */
  if (creating || mode?.kind === 'new' || mode?.kind === 'edit') {
    const base = mode?.kind === 'edit' ? rows.find((b) => b.id === mode.id) : undefined;
    const close = () => { setMode(null); if (creating) onCreateDone(); };
    return (
      <BillForm
        initial={base}
        seed={mode?.kind === 'new' ? mode.seed : undefined}
        onCancel={close}
        onSave={(bill) => {
          let id = bill.id;
          if (base) {
            updatePayables((st) => ({
              bills: st.bills.map((b) => (b.id === bill.id ? { ...bill, history: [historyNow('Bill updated.', bill.createdBy), ...base.history] } : b)),
            }));
            toast.success(BILL_TOASTS.updated);
          } else {
            id = `bill-${Date.now()}`;
            const created = { ...bill, id, history: [historyNow(`Bill created for ${formatINR(billTotals(bill).total)}.`, bill.createdBy)] };
            updatePayables((st) => ({ bills: [created, ...st.bills] }));
            toast.success(BILL_TOASTS.created);
          }
          setOpenId(id);
          close();
        }}
      />
    );
  }
  if (mode?.kind === 'payment') {
    return <VendorPaymentForm billId={mode.billId} onCancel={() => setMode(null)} onSaved={() => setMode(null)} />;
  }

  /* ── list ──────────────────────────────────────────────────────────────── */
  const soon = (m: string) => () => toast.info(m);
  const kebabEntries: MenuEntry[] = [
    { id: 'import', label: C.import, icon: glyph(LU_IMPORT), onSelect: soon('Import opens Books\' import wizard, which is not part of this preview.') },
    { id: 'export', label: C.export, icon: glyph(LU_EXPORT), onSelect: () => exportCsv(rows) },
    { id: 'exportView', label: C.exportView, icon: glyph(LU_EXPORT), onSelect: () => exportCsv(list) },
    { separator: true },
    { id: 'prefs', label: C.preferences, icon: glyph(PREFERENCE), onSelect: soon('Bill Preferences live in Settings → Preferences → Bills.') },
    { id: 'refresh', label: C.refresh, onSelect: () => setSelected(new Set()) },
    { id: 'reset', label: C.resetColumns, onSelect: soon('Column widths have been reset.') },
  ];
  const newEntries: MenuEntry[] = [
    { id: 'bill', label: C.newBill, onSelect: onCreate },
    { separator: true },
    { id: 'recurring', label: C.newRecurring, onSelect: soon('Recurring Bills keep their own module, which is not part of this preview.') },
    { id: 'vc', label: C.newVendorCredit, onSelect: soon('Vendor Credits keep their own module, which is not part of this preview.') },
  ];

  const statusOf = (b: Bill) => billStatus(s, b);
  const columns: PurchaseColumn<Bill>[] = [
    { id: 'date', header: 'Date', sortable: true, cell: (b) => <Text as="span">{b.date}</Text> },
    {
      id: 'number', header: 'Bill#', sortable: true, locked: true,
      cell: (b) => (
        <Text as="a" href="#" tone="link" weight="medium" onClick={() => setOpenId(b.id)}>{b.number}</Text>
      ),
    },
    { id: 'reference', header: 'Reference Number', sortable: true, cell: (b) => <Text as="span" tone="secondary">{b.orderNumber}</Text> },
    {
      id: 'vendor', header: 'Vendor Name', sortable: true,
      cell: (b) => (
        <Inline gap={3} align="center" grow>
          <Avatar name={vendorName(b.vendorId)} />
          <Text as="span" truncate>{vendorName(b.vendorId)}</Text>
        </Inline>
      ),
    },
    {
      id: 'status', header: 'Status', sortable: true,
      cell: (b) => <StatusBadge status={BILL_TONE[statusOf(b)]}>{billStatusText(statusOf(b), b.dueDate)}</StatusBadge>,
    },
    {
      id: 'due', header: 'Due Date', sortable: true,
      cell: (b) => <Text as="span" tone={statusOf(b) === 'overdue' ? 'danger' : 'default'}>{b.dueDate}</Text>,
    },
    { id: 'amount', header: 'Amount', align: 'end', sortable: true, cell: (b) => <Text as="span" weight="medium">{formatINR(billTotals(b).total)}</Text> },
    {
      id: 'balance', header: 'Balance Due', align: 'end', sortable: true,
      cell: (b) => {
        const due = billBalance(s, b);
        return <Text as="span" weight={due > 0 ? 'medium' : 'regular'} tone={due > 0 ? 'default' : 'tertiary'}>{formatINR(due)}</Text>;
      },
    },
  ];
  const sorted = sortRows(list, sort, (b, col) => ({
    date: dateKey(b.date), number: b.number, reference: b.orderNumber, vendor: vendorName(b.vendorId),
    status: statusOf(b), due: dateKey(b.dueDate), amount: billTotals(b).total, balance: billBalance(s, b),
  }[col] ?? dateKey(b.date)));

  const open = openId ? rows.find((b) => b.id === openId) : undefined;

  return (
    <>
      <PurchaseListPage
        caption={C.title}
        views={BILL_VIEWS}
        view={view}
        onViewChange={(v) => { setView(v); setSelected(new Set()); }}
        onCreate={onCreate}
        more={[...newEntries.slice(2), { separator: true }, ...kebabEntries]}
        columns={columns}
        rows={sorted}
        rowKey={(b) => b.id}
        sort={sort}
        onSortChange={setSort}
        selected={selected}
        onSelectedChange={setSelected}
        allLabel={`Select all ${sorted.length} bills`}
        rowLabel={(b) => `Select ${b.number}, ${vendorName(b.vendorId)}`}
        bulk={{
          primary: rows.some((b) => selected.has(b.id) && b.state === 'draft')
            ? { id: 'open', label: C.bulkMarkOpen, onSelect: () => markOpen([...selected]) } : undefined,
          iconActions: [{ id: 'pdf', label: C.bulkPdf, icon: 'pdf', onSelect: () => window.print() }],
          actions: [{ id: 'delete', label: C.bulkDelete, onSelect: () => setConfirm({ kind: 'delete', ids: [...selected] }) }],
        }}
        empty={<Text tone="secondary">{C.noData}</Text>}
        intro={rows.length === 0 ? (
          <ListIntro
            title={C.emptyTitle}
            message={C.emptyMessage}
            action={{ label: C.createBill, onSelect: onCreate }}
            lifecycle={{
              title: C.lifecycle,
              image: '/illustrations/books/purchases/bills-workflow.png',
              image2x: '/illustrations/books/purchases/bills-workflow@2x.png',
            }}
            workflow={{ title: C.workflowHead, items: C.workflow }}
          />
        ) : undefined}
        open={open ? {
          id: open.id,
          onActivate: setOpenId,
          item: (b) => ({
            id: b.id, name: vendorName(b.vendorId), amount: formatINR(billTotals(b).total), meta: [b.number, b.date],
            status: billStatusText(statusOf(b), b.dueDate), statusVariant: BILL_TONE[statusOf(b)],
          }),
          record: (
            <BillDetails
              bill={open}
              onClose={() => setOpenId(null)}
              onEdit={() => setMode({ kind: 'edit', id: open.id })}
              onMarkOpen={() => markOpen([open.id])}
              onRecordPayment={() => setMode({ kind: 'payment', billId: open.id })}
              onClone={() => setMode({ kind: 'new', seed: cloneOf(open) })}
              onVoid={() => setConfirm({ kind: 'void', id: open.id })}
              onConvertDraft={() => {
                patch(open.id, (b) => ({ ...b, state: 'draft', history: [historyNow('Bill converted to draft.', b.createdBy), ...b.history] }));
                toast.success(BILL_TOASTS.draft);
              }}
              onDelete={() => setConfirm({ kind: 'delete', ids: [open.id] })}
              onOpenPayment={(id) => { updatePayables(() => ({ intent: { kind: 'open-payment', id } })); onNavigate('payments-made'); }}
              onInfo={(m) => toast.info(m)}
            />
          ),
        } : undefined}
      />


      <Modal
        open={Boolean(confirm)}
        variant="confirm"
        width="sm"
        title={confirm?.kind === 'void' ? C.voidTitle : 'Delete bill'}
        icon={<img src="/illustrations/books/caution.svg" alt="" className="size-16 object-contain" />}
        onRequestClose={() => setConfirm(null)}
        primaryAction={{
          label: confirm?.kind === 'void' ? C.void : 'Delete',
          onSelect: () => {
            if (!confirm) return;
            if (confirm.kind === 'void') {
              patch(confirm.id, (b) => ({ ...b, state: 'void', history: [historyNow('Bill marked as void.', b.createdBy), ...b.history] }));
              toast.success(BILL_TOASTS.voided);
              setConfirm(null);
            } else remove(confirm.ids);
          },
        }}
        secondaryAction={{ label: 'Cancel', onSelect: () => setConfirm(null) }}
      >
        <Text size="body">
          {confirm?.kind === 'void' ? C.voidConfirm : confirm && confirm.ids.length > 1 ? C.bulkDeleteConfirm : C.deleteConfirm}
        </Text>
      </Modal>
    </>
  );
}

/* ── details ───────────────────────────────────────────────────────────────── */

interface BillDetailsProps {
  bill: Bill;
  onClose: () => void;
  onEdit: () => void;
  onMarkOpen: () => void;
  onRecordPayment: () => void;
  onClone: () => void;
  onVoid: () => void;
  onConvertDraft: () => void;
  onDelete: () => void;
  onOpenPayment: (id: string) => void;
  onInfo: (message: string) => void;
}

const termsText = (v: string) => PAYMENT_TERMS.find((t) => t.value === v)?.label ?? v;

function BillDetails(p: BillDetailsProps) {
  const { bill } = p;
  const s = usePayables();
  const [journal, setJournal] = useState(false);
  const [comments, setComments] = useState(false);
  const status = billStatus(s, bill);
  const totals = billTotals(bill);
  const balance = billBalance(s, bill);
  const paid = paidOnBill(s, bill.id);
  const vendor = vendorOf(bill.vendorId);
  const canPay = bill.state === 'open' && balance > 0;
  const payments = s.payments.flatMap((pm) => pm.applied.filter((a) => a.billId === bill.id && pm.state === 'paid')
    .map((a) => ({ key: `${pm.id}-${a.billId}`, payment: pm, amount: a.amount })));
  const soon = (what: string) => () => p.onInfo(`${what} opens Books' own dialog, which is not part of this preview.`);

  const more: MenuEntry[] = [
    ...(bill.state !== 'void' ? [{ id: 'recurring', label: C.makeRecurring, icon: glyph(MAKE_RECURRING), onSelect: soon(C.makeRecurring) }] : []),
    ...(bill.state === 'open' ? [{ id: 'vc', label: C.createVendorCredits, icon: glyph(CREATE_CREDIT_NOTE), onSelect: soon(C.createVendorCredits) }] : []),
    { id: 'clone', label: C.clone, icon: glyph(CLONE), onSelect: p.onClone },
    ...(bill.state === 'void' ? [{ id: 'draft', label: C.convertDraft, icon: glyph(CONVERT_DRAFT), onSelect: p.onConvertDraft }] : []),
    //  Books offers Void only while nothing has been paid.
    ...(bill.state === 'open' && paid === 0 ? [{ id: 'void', label: C.void, icon: glyph(VOID), onSelect: p.onVoid }] : []),
    { separator: true },
    ...(bill.state !== 'draft' ? [{ id: 'journal', label: C.viewJournal, icon: glyph(VIEW_JOURNAL_ACTION), onSelect: () => setJournal(true) }] : []),
    { id: 'delete', label: C.delete, icon: glyph(DELETE), onSelect: p.onDelete },
    { separator: true },
    { id: 'prefs', label: C.billPreferences, icon: glyph(PREFERENCE), onSelect: soon(C.billPreferences) },
  ];

  const whatsNext = bill.state === 'draft' ? (
    <WhatsNext icon={sparkle} description={C.openDesc} primary={{ label: C.convertOpen, onSelect: p.onMarkOpen }} />
  ) : canPay ? (
    <WhatsNext icon={sparkle} description={C.paymentDesc}
      learnMore={{ label: C.learnMore, href: 'https://www.zoho.com/in/books/help/bills/bill-payments.html' }}
      primary={{ label: C.recordPayment, onSelect: p.onRecordPayment }} />
  ) : null;

  //  Booked amounts per account (a bill's journal debits each row's account).
  const byAccount = bill.lines.reduce<Record<string, number>>((m, l) => {
    const amt = (Number(l.qty) || 0) * (Number(l.rate) || 0) * (1 - (Number(l.discount) || 0) / 100);
    return { ...m, [l.account || 'Inventory Asset']: (m[l.account || 'Inventory Asset'] ?? 0) + amt };
  }, {});

  const sheetTotals = [
    { label: 'Sub Total', value: fmt2(totals.subTotal) },
    ...(totals.discount ? [{ label: `Discount (${bill.discount}%)`, value: `(-) ${fmt2(totals.discount)}` }] : []),
    ...totals.taxes.map((t) => ({ label: t.label, value: fmt2(t.amount) })),
    ...(totals.withholding ? [{ label: `${bill.withholding.kind} (${totals.withholding.label})`, value: fmt2(totals.withholding.amount) }] : []),
    ...(totals.adjustment ? [{ label: 'Adjustment', value: fmt2(totals.adjustment) }] : []),
    { label: 'Total', value: formatINR(totals.total), strong: true },
    ...(paid ? [{ label: C.paymentMade, value: `(-) ${fmt2(paid)}` }] : []),
    ...(bill.state !== 'draft' ? [{ label: C.balanceDue, value: formatINR(balance), strong: true }] : []),
  ];

  return (
    <Stack gap={0} className="flex-1 min-w-0 min-h-0">
      <DetailsHeader
        title={bill.number}
        onClose={p.onClose}
        tools={(
          <>
            <Button emphasis="tertiary" intent="neutral" icon={glyph(ATTACH)} label={`Attachments (${bill.attachments.length})`}
              onClick={() => p.onInfo(bill.attachments.length ? bill.attachments.join(', ') : 'No files attached.')} />
            <Button emphasis="tertiary" intent="neutral" icon={glyph(COMMENTS)} label={C.comments}
              aria-pressed={comments} onClick={() => setComments((c) => !c)} />
          </>
        )}
      />
      <ActionBand>
        {bill.state !== 'void' ? <Button emphasis="secondary" size="sm" icon={glyph(EDIT)} onClick={p.onEdit}>{C.edit}</Button> : null}
        <MenuButton label={C.pdfPrint} icon={glyph(PDF)} entries={[
          { id: 'pdf', label: C.pdf, icon: glyph(PDF), onSelect: () => window.print() },
          { id: 'print', label: C.print, icon: glyph(PRINT), onSelect: () => window.print() },
        ]} />
        {bill.state === 'draft'
          ? <Button emphasis="secondary" size="sm" icon={glyph(MARK_AS)} onClick={p.onMarkOpen}>{C.convertOpen}</Button> : null}
        {canPay ? <Button emphasis="secondary" size="sm" icon={glyph(PAYMENTS_MADE)} onClick={p.onRecordPayment}>{C.recordPayment}</Button> : null}
        <MenuButton label="More" iconOnly icon={glyph(LU_MORE)} align="end" entries={more} />
      </ActionBand>

      <Inline gap={0} align="stretch" className="flex-1 min-h-0">
        <Stack gap={0} className="flex-1 min-w-0 min-h-0 overflow-auto">
          {whatsNext ? <Stack gap={0} className="m-bs-5 mb-0">{whatsNext}</Stack> : null}
          {payments.length ? (
            <Stack gap={4} className="mx-bs-5 mt-bs-5">
              <Disclosure label={C.paymentsMade} meta={[{ label: String(payments.length) }]}>
                <Table
                  caption={C.paymentsMade}
                  columns={[
                    { id: 'date', header: 'Date', cell: (r) => r.payment.date },
                    {
                      id: 'no', header: 'Payment #', cell: (r) => (
                        <Text as="a" href="#" tone="link" weight="medium"
                          onClick={() => p.onOpenPayment(r.payment.id)}>{r.payment.number}</Text>
                      ),
                    },
                    { id: 'ref', header: 'Reference#', cell: (r) => r.payment.reference },
                    { id: 'mode', header: 'Payment Mode', cell: (r) => r.payment.mode },
                    { id: 'amount', header: 'Amount', align: 'end', cell: (r) => formatINR(r.amount) },
                  ]}
                  rows={payments}
                  rowKey={(r) => r.key}
                />
              </Disclosure>
            </Stack>
          ) : null}
          <Stack gap={0} className="px-bs-5 py-bs-6">
            <DocumentPreview
              ribbon={{ label: BILL_STATUS_TEXT[status], tone: BILL_RIBBON[status] }}
              org={ORG_BLOCK}
              title={C.docTitle}
              number={`Bill# ${bill.number}`}
              billToLabel={C.billFrom}
              billTo={vendor ? { name: vendor.displayName, lines: [...vendorLines(vendor), ...(vendor.gstin ? [`GSTIN ${vendor.gstin}`] : [])] } : undefined}
              meta={[
                { label: 'Bill Date', value: bill.date },
                { label: 'Due Date', value: bill.dueDate },
                { label: 'Terms', value: termsText(bill.paymentTerms) },
                ...(bill.orderNumber ? [{ label: 'Order Number', value: bill.orderNumber }] : []),
                { label: 'Source of Supply', value: placeLabel(bill.sourceOfSupply).replace(/^\[\w+\] - /, '') },
              ]}
              lines={bill.lines.map((l) => ({
                key: l.key,
                name: ITEMS.find((x) => x.id === l.itemId)?.name ?? '',
                description: l.description,
                qty: fmt2(Number(l.qty) || 0),
                rate: fmt2(Number(l.rate) || 0),
                amount: fmt2((Number(l.qty) || 0) * (Number(l.rate) || 0) * (1 - (Number(l.discount) || 0) / 100)),
              }))}
              totals={sheetTotals}
              notes={bill.notes}
            />
          </Stack>
        </Stack>
        {comments ? (
          <Stack gap={6} className="flex-none w-list-column min-h-0 overflow-auto px-bs-5 py-bs-5 border-0 border-s border-solid border-list-rule">
            <Text as="h3" size="body-lg" weight="semibold">{C.comments}</Text>
            {bill.history.map((h) => (
              <Stack key={`${h.date}-${h.time}-${h.text}`} gap={1}>
                <Text size="body-sm" tone="secondary">{h.date} {h.time}</Text>
                <Text size="body">{h.text}</Text>
                <Text size="body-sm" tone="secondary">by <Text as="span" size="body-sm" weight="medium">{h.by}</Text></Text>
              </Stack>
            ))}
          </Stack>
        ) : null}
      </Inline>

      <Modal open={journal} title={`${C.viewJournal} — ${bill.number}`} width="md"
        onRequestClose={() => setJournal(false)} secondaryAction={{ label: 'Close', onSelect: () => setJournal(false) }}>
        <Table
          caption="Journal"
          columns={[
            { id: 'account', header: 'Account', cell: (r) => r.account },
            { id: 'debit', header: 'Debit', align: 'end', cell: (r) => (r.debit ? fmt2(r.debit) : '') },
            { id: 'credit', header: 'Credit', align: 'end', cell: (r) => (r.credit ? fmt2(r.credit) : '') },
          ]}
          rows={[
            ...Object.entries(byAccount).map(([account, amount]) => ({ id: account, account, debit: amount, credit: 0 })),
            ...totals.taxes.map((t) => ({ id: t.label, account: `Input ${t.label.split(' ')[0].replace(/\d+(\.\d+)?$/, '')}`, debit: t.amount, credit: 0 })),
            ...(totals.adjustment ? [{ id: 'adj', account: 'Other Charges', debit: totals.adjustment, credit: 0 }] : []),
            { id: 'ap', account: 'Accounts Payable', debit: 0, credit: totals.total },
          ]}
          rowKey={(r) => r.id}
        />
      </Modal>
    </Stack>
  );
}
