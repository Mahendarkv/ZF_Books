import { useMemo, useRef, useState } from 'react';
import {
  ActionBar, Avatar, Banner, Button, ColumnConfig, CreatePage, DescriptionList, FormRow, FormSection, Inline, InputField,
  ListIntro, Menu, MiniList, Modal, PageChrome, PageHeader, ProductTable, RadioGroup, Select, SplitView, Stack, StatusBadge,
  StatusRibbon, Surface, Table, Text, Textarea, Upload, useToast,
} from '@canon';
import type {
  ColumnConfigItem, MenuEntry, MiniListItem, ProductColumn, ProductRow, StatusBadgeStatus, TableColumn, TableSort, TotalRow,
  UploadFile,
} from '@canon';
import { JOURNAL_COPY as J, JOURNAL_STATUS, JOURNAL_VIEWS, REPORTING_METHODS } from '../data/journals';
import type { Journal, JournalLine, JournalStatus } from '../data/journals';
import { CUSTOMERS } from '../data/customers';
import { VENDOR_OPTIONS, vendorOf } from '../data/vendors';
import { fmt2, todayDdMmYyyy } from '../data/sales-txn';
import { formatINR } from '../data/home';
import { CLONE, DELETE, EDIT, MAKE_RECURRING, PRINT } from '../data/books-glyphs';
import { downloadCsv, glyph } from './salesKit';
import { ActionBand, DetailsHeader, MenuButton } from './salesParts';
import { round2, stamp, updateAccounting, useAccounting } from './useAccounting';

/**
 * MANUAL JOURNALS — Books' Accountant → Manual Journals (zohobooks_web
 * templates/accountant/journals/list.hbs, list/details.hbs, new.hbs), from
 * @canon:
 *  · the list: the views, "+ New", the ⋯ menu (Import / Export Journals,
 *    Refresh List), Date · Journal# · Reference Number · Status · Notes ·
 *    Amount · Created By · Reporting Method; bulk Publish and Delete; Books'
 *    "Start making journal entries." intro when there are none;
 *  · a journal beside the 360 list: Edit, PDF/Print, Publish (a draft), More
 *    (Clone, Make Recurring, Delete), and the journal as Books prints it — the
 *    status ribbon, JOURNAL #, its facts and Account · Debits · Credits;
 *  · New / Edit / Clone: Date, Journal#, Reference#, Notes, Reporting Method,
 *    Currency, the Account · Description · Contact (INR) · Debits · Credits rows
 *    with Add New Row, Sub Total, Total (₹) and Difference, attachments; Save
 *    and Publish / Save as Draft / Cancel, with Books' validation messages.
 * Publishing posts the journal: useAccounting.ts adds it to the ledger the
 * Chart of Accounts reads.
 */

/** The journal's two states onto the badge vocabulary: a draft is dormant, a published journal is posted. */
const STATUS_TONE: Record<JournalStatus, StatusBadgeStatus> = { draft: 'draft', published: 'success' };
const RIBBON: Record<JournalStatus, 'draft' | 'success'> = { draft: 'draft', published: 'success' };
const totalOf = (j: Pick<Journal, 'lines'>, side: 'debit' | 'credit') => round2(j.lines.reduce((s, l) => s + (Number(l[side]) || 0), 0));
const methodLabel = (m: Journal['reportingMethod']) => REPORTING_METHODS.find((x) => x.value === m)?.label ?? '';
const contactName = (id: string) => CUSTOMERS.find((c) => c.id === id)?.displayName ?? vendorOf(id)?.displayName ?? '';
const validDate = (d: string) => {
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(d)) return false;
  const [dd, mm, yy] = d.split('/').map(Number);
  const x = new Date(yy, mm - 1, dd);
  return x.getDate() === dd && x.getMonth() === mm - 1;
};
const files = (names: string[]): UploadFile[] => names.map((n) => ({ id: n, name: n, size: 0, state: 'complete' }));

let lineSeq = 0;
const blankLine = (): JournalLine => { lineSeq += 1; return { key: `jl-${Date.now()}-${lineSeq}`, account: '', description: '', contact: '', debit: '', credit: '' }; };

const LAYOUT: ColumnConfigItem[] = [
  { id: 'date', label: 'Date', visible: true },
  { id: 'number', label: J.number, visible: true, locked: true },
  { id: 'reference', label: J.referenceNumber, visible: true },
  { id: 'status', label: J.status, visible: true },
  { id: 'notes', label: J.notes, visible: true },
  { id: 'amount', label: J.amount, visible: true },
  { id: 'createdBy', label: J.createdBy, visible: true },
  { id: 'method', label: J.reportingMethod, visible: true },
];

type FormState = { mode: 'edit' | 'clone'; id: string } | null;

interface Props {
  creating: boolean;
  onCreate: () => void;
  onCreateDone: () => void;
}

export function ManualJournals({ creating, onCreate, onCreateDone }: Props) {
  const toast = useToast();
  const { journals, accounts } = useAccounting();
  const [view, setView] = useState('all');
  const [viewMenuOpen, setViewMenuOpen] = useState(false);
  const [sort, setSort] = useState<TableSort>({ columnId: 'date', direction: 'desc' });
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [openId, setOpenId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(null);
  const [confirm, setConfirm] = useState<string[] | null>(null);
  const moreRef = useRef<HTMLButtonElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [layout, setLayout] = useState<ColumnConfigItem[]>(LAYOUT);
  const [configOpen, setConfigOpen] = useState(false);

  //  Sorted on the VALUE: a date as its timestamp, the journal# as a number,
  //  the amount as the debit total — never on the rendered text.
  const list = useMemo(() => {
    const filtered = journals.filter((j) => view === 'all' || j.status === view);
    const key = (j: Journal): string | number => ({
      date: stamp(j.date), number: Number(j.number) || 0, reference: j.reference, status: j.status, notes: j.notes,
      amount: totalOf(j, 'debit'), createdBy: j.createdBy, method: methodLabel(j.reportingMethod),
    }[sort.columnId] ?? stamp(j.date));
    return [...filtered].sort((a, b) => {
      const x = key(a); const y = key(b);
      const r = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y));
      return sort.direction === 'asc' ? r : -r;
    });
  }, [journals, view, sort]);

  const nextNumber = () => String(journals.reduce((m, j) => Math.max(m, Number(j.number) || 0), 0) + 1);
  const setJournals = (fn: (all: Journal[]) => Journal[]) => updateAccounting((s) => ({ journals: fn(s.journals) }));
  const publish = (ids: string[]) => {
    setJournals((all) => all.map((j) => (ids.includes(j.id) ? { ...j, status: 'published' } : j)));
    setSelected(new Set());
    toast.success(J.published);
  };
  const remove = (ids: string[]) => {
    setJournals((all) => all.filter((j) => !ids.includes(j.id)));
    setSelected(new Set());
    if (openId && ids.includes(openId)) setOpenId(null);
    setConfirm(null);
    toast.success(J.deleted);
  };
  const exportCsv = () => downloadCsv('Manual_Journals.csv',
    ['Journal Date', 'Journal Number', 'Reference Number', 'Status', 'Notes', 'Reporting Method', 'Account', 'Description', 'Contact', 'Debit', 'Credit'],
    journals.flatMap((j) => j.lines.map((l) => [j.date, j.number, j.reference, JOURNAL_STATUS[j.status], j.notes, methodLabel(j.reportingMethod),
      l.account, l.description, contactName(l.contact), l.debit, l.credit])));

  /* ── the form ─────────────────────────────────────────────────────────── */
  if (creating || form) {
    const base = form ? journals.find((j) => j.id === form.id) : undefined;
    const close = () => { setForm(null); if (creating) onCreateDone(); };
    const initial: Journal = base
      ? (form?.mode === 'clone'
        ? { ...base, id: '', number: nextNumber(), date: todayDdMmYyyy(), status: 'draft', attachments: [], lines: base.lines.map((l) => ({ ...l, key: blankLine().key })) }
        : base)
      : {
        id: '', date: todayDdMmYyyy(), number: nextNumber(), reference: '', notes: '', reportingMethod: 'accrual_and_cash', currency: 'INR',
        lines: [blankLine(), blankLine()], status: 'draft', createdBy: 'Jenner', attachments: [],
      };
    return (
      <JournalForm
        key={form ? `${form.mode}-${form.id}` : 'new'}
        title={form?.mode === 'edit' ? J.editJournal : J.newJournal}
        initial={initial}
        accountOptions={accounts.filter((a) => a.active).map((a) => ({ value: a.name, label: a.name, group: a.type }))}
        takenNumbers={journals.filter((j) => j.id !== initial.id).map((j) => j.number)}
        onCancel={close}
        onSave={(j) => {
          if (form?.mode === 'edit' && base) {
            setJournals((all) => all.map((x) => (x.id === base.id ? { ...j, id: base.id } : x)));
            toast.success(j.status === 'published' && base.status === 'draft' ? J.published : J.updated);
            setOpenId(base.id);
          } else {
            const id = `mj-${Date.now()}`;
            setJournals((all) => [{ ...j, id }, ...all]);
            toast.success(j.status === 'published' ? J.published : J.created);
            setOpenId(id);
          }
          close();
        }}
      />
    );
  }

  const moreEntries: MenuEntry[] = [
    { id: 'import', label: J.importJournals, icon: 'import', onSelect: () => toast.info('Import opens Books\' import wizard, which is not part of this preview.') },
    { id: 'export', label: J.exportJournals, icon: 'export', onSelect: exportCsv },
    { separator: true },
    { id: 'refresh', label: 'Refresh List', icon: 'refresh', onSelect: () => setSelected(new Set()) },
  ];
  const viewLabel = JOURNAL_VIEWS.find((v) => v.id === view)?.label ?? JOURNAL_VIEWS[0].label;
  const changeView = (v: string) => { setView(v); setSelected(new Set()); setViewMenuOpen(false); };

  const header = (
    <PageHeader
      type="list"
      title={viewLabel}
      views={JOURNAL_VIEWS}
      onViewChange={changeView}
      viewMenuOpen={viewMenuOpen}
      onViewMenuToggle={() => setViewMenuOpen((o) => !o)}
      cta={{ label: 'New', icon: 'plus', onSelect: onCreate }}
      trailing={[{
        id: 'more', label: 'More actions for Manual Journals', icon: 'more', ref: moreRef, expanded: menuOpen,
        onSelect: () => setMenuOpen((o) => !o),
      }]}
    />
  );
  const bulk = (density?: 'compact') => (selected.size ? (
    <ActionBar
      density={density}
      count={selected.size}
      total={list.length}
      primary={{ id: 'publish', label: J.publish, onSelect: () => publish([...selected]) }}
      actions={[{ id: 'delete', label: 'Delete', onSelect: () => setConfirm([...selected]) }]}
      onClear={() => setSelected(new Set())}
    />
  ) : undefined);

  const allColumns: TableColumn<Journal>[] = [
    { id: 'date', header: 'Date', sortable: true, cell: (j) => <Text as="span">{j.date}</Text> },
    {
      id: 'number', header: J.number, sortable: true,
      cell: (j) => (
        <Text as="a" href="#" tone="link" weight="medium" onClick={() => setOpenId(j.id)}>{j.number}</Text>
      ),
    },
    { id: 'reference', header: J.referenceNumber, sortable: true, cell: (j) => <Text as="span" tone="secondary">{j.reference}</Text> },
    { id: 'status', header: J.status, sortable: true, cell: (j) => <StatusBadge status={STATUS_TONE[j.status]}>{JOURNAL_STATUS[j.status]}</StatusBadge> },
    {
      //  Bounded at a field's width and truncated, or one long note sets the
      //  column at its full text and pushes Created By under the config cell.
      id: 'notes', header: J.notes, sortable: true,
      cell: (j) => (
        <Stack gap={0} className="max-w-field-md min-w-0">
          <Text as="span" truncate title={j.notes}>{j.notes}</Text>
        </Stack>
      ),
    },
    { id: 'amount', header: J.amount, align: 'end', sortable: true, cell: (j) => <Text as="span" weight="medium">{formatINR(totalOf(j, 'debit'))}</Text> },
    {
      id: 'createdBy', header: J.createdBy, sortable: true,
      cell: (j) => (
        <Inline gap={3} align="center" grow>
          <Avatar name={j.createdBy} />
          <Text as="span" truncate>{j.createdBy}</Text>
        </Inline>
      ),
    },
    { id: 'method', header: J.reportingMethod, sortable: true, cell: (j) => <Text as="span" tone="secondary">{methodLabel(j.reportingMethod)}</Text> },
  ];
  const byId = new Map(allColumns.map((c) => [c.id, c]));
  const columns = layout.filter((l) => l.visible).map((l) => byId.get(l.id)).filter((c): c is TableColumn<Journal> => Boolean(c));

  const items: MiniListItem[] = list.map((j) => ({
    id: j.id,
    name: `#${j.number}`,
    amount: formatINR(totalOf(j, 'debit')),
    meta: [j.date, ...(j.reference ? [j.reference] : [])],
    status: JOURNAL_STATUS[j.status],
    statusVariant: STATUS_TONE[j.status],
  }));

  const open = openId ? journals.find((j) => j.id === openId) : undefined;

  return (
    <>
      {open ? (
        <SplitView
          list={(
            <MiniList
              label={J.title}
              items={items}
              activeId={open.id}
              onActivate={setOpenId}
              selection={{ selected, onChange: setSelected }}
              views={JOURNAL_VIEWS}
              viewId={view}
              onViewChange={changeView}
              onCreate={onCreate}
              moreEntries={moreEntries}
              bar={bulk('compact')}
            />
          )}
        >
          <JournalDetails
            journal={open}
            onClose={() => setOpenId(null)}
            onEdit={() => setForm({ mode: 'edit', id: open.id })}
            onClone={() => setForm({ mode: 'clone', id: open.id })}
            onPublish={() => publish([open.id])}
            onDelete={() => setConfirm([open.id])}
            onRecurring={() => toast.info('Recurring journals are set up from Books\' recurring journal form, which is not part of this preview.')}
          />
        </SplitView>
      ) : (
        <Stack gap={0} className="h-full min-h-0">
          <PageChrome bar={bulk()}>{header}</PageChrome>
          {journals.length === 0 ? (
            <Surface tone="default" pad={0} radius="none" className="flex-1 min-h-0 overflow-auto">
              <ListIntro title={J.introTitle} message={J.introMessage} action={{ label: J.introAction, onSelect: onCreate }} />
            </Surface>
          ) : (
            <Surface tone="default" pad={0} radius="none" className="flex-1 min-h-0">
              <Table
                caption={`${viewLabel} — ${list.length} records`}
                columns={columns}
                rows={list}
                rowKey={(j) => j.id}
                sort={sort}
                onSortChange={setSort}
                placement="page"
                onConfigure={{ label: 'Rearrange the columns', expanded: configOpen, onSelect: () => setConfigOpen(true) }}
                selection={{
                  selected, onChange: setSelected,
                  allLabel: `Select all ${list.length} journals`, rowLabel: (j) => `Select journal ${j.number}`,
                }}
                empty={<Text tone="secondary">{J.empty}</Text>}
              />
            </Surface>
          )}
        </Stack>
      )}

      <Menu anchor={moreRef} open={menuOpen} onClose={() => setMenuOpen(false)} align="end" label="More actions for Manual Journals" entries={moreEntries} />
      <ColumnConfig open={configOpen} onClose={() => setConfigOpen(false)} items={layout}
        onSave={(next) => { setLayout(next); setConfigOpen(false); }} />

      <Modal
        open={Boolean(confirm)}
        variant="confirm"
        width="sm"
        title="Delete journal"
        icon={<img src="/illustrations/books/caution.svg" alt="" className="size-16 object-contain" />}
        onRequestClose={() => setConfirm(null)}
        primaryAction={{ label: 'Delete', onSelect: () => confirm && remove(confirm) }}
        secondaryAction={{ label: 'Cancel', onSelect: () => setConfirm(null) }}
      >
        <Text size="body">{J.deleteConfirm}</Text>
      </Modal>
    </>
  );
}

/* ── details ───────────────────────────────────────────────────────────────── */

function JournalDetails({ journal: j, onClose, onEdit, onClone, onPublish, onDelete, onRecurring }: {
  journal: Journal;
  onClose: () => void;
  onEdit: () => void;
  onClone: () => void;
  onPublish: () => void;
  onDelete: () => void;
  onRecurring: () => void;
}) {
  const debit = totalOf(j, 'debit');
  const credit = totalOf(j, 'credit');
  const rows = [
    ...j.lines.filter((l) => l.account).map((l) => ({ key: l.key, account: l.account, sub: [l.description, contactName(l.contact)].filter(Boolean).join(' • '), debit: Number(l.debit) || 0, credit: Number(l.credit) || 0, strong: false })),
    { key: 'sub', account: J.subTotal, sub: '', debit, credit, strong: false },
    { key: 'total', account: J.total, sub: '', debit, credit, strong: true },
  ];
  return (
    <Stack gap={0} className="flex-1 min-w-0 min-h-0">
      <DetailsHeader eyebrow={J.journal} title={`#${j.number}`} onClose={onClose} />
      <ActionBand>
        <Button emphasis="secondary" size="sm" icon={glyph(EDIT)} onClick={onEdit}>Edit</Button>
        <MenuButton label="PDF/Print" icon={glyph(PRINT)} entries={[
          { id: 'pdf', label: 'PDF', onSelect: () => window.print() },
          { id: 'print', label: 'Print', onSelect: () => window.print() },
        ]} />
        {j.status === 'draft' ? <Button size="sm" onClick={onPublish}>{J.publish}</Button> : null}
        <MenuButton label="More" entries={[
          { id: 'clone', label: 'Clone', icon: glyph(CLONE), onSelect: onClone },
          { id: 'recurring', label: J.makeRecurring, icon: glyph(MAKE_RECURRING), onSelect: onRecurring },
          { separator: true },
          { id: 'delete', label: 'Delete', icon: glyph(DELETE), onSelect: onDelete },
        ]} />
      </ActionBand>
      <Stack gap={0} className="flex-1 min-h-0 overflow-auto px-10 py-bs-6 bg-surface-sunken">
        <Surface tone="default" border="divider" radius="none" pad={0} className="relative overflow-hidden max-w-doc w-full mx-auto shadow-gs-box">
          <StatusRibbon label={JOURNAL_STATUS[j.status]} tone={RIBBON[j.status]} />
          <Stack gap={10} className="px-12 py-bs-6">
            <Stack gap={2} className="items-end text-end">
              <Text as="h2" size="title" weight="regular" className="uppercase">{J.journal}</Text>
              <Text size="body" tone="secondary">#{j.number}</Text>
            </Stack>
            <DescriptionList layout="inline" items={[
              { label: 'Date', value: j.date },
              { label: J.amount, value: formatINR(debit) },
              ...(j.reference ? [{ label: J.referenceNumber, value: j.reference }] : []),
              { label: J.reportingMethod, value: methodLabel(j.reportingMethod) },
              { label: J.currency, value: 'INR' },
            ]} />
            <Stack gap={1}>
              <Text size="body-sm" tone="secondary">{J.notes}</Text>
              <Text size="body">{j.notes}</Text>
            </Stack>
            <Table
              caption={J.journalDetails}
              columns={[
                {
                  id: 'account', header: J.account,
                  cell: (r) => (
                    <Stack gap={1}>
                      <Text as="span" weight={r.strong ? 'medium' : 'regular'}>{r.account}</Text>
                      {r.sub ? <Text as="span" size="body-sm" tone="secondary">{r.sub}</Text> : null}
                    </Stack>
                  ),
                },
                { id: 'debit', header: J.debits, align: 'end', cell: (r) => <Text as="span" weight={r.strong ? 'medium' : 'regular'}>{fmt2(r.debit)}</Text> },
                { id: 'credit', header: J.credits, align: 'end', cell: (r) => <Text as="span" weight={r.strong ? 'medium' : 'regular'}>{fmt2(r.credit)}</Text> },
              ]}
              rows={rows}
              rowKey={(r) => r.key}
            />
          </Stack>
        </Surface>
      </Stack>
    </Stack>
  );
}

/* ── the form ─────────────────────────────────────────────────────────────── */

const toRows = (lines: JournalLine[]): ProductRow[] => lines.map((l) => ({
  id: l.key, kind: 'item', values: { account: l.account, description: l.description, contact: l.contact, debit: l.debit, credit: l.credit },
}));

function JournalForm({ title, initial, accountOptions, takenNumbers, onCancel, onSave }: {
  title: string;
  initial: Journal;
  accountOptions: { value: string; label: string; group: string }[];
  takenNumbers: string[];
  onCancel: () => void;
  onSave: (j: Journal) => void;
}) {
  const [v, setV] = useState<Journal>(initial);
  const [errors, setErrors] = useState<string[]>([]);
  const [bad, setBad] = useState<Record<string, string>>({});
  const set = (patch: Partial<Journal>) => setV((cur) => ({ ...cur, ...patch }));
  const contactOptions = [
    ...CUSTOMERS.filter((c) => c.active).map((c) => ({ value: c.id, label: c.displayName, group: 'Customers' })),
    ...VENDOR_OPTIONS.map((o) => ({ ...o, group: 'Vendors' })),
  ];
  const debit = totalOf(v, 'debit');
  const credit = totalOf(v, 'credit');
  const diff = round2(debit - credit);

  const columns: ProductColumn[] = [
    { id: 'account', label: J.account, kind: 'select', options: accountOptions, placeholder: 'Select an account', width: 240, min: 180, required: true },
    { id: 'description', label: J.description, kind: 'input', width: 260, min: 180, flex: true },
    { id: 'contact', label: J.contact, kind: 'select', options: contactOptions, placeholder: 'Select Contact', width: 200, min: 150 },
    { id: 'debit', label: J.debits, kind: 'input', format: 'decimal', width: 130, min: 100 },
    { id: 'credit', label: J.credits, kind: 'input', format: 'decimal', width: 130, min: 100 },
  ];
  //  A debit clears the line's credit and the other way about — Books' rule:
  //  one line is one side. At least two lines always remain.
  const onRowsChange = (next: ProductRow[]) => setV((cur) => {
    const prev = new Map(cur.lines.map((l) => [l.key, l]));
    let lines: JournalLine[] = next.filter((r) => r.kind === 'item').map((r) => {
      const val = r.values ?? {};
      const p = prev.get(r.id);
      let d = val.debit ?? ''; let c = val.credit ?? '';
      if (p && d !== p.debit && Number(d)) c = '';
      else if (p && c !== p.credit && Number(c)) d = '';
      return { key: r.id, account: val.account ?? '', description: val.description ?? '', contact: val.contact ?? '', debit: d, credit: c };
    });
    while (lines.length < 2) lines = [...lines, blankLine()];
    return { ...cur, lines };
  });
  const totals: TotalRow[] = [
    { id: 'debits', label: `${J.subTotal} — ${J.debits}`, kind: 'static', amount: fmt2(debit) },
    { id: 'credits', label: `${J.subTotal} — ${J.credits}`, kind: 'static', amount: fmt2(credit) },
    { id: 'diff', label: J.difference, kind: 'emphasis', amount: fmt2(Math.abs(diff)) },
  ];

  const save = (status: JournalStatus) => {
    const e: string[] = [];
    const marks: Record<string, string> = {};
    if (!validDate(v.date)) { e.push(J.dateEmpty); marks.date = J.dateEmpty; }
    if (!v.number.trim()) { e.push(J.numberEmpty); marks.number = J.numberEmpty; } else if (takenNumbers.includes(v.number.trim())) {
      const m = `Journal# ${v.number.trim()} already exists.`;
      e.push(m); marks.number = m;
    }
    if (!v.notes.trim()) { e.push(J.notesEmpty); marks.notes = J.notesEmpty; }
    const filled = v.lines.filter((l) => l.account || Number(l.debit) || Number(l.credit));
    if (filled.some((l) => !l.account && (Number(l.debit) || Number(l.credit)))) e.push(J.accountEmpty);
    const amounts = filled.filter((l) => Number(l.debit) > 0 || Number(l.credit) > 0);
    if (!amounts.length || filled.some((l) => l.account && !(Number(l.debit) > 0) && !(Number(l.credit) > 0))) e.push(J.noAmount);
    else if (diff !== 0) e.push(J.unequal);
    setErrors(e);
    setBad(marks);
    if (e.length) return;
    onSave({
      ...v, number: v.number.trim(), notes: v.notes.trim(), status,
      lines: filled.map((l) => ({ ...l, debit: Number(l.debit) ? Number(l.debit).toFixed(2) : '', credit: Number(l.credit) ? Number(l.credit).toFixed(2) : '' })),
    });
  };

  return (
    <Stack gap={0} className="h-full min-h-0">
      <PageHeader type="create" title={title} />
      <CreatePage
        reserveEndLane
        footer={(
          <>
            {initial.status === 'published' && initial.id ? (
              <Button onClick={() => save('published')}>Save</Button>
            ) : (
              <>
                <Button onClick={() => save('published')}>{J.savePublish}</Button>
                <Button emphasis="secondary" onClick={() => save('draft')}>{J.saveDraft}</Button>
              </>
            )}
            <Button emphasis="secondary" onClick={onCancel}>Cancel</Button>
          </>
        )}
      >
        <Stack gap={10}>
          {errors.length ? (
            <Banner tone="danger">
              <Stack gap={1}>{errors.map((m) => <Text key={m} as="span" size="body" tone="inherit">{m}</Text>)}</Stack>
            </Banner>
          ) : null}
          <Stack gap={0}>
            <FormSection
              dividerGap="tight"
              trailing={(
                <>
                  <FormRow label={J.reference}>
                    {({ id }) => <InputField id={id} value={v.reference} onChange={(e) => set({ reference: e.target.value })} />}
                  </FormRow>
                  <FormRow label={J.currency}>
                    {({ id }) => <Select id={id} value="INR" options={[{ value: 'INR', label: 'INR- Indian Rupee' }]} onChange={() => undefined} />}
                  </FormRow>
                </>
              )}
            >
              <FormRow label={J.date} required error={bad.date}>
                {({ id, required, error, describedBy }) => (
                  <InputField id={id} required={required} aria-required error={error} aria-describedby={describedBy}
                    format="date" placeholder="dd/MM/yyyy" value={v.date} onChange={(e) => set({ date: e.target.value })} />
                )}
              </FormRow>
              <FormRow label={J.number} required error={bad.number}>
                {({ id, required, error, describedBy }) => (
                  <InputField id={id} required={required} aria-required error={error} aria-describedby={describedBy}
                    value={v.number} onChange={(e) => set({ number: e.target.value })} />
                )}
              </FormRow>
              <FormRow label={J.notes} required error={bad.notes}>
                {({ id, required, error, describedBy }) => (
                  <Textarea id={id} required={required} aria-required error={error} aria-describedby={describedBy}
                    rows={3} maxLength={500} counter placeholder={J.notesHelp} value={v.notes} onChange={(e) => set({ notes: e.target.value })} />
                )}
              </FormRow>
              <FormRow label={J.reportingMethod}>
                {() => (
                  <Stack gap={2}>
                    <RadioGroup label={J.reportingMethod} hideLabel layout="inline" value={v.reportingMethod}
                      onChange={(n) => set({ reportingMethod: n as Journal['reportingMethod'] })}
                      options={REPORTING_METHODS.map((m) => ({ value: m.value, label: m.label }))} />
                    <Text size="body-sm" tone="secondary">{J.reportingHelp}</Text>
                  </Stack>
                )}
              </FormRow>
            </FormSection>

            <ProductTable
              title={J.journalDetails}
              columns={columns}
              rows={toRows(v.lines)}
              onRowsChange={onRowsChange}
              totals={totals}
              onAddRow={() => set({ lines: [...v.lines, blankLine()] })}
              onAddRows={(n) => set({ lines: [...v.lines, ...Array.from({ length: n }, blankLine)] })}
            />
          </Stack>

          <FormSection last full={(
            <FormRow label={J.attachments} span="full">
              {() => (
                <Upload
                  title="Upload File"
                  hint={J.attachHelp}
                  size={v.attachments.length ? 'compact' : 'default'}
                  maxSize={10 * 1024 * 1024}
                  files={files(v.attachments)}
                  onAdd={(fs) => set({ attachments: [...v.attachments, ...fs.map((f) => f.name)].slice(0, 5) })}
                  onRemove={(id) => set({ attachments: v.attachments.filter((a) => a !== id) })}
                  onRetry={() => undefined}
                  onCancel={(id) => set({ attachments: v.attachments.filter((a) => a !== id) })}
                />
              )}
            </FormRow>
          )}>
            {null}
          </FormSection>
        </Stack>
      </CreatePage>
    </Stack>
  );
}
