import { useMemo, useRef, useState } from 'react';
import {
  ActionBar, Avatar, Banner, Button, Checkbox, ColumnConfig, CreatePage, DescriptionList, FormRow, FormSection, Inline,
  InputField, ListIntro, Menu, MiniList, Modal, PageChrome, PageHeader, ProductTable, Select, SplitView, StatusBadge,
  Stack, Surface, Table, Tabs, Text, Textarea, useToast,
} from '@canon';
import type {
  ColumnConfigItem, MenuEntry, ProductColumn, ProductRow, StatusBadgeStatus, TableColumn, TableSort,
} from '@canon';
import {
  BILLING_METHODS, BUDGET_TYPES, ORG_USERS, PROJECT_COPY as P, PROJECT_EMPTY, PROJECT_VIEWS,
} from '../data/projects';
import type { Project, ProjectTask, ProjectUser } from '../data/projects';
import { TIME_STATUS, hhmm, parseHhmm } from '../data/timesheet';
import type { TimeEntry, TimeStatus } from '../data/timesheet';
import { CUSTOMERS } from '../data/customers';
import { formatINR } from '../data/home';
import { DELETE, EDIT, TIMER } from '../data/books-glyphs';
import { glyph } from './salesKit';
import { ActionBand, DetailsHeader, MenuButton } from './salesParts';
import { LogEntryModal, TimerBand } from './Timesheet';
import { updateTime, useTimeTracking } from './useTimeTracking';

/**
 * PROJECTS — Books' Time Tracking → Projects (zohobooks_web templates/timesheet/
 * projectlist.hbs, projectdetails.hbs and its tabs, templates/components/
 * projects/projectcreation-form.hbs), from @canon:
 *  · the list: All / Active / Inactive Projects, "+ New", the ⋯ menu; Customer
 *    Name · Project Name · Project Code · Billing Method · Hours Budget Type ·
 *    Status; bulk Delete; Books' "Create your first project" intro while the org
 *    has none (it has none — data/projects.ts);
 *  · a project: ← back, Log Time, Edit, More ▾ (Mark as Inactive/Active,
 *    Delete); the Overview (the project's facts, "Add to dashboard watchlist.",
 *    Logged · Billable · Billed · Unbilled · Non-Billable Hours, Billed and
 *    Unbilled Amount, Users, Project Tasks), its Timesheet, and the Purchases,
 *    Journals and Comments tabs;
 *  · New / Edit Project: Project Name, Project Code, Customer Name, Billing
 *    Method with its Total Project Cost or Rate Per Hour, Description, the hours
 *    budget, Users (with Rate and Cost Per Hour), Project Tasks (with Rate Per
 *    Hour and Billable) and the dashboard watchlist; Save / Cancel.
 * Composed the ZF canon's way (CLAUDE.md "Every list view is the same list
 * view"): PageChrome + PageHeader + a bounded Surface + Table placement="page";
 * an open project sits beside the MiniList in a SplitView; the form is
 * CreatePage + FormSection / FormRow, its Users and Tasks ProductTables.
 * Projects and their time share the Time Tracking store with the Timesheet.
 */

/** Active is in flight; inactive is dormant. */
const PROJECT_TONE: Record<Project['status'], StatusBadgeStatus> = { active: 'in-progress', inactive: 'inactive' };
/** Unbilled waits on an invoice; invoiced is done; non-billable never bills. */
const TIME_TONE: Record<TimeStatus, StatusBadgeStatus> = { unbilled: 'pending', invoiced: 'success', nonbillable: 'inactive' };
const customerName = (id: string) => CUSTOMERS.find((c) => c.id === id)?.displayName ?? '';
const methodLabel = (m: Project['billingMethod']) => BILLING_METHODS.find((b) => b.value === m)?.label ?? '';
const budgetLabel = (p: Project) => (p.budget ? BUDGET_TYPES.find((b) => b.value === p.budgetType)?.label ?? '' : '');
const num = (s: string) => Number(s) || 0;

/** What an entry bills at, by the project's billing method. */
const rateFor = (p: Project, e: TimeEntry) => {
  switch (p.billingMethod) {
    case 'based_on_project_hours': return num(p.rate);
    case 'based_on_task_hours': return num(p.tasks.find((t) => t.key === e.taskKey)?.rate ?? '');
    case 'based_on_staff_hours': return num(p.users.find((u) => u.name === e.user)?.rate ?? '');
    default: return 0;
  }
};

type FormState = { mode: 'new' } | { mode: 'edit'; id: string } | null;

interface Props {
  creating: boolean;
  onCreate: () => void;
  onCreateDone: () => void;
}

export function Projects({ creating, onCreate, onCreateDone }: Props) {
  const toast = useToast();
  const { projects, entries, timer } = useTimeTracking();
  const [view, setView] = useState('all');
  const [viewMenuOpen, setViewMenuOpen] = useState(false);
  const [sort, setSort] = useState<TableSort>({ columnId: 'name', direction: 'asc' });
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [openId, setOpenId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(null);
  const [confirm, setConfirm] = useState<string[] | null>(null);
  const moreRef = useRef<HTMLButtonElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [configOpen, setConfigOpen] = useState(false);
  const [layout, setLayout] = useState<ColumnConfigItem[]>([
    { id: 'customer', label: P.customerName, visible: true },
    { id: 'name', label: P.projectName, visible: true, locked: true },
    { id: 'code', label: P.projectCode, visible: true },
    { id: 'method', label: P.billingMethod, visible: true },
    { id: 'budget', label: P.hoursBudgetType, visible: true },
    { id: 'status', label: P.status, visible: true },
  ]);
  const current = PROJECT_VIEWS.find((v) => v.id === view) ?? PROJECT_VIEWS[0];

  const list = useMemo(() => {
    const filtered = projects.filter((p) => (view === 'all' ? true : p.status === view));
    //  Sort on the value, not the rendered cell.
    const key = (p: Project) => ({
      customer: customerName(p.customerId), name: p.name, code: p.code, method: methodLabel(p.billingMethod),
      budget: budgetLabel(p), status: p.status,
    }[sort.columnId] ?? p.name);
    return [...filtered].sort((a, b) => (sort.direction === 'asc' ? 1 : -1) * key(a).localeCompare(key(b)));
  }, [projects, view, sort]);

  const remove = (ids: string[]) => {
    updateTime((s) => ({ projects: s.projects.filter((p) => !ids.includes(p.id)), entries: s.entries.filter((e) => !ids.includes(e.projectId)) }));
    setSelected(new Set());
    if (openId && ids.includes(openId)) setOpenId(null);
    setConfirm(null);
    toast.success(P.deleted);
  };
  const setStatus = (id: string, status: Project['status']) => updateTime((s) => ({ projects: s.projects.map((p) => (p.id === id ? { ...p, status } : p)) }));

  /* ── the form ─────────────────────────────────────────────────────────── */
  if (creating || form) {
    const base = form?.mode === 'edit' ? projects.find((p) => p.id === form.id) : undefined;
    const close = () => { setForm(null); if (creating) onCreateDone(); };
    return (
      <ProjectForm
        key={base ? `edit-${base.id}` : 'new'}
        initial={base}
        onCancel={close}
        onSave={(p) => {
          if (base) {
            updateTime((s) => ({ projects: s.projects.map((x) => (x.id === base.id ? { ...p, id: base.id } : x)) }));
            toast.success(P.updated);
            setOpenId(base.id);
          } else {
            const id = `prj-${Date.now()}`;
            updateTime((s) => ({ projects: [{ ...p, id }, ...s.projects] }));
            toast.success(P.added);
            setOpenId(id);
          }
          close();
        }}
      />
    );
  }

  const moreEntries: MenuEntry[] = [
    { id: 'import', label: 'Import Projects', icon: 'import', onSelect: () => toast.info('Import opens Books\' import wizard, which is not part of this preview.') },
    { id: 'export', label: 'Export Projects', icon: 'export', onSelect: () => toast.info('Export opens Books\' export dialog, which is not part of this preview.') },
    { separator: true },
    { id: 'prefs', label: 'Preferences', icon: 'settings', onSelect: () => toast.info('Preferences open Settings → Projects.') },
    { id: 'refresh', label: 'Refresh List', icon: 'refresh', onSelect: () => setSelected(new Set()) },
  ];

  const open = openId ? projects.find((p) => p.id === openId) : undefined;
  if (open) {
    return (
      <Stack gap={0} className="h-full min-h-0">
        <SplitView
          list={(
            <MiniList
              label={current.label}
              items={list.map((p) => ({
                id: p.id,
                name: p.name,
                meta: [customerName(p.customerId), ...(p.code ? [p.code] : [])],
                status: p.status === 'active' ? P.active : P.inactive,
                statusVariant: PROJECT_TONE[p.status],
              }))}
              activeId={open.id}
              onActivate={setOpenId}
              selection={{ selected, onChange: setSelected }}
              views={PROJECT_VIEWS}
              viewId={view}
              onViewChange={(v) => { setView(v); setSelected(new Set()); }}
              onCreate={onCreate}
              moreEntries={moreEntries}
            />
          )}
        >
          {timer ? <TimerBand /> : null}
          <ProjectDetails
            project={open}
            entries={entries.filter((e) => e.projectId === open.id)}
            onBack={() => setOpenId(null)}
            onEdit={() => setForm({ mode: 'edit', id: open.id })}
            onStatus={(s) => { setStatus(open.id, s); toast.success(P.updated); }}
            onDelete={() => setConfirm([open.id])}
          />
        </SplitView>
        <DeleteConfirm ids={confirm} onCancel={() => setConfirm(null)} onDelete={remove} />
      </Stack>
    );
  }

  const allColumns: TableColumn<Project>[] = [
    {
      id: 'customer', header: P.customerName, sortable: true,
      cell: (p) => (
        <Inline gap={3} align="center" grow>
          <Avatar name={customerName(p.customerId)} />
          <Text as="span" truncate>{customerName(p.customerId)}</Text>
        </Inline>
      ),
    },
    {
      id: 'name', header: P.projectName, sortable: true,
      cell: (p) => <Text as="a" href="#" tone="link" weight="medium" onClick={() => setOpenId(p.id)}>{p.name}</Text>,
    },
    { id: 'code', header: P.projectCode, sortable: true, cell: (p) => <Text as="span" tone="secondary">{p.code}</Text> },
    { id: 'method', header: P.billingMethod, sortable: true, cell: (p) => <Text as="span">{methodLabel(p.billingMethod)}</Text> },
    { id: 'budget', header: P.hoursBudgetType, sortable: true, cell: (p) => <Text as="span" tone="secondary">{budgetLabel(p)}</Text> },
    {
      id: 'status', header: P.status, sortable: true,
      cell: (p) => <StatusBadge status={PROJECT_TONE[p.status]}>{p.status === 'active' ? P.active : P.inactive}</StatusBadge>,
    },
  ];
  const byId = new Map(allColumns.map((c) => [c.id, c]));
  const columns = layout.filter((l) => l.visible).map((l) => byId.get(l.id)).filter((c): c is TableColumn<Project> => Boolean(c));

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
          views={PROJECT_VIEWS}
          onViewChange={(v) => { setView(v); setSelected(new Set()); setViewMenuOpen(false); }}
          viewMenuOpen={viewMenuOpen}
          onViewMenuToggle={() => setViewMenuOpen((o) => !o)}
          cta={{ label: 'New', icon: 'plus', onSelect: onCreate }}
          trailing={[{
            id: 'more', label: 'More actions for Projects', icon: 'more', ref: moreRef, expanded: menuOpen,
            onSelect: () => setMenuOpen((o) => !o),
          }]}
        />
      </PageChrome>
      <Menu anchor={moreRef} open={menuOpen} onClose={() => setMenuOpen(false)} align="end" label="More actions for Projects" entries={moreEntries} />
      {timer ? <TimerBand /> : null}
      {projects.length === 0 ? (
        <Surface tone="default" pad={0} radius="none" className="flex-1 min-h-0 overflow-auto">
          <ListIntro title={P.emptyTitle} message={P.emptyMessage} action={{ label: P.emptyAction, onSelect: onCreate }} />
        </Surface>
      ) : (
        <Surface tone="default" pad={0} radius="none" className="flex-1 min-h-0">
          <Table
            caption={`${current.label} — ${list.length} records`}
            columns={columns}
            rows={list}
            rowKey={(p) => p.id}
            sort={sort}
            onSortChange={setSort}
            placement="page"
            onConfigure={{ label: 'Rearrange the columns', expanded: configOpen, onSelect: () => setConfigOpen(true) }}
            selection={{
              selected,
              onChange: setSelected,
              allLabel: `Select all ${list.length} projects`,
              rowLabel: (p) => `Select ${p.name}, ${customerName(p.customerId)}`,
            }}
            empty={<Text tone="secondary">{PROJECT_EMPTY[view] ?? PROJECT_EMPTY.all}</Text>}
          />
        </Surface>
      )}
      <ColumnConfig open={configOpen} onClose={() => setConfigOpen(false)} items={layout}
        onSave={(next) => { setLayout(next); setConfigOpen(false); }} />
      <DeleteConfirm ids={confirm} onCancel={() => setConfirm(null)} onDelete={remove} />
    </Stack>
  );
}

function DeleteConfirm({ ids, onCancel, onDelete }: { ids: string[] | null; onCancel: () => void; onDelete: (ids: string[]) => void }) {
  return (
    <Modal
      open={Boolean(ids)}
      variant="confirm"
      width="sm"
      title="Delete project"
      icon={<img src="/illustrations/books/caution.svg" alt="" className="size-16 object-contain" />}
      onRequestClose={onCancel}
      primaryAction={{ label: 'Delete', onSelect: () => ids && onDelete(ids) }}
      secondaryAction={{ label: 'Cancel', onSelect: onCancel }}
    >
      <Text size="body">{P.deleteConfirm}</Text>
    </Modal>
  );
}

/* ── details ───────────────────────────────────────────────────────────────── */

function ProjectDetails({ project: p, entries, onBack, onEdit, onStatus, onDelete }: {
  project: Project;
  entries: TimeEntry[];
  onBack: () => void;
  onEdit: () => void;
  onStatus: (s: Project['status']) => void;
  onDelete: () => void;
}) {
  const { projects } = useTimeTracking();
  const [tab, setTab] = useState('overview');
  const [logging, setLogging] = useState<string | 'new' | null>(null);

  const mins = (f: (e: TimeEntry) => boolean) => entries.filter(f).reduce((s, e) => s + e.minutes, 0);
  const amount = (f: (e: TimeEntry) => boolean) => entries.filter(f).reduce((s, e) => s + (e.minutes / 60) * rateFor(p, e), 0);
  const fixed = p.billingMethod === 'fixed_cost_for_project';
  const billedAmount = fixed ? 0 : amount((e) => e.status === 'invoiced');
  const unbilledAmount = fixed ? num(p.rate) : amount((e) => e.status === 'unbilled');
  const taskName = (e: TimeEntry) => p.tasks.find((t) => t.key === e.taskKey)?.name ?? '';

  const tiles = [
    { label: P.loggedHours, value: hhmm(mins(() => true)) },
    { label: P.billableHours, value: hhmm(mins((e) => e.billable)) },
    { label: P.billedHours, value: hhmm(mins((e) => e.status === 'invoiced')) },
    { label: P.unbilledHours, value: hhmm(mins((e) => e.status === 'unbilled')) },
    { label: P.nonBillableHours, value: hhmm(mins((e) => e.status === 'nonbillable')) },
  ];

  const byDate = (e: TimeEntry) => e.date.split('/').reverse().join('');
  const entryColumns: TableColumn<TimeEntry>[] = [
    { id: 'date', header: 'Date', cell: (e) => <Text as="span">{e.date}</Text> },
    {
      //  The way into an entry: it opens in the log dialog, as a row click does in Books.
      id: 'task', header: P.taskName,
      cell: (e) => <Text as="a" href="#" tone="link" weight="medium" onClick={() => setLogging(e.id)}>{taskName(e) || '—'}</Text>,
    },
    {
      id: 'user', header: P.user,
      cell: (e) => (
        <Inline gap={3} align="center" grow>
          <Avatar name={e.user} />
          <Text as="span" truncate>{e.user}</Text>
        </Inline>
      ),
    },
    { id: 'notes', header: 'Notes', cell: (e) => <Text as="span" tone="secondary" truncate>{e.notes}</Text> },
    { id: 'time', header: 'Time', align: 'end', cell: (e) => <Text as="span" weight="medium">{hhmm(e.minutes)}</Text> },
    { id: 'status', header: P.status, cell: (e) => <StatusBadge status={TIME_TONE[e.status]}>{TIME_STATUS[e.status]}</StatusBadge> },
  ];

  const userColumns: TableColumn<ProjectUser>[] = [
    {
      id: 'name', header: P.user,
      cell: (u) => (
        <Inline gap={3} align="center" grow>
          <Avatar name={u.name} />
          <Text as="span" weight="medium" truncate>{u.name}</Text>
        </Inline>
      ),
    },
    { id: 'email', header: P.email, cell: (u) => <Text as="span" tone="secondary">{u.email}</Text> },
    ...(p.billingMethod === 'based_on_staff_hours'
      ? [{ id: 'rate', header: P.ratePerHour, align: 'end' as const, cell: (u: ProjectUser) => <Text as="span">{formatINR(num(u.rate))}</Text> }]
      : []),
    { id: 'cost', header: P.costPerHour, align: 'end', cell: (u) => <Text as="span">{u.cost ? formatINR(num(u.cost)) : ''}</Text> },
    { id: 'logged', header: P.loggedHours, align: 'end', cell: (u) => <Text as="span" weight="medium">{hhmm(mins((e) => e.user === u.name))}</Text> },
  ];

  const taskColumns: TableColumn<ProjectTask>[] = [
    { id: 'name', header: P.taskName, cell: (t) => <Text as="span" weight="medium">{t.name}</Text> },
    { id: 'desc', header: P.description, cell: (t) => <Text as="span" tone="secondary">{t.description}</Text> },
    ...(p.billingMethod === 'based_on_task_hours'
      ? [{ id: 'rate', header: P.ratePerHour, align: 'end' as const, cell: (t: ProjectTask) => <Text as="span">{formatINR(num(t.rate))}</Text> }]
      : []),
    { id: 'billable', header: P.billable, cell: (t) => <StatusBadge status={t.billable ? 'success' : 'inactive'}>{t.billable ? 'Yes' : 'No'}</StatusBadge> },
    { id: 'logged', header: P.loggedHours, align: 'end', cell: (t) => <Text as="span" weight="medium">{hhmm(mins((e) => e.taskKey === t.key))}</Text> },
  ];

  return (
    <Stack gap={0} className="h-full min-h-0">
      <DetailsHeader eyebrow={customerName(p.customerId)} title={p.name} onClose={onBack} />
      <ActionBand label="Project actions">
        <Button size="sm" icon={glyph(TIMER)} onClick={() => setLogging('new')} disabled={p.status === 'inactive'}>{P.logTime}</Button>
        <Button emphasis="secondary" size="sm" icon={glyph(EDIT)} onClick={onEdit}>Edit</Button>
        <MenuButton label="More" entries={[
          p.status === 'active'
            ? { id: 'inactive', label: P.markInactive, onSelect: () => onStatus('inactive') }
            : { id: 'active', label: P.markActive, onSelect: () => onStatus('active') },
          { separator: true },
          { id: 'delete', label: 'Delete', icon: glyph(DELETE), onSelect: onDelete },
        ]} />
      </ActionBand>

      {/* The canon detail body: a canvas that scrolls, its sections as cards. */}
      <Surface tone="canvas" pad={0} radius="none" className="flex-1 min-h-0 overflow-y-auto">
        <Stack gap={8} className="p-10">
          <Surface pad={0} radius="card" border="default" className="overflow-hidden">
            <Tabs
              items={[
                { id: 'overview', label: P.overview }, { id: 'timesheet', label: P.timesheet }, { id: 'purchases', label: P.purchases },
                { id: 'journals', label: P.journals }, { id: 'comments', label: P.comments },
              ]}
              size="md"
              label={p.name}
              value={tab}
              onChange={setTab}
            >
              {tab === 'overview' ? (
                <Stack gap={10} className="p-15">
                  <Inline gap={12} align="start" className="max-lg:flex-col">
                    <Stack gap={6} className="flex-1 min-w-0">
                      <DescriptionList layout="inline" items={[
                        { label: P.customerName, value: customerName(p.customerId) },
                        ...(p.code ? [{ label: P.projectCode, value: p.code }] : []),
                        { label: P.billingMethod, value: methodLabel(p.billingMethod) },
                        ...(p.billingMethod === 'fixed_cost_for_project' ? [{ label: P.totalCost, value: formatINR(num(p.rate)) }] : []),
                        ...(p.billingMethod === 'based_on_project_hours' ? [{ label: P.ratePerHour, value: formatINR(num(p.rate)) }] : []),
                        ...(p.budget ? [{ label: P.hoursBudgetType, value: budgetLabel(p) }] : []),
                        ...(p.budget && p.budgetType === 'total_project_hours' ? [{ label: P.budgetHours, value: p.budgetHours }] : []),
                        ...(p.description ? [{ label: P.description, value: p.description }] : []),
                      ]} />
                      <Checkbox label={P.addToDashboard} selection={p.watchlist ? 'checked' : 'unchecked'}
                        onSelectionChange={(n) => updateTime((s) => ({ projects: s.projects.map((x) => (x.id === p.id ? { ...x, watchlist: n === 'checked' } : x)) }))} />
                    </Stack>
                    <Surface tone="default" border="default" radius="card" pad={10} className="flex-none w-list-column max-w-full">
                      <Stack gap={6}>
                        <Stack gap={1}>
                          <Text size="body-sm" tone="secondary">{P.billedAmount}</Text>
                          <Text size="subheading" weight="semibold">{formatINR(billedAmount)}</Text>
                        </Stack>
                        <Stack gap={1}>
                          <Text size="body-sm" tone="secondary">{P.unbilledAmount}</Text>
                          <Text size="subheading" weight="semibold" tone="danger">{formatINR(unbilledAmount)}</Text>
                        </Stack>
                      </Stack>
                    </Surface>
                  </Inline>
                  <Inline gap={6} align="stretch" wrap>
                    {tiles.map((t) => (
                      <Surface key={t.label} tone="sunken" radius="card" pad={8} className="flex-1 min-w-0">
                        <Stack gap={2}>
                          <Text size="body-sm" tone="secondary">{t.label}</Text>
                          <Text size="subheading" weight="semibold">{t.value}</Text>
                        </Stack>
                      </Surface>
                    ))}
                  </Inline>
                  <Stack gap={4}>
                    <Text as="h3" size="body-lg" weight="medium">{P.users}</Text>
                    <Table caption={P.users} columns={userColumns} rows={p.users} rowKey={(u) => u.key}
                      empty={<Text tone="secondary">{P.noUsers}</Text>} />
                  </Stack>
                  <Stack gap={4}>
                    <Text as="h3" size="body-lg" weight="medium">{P.projectTasks}</Text>
                    <Table caption={P.projectTasks} columns={taskColumns} rows={p.tasks} rowKey={(t) => t.key}
                      empty={<Text tone="secondary">{P.noTasks}</Text>} />
                  </Stack>
                </Stack>
              ) : tab === 'timesheet' ? (
                <Stack gap={6} className="p-15">
                  <Inline>
                    <Button size="sm" icon="plus" onClick={() => setLogging('new')} disabled={p.status === 'inactive'}>{P.logTime}</Button>
                  </Inline>
                  <Table
                    caption={P.timesheet}
                    columns={entryColumns}
                    rows={[...entries].sort((a, b) => byDate(b).localeCompare(byDate(a)))}
                    rowKey={(e) => e.id}
                    empty={<Text tone="secondary">There are no time entries for this project.</Text>}
                  />
                </Stack>
              ) : (
                <Stack gap={0} align="center" className="px-15 py-20">
                  <Text size="body" tone="secondary">{tab === 'purchases' ? P.noPurchases : tab === 'journals' ? P.noJournals : P.noComments}</Text>
                </Stack>
              )}
            </Tabs>
          </Surface>
        </Stack>
      </Surface>
      {logging ? (
        <LogEntryModal
          key={logging}
          projects={projects}
          projectId={p.id}
          initial={logging === 'new' ? undefined : entries.find((e) => e.id === logging)}
          onClose={() => setLogging(null)}
        />
      ) : null}
    </Stack>
  );
}

/* ── New / Edit Project ────────────────────────────────────────────────────── */

let rowSeq = 0;
const nextKey = (p: string) => { rowSeq += 1; return `${p}-${rowSeq}`; };
const blankTask = (): ProjectTask => ({ key: nextKey('task'), name: '', description: '', rate: '', billable: true });
const ownerUser = (): ProjectUser => ({ key: nextKey('user'), name: ORG_USERS[0].name, email: ORG_USERS[0].email, rate: '', cost: '' });

const USER_OPTIONS = ORG_USERS.map((u) => ({ value: u.name, label: u.name }));
const YES_NO = [{ value: 'yes', label: 'Yes' }, { value: 'no', label: 'No' }];

/** Users and tasks are rows being WRITTEN, so they are `ProductTable`s (CLAUDE.md). */
const toUserRows = (users: ProjectUser[]): ProductRow[] => users.map((u) => ({
  id: u.key, kind: 'item', values: { user: u.name, email: u.email, rate: u.rate, cost: u.cost },
}));
const fromUserRows = (rows: ProductRow[]): ProjectUser[] => rows.filter((r) => r.kind === 'item').map((r) => {
  const name = r.values?.user ?? '';
  return { key: r.id, name, email: ORG_USERS.find((o) => o.name === name)?.email ?? '', rate: r.values?.rate ?? '', cost: r.values?.cost ?? '' };
});
const toTaskRows = (tasks: ProjectTask[]): ProductRow[] => tasks.map((t) => ({
  id: t.key, kind: 'item', values: { name: t.name, description: t.description, rate: t.rate, billable: t.billable ? 'yes' : 'no' },
}));
const fromTaskRows = (rows: ProductRow[]): ProjectTask[] => rows.filter((r) => r.kind === 'item').map((r) => ({
  key: r.id, name: r.values?.name ?? '', description: r.values?.description ?? '', rate: r.values?.rate ?? '', billable: (r.values?.billable ?? 'yes') !== 'no',
}));

function ProjectForm({ initial, onCancel, onSave }: {
  initial?: Project;
  onCancel: () => void;
  onSave: (p: Project) => void;
}) {
  const [v, setV] = useState<Project>(() => initial ?? {
    id: '', name: '', code: '', customerId: '', billingMethod: 'fixed_cost_for_project', rate: '', description: '',
    budget: false, budgetType: 'total_project_hours', budgetHours: '', users: [ownerUser()], tasks: [blankTask()],
    status: 'active', watchlist: false,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (patch: Partial<Project>) => setV((cur) => ({ ...cur, ...patch }));
  const customerOptions = CUSTOMERS.filter((c) => c.active).map((c) => ({ value: c.id, label: c.displayName }));
  const rateLabel = v.billingMethod === 'fixed_cost_for_project' ? P.totalCost : v.billingMethod === 'based_on_project_hours' ? P.ratePerHour : '';
  const freeUsers = ORG_USERS.filter((o) => !v.users.some((u) => u.name === o.name));

  const userColumns: ProductColumn[] = [
    { id: 'user', label: P.user, kind: 'select', width: 240, min: 140, options: USER_OPTIONS, placeholder: 'Select a user' },
    { id: 'email', label: P.email, kind: 'read-only', width: 260, min: 140, flex: true },
    ...(v.billingMethod === 'based_on_staff_hours'
      ? [{ id: 'rate', label: `${P.ratePerHour} (INR)`, kind: 'input' as const, width: 180, min: 100, format: 'decimal' as const, placeholder: '0.00', required: true }]
      : []),
    { id: 'cost', label: `${P.costPerHour} (INR)`, kind: 'input', width: 180, min: 100, format: 'decimal', placeholder: '0.00' },
  ];
  const taskColumns: ProductColumn[] = [
    { id: 'name', label: P.taskName, kind: 'input', width: 240, min: 140, placeholder: P.taskName },
    { id: 'description', label: P.description, kind: 'input', width: 300, min: 140, flex: true, placeholder: P.description },
    ...(v.billingMethod === 'based_on_task_hours'
      ? [{ id: 'rate', label: `${P.ratePerHour} (INR)`, kind: 'input' as const, width: 180, min: 100, format: 'decimal' as const, placeholder: '0.00', required: true }]
      : []),
    { id: 'billable', label: P.billable, kind: 'select', width: 140, min: 100, options: YES_NO, resizable: false },
  ];

  const save = () => {
    const e: Record<string, string> = {};
    if (!v.name.trim()) e.name = P.nameEmpty;
    if (!v.customerId) e.customer = P.customerEmpty;
    if (rateLabel && (v.rate === '' || Number.isNaN(Number(v.rate)) || Number(v.rate) < 0)) e.rate = P.rateEmpty;
    if (v.budget && v.budgetType === 'total_project_hours' && !(parseHhmm(v.budgetHours) > 0)) e.budget = P.budgetEmpty;
    setErrors(e);
    if (Object.keys(e).length) return;
    onSave({ ...v, name: v.name.trim(), tasks: v.tasks.filter((t) => t.name.trim()) });
  };

  return (
    <Stack gap={0} className="h-full min-h-0">
      <PageHeader type="create" title={initial ? P.editProject : P.newProject} />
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
            <Stack gap={0} className="pb-12">
              <Banner tone="danger">
                <Stack gap={1}>{Object.values(errors).map((m) => <Text key={m} size="body" tone="inherit">{m}</Text>)}</Stack>
              </Banner>
            </Stack>
          ) : null}
          <FormSection
            dividerGap="tight"
            trailing={(
              <>
                <FormRow label={P.description}>
                  {({ id }) => (
                    <Stack gap={2}>
                      <Textarea id={id} rows={3} maxLength={2000} value={v.description} onChange={(e) => set({ description: e.target.value })} />
                      <Text size="caption" tone="secondary">{P.maxChars}</Text>
                    </Stack>
                  )}
                </FormRow>
                <FormRow label={P.budget}>
                  {() => <Checkbox label={P.addBudget} selection={v.budget ? 'checked' : 'unchecked'} onSelectionChange={(n) => set({ budget: n === 'checked' })} />}
                </FormRow>
                {v.budget ? (
                  <FormRow label={P.hoursBudgetType}>
                    {({ id }) => <Select id={id} value={v.budgetType} options={BUDGET_TYPES} onChange={(n) => set({ budgetType: n as Project['budgetType'] })} />}
                  </FormRow>
                ) : null}
                {v.budget && v.budgetType === 'total_project_hours' ? (
                  <FormRow label={P.budgetHours} required error={errors.budget}>
                    {({ id, required, error, describedBy }) => (
                      <InputField id={id} required={required} error={error} aria-describedby={describedBy} placeholder="HH:MM"
                        value={v.budgetHours} onChange={(e) => set({ budgetHours: e.target.value })} />
                    )}
                  </FormRow>
                ) : null}
              </>
            )}
          >
            <FormRow label={P.projectName} required error={errors.name}>
              {({ id, required, error, describedBy }) => (
                <InputField id={id} required={required} error={error} aria-describedby={describedBy} maxLength={100}
                  value={v.name} onChange={(e) => set({ name: e.target.value })} />
              )}
            </FormRow>
            <FormRow label={P.projectCode}>
              {({ id }) => <InputField id={id} value={v.code} onChange={(e) => set({ code: e.target.value })} />}
            </FormRow>
            <FormRow label={P.customerName} required error={errors.customer}>
              {({ id, required, error, describedBy }) => (
                <Select id={id} required={required} error={error} ariaDescribedBy={describedBy} placeholder="Select a customer"
                  value={v.customerId} options={customerOptions} onChange={(n) => set({ customerId: n })} />
              )}
            </FormRow>
            <FormRow label={P.billingMethod} required>
              {({ id, required }) => (
                <Select id={id} required={required} value={v.billingMethod} options={BILLING_METHODS}
                  onChange={(n) => set({ billingMethod: n as Project['billingMethod'], rate: '' })} />
              )}
            </FormRow>
            {rateLabel ? (
              <FormRow label={rateLabel} required error={errors.rate}>
                {({ id, required, error, describedBy }) => (
                  <InputField id={id} required={required} error={error} aria-describedby={describedBy} format="decimal" suffix="INR"
                    placeholder="0.00" value={v.rate} onChange={(e) => set({ rate: e.target.value })} />
                )}
              </FormRow>
            ) : null}
          </FormSection>

          <Stack gap={12}>
            <ProductTable
              title={P.users}
              columns={userColumns}
              rows={toUserRows(v.users)}
              onRowsChange={(rows) => set({ users: fromUserRows(rows) })}
              onAddRow={freeUsers.length
                ? () => set({ users: [...v.users, { key: nextKey('user'), name: freeUsers[0].name, email: freeUsers[0].email, rate: '', cost: '' }] })
                : undefined}
            />
            <ProductTable
              title={P.projectTasks}
              columns={taskColumns}
              rows={toTaskRows(v.tasks)}
              onRowsChange={(rows) => set({ tasks: fromTaskRows(rows) })}
              onAddRow={() => set({ tasks: [...v.tasks, blankTask()] })}
              onAddRows={(n) => set({ tasks: [...v.tasks, ...Array.from({ length: n }, blankTask)] })}
            />
            <FormSection last>
              <Checkbox label={P.watchlist} selection={v.watchlist ? 'checked' : 'unchecked'} onSelectionChange={(n) => set({ watchlist: n === 'checked' })} />
            </FormSection>
          </Stack>
        </Stack>
      </CreatePage>
    </Stack>
  );
}
