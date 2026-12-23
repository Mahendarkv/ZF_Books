import { useMemo, useRef, useState } from 'react';
import {
  Avatar, Button, ColumnConfig, DescriptionList, EntityStatus, Field, Inline, ListIntro, Menu, MiniList, Modal,
  PageChrome, PageHeader, SplitButton, SplitView, Stack, StatusBadge, Surface, Table, Tabs, Text, Textarea, useToast,
} from '@canon';
import type { ColumnConfigItem, MenuEntry, StatusBadgeStatus, TableColumn, TableSort } from '@canon';
import {
  SC_BADGE, SC_COPY as C, SC_STATUS_LABEL, SC_TOASTS, SC_VIEWS, nextContractNumber,
} from '../data/salescontracts';
import type { ContractItem, ContractStatus, SalesContract } from '../data/salescontracts';
import { ITEMS } from '../data/items';
import { paymentTermLabel } from '../data/customers';
import { INVOICE_TOASTS, ME, TODAY, dueFor, nextInvoiceNumber, statusText } from '../data/invoices';
import type { Invoice, InvoiceStatus } from '../data/invoices';
import { taxFor } from '../data/sales-txn';
import type { TxnLine } from '../data/sales-txn';
import { formatINR } from '../data/home';
import { customerName, customerOf, invoiceStatus, invoiceTotals, updateSales, useSales } from './useSales';
import { logNow, updateContracts, useContracts } from './useContracts';
import { ActionBand, MenuButton } from './salesParts';
import { glyph } from './salesKit';
import { SalesContractForm } from './NewSalesContract';
import { InvoiceForm } from './NewInvoice';
import {
  APPROVE, CLONE, CLOSE, CLOSE_FILLED, CONVERT, DELETE, EDIT, INFINITY, INVOICE, LU_REFRESH, MAIL, SALES,
  SUBMIT_APPROVAL,
} from '../data/books-glyphs';

/**
 * SALES → SALES CONTRACTS — Books' Sales Contracts module (zohobooks_web
 * templates/salescontracts/list.hbs, list/details.hbs, new.hbs,
 * controllers/salescontracts/list.ts, list/details.ts `menuActionsList` /
 * `navTabList`, components/common/salescontracts/details/*,
 * components/common/contracts/details/*), composed from @canon:
 *  · the list: "All Sales Contracts ⌄" (Draft / Pending Approval / Approved /
 *    Rejected / Terminated / Expired), "+ New", ⋯ Refresh List; Contract Name ·
 *    Contract# · Customer Name · Status (Books' text colours) · End Date ("Never
 *    Expires") · Total Amount; Books' intro when there are none;
 *  · a contract beside the 360 list, in Books' ERP details layout: the title and
 *    #number, the action bar (Edit · Clone · Convert ▾ (Convert to Invoice, Sales
 *    Order) · Submit for Approval · Approve ▾ (Reject) · Terminate · Delete, in
 *    the states Books shows them), the terminated banner, the customer card with
 *    the fold badge (`EntityStatus`), Contract Value and Payment Term Type, then
 *    the tabs — Overview (Contract details, Notes), Contract Items, Related
 *    Transactions (Filter By Invoices / Sales Orders), Activity Logs;
 *  · New / Edit / Clone (NewSalesContract.tsx), Convert to Invoice (the invoice
 *    form, seeded with the contract's customer and prices, saved to the
 *    receivables ledger and linked back here), Delete and Terminate dialogs.
 */

interface Props {
  creating: boolean;
  onCreate: () => void;
  onCreateDone: () => void;
  onNavigate: (section: string, create?: boolean) => void;
}

type Mode = { kind: 'new'; seed?: Partial<SalesContract> } | { kind: 'edit'; id: string } | { kind: 'invoice'; id: string } | null;

const money = (v: string) => (v.trim() ? formatINR(Number(v) || 0) : '');
const log = (text: string) => logNow(text, ME, TODAY);

/**
 * The six contract states onto the badge's fourteen, by §2.1.8's families:
 * Pending Approval is Attention, Approved is Positive, Rejected failed,
 * Terminated was cancelled before its end, Expired ran out, Draft is dormant.
 */
const SC_TONE: Record<ContractStatus, StatusBadgeStatus> = {
  draft: 'draft', pending_approval: 'pending', approved: 'approved', rejected: 'failed', terminated: 'cancelled',
  expired: 'expired',
};

/** A sales document's state on the badge — shared by the related-invoices table. */
const INVOICE_TONE: Record<InvoiceStatus, StatusBadgeStatus> = {
  draft: 'draft', sent: 'pending', overdue: 'overdue', partially_paid: 'in-progress', paid: 'success', void: 'void',
};

/** dd/MM/yyyy → a sortable yyyyMMdd. */
const dayKey = (d: string) => d.split('/').reverse().join('');

const cloneOf = (sc: SalesContract): Partial<SalesContract> => ({
  title: sc.title, customerId: sc.customerId, currency: sc.currency, total: sc.total, startDate: sc.startDate,
  endDate: sc.endDate, neverExpires: sc.neverExpires, paymentTerms: sc.paymentTerms, reminder: sc.reminder,
  location: sc.location, notes: sc.notes,
  items: sc.items.map((it, i) => ({ ...it, key: `clone-${Date.now()}-${i}`, tiers: it.tiers.map((t, j) => ({ ...t, key: `clone-${Date.now()}-${i}-${j}` })) })),
});

const toLine = (pos: string) => (it: ContractItem): TxnLine => {
  const item = ITEMS.find((x) => x.id === it.itemId);
  return {
    key: `cv-${it.key}`, itemId: it.itemId, description: it.description, qty: '1.00',
    rate: (Number(it.tiers[0]?.price) || 0).toFixed(2), discount: '0',
    tax: item && item.taxPreference === 'taxable' ? taxFor(pos, item.intraTax, item.interTax) : '',
  };
};

export function SalesContracts({ creating, onCreate, onCreateDone, onNavigate }: Props) {
  const toast = useToast();
  const rows = useContracts();
  const sales = useSales();
  const [view, setView] = useState('all');
  const [openId, setOpenId] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>(null);
  const [confirm, setConfirm] = useState<{ kind: 'delete' | 'terminate'; id: string } | null>(null);
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState(false);
  const kebab = useRef<HTMLButtonElement>(null);
  const [kebabOpen, setKebabOpen] = useState(false);
  const [viewMenuOpen, setViewMenuOpen] = useState(false);
  const [sort, setSort] = useState<TableSort>({ columnId: 'number', direction: 'desc' });
  const [configOpen, setConfigOpen] = useState(false);
  //  Which columns, in what order — the screen's preference, not the table's.
  const [layout, setLayout] = useState<ColumnConfigItem[]>([
    { id: 'name', label: C.colName, visible: true },
    { id: 'number', label: C.colNumber, visible: true, locked: true },
    { id: 'customer', label: C.colCustomer, visible: true },
    { id: 'status', label: C.colStatus, visible: true },
    { id: 'end', label: C.colEnd, visible: true },
    { id: 'total', label: C.colTotal, visible: true },
  ]);

  const list = useMemo(() => rows.filter((r) => view === 'all' || r.status === view), [rows, view]);
  const patch = (id: string, fn: (r: SalesContract) => SalesContract) => updateContracts((all) => all.map((r) => (r.id === id ? fn(r) : r)));
  const move = (id: string, status: ContractStatus, text: string, message: string, extra: Partial<SalesContract> = {}) => {
    patch(id, (r) => ({ ...r, ...extra, status, logs: [log(text), ...r.logs] }));
    toast.success(message);
  };

  /* ── forms ─────────────────────────────────────────────────────────────── */
  if (creating || mode?.kind === 'new' || mode?.kind === 'edit') {
    const base = mode?.kind === 'edit' ? rows.find((r) => r.id === mode.id) : undefined;
    const close = () => { setMode(null); if (creating) onCreateDone(); };
    return (
      <SalesContractForm
        initial={base}
        seed={mode?.kind === 'new' ? mode.seed : undefined}
        number={base?.number ?? nextContractNumber(rows)}
        onCancel={close}
        onSave={(sc, action) => {
          const status: ContractStatus = action === 'submit' ? 'pending_approval' : action === 'approve' ? 'approved' : (base?.status ?? 'draft');
          const extra = action === 'submit' ? [log('Sales Contract submitted for approval.')]
            : action === 'approve' ? [log('Sales Contract approved.')] : [];
          let id = sc.id;
          if (base) {
            updateContracts((all) => all.map((r) => (r.id === sc.id
              ? { ...sc, status, logs: [...extra, log('Sales Contract updated.'), ...base.logs] } : r)));
            toast.success(SC_TOASTS.updated);
          } else {
            id = `sc-${Date.now()}`;
            updateContracts((all) => [{ ...sc, id, status, logs: [...extra, log('Sales Contract created.')] }, ...all]);
            toast.success(action === 'submit' ? SC_TOASTS.submitted : action === 'approve' ? SC_TOASTS.approved : SC_TOASTS.created);
          }
          setOpenId(id);
          close();
        }}
      />
    );
  }
  if (mode?.kind === 'invoice') {
    const sc = rows.find((r) => r.id === mode.id);
    const pos = (sc && customerOf(sc.customerId)?.placeOfSupply) || 'TN';
    return (
      <InvoiceForm
        number={nextInvoiceNumber(sales.invoices)}
        seed={sc ? {
          customerId: sc.customerId, placeOfSupply: pos, paymentTerms: sc.paymentTerms, dueDate: dueFor(TODAY, sc.paymentTerms),
          lines: sc.items.map(toLine(pos)),
        } : undefined}
        onCancel={() => setMode(null)}
        onSave={(inv, send) => {
          const id = `inv-${Date.now()}`;
          const email = customerOf(inv.customerId)?.email ?? '';
          const created: Invoice = {
            ...inv, id,
            history: [...(send ? [log(`Invoice emailed to ${email}.`)] : []), log(`Invoice created for ${formatINR(invoiceTotals(inv).total)}.`)],
          };
          updateSales((st) => ({ invoices: [created, ...st.invoices], intent: { kind: 'open-invoice', id } }));
          if (sc) patch(sc.id, (r) => ({ ...r, invoiceIds: [id, ...r.invoiceIds], logs: [log(`Invoice ${inv.number} created from this contract.`), ...r.logs] }));
          toast.success(send ? INVOICE_TOASTS.emailed : INVOICE_TOASTS.created);
          setMode(null);
          onNavigate('invoices');
        }}
      />
    );
  }

  /* ── list ──────────────────────────────────────────────────────────────── */
  const kebabEntries: MenuEntry[] = [
    { id: 'refresh', label: C.refresh, icon: glyph(LU_REFRESH), onSelect: () => setView((v) => v) },
  ];
  const viewLabel = SC_VIEWS.find((v) => v.id === view)?.label ?? SC_VIEWS[0].label;

  //  Sort on the VALUE, never on what the cell renders: an end date sorted as
  //  "30/09/2027" sorts by day-of-month, an amount as a string by its first digit.
  const sorted = [...list].sort((a, b) => {
    const key = (r: SalesContract): string | number => ({
      name: r.title, number: r.number, customer: customerName(r.customerId), status: SC_STATUS_LABEL[r.status],
      end: r.neverExpires ? '99999999' : dayKey(r.endDate), total: Number(r.total) || 0,
    }[sort.columnId] ?? r.number);
    const [x, y] = [key(a), key(b)];
    const d = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y));
    return sort.direction === 'asc' ? d : -d;
  });

  const allColumns: TableColumn<SalesContract>[] = [
    { id: 'name', header: C.colName, sortable: true, cell: (r) => <Text as="span" truncate>{r.title}</Text> },
    {
      //  The identifying column is the way in — a real link, `primary/text`.
      id: 'number', header: C.colNumber, sortable: true,
      cell: (r) => (
        <Text as="a" href="#" tone="link" weight="medium" onClick={() => setOpenId(r.id)}>
          {r.number}
        </Text>
      ),
    },
    {
      id: 'customer', header: C.colCustomer, sortable: true,
      cell: (r) => (
        <Inline gap={3} align="center" grow>
          <Avatar name={customerName(r.customerId)} />
          <Text as="span" truncate>{customerName(r.customerId)}</Text>
        </Inline>
      ),
    },
    { id: 'status', header: C.colStatus, sortable: true, cell: (r) => <StatusBadge status={SC_TONE[r.status]}>{SC_STATUS_LABEL[r.status]}</StatusBadge> },
    {
      id: 'end', header: C.colEnd, sortable: true,
      cell: (r) => (r.neverExpires ? <Text as="span" tone="tertiary">{C.neverExpires}</Text> : <Text as="span">{r.endDate}</Text>),
    },
    { id: 'total', header: C.colTotal, align: 'end', sortable: true, cell: (r) => <Text as="span" weight="medium">{money(r.total)}</Text> },
  ];
  const byId = new Map(allColumns.map((c) => [c.id, c]));
  const columns = layout.filter((l) => l.visible).map((l) => byId.get(l.id))
    .filter((c): c is TableColumn<SalesContract> => Boolean(c));

  const header = (
    <PageChrome>
      <PageHeader
        type="list"
        title={viewLabel}
        views={SC_VIEWS}
        onViewChange={setView}
        viewMenuOpen={viewMenuOpen}
        onViewMenuToggle={() => setViewMenuOpen((o) => !o)}
        cta={{ label: C.newLabel, icon: 'plus', onSelect: onCreate }}
        trailing={[{
          id: 'more', label: 'More actions for Sales Contracts', icon: 'more', ref: kebab, expanded: kebabOpen,
          onSelect: () => setKebabOpen((o) => !o),
        }]}
      />
    </PageChrome>
  );

  const open = openId ? rows.find((r) => r.id === openId) : undefined;
  const target = confirm ? rows.find((r) => r.id === confirm.id) : undefined;

  return (
    <>
      {rows.length === 0 ? (
        <>
          {header}
          <Surface tone="default" pad={0} radius="none" className="flex-1 min-h-0 overflow-y-auto">
            <ListIntro title={C.emptyTitle} message={C.emptyMessage} action={{ label: C.newContract, onSelect: onCreate }} />
          </Surface>
        </>
      ) : open ? (
        //  The mini list is where the user came from — this view's contracts,
        //  the open one active (CLAUDE.md "Every detail view…").
        <SplitView
          list={(
            <MiniList
              label={C.title}
              items={sorted.map((r) => ({
                id: r.id, name: r.title, amount: money(r.total), meta: [`#${r.number}`, customerName(r.customerId)],
                status: SC_STATUS_LABEL[r.status], statusVariant: SC_TONE[r.status],
              }))}
              activeId={open.id}
              onActivate={setOpenId}
              views={SC_VIEWS}
              viewId={view}
              onViewChange={setView}
              onCreate={onCreate}
              moreEntries={kebabEntries}
            />
          )}
        >
          <ContractDetails
            key={open.id}
            sc={open}
            onClose={() => setOpenId(null)}
            onEdit={() => setMode({ kind: 'edit', id: open.id })}
            onClone={() => setMode({ kind: 'new', seed: cloneOf(open) })}
            onSubmit={() => move(open.id, 'pending_approval', 'Sales Contract submitted for approval.', SC_TOASTS.submitted)}
            onApprove={() => move(open.id, 'approved', 'Sales Contract approved.', SC_TOASTS.approved)}
            onReject={() => move(open.id, 'rejected', 'Sales Contract rejected.', SC_TOASTS.rejected)}
            onConvertInvoice={() => setMode({ kind: 'invoice', id: open.id })}
            onConvertSalesOrder={() => { toast.info(C.salesOrderNote); onNavigate('sales-orders', true); }}
            onTerminate={() => { setReason(''); setReasonError(false); setConfirm({ kind: 'terminate', id: open.id }); }}
            onDelete={() => setConfirm({ kind: 'delete', id: open.id })}
            onOpenInvoice={(id) => { updateSales(() => ({ intent: { kind: 'open-invoice', id } })); onNavigate('invoices'); }}
          />
        </SplitView>
      ) : (
        <>
          {header}
          <Surface tone="default" pad={0} radius="none" className="flex-1 min-h-0">
            <Table
              caption={`${viewLabel} — ${sorted.length} records`}
              columns={columns}
              rows={sorted}
              rowKey={(r) => r.id}
              sort={sort}
              onSortChange={setSort}
              placement="page"
              onConfigure={{ label: 'Rearrange the columns', expanded: configOpen, onSelect: () => setConfigOpen(true) }}
              empty={<Text tone="secondary">{C.noData}</Text>}
            />
          </Surface>
          <ColumnConfig
            open={configOpen}
            onClose={() => setConfigOpen(false)}
            items={layout}
            onSave={(next) => { setLayout(next); setConfigOpen(false); }}
          />
        </>
      )}

      <Menu anchor={kebab} open={kebabOpen} onClose={() => setKebabOpen(false)} align="end" label="More Actions" entries={kebabEntries} />

      <Modal
        open={confirm?.kind === 'delete'}
        variant="confirm"
        width="sm"
        title={C.deleteTitle}
        icon={<img src="/illustrations/books/caution.svg" alt="" className="size-16 object-contain" />}
        onRequestClose={() => setConfirm(null)}
        primaryAction={{
          label: C.confirm,
          onSelect: () => {
            if (!confirm) return;
            updateContracts((all) => all.filter((r) => r.id !== confirm.id));
            if (openId === confirm.id) setOpenId(null);
            setConfirm(null);
            toast.success(SC_TOASTS.deleted);
          },
        }}
        secondaryAction={{ label: C.cancel, onSelect: () => setConfirm(null) }}
      >
        <Text size="body">{C.deleteConfirm}</Text>
      </Modal>

      <Modal
        open={confirm?.kind === 'terminate'}
        width="sm"
        title={C.terminate}
        onRequestClose={() => setConfirm(null)}
        primaryAction={{
          label: C.confirm,
          onSelect: () => {
            if (!confirm || !target) return;
            if (!reason.trim()) { setReasonError(true); return; }
            move(target.id, 'terminated', 'Sales Contract terminated.', SC_TOASTS.terminated, { terminationReason: reason.trim() });
            setConfirm(null);
          },
        }}
        secondaryAction={{ label: C.cancel, onSelect: () => setConfirm(null) }}
      >
        <Stack gap={4}>
          <Text size="body">{C.terminateDesc}</Text>
          <Field label={C.terminateReason} required error={reasonError} message={reasonError ? C.terminateReason : undefined}>
            {({ id, required, error, describedBy }) => (
              <Textarea id={id} rows={3} required={required} error={error} aria-describedby={describedBy} value={reason}
                onChange={(e) => { setReason(e.target.value); setReasonError(false); }} />
            )}
          </Field>
        </Stack>
      </Modal>
    </>
  );
}

/* ── details ───────────────────────────────────────────────────────────────── */

interface ItemRow { key: string; item?: ContractItem; unit: string; method: string; start: string; end: string; volume: boolean; price: string }

function ContractDetails({
  sc, onClose, onEdit, onClone, onSubmit, onApprove, onReject, onConvertInvoice, onConvertSalesOrder, onTerminate, onDelete,
  onOpenInvoice,
}: {
  sc: SalesContract;
  onClose: () => void;
  onEdit: () => void;
  onClone: () => void;
  onSubmit: () => void;
  onApprove: () => void;
  onReject: () => void;
  onConvertInvoice: () => void;
  onConvertSalesOrder: () => void;
  onTerminate: () => void;
  onDelete: () => void;
  onOpenInvoice: (id: string) => void;
}) {
  const sales = useSales();
  const [tab, setTab] = useState('overview');
  const [filter, setFilter] = useState<'invoice' | 'salesorder'>('invoice');
  const cust = customerOf(sc.customerId);
  //  Books lists Related Transactions once a contract can have any (navTabList).
  const related = ['approved', 'terminated', 'expired', 'draft'].includes(sc.status);
  const tabs = [
    { id: 'overview', label: C.overview }, { id: 'items', label: C.items },
    ...(related ? [{ id: 'related', label: C.related }] : []), { id: 'logs', label: C.logs },
  ];
  const active = tabs.some((t) => t.id === tab) ? tab : 'overview';
  const editable = !['terminated', 'expired'].includes(sc.status);

  const fields = [
    { label: C.contractNo, value: sc.number },
    { label: C.contractName, value: sc.title },
    { label: C.currency, value: sc.currency },
    { label: C.totalAmount, value: money(sc.total) || '-' },
    { label: C.contractStart, value: sc.startDate || '-' },
    { label: C.contractEnd, value: sc.endDate || '-' },
    { label: C.paymentTerms, value: paymentTermLabel(sc.paymentTerms) || '-' },
    { label: C.reminder, value: sc.reminder || '-' },
    { label: C.location, value: sc.location || '-' },
  ];
  const itemRows: ItemRow[] = sc.items.flatMap((it) => it.tiers.map((t, i) => ({
    key: t.key, item: i === 0 ? it : undefined, unit: i === 0 ? it.unit : '', method: i === 0 ? (it.method === 'volume' ? 'Volume Pricing' : 'Unit Pricing') : '',
    start: t.start, end: t.end, volume: it.method === 'volume', price: formatINR(Number(t.price) || 0),
  })));
  const txns = filter === 'invoice' ? sales.invoices.filter((i) => sc.invoiceIds.includes(i.id)) : [];

  const card = 'shadow-erp-card';
  return (
    <Stack gap={0} className="flex-1 min-w-0 min-h-0">
      <Inline gap={6} align="center" justify="between" className="px-10 py-bs-4 border-0 border-b border-solid border-list-rule">
        <Stack gap={0} className="min-w-0">
          <Text as="h2" size="heading" weight="regular">{sc.title}</Text>
          <Text size="body-sm" tone="secondary">#{sc.number}</Text>
        </Stack>
        <Button emphasis="tertiary" intent="neutral" icon={glyph(CLOSE)} label="Close" onClick={onClose} />
      </Inline>
      <ActionBand>
        {editable ? <Button emphasis="secondary" size="sm" icon={glyph(EDIT)} onClick={onEdit}>{C.edit}</Button> : null}
        <Button emphasis="secondary" size="sm" icon={glyph(CLONE)} onClick={onClone}>{C.clone}</Button>
        {sc.status === 'approved' ? (
          <MenuButton label={C.convert} icon={glyph(CONVERT)} entries={[
            { id: 'invoice', label: C.convertInvoice, icon: glyph(INVOICE), onSelect: onConvertInvoice },
            { id: 'so', label: C.salesOrder, icon: glyph(SALES), onSelect: onConvertSalesOrder },
          ]} />
        ) : null}
        {sc.status === 'draft' || sc.status === 'rejected'
          ? <Button emphasis="secondary" size="sm" icon={glyph(SUBMIT_APPROVAL)} onClick={onSubmit}>{C.submit}</Button> : null}
        {sc.status === 'pending_approval' ? (
          <SplitButton emphasis="secondary" size="sm" onSelect={onApprove} entries={[{ id: 'reject', label: C.reject, onSelect: onReject }]}>
            <Inline gap={2} align="center"><Stack gap={0} className="size-icon-sm">{APPROVE}</Stack>{C.approve}</Inline>
          </SplitButton>
        ) : null}
        {sc.status === 'approved' ? <Button emphasis="secondary" size="sm" onClick={onTerminate}>{C.terminate}</Button> : null}
        {sc.status !== 'expired' ? <Button emphasis="secondary" size="sm" icon={glyph(DELETE)} onClick={onDelete}>{C.delete}</Button> : null}
      </ActionBand>

      <Stack gap={0} className="flex-1 min-h-0 overflow-auto bg-contract-body">
        {sc.status === 'terminated' ? (
          <Inline gap={3} align="center" className="px-10 py-bs-3 bg-contract-banner">
            <Stack gap={0} className="flex-none size-icon-sm text-contract-banner-icon">{CLOSE_FILLED}</Stack>
            <Inline gap={1} align="center" wrap>
              <Stack gap={0} className="text-contract-banner-text">
                <Text as="span" size="body" weight="medium" tone="inherit">{C.terminateReason}</Text>
              </Stack>
              <Text as="span" size="body">: {sc.terminationReason}</Text>
            </Inline>
          </Inline>
        ) : null}

        <Stack gap={10} className="p-10">
          <Surface tone="default" radius="card" pad={0} className={`relative ${card}`}>
            <EntityStatus label={SC_STATUS_LABEL[sc.status]} tone={SC_BADGE[sc.status]} />
            <Inline gap={10} align="center" className="px-10 pt-12 pb-10">
              <Inline gap={4} align="center" className="flex-1 min-w-0">
                <Avatar name={customerName(sc.customerId)} size="md" />
                <Stack gap={1} className="min-w-0">
                  <Stack gap={0} className="text-books-15"><Text size="inherit" weight="medium">{customerName(sc.customerId)}</Text></Stack>
                  <Inline gap={2} align="center">
                    <Stack gap={0} className="flex-none size-icon-xs text-text-secondary">{MAIL}</Stack>
                    <Text size="body" tone="secondary">{cust?.email || '-'}</Text>
                  </Inline>
                </Stack>
              </Inline>
              <Stack gap={1} className="flex-1 min-w-0">
                <Text size="body-sm" tone="secondary">{C.value}</Text>
                <Stack gap={0} className="text-books-15"><Text size="inherit" weight="semibold">{money(sc.total) || '-'}</Text></Stack>
              </Stack>
              <Stack gap={1} className="flex-1 min-w-0">
                <Text size="body-sm" tone="secondary">{C.termType}</Text>
                <Stack gap={0} className="text-books-15"><Text size="inherit" weight="semibold">{paymentTermLabel(sc.paymentTerms) || '-'}</Text></Stack>
              </Stack>
            </Inline>
          </Surface>

          <Surface tone="default" radius="card" pad={0} className={`overflow-hidden ${card}`}>
            <Tabs items={tabs} size="md" labels="plain" label={`${sc.title} details`} value={active} onChange={setTab}>
              {active === 'overview' ? (
                <Stack gap={8} className="px-15 pb-bs-6">
                  <Text as="h3" size="body-lg" weight="medium">{C.details}</Text>
                  <Inline gap={20} align="start">
                    <DescriptionList layout="inline" items={fields.filter((_, i) => i % 2 === 0)} className="flex-1 min-w-0" />
                    <DescriptionList layout="inline" items={fields.filter((_, i) => i % 2 === 1)} className="flex-1 min-w-0" />
                  </Inline>
                  <Stack gap={2}>
                    <Text as="h3" size="subheading" weight="medium">{C.notes}</Text>
                    <Text size="body">{sc.notes || '-'}</Text>
                  </Stack>
                </Stack>
              ) : active === 'items' ? (
                <Stack gap={5} className="px-15 pb-bs-6">
                  <Text as="h3" size="subheading" weight="medium">{C.itemsList}</Text>
                  <Table
                    caption={C.items}
                    columns={[
                      {
                        id: 'item', header: 'Item Name',
                        cell: (r: ItemRow) => (r.item ? (
                          <Stack gap={2}>
                            <Text size="body">{ITEMS.find((x) => x.id === r.item?.itemId)?.name}</Text>
                            {r.item.description ? <Text size="body-sm" tone="secondary">{r.item.description}</Text> : null}
                          </Stack>
                        ) : null),
                      },
                      { id: 'unit', header: 'Unit', cell: (r: ItemRow) => <Text as="span">{r.unit}</Text> },
                      { id: 'method', header: 'Pricing Method', cell: (r: ItemRow) => <Text as="span">{r.method}</Text> },
                      {
                        id: 'range', header: 'Quantity Range',
                        cell: (r: ItemRow) => (r.volume ? (
                          <Inline gap={2} align="center">
                            <Text as="span" size="body">{r.start} -</Text>
                            {r.end ? <Text as="span" size="body">{r.end}</Text> : <Stack gap={0} className="w-icon-sm h-icon-xs">{INFINITY}</Stack>}
                          </Inline>
                        ) : null),
                      },
                      { id: 'price', header: 'Price', align: 'end', cell: (r: ItemRow) => <Text as="span" weight="medium">{r.price}</Text> },
                    ]}
                    rows={itemRows}
                    rowKey={(r) => r.key}
                  />
                </Stack>
              ) : active === 'related' ? (
                <Stack gap={5} className="px-15 pb-bs-6">
                  <Inline gap={0}>
                    <MenuButton label={`${C.filterBy}: ${filter === 'invoice' ? C.invoices : C.salesOrders}`} entries={[
                      { id: 'invoice', label: C.invoices, onSelect: () => setFilter('invoice') },
                      { id: 'salesorder', label: C.salesOrders, onSelect: () => setFilter('salesorder') },
                    ]} />
                  </Inline>
                  <Table
                    caption={C.related}
                    columns={[
                      {
                        id: 'number', header: filter === 'invoice' ? 'Invoice#' : 'Sales Order#',
                        cell: (i: Invoice) => <Text as="a" href="#" tone="link" weight="medium" onClick={() => onOpenInvoice(i.id)}>{i.number}</Text>,
                      },
                      { id: 'date', header: 'Date', cell: (i: Invoice) => <Text as="span">{i.date}</Text> },
                      {
                        id: 'status', header: 'Status',
                        cell: (i: Invoice) => {
                          const st = invoiceStatus(sales, i);
                          return <StatusBadge status={INVOICE_TONE[st]}>{statusText(st, i.dueDate)}</StatusBadge>;
                        },
                      },
                      { id: 'amount', header: 'Amount', align: 'end', cell: (i: Invoice) => <Text as="span" weight="medium">{formatINR(invoiceTotals(i).total)}</Text> },
                    ]}
                    rows={txns}
                    rowKey={(i) => i.id}
                    empty={<Text tone="secondary">{C.noTxns}</Text>}
                  />
                </Stack>
              ) : (
                <Stack gap={0} className="px-15 pb-bs-6">
                  {sc.logs.map((l, i) => (
                    <Inline key={`${l.date}-${l.time}-${i}`} gap={10} align="start" className="py-bs-3 border-0 border-b border-solid border-list-rule">
                      <Stack gap={1} className="flex-none w-field-label">
                        <Text size="body">{l.date}</Text>
                        <Text size="body-sm" tone="secondary">{l.time}</Text>
                      </Stack>
                      <Stack gap={1} className="flex-1 min-w-0">
                        <Text size="body">{l.text}</Text>
                        <Text size="body-sm" tone="secondary">by {l.by}</Text>
                      </Stack>
                    </Inline>
                  ))}
                </Stack>
              )}
            </Tabs>
          </Surface>
        </Stack>
      </Stack>
    </Stack>
  );
}
