import { useCallback, useId, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import {
  ColumnPicker, CustomizePanel, Divider, Field, FieldInput, FilterBar, FilterChip, Inline, Menu, Popover, PrefAlert,
  PreferenceRow, PrintArea, RadioGroup, ReportChart, ReportSheet, ReportTools, ReportToolbar, ReportsSlider, Select,
  SharePermissions, SidePanel, SplitButton, Stack, Tabs, Text, Toggle, ToolButton, useToast,
} from '@canon';
import type { ChartKind, ShareEntry, SharedWith } from '@canon';
import {
  DATE_PRESETS, PNL_CHART, REPORTS, REPORT_FOLDERS, REPORT_ORG, fmtDate, money, pnlSeries, presetRange,
} from '../data/reports';
import type { Basis, DatePreset, DateRange } from '../data/reports';
import {
  ACCOUNT_FILTERS, COMPARE_MODES, buildSheet, columnOptions, compareRanges, defaultCriteria, isStatement, toExportTable,
} from '../data/reports-sheet';
import type { AccountFilter, CustomReport, ReportCriteria } from '../data/reports-sheet';
import { EXPORT_TYPES, download, toCsv, toSpreadsheetMl, toXlsx } from '../data/reports-export';
import type { ExportFormat } from '../data/reports-export';
import {
  CURRENT_USER, REPORT_ROLES, REPORT_USERS, fmtDay, fmtStamp, newSchedule, parseDay, scheduleErrors,
} from '../data/reports-schedule';
import type {
  ExportRecord, LayoutPrefs, ReportSchedule, ReportShare, ScheduleDraft,
} from '../data/reports-schedule';
import { ZIA } from '../data/home-tabs';
import {
  CLOCK, COLUMNS, COMPARE, CUSTOMIZE, GEAR, HISTORY, LEFT_ARROW, SCHEDULE, SEND, SHARE_REPORT,
} from '../data/reports-marks';
import {
  EmailDialog, ExportDialog, LayoutFields, ScheduleDialog, ScheduleFields, ShareDialog,
} from './ReportsDialogs';
import type { ExportChoice } from './ReportsDialogs';

/**
 * REPORT DETAILS — one report, as Books draws every report (zohobooks_web
 * new-criteriatab.hbs, report-customization.hbs, report-fields-tab.hbs,
 * share-report.hbs, export-report-btn.hbs, reports-header / table-header,
 * chart-view.hbs):
 *  · the header — ☰ (the report list), the folder breadcrumb, the name •
 *    period, then customize, schedule (its dot green while scheduled, red while
 *    inactive), Share Report (a custom report's), Export and Share ▾, Export ▾
 *    and history, and the red close;
 *  · the filter row — Date Range ⌄ : This Year ⌄, Report Basis : Accrual ⌄,
 *    More Filters, and Run Report (faded until a filter changes; its split menu
 *    saves a custom report);
 *  · the card — Table View / Chart View, with Compare With, Customize Report
 *    Columns and the gear on Table View; the report's title block and table, or
 *    the chart.
 *
 * Customize (the sliders button, or the columns tool) replaces the report with
 * Books' Customize Report panel — General (date range, basis, Filter Accounts,
 * Compare With) and Show / Hide Columns — whose Run Report re-runs the report
 * with those choices. Save as Custom Report opens Create Custom Report's five
 * steps (General, Show / Hide Columns, Report Layout, Report Preferences,
 * Schedule Report). Schedule, Share and Email open their dialogs; Export
 * downloads real XLSX / XLS / CSV files, and PDF / Print print the report
 * alone (PrintArea), laid out as Report Layout says.
 */

export interface ReportDetailsProps {
  reportId: string;
  /** The custom report open, when it is one. */
  custom?: CustomReport;
  folders: { id: string; name: string }[];
  /** The org's report layout (Configure Report Layout). */
  layout: LayoutPrefs;
  schedule?: ReportSchedule;
  share?: ReportShare;
  /** Open straight into Create Custom Report — Reports Center's Create New Report. */
  startCreate?: boolean;
  onClose: () => void;
  onOpen: (id: string) => void;
  onFolder: (folderId: string) => void;
  onSaveCustom: (report: Omit<CustomReport, 'id' | 'createdBy'>, extras: { share: Omit<ReportShare, 'reportId'>; schedule?: ScheduleDraft }) => void;
  onSchedule: (draft: ScheduleDraft) => void;
  onShare: (sharedWith: SharedWith, entries: ShareEntry[]) => void;
  onExported: (record: ExportRecord) => void;
}

type MenuId = 'field' | 'preset' | 'basis' | 'share' | 'export';
type PopId = 'custom' | 'more' | 'compare' | 'gear' | 'history';
type Mode = 'report' | 'customize' | 'create';

const CUSTOMIZE_TABS = [{ id: 'general', label: 'General' }, { id: 'columns', label: 'Show / Hide Columns' }];
const CREATE_TABS = [
  ...CUSTOMIZE_TABS,
  { id: 'layout', label: 'Report Layout' },
  { id: 'prefs', label: 'Report Preferences' },
  { id: 'schedule', label: 'Schedule Report' },
];

const num = (s: string) => Number(s.replace(/[^0-9.-]/g, '')) || 0;
const clock = (d: Date) => fmtStamp(d).slice(11);

export function ReportDetails({
  reportId, custom: saved, folders, layout, schedule, share, startCreate = false,
  onClose, onOpen, onFolder, onSaveCustom, onSchedule, onShare, onExported,
}: ReportDetailsProps) {
  const toast = useToast();
  const def = REPORTS.find((r) => r.id === reportId) ?? REPORTS[0];
  const title = saved?.name ?? def.name;
  const folderId = saved?.folder ?? def.folder;
  const folder = folders.find((f) => f.id === folderId) ?? REPORT_FOLDERS.find((f) => f.id === folderId);
  const statement = isStatement(def);
  const init = saved?.criteria ?? defaultCriteria(def);
  const ids = { name: useId(), exportName: useId(), description: useId(), from: useId(), to: useId() };

  //  What the report ran with, and the filter row's pending chips.
  const [applied, setApplied] = useState<ReportCriteria>(init);
  const [preset, setPreset] = useState<DatePreset>(init.preset);
  const [custom, setCustom] = useState<DateRange | undefined>(init.custom);
  const [basis, setBasis] = useState<Basis>(init.basis);
  const [field, setField] = useState<'Date Range' | 'Period'>('Date Range');
  const [view, setView] = useState('table');
  const [compareDraft, setCompareDraft] = useState(init.compare);
  const [accountsDraft, setAccountsDraft] = useState<AccountFilter>(init.accounts);
  const [chartX, setChartX] = useState(PNL_CHART.defaultX);
  const [chartY, setChartY] = useState(PNL_CHART.defaultY);
  const [chartKind, setChartKind] = useState<ChartKind>('bar');
  const [target, setTarget] = useState<number | undefined>();
  const [menu, setMenu] = useState<{ id: MenuId; el: HTMLElement } | null>(null);
  const [pop, setPop] = useState<{ id: PopId; el: HTMLElement } | null>(null);
  const [slider, setSlider] = useState(false);
  const [insights, setInsights] = useState(false);
  const [customDraft, setCustomDraft] = useState({ from: '', to: '' });

  //  Customize Report / Create Custom Report.
  const [mode, setMode] = useState<Mode>(startCreate ? 'create' : 'report');
  const [tab, setTab] = useState('general');
  const [draft, setDraft] = useState<ReportCriteria>(init);
  const [draftDates, setDraftDates] = useState(() => {
    const r = presetRange(init.preset, init.custom);
    return { from: fmtDate(r.from), to: fmtDate(r.to) };
  });
  const [layoutDraft, setLayoutDraft] = useState(saved?.layout ?? layout);
  const [prefs, setPrefs] = useState({ name: def.name, exportName: def.name, folder: def.folder, description: '' });
  const [shareDraft, setShareDraft] = useState<{ sharedWith: SharedWith; entries: ShareEntry[] }>({ sharedWith: 'onlyme', entries: [] });
  const [scheduleOn, setScheduleOn] = useState(false);
  const [scheduleDraft, setScheduleDraft] = useState<ScheduleDraft>(() => newSchedule());
  const [createErrors, setCreateErrors] = useState<string[]>([]);

  //  Dialogs, export and print.
  const [dialog, setDialog] = useState<null | 'schedule' | 'share' | 'email'>(null);
  const [exportFmt, setExportFmt] = useState<ExportFormat | 'print' | null>(null);
  const [printing, setPrinting] = useState<{ layout: LayoutPrefs; fileName: string } | null>(null);
  const endPrint = useCallback(() => setPrinting(null), []);

  const dirty = preset !== applied.preset || basis !== applied.basis || custom !== applied.custom;
  const range = presetRange(applied.preset, applied.custom);
  const period = def.asOf ? `As of ${fmtDate(range.to)}` : `From ${fmtDate(range.from)} To ${fmtDate(range.to)}`;
  const reportLayout = saved?.layout ?? layout;

  const toggleMenu = (id: MenuId, el: HTMLElement) => setMenu((m) => (m?.id === id ? null : { id, el }));
  const togglePop = (id: PopId, el: HTMLElement) => setPop((p) => (p?.id === id ? null : { id, el }));

  const sheet = useMemo(
    () => buildSheet(def, { ranges: compareRanges(range, applied.compare), basis: applied.basis, accounts: applied.accounts, columns: applied.columns }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- range is derived from `applied`
    [def, applied],
  );
  const { columns, rows, total } = sheet;

  /*  Chart View's data: Profit and Loss buckets by month / quarter; a table report plots its numeric column.  */
  const chart = useMemo(() => {
    if (def.kind === 'pnl') return { x: PNL_CHART.x, y: PNL_CHART.y, data: pnlSeries(chartX, chartY, range, applied.basis) };
    if (statement) {
      const acc = rows.filter((r) => r.kind === 'account') as { cells: string[] }[];
      return { x: ['Account'], y: ['Total'], data: acc.map((r) => ({ label: r.cells[0], value: num(r.cells[r.cells.length - 1]) })).filter((p) => p.value !== 0) };
    }
    const numeric = columns.filter((c) => c.align === 'end').map((c) => c.label);
    const yi = columns.findIndex((c) => c.label === (numeric.includes(chartY) ? chartY : numeric[0]));
    const data = rows.map((r) => (r.kind === 'plain' ? { label: r.cells[0], value: num(r.cells[yi] ?? '0') } : null))
      .filter((p): p is { label: string; value: number } => Boolean(p && p.value));
    return { x: [columns[0]?.label ?? 'Name'], y: numeric.length ? numeric : ['Amount'], data };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- range is derived from `applied`
  }, [def, chartX, chartY, applied, rows, columns, statement]);

  /* ── Run, customize, create ─────────────────────────────────────────────── */

  const run = () => {
    setApplied((a) => ({ ...a, preset, custom, basis }));
    toast.success('Report has been generated.');
  };

  const openPanel = (next: Mode, at = 'general') => {
    const r = presetRange(preset, custom);
    setDraft({ ...applied, preset, custom, basis });
    setDraftDates({ from: fmtDate(r.from), to: fmtDate(r.to) });
    setTab(at);
    setCreateErrors([]);
    setMode(next);
  };

  /*  The panel's criteria, with a Custom range read from its From / To fields.  */
  const resolveDraft = (): ReportCriteria | null => {
    if (draft.preset !== 'Custom') return { ...draft, custom: undefined };
    const to = parseDay(draftDates.to);
    const from = def.asOf && to ? new Date(to.getFullYear(), 0, 1) : parseDay(draftDates.from);
    if (!from || !to || from > to) return null;
    return { ...draft, custom: { from, to } };
  };

  const runDraft = () => {
    const next = resolveDraft();
    if (!next) { setTab('general'); toast.error('Enter a valid date range (dd/MM/yyyy).'); return; }
    setApplied(next);
    setPreset(next.preset);
    setCustom(next.custom);
    setBasis(next.basis);
    setMode('report');
  };

  const saveCustom = () => {
    const next = resolveDraft();
    const noShare = shareDraft.sharedWith === 'selected' && !shareDraft.entries.length;
    const errors = [
      ...(next ? [] : ['Enter a valid date range (dd/MM/yyyy).']),
      ...(prefs.name.trim() ? [] : ['Enter a name for the report.']),
      ...(noShare ? ['Select at least one user or role.'] : []),
      ...(scheduleOn ? scheduleErrors(scheduleDraft) : []),
    ];
    setCreateErrors(errors);
    if (!next || errors.length) {
      setTab(!next ? 'general' : !prefs.name.trim() || noShare ? 'prefs' : 'schedule');
      return;
    }
    onSaveCustom(
      {
        baseId: def.id, name: prefs.name.trim(), exportName: prefs.exportName.trim() || prefs.name.trim(), folder: prefs.folder,
        description: prefs.description.trim(), criteria: next, layout: layoutDraft,
      },
      { share: shareDraft, schedule: scheduleOn ? scheduleDraft : undefined },
    );
  };

  /* ── Export, print ──────────────────────────────────────────────────────── */

  const heading = (l: LayoutPrefs) => [
    ...(l.orgName ? [REPORT_ORG] : []), title, ...(def.basis ? [`Basis : ${applied.basis}`] : []), period,
  ];

  const doExport = (fmt: ExportFormat | 'print', choice: ExportChoice) => {
    setExportFmt(null);
    if (fmt === 'pdf' || fmt === 'print') {
      setPrinting({ layout: choice.layout, fileName: choice.fileName });
      if (fmt === 'pdf') {
        onExported({ id: `exp-${Date.now()}`, reportName: title, period, format: 'PDF', at: fmtStamp(new Date()), by: CURRENT_USER.name });
      }
      return;
    }
    const t = EXPORT_TYPES[fmt];
    const table = toExportTable(title, heading(choice.layout), sheet);
    const data = fmt === 'csv' ? toCsv(table) : fmt === 'xls' ? toSpreadsheetMl(table) : toXlsx(table);
    const name = `${choice.fileName}.${t.ext}`;
    download(name, data, t.mime);
    onExported({
      id: `exp-${Date.now()}`, reportName: title, period, format: t.label, at: fmtStamp(new Date()), by: CURRENT_USER.name,
      file: { name, data, type: t.mime },
    });
    toast.success(`${title} has been exported as ${t.label}.`);
  };

  const generated = (l: LayoutPrefs) => {
    const now = new Date();
    const when = [l.generatedDate ? fmtDay(now) : '', l.generatedTime ? clock(now) : ''].filter(Boolean).join(' ');
    if (!when && !l.generatedBy) return '';
    return `Generated${when ? ` on ${when}` : ''}${l.generatedBy ? ` by ${CURRENT_USER.name}` : ''}`;
  };

  /* ── Customize Report / Create Custom Report ────────────────────────────── */

  if (mode !== 'report') {
    const create = mode === 'create';
    const tabs = create ? CREATE_TABS : CUSTOMIZE_TABS;
    const at = Math.max(0, tabs.findIndex((t) => t.id === tab));
    const last = at === tabs.length - 1;
    const setD = <K extends keyof ReportCriteria>(k: K, v: ReportCriteria[K]) => setDraft((d) => ({ ...d, [k]: v }));
    const accountHelp = ACCOUNT_FILTERS.find((a) => a.value === draft.accounts)?.description;

    const general = (
      <Stack gap={0}>
        <PreferenceRow label={def.asOf ? 'As of Date' : 'Date Range'}>
          {({ labelId }) => (
            <Stack gap={2}>
              <Select ariaLabel={def.asOf ? 'As of Date' : 'Date Range'} ariaDescribedBy={labelId} value={draft.preset}
                onChange={(v) => setD('preset', v as DatePreset)} options={DATE_PRESETS.map((p) => ({ value: p, label: p }))} />
              <Text size="body-sm" tone="tertiary">
                {def.asOf ? 'Report will be generated from the start date of organization till the selected date' : 'Report will be generated for the selected date range'}
              </Text>
            </Stack>
          )}
        </PreferenceRow>
        {draft.preset === 'Custom' ? (
          <>
            {def.asOf ? null : (
              <PreferenceRow label="From Date" htmlFor={ids.from}>
                <FieldInput id={ids.from} value={draftDates.from} placeholder="dd/MM/yyyy" onChange={(v) => setDraftDates((d) => ({ ...d, from: v }))} />
              </PreferenceRow>
            )}
            <PreferenceRow label={def.asOf ? 'Date' : 'To Date'} htmlFor={ids.to}>
              <FieldInput id={ids.to} value={draftDates.to} placeholder="dd/MM/yyyy" onChange={(v) => setDraftDates((d) => ({ ...d, to: v }))} />
            </PreferenceRow>
          </>
        ) : null}
        {def.basis ? (
          <PreferenceRow label="Report Basis">
            <RadioGroup label="Report Basis" hideLabel value={draft.basis} onChange={(v) => setD('basis', v as Basis)}
              options={[{ value: 'Accrual', label: 'Accrual' }, { value: 'Cash', label: 'Cash' }]} />
          </PreferenceRow>
        ) : null}
        {statement ? (
          <>
            <PreferenceRow label="Filter Accounts">
              {({ labelId }) => (
                <Stack gap={2}>
                  <Select ariaLabel="Filter Accounts" ariaDescribedBy={labelId} value={draft.accounts}
                    onChange={(v) => setD('accounts', v as AccountFilter)} options={ACCOUNT_FILTERS.map(({ value, label }) => ({ value, label }))} />
                  {accountHelp ? <Text size="body-sm" tone="tertiary">{accountHelp}</Text> : null}
                </Stack>
              )}
            </PreferenceRow>
            <PreferenceRow label="Compare With">
              {({ labelId }) => (
                <Inline gap={4} wrap>
                  <Stack gap={0} className="w-field-sm">
                    <Select ariaLabel="Compare With" ariaDescribedBy={labelId} value={draft.compare.mode}
                      onChange={(v) => setD('compare', { ...draft.compare, mode: v })} options={COMPARE_MODES.map((o) => ({ value: o, label: o }))} />
                  </Stack>
                  {draft.compare.mode !== 'None' ? (
                    <Stack gap={0} className="w-time-select">
                      <Select ariaLabel={draft.compare.mode === 'Previous Year(s)' ? 'Number of Year(s)' : 'Number of Period(s)'}
                        value={String(draft.compare.count)} onChange={(v) => setD('compare', { ...draft.compare, count: Number(v) })}
                        options={[1, 2, 3, 4, 5].map((n) => ({ value: String(n), label: String(n) }))} />
                    </Stack>
                  ) : null}
                </Inline>
              )}
            </PreferenceRow>
          </>
        ) : null}
      </Stack>
    );

    const body: Record<string, ReactNode> = {
      general,
      columns: <ColumnPicker columns={columnOptions(def)} selected={draft.columns} onChange={(c) => setD('columns', c)} />,
      layout: <LayoutFields value={layoutDraft} onChange={setLayoutDraft} />,
      prefs: (
        <Stack gap={0}>
          <PreferenceRow label="Report Name" required htmlFor={ids.name}>
            <FieldInput id={ids.name} value={prefs.name} maxLength={100} invalid={createErrors.length > 0 && !prefs.name.trim()}
              onChange={(v) => setPrefs((p) => ({ ...p, name: v }))} />
          </PreferenceRow>
          <PreferenceRow label="Name in Export" htmlFor={ids.exportName}>
            <FieldInput id={ids.exportName} value={prefs.exportName} maxLength={100} onChange={(v) => setPrefs((p) => ({ ...p, exportName: v }))} />
          </PreferenceRow>
          <PreferenceRow label="Folder" required>
            {({ labelId }) => (
              <Select ariaLabel="Folder" ariaDescribedBy={labelId} value={prefs.folder} onChange={(v) => setPrefs((p) => ({ ...p, folder: v }))}
                options={folders.map((f) => ({ value: f.id, label: f.name }))} />
            )}
          </PreferenceRow>
          <PreferenceRow label="Report Description" htmlFor={ids.description}>
            <Stack gap={2}>
              <FieldInput id={ids.description} multiline rows={3} value={prefs.description} placeholder="Add a description to your report"
                onChange={(v) => setPrefs((p) => ({ ...p, description: v }))} />
              <Text size="body-sm" tone="tertiary">You can use report descriptions to help you identify the details of the reports for your reference.</Text>
            </Stack>
          </PreferenceRow>
          <Divider />
          <Text as="h4" size="subheading" weight="regular" className="mt-bs-7 mb-bs-4">Configure Permissions</Text>
          <SharePermissions
            sharedWith={shareDraft.sharedWith}
            onSharedWithChange={(v) => setShareDraft((s) => ({ ...s, sharedWith: v }))}
            users={REPORT_USERS}
            roles={REPORT_ROLES}
            entries={shareDraft.entries}
            onEntriesChange={(e) => setShareDraft((s) => ({ ...s, entries: e }))}
          />
          <PrefAlert className="mt-bs-6">
            <Text size="body">Admins have complete access to custom reports by default, including edit and delete permissions.</Text>
          </PrefAlert>
        </Stack>
      ),
      schedule: (
        <Stack gap={0}>
          <Text as="h4" size="subheading" weight="semibold">Schedule Report</Text>
          <Inline gap={4} align="center" className="my-bs-6">
            <Toggle checked={scheduleOn} onCheckedChange={setScheduleOn} label="Schedule this report to be generated and shared at a specific frequency" />
          </Inline>
          {scheduleOn ? <ScheduleFields value={scheduleDraft} onChange={setScheduleDraft} /> : null}
        </Stack>
      ),
    };

    return (
      <Stack gap={0} className="relative h-full min-h-0 bg-reports-canvas">
        <CustomizePanel
          title={create ? 'Create Custom Report' : 'Customize Report'}
          onClose={() => setMode('report')}
          tabs={tabs}
          value={tabs[at].id}
          onChange={setTab}
          variant={create ? 'steps' : 'side'}
          actions={create ? (
            <>
              {at > 0 ? (
                <ToolButton icon={LEFT_ARROW} aria-label="Go to the previous section." title="Go to the previous section." onClick={() => setTab(tabs[at - 1].id)} />
              ) : null}
              <ToolButton tone="primary" label={last ? 'Save Custom Report' : 'Next'} onClick={() => (last ? saveCustom() : setTab(tabs[at + 1].id))} />
              <ToolButton label="Cancel" onClick={() => setMode('report')} />
            </>
          ) : (
            <>
              <ToolButton tone="primary" label="Run Report" onClick={runDraft} />
              <ToolButton tone="link" label="Save as Custom Report" onClick={() => { setTab('general'); setMode('create'); }} />
              <ToolButton tone="link" label="Cancel" onClick={() => setMode('report')} />
            </>
          )}
        >
          {createErrors.length ? <PrefAlert tone="danger" items={createErrors} className="mb-bs-6" /> : null}
          {body[tabs[at].id]}
        </CustomizePanel>
      </Stack>
    );
  }

  /* ── The report ─────────────────────────────────────────────────────────── */

  const isChart = view === 'chart';
  const scheduleLabel = schedule ? (schedule.active ? 'Report has been scheduled' : 'Scheduled report is inactive') : `Schedule the ${title} report.`;
  const scheduleButton = (
    <ToolButton icon={SCHEDULE} aria-label={scheduleLabel} title={scheduleLabel} dot={schedule ? (schedule.active ? 'active' : 'inactive') : undefined}
      onClick={() => setDialog('schedule')} />
  );
  const actions = isChart ? (
    <>
      <ToolButton label="Insights" icon={<img src="/illustrations/books/reports/zia-colored.svg" alt="" className="block size-full" />} onClick={() => setInsights(true)} />
      {scheduleButton}
      <ToolButton label="Export" disabled title="Export is not available in chart view." />
      <ToolButton icon={HISTORY} aria-label="View report history" title="View report history" onClick={(e) => togglePop('history', e.currentTarget)} />
    </>
  ) : (
    <>
      <ToolButton icon={CUSTOMIZE} aria-label={`Customize the ${title} report.`} title={`Customize the ${title} report.`} onClick={() => openPanel('customize')} />
      {scheduleButton}
      {saved ? (
        <ToolButton icon={SHARE_REPORT} aria-label="Share Report" title="Share Report" dot={share && share.sharedWith !== 'onlyme' ? 'shared' : undefined}
          onClick={() => setDialog('share')} />
      ) : null}
      <ToolButton icon={SEND} caret aria-label="Export and Share" title="Export and Share" aria-expanded={menu?.id === 'share'} onClick={(e) => toggleMenu('share', e.currentTarget)} />
      <ToolButton label="Export" caret aria-expanded={menu?.id === 'export'} onClick={(e) => toggleMenu('export', e.currentTarget)} />
      <ToolButton icon={HISTORY} aria-label="View report history" title="View report history" onClick={(e) => togglePop('history', e.currentTarget)} />
    </>
  );

  const printLayout = printing?.layout ?? reportLayout;
  const generatedLine = generated(printLayout);

  return (
    <Stack gap={0} className="relative h-full min-h-0 bg-reports-canvas">
      <ReportToolbar
        folder={{ label: folder?.name ?? '', onSelect: () => onFolder(folderId) }}
        title={title}
        period={period}
        onMenu={() => setSlider(true)}
        menuOpen={slider}
        actions={actions}
        onClose={onClose}
      />
      <FilterBar
        more={{ label: 'More Filters', active: pop?.id === 'more', onClick: (el) => { setAccountsDraft(applied.accounts); togglePop('more', el); } }}
        run={(
          <SplitButton
            size="md"
            emphasis="primary"
            //  Books: faded and inert until a filter changes; the caret stays live.
            actionDisabled={!dirty}
            onSelect={run}
            entries={[{ id: 'save', label: 'Save as Custom Report', onSelect: () => openPanel('create') }]}
          >
            Run Report
          </SplitButton>
        )}
      >
        <FilterChip
          field={def.asOf ? undefined : { text: field, label: 'Date filter', open: menu?.id === 'field', onOpen: (el) => toggleMenu('field', el) }}
          prefix={def.asOf ? 'As of' : undefined}
          value={{ text: preset === 'Custom' && custom ? `${fmtDate(custom.from)} - ${fmtDate(custom.to)}` : preset, label: 'Date range', open: menu?.id === 'preset', onOpen: (el) => toggleMenu('preset', el) }}
        />
        {def.basis ? (
          <FilterChip prefix="Report Basis" wide
            value={{ text: basis, label: 'Report basis', open: menu?.id === 'basis', onOpen: (el) => toggleMenu('basis', el) }} />
        ) : null}
      </FilterBar>

      <Stack gap={0} className="flex-1 min-h-0 overflow-y-auto p-bs-4">
        <Stack gap={0} className="bg-surface-default border border-solid border-reports-rule rounded-xlg">
          <Tabs
            size="md"
            labels="quiet"
            inset="bleed"
            label="Report views"
            items={[{ id: 'table', label: 'Table View' }, ...(def.chart ? [{ id: 'chart', label: 'Chart View' }] : [])]}
            value={view}
            onChange={setView}
            trailing={isChart ? undefined : (
              <ReportTools tools={[
                ...(statement ? [{
                  id: 'compare', icon: COMPARE, label: 'Compare With', value: applied.compare.mode === 'None' ? 'None' : 'Applied',
                  open: pop?.id === 'compare', onOpen: (el: HTMLElement) => { setCompareDraft(applied.compare); togglePop('compare', el); },
                }] : []),
                { id: 'columns', icon: COLUMNS, label: 'Customize Report Columns', count: columns.length, onOpen: () => openPanel('customize', 'columns') },
                { id: 'gear', icon: GEAR, ariaLabel: 'Customize', open: pop?.id === 'gear', onOpen: (el: HTMLElement) => { setAccountsDraft(applied.accounts); togglePop('gear', el); } },
              ]} />
            )}
          >
            <ReportSheet
              org={REPORT_ORG}
              title={title}
              basis={def.basis ? applied.basis : undefined}
              period={period}
              columns={columns}
              rows={rows}
              total={total}
              layout={statement ? 'statement' : 'table'}
              onLink={(text) => toast.info(`Opening ${text} transactions.`)}
              body={isChart ? (
                <ReportChart
                  label={`${title} chart`}
                  x={{ value: chart.x.includes(chartX) ? chartX : chart.x[0], options: chart.x, onChange: setChartX }}
                  y={{ value: chart.y.includes(chartY) ? chartY : chart.y[0], options: chart.y, onChange: setChartY }}
                  kind={chartKind}
                  onKindChange={setChartKind}
                  data={chart.data}
                  format={money}
                  target={target}
                  onTargetChange={setTarget}
                />
              ) : undefined}
            />
          </Tabs>
        </Stack>
      </Stack>

      <ReportsSlider
        open={slider}
        onClose={() => setSlider(false)}
        currentId={def.id}
        onSelect={(id) => { setSlider(false); onOpen(id); }}
        folders={REPORT_FOLDERS.map((f) => ({ id: f.id, name: f.name, reports: REPORTS.filter((r) => r.folder === f.id).map((r) => ({ id: r.id, name: r.name })) }))}
      />

      <Menu anchor={menu?.id === 'field' ? menu.el : null} open={menu?.id === 'field'} onClose={() => setMenu(null)} align="start" label="Date filter"
        entries={(['Date Range', 'Period'] as const).map((f) => ({ id: f, label: f, checked: f === field, onSelect: () => setField(f) }))} />
      <Menu anchor={menu?.id === 'preset' ? menu.el : null} open={menu?.id === 'preset'} onClose={() => setMenu(null)} align="start" label="Date range"
        entries={DATE_PRESETS.map((p) => ({
          id: p, label: p, checked: p === preset,
          onSelect: () => {
            if (p === 'Custom') {
              const el = menu?.el ?? null;
              const r = presetRange(preset, custom);
              setCustomDraft({ from: fmtDate(r.from), to: fmtDate(r.to) });
              if (el) setPop({ id: 'custom', el });
            } else { setPreset(p); setCustom(undefined); }
          },
        }))} />
      <Menu anchor={menu?.id === 'basis' ? menu.el : null} open={menu?.id === 'basis'} onClose={() => setMenu(null)} align="start" label="Report basis"
        entries={(['Accrual', 'Cash'] as Basis[]).map((b) => ({ id: b, label: b, checked: b === basis, onSelect: () => setBasis(b) }))} />
      <Menu anchor={menu?.id === 'share' ? menu.el : null} open={menu?.id === 'share'} onClose={() => setMenu(null)} align="end" label="Export and Share"
        entries={[
          { heading: 'Export and Share' },
          { id: 'email', label: 'via Email', onSelect: () => setDialog('email') },
          { id: 'cliq', label: 'via Cliq', onSelect: () => toast.info('Zoho Cliq opens in a new tab.') },
          { id: 'whatsapp', label: 'via WhatsApp', onSelect: () => toast.info('WhatsApp opens in a new tab.') },
        ]} />
      <Menu anchor={menu?.id === 'export' ? menu.el : null} open={menu?.id === 'export'} onClose={() => setMenu(null)} align="end" label="Export"
        entries={[
          { heading: 'Export As' },
          ...(['pdf', 'xlsx', 'xls', 'csv'] as const).map((f) => ({ id: f, label: EXPORT_TYPES[f].menu, onSelect: () => setExportFmt(f) })),
          { id: 'sheet', label: 'Export to Zoho Sheet', onSelect: () => toast.info('Zoho Sheet opens in a new tab.') },
          { heading: 'Print' },
          { id: 'print', label: 'Print', onSelect: () => setPrinting({ layout: reportLayout, fileName: saved?.exportName ?? title }) },
          { id: 'print-pref', label: 'Print Preference', onSelect: () => setExportFmt('print') },
        ]} />

      <Popover anchor={pop?.id === 'custom' ? pop.el : null} open={pop?.id === 'custom'} onClose={() => setPop(null)} label="Custom date range" placement="bottom-start" width="wide">
        <Stack gap={6} className="p-5">
          <Field label="From" placeholder="dd/MM/yyyy" value={customDraft.from} onChange={(e) => setCustomDraft((c) => ({ ...c, from: e.target.value }))} />
          <Field label="To" placeholder="dd/MM/yyyy" value={customDraft.to} onChange={(e) => setCustomDraft((c) => ({ ...c, to: e.target.value }))} />
          <ToolButton tone="primary" label="Apply" className="self-start" onClick={() => {
            const from = parseDay(customDraft.from);
            const to = parseDay(customDraft.to);
            if (from && to && from <= to) { setCustom({ from, to }); setPreset('Custom'); setPop(null); } else toast.error('Enter a valid date range (dd/MM/yyyy).');
          }} />
          <ToolButton label="Cancel" className="self-start" onClick={() => setPop(null)} />
        </Stack>
      </Popover>
      <Popover anchor={pop?.id === 'more' || pop?.id === 'gear' ? pop.el : null} open={pop?.id === 'more' || pop?.id === 'gear'} onClose={() => setPop(null)}
        label={pop?.id === 'gear' ? 'Customize' : 'More Filters'} placement={pop?.id === 'gear' ? 'bottom-end' : 'bottom-start'} width="wide">
        <Stack gap={6} className="p-5">
          <Field label="Filter Accounts">
            {({ id, describedBy }) => (
              <Select id={id} ariaDescribedBy={describedBy} value={accountsDraft} onChange={(v) => setAccountsDraft(v as AccountFilter)}
                options={ACCOUNT_FILTERS.map(({ value, label }) => ({ value, label }))} />
            )}
          </Field>
          <Text size="body-sm" tone="tertiary">{ACCOUNT_FILTERS.find((a) => a.value === accountsDraft)?.description}</Text>
          <Inline gap={5}>
            <ToolButton tone="primary" label="Apply" onClick={() => { setApplied((a) => ({ ...a, accounts: accountsDraft })); setPop(null); }} />
            <ToolButton label="Cancel" onClick={() => setPop(null)} />
          </Inline>
        </Stack>
      </Popover>
      <Popover anchor={pop?.id === 'compare' ? pop.el : null} open={pop?.id === 'compare'} onClose={() => setPop(null)} label="Compare With" placement="bottom-end" width="wide">
        <Stack gap={6} className="p-5">
          <Field label="Compare With">
            {({ id, describedBy }) => (
              <Select id={id} ariaDescribedBy={describedBy} value={compareDraft.mode} onChange={(v) => setCompareDraft((c) => ({ ...c, mode: v }))}
                options={COMPARE_MODES.map((o) => ({ value: o, label: o }))} />
            )}
          </Field>
          {compareDraft.mode !== 'None' ? (
            <Field label={compareDraft.mode === 'Previous Year(s)' ? 'Number of Year(s)' : 'Number of Period(s)'}>
              {({ id, describedBy }) => (
                <Select id={id} ariaDescribedBy={describedBy} value={String(compareDraft.count)} onChange={(v) => setCompareDraft((c) => ({ ...c, count: Number(v) }))}
                  options={[1, 2, 3, 4, 5].map((n) => ({ value: String(n), label: String(n) }))} />
              )}
            </Field>
          ) : null}
          <Inline gap={5}>
            <ToolButton tone="primary" label="Apply" onClick={() => { setApplied((a) => ({ ...a, compare: compareDraft })); setPop(null); }} />
            <ToolButton label="Cancel" onClick={() => setPop(null)} />
          </Inline>
        </Stack>
      </Popover>
      <Popover anchor={pop?.id === 'history' ? pop.el : null} open={pop?.id === 'history'} onClose={() => setPop(null)} label="Report Activity" placement="bottom-end" width="wide">
        <Stack gap={4} className="p-5">
          <Text size="body" weight="semibold">Report Activity</Text>
          <Text size="body">{`${title} viewed by ${CURRENT_USER.name}`}</Text>
          <Text size="body-sm" tone="tertiary">{fmtDate(new Date())}</Text>
        </Stack>
      </Popover>

      {dialog === 'schedule' ? (
        <ScheduleDialog
          reportName={title}
          edit={Boolean(schedule)}
          initial={schedule ? {
            frequency: schedule.frequency, startDate: schedule.startDate, hours: schedule.hours, minutes: schedule.minutes,
            recipients: schedule.recipients, additional: schedule.additional, format: schedule.format, active: schedule.active,
          } : newSchedule()}
          onSave={(d) => { onSchedule(d); setDialog(null); toast.success(schedule ? 'The schedule has been updated.' : 'The report has been scheduled.'); }}
          onClose={() => setDialog(null)}
        />
      ) : null}
      {dialog === 'share' ? (
        <ShareDialog
          value={share}
          onShare={(w, e) => { onShare(w, e); setDialog(null); toast.success('Report Shared Successfully'); }}
          onClose={() => setDialog(null)}
        />
      ) : null}
      {dialog === 'email' ? (
        <EmailDialog reportName={title} org={REPORT_ORG} onSend={() => { setDialog(null); toast.success('Your email has been sent.'); }} onClose={() => setDialog(null)} />
      ) : null}
      {exportFmt ? (
        <ExportDialog format={exportFmt} reportName={saved?.exportName ?? title} layout={reportLayout}
          onExport={(choice) => doExport(exportFmt, choice)} onClose={() => setExportFmt(null)} />
      ) : null}

      <PrintArea open={Boolean(printing)} documentTitle={printing?.fileName} onDone={endPrint}
        paper={printLayout.paper} orientation={printLayout.orientation} pageNumbers={printLayout.pageNumber}>
        <ReportSheet
          org={printLayout.orgName ? REPORT_ORG : ''}
          title={title}
          basis={def.basis ? applied.basis : undefined}
          period={period}
          columns={columns}
          rows={rows}
          total={total}
          layout={statement ? 'statement' : 'table'}
          density={printLayout.density}
          design={printLayout.design}
          repeatHead={printLayout.headerEachPage}
        />
        {generatedLine ? <Text size="body-sm" tone="tertiary">{generatedLine}</Text> : null}
      </PrintArea>

      <SidePanel open={insights} onClose={() => setInsights(false)} title="Insights" width="sm">
        <Stack gap={8} className="p-10">
          {ZIA.pl.insights.map((runs) => {
            const text = runs.map((r) => (typeof r === 'string' ? r : r.text)).join('');
            return <Text key={text} size="body">{text}</Text>;
          })}
          <ToolButton icon={CLOCK} label="Refresh Insights" onClick={() => toast.info('Insights are up to date.')} />
        </Stack>
      </SidePanel>
    </Stack>
  );
}
