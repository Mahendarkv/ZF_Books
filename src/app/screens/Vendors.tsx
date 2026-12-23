import { useMemo, useRef, useState } from 'react';
import {
  Avatar, Banner, Button, Checkbox, CreatePage, DescriptionList, FormRow, FormSection, Inline, InputField, ListIntro, Menu,
  Modal, PageHeader, ProductTable, Select, Stack, StatusBadge, Surface, Table, Tabs, Text, Textarea, useToast,
} from '@canon';
import type { MenuEntry, TableSort } from '@canon';
import {
  CUSTOMER_COPY as C, GST_TREATMENTS, LANGUAGES, PAYMENT_TERMS, PLACE_OPTIONS, SALUTATIONS,
  blankAddress, gstTreatmentLabel, needsGstin, paymentTermLabel, placeLabel,
} from '../data/customers';
import type { Address, ContactPerson } from '../data/customers';
import { TDS_SECTIONS, VENDORS, VENDOR_COPY as V, VENDOR_VIEWS } from '../data/vendors';
import { BILL_STATUS_TEXT } from '../data/bills';
import { billStatus, billTotals, usePayables } from './usePayables';
import type { BankAccount, Vendor } from '../data/vendors';
import { PURCHASE_ORDERS, PO_STATUS } from '../data/purchaseorders';
import { EXPENSES, EXPENSE_STATUS } from '../data/expenses';
import { computeTotals } from '../data/sales-txn';
import { formatINR } from '../data/home';
import { PurchaseListPage } from './purchaseList';
import type { PurchaseColumn } from './purchaseList';
import { sortRows } from './purchaseSort';
import {
  AC_DOWN, ATTACH, CLOSE, LU_COG, LU_EXPORT, LU_IMPORT,
} from '../data/books-glyphs';

/**
 * VENDORS — Books' Purchases → Vendors (zohobooks_web templates/contacts/*
 * with contact_type "vendor": list.hbs, list/details.hbs + details/*, new.hbs →
 * Common::Contacts::ContactDetailsForm), the twin of Customers, from @canon:
 *  · the list: "All Vendors ⌄" (Books' views, MSME Registered Vendors among
 *    them), "+ New", the ⋯ menu (Import ▸ Import Vendors / Import Contact Persons
 *    / Import Vendor Bank Details, Export ▸ …, Preferences, Refresh List, Reset
 *    Column Width), Name · Company Name · Email · Work Phone · Payables (BCY) ·
 *    Unused Credits (BCY); bulk Bulk Update / Mark as Active / Mark as Inactive /
 *    Merge / Delete; Books' intro when there is nothing to list;
 *  · a record beside the 360 list: Edit, the attachments clip, New Transaction ▾
 *    (Bill, Bill Payment, Purchase Order, Expense, Vendor Credits), More ▾, and
 *    Overview / Comments / Transactions / Mails / Statement — the left pane holds
 *    the contact card, Address, Other Details, Contact Persons, Bank Details and
 *    Record Info, the right the payment due period and the Payables table;
 *  · the form: Primary Contact, Company Name, Vendor Display Name, Email, Phone,
 *    Vendor Language, then Other Details (GST Treatment, GSTIN, Source of Supply,
 *    PAN, MSME Registered?, Currency, Opening Balance, Payment Terms, TDS, portal,
 *    Documents) / Address / Contact Persons / Bank Details / Custom Fields /
 *    Reporting Tags / Remarks; Save / Cancel.
 */

const glyph = (node: React.ReactNode) => <Stack gap={0} className="size-full">{node}</Stack>;
const caret = <Stack gap={0} className="size-full p-1 box-border">{AC_DOWN}</Stack>;
const caretSm = <Stack gap={0} className="size-icon-xs">{caret}</Stack>;
const fullName = (c: Pick<Vendor, 'salutation' | 'firstName' | 'lastName'>) => [c.salutation, c.firstName, c.lastName].filter(Boolean).join(' ');
const addressLines = (a: Address) => [a.attention, a.street1, a.street2, [a.city, a.state, a.pin].filter(Boolean).join(' '), a.city || a.state ? a.country : '', a.phone ? `Phone: ${a.phone}` : '', a.fax ? `Fax: ${a.fax}` : ''].filter(Boolean);
const mask = (n: string) => (n.length > 4 ? `XXXXXXXX${n.slice(-4)}` : n);
const soon = 'opens Books\' import wizard, which is not part of this preview.';

type FormState = { mode: 'new' } | { mode: 'edit'; id: string } | { mode: 'clone'; id: string } | null;

interface Props {
  creating: boolean;
  onCreate: () => void;
  onCreateDone: () => void;
  onNavigate?: (section: string, create?: boolean) => void;
}

export function Vendors({ creating, onCreate, onCreateDone, onNavigate }: Props) {
  const toast = useToast();
  const [rows, setRows] = useState<Vendor[]>(VENDORS);
  const [view, setView] = useState('all');
  const [sort, setSort] = useState<TableSort>({ columnId: 'name', direction: 'asc' });
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [openId, setOpenId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(null);
  const [confirm, setConfirm] = useState<string[] | null>(null);

  const list = useMemo(() => {
    const filtered = rows.filter((v) => {
      switch (view) {
        case 'active': return v.active;
        case 'inactive': return !v.active;
        case 'crm': case 'duplicate': return false;
        case 'msme': return v.msme;
        case 'portal-enabled': return v.portal;
        case 'portal-disabled': return !v.portal;
        default: return true;
      }
    });
    return sortRows(filtered, sort, (v, col) => ({
      name: v.displayName, company: v.company, email: v.email, status: v.active ? 'a' : 'i', payables: v.payables, credits: v.unusedCredits,
    }[col] ?? v.displayName));
  }, [rows, view, sort]);

  const setActive = (ids: string[], active: boolean) => {
    setRows((all) => all.map((v) => (ids.includes(v.id) ? { ...v, active } : v)));
    setSelected(new Set());
    toast.success(active ? 'The selected vendors have been marked as active.' : 'The selected vendors have been marked as inactive.');
  };
  const remove = (ids: string[]) => {
    setRows((all) => all.filter((v) => !ids.includes(v.id)));
    setSelected(new Set());
    if (openId && ids.includes(openId)) setOpenId(null);
    setConfirm(null);
    toast.success(ids.length > 1 ? V.bulkDeleted : V.deleted);
  };
  const exportCsv = (which: 'vendors' | 'persons' | 'view') => {
    const esc = (s: string) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
    const src = which === 'view' ? list : rows;
    const lines = which === 'persons'
      ? [['Display Name', 'Salutation', 'First Name', 'Last Name', 'Email Address', 'Work Phone', 'Mobile'],
        ...src.flatMap((v) => v.contactPersons.map((p) => [v.displayName, p.salutation, p.firstName, p.lastName, p.email, p.workPhone, p.mobile]))]
      : [['Display Name', 'Company Name', 'First Name', 'Last Name', 'Email ID', 'Phone', 'GST Treatment', 'GST Identification Number (GSTIN)', 'Source of Supply', 'MSME/Udyam Registered', 'Status'],
        ...src.map((v) => [v.displayName, v.company, v.firstName, v.lastName, v.email, v.workPhone, gstTreatmentLabel(v.gstTreatment), v.gstin, v.sourceOfSupply, v.msme ? 'true' : 'false', v.active ? 'Active' : 'Inactive'])];
    const url = URL.createObjectURL(new Blob([lines.map((r) => r.map(esc).join(',')).join('\n')], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url; a.download = which === 'persons' ? 'Contact_Persons.csv' : 'Vendors.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  /* ── the form ─────────────────────────────────────────────────────────── */
  if (creating || form) {
    const base = form && form.mode !== 'new' ? rows.find((v) => v.id === form.id) : undefined;
    const close = () => { setForm(null); if (creating) onCreateDone(); };
    return (
      <VendorForm
        title={form?.mode === 'edit' ? V.editVendor : V.newVendor}
        initial={form?.mode === 'clone' && base ? { ...base, id: '', displayName: `${base.displayName} (Clone)`, payables: 0, unusedCredits: 0 } : base}
        onCancel={close}
        onSave={(ven) => {
          let id = ven.id;
          if (form?.mode === 'edit') {
            setRows((all) => all.map((v) => (v.id === ven.id ? ven : v)));
            toast.success(V.updated);
          } else {
            id = `ven-${Date.now()}`;
            setRows((all) => [{ ...ven, id, createdOn: '07/12/2026', payables: 0, unusedCredits: 0 }, ...all]);
            toast.success(V.added);
          }
          setOpenId(id);
          close();
        }}
      />
    );
  }

  const kebabEntries: MenuEntry[] = [
    { id: 'import', label: C.import, icon: glyph(LU_IMPORT), children: [
      { id: 'import-v', label: V.importVendors, onSelect: () => toast.info(`Import ${soon}`) },
      { id: 'import-p', label: C.importPersons, onSelect: () => toast.info(`Import ${soon}`) },
      { id: 'import-b', label: 'Import Vendor Bank Details', onSelect: () => toast.info(`Import ${soon}`) },
    ] },
    { id: 'export', label: C.export, icon: glyph(LU_EXPORT), children: [
      { id: 'export-v', label: V.exportVendors, onSelect: () => exportCsv('vendors') },
      { id: 'export-p', label: C.exportPersons, onSelect: () => exportCsv('persons') },
      { id: 'export-cv', label: C.exportView, onSelect: () => exportCsv('view') },
    ] },
    { separator: true },
    { id: 'prefs', label: C.preferences, icon: glyph(LU_COG), onSelect: () => toast.info('Preferences open Settings → Customers and Vendors.') },
    { id: 'refresh', label: C.refresh, onSelect: () => setSelected(new Set()) },
    { id: 'reset', label: C.resetColumns, onSelect: () => undefined },
  ];

  const columns: PurchaseColumn<Vendor>[] = [
    {
      id: 'name', header: 'Name', sortable: true, locked: true,
      cell: (v) => (
        <Inline gap={3} align="center" grow>
          <Avatar name={v.displayName} />
          <Text as="a" href="#" tone="link" weight="medium" truncate onClick={() => setOpenId(v.id)}>{v.displayName}</Text>
        </Inline>
      ),
    },
    { id: 'company', header: 'Company Name', sortable: true, cell: (v) => <Text as="span" truncate>{v.company}</Text> },
    { id: 'email', header: 'Email', sortable: true, cell: (v) => <Text as="span" tone="secondary" truncate>{v.email}</Text> },
    { id: 'phone', header: 'Work Phone', cell: (v) => <Text as="span" tone="secondary">{v.workPhone}</Text> },
    { id: 'status', header: 'Status', sortable: true, cell: (v) => <StatusBadge status={v.active ? 'success' : 'inactive'}>{v.active ? 'Active' : 'Inactive'}</StatusBadge> },
    {
      id: 'payables', header: 'Payables (BCY)', align: 'end', sortable: true,
      cell: (v) => <Text as="span" weight={v.payables > 0 ? 'medium' : 'regular'} tone={v.payables > 0 ? 'default' : 'tertiary'}>{formatINR(v.payables)}</Text>,
    },
    {
      id: 'credits', header: 'Unused Credits (BCY)', align: 'end', sortable: true,
      cell: (v) => <Text as="span" tone={v.unusedCredits > 0 ? 'default' : 'tertiary'}>{formatINR(v.unusedCredits)}</Text>,
    },
  ];

  const open = openId ? rows.find((v) => v.id === openId) : undefined;

  return (
    <>
      <PurchaseListPage
        caption="Vendors"
        views={VENDOR_VIEWS}
        view={view}
        onViewChange={(v) => { setView(v); setSelected(new Set()); }}
        onCreate={onCreate}
        more={kebabEntries}
        columns={columns}
        rows={list}
        rowKey={(v) => v.id}
        sort={sort}
        onSortChange={setSort}
        selected={selected}
        onSelectedChange={setSelected}
        allLabel={`Select all ${list.length} vendors`}
        rowLabel={(v) => `Select ${v.displayName}`}
        bulk={{
          primary: { id: 'bulk', label: C.bulkUpdate, onSelect: () => toast.info('Bulk Update opens Books\' field picker, which is not part of this preview.') },
          actions: [
            ...(view !== 'active' ? [{ id: 'active', label: C.markActive, onSelect: () => setActive([...selected], true) }] : []),
            ...(view !== 'inactive' ? [
              { id: 'inactive', label: C.markInactive, onSelect: () => setActive([...selected], false) },
              { id: 'merge', label: C.merge, onSelect: () => toast.info('Merge picks the vendor to keep; it is not part of this preview.') },
            ] : []),
            { id: 'delete', label: 'Delete', onSelect: () => setConfirm([...selected]) },
          ],
        }}
        empty={<Text tone="secondary">{V.noData}</Text>}
        intro={rows.length === 0
          ? <ListIntro title={V.emptyTitle} message={V.emptyMessage} action={{ label: V.emptyAction, onSelect: onCreate }} />
          : undefined}
        open={open ? {
          id: open.id,
          onActivate: setOpenId,
          item: (v) => ({
            id: v.id, name: v.displayName, amount: formatINR(v.payables), meta: [v.company || v.email].filter(Boolean),
            ...(v.active ? {} : { status: 'Inactive', statusVariant: 'inactive' as const }),
          }),
          record: (
            <VendorDetails
              ven={open}
              index={rows.indexOf(open)}
              onClose={() => setOpenId(null)}
              onEdit={() => setForm({ mode: 'edit', id: open.id })}
              onClone={() => setForm({ mode: 'clone', id: open.id })}
              onToggleActive={() => setActive([open.id], !open.active)}
              onDelete={() => setConfirm([open.id])}
              onNewTxn={(section) => onNavigate?.(section, true)}
            />
          ),
        } : undefined}
      />


      <Modal
        open={Boolean(confirm)}
        variant="confirm"
        width="sm"
        title="Delete vendor"
        icon={<img src="/illustrations/books/caution.svg" alt="" className="size-16 object-contain" />}
        onRequestClose={() => setConfirm(null)}
        primaryAction={{ label: 'Delete', onSelect: () => confirm && remove(confirm) }}
        secondaryAction={{ label: 'Cancel', onSelect: () => setConfirm(null) }}
      >
        <Text size="body">{V.deleteConfirm}</Text>
      </Modal>
    </>
  );
}

/* ── details ───────────────────────────────────────────────────────────────── */

const SECTION = 'text-body-sm font-semibold uppercase tracking-books-eyebrow';

function VendorDetails({ ven, index, onClose, onEdit, onClone, onToggleActive, onDelete, onNewTxn }: {
  ven: Vendor;
  index: number;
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

  const orders = PURCHASE_ORDERS.filter((p) => p.vendorId === ven.id);
  const expenses = EXPENSES.filter((e) => e.vendorId === ven.id);
  //  The vendor's bills come from the shared payables store (usePayables), so a
  //  bill recorded or paid in Bills shows here with its live status.
  const payables = usePayables();
  const vendorBills = payables.bills.filter((b) => b.vendorId === ven.id);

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
          <Text size="body-lg" weight="semibold">{fullName(ven) || ven.displayName}</Text>
          {ven.email ? <Text size="body" tone="link">{ven.email}</Text> : null}
          {ven.workPhone ? <Text size="body" tone="secondary">{ven.workPhone}</Text> : null}
          {ven.mobile ? <Text size="body" tone="secondary">{ven.mobile}</Text> : null}
        </Stack>
        {section('Address', (
          <Stack gap={4}>
            <Stack gap={1}>
              <Text size="body-sm" tone="secondary">{C.billing}</Text>
              {addressLines(ven.billing).length ? addressLines(ven.billing).map((l) => <Text key={l} size="body">{l}</Text>)
                : <Text size="body" tone="secondary">No Billing Address</Text>}
            </Stack>
            <Stack gap={1}>
              <Text size="body-sm" tone="secondary">{C.shipping}</Text>
              {addressLines(ven.shipping).length ? addressLines(ven.shipping).map((l) => <Text key={l} size="body">{l}</Text>)
                : <Text size="body" tone="secondary">No Shipping Address</Text>}
            </Stack>
          </Stack>
        ))}
        {section(C.otherDetails, (
          <Stack gap={3}>
            <DescriptionList layout="inline" items={[
              { label: 'Default Currency', value: 'INR' },
              { label: V.msme, value: ven.msme ? 'Yes' : 'No' },
              ...(showOther ? [
                { label: C.portalStatus, value: ven.portal ? C.portalEnabled : C.portalDisabled },
                { label: V.language, value: ven.language },
                { label: C.gstTreatment, value: gstTreatmentLabel(ven.gstTreatment) },
                ...(ven.gstin ? [{ label: 'GSTIN', value: ven.gstin }] : []),
                ...(ven.sourceOfSupply ? [{ label: V.sourceOfSupply, value: placeLabel(ven.sourceOfSupply) }] : []),
                ...(ven.pan ? [{ label: C.pan, value: ven.pan }] : []),
                ...(ven.tds ? [{ label: V.tds, value: TDS_SECTIONS.find((t) => t.value === ven.tds)?.label ?? ven.tds }] : []),
              ] : []),
            ]} />
            <Inline>
              <Button emphasis="tertiary" size="sm" onClick={() => setShowOther((v) => !v)}>{showOther ? 'Hide Other Details' : 'View Other Details'}</Button>
            </Inline>
          </Stack>
        ))}
        {section(`${C.contactPersons} (${ven.contactPersons.length})`, ven.contactPersons.length ? (
          <Stack gap={3}>
            {ven.contactPersons.map((p) => (
              <Stack key={p.key} gap={1}>
                <Text size="body" weight="medium">{fullName(p)}</Text>
                {p.email ? <Text size="body-sm" tone="link">{p.email}</Text> : null}
                {p.workPhone ? <Text size="body-sm" tone="secondary">{p.workPhone}</Text> : null}
              </Stack>
            ))}
          </Stack>
        ) : <Text size="body" tone="secondary">No contact persons found.</Text>)}
        {section(`${V.bankDetails} (${ven.bankAccounts.length})`, ven.bankAccounts.length ? (
          <Stack gap={3}>
            {ven.bankAccounts.map((b) => (
              <Stack key={b.key} gap={1}>
                <Text size="body" weight="medium">{b.bank}</Text>
                <Text size="body-sm" tone="secondary">{mask(b.account)}</Text>
                <Text size="body-sm" tone="secondary">{V.ifsc}: {b.ifsc}</Text>
              </Stack>
            ))}
          </Stack>
        ) : <Text size="body" tone="secondary">No bank accounts added.</Text>)}
        {section(C.recordInfo, (
          <DescriptionList layout="inline" items={[
            { label: V.vendorId, value: `600347810000${String(4100 + index * 7)}` },
            { label: C.createdOn, value: ven.createdOn },
            { label: C.createdBy, value: 'Jenner Dopeson' },
          ]} />
        ))}
      </Stack>
      <Stack gap={10} className="flex-1 min-w-0 px-10 py-bs-6">
        <Stack gap={1}>
          <Text size="body-sm" tone="secondary">{C.paymentDue}</Text>
          <Text size="body">{paymentTermLabel(ven.paymentTerms)}</Text>
        </Stack>
        <Stack gap={4}>
          <Text as="h3" size="body-lg" weight="medium">{V.payables}</Text>
          <Table
            caption={V.payables}
            columns={[
              { id: 'cur', header: 'Currency', cell: () => 'INR- Indian Rupee' },
              { id: 'out', header: V.outstanding, align: 'end', cell: () => formatINR(ven.payables) },
              { id: 'cred', header: C.unusedCredits, align: 'end', cell: () => formatINR(ven.unusedCredits) },
            ]}
            rows={[ven]}
            rowKey={(v) => v.id}
          />
        </Stack>
        <Stack gap={4}>
          <Text as="h3" size="body-lg" weight="medium">Activity</Text>
          {[
            ...orders.map((p) => ({ when: `${p.date} 11:00 AM`, what: `Purchase Order ${p.number} created`, by: 'Jenner Dopeson' })),
            { when: `${ven.createdOn} 09:30 AM`, what: 'Contact added', by: 'Jenner Dopeson' },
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

  const txnTable = (title: string, rows: { key: string; cells: string[]; status: string }[], heads: string[]) => (
    <Stack gap={4}>
      <Text as="h3" size="body-lg" weight="medium">{title}</Text>
      {rows.length ? (
        <Table
          caption={title}
          columns={[
            ...heads.map((h, i) => ({ id: h, header: h, align: (i === heads.length - 1 ? 'end' : 'start') as 'start' | 'end', cell: (r: { cells: string[] }) => r.cells[i] })),
            { id: 'status', header: 'Status', cell: (r: { status: string }) => r.status },
          ]}
          rows={rows}
          rowKey={(r) => r.key}
        />
      ) : <Text size="body" tone="secondary">There are no {title.toLowerCase()}.</Text>}
    </Stack>
  );

  return (
    <Stack gap={0} className="flex-1 min-w-0 min-h-0">
      <Inline gap={6} align="center" justify="between" className="px-10 py-bs-4 border-0 border-b border-solid border-list-rule">
        <Text as="h2" size="heading" weight="medium">{ven.displayName}</Text>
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
        { heading: 'PURCHASES' },
        { id: 'bill', label: 'Bill', onSelect: () => onNewTxn('bills') },
        { id: 'payment', label: 'Bill Payment', onSelect: () => onNewTxn('payments-made') },
        { id: 'po', label: 'Purchase Order', onSelect: () => onNewTxn('purchase-orders') },
        { id: 'expense', label: 'Expense', onSelect: () => onNewTxn('expenses') },
        { id: 'vc', label: 'Vendor Credits', onSelect: () => onNewTxn('vendor-credits') },
      ]} />
      <Menu anchor={moreRef} open={moreOpen} onClose={() => setMoreOpen(false)} align="end" label="More" entries={[
        { id: 'clone', label: 'Clone', onSelect: onClone },
        { id: 'active', label: ven.active ? 'Mark as Inactive' : 'Mark as Active', onSelect: onToggleActive },
        { separator: true },
        { id: 'delete', label: 'Delete', onSelect: onDelete },
      ]} />
      <Tabs
        items={[{ id: 'overview', label: C.overview }, { id: 'comments', label: C.comments }, { id: 'transactions', label: C.transactions },
          { id: 'mails', label: C.mails }, { id: 'statement', label: C.statement }]}
        size="md"
        labels="plain"
        label={`${ven.displayName} details`}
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
              {txnTable('Bills', vendorBills.map((bl) => ({
                key: bl.id, cells: [bl.date, bl.number, bl.orderNumber, formatINR(billTotals(bl).total)],
                status: BILL_STATUS_TEXT[billStatus(payables, bl)],
              })), ['Date', 'Bill#', 'Order Number', 'Amount'])}
              {txnTable('Purchase Orders', orders.map((p) => ({
                key: p.id, cells: [p.date, p.number, p.reference, formatINR(computeTotals(p.lines, p.discount, p.adjustment).total)], status: PO_STATUS[p.status],
              })), ['Date', 'Purchase Order#', 'Reference Number', 'Amount'])}
              {txnTable('Expenses', expenses.map((e) => ({
                key: e.id, cells: [e.date, e.account, e.reference, formatINR(Number(e.amount) || 0)], status: EXPENSE_STATUS[e.status],
              })), ['Date', 'Expense Account', 'Reference#', 'Amount'])}
            </Stack>
          ) : tab === 'mails' ? (
            <Text size="body" tone="secondary">{C.noMails}</Text>
          ) : (
            <Statement ven={ven} />
          )}
      </Tabs>
    </Stack>
  );
}

function Statement({ ven }: { ven: Vendor }) {
  const rows = [{ key: 'ob', date: '01/12/2026', txn: '***Opening Balance***', details: '', amount: 0, payment: 0, balance: 0 }];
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
            <Text size="body" weight="semibold" tone="link">{ven.displayName}</Text>
            {addressLines(ven.billing).map((l) => <Text key={l} size="body-sm" tone="secondary">{l}</Text>)}
          </Stack>
          <Stack gap={0} className="w-1/2">
            <Text size="body" weight="semibold" className="px-5 py-2 bg-list-head-band">Account Summary</Text>
            <DescriptionList layout="inline" items={[
              { label: 'Opening Balance', value: formatINR(0) },
              { label: 'Billed Amount', value: formatINR(0) },
              { label: 'Amount Paid', value: formatINR(0) },
              { label: 'Balance Due', value: formatINR(ven.payables) },
            ]} className="px-5 py-3" />
          </Stack>
        </Inline>
        <Table
          caption="Statement"
          columns={[
            { id: 'date', header: 'Date', cell: (r) => r.date },
            { id: 'txn', header: 'Transactions', cell: (r) => r.txn },
            { id: 'details', header: 'Details', cell: (r) => r.details },
            { id: 'amount', header: 'Amount', align: 'end', cell: (r) => formatINR(r.amount) },
            { id: 'payment', header: 'Payments', align: 'end', cell: (r) => formatINR(r.payment) },
            { id: 'balance', header: 'Balance', align: 'end', cell: (r) => formatINR(r.balance) },
          ]}
          rows={rows}
          rowKey={(r) => r.key}
        />
        <Inline justify="end"><Text size="body" weight="semibold">Balance Due {formatINR(ven.payables)}</Text></Inline>
      </Stack>
    </Surface>
  );
}

/* ── the form ─────────────────────────────────────────────────────────────── */

const BLANK: Vendor = {
  id: '', salutation: '', firstName: '', lastName: '', company: '', displayName: '', email: '', workPhone: '', mobile: '',
  language: 'English', gstTreatment: '', gstin: '', sourceOfSupply: '', pan: '', msme: false, currency: 'INR', openingBalance: '',
  paymentTerms: 'due_on_receipt', tds: '', portal: false, billing: blankAddress(), shipping: blankAddress(), contactPersons: [],
  bankAccounts: [], remarks: '', payables: 0, unusedCredits: 0, active: true, createdOn: '',
};

function VendorForm({ title, initial, onCancel, onSave }: {
  title: string;
  initial?: Vendor;
  onCancel: () => void;
  onSave: (v: Vendor) => void;
}) {
  const [c, setC] = useState<Vendor>(initial ?? BLANK);
  const [tab, setTab] = useState('other');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (patch: Partial<Vendor>) => setC((cur) => ({ ...cur, ...patch }));
  const setAddr = (which: 'billing' | 'shipping', patch: Partial<Address>) => setC((cur) => ({ ...cur, [which]: { ...cur[which], ...patch } }));
  const nameOptions = [...new Set([
    c.company, fullName(c), [c.firstName, c.lastName].filter(Boolean).join(' '), [c.lastName, c.firstName].filter(Boolean).join(', '),
  ].filter(Boolean))].map((v) => ({ value: v, label: v }));

  const save = () => {
    const e: Record<string, string> = {};
    if (!c.displayName.trim()) e.displayName = V.nameEmpty;
    if (c.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email)) e.email = C.emailInvalid;
    if (c.gstTreatment && needsGstin(c.gstTreatment) && !c.gstin.trim()) e.gstin = V.gstinEmpty;
    if (c.gstTreatment && c.gstTreatment !== 'overseas' && !c.sourceOfSupply) e.sos = V.sosEmpty;
    if (c.contactPersons.some((p) => p.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email))) e.person = C.personEmail;
    if (c.bankAccounts.some((b) => !b.account.trim() || !b.ifsc.trim())) e.bank = V.bankInvalid;
    setErrors(e);
    if (Object.keys(e).length) {
      if (e.gstin || e.sos) setTab('other');
      else if (e.bank) setTab('bank');
      return;
    }
    onSave({ ...c, displayName: c.displayName.trim() });
  };

  const fieldError = (k: string) => errors[k];
  const addressRows = (which: 'billing' | 'shipping') => {
    const a = c[which];
    return (
      <>
        <Inline gap={4} align="center" justify="between">
          <Text as="h3" size="subheading" weight="semibold">{which === 'billing' ? C.billing : C.shipping}</Text>
          {which === 'shipping' ? (
            <Button emphasis="tertiary" size="sm" onClick={() => set({ shipping: { ...c.billing } })}>{C.copyBilling}</Button>
          ) : null}
        </Inline>
        {([['attention', C.attention], ['country', C.country], ['street1', C.street1], ['street2', C.street2], ['city', C.city],
          ['state', C.state], ['pin', C.pin], ['phone', 'Phone'], ['fax', C.fax]] as const).map(([k, label]) => (
          <FormRow key={k} label={label}>
            {({ id }) => (k === 'street1' || k === 'street2'
              ? <Textarea id={id} rows={2} value={a[k]} onChange={(e) => setAddr(which, { [k]: e.target.value })} />
              : <InputField id={id} value={a[k]} onChange={(e) => setAddr(which, { [k]: e.target.value })} />)}
          </FormRow>
        ))}
      </>
    );
  };

  const setBank = (key: string, patch: Partial<BankAccount>) => set({ bankAccounts: c.bankAccounts.map((b) => (b.key === key ? { ...b, ...patch } : b)) });
  const blankPerson = (): ContactPerson => ({ key: `cp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, salutation: '', firstName: '', lastName: '', email: '', workPhone: '', mobile: '' });
  const errorList = Object.values(errors);

  return (
    <Stack gap={0} className="h-full min-h-0">
      <PageHeader type="create" title={title} />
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
          {errorList.length ? (
            <Stack gap={0} className="pb-8">
              <Banner tone="danger">
                <Stack gap={1}>{errorList.map((m) => <Text key={m} size="body" tone="inherit">{m}</Text>)}</Stack>
              </Banner>
            </Stack>
          ) : null}

          <FormSection
            dividerGap="tight"
            trailing={(
              <>
                <FormRow label={C.email} error={fieldError('email')}>
                  {({ id, error }) => <InputField id={id} type="email" error={error} value={c.email} onChange={(e) => set({ email: e.target.value })} />}
                </FormRow>
                <FormRow label={C.phone}>
                  {({ id }) => (
                    <Stack gap={3}>
                      <InputField id={id} format="tel" placeholder={C.workPhone} aria-label={C.workPhone} value={c.workPhone}
                        onChange={(e) => set({ workPhone: e.target.value })} />
                      <InputField format="tel" placeholder={C.mobile} aria-label={C.mobile} value={c.mobile}
                        onChange={(e) => set({ mobile: e.target.value })} />
                    </Stack>
                  )}
                </FormRow>
                <FormRow label={V.language}>
                  {({ id }) => <Select id={id} value={c.language} options={LANGUAGES} onChange={(v) => set({ language: v })} />}
                </FormRow>
              </>
            )}
          >
            <FormRow label={C.primaryContact}>
              {({ id }) => (
                <Stack gap={3}>
                  <Select id={id} options={[{ value: '', label: 'None' }, ...SALUTATIONS]} value={c.salutation} placeholder={C.salutation}
                    ariaLabel={C.salutation} onChange={(v) => set({ salutation: v })} />
                  <InputField placeholder={C.firstName} aria-label={C.firstName} value={c.firstName} onChange={(e) => set({ firstName: e.target.value })} />
                  <InputField placeholder={C.lastName} aria-label={C.lastName} value={c.lastName} onChange={(e) => set({ lastName: e.target.value })} />
                </Stack>
              )}
            </FormRow>
            <FormRow label={C.company}>
              {({ id }) => <InputField id={id} value={c.company} onChange={(e) => set({ company: e.target.value })} />}
            </FormRow>
            <FormRow label={V.displayName} required error={fieldError('displayName')}>
              {({ id, required, error }) => (
                <Stack gap={2}>
                  <InputField id={id} required={required} aria-required={required || undefined} error={error}
                    placeholder="Select or type to add" value={c.displayName} onChange={(e) => set({ displayName: e.target.value })} />
                  {nameOptions.some((o) => o.value !== c.displayName) ? (
                    <Inline gap={2} align="center" wrap>
                      {nameOptions.filter((o) => o.value !== c.displayName).map((o) => (
                        <Button key={o.value} emphasis="tertiary" size="sm" onClick={() => set({ displayName: o.value })}>{o.label}</Button>
                      ))}
                    </Inline>
                  ) : null}
                </Stack>
              )}
            </FormRow>
          </FormSection>

          <Tabs
            items={[{ id: 'other', label: C.otherDetails }, { id: 'address', label: C.address }, { id: 'persons', label: C.contactPersons },
              { id: 'bank', label: V.bankDetails }, { id: 'custom', label: C.customFields }, { id: 'tags', label: C.reportingTags },
              { id: 'remarks', label: C.remarks }]}
            label="Vendor details"
            value={tab}
            onChange={setTab}
            inset="none"
          >
            <Stack gap={0} className="pt-10">
              {tab === 'other' ? (
                <FormSection
                  last
                  trailing={(
                    <>
                      <FormRow label={C.currency}>
                        {({ id }) => <InputField id={id} value={C.currencyValue} disabled readOnly />}
                      </FormRow>
                      <FormRow label={C.openingBalance}>
                        {({ id }) => <InputField id={id} format="decimal" suffix="INR" value={c.openingBalance} onChange={(e) => set({ openingBalance: e.target.value })} />}
                      </FormRow>
                      <FormRow label={C.paymentTerms}>
                        {({ id }) => <Select id={id} value={c.paymentTerms} options={PAYMENT_TERMS} onChange={(v) => set({ paymentTerms: v })} />}
                      </FormRow>
                      <FormRow label={V.tds}>
                        {({ id }) => (
                          <Select id={id} value={c.tds} options={[{ value: '', label: 'None' }, ...TDS_SECTIONS]} placeholder="Select a Tax"
                            onChange={(v) => set({ tds: v })} />
                        )}
                      </FormRow>
                      <FormRow label={C.enablePortal}>
                        {() => <Checkbox label={V.enablePortalHelp} selection={c.portal ? 'checked' : 'unchecked'} onSelectionChange={(v) => set({ portal: v === 'checked' })} />}
                      </FormRow>
                      <FormRow label={C.documents}>
                        {() => (
                          <Stack gap={2}>
                            <Inline><Button emphasis="secondary" size="sm" icon="upload">{C.uploadFile}</Button></Inline>
                            <Text size="body-sm" tone="secondary">{C.uploadHelp}</Text>
                          </Stack>
                        )}
                      </FormRow>
                    </>
                  )}
                >
                  <FormRow label={C.gstTreatment} required>
                    {({ id, required }) => (
                      <Select id={id} required={required} value={c.gstTreatment} placeholder="Select a GST treatment"
                        options={GST_TREATMENTS.map((g) => ({ value: g.value, label: g.label }))} onChange={(v) => set({ gstTreatment: v })} />
                    )}
                  </FormRow>
                  {c.gstTreatment && needsGstin(c.gstTreatment) ? (
                    <FormRow label={C.gstin} required error={fieldError('gstin')}>
                      {({ id, required, error }) => (
                        <Stack gap={2}>
                          <InputField id={id} required={required} error={error} maxLength={15} value={c.gstin}
                            onChange={(e) => set({ gstin: e.target.value.toUpperCase() })} />
                          <Text size="body-sm" tone="secondary">GST Identification Number or Unique Identification Number</Text>
                        </Stack>
                      )}
                    </FormRow>
                  ) : null}
                  {c.gstTreatment !== 'overseas' ? (
                    <FormRow label={V.sourceOfSupply} required error={fieldError('sos')}>
                      {({ id, required, error }) => (
                        <Select id={id} required={required} error={error} value={c.sourceOfSupply} options={PLACE_OPTIONS} onChange={(v) => set({ sourceOfSupply: v })} />
                      )}
                    </FormRow>
                  ) : null}
                  <FormRow label={C.pan}>
                    {({ id }) => <InputField id={id} maxLength={10} value={c.pan} onChange={(e) => set({ pan: e.target.value.toUpperCase() })} />}
                  </FormRow>
                  <FormRow label={V.msme}>
                    {() => <Checkbox label={V.msmeHelp} selection={c.msme ? 'checked' : 'unchecked'} onSelectionChange={(v) => set({ msme: v === 'checked' })} />}
                  </FormRow>
                </FormSection>
              ) : tab === 'address' ? (
                <FormSection last trailing={addressRows('shipping')}>{addressRows('billing')}</FormSection>
              ) : tab === 'persons' ? (
                <ProductTable
                  title={C.contactPersons}
                  columns={[
                    { id: 'sal', label: 'Salutation', kind: 'select', options: SALUTATIONS, placeholder: 'Salutation', width: 130, min: 110 },
                    { id: 'first', label: 'First Name', kind: 'input', width: 160, min: 120 },
                    { id: 'last', label: 'Last Name', kind: 'input', width: 160, min: 120 },
                    { id: 'email', label: 'Email Address', kind: 'input', width: 220, min: 160, flex: true },
                    { id: 'work', label: 'Work Phone', kind: 'input', format: 'tel', width: 150, min: 120 },
                    { id: 'mobile', label: 'Mobile', kind: 'input', format: 'tel', width: 150, min: 120 },
                  ]}
                  rows={c.contactPersons.map((p) => ({
                    id: p.key, kind: 'item' as const,
                    values: { sal: p.salutation, first: p.firstName, last: p.lastName, email: p.email, work: p.workPhone, mobile: p.mobile },
                  }))}
                  onRowsChange={(next) => set({
                    contactPersons: next.filter((r) => r.kind === 'item').map((r) => ({
                      key: r.id, salutation: r.values?.sal ?? '', firstName: r.values?.first ?? '', lastName: r.values?.last ?? '',
                      email: r.values?.email ?? '', workPhone: r.values?.work ?? '', mobile: r.values?.mobile ?? '',
                    })),
                  })}
                  onAddRow={() => set({ contactPersons: [...c.contactPersons, blankPerson()] })}
                />
              ) : tab === 'bank' ? (
                <Stack gap={10}>
                  {c.bankAccounts.map((b, i) => (
                    <FormSection key={b.key} dividerGap="tight">
                      <Inline gap={4} align="center" justify="between">
                        <Text as="h3" size="subheading" weight="semibold">{`Bank ${i + 1}`}</Text>
                        <Button emphasis="tertiary" intent="danger" size="sm" icon="delete" label="Remove bank account"
                          onClick={() => set({ bankAccounts: c.bankAccounts.filter((x) => x.key !== b.key) })} />
                      </Inline>
                      <FormRow label={V.accountHolder}>
                        {({ id }) => <InputField id={id} value={b.holder} onChange={(e) => setBank(b.key, { holder: e.target.value })} />}
                      </FormRow>
                      <FormRow label={V.bankName}>
                        {({ id }) => <InputField id={id} value={b.bank} onChange={(e) => setBank(b.key, { bank: e.target.value })} />}
                      </FormRow>
                      <FormRow label={V.accountNumber} required>
                        {({ id, required }) => (
                          <InputField id={id} required={required} format="numeric" error={Boolean(errors.bank) && !b.account.trim()}
                            value={b.account} onChange={(e) => setBank(b.key, { account: e.target.value.replace(/\D/g, '') })} />
                        )}
                      </FormRow>
                      <FormRow label={V.ifsc} required>
                        {({ id, required }) => (
                          <InputField id={id} required={required} maxLength={11} error={Boolean(errors.bank) && !b.ifsc.trim()}
                            value={b.ifsc} onChange={(e) => setBank(b.key, { ifsc: e.target.value.toUpperCase() })} />
                        )}
                      </FormRow>
                    </FormSection>
                  ))}
                  <Inline>
                    <Button emphasis="secondary" size="sm" icon="plus-circle"
                      onClick={() => set({ bankAccounts: [...c.bankAccounts, { key: `ba-${Date.now()}`, holder: c.company || c.displayName, bank: '', account: '', ifsc: '' }] })}>
                      {V.addBank}
                    </Button>
                  </Inline>
                </Stack>
              ) : tab === 'custom' ? (
                <Text size="body" tone="secondary">{V.noCustomFields}</Text>
              ) : tab === 'tags' ? (
                <Text size="body" tone="secondary" className="whitespace-pre-line">{C.noTags}</Text>
              ) : (
                <FormSection last>
                  <FormRow label={C.remarks}>
                    {({ id }) => (
                      <Stack gap={2}>
                        <Textarea id={id} rows={4} value={c.remarks} onChange={(e) => set({ remarks: e.target.value })} />
                        <Text size="body-sm" tone="secondary">{C.remarksHelp}</Text>
                      </Stack>
                    )}
                  </FormRow>
                </FormSection>
              )}
            </Stack>
          </Tabs>
        </Stack>
      </CreatePage>
    </Stack>
  );
}
