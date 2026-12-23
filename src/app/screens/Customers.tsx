import { useMemo, useRef, useState } from 'react';
import {
  ActionBar, Avatar, Banner, Button, Checkbox, ColumnConfig, CreatePage, DescriptionList, FormRow, FormSection, Inline,
  InputField, ListIntro, Menu, MiniList, Modal, PageChrome, PageHeader, ProductTable, RadioGroup, Select, SplitView, Stack,
  StatusBadge, Surface, Table, Tabs, Text, Textarea, useToast,
} from '@canon';
import type {
  ColumnConfigItem, MenuEntry, ProductColumn, ProductRow, StatusBadgeStatus, TableColumn, TableSort,
} from '@canon';
import {
  CUSTOMERS, CUSTOMER_COPY as C, CUSTOMER_VIEWS, GST_TREATMENTS, LANGUAGES, PAYMENT_TERMS, PLACE_OPTIONS, SALUTATIONS,
  blankAddress, gstTreatmentLabel, needsGstin, paymentTermLabel, placeLabel,
} from '../data/customers';
import type { Address, ContactPerson, Customer } from '../data/customers';
import { QUOTES, QUOTE_STATUS } from '../data/quotes';
import { SALES_ORDERS, SO_STATUS } from '../data/salesorders';
import { computeTotals } from '../data/sales-txn';
import { formatINR } from '../data/home';
import {
  AC_DOWN, ATTACH, CLOSE, IMPORT_STATEMENT, LU_COG, LU_EXPORT, LU_IMPORT,
} from '../data/books-glyphs';

/**
 * CUSTOMERS — Books' Sales → Customers (zohobooks_web templates/contacts/list.hbs,
 * contacts/list/details.hbs + details/*, contacts/new.hbs →
 * Common::Contacts::ContactDetailsForm, controllers/contacts/list.js), composed
 * from @canon:
 *  · the list: "All Customers ⌄" (Books' nine views), "+ New", the ⋯ menu
 *    (Import ▸ Import Customers / Import Contact Persons, Export ▸ Export
 *    Customers / Export Contact Persons / Export Current View, Preferences,
 *    Refresh List, Reset Column Width), Name · Company Name · Email · Work Phone ·
 *    Receivables (BCY) · Unused Credits (BCY), sortable; bulk Bulk Update / Mark as
 *    Active / Mark as Inactive / Merge / Delete; with nothing to list, Books' intro;
 *  · a record opens beside the 360 list: Edit, the attachments clip, New
 *    Transaction ▾, More ▾ (Clone / Mark as Inactive / Delete), and the Overview /
 *    Comments / Transactions / Mails / Statement tabs — Overview's left pane holds
 *    the contact card, Address, Other Details, Contact Persons and Record Info,
 *    its right pane the payment due period and the Receivables table;
 *  · the form: Customer Type, Primary Contact, Company Name, Display Name,
 *    Email Address, Phone, Customer Language, then Other Details / Address /
 *    Contact Persons / Custom Fields / Reporting Tags / Remarks tabs; Save / Cancel.
 */

const glyph = (node: React.ReactNode) => <Stack gap={0} className="size-full">{node}</Stack>;
const caret = <Stack gap={0} className="size-full p-1 box-border">{AC_DOWN}</Stack>;
const caretSm = <Stack gap={0} className="size-icon-xs">{caret}</Stack>;
const fullName = (c: Pick<Customer, 'salutation' | 'firstName' | 'lastName'>) => [c.salutation, c.firstName, c.lastName].filter(Boolean).join(' ');
const addressLines = (a: Address) => [a.attention, a.street1, a.street2, [a.city, a.state, a.pin].filter(Boolean).join(' '), a.city || a.state ? a.country : '', a.phone ? `Phone: ${a.phone}` : '', a.fax ? `Fax: ${a.fax}` : ''].filter(Boolean);

type FormState = { mode: 'new' } | { mode: 'edit'; id: string } | { mode: 'clone'; id: string } | null;

interface Props {
  creating: boolean;
  onCreate: () => void;
  onCreateDone: () => void;
  onNavigate?: (section: string, create?: boolean) => void;
}

export function Customers({ creating, onCreate, onCreateDone, onNavigate }: Props) {
  const toast = useToast();
  const [rows, setRows] = useState<Customer[]>(CUSTOMERS);
  const [view, setView] = useState('all');
  const [sort, setSort] = useState<TableSort>({ columnId: 'name', direction: 'asc' });
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [viewMenuOpen, setViewMenuOpen] = useState(false);
  const [configOpen, setConfigOpen] = useState(false);
  const [layout, setLayout] = useState<ColumnConfigItem[]>([
    { id: 'name', label: 'Name', visible: true, locked: true },
    { id: 'company', label: 'Company Name', visible: true },
    { id: 'email', label: 'Email', visible: true },
    { id: 'phone', label: 'Work Phone', visible: true },
    { id: 'receivables', label: 'Receivables (BCY)', visible: true },
    { id: 'credits', label: 'Unused Credits (BCY)', visible: true },
  ]);
  const [openId, setOpenId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(null);
  const [confirm, setConfirm] = useState<string[] | null>(null);
  const kebab = useRef<HTMLButtonElement>(null);
  const [kebabOpen, setKebabOpen] = useState(false);

  const list = useMemo(() => {
    const filtered = rows.filter((c) => {
      switch (view) {
        case 'active': return c.active;
        case 'inactive': return !c.active;
        case 'crm': case 'duplicate': return false;
        case 'portal-enabled': return c.portal;
        case 'portal-disabled': return !c.portal;
        case 'overdue': case 'unpaid': return c.receivables > 0;
        default: return true;
      }
    });
    const key = (c: Customer) => (sort.columnId === 'receivables' ? c.receivables : sort.columnId === 'credits' ? c.unusedCredits
      : sort.columnId === 'company' ? c.company : sort.columnId === 'email' ? c.email : c.displayName);
    return [...filtered].sort((a, b) => {
      const x = key(a); const y = key(b);
      const r = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y));
      return sort.direction === 'asc' ? r : -r;
    });
  }, [rows, view, sort]);

  const setActive = (ids: string[], active: boolean) => {
    setRows((all) => all.map((c) => (ids.includes(c.id) ? { ...c, active } : c)));
    setSelected(new Set());
    toast.success(active ? C.activated : C.deactivated);
  };
  const remove = (ids: string[]) => {
    setRows((all) => all.filter((c) => !ids.includes(c.id)));
    setSelected(new Set());
    if (openId && ids.includes(openId)) setOpenId(null);
    setConfirm(null);
    toast.success(ids.length > 1 ? C.bulkDeleted : C.deleted);
  };
  const exportCsv = (which: 'customers' | 'persons' | 'view') => {
    const esc = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
    const src = which === 'view' ? list : rows;
    const lines = which === 'persons'
      ? [['Display Name', 'Salutation', 'First Name', 'Last Name', 'Email Address', 'Work Phone', 'Mobile'],
        ...src.flatMap((c) => c.contactPersons.map((p) => [c.displayName, p.salutation, p.firstName, p.lastName, p.email, p.workPhone, p.mobile]))]
      : [['Display Name', 'Company Name', 'First Name', 'Last Name', 'Email ID', 'Phone', 'GST Treatment', 'GST Identification Number (GSTIN)', 'Place of Contact', 'Status'],
        ...src.map((c) => [c.displayName, c.company, c.firstName, c.lastName, c.email, c.workPhone, gstTreatmentLabel(c.gstTreatment), c.gstin, c.placeOfSupply, c.active ? 'Active' : 'Inactive'])];
    const url = URL.createObjectURL(new Blob([lines.map((r) => r.map(esc).join(',')).join('\n')], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url; a.download = which === 'persons' ? 'Contact_Persons.csv' : 'Customers.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  /* ── the form ─────────────────────────────────────────────────────────── */
  if (creating || form) {
    const base = form && form.mode !== 'new' ? rows.find((c) => c.id === form.id) : undefined;
    const close = () => { setForm(null); if (creating) onCreateDone(); };
    return (
      <CustomerForm
        title={form?.mode === 'edit' ? C.editCustomer : C.newCustomer}
        initial={form?.mode === 'clone' && base ? { ...base, id: '', displayName: `${base.displayName} (Clone)`, receivables: 0 } : base}
        onCancel={close}
        onSave={(cus) => {
          let id = cus.id;
          if (form?.mode === 'edit') {
            setRows((all) => all.map((c) => (c.id === cus.id ? cus : c)));
            toast.success(C.updated);
          } else {
            id = `cus-${Date.now()}`;
            setRows((all) => [{ ...cus, id, createdOn: '07/12/2026', receivables: 0, unusedCredits: 0 }, ...all]);
            toast.success(C.added);
          }
          setOpenId(id);
          close();
        }}
      />
    );
  }

  const kebabEntries: MenuEntry[] = [
    { id: 'import', label: C.import, icon: glyph(LU_IMPORT), children: [
      { id: 'import-c', label: C.importCustomers, onSelect: () => toast.info('Import opens Books\' import wizard, which is not part of this preview.') },
      { id: 'import-p', label: C.importPersons, onSelect: () => toast.info('Import opens Books\' import wizard, which is not part of this preview.') },
    ] },
    { id: 'export', label: C.export, icon: glyph(LU_EXPORT), children: [
      { id: 'export-c', label: C.exportCustomers, onSelect: () => exportCsv('customers') },
      { id: 'export-p', label: C.exportPersons, onSelect: () => exportCsv('persons') },
      { id: 'export-v', label: C.exportView, onSelect: () => exportCsv('view') },
    ] },
    { separator: true },
    { id: 'prefs', label: C.preferences, icon: glyph(LU_COG), onSelect: () => toast.info('Preferences open Settings → Customers and Vendors.') },
    { id: 'refresh', label: C.refresh, onSelect: () => setSelected(new Set()) },
    { id: 'reset', label: C.resetColumns, onSelect: () => undefined },
  ];

  const views = CUSTOMER_VIEWS;
  const viewLabel = views.find((v) => v.id === view)?.label ?? 'All Customers';
  const changeView = (v: string) => { setView(v); setSelected(new Set()); setViewMenuOpen(false); };

  const bulkActions = [
    { id: 'bulk', label: C.bulkUpdate, onSelect: () => toast.info('Bulk Update opens Books\' field picker, which is not part of this preview.') },
    ...(view !== 'active' ? [{ id: 'active', label: C.markActive, onSelect: () => setActive([...selected], true) }] : []),
    ...(view !== 'inactive' ? [
      { id: 'inactive', label: C.markInactive, onSelect: () => setActive([...selected], false) },
      { id: 'merge', label: C.merge, onSelect: () => toast.info('Merge picks the customer to keep; it is not part of this preview.') },
    ] : []),
    { id: 'delete', label: 'Delete', onSelect: () => setConfirm([...selected]) },
  ];

  const allColumns: TableColumn<Customer>[] = [
    {
      id: 'name', header: 'Name', sortable: true,
      //  The identifying column is the way in. An inactive customer keeps its
      //  link and says so in words — a badge, never a muted colour alone.
      cell: (c) => (
        <Inline gap={3} align="center" grow>
          <Avatar name={c.displayName} />
          <Text as="a" href="#" tone="link" weight="medium" truncate onClick={() => setOpenId(c.id)}>{c.displayName}</Text>
          {!c.active ? <StatusBadge status="inactive">Inactive</StatusBadge> : null}
        </Inline>
      ),
    },
    { id: 'company', header: 'Company Name', sortable: true, cell: (c) => <Text as="span" truncate>{c.company}</Text> },
    { id: 'email', header: 'Email', sortable: true, cell: (c) => <Text as="span" tone="secondary" truncate>{c.email}</Text> },
    { id: 'phone', header: 'Work Phone', cell: (c) => <Text as="span" tone="secondary">{c.workPhone}</Text> },
    {
      id: 'receivables', header: 'Receivables (BCY)', align: 'end', sortable: true,
      cell: (c) => <Text as="span" weight={c.receivables > 0 ? 'medium' : 'regular'} tone={c.receivables > 0 ? 'default' : 'tertiary'}>{formatINR(c.receivables)}</Text>,
    },
    {
      id: 'credits', header: 'Unused Credits (BCY)', align: 'end', sortable: true,
      cell: (c) => <Text as="span" tone={c.unusedCredits > 0 ? 'default' : 'tertiary'}>{formatINR(c.unusedCredits)}</Text>,
    },
  ];
  const byId = new Map(allColumns.map((c) => [c.id, c]));
  const columns = layout.filter((l) => l.visible).map((l) => byId.get(l.id)).filter((c): c is TableColumn<Customer> => Boolean(c));

  const open = openId ? rows.find((c) => c.id === openId) : undefined;

  const listHeader = (
    <PageChrome
      bar={selected.size ? (
        <ActionBar count={selected.size} total={list.length} actions={bulkActions} onClear={() => setSelected(new Set())} />
      ) : undefined}
    >
      <PageHeader
        type="list"
        title={viewLabel}
        views={views}
        onViewChange={changeView}
        viewMenuOpen={viewMenuOpen}
        onViewMenuToggle={() => setViewMenuOpen((o) => !o)}
        cta={{ label: 'New', icon: 'plus', onSelect: onCreate }}
        trailing={[{
          id: 'more', label: 'More actions for Customers', icon: 'more', ref: kebab, expanded: kebabOpen,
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
              label="Customers"
              items={list.map((c) => ({
                id: c.id, name: c.displayName, amount: formatINR(c.receivables),
                meta: [c.company || c.email].filter(Boolean),
                ...(c.active ? {} : { status: 'Inactive', statusVariant: 'inactive' as const }),
              }))}
              activeId={open.id}
              onActivate={setOpenId}
              selection={{ selected, onChange: setSelected }}
              bar={selected.size ? (
                <ActionBar density="compact" count={selected.size} total={list.length} actions={bulkActions}
                  onToggleAll={(all) => setSelected(all ? new Set(list.map((c) => c.id)) : new Set())}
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
          <CustomerDetails
            cus={open}
            onClose={() => setOpenId(null)}
            onEdit={() => setForm({ mode: 'edit', id: open.id })}
            onClone={() => setForm({ mode: 'clone', id: open.id })}
            onToggleActive={() => setActive([open.id], !open.active)}
            onDelete={() => setConfirm([open.id])}
            onNewTxn={(section) => onNavigate?.(section, true)}
          />
        </SplitView>
      ) : (
        <Stack gap={0} className="h-full min-h-0">
          {listHeader}
          {rows.length === 0 ? (
            <Stack gap={0} className="flex-1 min-h-0 overflow-auto">
              <ListIntro title={C.emptyTitle} message={C.emptyMessage} action={{ label: C.emptyAction, onSelect: onCreate }} />
            </Stack>
          ) : (
            <Surface tone="default" pad={0} radius="none" className="flex-1 min-h-0">
              <Table
                caption={`${viewLabel} — ${list.length} records`}
                columns={columns}
                rows={list}
                rowKey={(c) => c.id}
                sort={sort}
                onSortChange={setSort}
                placement="page"
                onConfigure={{ label: 'Rearrange the columns', expanded: configOpen, onSelect: () => setConfigOpen(true) }}
                selection={{ selected, onChange: setSelected, allLabel: `Select all ${list.length} customers`, rowLabel: (c) => `Select ${c.displayName}` }}
                empty={<Text tone="secondary">{C.noData}</Text>}
              />
            </Surface>
          )}
        </Stack>
      )}

      <Menu anchor={kebab} open={kebabOpen} onClose={() => setKebabOpen(false)} align="end" label="More actions for Customers" entries={kebabEntries} />
      <ColumnConfig open={configOpen} onClose={() => setConfigOpen(false)} items={layout} onSave={(next) => { setLayout(next); setConfigOpen(false); }} />

      <Modal
        open={Boolean(confirm)}
        variant="confirm"
        width="sm"
        title="Delete customer"
        icon={<img src="/illustrations/books/caution.svg" alt="" className="size-16 object-contain" />}
        onRequestClose={() => setConfirm(null)}
        primaryAction={{ label: 'Delete', onSelect: () => confirm && remove(confirm) }}
        secondaryAction={{ label: 'Cancel', onSelect: () => setConfirm(null) }}
      >
        <Text size="body">{C.deleteConfirm}</Text>
      </Modal>
    </>
  );
}

/* ── details ───────────────────────────────────────────────────────────────── */

const SECTION = 'text-body-sm font-semibold uppercase tracking-books-eyebrow';

/** A transaction's status, in words, onto StatusBadge's families. */
const TXN_TONE: Record<string, StatusBadgeStatus> = {
  Draft: 'draft', Sent: 'submitted', Accepted: 'accepted', Declined: 'failed', Invoiced: 'success', Expired: 'expired',
  Confirmed: 'in-progress', Closed: 'success', Void: 'void', Overdue: 'overdue', Paid: 'success', 'Partially Paid': 'in-progress',
};

function CustomerDetails({ cus, onClose, onEdit, onClone, onToggleActive, onDelete, onNewTxn }: {
  cus: Customer;
  onClose: () => void;
  onEdit: () => void;
  onClone: () => void;
  onToggleActive: () => void;
  onDelete: () => void;
  onNewTxn: (section: string) => void;
}) {
  const [tab, setTab] = useState('overview');
  const txnRef = useRef<HTMLButtonElement>(null);
  const moreRef = useRef<HTMLButtonElement>(null);
  const [txnOpen, setTxnOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [comments, setComments] = useState<{ text: string; when: string }[]>([]);
  const [draft, setDraft] = useState('');
  const [showOther, setShowOther] = useState(false);

  const quotes = QUOTES.filter((q) => q.customerId === cus.id);
  const orders = SALES_ORDERS.filter((s) => s.customerId === cus.id);
  const invoices = cus.id === 'cus-kaveri'
    ? [{ date: '15/10/2026', number: 'INV-000001', order: '', amount: 11122, balance: 11122, status: 'Overdue' }] : [];

  const section = (title: string, children: React.ReactNode) => (
    <Stack gap={4} className="py-bs-4 border-0 border-b border-solid border-list-rule">
      <Stack gap={0} className="text-txn-head"><Text as="h3" size="inherit" weight="inherit" tone="inherit" className={SECTION}>{title}</Text></Stack>
      {children}
    </Stack>
  );

  const overview = (
    <Inline gap={0} align="stretch" className="min-h-full">
      <Stack gap={0} className="flex-none w-list-column px-10 bg-list-head-band border-0 border-e border-solid border-list-rule">
        <Stack gap={2} className="py-bs-4 border-0 border-b border-solid border-list-rule">
          <Text size="body-lg" weight="semibold">{fullName(cus) || cus.displayName}</Text>
          {cus.email ? <Text size="body" tone="link">{cus.email}</Text> : null}
          {cus.workPhone ? <Text size="body" tone="secondary">{cus.workPhone}</Text> : null}
          {cus.mobile ? <Text size="body" tone="secondary">{cus.mobile}</Text> : null}
        </Stack>
        {section('Address', (
          <Stack gap={4}>
            <Stack gap={1}>
              <Text size="body-sm" tone="secondary">{C.billing}</Text>
              {addressLines(cus.billing).length ? addressLines(cus.billing).map((l) => <Text key={l} size="body">{l}</Text>)
                : <Text size="body" tone="secondary">No Billing Address</Text>}
            </Stack>
            <Stack gap={1}>
              <Text size="body-sm" tone="secondary">{C.shipping}</Text>
              {addressLines(cus.shipping).length ? addressLines(cus.shipping).map((l) => <Text key={l} size="body">{l}</Text>)
                : <Text size="body" tone="secondary">No Shipping Address</Text>}
            </Stack>
          </Stack>
        ))}
        {section(C.otherDetails, (
          <Stack gap={3}>
            <DescriptionList layout="inline" items={[
              { label: C.customerType, value: cus.type === 'business' ? C.business : C.individual },
              { label: 'Default Currency', value: 'INR' },
              ...(showOther ? [
                { label: C.portalStatus, value: cus.portal ? C.portalEnabled : C.portalDisabled },
                { label: C.language, value: cus.language },
                { label: C.gstTreatment, value: gstTreatmentLabel(cus.gstTreatment) },
                ...(cus.gstin ? [{ label: 'GSTIN', value: cus.gstin }] : []),
                { label: C.placeOfSupply, value: placeLabel(cus.placeOfSupply) },
                ...(cus.pan ? [{ label: C.pan, value: cus.pan }] : []),
                { label: C.taxPreference, value: cus.taxPreference === 'taxable' ? C.taxable : C.taxExempt },
              ] : []),
            ]} />
            <Inline>
              <Button emphasis="tertiary" size="sm" onClick={() => setShowOther((v) => !v)}>{showOther ? 'Hide Other Details' : 'View Other Details'}</Button>
            </Inline>
          </Stack>
        ))}
        {section(`${C.contactPersons} (${cus.contactPersons.length})`, cus.contactPersons.length ? (
          <Stack gap={3}>
            {cus.contactPersons.map((p) => (
              <Stack key={p.key} gap={1}>
                <Text size="body" weight="medium">{fullName(p)}</Text>
                {p.email ? <Text size="body-sm" tone="link">{p.email}</Text> : null}
                {p.workPhone ? <Text size="body-sm" tone="secondary">{p.workPhone}</Text> : null}
              </Stack>
            ))}
          </Stack>
        ) : <Text size="body" tone="secondary">No contact persons found.</Text>)}
        {section(C.recordInfo, (
          <DescriptionList layout="inline" items={[
            { label: C.customerId, value: cus.id.replace('cus-', '60034781').slice(0, 14) },
            { label: C.createdOn, value: cus.createdOn },
            { label: C.createdBy, value: 'Jenner Dopeson' },
          ]} />
        ))}
      </Stack>
      <Stack gap={10} className="flex-1 min-w-0 px-10 py-bs-6">
        <Stack gap={1}>
          <Text size="body-sm" tone="secondary">{C.paymentDue}</Text>
          <Text size="body">{paymentTermLabel(cus.paymentTerms)}</Text>
        </Stack>
        <Stack gap={4}>
          <Text as="h3" size="body-lg" weight="medium">{C.receivables}</Text>
          <Table
            caption={C.receivables}
            columns={[
              { id: 'cur', header: 'Currency', cell: () => <Text as="span">INR- Indian Rupee</Text> },
              { id: 'out', header: C.outstanding, align: 'end', cell: () => <Text as="span" weight="medium">{formatINR(cus.receivables)}</Text> },
              { id: 'cred', header: C.unusedCredits, align: 'end', cell: () => <Text as="span">{formatINR(cus.unusedCredits)}</Text> },
            ]}
            rows={[cus]}
            rowKey={(c) => c.id}
          />
        </Stack>
        <Stack gap={4}>
          <Text as="h3" size="body-lg" weight="medium">Activity</Text>
          {[
            ...(invoices.length ? [{ when: '15/10/2026 10:12 AM', what: 'Invoice INV-000001 created for ₹11,122.00', by: 'Jenner Dopeson' }] : []),
            ...quotes.map((q) => ({ when: `${q.date} 11:00 AM`, what: `Quote ${q.number} created`, by: q.salesperson })),
            { when: `${cus.createdOn} 09:30 AM`, what: 'Contact added', by: 'Jenner Dopeson' },
          ].map((a) => (
            <Inline key={a.what} gap={6} align="start" className="pb-bs-3 border-0 border-b border-dashed border-list-rule">
              <Text size="body-sm" tone="secondary" className="flex-none w-field-label">{a.when}</Text>
              <Stack gap={1}>
                <Text size="body">{a.what}</Text>
                <Text size="body-sm" tone="secondary">by {a.by}</Text>
              </Stack>
            </Inline>
          ))}
        </Stack>
      </Stack>
    </Inline>
  );

  type TxnRow = { key: string; cells: string[]; status: string };
  const txnTable = (title: string, rows: TxnRow[], heads: string[]) => (
    <Stack gap={4}>
      <Text as="h3" size="body-lg" weight="medium">{title}</Text>
      {rows.length ? (
        <Table
          caption={title}
          columns={[
            ...heads.map((h, i): TableColumn<TxnRow> => ({
              id: h, header: h, align: i >= heads.length - 2 ? 'end' : 'start',
              cell: (r) => (i === 1
                ? <Text as="span" tone="link" weight="medium">{r.cells[i]}</Text>
                : <Text as="span">{r.cells[i]}</Text>),
            })),
            { id: 'status', header: 'Status', cell: (r) => <StatusBadge status={TXN_TONE[r.status] ?? 'unclassified'}>{r.status}</StatusBadge> },
          ]}
          rows={rows}
          rowKey={(r) => r.key}
        />
      ) : <Text size="body" tone="secondary">There are no {title.toLowerCase()}.</Text>}
    </Stack>
  );

  const total = (lines: Parameters<typeof computeTotals>[0], d: string, a: string) => formatINR(computeTotals(lines, d, a).total);

  return (
    <Stack gap={0} className="flex-1 min-w-0 min-h-0">
      <Inline gap={6} align="center" justify="between" className="px-10 py-bs-4 border-0 border-b border-solid border-list-rule">
        <Text as="h2" size="heading" weight="medium">{cus.displayName}</Text>
        <Inline gap={3} align="center">
          <Button emphasis="secondary" size="sm" onClick={onEdit}>Edit</Button>
          <Button emphasis="secondary" size="sm" icon={glyph(ATTACH)} label="Attachments" />
          <Button ref={txnRef} size="sm" iconRight={caretSm} aria-haspopup="menu" aria-expanded={txnOpen} onClick={() => setTxnOpen((o) => !o)}>
            {C.newTransaction}
          </Button>
          <Button ref={moreRef} emphasis="secondary" size="sm" iconRight={caretSm} aria-haspopup="menu" aria-expanded={moreOpen} onClick={() => setMoreOpen((o) => !o)}>More</Button>
          <Button emphasis="tertiary" intent="neutral" icon={glyph(CLOSE)} label="Close" onClick={onClose} />
        </Inline>
      </Inline>
      <Menu anchor={txnRef} open={txnOpen} onClose={() => setTxnOpen(false)} align="end" label={C.newTransaction} entries={[
        { heading: 'SALES' },
        { id: 'invoice', label: 'Invoice', onSelect: () => onNewTxn('invoices') },
        { id: 'payment', label: 'Customer Payment', onSelect: () => onNewTxn('payments-received') },
        { id: 'quote', label: 'Quote', onSelect: () => onNewTxn('quotes') },
        { id: 'so', label: 'Sales Order', onSelect: () => onNewTxn('sales-orders') },
        { id: 'cn', label: 'Credit Note', onSelect: () => onNewTxn('credit-notes') },
      ]} />
      <Menu anchor={moreRef} open={moreOpen} onClose={() => setMoreOpen(false)} align="end" label="More" entries={[
        { id: 'clone', label: 'Clone', onSelect: onClone },
        { id: 'active', label: cus.active ? 'Mark as Inactive' : 'Mark as Active', onSelect: onToggleActive },
        { separator: true },
        { id: 'delete', label: 'Delete', onSelect: onDelete },
      ]} />
      <Tabs
        items={[{ id: 'overview', label: C.overview }, { id: 'comments', label: C.comments }, { id: 'transactions', label: C.transactions },
          { id: 'mails', label: C.mails }, { id: 'statement', label: C.statement }]}
        size="md"
        labels="plain"
        label={`${cus.displayName} details`}
        value={tab}
        onChange={setTab}
        inset="bleed"
      >
        {tab === 'overview' ? <Stack gap={0} className="-mx-10 -mt-10">{overview}</Stack>
          : tab === 'comments' ? (
            <Stack gap={8} className="max-w-txn-form">
              <Textarea rows={3} value={draft} onChange={(e) => setDraft(e.target.value)} aria-label="Comment" placeholder="Add a comment" />
              <Inline><Button size="sm" disabled={!draft.trim()} onClick={() => { setComments((c) => [{ text: draft.trim(), when: '07/12/2026 10:00 AM' }, ...c]); setDraft(''); }}>{C.addComment}</Button></Inline>
              {comments.length ? comments.map((c) => (
                <Stack key={c.when + c.text} gap={1} className="pb-bs-3 border-0 border-b border-solid border-list-rule">
                  <Text size="body">{c.text}</Text>
                  <Text size="body-sm" tone="secondary">Jenner Dopeson • {c.when}</Text>
                </Stack>
              )) : <Text size="body" tone="secondary">{C.noComments}</Text>}
            </Stack>
          ) : tab === 'transactions' ? (
            <Stack gap={12} className="pb-bs-6">
              {txnTable('Invoices', invoices.map((i) => ({ key: i.number, cells: [i.date, i.number, i.order, formatINR(i.amount), formatINR(i.balance)], status: i.status })),
                ['Date', 'Invoice Number', 'Order Number', 'Amount', 'Balance Due'])}
              {txnTable('Quotes', quotes.map((q) => ({ key: q.id, cells: [q.date, q.number, q.reference, total(q.lines, q.discount, q.adjustment)], status: QUOTE_STATUS[q.status] })),
                ['Date', 'Quote Number', 'Reference Number', 'Amount'])}
              {txnTable('Sales Orders', orders.map((s) => ({ key: s.id, cells: [s.date, s.number, s.reference, total(s.lines, s.discount, s.adjustment)], status: SO_STATUS[s.status] })),
                ['Date', 'Sales Order#', 'Reference Number', 'Amount'])}
            </Stack>
          ) : tab === 'mails' ? (
            <Text size="body" tone="secondary">{C.noMails}</Text>
          ) : (
            <Statement cus={cus} invoices={invoices} />
          )}
      </Tabs>
    </Stack>
  );
}

function Statement({ cus, invoices }: { cus: Customer; invoices: { date: string; number: string; amount: number; balance: number }[] }) {
  const invoiced = invoices.reduce((s, i) => s + i.amount, 0);
  const rows = [
    { key: 'ob', date: '01/12/2026', txn: '***Opening Balance***', details: '', amount: invoiced, payment: 0, balance: invoiced },
  ];
  return (
    <Surface tone="default" border="divider" radius="none" pad={12} className="max-w-doc mx-auto shadow-gs-box">
      <Stack gap={8}>
        <Inline justify="between" align="start">
          <Stack gap={1}>
            <Text size="body-lg" weight="semibold">Meedium</Text>
            <Text size="body-sm" tone="secondary">Tamil Nadu India</Text>
          </Stack>
          <Stack gap={1} align="end">
            <Text as="h3" size="title" weight="regular">Statement of Accounts</Text>
            <Text size="body-sm" tone="secondary">01/12/2026 To 31/12/2026</Text>
          </Stack>
        </Inline>
        <Inline justify="between" align="start">
          <Stack gap={1}>
            <Text size="body-sm" tone="secondary">To</Text>
            <Text size="body" weight="semibold" tone="link">{cus.displayName}</Text>
            {addressLines(cus.billing).map((l) => <Text key={l} size="body-sm" tone="secondary">{l}</Text>)}
          </Stack>
          <Stack gap={0} className="w-1/2">
            <Text size="body" weight="semibold" className="px-5 py-2 bg-list-head-band">Account Summary</Text>
            <DescriptionList layout="inline" items={[
              { label: 'Opening Balance', value: formatINR(invoiced) },
              { label: 'Invoiced Amount', value: formatINR(0) },
              { label: 'Amount Paid', value: formatINR(0) },
              { label: 'Balance Due', value: formatINR(invoiced) },
            ]} className="px-5 py-3" />
          </Stack>
        </Inline>
        <Table
          caption="Statement"
          columns={[
            { id: 'date', header: 'Date', cell: (r) => <Text as="span">{r.date}</Text> },
            { id: 'txn', header: 'Transactions', cell: (r) => <Text as="span">{r.txn}</Text> },
            { id: 'details', header: 'Details', cell: (r) => <Text as="span" tone="secondary">{r.details}</Text> },
            { id: 'amount', header: 'Amount', align: 'end', cell: (r) => <Text as="span">{formatINR(r.amount)}</Text> },
            { id: 'payment', header: 'Payments', align: 'end', cell: (r) => <Text as="span">{formatINR(r.payment)}</Text> },
            { id: 'balance', header: 'Balance', align: 'end', cell: (r) => <Text as="span" weight="medium">{formatINR(r.balance)}</Text> },
          ]}
          rows={rows}
          rowKey={(r) => r.key}
        />
        <Inline justify="end"><Text size="body" weight="semibold">Balance Due {formatINR(invoiced)}</Text></Inline>
      </Stack>
    </Surface>
  );
}

/* ── the form ─────────────────────────────────────────────────────────────── */

const BLANK: Customer = {
  id: '', type: 'business', salutation: '', firstName: '', lastName: '', company: '', displayName: '', email: '',
  workPhone: '', mobile: '', language: 'English', gstTreatment: '', gstin: '', placeOfSupply: '', pan: '',
  taxPreference: 'taxable', currency: 'INR', openingBalance: '', paymentTerms: 'due_on_receipt', portal: false,
  billing: blankAddress(), shipping: blankAddress(), contactPersons: [], remarks: '', receivables: 0, unusedCredits: 0,
  active: true, createdOn: '',
};

type Slot = { id: string; required: boolean; error: boolean; describedBy: string | undefined };

const PERSON_COLUMNS: ProductColumn[] = [
  { id: 'salutation', label: 'Salutation', kind: 'select', options: SALUTATIONS, width: 120, min: 100 },
  { id: 'firstName', label: 'First Name', kind: 'input', width: 150, min: 110 },
  { id: 'lastName', label: 'Last Name', kind: 'input', width: 150, min: 110 },
  { id: 'email', label: 'Email Address', kind: 'input', width: 220, min: 160, flex: true },
  { id: 'workPhone', label: 'Work Phone', kind: 'input', format: 'tel', width: 140, min: 110 },
  { id: 'mobile', label: 'Mobile', kind: 'input', format: 'tel', width: 140, min: 110 },
];
const PERSON_KEYS = ['salutation', 'firstName', 'lastName', 'email', 'workPhone', 'mobile'] as const;
const blankPerson = (): ContactPerson => ({ key: `cp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, salutation: '', firstName: '', lastName: '', email: '', workPhone: '', mobile: '' });

/**
 * THE CUSTOMER FORM — Books' New / Edit Customer (contacts/new.hbs →
 * Common::Contacts::ContactDetailsForm), composed the ZF canon way: `PageHeader
 * type="create"`, `CreatePage` and its fixed Save / Cancel footer, `FormSection`s
 * of `FormRow`s, the canon `Tabs` for Other Details / Address / Contact Persons
 * / Custom Fields / Reporting Tags / Remarks, and the contact persons as rows
 * being written — the canon `ProductTable`.
 */
function CustomerForm({ title, initial, onCancel, onSave }: {
  title: string;
  initial?: Customer;
  onCancel: () => void;
  onSave: (c: Customer) => void;
}) {
  const [c, setC] = useState<Customer>(initial ?? BLANK);
  const [tab, setTab] = useState('other');
  const [errors, setErrors] = useState<Record<string, string>>({});
  //  Books suggests the display name from the company and the person's name
  //  until the user writes one of their own.
  const [autoName, setAutoName] = useState(!initial?.displayName);
  const set = (patch: Partial<Customer>) => setC((cur) => {
    const next = { ...cur, ...patch };
    if (autoName && ('company' in patch || 'firstName' in patch || 'lastName' in patch || 'salutation' in patch)) {
      next.displayName = next.company || fullName(next);
    }
    return next;
  });
  const setAddr = (which: 'billing' | 'shipping', patch: Partial<Address>) => setC((cur) => ({ ...cur, [which]: { ...cur[which], ...patch } }));

  const save = () => {
    const e: Record<string, string> = {};
    if (!c.displayName.trim()) e.displayName = C.nameEmpty;
    if (c.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email)) e.email = C.emailInvalid;
    if (c.gstTreatment && needsGstin(c.gstTreatment) && !c.gstin.trim()) e.gstin = C.gstinEmpty;
    if (c.gstTreatment && c.gstTreatment !== 'overseas' && !c.placeOfSupply) e.pos = C.posEmpty;
    if (c.contactPersons.some((p) => p.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email))) e.person = C.personEmail;
    setErrors(e);
    if (Object.keys(e).length) {
      if (e.gstin || e.pos) setTab('other');
      else if (e.person) setTab('persons');
      return;
    }
    onSave({ ...c, displayName: c.displayName.trim() });
  };

  const input = (value: string, onChange: (v: string) => void, extra: Partial<Parameters<typeof InputField>[0]> = {}) =>
    ({ id, required, error, describedBy }: Slot) => (
      <InputField id={id} value={value} required={required} aria-required={required || undefined} error={error}
        aria-describedby={describedBy} onChange={(ev) => onChange(ev.target.value)} {...extra} />
    );

  const addressRows = (which: 'billing' | 'shipping') => {
    const a = c[which];
    return (
      <>
        {/* Both headings take the small button's height, so the shipping column's
            "Copy billing address" does not push its rows below the billing ones. */}
        <Inline gap={4} align="center" justify="between" className="h-button-sm">
          <Text as="h3" size="body-lg" weight="medium">{which === 'billing' ? C.billing : C.shipping}</Text>
          {which === 'shipping' ? (
            <Button emphasis="tertiary" size="sm" onClick={() => setC((cur) => ({ ...cur, shipping: { ...cur.billing } }))}>{C.copyBilling}</Button>
          ) : null}
        </Inline>
        {([['attention', C.attention], ['country', C.country], ['street1', C.street1], ['street2', C.street2], ['city', C.city],
          ['state', C.state], ['pin', C.pin], ['phone', 'Phone'], ['fax', C.fax]] as const).map(([k, label]) => (
          <FormRow key={k} label={label}>
            {k === 'street1' || k === 'street2'
              ? ({ id }) => <Textarea id={id} rows={2} value={a[k]} onChange={(ev) => setAddr(which, { [k]: ev.target.value })} />
              : input(a[k], (v) => setAddr(which, { [k]: v }), k === 'pin' ? { format: 'numeric' } : k === 'phone' || k === 'fax' ? { format: 'tel' } : {})}
          </FormRow>
        ))}
      </>
    );
  };

  const personRows: ProductRow[] = c.contactPersons.map((p) => ({
    id: p.key, kind: 'item', values: Object.fromEntries(PERSON_KEYS.map((k) => [k, p[k]])),
  }));

  return (
    <Stack gap={0} className="h-full min-h-0">
      <PageHeader type="create" title={title} trailing={[{ id: 'close', label: 'Close', icon: 'close', onSelect: onCancel }]} />
      <CreatePage
        reserveEndLane
        footer={(
          <>
            <Button onClick={save}>Save</Button>
            <Button emphasis="secondary" onClick={onCancel}>Cancel</Button>
          </>
        )}
      >
        <Stack gap={0}>
          {Object.keys(errors).length ? (
            <Banner tone="danger" className="mb-12">
              <Stack gap={1}>{Object.values(errors).map((m) => <Text key={m} as="span" size="body" tone="inherit">{m}</Text>)}</Stack>
            </Banner>
          ) : null}

          <FormSection dividerGap="tight">
            <FormRow label={C.customerType}>
              {() => (
                <RadioGroup label={C.customerType} hideLabel layout="inline" value={c.type} onChange={(v) => set({ type: v as Customer['type'] })}
                  options={[{ value: 'business', label: C.business }, { value: 'individual', label: C.individual }]} />
              )}
            </FormRow>
            <FormRow label={C.primaryContact}>
              {({ id }) => (
                <Inline gap={3} className="w-full">
                  <Stack gap={0} className="flex-none w-field-label">
                    <Select id={id} options={SALUTATIONS} value={c.salutation} placeholder={C.salutation} ariaLabel={C.salutation}
                      onChange={(v) => set({ salutation: v })} />
                  </Stack>
                  <InputField value={c.firstName} placeholder={C.firstName} aria-label={C.firstName} onChange={(ev) => set({ firstName: ev.target.value })} />
                  <InputField value={c.lastName} placeholder={C.lastName} aria-label={C.lastName} onChange={(ev) => set({ lastName: ev.target.value })} />
                </Inline>
              )}
            </FormRow>
            <FormRow label={C.company}>{input(c.company, (v) => set({ company: v }))}</FormRow>
            <FormRow label={C.displayName} required error={errors.displayName}>
              {input(c.displayName, (v) => { setAutoName(false); setC((cur) => ({ ...cur, displayName: v })); }, { placeholder: 'Select or type to add', title: C.displayNameHelp })}
            </FormRow>
            <FormRow label={C.email} error={errors.email}>{input(c.email, (v) => set({ email: v }), { type: 'email' })}</FormRow>
            <FormRow label={C.phone}>
              {({ id }) => (
                <Inline gap={3} className="w-full">
                  <InputField id={id} format="tel" value={c.workPhone} placeholder={C.workPhone} aria-label={C.workPhone} onChange={(ev) => set({ workPhone: ev.target.value })} />
                  <InputField format="tel" value={c.mobile} placeholder={C.mobile} aria-label={C.mobile} onChange={(ev) => set({ mobile: ev.target.value })} />
                </Inline>
              )}
            </FormRow>
            <FormRow label={C.language}>
              {({ id }) => <Select id={id} value={c.language} options={LANGUAGES} onChange={(v) => set({ language: v })} />}
            </FormRow>
          </FormSection>

          <Tabs
            items={[{ id: 'other', label: C.otherDetails }, { id: 'address', label: C.address }, { id: 'persons', label: C.contactPersons },
              { id: 'custom', label: C.customFields }, { id: 'tags', label: C.reportingTags }, { id: 'remarks', label: C.remarks }]}
            size="md"
            labels="plain"
            label="Customer details"
            value={tab}
            onChange={setTab}
            inset="none"
          >
            {/* `pt-12` — the tab strip and the first row get the same 24 as
                every row gets from the one above it. */}
            {tab === 'other' ? (
              <FormSection last className="pt-12">
                <FormRow label={C.gstTreatment} required>
                  {({ id, required }) => (
                    <Select id={id} required={required} value={c.gstTreatment} placeholder="Select a GST treatment"
                      options={GST_TREATMENTS.map((g) => ({ value: g.value, label: g.label }))} onChange={(v) => set({ gstTreatment: v })} />
                  )}
                </FormRow>
                {c.gstTreatment && needsGstin(c.gstTreatment) ? (
                  <FormRow label={C.gstin} required error={errors.gstin}>
                    {input(c.gstin, (v) => set({ gstin: v.toUpperCase() }), { maxLength: 15, title: 'GST Identification Number or Unique Identification Number' })}
                  </FormRow>
                ) : null}
                {c.gstTreatment !== 'overseas' ? (
                  <FormRow label={C.placeOfSupply} required error={errors.pos}>
                    {({ id, required, error, describedBy }) => (
                      <Select id={id} required={required} error={error} ariaDescribedBy={describedBy} value={c.placeOfSupply}
                        placeholder="Select a state" options={PLACE_OPTIONS} onChange={(v) => set({ placeOfSupply: v })} />
                    )}
                  </FormRow>
                ) : null}
                <FormRow label={C.pan}>{input(c.pan, (v) => set({ pan: v.toUpperCase() }), { maxLength: 10 })}</FormRow>
                <FormRow label={C.taxPreference} required>
                  {() => (
                    <RadioGroup label={C.taxPreference} hideLabel layout="inline" value={c.taxPreference}
                      onChange={(v) => set({ taxPreference: v as Customer['taxPreference'] })}
                      options={[{ value: 'taxable', label: C.taxable }, { value: 'exempt', label: C.taxExempt }]} />
                  )}
                </FormRow>
                <FormRow label={C.currency}>{input(C.currencyValue, () => undefined, { disabled: true })}</FormRow>
                <FormRow label={C.openingBalance}>
                  {input(c.openingBalance, (v) => set({ openingBalance: v }), { format: 'decimal', suffix: 'INR', 'aria-label': `${C.openingBalance}, INR` })}
                </FormRow>
                <FormRow label={C.paymentTerms}>
                  {({ id }) => <Select id={id} value={c.paymentTerms} options={PAYMENT_TERMS} onChange={(v) => set({ paymentTerms: v })} />}
                </FormRow>
                <FormRow label={C.enablePortal}>
                  {() => <Checkbox label={C.enablePortalHelp} selection={c.portal ? 'checked' : 'unchecked'} onSelectionChange={(v) => set({ portal: v === 'checked' })} />}
                </FormRow>
                <FormRow label={C.documents}>
                  {() => (
                    <Stack gap={2}>
                      <Inline><Button emphasis="secondary" size="sm" icon={glyph(IMPORT_STATEMENT)}>{C.uploadFile}</Button></Inline>
                      <Text size="body-sm" tone="secondary">{C.uploadHelp}</Text>
                    </Stack>
                  )}
                </FormRow>
              </FormSection>
            ) : tab === 'address' ? (
              <FormSection last className="pt-12" trailing={addressRows('shipping')}>
                {addressRows('billing')}
              </FormSection>
            ) : tab === 'persons' ? (
              <Stack gap={0} className="pt-12">
              <ProductTable
                title={C.contactPersons}
                columns={PERSON_COLUMNS}
                rows={personRows}
                onRowsChange={(next) => set({
                  contactPersons: next.filter((r) => r.kind === 'item').map((r) => ({
                    key: r.id,
                    ...Object.fromEntries(PERSON_KEYS.map((k) => [k, r.values?.[k] ?? ''])),
                  }) as ContactPerson),
                })}
                onAddRow={() => set({ contactPersons: [...c.contactPersons, blankPerson()] })}
              />
              </Stack>
            ) : tab === 'custom' ? (
              <Text size="body" tone="secondary" className="block pt-12">{C.noCustomFields}</Text>
            ) : tab === 'tags' ? (
              <Text size="body" tone="secondary" className="block pt-12 whitespace-pre-line">{C.noTags}</Text>
            ) : (
              <FormSection
                last
                className="pt-12"
                full={(
                  <FormRow label={C.remarks} span="full">
                    {({ id }) => (
                      <Stack gap={2}>
                        <Textarea id={id} rows={4} value={c.remarks} onChange={(ev) => set({ remarks: ev.target.value })} />
                        <Text size="body-sm" tone="secondary">{C.remarksHelp}</Text>
                      </Stack>
                    )}
                  </FormRow>
                )}
              >
                {null}
              </FormSection>
            )}
          </Tabs>
        </Stack>
      </CreatePage>
    </Stack>
  );
}
