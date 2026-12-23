import { useMemo, useRef, useState } from 'react';
import {
  ActionBar, Avatar, Button, ColumnConfig, DocumentPreview, Inline, ListIntro, Menu, MiniList, Modal, PageChrome,
  PageHeader, SplitView, Stack, StatusBadge, Surface, Table, Tabs, Text, useToast,
} from '@canon';
import type { ColumnConfigItem, MenuEntry, StatusBadgeStatus, TableColumn, TableSort } from '@canon';
import {
  RI_COPY as R, RI_STATUS_LABEL, RI_TOASTS, RI_VIEWS, nextInvoiceDate, periodLabel,
} from '../data/recurring';
import type { RecurringProfile, RecurringStatus } from '../data/recurring';
import { ME, TODAY, dueFor, nextInvoiceNumber, statusText } from '../data/invoices';
import type { Invoice, InvoiceStatus } from '../data/invoices';
import { paymentTermLabel } from '../data/customers';
import { ORG_BLOCK } from '../data/sales-txn';
import { billTo, docLines, docTotals } from '../data/sales-doc';
import { formatINR } from '../data/home';
import {
  customerName, customerOf, invoiceBalance, invoiceStatus, invoiceTotals, updateSales, useSales,
} from './useSales';
import { logNow, updateRecurring, useRecurring } from './useContracts';
import { MenuButton } from './salesParts';
import { addressLines, downloadCsv, glyph } from './salesKit';
import { ScheduledInvoiceForm } from './ScheduledInvoiceForm';
import { CLOSE, EDIT, LU_EXPORT, LU_IMPORT, LU_REFRESH, PREFERENCE } from '../data/books-glyphs';

/**
 * SALES → SCHEDULED INVOICES — Books' Recurring Invoices module, under this
 * org's label (zohobooks_web templates/recurringinvoices/list.hbs,
 * list/details.hbs, list/details/index.hbs, nextinvoice.hbs, recentactivites.hbs,
 * controllers/recurringinvoices/list.js, list/details.js), composed from @canon:
 *  · the list: "All Scheduled Invoices ⌄" (Active / Stopped / Expired), "+ New",
 *    ⋯ (Import / Export Scheduled Invoices, Export Current View, Preferences,
 *    Refresh List, Reset Column Width); Customer Name · Profile Name · Frequency
 *    · Last Invoice Date · Next Invoice Date · Status · Amount; bulk Resume /
 *    Stop / Delete; Books' "Create. Set. Repeat." intro when there are none;
 *  · a profile beside the 360 list: Edit, Create Invoice, More ▾ (Stop / Resume,
 *    Clone, Delete), ✕; Overview (the customer, DETAILS, the preference band,
 *    ADDRESS, NOTES; Invoice Amount · Next Invoice Date · Recurring Period; the
 *    child invoices with All Child Invoices / Unpaid Invoices and the unpaid
 *    total), Next Invoice (the invoice it will raise) and Recent Activities;
 *  · New / Edit / Clone (ScheduledInvoiceForm.tsx). Create Invoice raises a real
 *    invoice in the receivables ledger (a draft, per the profile's preference).
 */

interface Props {
  creating: boolean;
  onCreate: () => void;
  onCreateDone: () => void;
  onNavigate: (section: string, create?: boolean) => void;
}

type Mode = { kind: 'new'; seed?: Partial<RecurringProfile> } | { kind: 'edit'; id: string } | null;

const log = (text: string) => logNow(text, ME, TODAY);
const amount = (p: RecurringProfile) => formatINR(invoiceTotals(p).total);

/** A profile's state on the badge: Active is in flight, Stopped is dormant, Expired ran out. */
const RI_TONE: Record<RecurringStatus, StatusBadgeStatus> = { active: 'in-progress', stopped: 'inactive', expired: 'expired' };
/** A child invoice's state on the badge. */
const INVOICE_TONE: Record<InvoiceStatus, StatusBadgeStatus> = {
  draft: 'draft', sent: 'pending', overdue: 'overdue', partially_paid: 'in-progress', paid: 'success', void: 'void',
};
/** dd/MM/yyyy → a sortable yyyyMMdd. */
const dayKey = (d: string) => d.split('/').reverse().join('');

const cloneOf = (p: RecurringProfile): Partial<RecurringProfile> => ({
  name: `${p.name} (Copy)`, customerId: p.customerId, placeOfSupply: p.placeOfSupply, orderNumber: p.orderNumber,
  frequency: p.frequency, customEvery: p.customEvery, customUnit: p.customUnit, startDate: TODAY, endDate: p.endDate,
  neverExpires: p.neverExpires, paymentTerms: p.paymentTerms, salesperson: p.salesperson, subject: p.subject,
  lines: p.lines.map((l, i) => ({ ...l, key: `clone-${Date.now()}-${i}` })), discount: p.discount, adjustment: p.adjustment,
  withholding: p.withholding, notes: p.notes, terms: p.terms, preference: p.preference,
});

export function ScheduledInvoices({ creating, onCreate, onCreateDone, onNavigate }: Props) {
  const toast = useToast();
  const rows = useRecurring();
  const sales = useSales();
  const [view, setView] = useState('all');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [openId, setOpenId] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>(null);
  const [confirm, setConfirm] = useState<{ kind: 'delete'; ids: string[] } | { kind: 'create'; id: string } | null>(null);
  const kebab = useRef<HTMLButtonElement>(null);
  const [kebabOpen, setKebabOpen] = useState(false);
  const [viewMenuOpen, setViewMenuOpen] = useState(false);
  const [sort, setSort] = useState<TableSort>({ columnId: 'next', direction: 'asc' });
  const [configOpen, setConfigOpen] = useState(false);
  const [layout, setLayout] = useState<ColumnConfigItem[]>([
    { id: 'customer', label: R.colCustomer, visible: true },
    { id: 'profile', label: R.colProfile, visible: true, locked: true },
    { id: 'frequency', label: R.colFrequency, visible: true },
    { id: 'last', label: R.colLast, visible: true },
    { id: 'next', label: R.colNext, visible: true },
    { id: 'status', label: R.colStatus, visible: true },
    { id: 'amount', label: R.colAmount, visible: true },
  ]);

  const list = useMemo(() => rows.filter((r) => view === 'all' || r.status === view), [rows, view]);
  const patch = (id: string, fn: (r: RecurringProfile) => RecurringProfile) => updateRecurring((all) => all.map((r) => (r.id === id ? fn(r) : r)));
  const setStatus = (ids: string[], status: RecurringStatus) => {
    updateRecurring((all) => all.map((r) => (ids.includes(r.id) && r.status !== 'expired' && r.status !== status
      ? { ...r, status, history: [log(status === 'active' ? 'Scheduled Invoice resumed.' : 'Scheduled Invoice stopped.'), ...r.history] } : r)));
    setSelected(new Set());
    toast.success(status === 'active' ? RI_TOASTS.resumed : RI_TOASTS.stopped);
  };
  const createInvoice = (p: RecurringProfile) => {
    const id = `inv-${Date.now()}`;
    const number = nextInvoiceNumber(sales.invoices);
    const inv: Invoice = {
      id, number, orderNumber: p.orderNumber, customerId: p.customerId, placeOfSupply: p.placeOfSupply, date: TODAY,
      paymentTerms: p.paymentTerms, dueDate: dueFor(TODAY, p.paymentTerms), salesperson: p.salesperson, subject: p.subject,
      lines: p.lines.map((l, i) => ({ ...l, key: `${id}-${i}` })), discount: p.discount, adjustment: p.adjustment,
      withholding: p.withholding, notes: p.notes, terms: p.terms, attachments: [],
      state: p.preference === 'send' ? 'sent' : 'draft', createdBy: ME,
      history: [log(`Invoice created for ${amount(p)}.`)],
    };
    updateSales((st) => ({ invoices: [inv, ...st.invoices] }));
    patch(p.id, (r) => ({
      ...r, childIds: [id, ...r.childIds], manualIds: [id, ...r.manualIds],
      history: [log(`Invoice ${number} created manually.`), ...r.history],
    }));
    toast.success(RI_TOASTS.invoiced);
  };
  const exportCsv = (which: RecurringProfile[]) => downloadCsv('Recurring_Invoice.csv',
    ['Customer Name', 'Profile Name', 'Frequency', 'Last Invoice Date', 'Next Invoice Date', 'Status', 'Amount'],
    which.map((p) => [customerName(p.customerId), p.name, periodLabel(p), p.lastInvoiceDate, nextInvoiceDate(p),
      RI_STATUS_LABEL[p.status], invoiceTotals(p).total.toFixed(2)]));

  /* ── form ──────────────────────────────────────────────────────────────── */
  if (creating || mode) {
    const base = mode?.kind === 'edit' ? rows.find((r) => r.id === mode.id) : undefined;
    const close = () => { setMode(null); if (creating) onCreateDone(); };
    return (
      <ScheduledInvoiceForm
        initial={base}
        seed={mode?.kind === 'new' ? mode.seed : undefined}
        onCancel={close}
        onSave={(p) => {
          let id = p.id;
          if (base) {
            updateRecurring((all) => all.map((r) => (r.id === p.id ? { ...p, history: [log('Scheduled Invoice updated.'), ...base.history] } : r)));
            toast.success(RI_TOASTS.updated);
          } else {
            id = `ri-${Date.now()}`;
            updateRecurring((all) => [{ ...p, id, history: [log('Scheduled Invoice created.')] }, ...all]);
            toast.success(RI_TOASTS.created);
          }
          setOpenId(id);
          close();
        }}
      />
    );
  }

  /* ── list ──────────────────────────────────────────────────────────────── */
  const kebabEntries: MenuEntry[] = [
    { id: 'import', label: R.import, icon: glyph(LU_IMPORT), onSelect: () => toast.info('Import opens Books\' import wizard, which is not part of this preview.') },
    { id: 'export', label: R.export, icon: glyph(LU_EXPORT), onSelect: () => exportCsv(rows) },
    { id: 'exportView', label: R.exportView, icon: glyph(LU_EXPORT), onSelect: () => exportCsv(list) },
    { separator: true },
    { id: 'prefs', label: R.preferences, icon: glyph(PREFERENCE), onSelect: () => toast.info('Scheduled Invoice preferences live in Settings → Preferences → Invoices.') },
    { id: 'refresh', label: R.refresh, icon: glyph(LU_REFRESH), onSelect: () => setSelected(new Set()) },
    { id: 'reset', label: R.resetColumns, onSelect: () => toast.info('Column widths have been reset.') },
  ];
  const changeView = (v: string) => { setView(v); setSelected(new Set()); };
  const viewLabel = RI_VIEWS.find((v) => v.id === view)?.label ?? RI_VIEWS[0].label;

  //  Sort on the VALUE, never on the rendered cell — dates as yyyyMMdd, amounts as numbers.
  const sorted = [...list].sort((a, b) => {
    const key = (p: RecurringProfile): string | number => ({
      customer: customerName(p.customerId), profile: p.name, frequency: periodLabel(p), last: dayKey(p.lastInvoiceDate),
      next: dayKey(nextInvoiceDate(p)) || '99999999', status: RI_STATUS_LABEL[p.status], amount: invoiceTotals(p).total,
    }[sort.columnId] ?? p.name);
    const [x, y] = [key(a), key(b)];
    const d = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y));
    return sort.direction === 'asc' ? d : -d;
  });

  const allColumns: TableColumn<RecurringProfile>[] = [
    {
      id: 'customer', header: R.colCustomer, sortable: true,
      cell: (p) => (
        <Inline gap={3} align="center" grow>
          <Avatar name={customerName(p.customerId)} />
          <Text as="span" truncate>{customerName(p.customerId)}</Text>
        </Inline>
      ),
    },
    {
      //  The identifying column is the way in — a real link, `primary/text`.
      id: 'profile', header: R.colProfile, sortable: true,
      cell: (p) => <Text as="a" href="#" tone="link" weight="medium" onClick={() => setOpenId(p.id)}>{p.name}</Text>,
    },
    { id: 'frequency', header: R.colFrequency, sortable: true, cell: (p) => <Text as="span" tone="secondary">{periodLabel(p)}</Text> },
    { id: 'last', header: R.colLast, sortable: true, cell: (p) => <Text as="span">{p.lastInvoiceDate || '--'}</Text> },
    { id: 'next', header: R.colNext, sortable: true, cell: (p) => <Text as="span">{nextInvoiceDate(p) || '--'}</Text> },
    { id: 'status', header: R.colStatus, sortable: true, cell: (p) => <StatusBadge status={RI_TONE[p.status]}>{RI_STATUS_LABEL[p.status]}</StatusBadge> },
    { id: 'amount', header: R.colAmount, align: 'end', sortable: true, cell: (p) => <Text as="span" weight="medium">{amount(p)}</Text> },
  ];
  const byId = new Map(allColumns.map((c) => [c.id, c]));
  const columns = layout.filter((l) => l.visible).map((l) => byId.get(l.id))
    .filter((c): c is TableColumn<RecurringProfile> => Boolean(c));

  const bulk = (density?: 'compact') => (
    <ActionBar
      density={density}
      count={selected.size}
      total={list.length}
      primary={{ id: 'resume', label: R.resume, onSelect: () => setStatus([...selected], 'active') }}
      actions={[
        { id: 'stop', label: R.stop, onSelect: () => setStatus([...selected], 'stopped') },
        { id: 'delete', label: R.delete, onSelect: () => setConfirm({ kind: 'delete', ids: [...selected] }) },
      ]}
      onClear={() => setSelected(new Set())}
    />
  );

  const header = (
    <PageChrome bar={selected.size ? bulk() : undefined}>
      <PageHeader
        type="list"
        title={viewLabel}
        views={RI_VIEWS}
        onViewChange={changeView}
        viewMenuOpen={viewMenuOpen}
        onViewMenuToggle={() => setViewMenuOpen((o) => !o)}
        cta={{ label: R.newLabel, icon: 'plus', onSelect: onCreate }}
        trailing={[{
          id: 'more', label: 'More actions for Scheduled Invoices', icon: 'more', ref: kebab, expanded: kebabOpen,
          onSelect: () => setKebabOpen((o) => !o),
        }]}
      />
    </PageChrome>
  );

  const open = openId ? rows.find((r) => r.id === openId) : undefined;
  const toCreate = confirm?.kind === 'create' ? rows.find((r) => r.id === confirm.id) : undefined;

  return (
    <>
      {rows.length === 0 ? (
        <>
          {header}
          <Surface tone="default" pad={0} radius="none" className="flex-1 min-h-0 overflow-y-auto">
            <ListIntro
              title={R.emptyTitle}
              message={R.emptyMessage}
              action={{ label: R.emptyAction, onSelect: onCreate }}
              lifecycle={{
                title: R.lifecycle,
                image: '/illustrations/books/sales/recurringinvoice-workflow.png',
                image2x: '/illustrations/books/sales/recurringinvoice-workflow@2x.png',
              }}
              workflow={{ title: R.workflowHead, items: R.workflow }}
            />
          </Surface>
        </>
      ) : open ? (
        //  The mini list is where the user came from (CLAUDE.md "Every detail view…");
        //  its bulk bar sits in its own toolbar, beside the checkboxes that filled it.
        <SplitView
          list={(
            <MiniList
              label={R.title}
              items={sorted.map((p) => ({
                id: p.id, name: customerName(p.customerId), amount: amount(p), meta: [p.name, periodLabel(p)],
                status: RI_STATUS_LABEL[p.status], statusVariant: RI_TONE[p.status],
              }))}
              activeId={open.id}
              onActivate={setOpenId}
              selection={{ selected, onChange: setSelected }}
              views={RI_VIEWS}
              viewId={view}
              onViewChange={changeView}
              onCreate={onCreate}
              moreEntries={kebabEntries}
              bar={selected.size ? bulk('compact') : undefined}
            />
          )}
        >
          <ProfileDetails
            key={open.id}
            p={open}
            onClose={() => setOpenId(null)}
            onEdit={() => setMode({ kind: 'edit', id: open.id })}
            onCreateInvoice={() => setConfirm({ kind: 'create', id: open.id })}
            onStop={() => setStatus([open.id], 'stopped')}
            onResume={() => setStatus([open.id], 'active')}
            onClone={() => setMode({ kind: 'new', seed: cloneOf(open) })}
            onDelete={() => setConfirm({ kind: 'delete', ids: [open.id] })}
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
              rowKey={(p) => p.id}
              sort={sort}
              onSortChange={setSort}
              placement="page"
              onConfigure={{ label: 'Rearrange the columns', expanded: configOpen, onSelect: () => setConfigOpen(true) }}
              selection={{
                selected, onChange: setSelected, allLabel: `Select all ${sorted.length} scheduled invoices`,
                rowLabel: (p) => `Select ${p.name}, ${customerName(p.customerId)}`,
              }}
              empty={<Text tone="secondary">{R.noData}</Text>}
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
        open={Boolean(confirm)}
        variant="confirm"
        width="sm"
        title={confirm?.kind === 'create' ? R.createInvoice : `Delete ${R.singular.toLowerCase()}`}
        icon={<img src="/illustrations/books/caution.svg" alt="" className="size-16 object-contain" />}
        onRequestClose={() => setConfirm(null)}
        primaryAction={{
          label: confirm?.kind === 'create' ? 'OK' : R.delete,
          onSelect: () => {
            if (!confirm) return;
            if (confirm.kind === 'create') { if (toCreate) createInvoice(toCreate); }
            else {
              const ids = confirm.ids;
              updateRecurring((all) => all.filter((r) => !ids.includes(r.id)));
              if (openId && ids.includes(openId)) setOpenId(null);
              setSelected(new Set());
              toast.success(ids.length > 1 ? RI_TOASTS.bulkDeleted : RI_TOASTS.deleted);
            }
            setConfirm(null);
          },
        }}
        secondaryAction={{ label: 'Cancel', onSelect: () => setConfirm(null) }}
      >
        <Text size="body">
          {confirm?.kind === 'create' ? R.createConfirm : confirm && confirm.ids.length > 1 ? R.bulkDeleteConfirm : R.deleteConfirm}
        </Text>
      </Modal>
    </>
  );
}

/* ── details ───────────────────────────────────────────────────────────────── */

function Field({ label, value }: { label: string; value: string }) {
  return (
    <Inline gap={4} align="start">
      <Stack gap={0} className="flex-1 min-w-0"><Text size="body" tone="secondary">{label}:</Text></Stack>
      <Stack gap={0} className="flex-1 min-w-0"><Text size="body">{value}</Text></Stack>
    </Inline>
  );
}

function ProfileDetails({
  p, onClose, onEdit, onCreateInvoice, onStop, onResume, onClone, onDelete, onOpenInvoice,
}: {
  p: RecurringProfile;
  onClose: () => void;
  onEdit: () => void;
  onCreateInvoice: () => void;
  onStop: () => void;
  onResume: () => void;
  onClone: () => void;
  onDelete: () => void;
  onOpenInvoice: (id: string) => void;
}) {
  const sales = useSales();
  const [tab, setTab] = useState('overview');
  const [childView, setChildView] = useState<'all' | 'unpaid'>('all');
  const customer = customerOf(p.customerId);
  const next = nextInvoiceDate(p);
  const tabs = [
    { id: 'overview', label: R.overview }, ...(p.status === 'active' ? [{ id: 'next', label: R.nextInvoice }] : []),
    { id: 'recent', label: R.recent },
  ];
  const active = tabs.some((t) => t.id === tab) ? tab : 'overview';
  const children = sales.invoices.filter((i) => p.childIds.includes(i.id));
  const unpaidOf = (i: Invoice) => ['sent', 'overdue', 'partially_paid'].includes(invoiceStatus(sales, i));
  const shown = childView === 'unpaid' ? children.filter(unpaidOf) : children;
  const unpaidTotal = children.filter(unpaidOf).reduce((s, i) => s + invoiceBalance(sales, i), 0);

  return (
    <Stack gap={0} className="flex-1 min-w-0 min-h-0">
      <Inline gap={6} align="center" justify="between" className="px-10 py-bs-4 border-0 border-b border-solid border-list-rule">
        <Text as="h2" size="heading" weight="regular">{p.name}</Text>
        <Inline gap={3} align="center">
          <Button emphasis="secondary" size="sm" icon={glyph(EDIT)} label={R.edit} onClick={onEdit} />
          <Button emphasis="secondary" size="sm" onClick={onCreateInvoice}>{R.createInvoice}</Button>
          <MenuButton label={R.more} align="end" entries={[
            ...(p.status === 'active' ? [{ id: 'stop', label: R.stop, onSelect: onStop }] : []),
            ...(p.status === 'stopped' ? [{ id: 'resume', label: R.resume, onSelect: onResume }] : []),
            { id: 'clone', label: R.clone, onSelect: onClone },
            { separator: true },
            { id: 'delete', label: R.delete, onSelect: onDelete },
          ]} />
          <Button emphasis="tertiary" intent="neutral" icon={glyph(CLOSE)} label="Close" onClick={onClose} />
        </Inline>
      </Inline>

      <Stack gap={0} className="flex-1 min-h-0 overflow-auto">
        <Tabs items={tabs} size="md" labels="plain" label={`${p.name} details`} value={active} onChange={setTab} inset="bleed">
          {active === 'overview' ? (
            <Inline gap={0} align="stretch" className="min-h-full">
              <Stack gap={8} className="flex-none w-list-column box-border px-10 py-bs-5 border-0 border-e border-solid border-list-rule bg-list-head-band">
                <Inline gap={4} align="start">
                  <Avatar name={customerName(p.customerId)} size="md" />
                  <Stack gap={1} className="min-w-0">
                    <Text size="body" tone="link">{customerName(p.customerId)}</Text>
                    {customer?.email ? <Text size="body-sm" tone="secondary">{customer.email}</Text> : null}
                  </Stack>
                </Inline>
                <Stack gap={4}>
                  <Text size="overline" tone="secondary">{R.details}</Text>
                  <Field label={R.profileStatus} value={RI_STATUS_LABEL[p.status]} />
                  <Field label={R.startDate} value={p.startDate} />
                  <Field label={R.endDate} value={p.neverExpires ? R.neverExpires : p.endDate} />
                  {p.orderNumber ? <Field label={R.orderNumber} value={p.orderNumber} /> : null}
                  <Field label={R.paymentTerms} value={paymentTermLabel(p.paymentTerms)} />
                  {p.salesperson ? <Field label={R.salesperson} value={p.salesperson} /> : null}
                </Stack>
                <Stack gap={0} className="p-bs-3 rounded-card bg-surface-default">
                  <Text size="body-sm">{p.preference === 'send' ? R.prefSend : R.prefDraft}</Text>
                </Stack>
                {customer ? (
                  <Stack gap={4}>
                    <Text size="overline" tone="secondary">{R.address}</Text>
                    <Stack gap={1}>
                      <Text size="body" weight="medium">{R.billing}</Text>
                      {addressLines(customer).map((l) => <Text key={l} size="body-sm" tone="secondary">{l}</Text>)}
                    </Stack>
                    <Stack gap={1}>
                      <Text size="body" weight="medium">{R.shipping}</Text>
                      {addressLines({ ...customer, billing: customer.shipping }).map((l) => <Text key={l} size="body-sm" tone="secondary">{l}</Text>)}
                    </Stack>
                  </Stack>
                ) : null}
                {p.notes ? (
                  <Stack gap={4}>
                    <Text size="overline" tone="secondary">{R.notesHead}</Text>
                    <Text size="body">{p.notes}</Text>
                  </Stack>
                ) : null}
              </Stack>

              <Stack gap={8} className="flex-1 min-w-0 px-10 py-bs-5">
                <Inline gap={0} align="start" className="py-bs-5 border-0 border-b border-solid border-list-rule">
                  {[
                    { label: R.invoiceAmount, value: amount(p) },
                    { label: R.nextInvoiceDate, value: next || '--', link: Boolean(next) },
                    { label: R.period, value: periodLabel(p) || '--' },
                  ].map((s) => (
                    <Stack key={s.label} gap={2} align="center" className="flex-1 min-w-0">
                      <Text size="body-sm" tone="secondary">{s.label}</Text>
                      {s.link ? (
                        <Button emphasis="tertiary" size="sm" onClick={() => setTab('next')}>{s.value}</Button>
                      ) : <Text size="body-lg">{s.value}</Text>}
                    </Stack>
                  ))}
                </Inline>
                <Inline gap={4} align="center" justify="between">
                  <MenuButton label={childView === 'unpaid' ? R.unpaid : R.allChild} entries={[
                    { id: 'all', label: R.allChild, onSelect: () => setChildView('all') },
                    { id: 'unpaid', label: R.unpaid, onSelect: () => setChildView('unpaid') },
                  ]} />
                  {children.length ? (
                    <Text size="body">{R.unpaid} : {formatINR(unpaidTotal)}</Text>
                  ) : null}
                </Inline>
                {shown.length ? (
                  <Table
                    caption={R.allChild}
                    columns={[
                      {
                        id: 'number', header: 'Invoice#',
                        cell: (i: Invoice) => (
                          <Stack gap={1}>
                            <Text as="a" href="#" tone="link" weight="medium" onClick={() => onOpenInvoice(i.id)}>{i.number}</Text>
                            {p.manualIds.includes(i.id) ? <Text size="body-sm" tone="secondary">{R.manual}</Text> : null}
                          </Stack>
                        ),
                      },
                      { id: 'date', header: 'Date', cell: (i: Invoice) => <Text as="span">{i.date}</Text> },
                      {
                        id: 'status', header: 'Status',
                        cell: (i: Invoice) => {
                          const st = invoiceStatus(sales, i);
                          return <StatusBadge status={INVOICE_TONE[st]}>{statusText(st, i.dueDate)}</StatusBadge>;
                        },
                      },
                      {
                        id: 'amount', header: 'Amount', align: 'end',
                        cell: (i: Invoice) => {
                          const st = invoiceStatus(sales, i);
                          return <Text as="span" weight="medium">{formatINR(st === 'paid' ? invoiceTotals(i).total : invoiceBalance(sales, i))}</Text>;
                        },
                      },
                    ]}
                    rows={shown}
                    rowKey={(i) => i.id}
                  />
                ) : (
                  <Stack gap={0} align="center" className="py-bs-9 text-center">
                    <Text size="body" tone="secondary">
                      {childView === 'unpaid' ? R.emptyUnpaid : p.status === 'active' ? R.emptyChild(next || p.startDate) : R.stoppedNote}
                    </Text>
                  </Stack>
                )}
              </Stack>
            </Inline>
          ) : active === 'next' ? (
            <Stack gap={5} className="px-10 py-bs-5 bg-list-head-band">
              <Text size="body" tone="secondary">{R.nextOn} {next}</Text>
              <DocumentPreview
                org={ORG_BLOCK}
                title="TAX INVOICE"
                number={`Invoice# ${nextInvoiceNumber(sales.invoices)}`}
                billTo={billTo(p.customerId)}
                meta={[
                  { label: 'Invoice Date', value: next },
                  { label: 'Terms', value: paymentTermLabel(p.paymentTerms) },
                  { label: 'Due Date', value: dueFor(next || TODAY, p.paymentTerms) },
                  ...(p.orderNumber ? [{ label: 'P.O.#', value: p.orderNumber }] : []),
                ]}
                lines={docLines(p.lines)}
                totals={docTotals(p.lines, p.discount, p.adjustment)}
                notes={p.notes || undefined}
                terms={p.terms || undefined}
              />
            </Stack>
          ) : (
            <Stack gap={0} className="px-10 py-bs-5">
              {p.history.map((h, i) => (
                <Inline key={`${h.date}-${h.time}-${i}`} gap={10} align="start" className="py-bs-3 border-0 border-b border-solid border-list-rule">
                  <Stack gap={1} className="flex-none w-field-label">
                    <Text size="body">{h.date}</Text>
                    <Text size="body-sm" tone="secondary">{h.time}</Text>
                  </Stack>
                  <Stack gap={1} className="flex-1 min-w-0">
                    <Text size="body">{h.text}</Text>
                    <Text size="body-sm" tone="secondary">by {h.by}</Text>
                  </Stack>
                </Inline>
              ))}
            </Stack>
          )}
        </Tabs>
      </Stack>
    </Stack>
  );
}
