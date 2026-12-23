import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActionBar, Avatar, Banner, Button, ColumnConfig, CreatePage, DocumentPreview, Field, FormRow, FormSection, Inline,
  InputField, ListIntro, Menu, MiniList, Modal, PageChrome, PageHeader, Select, SplitView, StatusBadge, Stack, Surface,
  Table, Text, Textarea, WhatsNext, useToast,
} from '@canon';
import type {
  ColumnConfigItem, MenuEntry, MiniListItem, StatusBadgeStatus, TableColumn, TableSort, TotalRow,
} from '@canon';
import {
  CN_COPY, CN_ERRORS, CN_REASONS, CN_STATUS, CN_TOASTS, CN_VIEWS, nextCnNumber,
} from '../data/creditnotes';
import type { CnStatus, CreditNote } from '../data/creditnotes';
import { TODAY, isDate } from '../data/invoices';
import type { Invoice } from '../data/invoices';
import { ITEMS } from '../data/items';
import { PLACE_OPTIONS, placeLabel } from '../data/customers';
import { DEPOSIT_ACCOUNTS, PAYMENT_MODES } from '../data/payments';
import { ORG_BLOCK, SALESPEOPLE, fmt2, taxFor } from '../data/sales-txn';
import { formatINR } from '../data/home';
import {
  CUSTOMER_OPTIONS, cnBalance, cnStatus, cnTotal, customerName, customerOf, invoiceBalance, invoiceTotals, peekIntent,
  takeIntent, unpaidInvoices, updateSales, useSales,
} from './useSales';
import { ActionBand, DetailsHeader, MenuButton } from './salesParts';
import { TxnItemsTable } from './NewInvoice';
import { CN_RIBBON, addressLines, downloadCsv, glyph, newLine, sparkle } from './salesKit';
import {
  CLONE, COG, CURRENCY, DELETE, EDIT, LU_EXPORT, LU_IMPORT, LU_MORE, MAIL, MARK_AS, PDF, PRINT, REFUND,
  VOID,
} from '../data/books-glyphs';

/**
 * CREDIT NOTES — Books' Sales → Credit Notes (zohobooks_web
 * templates/creditnotes/*, controllers/creditnotes/*), composed from @canon in the ZF
 * canon's list pattern — PageChrome + PageHeader type="list" + Table placement="page"
 * (StatusBadge, Avatar, ColumnConfig, ActionBar), and SplitView + MiniList beside an
 * open record; forms on CreatePage + FormSection / FormRow:
 *  · with none issued, Books' intro ("Handle Returns and Adjustments With Credit
 *    Notes", Create Credit Note, the life cycle and what the module does);
 *  · the list: All / Draft / Open / Closed / Void; Date, Credit Note#, Reference
 *    Number, Customer Name, Invoice#, Status, Amount, Balance; + New, ⋯, bulk
 *    Delete;
 *  · a credit note beside the mini list: Edit, Send Email, PDF/Print, Apply to
 *    Invoices, Refund, ⋯ (Convert to Open, Clone, Void, Delete); What's Next for a
 *    draft; Invoices Credited and Refunds; the sheet (`DocumentPreview`, CREDIT
 *    NOTE) with its ribbon;
 *  · the form: Customer Name, Place of Supply, Credit Note#, Reference#, Credit
 *    Note Date, Reason, Salesperson, Subject, the item table, notes, terms, the
 *    totals; Save as Draft, Save as Open, Cancel;
 *  · Apply to Invoices (Amount to Credit per unpaid invoice, capped by the
 *    invoice's balance and the credits remaining) and Refund. Applying lowers
 *    the invoices' balances (useSales).
 */

interface Props {
  creating: boolean;
  onCreate: () => void;
  onCreateDone: () => void;
  onNavigate: (section: string) => void;
}

/** A credit note's four states on the badge's families: Open is in flight, Closed terminal-good. */
const STATUS_TONE: Record<CnStatus, StatusBadgeStatus> = { draft: 'draft', open: 'in-progress', closed: 'success', void: 'void' };

/** dd/MM/yyyy → a sortable number. Sort on the value, never on the rendered cell. */
const dayValue = (d: string) => { const [dd, mm, yy] = d.split('/').map(Number); return (yy || 0) * 10000 + (mm || 0) * 100 + (dd || 0); };

const COLUMN_LAYOUT: ColumnConfigItem[] = [
  { id: 'date', label: 'Date', visible: true },
  { id: 'number', label: 'Credit Note#', visible: true, locked: true },
  { id: 'reference', label: 'Reference Number', visible: true },
  { id: 'customer', label: 'Customer Name', visible: true },
  { id: 'invoice', label: 'Invoice#', visible: true },
  { id: 'status', label: 'Status', visible: true },
  { id: 'amount', label: 'Amount', visible: true },
  { id: 'balance', label: 'Balance', visible: true },
];

const invoiceNos = (invoices: Invoice[], cn: CreditNote) => [...new Set([
  ...(cn.invoiceId ? [cn.invoiceId] : []), ...cn.applied.map((a) => a.invoiceId),
])].map((id) => invoices.find((i) => i.id === id)?.number).filter(Boolean).join(', ');

export function CreditNotes({ creating, onCreate, onCreateDone, onNavigate }: Props) {
  const toast = useToast();
  const s = useSales();
  const [intent] = useState(peekIntent);
  const [view, setView] = useState('all');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [openId, setOpenId] = useState<string | null>(intent?.kind === 'open-credit-note' ? intent.id : null);
  const [form, setForm] = useState<{ id?: string; seed?: Partial<CreditNote> } | null>(null);
  const [confirm, setConfirm] = useState<{ kind: 'delete'; ids: string[] } | { kind: 'void'; id: string } | null>(null);
  const [applyFor, setApplyFor] = useState<string | null>(null);
  const [refundFor, setRefundFor] = useState<string | null>(null);
  const kebab = useRef<HTMLButtonElement>(null);
  const [kebabOpen, setKebabOpen] = useState(false);
  const [viewMenuOpen, setViewMenuOpen] = useState(false);
  const [sort, setSort] = useState<TableSort>({ columnId: 'date', direction: 'desc' });
  const [layout, setLayout] = useState<ColumnConfigItem[]>(COLUMN_LAYOUT);
  const [configOpen, setConfigOpen] = useState(false);
  useEffect(() => { if (intent?.kind === 'open-credit-note') takeIntent(); }, [intent]);

  const rows = s.creditNotes;
  const list = useMemo(() => rows.filter((c) => view === 'all' || cnStatus(c) === view), [rows, view]);
  const setState = (id: string, state: CreditNote['state'], msg: string) => {
    updateSales((st) => ({ creditNotes: st.creditNotes.map((c) => (c.id === id ? { ...c, state } : c)) }));
    toast.success(msg);
  };
  const remove = (ids: string[]) => {
    updateSales((st) => ({ creditNotes: st.creditNotes.filter((c) => !ids.includes(c.id)) }));
    setSelected(new Set());
    if (openId && ids.includes(openId)) setOpenId(null);
    setConfirm(null);
    toast.success(ids.length > 1 ? CN_TOASTS.bulkDeleted : CN_TOASTS.deleted);
  };

  if (creating || form) {
    const close = () => { setForm(null); if (creating) onCreateDone(); };
    return (
      <CreditNoteForm initial={form?.id ? rows.find((c) => c.id === form.id) : undefined} seed={form?.seed}
        onCancel={close} onSaved={(id) => { setOpenId(id); close(); }} />
    );
  }

  const kebabEntries: MenuEntry[] = [
    { id: 'import', label: CN_COPY.import, icon: glyph(LU_IMPORT), onSelect: () => toast.info('Import opens Books\' import wizard, which is not part of this preview.') },
    {
      id: 'export', label: CN_COPY.export, icon: glyph(LU_EXPORT), onSelect: () => downloadCsv('Credit_Notes.csv',
        ['Date', 'Credit Note Number', 'Reference Number', 'Customer Name', 'Invoice Number', 'Status', 'Amount', 'Balance'],
        rows.map((c) => [c.date, c.number, c.reference, customerName(c.customerId), invoiceNos(s.invoices, c), CN_STATUS[cnStatus(c)],
          cnTotal(c).toFixed(2), cnBalance(c).toFixed(2)])),
    },
    { separator: true },
    { id: 'refresh', label: CN_COPY.refresh, onSelect: () => setSelected(new Set()) },
  ];

  const viewLabel = CN_VIEWS.find((v) => v.id === view)?.label ?? CN_VIEWS[0].label;
  const changeView = (v: string) => { setView(v); setSelected(new Set()); setViewMenuOpen(false); };

  const sorted = [...list].sort((a, b) => {
    const key = (c: CreditNote): string | number => ({
      date: dayValue(c.date), number: c.number, reference: c.reference, customer: customerName(c.customerId),
      invoice: invoiceNos(s.invoices, c), status: cnStatus(c), amount: cnTotal(c), balance: cnBalance(c),
    }[sort.columnId] ?? dayValue(c.date));
    const [x, y] = [key(a), key(b)];
    const d = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y));
    return sort.direction === 'asc' ? d : -d;
  });

  const allColumns: TableColumn<CreditNote>[] = [
    { id: 'date', header: 'Date', sortable: true, cell: (c) => <Text as="span">{c.date}</Text> },
    {
      id: 'number', header: 'Credit Note#', sortable: true,
      cell: (c) => <Text as="a" href="#" tone="link" weight="medium" onClick={() => setOpenId(c.id)}>{c.number}</Text>,
    },
    { id: 'reference', header: 'Reference Number', sortable: true, cell: (c) => <Text as="span" tone="secondary">{c.reference}</Text> },
    {
      id: 'customer', header: 'Customer Name', sortable: true,
      cell: (c) => (
        <Inline gap={3} align="center" grow>
          <Avatar name={customerName(c.customerId)} />
          <Text as="span" truncate>{customerName(c.customerId)}</Text>
        </Inline>
      ),
    },
    { id: 'invoice', header: 'Invoice#', sortable: true, cell: (c) => <Text as="span" tone="secondary" truncate>{invoiceNos(s.invoices, c)}</Text> },
    { id: 'status', header: 'Status', sortable: true, cell: (c) => <StatusBadge status={STATUS_TONE[cnStatus(c)]}>{CN_STATUS[cnStatus(c)]}</StatusBadge> },
    { id: 'amount', header: 'Amount', align: 'end', sortable: true, cell: (c) => <Text as="span" weight="medium">{formatINR(cnTotal(c))}</Text> },
    {
      id: 'balance', header: 'Balance', align: 'end', sortable: true,
      cell: (c) => {
        const b = cnBalance(c);
        return <Text as="span" weight={b > 0 ? 'medium' : 'regular'} tone={b > 0 ? 'default' : 'tertiary'}>{formatINR(b)}</Text>;
      },
    },
  ];
  const byId = new Map(allColumns.map((c) => [c.id, c]));
  const columns = layout.filter((l) => l.visible).map((l) => byId.get(l.id)).filter((c): c is TableColumn<CreditNote> => Boolean(c));

  const bulkBar = (density?: 'compact') => (selected.size ? (
    <ActionBar
      density={density}
      count={selected.size}
      total={list.length}
      actions={[{ id: 'delete', label: 'Delete', onSelect: () => setConfirm({ kind: 'delete', ids: [...selected] }) }]}
      onToggleAll={(all) => setSelected(all ? new Set(list.map((r) => r.id)) : new Set())}
      onClear={() => setSelected(new Set())}
    />
  ) : undefined);

  const header = (
    <PageChrome bar={bulkBar()}>
      <PageHeader
        type="list"
        title={viewLabel}
        views={CN_VIEWS}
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

  const miniItems: MiniListItem[] = sorted.map((c) => ({
    id: c.id,
    name: customerName(c.customerId),
    amount: formatINR(cnTotal(c)),
    meta: [c.number, c.date],
    status: CN_STATUS[cnStatus(c)],
    statusVariant: STATUS_TONE[cnStatus(c)],
  }));

  const open = openId ? rows.find((c) => c.id === openId) : undefined;
  const applyCn = applyFor ? rows.find((c) => c.id === applyFor) : undefined;
  const refundCn = refundFor ? rows.find((c) => c.id === refundFor) : undefined;

  return (
    <>
      {rows.length === 0 ? (
        <Stack gap={0} className="h-full min-h-0">
          {header}
          <Stack gap={0} className="flex-1 min-h-0 overflow-auto">
            <ListIntro
              title={CN_COPY.emptyTitle}
              message={CN_COPY.emptyMessage}
              action={{ label: CN_COPY.create, onSelect: onCreate }}
              lifecycle={{
                title: CN_COPY.lifecycle,
                image: '/illustrations/books/sales/creditnotes-workflow.png',
                image2x: '/illustrations/books/sales/creditnotes-workflow@2x.png',
              }}
              workflow={{ title: CN_COPY.workflowHead, items: CN_COPY.workflow }}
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
                views={CN_VIEWS}
                viewId={view}
                onViewChange={changeView}
                onCreate={onCreate}
                moreEntries={kebabEntries}
                bar={bulkBar('compact')}
              />
            )}
          >
            <CreditNoteDetails
              cn={open}
              onClose={() => setOpenId(null)}
              onEdit={() => setForm({ id: open.id })}
              onOpen={() => setState(open.id, 'open', CN_TOASTS.open)}
              onApply={() => setApplyFor(open.id)}
              onRefund={() => setRefundFor(open.id)}
              onClone={() => {
                setForm({
                  seed: {
                    customerId: open.customerId, placeOfSupply: open.placeOfSupply, invoiceId: open.invoiceId, reference: open.reference,
                    reason: open.reason, salesperson: open.salesperson, subject: open.subject, discount: open.discount,
                    adjustment: open.adjustment, notes: open.notes, terms: open.terms,
                    lines: open.lines.map((l, i) => ({ ...l, key: `clone-${Date.now()}-${i}` })),
                  },
                });
              }}
              onVoid={() => setConfirm({ kind: 'void', id: open.id })}
              onDelete={() => setConfirm({ kind: 'delete', ids: [open.id] })}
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
              rowKey={(c) => c.id}
              sort={sort}
              onSortChange={setSort}
              placement="page"
              selection={{
                selected, onChange: setSelected,
                allLabel: `Select all ${list.length} credit notes`,
                rowLabel: (c) => `Select ${c.number}, ${customerName(c.customerId)}`,
              }}
              onConfigure={{ label: 'Rearrange the columns', expanded: configOpen, onSelect: () => setConfigOpen(true) }}
              empty={<Text tone="secondary">{CN_COPY.noData}</Text>}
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
        title={confirm?.kind === 'void' ? 'Void credit note' : 'Delete credit note'}
        icon={<img src="/illustrations/books/caution.svg" alt="" className="size-16 object-contain" />}
        onRequestClose={() => setConfirm(null)}
        primaryAction={{
          label: confirm?.kind === 'void' ? 'Void' : 'Delete',
          onSelect: () => {
            if (!confirm) return;
            if (confirm.kind === 'void') { setState(confirm.id, 'void', CN_TOASTS.voided); setConfirm(null); } else remove(confirm.ids);
          },
        }}
        secondaryAction={{ label: 'Cancel', onSelect: () => setConfirm(null) }}
      >
        <Text size="body">
          {confirm?.kind === 'void' ? CN_COPY.voidConfirm
            : confirm && confirm.ids.length > 1 ? CN_COPY.bulkDeleteConfirm : CN_COPY.deleteConfirm}
        </Text>
      </Modal>

      {applyCn ? <ApplyCreditsModal cn={applyCn} onClose={() => setApplyFor(null)} /> : null}
      {refundCn ? <CreditRefundModal cn={refundCn} onClose={() => setRefundFor(null)} /> : null}
    </>
  );
}

/* ── details ───────────────────────────────────────────────────────────────── */

function CreditNoteDetails({ cn, onClose, onEdit, onOpen, onApply, onRefund, onClone, onVoid, onDelete, onOpenInvoice }: {
  cn: CreditNote;
  onClose: () => void;
  onEdit: () => void;
  onOpen: () => void;
  onApply: () => void;
  onRefund: () => void;
  onClone: () => void;
  onVoid: () => void;
  onDelete: () => void;
  onOpenInvoice: (id: string) => void;
}) {
  const toast = useToast();
  const s = useSales();
  const st = cnStatus(cn);
  const balance = cnBalance(cn);
  const totals = invoiceTotals({ ...cn, withholding: { kind: 'TDS', tax: '' } });
  const customer = customerOf(cn.customerId);
  const applied = cn.applied.reduce((x, a) => x + a.amount, 0);
  const refunded = cn.refunds.reduce((x, r) => x + r.amount, 0);
  const linkButton = (id: string, label?: string) => (
    <Text as="a" href="#" tone="link" weight="medium" onClick={() => onOpenInvoice(id)}>{label}</Text>
  );
  return (
    <Stack gap={0} className="flex-1 min-w-0 min-h-0">
      <DetailsHeader title={cn.number} onClose={onClose} />
      <ActionBand>
        {st !== 'void' ? <Button emphasis="secondary" size="sm" icon={glyph(EDIT)} onClick={onEdit}>{CN_COPY.edit}</Button> : null}
        {st !== 'void' ? <Button emphasis="secondary" size="sm" icon={glyph(MAIL)} onClick={() => toast.success(CN_TOASTS.emailed)}>{CN_COPY.sendEmail}</Button> : null}
        <MenuButton label={CN_COPY.pdfPrint} icon={glyph(PDF)} entries={[
          { id: 'pdf', label: 'PDF', icon: glyph(PDF), onSelect: () => window.print() },
          { id: 'print', label: 'Print', icon: glyph(PRINT), onSelect: () => window.print() },
        ]} />
        {st === 'open' ? <Button emphasis="secondary" size="sm" icon={glyph(CURRENCY)} onClick={onApply}>{CN_COPY.applyToInvoices}</Button> : null}
        {st === 'open' ? <Button emphasis="secondary" size="sm" icon={glyph(REFUND)} onClick={onRefund}>{CN_COPY.refund}</Button> : null}
        <MenuButton label="More" iconOnly icon={glyph(LU_MORE)} align="end" entries={[
          ...(st === 'draft' ? [{ id: 'open', label: CN_COPY.convertOpen, icon: glyph(MARK_AS), onSelect: onOpen }] : []),
          { id: 'clone', label: CN_COPY.clone, icon: glyph(CLONE), onSelect: onClone },
          ...(st === 'open' && applied + refunded === 0 ? [{ id: 'void', label: CN_COPY.void, icon: glyph(VOID), onSelect: onVoid }] : []),
          { separator: true },
          { id: 'delete', label: CN_COPY.delete, icon: glyph(DELETE), onSelect: onDelete },
        ]} />
      </ActionBand>
      <Stack gap={0} className="flex-1 min-h-0 overflow-auto">
        {st === 'draft' ? (
          <Stack gap={0} className="m-bs-5 mb-0">
            <WhatsNext icon={sparkle} description={CN_COPY.whatsNextDraft}
              primary={{ label: CN_COPY.sendCreditNote, onSelect: () => { onOpen(); toast.success(CN_TOASTS.emailed); } }}
              secondary={{ label: CN_COPY.convertOpen, onSelect: onOpen }} />
          </Stack>
        ) : null}
        {cn.applied.length ? (
          <Stack gap={4} className="mx-bs-5 mt-bs-5">
            <Text as="h3" size="body" weight="semibold">{CN_COPY.invoicesCredited}</Text>
            <Table
              placement="card"
              caption={CN_COPY.invoicesCredited}
              columns={[
                { id: 'date', header: 'Date', cell: (r) => <Text as="span">{r.date}</Text> },
                { id: 'no', header: 'Invoice#', cell: (r) => linkButton(r.invoiceId, s.invoices.find((i) => i.id === r.invoiceId)?.number) },
                { id: 'amount', header: 'Amount Credited', align: 'end', cell: (r) => <Text as="span" weight="medium">{formatINR(r.amount)}</Text> },
              ]}
              rows={cn.applied}
              rowKey={(r) => `${r.invoiceId}-${r.date}-${r.amount}`}
            />
          </Stack>
        ) : null}
        {cn.refunds.length ? (
          <Stack gap={4} className="mx-bs-5 mt-bs-5">
            <Text as="h3" size="body" weight="semibold">{CN_COPY.refunds}</Text>
            <Table
              placement="card"
              caption={CN_COPY.refunds}
              columns={[
                { id: 'date', header: 'Date', cell: (r) => <Text as="span">{r.date}</Text> },
                { id: 'mode', header: 'Payment Mode', cell: (r) => <Text as="span">{r.mode}</Text> },
                { id: 'from', header: 'Paid Through', cell: (r) => <Text as="span">{r.from}</Text> },
                { id: 'ref', header: 'Reference#', cell: (r) => <Text as="span" tone="secondary">{r.reference}</Text> },
                { id: 'amount', header: 'Amount', align: 'end', cell: (r) => <Text as="span" weight="medium">{formatINR(r.amount)}</Text> },
              ]}
              rows={cn.refunds}
              rowKey={(r) => r.key}
            />
          </Stack>
        ) : null}
        <Stack gap={0} className="px-bs-5 py-bs-6">
          <DocumentPreview
            ribbon={{ label: CN_STATUS[st], tone: CN_RIBBON[st] }}
            org={ORG_BLOCK}
            title={CN_COPY.docTitle}
            number={`# ${cn.number}`}
            billTo={customer ? { name: customer.displayName, lines: addressLines(customer) } : undefined}
            meta={[
              { label: 'Credit Note Date', value: cn.date },
              ...(cn.reference ? [{ label: 'Ref#', value: cn.reference }] : []),
              ...(cn.invoiceId ? [{ label: 'Invoice#', value: s.invoices.find((i) => i.id === cn.invoiceId)?.number ?? '' }] : []),
              ...(cn.reason ? [{ label: 'Reason', value: cn.reason }] : []),
              { label: 'Place Of Supply', value: placeLabel(cn.placeOfSupply).replace(/^\[\w+\] - /, '') },
            ]}
            lines={cn.lines.map((l) => ({
              key: l.key,
              name: ITEMS.find((x) => x.id === l.itemId)?.name ?? '',
              description: l.description,
              qty: fmt2(Number(l.qty) || 0),
              rate: fmt2(Number(l.rate) || 0),
              amount: fmt2((Number(l.qty) || 0) * (Number(l.rate) || 0) * (1 - (Number(l.discount) || 0) / 100)),
            }))}
            totals={[
              { label: 'Sub Total', value: fmt2(totals.subTotal) },
              ...(totals.discount ? [{ label: `Discount (${cn.discount}%)`, value: `(-) ${fmt2(totals.discount)}` }] : []),
              ...totals.taxes.map((t) => ({ label: t.label, value: fmt2(t.amount) })),
              ...(totals.adjustment ? [{ label: 'Adjustment', value: fmt2(totals.adjustment) }] : []),
              { label: 'Total', value: formatINR(totals.total), strong: true },
              ...(applied ? [{ label: 'Credits Used', value: `(-) ${fmt2(applied)}` }] : []),
              ...(refunded ? [{ label: 'Credits Refunded', value: `(-) ${fmt2(refunded)}` }] : []),
              ...(st !== 'draft' ? [{ label: CN_COPY.creditsRemaining, value: formatINR(balance), strong: true }] : []),
            ]}
            notes={cn.notes}
            terms={cn.terms}
          />
        </Stack>
      </Stack>
    </Stack>
  );
}

/* ── apply to invoices ─────────────────────────────────────────────────────── */

/** Books' "Apply credits from CN-00001": an Amount to Credit per unpaid invoice. */
export function ApplyCreditsModal({ cn, onClose }: { cn: CreditNote; onClose: () => void }) {
  const toast = useToast();
  const s = useSales();
  const invoices = unpaidInvoices(s, cn.customerId);
  const remaining = cnBalance(cn);
  const [amounts, setAmounts] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const total = Object.values(amounts).reduce((x, v) => x + (Number(v) || 0), 0);
  const save = () => {
    if (!(total > 0)) { setError(CN_ERRORS.credit); return; }
    if (total > remaining + 0.001) { setError(CN_ERRORS.overCredit); return; }
    if (invoices.some((i) => (Number(amounts[i.id]) || 0) > invoiceBalance(s, i) + 0.001)) { setError(CN_ERRORS.overBalance); return; }
    const add = Object.entries(amounts).filter(([, v]) => Number(v) > 0).map(([invoiceId, v]) => ({ invoiceId, amount: Number(v), date: TODAY }));
    updateSales((st) => ({ creditNotes: st.creditNotes.map((c) => (c.id === cn.id ? { ...c, applied: [...c.applied, ...add] } : c)) }));
    toast.success(CN_TOASTS.applied);
    onClose();
  };
  return (
    <Modal open title={CN_COPY.applyTitle(cn.number)} width="lg" onRequestClose={onClose}
      primaryAction={{ label: CN_COPY.save, onSelect: save }} secondaryAction={{ label: 'Cancel', onSelect: onClose }}>
      <Stack gap={6}>
        {error ? <Banner tone="danger">{error}</Banner> : null}
        <Table
          placement="card"
          caption={CN_COPY.applyToInvoices}
          columns={[
            { id: 'number', header: CN_COPY.colInvoice, cell: (i) => <Text as="span" weight="medium">{i.number}</Text> },
            { id: 'date', header: CN_COPY.colDate, cell: (i) => <Text as="span">{i.date}</Text> },
            { id: 'amount', header: CN_COPY.colInvoiceAmount, align: 'end', cell: (i) => <Text as="span">{formatINR(invoiceTotals(i).total)}</Text> },
            { id: 'balance', header: CN_COPY.colBalance, align: 'end', cell: (i) => <Text as="span">{formatINR(invoiceBalance(s, i))}</Text> },
            {
              id: 'credit', header: CN_COPY.colCredit, align: 'end',
              cell: (i) => (
                <InputField format="decimal" aria-label={`Amount to credit for ${i.number}`} value={amounts[i.id] ?? ''}
                  error={(Number(amounts[i.id]) || 0) > invoiceBalance(s, i) + 0.001}
                  onChange={(e) => setAmounts({ ...amounts, [i.id]: e.target.value })} />
              ),
            },
          ]}
          rows={invoices}
          rowKey={(i) => i.id}
          empty={<Text tone="secondary">{CN_COPY.noInvoices}</Text>}
        />
        <Inline gap={8} justify="end">
          <Button emphasis="tertiary" size="sm" onClick={() => setAmounts({})}>{CN_COPY.clearApplied}</Button>
          <Text size="body">{CN_COPY.amountToCredit} <Text as="span" size="body" weight="semibold">{formatINR(total)}</Text></Text>
          <Text size="body">{CN_COPY.remaining} <Text as="span" size="body" weight="semibold">{formatINR(Math.max(0, remaining - total))}</Text></Text>
        </Inline>
      </Stack>
    </Modal>
  );
}

/** From an invoice: apply the customer's open credit notes to it. */
export function UseCreditsModal({ invoice, onClose }: { invoice: Invoice; onClose: () => void }) {
  const toast = useToast();
  const s = useSales();
  const notes = s.creditNotes.filter((c) => c.customerId === invoice.customerId && cnStatus(c) === 'open');
  const due = invoiceBalance(s, invoice);
  const [amounts, setAmounts] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const total = Object.values(amounts).reduce((x, v) => x + (Number(v) || 0), 0);
  const save = () => {
    if (!(total > 0)) { setError(CN_ERRORS.credit); return; }
    if (total > due + 0.001) { setError(CN_ERRORS.overBalance); return; }
    if (notes.some((c) => (Number(amounts[c.id]) || 0) > cnBalance(c) + 0.001)) { setError(CN_ERRORS.overCredit); return; }
    updateSales((st) => ({
      creditNotes: st.creditNotes.map((c) => (Number(amounts[c.id]) > 0
        ? { ...c, applied: [...c.applied, { invoiceId: invoice.id, amount: Number(amounts[c.id]), date: TODAY }] } : c)),
    }));
    toast.success(CN_TOASTS.applied);
    onClose();
  };
  return (
    <Modal open title={`Apply credits for ${invoice.number}`} width="lg" onRequestClose={onClose}
      primaryAction={{ label: CN_COPY.save, onSelect: save }} secondaryAction={{ label: 'Cancel', onSelect: onClose }}>
      <Stack gap={6}>
        {error ? <Banner tone="danger">{error}</Banner> : null}
        <Table
          placement="card"
          caption="Credits"
          columns={[
            { id: 'number', header: 'Credit Note#', cell: (c) => <Text as="span" weight="medium">{c.number}</Text> },
            { id: 'date', header: 'Credit Note Date', cell: (c) => <Text as="span">{c.date}</Text> },
            { id: 'amount', header: 'Credit Amount', align: 'end', cell: (c) => <Text as="span">{formatINR(cnTotal(c))}</Text> },
            { id: 'available', header: 'Credits Available', align: 'end', cell: (c) => <Text as="span">{formatINR(cnBalance(c))}</Text> },
            {
              id: 'apply', header: 'Amount to Credit', align: 'end',
              cell: (c) => (
                <InputField format="decimal" aria-label={`Amount to credit from ${c.number}`} value={amounts[c.id] ?? ''}
                  error={(Number(amounts[c.id]) || 0) > cnBalance(c) + 0.001}
                  onChange={(e) => setAmounts({ ...amounts, [c.id]: e.target.value })} />
              ),
            },
          ]}
          rows={notes}
          rowKey={(c) => c.id}
        />
        <Inline gap={8} justify="end">
          <Text size="body">{CN_COPY.amountToCredit} <Text as="span" size="body" weight="semibold">{formatINR(total)}</Text></Text>
          <Text size="body">Invoice Balance Due: <Text as="span" size="body" weight="semibold">{formatINR(Math.max(0, due - total))}</Text></Text>
        </Inline>
      </Stack>
    </Modal>
  );
}

/* ── refund ───────────────────────────────────────────────────────────────── */

function CreditRefundModal({ cn, onClose }: { cn: CreditNote; onClose: () => void }) {
  const toast = useToast();
  const max = cnBalance(cn);
  const [amount, setAmount] = useState(max.toFixed(2));
  const [date, setDate] = useState(TODAY);
  const [mode, setMode] = useState('Cash');
  const [from, setFrom] = useState('Petty Cash');
  const [reference, setReference] = useState('');
  const [error, setError] = useState('');
  const save = () => {
    const n = Number(amount);
    if (!(n > 0)) { setError(CN_ERRORS.refund); return; }
    if (n > max + 0.001) { setError(CN_ERRORS.overRefund); return; }
    if (!isDate(date)) { setError(CN_ERRORS.date); return; }
    updateSales((st) => ({
      creditNotes: st.creditNotes.map((c) => (c.id === cn.id
        ? { ...c, refunds: [...c.refunds, { key: `rf-${Date.now()}`, date, amount: n, mode, from, reference }] } : c)),
    }));
    toast.success(CN_TOASTS.refunded);
    onClose();
  };
  return (
    <Modal open title={CN_COPY.refundTitle(cn.number)} width="md" onRequestClose={onClose}
      primaryAction={{ label: CN_COPY.save, onSelect: save }} secondaryAction={{ label: 'Cancel', onSelect: onClose }}>
      <Stack gap={6}>
        <Field label={`${CN_COPY.amount} (INR)`} required format="decimal" value={amount} onChange={(e) => setAmount(e.target.value)}
          error={error === CN_ERRORS.refund || error === CN_ERRORS.overRefund}
          message={error === CN_ERRORS.refund || error === CN_ERRORS.overRefund ? error : undefined} />
        <Field label={CN_COPY.refundDate} required format="date" placeholder="dd/MM/yyyy" value={date} onChange={(e) => setDate(e.target.value)}
          error={error === CN_ERRORS.date} message={error === CN_ERRORS.date ? error : undefined} />
        <Field label={CN_COPY.paymentMode}>
          {({ id }) => <Select id={id} options={PAYMENT_MODES} value={mode} onChange={setMode} />}
        </Field>
        <Field label={CN_COPY.paidThrough} required>
          {({ id, required }) => <Select id={id} required={required} options={DEPOSIT_ACCOUNTS} value={from} onChange={setFrom} />}
        </Field>
        <Field label="Reference#" value={reference} onChange={(e) => setReference(e.target.value)} />
      </Stack>
    </Modal>
  );
}

/* ── the form ─────────────────────────────────────────────────────────────── */

const ITEM_OPTIONS = ITEMS.filter((it) => it.sellable && it.active).map((it) => ({ value: it.id, label: it.name }));

export interface CreditNoteFormProps {
  initial?: CreditNote;
  seed?: Partial<CreditNote>;
  onCancel: () => void;
  onSaved: (id: string) => void;
}

export function CreditNoteForm({ initial, seed, onCancel, onSaved }: CreditNoteFormProps) {
  const toast = useToast();
  const s = useSales();
  const [cn, setCn] = useState<CreditNote>(() => initial ?? {
    id: '', number: nextCnNumber(s.creditNotes), customerId: '', placeOfSupply: 'TN', invoiceId: '', date: TODAY,
    reference: '', reason: '', salesperson: '', subject: '', lines: [newLine()], discount: '0', adjustment: '0',
    notes: '', terms: '', state: 'draft', applied: [], refunds: [], history: [],
    ...seed,
  });
  const [errors, setErrors] = useState<string[]>([]);
  const set = (patch: Partial<CreditNote>) => setCn((cur) => ({ ...cur, ...patch }));
  const customer = customerOf(cn.customerId);
  const totals = invoiceTotals({ ...cn, withholding: { kind: 'TDS', tax: '' } });
  const retax = (pos: string) => cn.lines.map((l) => {
    const it = ITEMS.find((x) => x.id === l.itemId);
    return it && it.taxPreference === 'taxable' ? { ...l, tax: taxFor(pos, it.intraTax, it.interTax) } : l;
  });
  const invoiceOptions = s.invoices.filter((i) => i.customerId === cn.customerId && i.state === 'sent')
    .map((i) => ({ value: i.id, label: i.number }));

  const save = (state: 'draft' | 'open') => {
    const e: string[] = [];
    if (!cn.customerId) e.push(CN_ERRORS.customer);
    if (!cn.number.trim()) e.push(CN_ERRORS.number);
    if (!isDate(cn.date)) e.push(CN_ERRORS.date);
    const used = cn.lines.filter((l) => l.itemId);
    if (!used.length) e.push(CN_ERRORS.items);
    setErrors(e);
    if (e.length) return;
    const record: CreditNote = { ...cn, id: cn.id || `cn-${Date.now()}`, lines: used, state: initial && initial.state !== 'draft' ? initial.state : state };
    updateSales((st) => ({
      creditNotes: initial ? st.creditNotes.map((c) => (c.id === record.id ? record : c)) : [record, ...st.creditNotes],
    }));
    toast.success(initial ? CN_TOASTS.updated : CN_TOASTS.created);
    onSaved(record.id);
  };
  const fieldError = (e: string) => (errors.includes(e) ? e : undefined);

  const totalRows: TotalRow[] = [
    { id: 'sub', label: 'Sub Total', kind: 'static', amount: fmt2(totals.subTotal) },
    { id: 'discount', label: 'Discount (%)', kind: 'editable', input: cn.discount, amount: totals.discount ? `- ${fmt2(totals.discount)}` : '0.00' },
    ...totals.taxes.map((t): TotalRow => ({ id: `tax-${t.label}`, label: t.label, kind: 'static', amount: fmt2(t.amount) })),
    { id: 'adjustment', label: 'Adjustment', kind: 'editable', input: cn.adjustment, amount: fmt2(totals.adjustment) },
    { id: 'total', label: 'Total ( ₹ )', kind: 'emphasis', amount: fmt2(totals.total) },
  ];

  return (
    <Stack gap={0} className="h-full min-h-0">
      <PageHeader type="create" title={initial ? CN_COPY.editTitle : CN_COPY.newTitle} />
      <CreatePage
        reserveEndLane
        footer={initial && initial.state !== 'draft' ? (
          <>
            <Button onClick={() => save('open')}>Save</Button>
            <Button emphasis="secondary" onClick={onCancel}>{CN_COPY.cancel}</Button>
          </>
        ) : (
          <>
            {/* Save FIRST — §7.1. */}
            <Button onClick={() => save('open')}>{CN_COPY.saveOpen}</Button>
            <Button emphasis="secondary" onClick={() => save('draft')}>{CN_COPY.saveDraft}</Button>
            <Button emphasis="secondary" onClick={onCancel}>{CN_COPY.cancel}</Button>
          </>
        )}
      >
        <Stack gap={0}>
          {errors.includes(CN_ERRORS.items) ? (
            <Stack gap={0} className="pb-8"><Banner tone="danger">{CN_ERRORS.items}</Banner></Stack>
          ) : null}

          <FormSection
            dividerGap="tight"
            trailing={customer ? (
              <FormRow label="Place of Supply" required>
                {({ id, required }) => (
                  <Select id={id} required={required} options={PLACE_OPTIONS} value={cn.placeOfSupply}
                    onChange={(v) => set({ placeOfSupply: v, lines: retax(v) })} />
                )}
              </FormRow>
            ) : undefined}
          >
            <FormRow label={CN_COPY.customerName} required error={fieldError(CN_ERRORS.customer)}>
              {({ id, required, error }) => (
                <Select id={id} required={required} error={error} placeholder={CN_COPY.selectCustomer}
                  options={CUSTOMER_OPTIONS} value={cn.customerId}
                  onChange={(v) => {
                    const c = customerOf(v);
                    const pos = c?.placeOfSupply || 'TN';
                    set({ customerId: v, placeOfSupply: pos, invoiceId: '', lines: retax(pos) });
                  }} />
              )}
            </FormRow>
          </FormSection>

          <FormSection
            dividerGap="tight"
            trailing={(
              <>
                <FormRow label={CN_COPY.date} required error={fieldError(CN_ERRORS.date)}>
                  {({ id, required, error, describedBy }) => (
                    <InputField id={id} required={required} error={error} aria-describedby={describedBy} format="date"
                      placeholder="dd/MM/yyyy" value={cn.date} onChange={(e) => set({ date: e.target.value })} />
                  )}
                </FormRow>
                {invoiceOptions.length ? (
                  <FormRow label={CN_COPY.invoiceNo}>
                    {({ id }) => (
                      <Select id={id} placeholder="Select an invoice" options={invoiceOptions} value={cn.invoiceId}
                        onChange={(v) => set({ invoiceId: v })} />
                    )}
                  </FormRow>
                ) : null}
                <FormRow label={CN_COPY.reason}>
                  {({ id }) => (
                    <Select id={id} placeholder={CN_COPY.selectReason} options={CN_REASONS} value={cn.reason}
                      onChange={(v) => set({ reason: v })} />
                  )}
                </FormRow>
              </>
            )}
          >
            <FormRow label={CN_COPY.number} required error={fieldError(CN_ERRORS.number)}>
              {({ id, required, error, describedBy }) => (
                <Inline gap={2} align="center">
                  <Stack gap={0} className="flex-1 min-w-0">
                    <InputField id={id} required={required} error={error} aria-describedby={describedBy}
                      value={cn.number} onChange={(e) => set({ number: e.target.value })} />
                  </Stack>
                  <Button emphasis="tertiary" intent="neutral" icon={glyph(COG)} label="Configure credit note number preferences"
                    onClick={() => toast.info('Your credit note numbers are set on auto-generate mode to save your time.')} />
                </Inline>
              )}
            </FormRow>
            <FormRow label={CN_COPY.reference}>
              {({ id }) => <InputField id={id} value={cn.reference} onChange={(e) => set({ reference: e.target.value })} />}
            </FormRow>
            <FormRow label={CN_COPY.salesperson}>
              {({ id }) => (
                <Select id={id} placeholder={CN_COPY.selectSalesperson} options={SALESPEOPLE} value={cn.salesperson}
                  onChange={(v) => set({ salesperson: v })} />
              )}
            </FormRow>
            <FormRow label={CN_COPY.subject}>
              {({ id }) => (
                <Textarea id={id} rows={2} placeholder={CN_COPY.subjectPlaceholder} value={cn.subject}
                  onChange={(e) => set({ subject: e.target.value })} />
              )}
            </FormRow>
          </FormSection>

          <TxnItemsTable
            lines={cn.lines}
            onLinesChange={(lines) => set({ lines })}
            itemOptions={ITEM_OPTIONS}
            onPickItem={(id) => {
              const it = ITEMS.find((x) => x.id === id);
              return it ? {
                rate: (it.rate ?? 0).toFixed(2), description: it.description,
                tax: it.taxPreference === 'taxable' ? taxFor(cn.placeOfSupply, it.intraTax, it.interTax) : 'exempt',
              } : {};
            }}
            totals={totalRows}
            onTotalInput={(id, v) => {
              if (id === 'discount') set({ discount: v });
              if (id === 'adjustment') set({ adjustment: v });
            }}
          />

          <FormSection
            last
            trailing={(
              <FormRow label={CN_COPY.termsConditions}>
                {({ id }) => (
                  <Textarea id={id} rows={3} placeholder={CN_COPY.termsPlaceholder} value={cn.terms}
                    onChange={(e) => set({ terms: e.target.value })} />
                )}
              </FormRow>
            )}
          >
            <FormRow label={CN_COPY.customerNotes}>
              {({ id }) => (
                <Stack gap={2}>
                  <Textarea id={id} rows={3} value={cn.notes} onChange={(e) => set({ notes: e.target.value })} />
                  <Text size="body-sm" tone="secondary">{CN_COPY.notesHelp}</Text>
                </Stack>
              )}
            </FormRow>
          </FormSection>
        </Stack>
      </CreatePage>
    </Stack>
  );
}
