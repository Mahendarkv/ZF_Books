import { useMemo, useRef, useState } from 'react';
import {
  ActionBar, Banner, Button, Checkbox, ColumnConfig, DescriptionList, Field, Inline, Menu, MiniList, Modal, PageChrome, PageHeader,
  Select, SplitView, Stack, Surface, Table, Text, Textarea, useToast,
} from '@canon';
import type { ColumnConfigItem, MenuEntry, MiniListItem, TableColumn, TableSort } from '@canon';
import { ACCOUNT_TYPES, COA_COPY as C, COA_VIEWS, groupOf } from '../data/accounts';
import type { Account } from '../data/accounts';
import { formatINR } from '../data/home';
import { fmt2 } from '../data/sales-txn';
import { DELETE, EDIT, LOCK, LU_MORE } from '../data/books-glyphs';
import { downloadCsv, glyph } from './salesKit';
import { DetailsHeader } from './salesParts';
import { accountTransactions, balances, updateAccounting, useAccounting, useLedger } from './useAccounting';

/**
 * CHART OF ACCOUNTS — Books' Accountant → Chart of Accounts (zohobooks_web
 * templates/accountant/chartofaccounts/list.hbs, list/details.hbs), from @canon:
 *  · the list: "Active Accounts ⌄" (Books' eight views), "+ New", the ⋯ menu
 *    (Import / Export Chart of Accounts, Refresh List); Account Name (the lock
 *    on system accounts, sub-accounts under their parent), Account Code,
 *    Account Type, Parent Account Name; bulk Mark as Active / Inactive, Delete;
 *  · an account beside the 360 list: its type over the name, Edit, ⋯ (Mark as
 *    Active/Inactive, Delete), the Closing Balance, the description and the
 *    Recent Transactions that posted to it (Date · Transaction Details · Type ·
 *    Debit · Credit), "Show more details";
 *  · Create / Edit Account: Account Type with Books' type help, Account Name,
 *    Make this a sub-account → Parent Account, Account Code, Description, Add to
 *    the watchlist.
 * Balances are the posted ledger's (useAccounting.ts), so they follow every
 * invoice, bill, payment, expense and published journal.
 */

/** Books' closing balance: the amount with its side, ₹30,798.55 (Cr). */
const drCr = (balance: number) => (balance ? `${formatINR(Math.abs(balance))} (${balance > 0 ? 'Dr' : 'Cr'})` : formatINR(0));
const lockIcon = <Stack gap={0} className="size-icon-xs flex-none text-text-tertiary">{LOCK}</Stack>;
const LAYOUT: ColumnConfigItem[] = [
  { id: 'name', label: C.accountName, visible: true, locked: true },
  { id: 'code', label: C.accountCode, visible: true },
  { id: 'type', label: C.accountType, visible: true },
  { id: 'parent', label: C.parentAccountName, visible: true },
];

interface Props {
  creating: boolean;
  onCreate: () => void;
  onCreateDone: () => void;
}

export function ChartOfAccounts({ creating, onCreate, onCreateDone }: Props) {
  const toast = useToast();
  const { accounts } = useAccounting();
  const ledger = useLedger();
  const bal = useMemo(() => balances(ledger), [ledger]);
  const [view, setView] = useState('active');
  const [viewMenuOpen, setViewMenuOpen] = useState(false);
  const [sort, setSort] = useState<TableSort | undefined>(undefined);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [openId, setOpenId] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<string[] | null>(null);
  const moreRef = useRef<HTMLButtonElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [layout, setLayout] = useState<ColumnConfigItem[]>(LAYOUT);
  const [configOpen, setConfigOpen] = useState(false);

  const used = useMemo(() => new Set(ledger.map((p) => p.account)), [ledger]);
  const list = useMemo(() => {
    const filtered = accounts.filter((a) => {
      if (view === 'all') return true;
      if (view === 'active') return a.active;
      if (view === 'inactive') return !a.active;
      return groupOf(a.type) === view;
    });
    if (sort) {
      const key = (a: Account) => (sort.columnId === 'type' ? `${a.type} ${a.name}` : sort.columnId === 'code' ? a.code
        : sort.columnId === 'parent' ? a.parent : a.name);
      return [...filtered].sort((a, b) => (sort.direction === 'asc' ? 1 : -1) * key(a).localeCompare(key(b)));
    }
    //  Books' order: by account name, each parent followed by its sub-accounts.
    const names = new Set(filtered.map((a) => a.name));
    const roots = filtered.filter((a) => !a.parent || !names.has(a.parent)).sort((a, b) => a.name.localeCompare(b.name));
    return roots.flatMap((r) => [r, ...filtered.filter((a) => a.parent === r.name).sort((a, b) => a.name.localeCompare(b.name))]);
  }, [accounts, view, sort]);

  const deletable = (a: Account) => !a.system && !used.has(a.name) && !accounts.some((x) => x.parent === a.name);
  const remove = (ids: string[]) => {
    const targets = accounts.filter((a) => ids.includes(a.id));
    const blocked = targets.filter((a) => !deletable(a));
    if (blocked.length) {
      toast.error(blocked.some((a) => a.system) ? C.lockHelp : C.hasTransactions);
      setConfirm(null);
      return;
    }
    updateAccounting((s) => ({ accounts: s.accounts.filter((a) => !ids.includes(a.id)) }));
    setSelected(new Set());
    if (openId && ids.includes(openId)) setOpenId(null);
    setConfirm(null);
    toast.success(C.deleted);
  };
  const setActive = (ids: string[], active: boolean) => {
    const skip = accounts.filter((a) => ids.includes(a.id) && a.system && !active);
    if (skip.length && skip.length === ids.length) { toast.error(C.lockHelp); return; }
    updateAccounting((s) => ({ accounts: s.accounts.map((a) => (ids.includes(a.id) && !(a.system && !active) ? { ...a, active } : a)) }));
    setSelected(new Set());
    toast.success(active ? C.markedActive : C.markedInactive);
  };

  const formOpen = creating || editing !== null;
  const editingAccount = editing ? accounts.find((a) => a.id === editing) : undefined;
  const closeForm = () => { setEditing(null); if (creating) onCreateDone(); };

  const moreEntries: MenuEntry[] = [
    { id: 'import', label: 'Import Chart of Accounts', icon: 'import', onSelect: () => toast.info('Import opens Books\' import wizard, which is not part of this preview.') },
    { id: 'export', label: 'Export Chart of Accounts', icon: 'export', onSelect: () => downloadCsv('Chart_of_Accounts.csv',
      ['Account Name', 'Account Code', 'Account Type', 'Parent Account', 'Description', 'Account Status'],
      accounts.map((a) => [a.name, a.code, a.type, a.parent, a.description, a.active ? 'Active' : 'Inactive'])) },
    { separator: true },
    { id: 'refresh', label: 'Refresh List', icon: 'refresh', onSelect: () => setSelected(new Set()) },
  ];
  const viewLabel = COA_VIEWS.find((v) => v.id === view)?.label ?? COA_VIEWS[0].label;
  const changeView = (v: string) => { setView(v); setSelected(new Set()); setViewMenuOpen(false); };
  const bulk = (density?: 'compact') => (selected.size ? (
    <ActionBar
      density={density}
      count={selected.size}
      total={list.length}
      actions={[
        { id: 'active', label: 'Mark as Active', onSelect: () => setActive([...selected], true) },
        { id: 'inactive', label: 'Mark as Inactive', onSelect: () => setActive([...selected], false) },
        { id: 'delete', label: 'Delete', onSelect: () => setConfirm([...selected]) },
      ]}
      onClear={() => setSelected(new Set())}
    />
  ) : undefined);

  //  The identifying column: a link, with Books' lock on a system account and
  //  a sub-account indented under its parent.
  const nameCell = (a: Account) => (
    <Inline gap={2} align="center" className={a.parent ? 'ps-6' : undefined}>
      {a.system ? lockIcon : null}
      <Text as="a" href="#" tone={a.active ? 'link' : 'tertiary'} weight="medium" onClick={() => setOpenId(a.id)}>{a.name}</Text>
    </Inline>
  );
  const allColumns: TableColumn<Account>[] = [
    { id: 'name', header: C.accountName, sortable: true, cell: nameCell },
    { id: 'code', header: C.accountCode, sortable: true, cell: (a) => <Text as="span" tone="secondary">{a.code}</Text> },
    { id: 'type', header: C.accountType, sortable: true, cell: (a) => <Text as="span">{a.type}</Text> },
    { id: 'parent', header: C.parentAccountName, sortable: true, cell: (a) => <Text as="span" tone="secondary">{a.parent}</Text> },
  ];
  const byId = new Map(allColumns.map((c) => [c.id, c]));
  const columns = layout.filter((l) => l.visible).map((l) => byId.get(l.id)).filter((c): c is TableColumn<Account> => Boolean(c));

  const items: MiniListItem[] = list.map((a) => ({
    id: a.id,
    name: a.name,
    meta: [a.type, ...(a.code ? [a.code] : [])],
    ...(a.active ? {} : { status: 'Inactive', statusVariant: 'inactive' as const }),
  }));

  const open = openId ? accounts.find((a) => a.id === openId) : undefined;

  return (
    <>
      {open ? (
        <SplitView
          list={(
            <MiniList
              label={C.title}
              items={items}
              activeId={open.id}
              onActivate={setOpenId}
              selection={{ selected, onChange: setSelected }}
              views={COA_VIEWS}
              viewId={view}
              onViewChange={changeView}
              onCreate={onCreate}
              moreEntries={moreEntries}
              bar={bulk('compact')}
            />
          )}
        >
          <AccountDetails
            account={open}
            balance={bal.get(open.name) ?? 0}
            txns={accountTransactions(ledger, open.name)}
            canDelete={deletable(open)}
            onClose={() => setOpenId(null)}
            onEdit={() => setEditing(open.id)}
            onToggleActive={() => setActive([open.id], !open.active)}
            onDelete={() => setConfirm([open.id])}
          />
        </SplitView>
      ) : (
        <Stack gap={0} className="h-full min-h-0">
          <PageChrome bar={bulk()}>
            <PageHeader
              type="list"
              title={viewLabel}
              views={COA_VIEWS}
              onViewChange={changeView}
              viewMenuOpen={viewMenuOpen}
              onViewMenuToggle={() => setViewMenuOpen((o) => !o)}
              cta={{ label: 'New', icon: 'plus', onSelect: onCreate }}
              trailing={[{
                id: 'more', label: 'More actions for Chart of Accounts', icon: 'more', ref: moreRef, expanded: menuOpen,
                onSelect: () => setMenuOpen((o) => !o),
              }]}
            />
          </PageChrome>
          <Surface tone="default" pad={0} radius="none" className="flex-1 min-h-0">
            <Table
              caption={`${viewLabel} — ${list.length} records`}
              columns={columns}
              rows={list}
              rowKey={(a) => a.id}
              sort={sort}
              onSortChange={setSort}
              placement="page"
              onConfigure={{ label: 'Rearrange the columns', expanded: configOpen, onSelect: () => setConfigOpen(true) }}
              selection={{
                selected, onChange: setSelected,
                allLabel: `Select all ${list.length} accounts`, rowLabel: (a) => `Select ${a.name}`,
              }}
              empty={<Text tone="secondary">{C.empty}</Text>}
            />
          </Surface>
        </Stack>
      )}

      <Menu anchor={moreRef} open={menuOpen} onClose={() => setMenuOpen(false)} align="end" label="More actions for Chart of Accounts" entries={moreEntries} />
      <ColumnConfig open={configOpen} onClose={() => setConfigOpen(false)} items={layout}
        onSave={(next) => { setLayout(next); setConfigOpen(false); }} />

      {formOpen ? (
        <AccountForm
          key={editing ?? 'new'}
          initial={editingAccount}
          accounts={accounts}
          onCancel={closeForm}
          onSave={(a) => {
            if (editingAccount) {
              updateAccounting((s) => ({
                accounts: s.accounts.map((x) => (x.id === a.id ? a : x.parent === editingAccount.name ? { ...x, parent: a.name } : x)),
              }));
              toast.success(C.updated);
            } else {
              updateAccounting((s) => ({ accounts: [...s.accounts, a] }));
              setOpenId(a.id);
              toast.success(C.created);
            }
            closeForm();
          }}
        />
      ) : null}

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
        <Text size="body">{C.deleteConfirm}</Text>
      </Modal>
    </>
  );
}

/* ── details ───────────────────────────────────────────────────────────────── */

function AccountDetails({ account: a, balance, txns, canDelete, onClose, onEdit, onToggleActive, onDelete }: {
  account: Account;
  balance: number;
  txns: ReturnType<typeof accountTransactions>;
  canDelete: boolean;
  onClose: () => void;
  onEdit: () => void;
  onToggleActive: () => void;
  onDelete: () => void;
}) {
  const [more, setMore] = useState(false);
  const shown = more ? txns : txns.slice(0, 5);
  const moreRef = useRef<HTMLButtonElement>(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const entries: MenuEntry[] = [
    ...(!a.system || !a.active ? [{ id: 'active', label: a.active ? 'Mark as Inactive' : 'Mark as Active', onSelect: onToggleActive }] : []),
    ...(canDelete ? [{ id: 'delete', label: 'Delete', icon: glyph(DELETE), onSelect: onDelete }] : []),
  ];
  return (
    <Stack gap={0} className="flex-1 min-w-0 min-h-0">
      <DetailsHeader
        eyebrow={a.type}
        title={a.name}
        onClose={onClose}
        tools={(
          <>
            <Button emphasis="secondary" size="sm" icon={glyph(EDIT)} label="Edit" onClick={onEdit} />
            {entries.length ? (
              <>
                <Button ref={moreRef} emphasis="secondary" size="sm" icon={glyph(LU_MORE)} label="More"
                  aria-haspopup="menu" aria-expanded={moreOpen} onClick={() => setMoreOpen((o) => !o)} />
                <Menu anchor={moreRef} open={moreOpen} onClose={() => setMoreOpen(false)} align="end" label="More" entries={entries} />
              </>
            ) : null}
          </>
        )}
      />
      <Stack gap={8} className="flex-1 min-h-0 overflow-auto px-10 py-bs-6">
        <Stack gap={2}>
          <Text size="body-sm" tone="secondary" className="uppercase">{C.closingBalance}</Text>
          <Text size="title" weight="medium">{drCr(balance)}</Text>
          {!a.active ? <Text size="body-sm" tone="secondary">Inactive</Text> : null}
        </Stack>
        {a.description ? (
          <Stack gap={1}>
            <Text size="body-sm" tone="secondary">{C.description}:</Text>
            <Text size="body">{a.description}</Text>
          </Stack>
        ) : null}
        {a.system ? (
          <Inline gap={2} align="center">
            {lockIcon}
            <Text size="body-sm" tone="secondary">{C.lockHelp}</Text>
          </Inline>
        ) : null}
        <Stack gap={4}>
          <Text as="h3" size="body-lg" weight="medium">{C.recentTransactions}</Text>
          <Table
            caption={C.recentTransactions}
            columns={[
              { id: 'date', header: 'Date', cell: (r) => <Text as="span">{r.date}</Text> },
              { id: 'details', header: 'Transaction Details', cell: (r) => <Text as="span">{[r.party, r.number].filter(Boolean).join(' - ') || r.type}</Text> },
              { id: 'type', header: 'Type', cell: (r) => <Text as="span" tone="secondary">{r.type}</Text> },
              { id: 'debit', header: 'Debit', align: 'end', cell: (r) => <Text as="span">{r.debit ? fmt2(r.debit) : ''}</Text> },
              { id: 'credit', header: 'Credit', align: 'end', cell: (r) => <Text as="span">{r.credit ? fmt2(r.credit) : ''}</Text> },
            ]}
            rows={shown}
            rowKey={(r) => r.txnId}
            empty={<Text tone="secondary">{C.noTransactions}</Text>}
          />
          {txns.length > 5 ? (
            <Inline>
              <Button emphasis="tertiary" size="sm" onClick={() => setMore((m) => !m)}>{more ? C.showLess : C.showMore}</Button>
            </Inline>
          ) : null}
        </Stack>
        <DescriptionList layout="inline" items={[
          { label: C.accountType, value: a.type },
          ...(a.code ? [{ label: C.accountCode, value: a.code }] : []),
          ...(a.parent ? [{ label: C.parentAccount, value: a.parent }] : []),
        ]} />
      </Stack>
    </Stack>
  );
}

/* ── create / edit ────────────────────────────────────────────────────────── */

function AccountForm({ initial, accounts, onCancel, onSave }: {
  initial?: Account;
  accounts: Account[];
  onCancel: () => void;
  onSave: (a: Account) => void;
}) {
  const [v, setV] = useState<Account>(() => initial ?? {
    id: `acc-${Date.now()}`, name: '', code: '', type: 'Other Current Asset', parent: '', description: '', system: false, active: true, watchlist: false,
  });
  const [sub, setSub] = useState(Boolean(initial?.parent));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (patch: Partial<Account>) => setV((cur) => ({ ...cur, ...patch }));
  const typeInfo = ACCOUNT_TYPES.find((t) => t.value === v.type);
  const parents = accounts
    .filter((a) => a.type === v.type && !a.parent && a.id !== v.id && a.active)
    .map((a) => ({ value: a.name, label: a.name }));

  const save = () => {
    const e: Record<string, string> = {};
    const name = v.name.trim();
    if (!name) e.name = C.nameEmpty;
    else if (accounts.some((a) => a.id !== v.id && a.name.toLowerCase() === name.toLowerCase())) e.name = C.nameTaken;
    if (sub && typeInfo?.canParent && !v.parent) e.parent = C.parentEmpty;
    setErrors(e);
    if (Object.keys(e).length) return;
    onSave({ ...v, name, parent: sub && typeInfo?.canParent ? v.parent : '' });
  };

  return (
    <Modal
      open
      width="md"
      title={initial ? C.editAccount : C.createAccount}
      onRequestClose={onCancel}
      primaryAction={{ label: 'Save', onSelect: save }}
      secondaryAction={{ label: 'Cancel', onSelect: onCancel }}
    >
      <Stack gap={8}>
        {Object.keys(errors).length ? (
          <Banner tone="danger">
            <Stack gap={1}>{Object.values(errors).map((m) => <Text key={m} as="span" size="body" tone="inherit">{m}</Text>)}</Stack>
          </Banner>
        ) : null}
        <Stack gap={3}>
          <Field label={C.accountType} required>
            {({ id, required, describedBy }) => (
              <Select id={id} required={required} ariaDescribedBy={describedBy} value={v.type} disabled={Boolean(initial?.system)}
                options={ACCOUNT_TYPES.map((t) => ({ value: t.value, label: t.value, group: t.group }))}
                onChange={(n) => set({ type: n, parent: '' })} />
            )}
          </Field>
          {typeInfo ? (
            <Surface tone="sunken" radius="sm" pad={6}>
              <Stack gap={2}>
                <Text size="body" weight="medium">{typeInfo.value}</Text>
                <Text size="body-sm" tone="secondary">{typeInfo.help}</Text>
                {typeInfo.examples ? (
                  <Stack gap={1}>
                    {typeInfo.examples.map((x) => <Text key={x} size="body-sm" tone="secondary">• {x}</Text>)}
                  </Stack>
                ) : null}
              </Stack>
            </Surface>
          ) : null}
        </Stack>
        <Field label={C.accountName} required value={v.name} error={Boolean(errors.name)} message={errors.name}
          onChange={(e) => set({ name: e.target.value })} />
        {typeInfo?.canParent && !initial?.system ? (
          <Checkbox label={C.subAccount} selection={sub ? 'checked' : 'unchecked'}
            onSelectionChange={(n) => { setSub(n === 'checked'); if (n !== 'checked') set({ parent: '' }); }} />
        ) : null}
        {sub && typeInfo?.canParent ? (
          <Field label={C.parentAccount} required error={Boolean(errors.parent)}
            message={errors.parent ?? (!parents.length ? C.parentError : undefined)} showMessage={!parents.length}>
            {({ id, required, error, describedBy }) => (
              <Select id={id} required={required} error={error} ariaDescribedBy={describedBy} value={v.parent} options={parents}
                placeholder="Select an account" onChange={(n) => set({ parent: n })} />
            )}
          </Field>
        ) : null}
        <Field label={C.accountCode} value={v.code} onChange={(e) => set({ code: e.target.value })} />
        <Field label={C.description} message={C.descriptionHelp} showMessage>
          {({ id, describedBy }) => (
            <Textarea id={id} aria-describedby={describedBy} rows={3} maxLength={500} value={v.description}
              onChange={(e) => set({ description: e.target.value })} />
          )}
        </Field>
        <Checkbox label={C.watchlist} selection={v.watchlist ? 'checked' : 'unchecked'} onSelectionChange={(n) => set({ watchlist: n === 'checked' })} />
      </Stack>
    </Modal>
  );
}
