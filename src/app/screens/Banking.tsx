import { useMemo, useRef, useState } from 'react';
import {
  Banner, Button, Checkbox, CreatePage, DescriptionList, FormRow, FormSection, Inline, InputField, Menu, Modal,
  PageChrome, PageHeader, RadioGroup, Select, StatusBadge, Stack, Surface, Table, Tabs, Text, Textarea, useToast,
} from '@canon';
import type { MenuEntry, StatusBadgeStatus, TableColumn } from '@canon';
import {
  ACCOUNT_FILTERS, ACCOUNT_ICON, ACCOUNT_SECTIONS, BANKING_COPY as B, BANK_ACCOUNTS, BANK_TXNS, INCOME_ACCOUNTS,
  MONEY_IN_TYPES, MONEY_OUT_TYPES, OWNER_ACCOUNTS,
} from '../data/banking';
import type { AccountType, BankAccount, BankTxn } from '../data/banking';
import { EXPENSE_ACCOUNTS } from '../data/expenses';
import { VENDOR_OPTIONS } from '../data/vendors';
import { CUSTOMERS } from '../data/customers';
import { todayDdMmYyyy } from '../data/sales-txn';
import { formatINR } from '../data/home';
import { CLOSE, LU_MORE, THICK_PLUS } from '../data/books-glyphs';
import { caret, glyph } from './salesKit';
import { MenuButton } from './salesParts';

/**
 * BANKING — Books' Banking (the new UI: templates/banking/overview.hbs,
 * components/banking/bank-accounts-card.*, templates/banking/banking-profile.hbs,
 * templates/components/banking/new-bank.hbs), from @canon:
 *  · the overview: "All Accounts ⌄" (All / Active / Inactive), "Add Bank or
 *    Credit Card" and the ⋯ menu; one section per account type (Bank Account,
 *    Credit Card, Cash Accounts, Payment Clearing) of 800px account cards — the
 *    type tile, name, account number, Amount in Bank (hidden at 0), Amount in
 *    Zoho Books behind the eye toggle (masked until shown, as Books does) and the
 *    card's ⋯ (Edit Account, View Transactions, Mark as Inactive/Active, Delete);
 *  · an account: the header band (tile, name, More Details), "Add Transaction ▾"
 *    with Books' Money Out / Money In types, the ⋯, ✕ back to the overview, and
 *    the Account Transactions register with its running balance;
 *  · Add Bank or Credit Card / Edit Account: Select Account Type, Account Name,
 *    Account Code, Currency, Account Number, Bank Name, IFSC, Description, Make
 *    this primary; Save / Cancel; and each type's add-transaction dialog.
 * Composed the ZF canon's way: PageChrome + PageHeader over the overview, the
 * register a Table placement="page", the account form CreatePage + FormSection /
 * FormRow, and each add-transaction dialog FormRows in a Modal.
 * The org's accounts and their reconciliation with Home: data/banking.ts.
 */

const parse = (d: string) => { const [dd, mm, yy] = d.split('/').map(Number); return new Date(yy || 0, (mm || 1) - 1, dd || 1).getTime(); };
const validDate = (d: string) => /^\d{2}\/\d{2}\/\d{4}$/.test(d) && !Number.isNaN(parse(d));
const balanceOf = (txns: BankTxn[], id: string) => Math.round(txns.filter((t) => t.accountId === id).reduce((s, t) => s + t.amount, 0) * 100) / 100;

type FormState = { mode: 'new' } | { mode: 'edit'; id: string } | null;

/** A register line's state: categorised is settled; a manual entry is recorded but not matched to a feed. */
const TXN_TONE: Record<string, StatusBadgeStatus> = { Categorized: 'success', 'Manually Added': 'submitted' };

interface Props {
  creating: boolean;
  onCreate: () => void;
  onCreateDone: () => void;
}

export function Banking({ creating, onCreate, onCreateDone }: Props) {
  const toast = useToast();
  const [accounts, setAccounts] = useState<BankAccount[]>(BANK_ACCOUNTS);
  const [txns, setTxns] = useState<BankTxn[]>(BANK_TXNS);
  const [filter, setFilter] = useState('all');
  const [viewMenuOpen, setViewMenuOpen] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(null);
  const [confirm, setConfirm] = useState<string | null>(null);
  const kebab = useRef<HTMLButtonElement>(null);
  const [kebabOpen, setKebabOpen] = useState(false);

  const shown = accounts.filter((a) => (filter === 'active' ? a.active : filter === 'inactive' ? !a.active : true));
  const setActive = (id: string, active: boolean) => {
    setAccounts((all) => all.map((a) => (a.id === id ? { ...a, active } : a)));
    toast.success(active ? B.accountActive : B.accountInactive);
  };
  const remove = (id: string) => {
    setAccounts((all) => all.filter((a) => a.id !== id));
    setTxns((all) => all.filter((t) => t.accountId !== id));
    if (openId === id) setOpenId(null);
    setConfirm(null);
    toast.success(B.accountDeleted);
  };
  const cardActions = (a: BankAccount): MenuEntry[] => [
    { id: 'edit', label: B.editAccount, onSelect: () => setForm({ mode: 'edit', id: a.id }) },
    { id: 'view', label: B.viewTransactions, onSelect: () => setOpenId(a.id) },
    ...(a.type === 'bank' || a.type === 'credit_card'
      ? [{ id: 'import', label: B.importStatement, onSelect: () => toast.info('Import Statement opens Books\' statement importer, which is not part of this preview.') }]
      : []),
    a.active
      ? { id: 'inactive', label: B.markInactive, onSelect: () => setActive(a.id, false) }
      : { id: 'active', label: B.markActive, onSelect: () => setActive(a.id, true) },
    { id: 'delete', label: B.delete, onSelect: () => setConfirm(a.id) },
  ];

  /* ── the form ─────────────────────────────────────────────────────────── */
  if (creating || form) {
    const base = form?.mode === 'edit' ? accounts.find((a) => a.id === form.id) : undefined;
    const close = () => { setForm(null); if (creating) onCreateDone(); };
    return (
      <AccountForm
        key={base ? `edit-${base.id}` : 'new'}
        initial={base}
        onCancel={close}
        onSave={(a) => {
          if (base) {
            setAccounts((all) => all.map((x) => (x.id === base.id ? { ...a, id: base.id } : a.primary ? { ...x, primary: false } : x)));
            toast.success(B.accountUpdated);
          } else {
            const id = `acc-${Date.now()}`;
            setAccounts((all) => [...all.map((x) => (a.primary ? { ...x, primary: false } : x)), { ...a, id }]);
            toast.success(B.accountAdded);
          }
          close();
        }}
      />
    );
  }

  const open = openId ? accounts.find((a) => a.id === openId) : undefined;

  const kebabEntries: MenuEntry[] = [
    { id: 'import', label: B.importStatement, icon: 'import', onSelect: () => toast.info('Import Statement opens Books\' statement importer, which is not part of this preview.') },
    { id: 'consents', label: B.manageConsents, onSelect: () => toast.info('Manage Consents lists your bank-feed consents; this org has no bank feeds.') },
    { id: 'statements', label: B.bankStatements, onSelect: () => toast.info('Bank Statements opens the statement inbox, which is not part of this preview.') },
    { id: 'autoupload', label: B.autoUpload, onSelect: () => toast.info('Statements forwarded to your inbox address are imported automatically in Books.') },
    { separator: true },
    { id: 'prefs', label: B.preferences, icon: 'settings', onSelect: () => toast.info('Preferences open Settings → Banking.') },
    { id: 'old', label: B.switchOldUi, onSelect: () => toast.info('The old Banking UI is not part of this preview.') },
  ];

  return (
    <>
      {open ? (
        <AccountProfile
          account={open}
          txns={txns.filter((t) => t.accountId === open.id)}
          balance={balanceOf(txns, open.id)}
          actions={cardActions(open)}
          onClose={() => setOpenId(null)}
          onAdd={(t) => { setTxns((all) => [...all, { ...t, id: `bt-${Date.now()}`, accountId: open.id }]); toast.success(B.txnAdded); }}
          accounts={accounts}
        />
      ) : (
        <Stack gap={0} className="h-full min-h-0">
          <PageChrome>
            <PageHeader
              type="list"
              title={ACCOUNT_FILTERS.find((f) => f.id === filter)?.label ?? ACCOUNT_FILTERS[0].label}
              views={ACCOUNT_FILTERS}
              onViewChange={(v) => { setFilter(v); setViewMenuOpen(false); }}
              viewMenuOpen={viewMenuOpen}
              onViewMenuToggle={() => setViewMenuOpen((o) => !o)}
              cta={{ label: B.addAccount, icon: 'plus', onSelect: onCreate }}
              trailing={[{
                id: 'more', label: B.more, icon: 'more', ref: kebab, expanded: kebabOpen,
                onSelect: () => setKebabOpen((o) => !o),
              }]}
            />
          </PageChrome>
          {/* Books' overview is a column of account cards, not a table — so the
              bounded white region holds the cards and scrolls them. */}
          <Surface tone="default" pad={0} radius="none" className="flex-1 min-h-0 overflow-auto px-10 pt-4">
            {shown.length === 0 ? (
              <Stack gap={0} align="center" className="py-20">
                <Text size="body" tone="secondary">{ACCOUNT_FILTERS.find((f) => f.id === filter)?.empty}</Text>
              </Stack>
            ) : ACCOUNT_SECTIONS.map((sec) => {
              const list = shown.filter((a) => a.type === sec.type);
              if (!list.length) return null;
              return (
                <Stack key={sec.type} gap={0} className="mb-15">
                  <Stack gap={0} className="sticky top-0 z-10 bg-surface-default py-5">
                    <Text as="h2" size="body-lg" weight="medium">{sec.title}</Text>
                  </Stack>
                  <Stack gap={10} className="max-w-bank-cards">
                    {list.map((a) => (
                      <AccountCard key={a.id} account={a} balance={balanceOf(txns, a.id)} actions={cardActions(a)} onOpen={() => setOpenId(a.id)} />
                    ))}
                  </Stack>
                </Stack>
              );
            })}
          </Surface>
        </Stack>
      )}

      <Menu anchor={kebab} open={kebabOpen} onClose={() => setKebabOpen(false)} align="end" label={B.more} entries={kebabEntries} />

      <Modal
        open={Boolean(confirm)}
        variant="confirm"
        width="sm"
        title="Delete account"
        icon={<img src="/illustrations/books/caution.svg" alt="" className="size-16 object-contain" />}
        onRequestClose={() => setConfirm(null)}
        primaryAction={{ label: 'Delete', onSelect: () => confirm && remove(confirm) }}
        secondaryAction={{ label: 'Cancel', onSelect: () => setConfirm(null) }}
      >
        <Text size="body">Are you sure you want to delete this account? Its transactions will be deleted too.</Text>
      </Modal>
    </>
  );
}

/* ── the type tile ─────────────────────────────────────────────────────────── */

function AccountTile({ type }: { type: AccountType }) {
  return (
    <Surface tone="default" border="divider" radius="lg" pad={0} elevation="raised"
      className="flex-none size-bank-tile flex items-center justify-center">
      <img src={ACCOUNT_ICON[type]} alt="" className="size-icon-xl object-contain" />
    </Surface>
  );
}

/* ── an account card ───────────────────────────────────────────────────────── */

function AccountCard({ account: a, balance, actions, onOpen }: {
  account: BankAccount;
  balance: number;
  actions: MenuEntry[];
  onOpen: () => void;
}) {
  const [masked, setMasked] = useState(true);
  return (
    <Surface tone="default" border="default" radius="xl" pad={10}>
      <Inline gap={10} align="start">
        <Inline gap={8} align="center" className="flex-1 min-w-0">
          <AccountTile type={a.type} />
          <Stack gap={1} className="min-w-0">
            <Button emphasis="tertiary" intent="neutral" onClick={onOpen} className="self-start">
              <Text as="span" size="body" weight="semibold" tone={a.active ? 'default' : 'secondary'}>{a.name}</Text>
            </Button>
            {a.number ? (
              <Text size="caption" tone="secondary">{B.accountNo}: <Text as="span" size="inherit" weight="semibold" tone="default">{a.number}</Text></Text>
            ) : null}
          </Stack>
        </Inline>
        <Stack gap={1} align="end" className={a.bankBalance === 0 ? 'invisible' : undefined} aria-hidden="true">
          <Text size="caption" tone="secondary">{B.amountInBank}</Text>
          <Text size="body" weight="semibold" tone="secondary">{formatINR(a.bankBalance)}</Text>
        </Stack>
        <Stack gap={1} align="end">
          <Text size="caption" tone="secondary">{B.amountInBooks}</Text>
          <Inline gap={2} align="center">
            <Text size="body" weight="semibold" tone="secondary">{masked ? '*******' : formatINR(balance)}</Text>
            <Button emphasis="tertiary" size="sm" label={masked ? B.showBalance : B.hideBalance}
              icon={<img src={`/illustrations/books/banking/${masked ? 'eye-open' : 'eye-hide'}.svg`} alt="" className="size-full" />}
              onClick={() => setMasked((m) => !m)} />
          </Inline>
        </Stack>
        <MenuButton iconOnly label={B.more} icon={glyph(LU_MORE)} entries={actions} align="end" />
      </Inline>
    </Surface>
  );
}

/* ── an account's profile ──────────────────────────────────────────────────── */

const TYPE_LABEL: Record<AccountType, string> = { bank: 'Bank', credit_card: 'Credit Card', cash: 'Cash', payment_clearing: 'Payment Clearing' };

function AccountProfile({ account: a, txns, balance, actions, accounts, onClose, onAdd }: {
  account: BankAccount;
  txns: BankTxn[];
  balance: number;
  actions: MenuEntry[];
  accounts: BankAccount[];
  onClose: () => void;
  onAdd: (t: Omit<BankTxn, 'id' | 'accountId'>) => void;
}) {
  const addRef = useRef<HTMLButtonElement>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [details, setDetails] = useState(false);
  const [adding, setAdding] = useState<{ type: string; direction: 'in' | 'out' } | null>(null);

  const rows = useMemo(() => {
    const sorted = [...txns].sort((x, y) => parse(x.date) - parse(y.date));
    const running = sorted.reduce<number[]>((acc, t) => [...acc, Math.round(((acc.at(-1) ?? 0) + t.amount) * 100) / 100], []);
    return sorted.map((t, i) => ({ ...t, running: running[i] })).reverse();
  }, [txns]);

  type Line = BankTxn & { running: number };
  const registerColumns: TableColumn<Line>[] = [
    { id: 'date', header: 'Date', cell: (t) => <Text as="span">{t.date}</Text> },
    { id: 'ref', header: 'Reference#', cell: (t) => <Text as="span" tone="secondary">{t.reference}</Text> },
    { id: 'type', header: 'Type', cell: (t) => <Text as="span" weight="medium">{t.type}</Text> },
    { id: 'details', header: 'Details', cell: (t) => <Text as="span" truncate>{t.details}</Text> },
    { id: 'status', header: 'Status', cell: (t) => <StatusBadge status={TXN_TONE[t.status] ?? 'unclassified'}>{t.status}</StatusBadge> },
    { id: 'in', header: 'Deposits', align: 'end', cell: (t) => <Text as="span">{t.amount > 0 ? formatINR(t.amount) : ''}</Text> },
    { id: 'out', header: 'Withdrawals', align: 'end', cell: (t) => <Text as="span">{t.amount < 0 ? formatINR(-t.amount) : ''}</Text> },
    { id: 'run', header: 'Running Balance', align: 'end', cell: (t) => <Text as="span" weight="medium">{formatINR(t.running)}</Text> },
  ];

  const addEntries: MenuEntry[] = [
    { heading: B.moneyOut },
    ...MONEY_OUT_TYPES.map((t) => ({ id: `out-${t}`, label: t, onSelect: () => setAdding({ type: t, direction: 'out' as const }) })),
    { separator: true },
    { heading: B.moneyIn },
    ...MONEY_IN_TYPES.map((t) => ({ id: `in-${t}`, label: t, onSelect: () => setAdding({ type: t, direction: 'in' as const }) })),
  ];

  return (
    <Stack gap={0} className="h-full min-h-0">
      <Surface tone="band" radius="none" pad={0} className="px-10 pt-bs-5 border-0 border-b border-solid border-list-rule">
        <Inline gap={6} align="start">
          <Inline gap={6} align="center" className="flex-1 min-w-0">
            <AccountTile type={a.type} />
            <Stack gap={1} className="min-w-0">
              <Text as="h1" size="subheading" weight="semibold">{a.name}</Text>
              <Inline gap={4} align="center">
                {a.number ? <Text size="caption" tone="secondary">{B.accountNo}: <Text as="span" size="inherit" weight="semibold" tone="inherit">{a.number}</Text></Text> : null}
                <Button emphasis="tertiary" size="sm" aria-expanded={details} onClick={() => setDetails((d) => !d)}>{B.moreDetails}</Button>
              </Inline>
            </Stack>
          </Inline>
          <Inline gap={3} align="center" className="flex-none">
            <Button ref={addRef} size="sm" icon={glyph(THICK_PLUS)} iconRight={caret} aria-haspopup="menu" aria-expanded={addOpen}
              disabled={!a.active} onClick={() => setAddOpen((o) => !o)}>{B.addTransaction}</Button>
            <MenuButton iconOnly label={B.more} icon={glyph(LU_MORE)} entries={actions.filter((e) => !('id' in e) || e.id !== 'view')} align="end" />
            <DetailsHeaderClose onClose={onClose} />
          </Inline>
        </Inline>
        {details ? (
          <Surface tone="default" border="divider" radius="lg" pad={10} className="mt-bs-4 max-w-bank-cards">
            <Inline gap={12} align="start" wrap>
              <Stack gap={1}>
                <Text size="caption" tone="secondary">{B.amountInBooks}</Text>
                <Text size="body-lg" weight="semibold">{formatINR(balance)}</Text>
              </Stack>
              <DescriptionList layout="inline" gap={4} className="flex-1 min-w-0" items={[
                { label: 'Account Type', value: TYPE_LABEL[a.type] },
                ...(a.code ? [{ label: B.accountCode, value: a.code }] : []),
                { label: B.currency, value: a.currency },
                ...(a.bankName ? [{ label: B.bankName, value: a.bankName }] : []),
                ...(a.ifsc ? [{ label: B.ifsc, value: a.ifsc }] : []),
                ...(a.description ? [{ label: B.description, value: a.description }] : []),
              ]} />
            </Inline>
          </Surface>
        ) : null}
        <Tabs items={[{ id: 'txns', label: B.accountTransactions }]} value="txns" onChange={() => undefined} label={B.accountTransactions}
          size="sm" labels="plain" inset="none" className="mt-bs-6">{null}</Tabs>
      </Surface>
      <Surface tone="default" pad={0} radius="none" className="flex-1 min-h-0">
        <Table
          caption={`${a.name} — ${B.accountTransactions}`}
          columns={registerColumns}
          rows={rows}
          rowKey={(t) => t.id}
          placement="page"
          empty={<Text tone="secondary">There are no transactions in this account.</Text>}
        />
      </Surface>

      <Menu anchor={addRef} open={addOpen} onClose={() => setAddOpen(false)} label={B.addTransaction} entries={addEntries} />
      {adding ? (
        <AddTxnModal
          key={adding.type}
          type={adding.type}
          direction={adding.direction}
          account={a}
          accounts={accounts}
          onClose={() => setAdding(null)}
          onSave={(t) => { onAdd(t); setAdding(null); }}
        />
      ) : null}
    </Stack>
  );
}

/** Books' "|  ✕" — a rule, then the close back to the overview. */
function DetailsHeaderClose({ onClose }: { onClose: () => void }) {
  return (
    <Stack gap={0} className="ms-bs-1 ps-bs-2 border-0 border-s border-solid border-list-rule">
      <Button emphasis="tertiary" intent="neutral" size="sm" icon={glyph(CLOSE)} label="Close" onClick={onClose} />
    </Stack>
  );
}

/* ── add transaction ───────────────────────────────────────────────────────── */

function counterFor(type: string, account: BankAccount, accounts: BankAccount[]) {
  const others = accounts.filter((x) => x.id !== account.id && x.active).map((x) => ({ value: x.name, label: x.name, group: TYPE_LABEL[x.type] }));
  const customers = CUSTOMERS.filter((c) => c.active).map((c) => ({ value: c.displayName, label: c.displayName }));
  const vendors = VENDOR_OPTIONS.map((o) => ({ ...o, value: o.label }));
  switch (type) {
    case 'Expense': case 'Employee Reimbursement': case 'Expense Refund': return { label: 'Expense Account', options: EXPENSE_ACCOUNTS };
    case 'Transfer To Another Account': case 'Deposit To Other Accounts': case 'Card Payment': return { label: 'To Account', options: others };
    case 'Transfer From Another Account': return { label: 'From Account', options: others };
    case 'Vendor Advance': case 'Vendor Payment': case 'Vendor Payment Refund': return { label: 'Vendor', options: vendors };
    case 'Customer Advance': case 'Customer Payment': return { label: 'Customer', options: customers };
    case 'Owner Drawings': return { label: 'To Account', options: OWNER_ACCOUNTS };
    case "Owner's Contribution": return { label: 'From Account', options: OWNER_ACCOUNTS };
    default: return { label: 'From Account', options: INCOME_ACCOUNTS };
  }
}

function AddTxnModal({ type, direction, account, accounts, onClose, onSave }: {
  type: string;
  direction: 'in' | 'out';
  account: BankAccount;
  accounts: BankAccount[];
  onClose: () => void;
  onSave: (t: Omit<BankTxn, 'id' | 'accountId'>) => void;
}) {
  const counter = counterFor(type, account, accounts);
  const [v, setV] = useState({ date: todayDdMmYyyy(), amount: '', counter: '', reference: '', description: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (patch: Partial<typeof v>) => setV((cur) => ({ ...cur, ...patch }));
  const save = () => {
    const e: Record<string, string> = {};
    if (!validDate(v.date)) e.date = B.dateEmpty;
    if (!(Number(v.amount) > 0)) e.amount = B.amountEmpty;
    if (!v.counter) e.counter = B.counterEmpty;
    setErrors(e);
    if (Object.keys(e).length) return;
    const amt = Math.round(Number(v.amount) * 100) / 100;
    onSave({ date: v.date, type, reference: v.reference, details: v.counter, amount: direction === 'in' ? amt : -amt, status: 'Manually Added' });
  };
  return (
    <Modal
      open
      width="md"
      title={type}
      onRequestClose={onClose}
      primaryAction={{ label: 'Save', onSelect: save }}
      secondaryAction={{ label: 'Cancel', onSelect: onClose }}
    >
      <Stack gap={12}>
        {Object.keys(errors).length ? <ErrorBanner errors={errors} /> : null}
        <FormRow label={direction === 'out' ? 'From Account' : 'To Account'}>
          {({ id }) => <InputField id={id} value={account.name} disabled />}
        </FormRow>
        <FormRow label={counter.label} required error={errors.counter}>
          {({ id, required, error, describedBy }) => (
            <Select id={id} required={required} error={error} ariaDescribedBy={describedBy} placeholder="Select an account"
              value={v.counter} options={counter.options} onChange={(n) => set({ counter: n })} />
          )}
        </FormRow>
        <FormRow label="Date" required error={errors.date}>
          {({ id, required, error, describedBy }) => (
            <InputField id={id} required={required} error={error} aria-describedby={describedBy} format="date" placeholder="dd/MM/yyyy"
              value={v.date} onChange={(e) => set({ date: e.target.value })} />
          )}
        </FormRow>
        <FormRow label="Amount" required error={errors.amount}>
          {({ id, required, error, describedBy }) => (
            <InputField id={id} required={required} error={error} aria-describedby={describedBy} format="decimal" suffix={account.currency}
              placeholder="0.00" value={v.amount} onChange={(e) => set({ amount: e.target.value })} />
          )}
        </FormRow>
        <FormRow label="Reference#">
          {({ id }) => <InputField id={id} value={v.reference} onChange={(e) => set({ reference: e.target.value })} />}
        </FormRow>
        <FormRow label={B.description}>
          {({ id }) => <Textarea id={id} rows={3} maxLength={500} value={v.description} onChange={(e) => set({ description: e.target.value })} />}
        </FormRow>
      </Stack>
    </Modal>
  );
}

/* ── Add Bank or Credit Card / Edit Account ────────────────────────────────── */

const CURRENCIES = [{ value: 'INR', label: 'INR - Indian Rupee' }, { value: 'USD', label: 'USD - United States Dollar' }, { value: 'EUR', label: 'EUR - Euro' }];

function AccountForm({ initial, onCancel, onSave }: {
  initial?: BankAccount;
  onCancel: () => void;
  onSave: (a: BankAccount) => void;
}) {
  const [v, setV] = useState<BankAccount>(() => initial ?? {
    id: '', name: '', type: 'bank', code: '', number: '', bankName: '', ifsc: '', currency: 'INR', description: '',
    primary: false, active: true, bankBalance: 0,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (patch: Partial<BankAccount>) => setV((cur) => ({ ...cur, ...patch }));
  const cash = v.type === 'cash' || v.type === 'payment_clearing';
  const save = () => {
    const e: Record<string, string> = {};
    if (!v.name.trim()) e.name = B.accountNameEmpty;
    setErrors(e);
    if (Object.keys(e).length) return;
    onSave({ ...v, name: v.name.trim() });
  };
  return (
    <Stack gap={0} className="h-full min-h-0">
      <PageHeader type="create" title={initial ? B.editAccount : B.addAccount} />
      <CreatePage
        footer={(
          <>
            <Button onClick={save}>Save</Button>
            <Button emphasis="secondary" onClick={onCancel}>Cancel</Button>
          </>
        )}
      >
        <Stack gap={0}>
          {Object.keys(errors).length ? <Stack gap={0} className="pb-12"><ErrorBanner errors={errors} /></Stack> : null}
          <FormSection last>
            {!initial ? (
              <FormRow label={B.selectAccountType} required>
                {({ required }) => (
                  <RadioGroup label={B.selectAccountType} hideLabel layout="inline" required={required} value={v.type}
                    onChange={(n) => set({ type: n as AccountType })}
                    options={[{ value: 'bank', label: B.bank }, { value: 'credit_card', label: B.creditCard }]} />
                )}
              </FormRow>
            ) : null}
            <FormRow label={B.accountName} required error={errors.name}>
              {({ id, required, error, describedBy }) => (
                <Stack gap={2}>
                  <InputField id={id} required={required} error={error} aria-describedby={describedBy}
                    value={v.name} onChange={(e) => set({ name: e.target.value })} />
                  <Text size="caption" tone="secondary">{B.accountNameHelp}</Text>
                </Stack>
              )}
            </FormRow>
            <FormRow label={B.accountCode}>
              {({ id }) => <InputField id={id} value={v.code} onChange={(e) => set({ code: e.target.value })} />}
            </FormRow>
            <FormRow label={B.currency} required>
              {({ id, required }) => (
                <Select id={id} required={required} value={v.currency} options={CURRENCIES} disabled={Boolean(initial)}
                  onChange={(n) => set({ currency: n })} />
              )}
            </FormRow>
            {!cash ? (
              <>
                <FormRow label={B.accountNo}>
                  {({ id }) => <InputField id={id} value={v.number} onChange={(e) => set({ number: e.target.value.replace(/[^\dX]/gi, '') })} />}
                </FormRow>
                <FormRow label={B.bankName}>
                  {({ id }) => <InputField id={id} value={v.bankName} onChange={(e) => set({ bankName: e.target.value })} />}
                </FormRow>
                {v.type === 'bank' ? (
                  <FormRow label={B.ifsc}>
                    {({ id }) => <InputField id={id} value={v.ifsc} maxLength={11} onChange={(e) => set({ ifsc: e.target.value.toUpperCase() })} />}
                  </FormRow>
                ) : null}
              </>
            ) : null}
            <FormRow label={B.description}>
              {({ id }) => (
                <Stack gap={2}>
                  <Textarea id={id} rows={3} maxLength={500} value={v.description} onChange={(e) => set({ description: e.target.value })} />
                  <Text size="caption" tone="secondary">{B.descriptionHelp}</Text>
                </Stack>
              )}
            </FormRow>
            {!cash ? (
              <Checkbox label={B.makePrimary} selection={v.primary ? 'checked' : 'unchecked'} onSelectionChange={(n) => set({ primary: n === 'checked' })} />
            ) : null}
          </FormSection>
        </Stack>
      </CreatePage>
    </Stack>
  );
}

/** The form's error summary: what to fix, one line each (each row also marks itself). */
function ErrorBanner({ errors }: { errors: Record<string, string> }) {
  return (
    <Banner tone="danger">
      <Stack gap={1}>{Object.values(errors).map((m) => <Text key={m} size="body" tone="inherit">{m}</Text>)}</Stack>
    </Banner>
  );
}

