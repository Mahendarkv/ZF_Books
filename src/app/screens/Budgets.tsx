import { useMemo, useState } from 'react';
import {
  Banner, Button, Checkbox, CreatePage, DescriptionList, Field, FormRow, FormSection, Inline, InputField, ListIntro, Modal,
  PageHeader, ProductTable, RadioGroup, Select, Stack, Surface, Table, Text, useToast,
} from '@canon';
import type { ProductColumn, ProductRow, TableSort, TotalRow } from '@canon';
import { BUDGET_COPY as B, BUDGET_PERIODS, FISCAL_YEARS, fiscalYearLabel, periodLabels, periodMonths } from '../data/budgets';
import type { Budget, BudgetPeriod } from '../data/budgets';
import { groupOf } from '../data/accounts';
import type { Account, AccountGroup } from '../data/accounts';
import { fmt2 } from '../data/sales-txn';
import { CLONE, DELETE, EDIT, PRINT, REPORTS } from '../data/books-glyphs';
import { glyph } from './salesKit';
import { ActionBand, DetailsHeader, MenuButton } from './salesParts';
import { round2, updateAccounting, useAccounting, useLedger } from './useAccounting';
import type { Posting } from './useAccounting';

/**
 * BUDGETS — Books' Accountant → Budgets (zohobooks_web templates/accountant/
 * budgets/*, components/accountant/budget-creation-form.hbs), from @canon:
 *  · the list: Name · Fiscal Year · Budget Period, "+ New"; Books' "Budget your
 *    business finance." intro when there are none;
 *  · New / Edit: Name, Fiscal Year, Budget Period, the Income and Expense
 *    Accounts (Add or Remove Accounts), Include Asset, Liability, and Equity
 *    Accounts in Budget → "Create Budget" opens the amounts grid (an amount per
 *    period per account, Autofill with Books' first-period amount + adjustment
 *    amount / percentage, Pre-fill from Previous Years' Actuals) → Save;
 *  · a budget: Edit, Print, View Budget vs Actuals, More (Clone, Delete), the
 *    grid with Income / Expense totals and the net;
 *  · Budget vs Actuals: Actual · Budget · Over Budget · % of Budget for the
 *    fiscal year or one period, the actuals from the posted ledger.
 */

type Mode =
  | { kind: 'list' }
  | { kind: 'details'; id: string }
  | { kind: 'actuals'; id: string }
  | { kind: 'form'; base?: Budget; editing: boolean; step: 1 | 2 };

const PL_GROUPS: AccountGroup[] = ['Income', 'Expense'];
const BS_GROUPS: AccountGroup[] = ['Asset', 'Liability', 'Equity'];
const GROUP_TITLE: Record<AccountGroup, string> = {
  Income: B.incomeAccounts, Expense: B.expenseAccounts, Asset: B.assetAccounts, Liability: B.liabilityAccounts, Equity: B.equityAccounts,
};
const periodLabel = (p: BudgetPeriod) => BUDGET_PERIODS.find((x) => x.value === p)?.label ?? '';
const sum = (xs: number[]) => round2(xs.reduce((s, x) => s + x, 0));
const VIEWS = [{ id: 'all', label: B.title }];
const errorBanner = (errors: string[]) => (errors.length ? (
  <Banner tone="danger">
    <Stack gap={1}>{errors.map((m) => <Text key={m} as="span" size="body" tone="inherit">{m}</Text>)}</Stack>
  </Banner>
) : null);

/** Fiscal-month (0 = April) actual movement on an account, signed by its group. */
function actualsByMonth(ledger: Posting[], account: Account | undefined, fy: number) {
  const months = Array(12).fill(0) as number[];
  if (!account) return months;
  const credit = ['Income', 'Liability', 'Equity'].includes(groupOf(account.type));
  ledger.filter((p) => p.account === account.name).forEach((p) => {
    const [, mm, yy] = p.date.split('/').map(Number);
    const fyOf = mm >= 4 ? yy : yy - 1;
    if (fyOf !== fy) return;
    const i = (mm - 4 + 12) % 12;
    months[i] = round2(months[i] + (credit ? p.credit - p.debit : p.debit - p.credit));
  });
  return months;
}

interface Props {
  creating: boolean;
  onCreate: () => void;
  onCreateDone: () => void;
}

export function Budgets({ creating, onCreate, onCreateDone }: Props) {
  const toast = useToast();
  const { budgets, accounts } = useAccounting();
  const ledger = useLedger();
  const [mode, setMode] = useState<Mode>({ kind: 'list' });
  const [confirm, setConfirm] = useState<string | null>(null);
  const [sort, setSort] = useState<TableSort>({ columnId: 'name', direction: 'asc' });
  const [viewMenuOpen, setViewMenuOpen] = useState(false);

  const formMode: Mode | null = creating && mode.kind !== 'form' ? { kind: 'form', editing: false, step: 1 } : mode.kind === 'form' ? mode : null;
  const accountOf = (name: string) => accounts.find((a) => a.name === name);
  const remove = (id: string) => {
    updateAccounting((s) => ({ budgets: s.budgets.filter((b) => b.id !== id) }));
    setConfirm(null);
    setMode({ kind: 'list' });
    toast.success(B.deleted);
  };

  const confirmModal = (
    <Modal
      open={Boolean(confirm)}
      variant="confirm"
      width="sm"
      title="Delete budget"
      icon={<img src="/illustrations/books/caution.svg" alt="" className="size-16 object-contain" />}
      onRequestClose={() => setConfirm(null)}
      primaryAction={{ label: 'Delete', onSelect: () => confirm && remove(confirm) }}
      secondaryAction={{ label: 'Cancel', onSelect: () => setConfirm(null) }}
    >
      <Text size="body">{B.deleteConfirm}</Text>
    </Modal>
  );

  if (formMode && formMode.kind === 'form') {
    const close = (next: Mode = { kind: 'list' }) => { setMode(next); if (creating) onCreateDone(); };
    return (
      <BudgetForm
        key={formMode.base?.id ?? 'new'}
        base={formMode.base}
        editing={formMode.editing}
        accounts={accounts}
        ledger={ledger}
        taken={budgets.filter((b) => b.id !== formMode.base?.id || !formMode.editing).map((b) => b.name)}
        onCancel={() => close(formMode.editing && formMode.base ? { kind: 'details', id: formMode.base.id } : { kind: 'list' })}
        onSave={(b) => {
          if (formMode.editing) {
            updateAccounting((s) => ({ budgets: s.budgets.map((x) => (x.id === b.id ? b : x)) }));
            toast.success(B.updated);
          } else {
            updateAccounting((s) => ({ budgets: [...s.budgets, b] }));
            toast.success(B.created);
          }
          close({ kind: 'details', id: b.id });
        }}
      />
    );
  }

  const open = mode.kind === 'details' || mode.kind === 'actuals' ? budgets.find((b) => b.id === mode.id) : undefined;

  if (open && mode.kind === 'actuals') {
    return <BudgetVsActuals budget={open} ledger={ledger} accountOf={accountOf} onClose={() => setMode({ kind: 'details', id: open.id })} />;
  }

  if (open) {
    return (
      <>
        <BudgetDetails
          budget={open}
          accountOf={accountOf}
          onClose={() => setMode({ kind: 'list' })}
          onEdit={() => setMode({ kind: 'form', base: open, editing: true, step: 1 })}
          onClone={() => setMode({ kind: 'form', base: { ...open, id: '', name: `${open.name} (Copy)` }, editing: false, step: 1 })}
          onDelete={() => setConfirm(open.id)}
          onActuals={() => setMode({ kind: 'actuals', id: open.id })}
        />
        {confirmModal}
      </>
    );
  }

  //  Sorted on the value: the fiscal year as a number, the period in Books' order.
  const rows = [...budgets].sort((a, b) => {
    const key = (x: Budget): string | number => (sort.columnId === 'fy' ? x.fiscalYear
      : sort.columnId === 'period' ? BUDGET_PERIODS.findIndex((p) => p.value === x.period) : x.name.toLowerCase());
    const [x, y] = [key(a), key(b)];
    const d = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y));
    return sort.direction === 'asc' ? d : -d;
  });

  return (
    <Stack gap={0} className="h-full min-h-0">
      <PageHeader
        type="list"
        title={B.title}
        views={VIEWS}
        onViewChange={() => setViewMenuOpen(false)}
        viewMenuOpen={viewMenuOpen}
        onViewMenuToggle={() => setViewMenuOpen((o) => !o)}
        cta={{ label: 'New', icon: 'plus', onSelect: onCreate }}
      />
      <Surface tone="default" pad={0} radius="none" className="flex-1 min-h-0 overflow-auto">
        {budgets.length === 0 ? (
          <ListIntro title={B.introTitle} message={B.introMessage} action={{ label: B.createBudget, onSelect: onCreate }} />
        ) : (
          <Table
            caption={`${B.title} — ${rows.length} records`}
            columns={[
              {
                id: 'name', header: B.name, sortable: true,
                cell: (b) => <Text as="a" href="#" tone="link" weight="medium" onClick={() => setMode({ kind: 'details', id: b.id })}>{b.name}</Text>,
              },
              { id: 'fy', header: B.fiscalYear, sortable: true, cell: (b) => <Text as="span">{fiscalYearLabel(b.fiscalYear)}</Text> },
              { id: 'period', header: B.budgetPeriod, sortable: true, cell: (b) => <Text as="span" tone="secondary">{periodLabel(b.period)}</Text> },
            ]}
            rows={rows}
            rowKey={(b) => b.id}
            sort={sort}
            onSortChange={setSort}
            placement="page"
            empty={<Text tone="secondary">{B.empty}</Text>}
          />
        )}
      </Surface>
      {confirmModal}
    </Stack>
  );
}

/* ── the grid a budget is shown in ────────────────────────────────────────── */

interface GridRow { key: string; label: string; values: number[]; total: number; tone: 'section' | 'account' | 'total' }

function gridRows(b: Budget, accountOf: (n: string) => Account | undefined): GridRow[] {
  const n = periodLabels(b.fiscalYear, b.period).length;
  const rows: GridRow[] = [];
  const groupTotals: Partial<Record<AccountGroup, number[]>> = {};
  [...PL_GROUPS, ...(b.includeBalanceSheet ? BS_GROUPS : [])].forEach((g) => {
    const names = b.accounts.filter((a) => groupOf(accountOf(a)?.type ?? '') === g);
    if (!names.length) return;
    rows.push({ key: `h-${g}`, label: GROUP_TITLE[g], values: [], total: 0, tone: 'section' });
    const totals = Array(n).fill(0) as number[];
    names.forEach((a) => {
      const vals = (b.amounts[a] ?? Array(n).fill(0)).slice(0, n);
      vals.forEach((x, i) => { totals[i] = round2(totals[i] + x); });
      rows.push({ key: a, label: a, values: vals, total: sum(vals), tone: 'account' });
    });
    groupTotals[g] = totals;
    rows.push({ key: `t-${g}`, label: g === 'Income' ? B.totalIncome : g === 'Expense' ? B.totalExpense : `Total ${g}`, values: totals, total: sum(totals), tone: 'total' });
  });
  if (groupTotals.Income || groupTotals.Expense) {
    const net = Array.from({ length: n }, (_, i) => round2((groupTotals.Income?.[i] ?? 0) - (groupTotals.Expense?.[i] ?? 0)));
    rows.push({ key: 'net', label: B.netProfit, values: net, total: sum(net), tone: 'total' });
  }
  return rows;
}

const strong = (tone: GridRow['tone'], text: string) => (
  <Stack gap={0} className="whitespace-nowrap">
    <Text as="span" size="inherit" tone="inherit" weight={tone === 'account' ? 'inherit' : 'medium'}>{text}</Text>
  </Stack>
);

function BudgetDetails({ budget: b, accountOf, onClose, onEdit, onClone, onDelete, onActuals }: {
  budget: Budget;
  accountOf: (n: string) => Account | undefined;
  onClose: () => void;
  onEdit: () => void;
  onClone: () => void;
  onDelete: () => void;
  onActuals: () => void;
}) {
  const labels = periodLabels(b.fiscalYear, b.period);
  const rows = gridRows(b, accountOf);
  return (
    <Stack gap={0} className="h-full min-h-0">
      <DetailsHeader eyebrow={B.title} title={b.name} onClose={onClose} />
      <ActionBand>
        <Button emphasis="secondary" size="sm" icon={glyph(EDIT)} onClick={onEdit}>Edit</Button>
        <Button emphasis="secondary" size="sm" icon={glyph(PRINT)} onClick={() => window.print()}>Print</Button>
        <Button emphasis="secondary" size="sm" icon={glyph(REPORTS)} onClick={onActuals}>{B.viewActuals}</Button>
        <MenuButton label="More" entries={[
          { id: 'clone', label: 'Clone', icon: glyph(CLONE), onSelect: onClone },
          { separator: true },
          { id: 'delete', label: 'Delete', icon: glyph(DELETE), onSelect: onDelete },
        ]} />
      </ActionBand>
      <Stack gap={8} className="flex-1 min-h-0 overflow-auto px-10 py-bs-6">
        <DescriptionList layout="inline" items={[
          { label: B.fiscalYear, value: fiscalYearLabel(b.fiscalYear) },
          { label: B.budgetPeriod, value: periodLabel(b.period) },
        ]} />
        <Stack gap={2}>
          <Text size="body-sm" tone="secondary">{B.baseCurrencyNote}</Text>
          <Table
              caption={b.name}
              columns={[
                { id: 'account', header: B.account, cell: (r) => strong(r.tone, r.label) },
                ...labels.map((l, i) => ({
                  id: `p${i}`, header: l, align: 'end' as const,
                  cell: (r: GridRow) => (r.tone === 'section' ? '' : strong(r.tone, fmt2(r.values[i] ?? 0))),
                })),
                { id: 'total', header: B.total, align: 'end', cell: (r) => (r.tone === 'section' ? '' : strong(r.tone, fmt2(r.total))) },
              ]}
              rows={rows}
              rowKey={(r) => r.key}
            />
        </Stack>
      </Stack>
    </Stack>
  );
}

/* ── budget vs actuals ────────────────────────────────────────────────────── */

function BudgetVsActuals({ budget: b, ledger, accountOf, onClose }: {
  budget: Budget;
  ledger: Posting[];
  accountOf: (n: string) => Account | undefined;
  onClose: () => void;
}) {
  const labels = periodLabels(b.fiscalYear, b.period);
  const [period, setPeriod] = useState('all');
  const months = period === 'all' ? Array.from({ length: 12 }, (_, i) => i) : periodMonths(b.period, Number(period));
  const rows = useMemo(() => {
    const out: { key: string; label: string; actual: number; budget: number; tone: GridRow['tone'] }[] = [];
    const totals: Partial<Record<AccountGroup, { actual: number; budget: number }>> = {};
    [...PL_GROUPS, ...(b.includeBalanceSheet ? BS_GROUPS : [])].forEach((g) => {
      const names = b.accounts.filter((a) => groupOf(accountOf(a)?.type ?? '') === g);
      if (!names.length) return;
      out.push({ key: `h-${g}`, label: GROUP_TITLE[g], actual: 0, budget: 0, tone: 'section' });
      let ta = 0; let tb = 0;
      names.forEach((a) => {
        const byMonth = actualsByMonth(ledger, accountOf(a), b.fiscalYear);
        const actual = sum(months.map((m) => byMonth[m]));
        const vals = b.amounts[a] ?? [];
        const budget = period === 'all' ? sum(vals) : round2(vals[Number(period)] ?? 0);
        ta += actual; tb += budget;
        out.push({ key: a, label: a, actual, budget, tone: 'account' });
      });
      totals[g] = { actual: round2(ta), budget: round2(tb) };
      out.push({ key: `t-${g}`, label: g === 'Income' ? B.totalIncome : g === 'Expense' ? B.totalExpense : `Total ${g}`, actual: round2(ta), budget: round2(tb), tone: 'total' });
    });
    if (totals.Income || totals.Expense) {
      out.push({
        key: 'net', label: B.netProfit, tone: 'total',
        actual: round2((totals.Income?.actual ?? 0) - (totals.Expense?.actual ?? 0)),
        budget: round2((totals.Income?.budget ?? 0) - (totals.Expense?.budget ?? 0)),
      });
    }
    return out;
  }, [b, ledger, accountOf, months, period]);

  const pct = (a: number, x: number) => (x ? `${((a / x) * 100).toFixed(2)} %` : '-');
  return (
    <Stack gap={0} className="h-full min-h-0">
      <DetailsHeader eyebrow={b.name} title={B.budgetVsActuals} onClose={onClose} />
      <Stack gap={6} className="flex-1 min-h-0 overflow-auto px-10 py-bs-6">
        <Stack gap={0} className="w-field-md">
          <Field label="Period">
            {({ id }) => (
              <Select id={id} value={period} onChange={setPeriod}
                options={[{ value: 'all', label: `${B.entireYear} (${fiscalYearLabel(b.fiscalYear)})` }, ...labels.map((l, i) => ({ value: String(i), label: l }))]} />
            )}
          </Field>
        </Stack>
        <Text size="body-sm" tone="secondary">{B.baseCurrencyNote}</Text>
        <Table
            caption={B.budgetVsActuals}
            columns={[
              { id: 'account', header: B.account, cell: (r) => strong(r.tone, r.label) },
              { id: 'actual', header: B.actual, align: 'end', cell: (r) => (r.tone === 'section' ? '' : strong(r.tone, fmt2(r.actual))) },
              { id: 'budget', header: B.budget, align: 'end', cell: (r) => (r.tone === 'section' ? '' : strong(r.tone, fmt2(r.budget))) },
              { id: 'over', header: B.overBudget, align: 'end', cell: (r) => (r.tone === 'section' ? '' : strong(r.tone, fmt2(round2(r.actual - r.budget)))) },
              { id: 'pct', header: B.pctOfBudget, align: 'end', cell: (r) => (r.tone === 'section' ? '' : strong(r.tone, pct(r.actual, r.budget))) },
            ]}
            rows={rows}
            rowKey={(r) => r.key}
          />
      </Stack>
    </Stack>
  );
}

/* ── create / edit ────────────────────────────────────────────────────────── */

function BudgetForm({ base, editing, accounts, ledger, taken, onCancel, onSave }: {
  base?: Budget;
  editing: boolean;
  accounts: Account[];
  ledger: Posting[];
  taken: string[];
  onCancel: () => void;
  onSave: (b: Budget) => void;
}) {
  const toast = useToast();
  const [step, setStep] = useState<1 | 2>(1);
  const [v, setV] = useState<Budget>(() => base ?? {
    id: '', name: '', fiscalYear: 2026, period: 'monthly', includeBalanceSheet: false, accounts: [], amounts: {},
  });
  //  What the grid's cells hold while they are typed in — strings, so "12." is
  //  not cut back to "12" mid-keystroke. `v.amounts` is written from them on Save.
  const [cells, setCells] = useState<Record<string, string[]>>({});
  const [errors, setErrors] = useState<string[]>([]);
  const [nameError, setNameError] = useState<string | undefined>();
  const [picker, setPicker] = useState<'pl' | 'bs' | null>(null);
  const [autofill, setAutofill] = useState(false);
  const set = (patch: Partial<Budget>) => setV((cur) => ({ ...cur, ...patch }));
  const labels = periodLabels(v.fiscalYear, v.period);
  const n = labels.length;
  const accountOf = (name: string) => accounts.find((a) => a.name === name);
  const groupName = (name: string) => groupOf(accountOf(name)?.type ?? '');
  const chosen = (groups: AccountGroup[]) => v.accounts.filter((a) => groups.includes(groupName(a)));
  const valuesOf = (name: string) => (cells[name] ?? []).map((x) => Number(x) || 0);

  const next = () => {
    const e: string[] = [];
    let ne: string | undefined;
    if (!v.name.trim()) { e.push(B.nameEmpty); ne = B.nameEmpty; } else if (taken.some((t) => t.toLowerCase() === v.name.trim().toLowerCase())) {
      ne = `A budget named "${v.name.trim()}" already exists.`; e.push(ne);
    }
    if (!v.accounts.length) e.push(B.accountsEmpty);
    setErrors(e);
    setNameError(ne);
    if (e.length) return;
    //  Keep each account's amounts, re-cut to the period count.
    const kept = v.includeBalanceSheet ? v.accounts : chosen(PL_GROUPS);
    const next: Record<string, string[]> = {};
    kept.forEach((a) => {
      const cur = cells[a] ?? (v.amounts[a] ?? []).map(String);
      next[a] = Array.from({ length: n }, (_, i) => cur[i] ?? '0');
    });
    setCells(next);
    set({ name: v.name.trim(), accounts: kept });
    setStep(2);
  };
  const prefill = () => {
    const out: Record<string, string[]> = {};
    v.accounts.forEach((a) => {
      const byMonth = actualsByMonth(ledger, accountOf(a), v.fiscalYear - 1);
      out[a] = Array.from({ length: n }, (_, i) => String(sum(periodMonths(v.period, i).map((m) => byMonth[m]))));
    });
    setCells(out);
    toast.info(`Pre-filled from the actuals of ${fiscalYearLabel(v.fiscalYear - 1)}.`);
  };

  if (step === 2) {
    const groups = [...PL_GROUPS, ...(v.includeBalanceSheet ? BS_GROUPS : [])];
    const columns: ProductColumn[] = [
      { id: 'account', label: B.account, kind: 'read-only', width: 220, min: 160, flex: true },
      ...labels.map((l, i): ProductColumn => ({ id: `p${i}`, label: l, kind: 'input', format: 'decimal', width: 110, min: 90, resizable: false })),
      { id: 'total', label: B.total, kind: 'read-only', align: 'end', muted: true, width: 130, min: 110, resizable: false },
    ];
    const rows: ProductRow[] = groups.flatMap((g) => {
      const names = v.accounts.filter((a) => groupName(a) === g);
      if (!names.length) return [];
      return [
        { id: `h-${g}`, kind: 'group' as const, label: GROUP_TITLE[g] },
        ...names.map((a) => ({
          id: a, kind: 'item' as const,
          values: {
            account: a, total: fmt2(sum(valuesOf(a))),
            ...Object.fromEntries(Array.from({ length: n }, (_, i) => [`p${i}`, cells[a]?.[i] ?? '0'])),
          },
        })),
      ];
    });
    //  An account row deleted from the grid leaves the budget; a typed cell
    //  updates that period. Section rows are the grid's own and are rebuilt.
    const onRowsChange = (next: ProductRow[]) => {
      const items = next.filter((r) => r.kind === 'item');
      setCells((cur) => Object.fromEntries(items.map((r) => [r.id, Array.from({ length: n }, (_, i) => r.values?.[`p${i}`] ?? cur[r.id]?.[i] ?? '0')])));
      set({ accounts: items.map((r) => r.id) });
    };
    const groupTotal = (g: AccountGroup) => sum(v.accounts.filter((a) => groupName(a) === g).map((a) => sum(valuesOf(a))));
    const totals: TotalRow[] = [
      { id: 'income', label: B.totalIncome, kind: 'static', amount: fmt2(groupTotal('Income')) },
      { id: 'expense', label: B.totalExpense, kind: 'static', amount: fmt2(groupTotal('Expense')) },
      { id: 'net', label: B.netProfit, kind: 'emphasis', amount: fmt2(round2(groupTotal('Income') - groupTotal('Expense'))) },
    ];
    const save = () => onSave({
      ...v, id: v.id || `bud-${Date.now()}`,
      amounts: Object.fromEntries(v.accounts.map((a) => [a, valuesOf(a)])),
    });
    return (
      <Stack gap={0} className="h-full min-h-0">
        <PageHeader type="create" title={v.name} />
        <CreatePage
          reserveEndLane
          footer={(
            <>
              <Button onClick={save}>Save</Button>
              <Button emphasis="secondary" onClick={() => setStep(1)}>{B.goBack}</Button>
              <Button emphasis="secondary" onClick={onCancel}>Cancel</Button>
            </>
          )}
        >
          <Stack gap={8}>
            <Text size="body-sm" tone="secondary">{fiscalYearLabel(v.fiscalYear)} • {periodLabel(v.period)} • {B.baseCurrencyNote}</Text>
            <ProductTable
              title={B.account}
              titleTrailing={(
                <Inline gap={4} align="center">
                  <Button emphasis="secondary" size="sm" onClick={() => setAutofill(true)}>{B.autofill}</Button>
                  <Button emphasis="secondary" size="sm" onClick={prefill}>{B.prefill}</Button>
                </Inline>
              )}
              columns={columns}
              rows={rows}
              onRowsChange={onRowsChange}
              totals={totals}
              onAddRow={() => setPicker('pl')}
            />
          </Stack>
        </CreatePage>
        {autofill ? (
          <AutofillModal
            accounts={v.accounts}
            labels={labels}
            onClose={() => setAutofill(false)}
            onApply={(account, values) => { setCells((cur) => ({ ...cur, [account]: values.map(String) })); setAutofill(false); }}
          />
        ) : null}
        {picker ? pickerModal() : null}
      </Stack>
    );
  }

  function pickerModal() {
    const pickerGroups = picker === 'bs' ? BS_GROUPS : PL_GROUPS;
    return (
      <AccountPicker
        groups={pickerGroups}
        accounts={accounts.filter((a) => a.active && pickerGroups.includes(groupOf(a.type)))}
        selected={chosen(pickerGroups)}
        onClose={() => setPicker(null)}
        onUpdate={(names) => {
          const others = v.accounts.filter((a) => !pickerGroups.includes(groupName(a)));
          set({ accounts: [...others, ...names] });
          if (step === 2) {
            setCells((cur) => Object.fromEntries([...others, ...names].map((a) => [a, cur[a] ?? Array.from({ length: n }, () => '0')])));
          }
          setPicker(null);
        }}
      />
    );
  }

  return (
    <Stack gap={0} className="h-full min-h-0">
      <PageHeader type="create" title={editing ? B.editBudget : B.newBudget} />
      <CreatePage
        footer={(
          <>
            <Button onClick={next}>{editing ? B.next : B.createBudget}</Button>
            <Button emphasis="secondary" onClick={onCancel}>Cancel</Button>
          </>
        )}
      >
        <Stack gap={10}>
          {errorBanner(errors)}
          <FormSection last>
            <FormRow label={B.name} required error={nameError}>
              {({ id, required, error, describedBy }) => (
                <InputField id={id} required={required} aria-required error={error} aria-describedby={describedBy}
                  value={v.name} onChange={(e) => set({ name: e.target.value })} />
              )}
            </FormRow>
            <FormRow label={B.fiscalYear} required>
              {({ id, required }) => (
                <Select id={id} required={required} value={String(v.fiscalYear)} options={FISCAL_YEARS}
                  onChange={(x) => set({ fiscalYear: Number(x) })} />
              )}
            </FormRow>
            <FormRow label={B.budgetPeriod} required>
              {({ id, required }) => (
                <Select id={id} required={required} value={v.period}
                  options={BUDGET_PERIODS.map((p) => ({ value: p.value, label: p.label }))} onChange={(x) => set({ period: x as BudgetPeriod })} />
              )}
            </FormRow>
            <FormRow label={B.plAccounts} required>
              {() => <AccountsSummary names={chosen(PL_GROUPS)} onEdit={() => setPicker('pl')} />}
            </FormRow>
            <FormRow label="">
              {() => (
                <Checkbox label={B.includeBs} selection={v.includeBalanceSheet ? 'checked' : 'unchecked'}
                  onSelectionChange={(x) => set({ includeBalanceSheet: x === 'checked' })} />
              )}
            </FormRow>
            {v.includeBalanceSheet ? (
              <FormRow label={B.bsAccounts}>
                {() => <AccountsSummary names={chosen(BS_GROUPS)} onEdit={() => setPicker('bs')} />}
              </FormRow>
            ) : null}
          </FormSection>
        </Stack>
      </CreatePage>
      {picker ? pickerModal() : null}
    </Stack>
  );
}

function AccountsSummary({ names, onEdit }: { names: string[]; onEdit: () => void }) {
  return (
    <Stack gap={2} className="w-full">
      {names.length ? <Text size="body">{names.join(', ')}</Text> : <Text size="body" tone="secondary">No accounts selected</Text>}
      <Inline><Button emphasis="tertiary" size="sm" onClick={onEdit}>{B.addAccounts}</Button></Inline>
    </Stack>
  );
}

function AccountPicker({ groups, accounts, selected, onClose, onUpdate }: {
  groups: AccountGroup[];
  accounts: Account[];
  selected: string[];
  onClose: () => void;
  onUpdate: (names: string[]) => void;
}) {
  const [pick, setPick] = useState<Set<string>>(new Set(selected));
  const toggle = (name: string, on: boolean) => setPick((cur) => { const s = new Set(cur); if (on) s.add(name); else s.delete(name); return s; });
  return (
    <Modal
      open
      width="md"
      title={B.selectAccounts}
      onRequestClose={onClose}
      primaryAction={{ label: 'Update', onSelect: () => onUpdate(accounts.filter((a) => pick.has(a.name)).map((a) => a.name)) }}
      secondaryAction={{ label: 'Cancel', onSelect: onClose }}
    >
      <Stack gap={8}>
        {groups.map((g) => {
          const list = accounts.filter((a) => groupOf(a.type) === g);
          if (!list.length) return null;
          const all = list.every((a) => pick.has(a.name));
          return (
            <Stack key={g} gap={3}>
              <Inline gap={4} align="center" justify="between">
                <Text size="body" weight="medium">{GROUP_TITLE[g]}</Text>
                <Button emphasis="tertiary" size="sm" onClick={() => list.forEach((a) => toggle(a.name, !all))}>{all ? 'Unselect All' : 'Select All'}</Button>
              </Inline>
              <Stack gap={2}>
                {list.map((a) => (
                  <Checkbox key={a.id} label={a.name} selection={pick.has(a.name) ? 'checked' : 'unchecked'}
                    onSelectionChange={(x) => toggle(a.name, x === 'checked')} />
                ))}
              </Stack>
            </Stack>
          );
        })}
      </Stack>
    </Modal>
  );
}

function AutofillModal({ accounts, labels, onClose, onApply }: {
  accounts: string[];
  labels: string[];
  onClose: () => void;
  onApply: (account: string, values: number[]) => void;
}) {
  const [account, setAccount] = useState(accounts[0] ?? '');
  const [first, setFirst] = useState('');
  const [by, setBy] = useState<'amount' | 'percentage'>('amount');
  const [adj, setAdj] = useState('');
  const values = useMemo(() => {
    const out: number[] = [];
    labels.forEach((_, i) => {
      const prev = i ? out[i - 1] : Number(first) || 0;
      out.push(i ? round2(by === 'amount' ? prev + (Number(adj) || 0) : prev * (1 + (Number(adj) || 0) / 100)) : prev);
    });
    return out;
  }, [first, by, adj, labels]);
  return (
    <Modal
      open
      width="md"
      title={B.autofill}
      onRequestClose={onClose}
      primaryAction={{ label: B.apply, onSelect: () => account && onApply(account, values) }}
      secondaryAction={{ label: 'Cancel', onSelect: onClose }}
    >
      <Stack gap={8}>
        <Field label={B.account} required>
          {({ id, required }) => (
            <Select id={id} required={required} value={account} onChange={setAccount}
              options={accounts.map((a) => ({ value: a, label: a }))} />
          )}
        </Field>
        <Field label={B.initialAmount} format="decimal" suffix="INR" value={first} onChange={(e) => setFirst(e.target.value)} />
        <RadioGroup label={B.autofillBy} layout="inline" value={by} onChange={(x) => setBy(x as typeof by)}
          options={[{ value: 'amount', label: B.adjustmentAmount }, { value: 'percentage', label: B.adjustmentPercentage }]} />
        <Field label={by === 'amount' ? B.adjustmentAmount : B.adjustmentPercentage} format="decimal"
          suffix={by === 'percentage' ? '%' : undefined} value={adj} onChange={(e) => setAdj(e.target.value)}
          message={`${by === 'amount' ? B.adjustAmountHelp : B.adjustPercentageHelp} each period's amount.`} showMessage />
        <Text size="body-sm" tone="secondary">{labels.map((l, i) => `${l}: ${fmt2(values[i])}`).join(' • ')}</Text>
      </Stack>
    </Modal>
  );
}
