import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActionBar, Avatar, Banner, Button, Checkbox, ColumnConfig, FilterDropdown, FormRow, Inline, InputField, ListIntro, Menu,
  Modal, PageChrome, PageHeader, Select, StatusBadge, Stack, Surface, Table, Text, Textarea, useToast,
} from '@canon';
import type { ColumnConfigItem, MenuEntry, StatusBadgeStatus, TableColumn, TableSort } from '@canon';
import { PERIODS, TIMESHEET_COPY as T, TIMESHEET_VIEWS, TIME_STATUS, hhmm, parseHhmm } from '../data/timesheet';
import type { TimeEntry, TimeStatus } from '../data/timesheet';
import { ORG_USERS } from '../data/projects';
import type { Project } from '../data/projects';
import { CUSTOMERS } from '../data/customers';
import { todayDdMmYyyy } from '../data/sales-txn';
import { TIMER } from '../data/books-glyphs';
import { updateTime, useTimeTracking } from './useTimeTracking';

/**
 * TIMESHEET — Books' Time Tracking → Timesheet (zohobooks_web templates/
 * timesheet/alltimeentries.hbs, templates/components/timesheet/log-entry.hbs),
 * from @canon:
 *  · the list: the status view, "+ Log Time", Timesheet Summary, the ⋯ menu;
 *    "View By" Period · Customer · Project · User filters; Date · Project Name ·
 *    Customer Name · Task Name · User · Notes · Time · Status; bulk Delete; Books'
 *    "Create your first time entry" intro while nothing is logged;
 *  · Timesheet Summary: Logged, Billed, Unbilled and Non-Billable Hours of the
 *    rows in view;
 *  · New Log Entry (also opened from a project's details): Date, Project Name,
 *    Task Name, Time Spent (HH:MM) or start and end time, Billable, User, Notes;
 *    Save or Start Timer — the running timer shows above the list until stopped,
 *    and stopping logs the elapsed time.
 * Entries share the Time Tracking store with Projects (useTimeTracking).
 */

/**
 * The three time states onto the badge's families: an unbilled entry is waiting
 * on an invoice (Attention), an invoiced one is done (Positive), and a
 * non-billable one will never bill (Neutral / dormant).
 */
const STATUS_TONE: Record<TimeStatus, StatusBadgeStatus> = { unbilled: 'pending', invoiced: 'success', nonbillable: 'inactive' };
const parse = (d: string) => { const [dd, mm, yy] = d.split('/').map(Number); return new Date(yy || 0, (mm || 1) - 1, dd || 1); };
const validDate = (d: string) => /^\d{2}\/\d{2}\/\d{4}$/.test(d) && !Number.isNaN(parse(d).getTime());
const DAY = 86400000;

/** The [start, end] a period covers, around Books' today. */
function periodRange(id: string): [number, number] | null {
  const today = parse(todayDdMmYyyy());
  const y = today.getFullYear(); const m = today.getMonth(); const q = Math.floor(m / 3) * 3;
  const t = today.getTime(); const dow = today.getDay();
  switch (id) {
    case 'today': return [t, t];
    case 'yesterday': return [t - DAY, t - DAY];
    case 'thisweek': return [t - dow * DAY, t + (6 - dow) * DAY];
    case 'previousweek': return [t - (dow + 7) * DAY, t - (dow + 1) * DAY];
    case 'thismonth': return [new Date(y, m, 1).getTime(), new Date(y, m + 1, 0).getTime()];
    case 'previousmonth': return [new Date(y, m - 1, 1).getTime(), new Date(y, m, 0).getTime()];
    case 'thisquarter': return [new Date(y, q, 1).getTime(), new Date(y, q + 3, 0).getTime()];
    case 'previousquarter': return [new Date(y, q - 3, 1).getTime(), new Date(y, q, 0).getTime()];
    case 'thisyear': return [new Date(y, 0, 1).getTime(), new Date(y, 11, 31).getTime()];
    case 'previousyear': return [new Date(y - 1, 0, 1).getTime(), new Date(y - 1, 11, 31).getTime()];
    default: return null;
  }
}

const customerName = (id: string) => CUSTOMERS.find((c) => c.id === id)?.displayName ?? '';

interface Props {
  creating: boolean;
  onCreate: () => void;
  onCreateDone: () => void;
}

export function Timesheet({ creating, onCreate, onCreateDone }: Props) {
  const toast = useToast();
  const { projects, entries, timer } = useTimeTracking();
  const [view, setView] = useState('all');
  const [viewMenuOpen, setViewMenuOpen] = useState(false);
  const [period, setPeriod] = useState('all');
  const [customer, setCustomer] = useState('all');
  const [project, setProject] = useState('all');
  const [user, setUser] = useState('all');
  const [summary, setSummary] = useState(false);
  const [sort, setSort] = useState<TableSort>({ columnId: 'date', direction: 'desc' });
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [editing, setEditing] = useState<string | 'new' | null>(null);
  const [confirm, setConfirm] = useState<string[] | null>(null);
  const moreRef = useRef<HTMLButtonElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [configOpen, setConfigOpen] = useState(false);
  const [layout, setLayout] = useState<ColumnConfigItem[]>([
    { id: 'date', label: T.date, visible: true },
    { id: 'project', label: T.projectName, visible: true, locked: true },
    { id: 'customer', label: T.customerName, visible: true },
    { id: 'task', label: T.taskName, visible: true },
    { id: 'user', label: T.user, visible: true },
    { id: 'notes', label: T.notes, visible: true },
    { id: 'time', label: 'Time', visible: true },
    { id: 'status', label: T.status, visible: true },
  ]);

  const projectOf = (id: string) => projects.find((p) => p.id === id);
  const taskName = (e: TimeEntry) => projectOf(e.projectId)?.tasks.find((t) => t.key === e.taskKey)?.name ?? '';
  const current = TIMESHEET_VIEWS.find((v) => v.id === view) ?? TIMESHEET_VIEWS[0];

  const list = useMemo(() => {
    const range = periodRange(period);
    const filtered = entries.filter((e) => {
      if (view !== 'all' && e.status !== view) return false;
      if (range) { const d = parse(e.date).getTime(); if (d < range[0] || d > range[1]) return false; }
      if (customer !== 'all' && projects.find((p) => p.id === e.projectId)?.customerId !== customer) return false;
      if (project !== 'all' && e.projectId !== project) return false;
      if (user !== 'all' && e.user !== user) return false;
      return true;
    });
    //  Sort on the VALUE, never on the rendered cell: a dd/MM/yyyy date sorted as
    //  text sorts by day-of-month.
    const name = (e: TimeEntry) => projects.find((p) => p.id === e.projectId);
    const key = (e: TimeEntry): string | number => ({
      date: parse(e.date).getTime(),
      project: name(e)?.name ?? '',
      customer: customerName(name(e)?.customerId ?? ''),
      task: name(e)?.tasks.find((t) => t.key === e.taskKey)?.name ?? '',
      user: e.user,
      time: e.minutes,
      status: TIME_STATUS[e.status],
    }[sort.columnId] ?? parse(e.date).getTime());
    return [...filtered].sort((a, b) => {
      const x = key(a); const y = key(b);
      const r = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y));
      return sort.direction === 'asc' ? r : -r;
    });
  }, [entries, projects, view, period, customer, project, user, sort]);

  const close = () => { setEditing(null); if (creating) onCreateDone(); };
  const modalOpen = creating || editing !== null;
  const base = editing && editing !== 'new' ? entries.find((e) => e.id === editing) : undefined;

  const remove = (ids: string[]) => {
    updateTime((s) => ({ entries: s.entries.filter((e) => !ids.includes(e.id)) }));
    setSelected(new Set());
    setConfirm(null);
    toast.success(T.deleted);
  };

  const moreEntries: MenuEntry[] = [
    { id: 'export', label: 'Export Timesheet', icon: 'export', onSelect: () => toast.info('Export opens Books\' export dialog, which is not part of this preview.') },
    { separator: true },
    { id: 'prefs', label: 'Preferences', icon: 'settings', onSelect: () => toast.info('Preferences open Settings → Timesheet.') },
    { id: 'refresh', label: 'Refresh List', icon: 'refresh', onSelect: () => setSelected(new Set()) },
  ];

  const allColumns: TableColumn<TimeEntry>[] = [
    { id: 'date', header: T.date, sortable: true, cell: (e) => <Text as="span">{e.date}</Text> },
    {
      //  The identifying column, so it is the way in — an entry opens in the log
      //  dialog, exactly as a row click does in Books.
      id: 'project', header: T.projectName, sortable: true,
      cell: (e) => (
        <Text as="a" href="#" tone="link" weight="medium" onClick={() => setEditing(e.id)}>
          {projectOf(e.projectId)?.name ?? ''}
        </Text>
      ),
    },
    {
      id: 'customer', header: T.customerName, sortable: true,
      cell: (e) => {
        const name = customerName(projectOf(e.projectId)?.customerId ?? '');
        return name ? (
          <Inline gap={3} align="center" grow>
            <Avatar name={name} />
            <Text as="span" truncate>{name}</Text>
          </Inline>
        ) : null;
      },
    },
    { id: 'task', header: T.taskName, sortable: true, cell: (e) => <Text as="span">{taskName(e)}</Text> },
    { id: 'user', header: T.user, sortable: true, cell: (e) => <Text as="span">{e.user}</Text> },
    { id: 'notes', header: T.notes, cell: (e) => <Text as="span" tone="secondary" truncate>{e.notes}</Text> },
    { id: 'time', header: 'Time', align: 'end', sortable: true, cell: (e) => <Text as="span" weight="medium">{hhmm(e.minutes)}</Text> },
    { id: 'status', header: T.status, sortable: true, cell: (e) => <StatusBadge status={STATUS_TONE[e.status]}>{TIME_STATUS[e.status]}</StatusBadge> },
  ];
  const byId = new Map(allColumns.map((c) => [c.id, c]));
  const columns = layout.filter((l) => l.visible).map((l) => byId.get(l.id)).filter((c): c is TableColumn<TimeEntry> => Boolean(c));

  const sum = (f: (e: TimeEntry) => boolean) => hhmm(list.filter(f).reduce((s, e) => s + e.minutes, 0));
  const filterOptions = {
    customers: [{ id: 'all', label: 'All' }, ...CUSTOMERS.filter((c) => projects.some((p) => p.customerId === c.id)).map((c) => ({ id: c.id, label: c.displayName }))],
    projects: [{ id: 'all', label: 'All' }, ...projects.map((p) => ({ id: p.id, label: p.name }))],
    users: [{ id: 'all', label: 'All' }, ...ORG_USERS.map((u) => ({ id: u.name, label: u.name }))],
  };

  return (
    <Stack gap={0} className="h-full min-h-0">
      <PageChrome
        bar={selected.size ? (
          <ActionBar
            count={selected.size}
            total={list.length}
            actions={[{ id: 'delete', label: 'Delete', onSelect: () => setConfirm([...selected]) }]}
            onClear={() => setSelected(new Set())}
          />
        ) : undefined}
      >
        <PageHeader
          type="list"
          title={current.label}
          views={TIMESHEET_VIEWS}
          onViewChange={(v) => { setView(v); setSelected(new Set()); setViewMenuOpen(false); }}
          viewMenuOpen={viewMenuOpen}
          onViewMenuToggle={() => setViewMenuOpen((o) => !o)}
          cta={{ label: T.logTime, icon: 'plus', onSelect: onCreate }}
          trailing={[{
            id: 'more', label: 'More actions for Timesheet', icon: 'more', ref: moreRef, expanded: menuOpen,
            onSelect: () => setMenuOpen((o) => !o),
          }]}
        />
      </PageChrome>
      <Menu anchor={moreRef} open={menuOpen} onClose={() => setMenuOpen(false)} align="end" label="More actions for Timesheet" entries={moreEntries} />

      {timer ? <TimerBand /> : null}
      {entries.length === 0 ? (
        <Surface tone="default" pad={0} radius="none" className="flex-1 min-h-0 overflow-auto">
          <ListIntro title={T.emptyTitle} message={T.emptyMessage} action={{ label: T.logTime, onSelect: onCreate }} />
        </Surface>
      ) : (
        <>
          {/* Books' "View By" filters, and the summary toggle at the row's end. */}
          <Surface tone="default" pad={0} radius="none" className="flex-none">
            <Inline gap={6} align="center" justify="between" wrap className="px-10 py-4">
              <Inline gap={6} align="center" wrap>
                <Text as="span" size="body" tone="secondary">{T.viewBy}:</Text>
                <Inline gap={2} align="center"><Text as="span" size="body" tone="secondary">Period:</Text>
                  <FilterDropdown label={T.periodFilter} options={PERIODS} value={period} onChange={setPeriod} /></Inline>
                <Inline gap={2} align="center"><Text as="span" size="body" tone="secondary">Customer:</Text>
                  <FilterDropdown label={T.customerFilter} options={filterOptions.customers} value={customer} onChange={setCustomer} /></Inline>
                <Inline gap={2} align="center"><Text as="span" size="body" tone="secondary">Project:</Text>
                  <FilterDropdown label={T.projectFilter} options={filterOptions.projects} value={project} onChange={setProject} /></Inline>
                <Inline gap={2} align="center"><Text as="span" size="body" tone="secondary">User:</Text>
                  <FilterDropdown label={T.userFilter} options={filterOptions.users} value={user} onChange={setUser} /></Inline>
              </Inline>
              <Button emphasis="secondary" size="sm" icon="reports" aria-pressed={summary} onClick={() => setSummary((s) => !s)}>{T.summary}</Button>
            </Inline>
          </Surface>
          {summary ? (
            <Surface tone="default" pad={0} radius="none" className="flex-none">
              <Inline gap={8} align="stretch" wrap className="px-10 pb-8">
                {[
                  { label: T.loggedHours, value: sum(() => true) },
                  { label: T.billedHours, value: sum((e) => e.status === 'invoiced') },
                  { label: T.unbilledHours, value: sum((e) => e.status === 'unbilled') },
                  { label: T.nonBillableHours, value: sum((e) => e.status === 'nonbillable') },
                ].map((s) => (
                  <Surface key={s.label} tone="sunken" radius="card" pad={8} className="flex-1 min-w-0">
                    <Stack gap={2}>
                      <Text size="body-sm" tone="secondary">{s.label}</Text>
                      <Text size="subheading" weight="semibold">{s.value}</Text>
                    </Stack>
                  </Surface>
                ))}
              </Inline>
            </Surface>
          ) : null}
          <Surface tone="default" pad={0} radius="none" className="flex-1 min-h-0">
            <Table
              caption={`${current.label} — ${list.length} entries`}
              columns={columns}
              rows={list}
              rowKey={(e) => e.id}
              sort={sort}
              onSortChange={setSort}
              placement="page"
              onConfigure={{ label: 'Rearrange the columns', expanded: configOpen, onSelect: () => setConfigOpen(true) }}
              selection={{
                selected,
                onChange: setSelected,
                allLabel: `Select all ${list.length} time entries`,
                rowLabel: (e) => `Select ${projectOf(e.projectId)?.name ?? ''}, ${e.date}`,
              }}
              empty={<Text tone="secondary">There are no time entries for the selected filters.</Text>}
            />
          </Surface>
        </>
      )}

      <ColumnConfig open={configOpen} onClose={() => setConfigOpen(false)} items={layout}
        onSave={(next) => { setLayout(next); setConfigOpen(false); }} />

      {modalOpen ? (
        <LogEntryModal
          key={base?.id ?? 'new'}
          initial={base}
          projects={projects}
          onClose={close}
          onDelete={base ? () => { close(); setConfirm([base.id]); } : undefined}
        />
      ) : null}

      <Modal
        open={Boolean(confirm)}
        variant="confirm"
        width="sm"
        title="Delete time entry"
        icon={<img src="/illustrations/books/caution.svg" alt="" className="size-16 object-contain" />}
        onRequestClose={() => setConfirm(null)}
        primaryAction={{ label: 'Delete', onSelect: () => confirm && remove(confirm) }}
        secondaryAction={{ label: 'Cancel', onSelect: () => setConfirm(null) }}
      >
        <Text size="body">{T.deleteConfirm}</Text>
      </Modal>
    </Stack>
  );
}

/* ── the running timer ─────────────────────────────────────────────────────── */

export function TimerBand() {
  const toast = useToast();
  const { timer, projects } = useTimeTracking();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  if (!timer) return null;
  const p = projects.find((x) => x.id === timer.projectId);
  const secs = Math.max(0, Math.floor((now - timer.startedAt) / 1000));
  const clock = `${String(Math.floor(secs / 3600)).padStart(2, '0')}:${String(Math.floor((secs % 3600) / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
  const stop = () => {
    const minutes = Math.max(1, Math.round(secs / 60));
    updateTime((s) => ({
      timer: null,
      entries: [{
        id: `te-${Date.now()}`, projectId: timer.projectId, taskKey: timer.taskKey, user: timer.user, date: todayDdMmYyyy(),
        minutes, billable: timer.billable, notes: timer.notes, status: timer.billable ? 'unbilled' : 'nonbillable',
      }, ...s.entries],
    }));
    toast.success(T.timerStopped);
  };
  return (
    <Inline gap={6} align="center" className="px-10 py-bs-3 border-0 border-b border-solid border-list-rule bg-list-head-band">
      <Stack gap={0} className="size-icon-md text-primary-text">{TIMER}</Stack>
      <Text as="span" size="body" weight="medium">{p?.name ?? ''}</Text>
      <Text as="span" size="body" tone="secondary">{p?.tasks.find((t) => t.key === timer.taskKey)?.name ?? ''}</Text>
      <Text as="span" size="body-lg" weight="semibold" className="tabular-nums">{clock}</Text>
      <Button emphasis="secondary" size="sm" onClick={stop}>{T.stopTimer}</Button>
    </Inline>
  );
}

/* ── New Log Entry ─────────────────────────────────────────────────────────── */

interface Draft { date: string; projectId: string; taskKey: string; newTask: string; time: string; start: string; end: string; billable: boolean; user: string; notes: string }

/** The task select's "type a new one" entry — Books' task field accepts a new name. */
const NEW_TASK = '__new-task';

export function LogEntryModal({ initial, projects, projectId, onClose, onDelete }: {
  initial?: TimeEntry;
  projects: Project[];
  /** Opened from a project's details: the project is fixed. */
  projectId?: string;
  onClose: () => void;
  onDelete?: () => void;
}) {
  const toast = useToast();
  const { timer } = useTimeTracking();
  const [v, setV] = useState<Draft>(() => ({
    date: initial?.date ?? todayDdMmYyyy(),
    projectId: initial?.projectId ?? projectId ?? '',
    taskKey: initial?.taskKey ?? '',
    newTask: '',
    time: initial ? hhmm(initial.minutes) : '',
    start: '', end: '',
    billable: initial?.billable ?? true,
    user: initial?.user ?? ORG_USERS[0].name,
    notes: initial?.notes ?? '',
  }));
  const [range, setRange] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (patch: Partial<Draft>) => setV((cur) => ({ ...cur, ...patch }));
  const project = projects.find((p) => p.id === v.projectId);
  const active = projects.filter((p) => p.status === 'active' || p.id === v.projectId);
  const fixed = project?.billingMethod === 'fixed_cost_for_project';

  const check = (timerStart: boolean) => {
    const e: Record<string, string> = {};
    if (!validDate(v.date)) e.date = T.dateEmpty;
    if (!v.projectId) e.project = projects.length ? T.projectEmpty : T.noProjects;
    if (!v.taskKey.trim() || (v.taskKey === NEW_TASK && !v.newTask.trim())) e.task = T.taskEmpty;
    let minutes = 0;
    if (!timerStart) {
      if (range) {
        const s = parseHhmm(v.start); const f = parseHhmm(v.end);
        if (Number.isNaN(s) || Number.isNaN(f) || f <= s) e.time = T.rangeEmpty; else minutes = f - s;
      } else {
        minutes = parseHhmm(v.time);
        if (Number.isNaN(minutes) || minutes <= 0) e.time = T.timeEmpty;
      }
    }
    if (!v.user) e.user = T.userEmpty;
    setErrors(e);
    return Object.keys(e).length ? null : minutes;
  };
  /** A task typed in that the project does not have yet is added to it, as Books does. */
  const ensureTask = () => {
    const p = projects.find((x) => x.id === v.projectId);
    if (!p || v.taskKey !== NEW_TASK) return v.taskKey;
    const key = `task-${Date.now()}`;
    updateTime((s) => ({ projects: s.projects.map((x) => (x.id === p.id ? { ...x, tasks: [...x.tasks, { key, name: v.newTask.trim(), description: '', rate: '', billable: true }] } : x)) }));
    return key;
  };
  const billable = !fixed && v.billable;
  const save = () => {
    const minutes = check(false);
    if (minutes === null) return;
    const taskKey = ensureTask();
    const entry: TimeEntry = {
      id: initial?.id ?? `te-${Date.now()}`, projectId: v.projectId, taskKey, user: v.user, date: v.date, minutes, billable, notes: v.notes,
      status: initial?.status === 'invoiced' ? 'invoiced' : billable ? 'unbilled' : 'nonbillable',
    };
    updateTime((s) => ({ entries: initial ? s.entries.map((x) => (x.id === initial.id ? entry : x)) : [entry, ...s.entries] }));
    toast.success(initial ? T.updated : T.added);
    onClose();
  };
  const startTimer = () => {
    if (check(true) === null) return;
    const taskKey = ensureTask();
    updateTime(() => ({ timer: { projectId: v.projectId, taskKey, user: v.user, notes: v.notes, billable, startedAt: Date.now() } }));
    toast.success(T.timerStarted);
    onClose();
  };

  return (
    <Modal
      open
      width="md"
      title={initial ? T.editLogEntry : T.newLogEntry}
      onRequestClose={onClose}
      primaryAction={{ label: 'Save', onSelect: save }}
      secondaryAction={initial
        ? (onDelete ? { label: 'Delete', onSelect: onDelete } : { label: 'Cancel', onSelect: onClose })
        : { label: T.startTimer, onSelect: startTimer, disabled: Boolean(timer) }}
    >
      {/* FormRows stacked at the create page's own rhythm (space/12). Each one
          carries its error as a gutter glyph; the banner says what to fix. */}
      <Stack gap={12}>
        {Object.keys(errors).length ? (
          <Banner tone="danger">
            <Stack gap={1}>{Object.values(errors).map((m) => <Text key={m} size="body" tone="inherit">{m}</Text>)}</Stack>
          </Banner>
        ) : null}
        <FormRow label={T.date} required error={errors.date}>
          {({ id, required, error, describedBy }) => (
            <InputField id={id} required={required} error={error} aria-describedby={describedBy} format="date"
              value={v.date} placeholder="dd/MM/yyyy" onChange={(e) => set({ date: e.target.value })} />
          )}
        </FormRow>
        <FormRow label={T.projectName} required error={errors.project}>
          {({ id, required, error, describedBy }) => (
            <Select id={id} required={required} error={error} ariaDescribedBy={describedBy} disabled={Boolean(projectId)}
              placeholder="Select a project" value={v.projectId}
              options={active.map((p) => ({ value: p.id, label: p.name, group: customerName(p.customerId) }))}
              onChange={(n) => set({ projectId: n, taskKey: '', newTask: '' })} />
          )}
        </FormRow>
        <FormRow label={T.taskName} required error={errors.task}>
          {({ id, required, error, describedBy }) => (
            <Stack gap={4}>
              <Select id={id} required={required} error={error} ariaDescribedBy={describedBy} disabled={!project}
                placeholder={T.enterTaskName} value={v.taskKey}
                options={[
                  ...(project?.tasks ?? []).map((t) => ({ value: t.key, label: t.name })),
                  { value: NEW_TASK, label: '+ New task' },
                ]}
                onChange={(n) => { const t = project?.tasks.find((x) => x.key === n); set({ taskKey: n, billable: t ? t.billable : v.billable }); }} />
              {v.taskKey === NEW_TASK ? (
                <InputField aria-label={T.taskName} error={error} value={v.newTask} placeholder={T.enterTaskName}
                  onChange={(e) => set({ newTask: e.target.value })} />
              ) : null}
            </Stack>
          )}
        </FormRow>
        <FormRow label={T.timeSpent} required error={errors.time}>
          {({ id, required, error, describedBy }) => (
            <Stack gap={2}>
              {range ? (
                <Inline gap={4} align="center">
                  <InputField id={id} required={required} error={error} aria-describedby={describedBy} aria-label={T.startTime}
                    value={v.start} placeholder={T.startTime} onChange={(e) => set({ start: e.target.value })} />
                  <Text as="span" size="body" tone="secondary">-</Text>
                  <InputField error={error} aria-label={T.endTime} value={v.end} placeholder={T.endTime}
                    onChange={(e) => set({ end: e.target.value })} />
                </Inline>
              ) : (
                <InputField id={id} required={required} error={error} aria-describedby={describedBy}
                  value={v.time} placeholder={T.hhmm} onChange={(e) => set({ time: e.target.value })} />
              )}
              <Inline>
                <Button emphasis="tertiary" size="sm" onClick={() => { setRange((r) => !r); setErrors({}); }}>{range ? T.enterDuration : T.setStartEnd}</Button>
              </Inline>
            </Stack>
          )}
        </FormRow>
        {project && !fixed ? (
          <FormRow label={T.billable}>
            {() => <Checkbox ariaLabel={T.billable} selection={v.billable ? 'checked' : 'unchecked'} onSelectionChange={(n) => set({ billable: n === 'checked' })} />}
          </FormRow>
        ) : null}
        <FormRow label={T.user} required error={errors.user}>
          {({ id, required, error, describedBy }) => (
            <Select id={id} required={required} error={error} ariaDescribedBy={describedBy} placeholder="Select user" value={v.user}
              options={(project?.users.length ? project.users : ORG_USERS).map((u) => ({ value: u.name, label: u.name }))}
              onChange={(n) => set({ user: n })} />
          )}
        </FormRow>
        <FormRow label={T.notes}>
          {({ id }) => (
            <Textarea id={id} rows={3} maxLength={500} placeholder={T.addNotes} value={v.notes}
              onChange={(e) => set({ notes: e.target.value })} />
          )}
        </FormRow>
      </Stack>
    </Modal>
  );
}
