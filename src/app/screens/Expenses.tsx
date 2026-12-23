import { useMemo, useState } from 'react';
import {
  Avatar, Banner, Button, Checkbox, CreatePage, DescriptionList, FormRow, FormSection, Inline, InputField, ListIntro, Modal,
  PageHeader, ProductTable, RadioGroup, Select, Stack, StatusBadge, Table, Tabs, Text, Textarea, Upload, useToast,
} from '@canon';
import type { MenuEntry, StatusBadgeStatus, TableSort, UploadFile } from '@canon';
import {
  EMPLOYEES, EXPENSES, EXPENSE_ACCOUNTS, EXPENSE_COPY as E, EXPENSE_EMPTY, EXPENSE_STATUS, EXPENSE_VIEWS, PAID_THROUGH,
} from '../data/expenses';
import type { Expense, ExpenseStatus } from '../data/expenses';
import { VENDOR_OPTIONS, vendorOf } from '../data/vendors';
import { CUSTOMERS, ORG_STATE, PLACE_OPTIONS, gstTreatmentLabel, placeLabel } from '../data/customers';
import { TAX_OPTIONS, fmt2, todayDdMmYyyy } from '../data/sales-txn';
import { formatINR } from '../data/home';
import { CLONE, DELETE, EDIT, LU_COG, LU_EXPORT, LU_IMPORT } from '../data/books-glyphs';
import { glyph } from './salesKit';
import { ActionBand, DetailsHeader, MenuButton } from './salesParts';
import { PurchaseListPage } from './purchaseList';
import type { PurchaseColumn } from './purchaseList';
import { dateKey, sortRows } from './purchaseSort';

/**
 * EXPENSES — Books' Purchases → Expenses (zohobooks_web templates/expenses/
 * list.hbs, list/details.hbs, new.hbs → Expenses::ExpenseCreationForm), from
 * @canon:
 *  · the list: "All Expenses ⌄" (Books' eight views), "+ New", the ⋯ menu
 *    (Import Expenses, Export Expenses, Preferences, Refresh List), Date ·
 *    Expense Account · Reference# · Vendor Name · Paid Through · Customer Name ·
 *    Status · Amount; bulk Delete; Books' "Time To Manage Your Expenses!" intro;
 *  · a record beside the 360 list: Edit, More ▾ (Clone, Delete), the Expense
 *    Amount with its status, the facts, the receipt drop zone and the journal
 *    the expense posts (the expense account debited, Paid Through credited);
 *  · New / Edit: Books' three tabs — Record Expense (Date, Expense Account with
 *    Itemize, Amount, Paid Through, Expense Type, SAC/HSN, Vendor with its GST
 *    facts, Source / Destination of Supply, reverse charge, Tax, Amount Is,
 *    Invoice#, Notes, Customer Name, Billable, Mark up by, receipts), Record
 *    Mileage (Date, Employee, Calculate mileage using, Distance or odometer
 *    readings, Amount at the mileage rate, Paid Through, Vendor, Invoice#, Notes,
 *    Customer Name) and Bulk Add Expenses; Save / Save and New / Cancel.
 */

/** Four expense states onto the badge's fourteen, by §2.1.8's families. */
const STATUS_TONE: Record<ExpenseStatus, StatusBadgeStatus> = {
  unbilled: 'pending', invoiced: 'success', reimbursed: 'approved', nonbillable: 'inactive',
};
const rateOf = (tax: string) => Number((tax.match(/(\d+)$/) ?? [])[1] ?? 0);
const round = (n: number) => Math.round(n * 100) / 100;
/** Tax on an expense: added on top when the amount is tax exclusive, carved out of it when inclusive. */
const expenseTax = (e: Pick<Expense, 'amount' | 'tax' | 'amountIs'>) => {
  const amt = Number(e.amount) || 0;
  const r = rateOf(e.tax);
  if (!r) return 0;
  return round(e.amountIs === 'inclusive' ? amt - amt / (1 + r / 100) : (amt * r) / 100);
};
const expenseTotal = (e: Pick<Expense, 'amount' | 'tax' | 'amountIs'>) =>
  round((Number(e.amount) || 0) + (e.amountIs === 'exclusive' ? expenseTax(e) : 0));
const customerName = (id: string) => CUSTOMERS.find((c) => c.id === id)?.displayName ?? '';
const vendorName = (id: string) => vendorOf(id)?.displayName ?? '';
const statusFor = (customerId: string, billable: boolean): ExpenseStatus => (customerId && billable ? 'unbilled' : 'nonbillable');
const parse = (d: string) => { const [dd, mm, yy] = d.split('/').map(Number); return new Date(yy || 0, (mm || 1) - 1, dd || 1).getTime(); };
const validDate = (d: string) => /^\d{2}\/\d{2}\/\d{4}$/.test(d) && !Number.isNaN(parse(d));

type FormState = { mode: 'new'; tab: 'expense' | 'mileage' | 'bulk' } | { mode: 'edit'; id: string } | { mode: 'clone'; id: string } | null;

interface Props {
  creating: boolean;
  onCreate: () => void;
  onCreateDone: () => void;
}

export function Expenses({ creating, onCreate, onCreateDone }: Props) {
  const toast = useToast();
  const [rows, setRows] = useState<Expense[]>(EXPENSES);
  const [view, setView] = useState('all');
  const [sort, setSort] = useState<TableSort>({ columnId: 'date', direction: 'desc' });
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [openId, setOpenId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(null);
  const [confirm, setConfirm] = useState<string[] | null>(null);

  const list = useMemo(() => {
    const filtered = rows.filter((e) => {
      switch (view) {
        case 'unbilled': case 'invoiced': case 'reimbursed': case 'nonbillable': return e.status === view;
        case 'billable': return e.billable;
        case 'withreceipt': return e.receipts.length > 0;
        case 'withoutreceipt': return e.receipts.length === 0;
        default: return true;
      }
    });
    return sortRows(filtered, sort, (e, col) => ({
      date: dateKey(e.date), account: e.account, reference: e.reference, vendor: vendorName(e.vendorId), paid: e.paidThrough,
      customer: customerName(e.customerId), status: EXPENSE_STATUS[e.status], amount: expenseTotal(e),
    }[col] ?? dateKey(e.date)));
  }, [rows, view, sort]);

  const remove = (ids: string[]) => {
    setRows((all) => all.filter((e) => !ids.includes(e.id)));
    setSelected(new Set());
    if (openId && ids.includes(openId)) setOpenId(null);
    setConfirm(null);
    toast.success(ids.length > 1 ? E.bulkDeleted : E.deleted);
  };
  const exportCsv = () => {
    const esc = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
    const lines = [['Expense Date', 'Expense Account', 'Reference#', 'Vendor', 'Paid Through', 'Customer Name', 'Expense Status', 'Total'],
      ...rows.map((e) => [e.date, e.account, e.reference, vendorName(e.vendorId), e.paidThrough, customerName(e.customerId), EXPENSE_STATUS[e.status], expenseTotal(e).toFixed(2)])];
    const url = URL.createObjectURL(new Blob([lines.map((r) => r.map(esc).join(',')).join('\n')], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'Expenses.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  /* ── the form ─────────────────────────────────────────────────────────── */
  if (creating || form) {
    const base = form && form.mode !== 'new' ? rows.find((e) => e.id === form.id) : undefined;
    const close = () => { setForm(null); if (creating) onCreateDone(); };
    const store = (items: Expense[], again: boolean) => {
      if (form?.mode === 'edit' && base) {
        setRows((all) => all.map((e) => (e.id === base.id ? { ...items[0], id: base.id } : e)));
        toast.success(E.updated);
        setOpenId(base.id);
        close();
        return;
      }
      const stamped = items.map((e, i) => ({ ...e, id: `exp-${Date.now()}-${i}` }));
      setRows((all) => [...stamped, ...all]);
      toast.success(E.added);
      if (again) return;
      setOpenId(stamped.length === 1 ? stamped[0].id : null);
      close();
    };
    return (
      <ExpenseForm
        key={form?.mode === 'new' ? `new-${form.tab}` : form ? `${form.mode}-${form.id}` : 'new'}
        mode={form?.mode ?? 'new'}
        initialTab={form?.mode === 'new' ? form.tab : base?.kind ?? 'expense'}
        initial={base ? { ...base, ...(form?.mode === 'clone' ? { date: todayDdMmYyyy(), receipts: [] } : {}) } : undefined}
        onCancel={close}
        onSave={store}
      />
    );
  }

  const kebabEntries: MenuEntry[] = [
    { id: 'import', label: E.importExpenses, icon: glyph(LU_IMPORT), onSelect: () => toast.info('Import opens Books\' import wizard, which is not part of this preview.') },
    { id: 'export', label: E.exportExpenses, icon: glyph(LU_EXPORT), onSelect: exportCsv },
    { separator: true },
    { id: 'prefs', label: 'Preferences', icon: glyph(LU_COG), onSelect: () => toast.info('Preferences open Settings → Expenses.') },
    { id: 'refresh', label: 'Refresh List', onSelect: () => setSelected(new Set()) },
    { id: 'reset', label: 'Reset Column Width', onSelect: () => undefined },
  ];

  const columns: PurchaseColumn<Expense>[] = [
    { id: 'date', header: 'Date', sortable: true, cell: (e) => <Text as="span">{e.date}</Text> },
    {
      id: 'account', header: E.expenseAccount, sortable: true, locked: true,
      cell: (e) => <Text as="a" href="#" tone="link" weight="medium" onClick={() => setOpenId(e.id)}>{e.account}</Text>,
    },
    { id: 'reference', header: E.reference, sortable: true, cell: (e) => <Text as="span" tone="secondary">{e.reference}</Text> },
    {
      id: 'vendor', header: E.vendorName, sortable: true,
      cell: (e) => (e.vendorId ? (
        <Inline gap={3} align="center" grow>
          <Avatar name={vendorName(e.vendorId)} />
          <Text as="span" truncate>{vendorName(e.vendorId)}</Text>
        </Inline>
      ) : null),
    },
    { id: 'paid', header: E.paidThrough, sortable: true, cell: (e) => <Text as="span">{e.paidThrough}</Text> },
    {
      id: 'customer', header: E.customerName, sortable: true,
      cell: (e) => (e.customerId ? (
        <Inline gap={3} align="center" grow>
          <Avatar name={customerName(e.customerId)} />
          <Text as="span" truncate>{customerName(e.customerId)}</Text>
        </Inline>
      ) : null),
    },
    { id: 'status', header: E.status, sortable: true, cell: (e) => <StatusBadge status={STATUS_TONE[e.status]}>{EXPENSE_STATUS[e.status]}</StatusBadge> },
    { id: 'amount', header: E.amount, align: 'end', sortable: true, cell: (e) => <Text as="span" weight="medium">{formatINR(expenseTotal(e))}</Text> },
  ];

  const open = openId ? rows.find((e) => e.id === openId) : undefined;

  return (
    <>
      <PurchaseListPage
        caption={E.expenses}
        views={EXPENSE_VIEWS}
        view={view}
        onViewChange={(v) => { setView(v); setSelected(new Set()); }}
        onCreate={onCreate}
        more={kebabEntries}
        columns={columns}
        rows={list}
        rowKey={(e) => e.id}
        sort={sort}
        onSortChange={setSort}
        selected={selected}
        onSelectedChange={setSelected}
        allLabel={`Select all ${list.length} expenses`}
        rowLabel={(e) => `Select ${e.account}, ${e.date}`}
        bulk={{
          primary: { id: 'bulk', label: 'Bulk Update', onSelect: () => toast.info('Bulk Update opens Books\' field picker, which is not part of this preview.') },
          actions: [{ id: 'delete', label: 'Delete', onSelect: () => setConfirm([...selected]) }],
        }}
        empty={<Text tone="secondary">{EXPENSE_EMPTY[view] ?? EXPENSE_EMPTY.all}</Text>}
        intro={rows.length === 0
          ? <ListIntro title={E.emptyTitle} message={E.emptyMessage} action={{ label: E.emptyAction, onSelect: onCreate }} />
          : undefined}
        open={open ? {
          id: open.id,
          onActivate: setOpenId,
          item: (e) => ({
            id: e.id, name: e.account, amount: formatINR(expenseTotal(e)), meta: [e.date, ...(e.paidThrough ? [e.paidThrough] : [])],
            status: EXPENSE_STATUS[e.status], statusVariant: STATUS_TONE[e.status],
          }),
          record: (
            <ExpenseDetails
              exp={open}
              onClose={() => setOpenId(null)}
              onEdit={() => setForm({ mode: 'edit', id: open.id })}
              onClone={() => setForm({ mode: 'clone', id: open.id })}
              onDelete={() => setConfirm([open.id])}
              onReceipts={(receipts) => setRows((all) => all.map((e) => (e.id === open.id ? { ...e, receipts } : e)))}
            />
          ),
        } : undefined}
      />


      <Modal
        open={Boolean(confirm)}
        variant="confirm"
        width="sm"
        title="Delete expense"
        icon={<img src="/illustrations/books/caution.svg" alt="" className="size-16 object-contain" />}
        onRequestClose={() => setConfirm(null)}
        primaryAction={{ label: 'Delete', onSelect: () => confirm && remove(confirm) }}
        secondaryAction={{ label: 'Cancel', onSelect: () => setConfirm(null) }}
      >
        <Text size="body">{E.deleteConfirm}</Text>
      </Modal>
    </>
  );
}

/* ── details ───────────────────────────────────────────────────────────────── */

const receiptFiles = (names: string[]): UploadFile[] => names.map((n) => ({ id: n, name: n, size: 0, state: 'complete' }));

function ExpenseDetails({ exp: e, onClose, onEdit, onClone, onDelete, onReceipts }: {
  exp: Expense;
  onClose: () => void;
  onEdit: () => void;
  onClone: () => void;
  onDelete: () => void;
  onReceipts: (names: string[]) => void;
}) {
  const tax = expenseTax(e);
  const total = expenseTotal(e);
  const net = round(total - tax);
  const vendor = vendorOf(e.vendorId);
  const journal = [
    { key: 'dr', account: e.account, debit: net, credit: 0 },
    ...(tax ? [{ key: 'tax', account: e.sourceOfSupply === ORG_STATE ? 'Input CGST / Input SGST' : 'Input IGST', debit: tax, credit: 0 }] : []),
    { key: 'cr', account: e.paidThrough, debit: 0, credit: total },
  ];
  return (
    <Stack gap={0} className="flex-1 min-w-0 min-h-0">
      <DetailsHeader eyebrow={e.kind === 'mileage' ? 'Mileage' : undefined} title={E.expense} onClose={onClose} />
      <ActionBand>
        <Button emphasis="secondary" size="sm" icon={glyph(EDIT)} onClick={onEdit}>Edit</Button>
        <MenuButton label="More" entries={[
          { id: 'clone', label: 'Clone', icon: glyph(CLONE), onSelect: onClone },
          { separator: true },
          { id: 'delete', label: 'Delete', icon: glyph(DELETE), onSelect: onDelete },
        ]} />
      </ActionBand>
      <Stack gap={8} className="flex-1 min-h-0 overflow-auto px-10 py-bs-6">
        <Inline gap={12} align="start" className="max-lg:flex-col">
          <Stack gap={8} className="flex-1 min-w-0">
            <Stack gap={2}>
              <Text size="body-sm" tone="secondary">{E.expenseAmount}</Text>
              <Inline gap={3} align="end">
                <Text size="title" weight="medium">{formatINR(total)}</Text>
                <Text size="body" tone="secondary">on {e.date}</Text>
              </Inline>
              <Inline><StatusBadge status={STATUS_TONE[e.status]}>{EXPENSE_STATUS[e.status]}</StatusBadge></Inline>
            </Stack>
            <Stack gap={0} className="pt-bs-3 border-0 border-t border-solid border-list-rule">
              <Text size="body-lg" weight="medium">{e.account}</Text>
            </Stack>
            <DescriptionList layout="inline" items={[
              { label: E.paidThrough, value: e.paidThrough },
              ...(e.kind === 'mileage' ? [
                ...(e.employee ? [{ label: E.employee, value: e.employee }] : []),
                { label: E.distance, value: `${e.distance} ${E.km}` },
              ] : []),
              ...(e.reference ? [{ label: E.reference, value: e.reference }] : []),
              ...(vendor ? [
                { label: 'Paid To', value: vendor.displayName },
                { label: E.gstTreatment, value: gstTreatmentLabel(vendor.gstTreatment) },
                ...(vendor.gstin ? [{ label: 'GSTIN', value: vendor.gstin }] : []),
                { label: E.sourceOfSupply, value: placeLabel(e.sourceOfSupply) },
                { label: E.destinationOfSupply, value: placeLabel(e.destinationOfSupply) },
              ] : []),
              ...(e.tax ? [{ label: E.tax, value: `${TAX_OPTIONS.find((t) => t.value === e.tax)?.label ?? e.tax} — ${fmt2(tax)}` }] : []),
              ...(e.customerId ? [{ label: E.customerName, value: customerName(e.customerId) }] : []),
              ...(e.notes ? [{ label: E.notes, value: e.notes }] : []),
            ]} />
          </Stack>
          <Stack gap={0} className="flex-none w-list-column max-w-full">
            <Upload
              title={E.dragReceipts}
              hint={E.uploadHelp}
              size={e.receipts.length ? 'compact' : 'default'}
              maxSize={10 * 1024 * 1024}
              files={receiptFiles(e.receipts)}
              onAdd={(files) => onReceipts([...e.receipts, ...files.map((f) => f.name)])}
              onRemove={(id) => onReceipts(e.receipts.filter((r) => r !== id))}
              onRetry={() => undefined}
              onCancel={(id) => onReceipts(e.receipts.filter((r) => r !== id))}
            />
          </Stack>
        </Inline>
        <Stack gap={4}>
          <Text as="h3" size="body-lg" weight="medium">Journal</Text>
          <Table
            caption="Journal"
            columns={[
              { id: 'account', header: 'Account', cell: (r) => <Text as="span" weight="medium">{r.account}</Text> },
              { id: 'debit', header: 'Debit', align: 'end', cell: (r) => <Text as="span">{fmt2(r.debit)}</Text> },
              { id: 'credit', header: 'Credit', align: 'end', cell: (r) => <Text as="span">{fmt2(r.credit)}</Text> },
            ]}
            rows={journal}
            rowKey={(r) => r.key}
          />
        </Stack>
      </Stack>
    </Stack>
  );
}

/* ── the form ─────────────────────────────────────────────────────────────── */

const blankExpense = (kind: Expense['kind']): Expense => ({
  id: '', kind, date: todayDdMmYyyy(), account: kind === 'mileage' ? 'Fuel/Mileage Expenses' : '', amount: '', paidThrough: '',
  vendorId: '', customerId: '', billable: false, markup: '', reference: '', notes: '', expenseType: 'services', sac: '',
  sourceOfSupply: ORG_STATE, destinationOfSupply: ORG_STATE, reverseCharge: false, tax: '', amountIs: 'exclusive',
  distance: '', rate: '0.00', employee: '', receipts: [], status: 'nonbillable',
});

interface BulkRow { key: string; date: string; account: string; amount: string; paidThrough: string; vendorId: string; customerId: string }
let bulkSeq = 0;
const bulkRow = (): BulkRow => { bulkSeq += 1; return { key: `bulk-${bulkSeq}`, date: todayDdMmYyyy(), account: '', amount: '', paidThrough: '', vendorId: '', customerId: '' }; };

function ExpenseForm({ mode, initialTab, initial, onCancel, onSave }: {
  mode: 'new' | 'edit' | 'clone';
  initialTab: 'expense' | 'mileage' | 'bulk';
  initial?: Expense;
  onCancel: () => void;
  onSave: (items: Expense[], again: boolean) => void;
}) {
  const toast = useToast();
  const [tab, setTab] = useState(initialTab);
  const [v, setV] = useState<Expense>(() => initial ?? blankExpense(initialTab === 'mileage' ? 'mileage' : 'expense'));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [rateOpen, setRateOpen] = useState(false);
  const [odometer, setOdometer] = useState({ on: false, start: '', end: '' });
  const [bulk, setBulk] = useState<BulkRow[]>(() => [bulkRow(), bulkRow(), bulkRow()]);
  const set = (patch: Partial<Expense>) => setV((cur) => ({ ...cur, ...patch }));
  const mileage = tab === 'mileage';
  const vendor = vendorOf(v.vendorId);
  const intra = v.sourceOfSupply === v.destinationOfSupply;
  const taxOptions = TAX_OPTIONS.filter((t) => (t.group === 'Exemption') || (intra ? t.value.startsWith('GST') : t.value.startsWith('IGST')));
  const mileageAmount = round((Number(v.distance) || 0) * (Number(v.rate) || 0));
  const customerOptions = CUSTOMERS.filter((c) => c.active).map((c) => ({ value: c.id, label: c.displayName }));
  const title = mode === 'edit' ? (v.kind === 'mileage' ? E.editMileage : E.editExpense) : undefined;

  const switchTab = (t: string) => {
    const next = t as typeof tab;
    setTab(next);
    setErrors({});
    if (next !== 'bulk') {
      const kind = next === 'mileage' ? 'mileage' : 'expense';
      setV((cur) => ({ ...cur, kind, account: kind === 'mileage' ? 'Fuel/Mileage Expenses' : cur.account === 'Fuel/Mileage Expenses' ? '' : cur.account }));
    }
  };

  const save = (again: boolean) => {
    if (tab === 'bulk') {
      const filled = bulk.filter((r) => r.account || r.amount || r.paidThrough);
      const bad = filled.some((r) => !r.account || !(Number(r.amount) > 0) || !r.paidThrough || !validDate(r.date));
      if (!filled.length || bad) {
        setErrors({ bulk: E.bulkError });
        return;
      }
      setErrors({});
      onSave(filled.map((r) => ({
        ...blankExpense('expense'), date: r.date, account: r.account, amount: Number(r.amount).toFixed(2), paidThrough: r.paidThrough,
        vendorId: r.vendorId, customerId: r.customerId, status: statusFor(r.customerId, false),
      })), again);
      if (again) setBulk([bulkRow(), bulkRow(), bulkRow()]);
      return;
    }
    const e: Record<string, string> = {};
    if (!validDate(v.date)) e.date = E.dateEmpty;
    if (!mileage && !v.account) e.account = E.accountEmpty;
    if (mileage) {
      const dist = odometer.on ? (Number(odometer.end) || 0) - (Number(odometer.start) || 0) : Number(v.distance) || 0;
      if (!(dist > 0)) e.distance = E.distanceEmpty;
    } else if (!(Number(v.amount) > 0)) e.amount = E.amountEmpty;
    if (!v.paidThrough) e.paidThrough = E.paidThroughEmpty;
    setErrors(e);
    if (Object.keys(e).length) return;
    const distance = mileage && odometer.on ? String((Number(odometer.end) || 0) - (Number(odometer.start) || 0)) : v.distance;
    const amount = mileage ? round((Number(distance) || 0) * (Number(v.rate) || 0)).toFixed(2) : Number(v.amount).toFixed(2);
    onSave([{ ...v, kind: mileage ? 'mileage' : 'expense', distance, amount, status: v.status === 'invoiced' || v.status === 'reimbursed' ? v.status : statusFor(v.customerId, v.billable) }], again);
    if (again) { setV(blankExpense(mileage ? 'mileage' : 'expense')); setOdometer({ on: false, start: '', end: '' }); }
  };

  const errorList = Object.values(errors);
  const err = (k: string) => errors[k];
  const vendorRow = (
    <FormRow label={E.vendor}>
      {({ id }) => (
        <Select id={id} value={v.vendorId} options={[{ value: '', label: 'None' }, ...VENDOR_OPTIONS]} placeholder={E.selectVendor}
          onChange={(vid) => {
            const ven = vendorOf(vid);
            const sos = ven?.sourceOfSupply || ORG_STATE;
            set({ vendorId: vid, sourceOfSupply: sos, tax: '' });
          }} />
      )}
    </FormRow>
  );
  const paidThroughRow = (
    <FormRow label={E.paidThrough} required error={err('paidThrough')}>
      {({ id, required, error }) => (
        <Select id={id} required={required} error={error} value={v.paidThrough} options={PAID_THROUGH} placeholder="Select an account"
          onChange={(n) => set({ paidThrough: n })} />
      )}
    </FormRow>
  );

  const form = tab === 'bulk' ? (
    <ProductTable
      title={E.bulkAdd}
      columns={[
        { id: 'date', label: 'Date', kind: 'input', format: 'date', placeholder: 'dd/MM/yyyy', width: 130, min: 110, required: true },
        { id: 'account', label: E.expenseAccount, kind: 'select', options: EXPENSE_ACCOUNTS, placeholder: 'Select an account', width: 220, min: 160, required: true, flex: true },
        { id: 'amount', label: E.amount, kind: 'input', format: 'decimal', width: 130, min: 100, required: true },
        { id: 'paid', label: E.paidThrough, kind: 'select', options: PAID_THROUGH, placeholder: 'Select an account', width: 190, min: 150, required: true },
        { id: 'vendor', label: E.vendor, kind: 'select', options: VENDOR_OPTIONS, placeholder: E.selectVendor, width: 190, min: 150 },
        { id: 'customer', label: E.customerName, kind: 'select', options: customerOptions, placeholder: E.selectCustomer, width: 190, min: 150 },
      ]}
      rows={bulk.map((r) => ({
        id: r.key, kind: 'item',
        values: { date: r.date, account: r.account, amount: r.amount, paid: r.paidThrough, vendor: r.vendorId, customer: r.customerId },
      }))}
      onRowsChange={(next) => {
        const rows = next.filter((r) => r.kind === 'item').map((r) => ({
          key: r.id, date: r.values?.date ?? '', account: r.values?.account ?? '', amount: r.values?.amount ?? '',
          paidThrough: r.values?.paid ?? '', vendorId: r.values?.vendor ?? '', customerId: r.values?.customer ?? '',
        }));
        setBulk(rows.length ? rows : [bulkRow()]);
      }}
      onAddRow={() => setBulk((all) => [...all, bulkRow()])}
      onAddRows={(n) => setBulk((all) => [...all, ...Array.from({ length: n }, bulkRow)])}
    />
  ) : (
    <FormSection
      last
      trailing={(
        <Upload
          title={E.dragReceipts}
          hint={E.uploadHelp}
          size={v.receipts.length ? 'compact' : 'default'}
          maxSize={10 * 1024 * 1024}
          files={receiptFiles(v.receipts)}
          onAdd={(files) => set({ receipts: [...v.receipts, ...files.map((f) => f.name)] })}
          onRemove={(id) => set({ receipts: v.receipts.filter((r) => r !== id) })}
          onRetry={() => undefined}
          onCancel={(id) => set({ receipts: v.receipts.filter((r) => r !== id) })}
        />
      )}
    >
      <FormRow label={E.date} required error={err('date')}>
        {({ id, required, error }) => (
          <InputField id={id} required={required} aria-required={required || undefined} error={error} format="date"
            placeholder="dd/MM/yyyy" value={v.date} onChange={(e) => set({ date: e.target.value })} />
        )}
      </FormRow>
      {mileage ? (
        <>
          <FormRow label={E.employee}>
            {({ id }) => (
              <Select id={id} value={v.employee} options={[{ value: '', label: 'None' }, ...EMPLOYEES]} placeholder="Select an employee"
                onChange={(n) => set({ employee: n })} />
            )}
          </FormRow>
          <FormRow label={E.calculateUsing}>
            {() => (
              <RadioGroup label={E.calculateUsing} hideLabel layout="stacked" value={odometer.on ? 'odometer' : 'distance'}
                onChange={(n) => setOdometer((o) => ({ ...o, on: n === 'odometer' }))}
                options={[{ value: 'distance', label: E.distanceTravelled }, { value: 'odometer', label: E.odometer }]} />
            )}
          </FormRow>
          {odometer.on ? (
            <FormRow label={E.odometer} required error={err('distance')}>
              {({ id, error }) => (
                <Stack gap={3}>
                  <InputField id={id} format="decimal" error={error} aria-label={E.startReading} placeholder={E.startReading}
                    value={odometer.start} onChange={(e) => setOdometer((o) => ({ ...o, start: e.target.value }))} />
                  <InputField format="decimal" error={error} aria-label={E.endReading} placeholder={E.endReading}
                    value={odometer.end} onChange={(e) => setOdometer((o) => ({ ...o, end: e.target.value }))} />
                </Stack>
              )}
            </FormRow>
          ) : (
            <FormRow label={E.distance} required error={err('distance')}>
              {({ id, required, error }) => (
                <InputField id={id} required={required} error={error} format="decimal" suffix={E.km}
                  value={v.distance} onChange={(e) => set({ distance: e.target.value })} />
              )}
            </FormRow>
          )}
          <FormRow label={E.amount} required>
            {({ id }) => (
              <Stack gap={2}>
                <InputField id={id} suffix="INR" disabled readOnly
                  value={fmt2(odometer.on ? round(((Number(odometer.end) || 0) - (Number(odometer.start) || 0)) * (Number(v.rate) || 0)) : mileageAmount)} />
                <Inline gap={2} align="center">
                  <Text as="span" size="body-sm" tone="secondary">{E.rateHelp(fmt2(Number(v.rate) || 0))}</Text>
                  <Button emphasis="tertiary" size="sm" onClick={() => setRateOpen((o) => !o)}>{E.change}</Button>
                </Inline>
                {rateOpen ? (
                  <InputField aria-label={E.rateIn} placeholder={E.rateIn} format="decimal" suffix="INR" value={v.rate}
                    onChange={(e) => set({ rate: e.target.value })} />
                ) : null}
              </Stack>
            )}
          </FormRow>
          {paidThroughRow}
          {vendorRow}
        </>
      ) : (
        <>
          <FormRow label={E.expenseAccount} required error={err('account')}>
            {({ id, required, error }) => (
              <Stack gap={2}>
                <Select id={id} required={required} error={error} value={v.account} options={EXPENSE_ACCOUNTS} placeholder="Select an account"
                  onChange={(n) => set({ account: n })} />
                <Inline>
                  <Button emphasis="tertiary" size="sm"
                    onClick={() => toast.info('Itemize splits this expense across several accounts in Books; it is not part of this preview.')}>
                    {E.itemize}
                  </Button>
                </Inline>
              </Stack>
            )}
          </FormRow>
          <FormRow label={E.amount} required error={err('amount')}>
            {({ id, required, error }) => (
              <InputField id={id} required={required} aria-required={required || undefined} error={error} format="decimal" suffix="INR"
                value={v.amount} onChange={(e) => set({ amount: e.target.value })} />
            )}
          </FormRow>
          {paidThroughRow}
          {vendorRow}
          <FormRow label={E.expenseType} required>
            {() => (
              <RadioGroup label={E.expenseType} hideLabel layout="inline" value={v.expenseType}
                onChange={(n) => set({ expenseType: n as Expense['expenseType'] })}
                options={[{ value: 'goods', label: E.goods }, { value: 'services', label: E.services }]} />
            )}
          </FormRow>
          <FormRow label={v.expenseType === 'goods' ? E.hsn : E.sac}>
            {({ id }) => <InputField id={id} format="numeric" maxLength={8} value={v.sac} onChange={(e) => set({ sac: e.target.value.replace(/\D/g, '') })} />}
          </FormRow>
          {vendor ? (
            <>
              <FormRow label={E.gstTreatment}>
                {() => (
                  <Stack gap={1}>
                    <Text size="body">{gstTreatmentLabel(vendor.gstTreatment)}</Text>
                    {vendor.gstin ? <Text size="body-sm" tone="secondary">GSTIN: {vendor.gstin}</Text> : null}
                  </Stack>
                )}
              </FormRow>
              <FormRow label={E.sourceOfSupply} required>
                {({ id, required }) => (
                  <Select id={id} required={required} value={v.sourceOfSupply} options={PLACE_OPTIONS} onChange={(n) => set({ sourceOfSupply: n, tax: '' })} />
                )}
              </FormRow>
              <FormRow label={E.destinationOfSupply} required>
                {({ id, required }) => (
                  <Select id={id} required={required} value={v.destinationOfSupply} options={PLACE_OPTIONS} onChange={(n) => set({ destinationOfSupply: n, tax: '' })} />
                )}
              </FormRow>
              <FormRow label="Reverse Charge">
                {() => (
                  <Checkbox label={E.reverseCharge} selection={v.reverseCharge ? 'checked' : 'unchecked'}
                    onSelectionChange={(n) => set({ reverseCharge: n === 'checked' })} />
                )}
              </FormRow>
            </>
          ) : null}
          <FormRow label={E.tax}>
            {({ id }) => (
              <Select id={id} value={v.tax} options={[{ value: '', label: 'None' }, ...taxOptions]} placeholder="Select a Tax"
                onChange={(n) => set({ tax: n })} />
            )}
          </FormRow>
          {v.tax && rateOf(v.tax) ? (
            <FormRow label={E.amountIs}>
              {() => (
                <RadioGroup label={E.amountIs} hideLabel layout="inline" value={v.amountIs}
                  onChange={(n) => set({ amountIs: n as Expense['amountIs'] })}
                  options={[{ value: 'inclusive', label: E.taxInclusive }, { value: 'exclusive', label: E.taxExclusive }]} />
              )}
            </FormRow>
          ) : null}
        </>
      )}
      <FormRow label={E.invoiceNumber}>
        {({ id }) => <InputField id={id} value={v.reference} onChange={(e) => set({ reference: e.target.value })} />}
      </FormRow>
      <FormRow label={E.notes}>
        {({ id }) => (
          <Stack gap={2}>
            <Textarea id={id} rows={3} maxLength={500} value={v.notes} onChange={(e) => set({ notes: e.target.value })} />
            <Text size="body-sm" tone="secondary">{E.notesHelp}</Text>
          </Stack>
        )}
      </FormRow>
      <FormRow label={E.customerName}>
        {({ id }) => (
          <Stack gap={4}>
            <Select id={id} value={v.customerId} options={[{ value: '', label: 'None' }, ...customerOptions]} placeholder={E.selectCustomer}
              onChange={(n) => set({ customerId: n, billable: n ? v.billable : false })} />
            {v.customerId ? (
              <Inline gap={6} align="center">
                <Checkbox label={E.billable} selection={v.billable ? 'checked' : 'unchecked'} onSelectionChange={(n) => set({ billable: n === 'checked' })} />
                {v.billable && !mileage ? (
                  <Inline gap={2} align="center">
                    <Text as="span" size="body">{E.markup}</Text>
                    <InputField aria-label={E.markup} format="decimal" suffix="%" value={v.markup} onChange={(e) => set({ markup: e.target.value })} />
                  </Inline>
                ) : null}
              </Inline>
            ) : null}
          </Stack>
        )}
      </FormRow>
    </FormSection>
  );

  const page = (
    <CreatePage
      reserveEndLane={tab === 'bulk'}
      footer={(
        <>
          <Button onClick={() => save(false)}>Save</Button>
          {mode !== 'edit' ? <Button emphasis="secondary" onClick={() => save(true)}>Save and New</Button> : null}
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
        {form}
      </Stack>
    </CreatePage>
  );

  return (
    <Stack gap={0} className="h-full min-h-0">
      <PageHeader type="create" title={title ?? E.newExpense} />
      {title ? page : (
        <Tabs
          items={[{ id: 'expense', label: E.recordExpense }, { id: 'mileage', label: E.recordMileage }, { id: 'bulk', label: E.bulkAdd }]}
          label={E.newExpense}
          value={tab}
          onChange={switchTab}
          inset="bleed"
          className="flex-1 min-h-0"
        >
          {/*  `bleed` pads the panel to the first tab's edge; the create page pads its own body, so it reaches back out. */}
          <Stack gap={0} className="h-full min-h-0 -mx-10">{page}</Stack>
        </Tabs>
      )}
    </Stack>
  );
}
