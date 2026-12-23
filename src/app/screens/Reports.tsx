import { useMemo, useState } from 'react';
import {
  CardNav, Field, HeaderBand, Inline, Menu, Modal, RadioGroup, ReportList, ScheduleList, Select, Stack, Text, ToolButton, useToast,
} from '@canon';
import type { ReportListRow, ScheduleRow } from '@canon';
import {
  INITIAL_VISITS, REPORTS, REPORT_FOLDERS, REPORT_ORG, fmtDate, presetRange,
} from '../data/reports';
import type { ReportFolder } from '../data/reports';
import { buildSheet, compareRanges, defaultCriteria, toExportTable } from '../data/reports-sheet';
import type { CustomReport } from '../data/reports-sheet';
import { EXPORT_TYPES, toCsv, toSpreadsheetMl, toXlsx } from '../data/reports-export';
import {
  CURRENT_USER, DEFAULT_LAYOUT, fmtStamp, formatLabel, frequencyLabel, nextRun, userName,
} from '../data/reports-schedule';
import type {
  ExportRecord, LayoutPrefs, ReportSchedule, ReportShare, ScheduleDraft,
} from '../data/reports-schedule';
import {
  CLOCK, COG, FOLDER, HOME, MORE_H, MORE_V, MY_REPORTS, SCHEDULE, SHARED, STAR_EMPTY, UPLOAD,
} from '../data/reports-marks';
import { ReportDetails } from './ReportDetails';
import {
  BulkExportDialog, DeleteFolderDialog, ExportHistoryPanel, FolderDialog, LayoutDialog, ScheduleDialog,
} from './ReportsDialogs';
import type { BulkExportChoice } from './ReportsDialogs';

/**
 * REPORTS — Books' Reports Center and every report behind it (zohobooks_web
 * templates/reports/index.hbs, quick-navigation-for-reports.hbs,
 * config-export-dropdown.hbs, report-row-item.hbs, scheduledlist.hbs,
 * detailed-reports-list.hbs, and the report routes).
 *
 * The center: the "Reports Center" band (title, centred "Search reports",
 * "Create New Report", the kebab — Schedule Report Export, View Export History,
 * Configure Report Layout), the report doodles over a fade, the left card
 * (Home · Favorites · Shared Reports · My Reports · Scheduled Reports, then
 * FOLDER with its ⋯ menu — Reorder Folders, New Folder — and every folder, a
 * custom folder with its own ⋯ — Edit, Delete) and the list card.
 *
 * Search narrows the list across every folder; stars toggle favourites; a
 * folder narrows to its reports and custom reports; My Reports lists the custom
 * reports saved from a report, Shared Reports the ones shared, Scheduled
 * Reports every schedule (a row opens it to edit). Opening a report records
 * its Last Visited.
 */

type View = 'home' | 'favourites' | 'shared' | 'my' | 'scheduled' | `folder:${string}`;
type Folder = ReportFolder & { description?: string; custom?: boolean };

const EMPTY_ART = {
  favourites: '/illustrations/books/reports/favourites-emptystate.svg',
  folder: '/illustrations/books/reports/list-empty.svg',
  shared: '/illustrations/books/reports/shared-report-emptystate.svg',
  scheduled: '/illustrations/books/reports/schedulereports-emptystate.svg',
};

export function Reports() {
  const toast = useToast();
  const [view, setView] = useState<View>('home');
  const [query, setQuery] = useState('');
  const [favourites, setFavourites] = useState<string[]>([]);
  const [visits, setVisits] = useState<Record<string, string>>(INITIAL_VISITS);
  const [custom, setCustom] = useState<CustomReport[]>([]);
  const [folders, setFolders] = useState<Folder[]>(REPORT_FOLDERS);
  const [schedules, setSchedules] = useState<ReportSchedule[]>([]);
  const [shares, setShares] = useState<Record<string, ReportShare>>({});
  const [exports, setExports] = useState<ExportRecord[]>([]);
  const [layout, setLayout] = useState<LayoutPrefs>(DEFAULT_LAYOUT);
  const [opened, setOpened] = useState<{ id: string; key: number; create?: boolean } | null>(null);
  const [kebab, setKebab] = useState<HTMLElement | null>(null);
  const [folderMenu, setFolderMenu] = useState<HTMLElement | null>(null);
  const [rowMenu, setRowMenu] = useState<{ id: string; el: HTMLElement } | null>(null);
  const [creating, setCreating] = useState(false);
  const [method, setMethod] = useState('existing');
  const [base, setBase] = useState('');
  const [folderDialog, setFolderDialog] = useState<{ id?: string } | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [order, setOrder] = useState<Folder[] | null>(null);
  const [dialog, setDialog] = useState<null | 'history' | 'layout' | 'bulk'>(null);
  const [editing, setEditing] = useState<string | null>(null);

  const folderName = (id: string) => folders.find((f) => f.id === id)?.name ?? '';
  const nameOf = (id: string) => custom.find((c) => c.id === id)?.name ?? REPORTS.find((r) => r.id === id)?.name ?? '';
  const toRow = (r: { id: string; name: string; folder: string }, createdBy = 'System Generated'): ReportListRow => ({
    id: r.id, name: r.name, folder: folderName(r.folder), createdBy, lastVisited: visits[r.id], favourite: favourites.includes(r.id),
  });
  const customRow = (c: CustomReport) => toRow({ id: c.id, name: c.name, folder: c.folder }, c.createdBy);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const all = [...REPORTS.map((r) => toRow(r)), ...custom.map(customRow)];
    if (q) return all.filter((r) => r.name.toLowerCase().includes(q));
    if (view === 'home') return all;
    if (view === 'favourites') return all.filter((r) => favourites.includes(r.id));
    if (view === 'my') return custom.map(customRow);
    if (view === 'shared') return custom.filter((c) => (shares[c.id]?.sharedWith ?? 'onlyme') !== 'onlyme').map(customRow);
    if (view === 'scheduled') return [];
    const fid = view.slice('folder:'.length);
    return [...REPORTS.filter((r) => r.folder === fid).map((r) => toRow(r)), ...custom.filter((c) => c.folder === fid).map(customRow)];
    // eslint-disable-next-line react-hooks/exhaustive-deps -- toRow reads the same state
  }, [query, view, favourites, visits, custom, folders, shares]);

  const scheduleRows: ScheduleRow[] = schedules.map((s) => ({
    id: s.id,
    reportName: s.reportName,
    frequency: frequencyLabel(s.frequency),
    scheduledBy: CURRENT_USER.name,
    next: s.active ? nextRun(s) : '-',
    recipients: [...s.recipients.map(userName), ...s.additional.split(',').map((e) => e.trim()).filter(Boolean)],
    active: s.active,
    fileFormat: formatLabel(s.format),
  }));

  const title = query.trim() ? 'All Reports'
    : view === 'home' ? 'All Reports'
      : view === 'favourites' ? 'Favorites'
        : view === 'shared' ? 'Shared Reports'
          : view === 'my' ? 'My Reports'
            : view === 'scheduled' ? 'Scheduled Reports'
              : folderName(view.slice('folder:'.length));

  const emptyFor = () => {
    if (query.trim()) return { art: EMPTY_ART.folder, lines: ['No results found'] };
    if (view === 'favourites') return { art: EMPTY_ART.favourites, lines: ["You haven't marked any reports as a favorite.", 'Click the Star icon next to a report to view it here.'] };
    if (view === 'shared') return { art: EMPTY_ART.shared, lines: ["Currently, you don't have any shared reports.", 'If someone shares a custom report with you, you will be able to view it here.'] };
    if (view === 'my') return { art: EMPTY_ART.folder, lines: ["You haven't created any custom reports yet.", 'Create a custom report by customizing an existing report.'] };
    if (view === 'scheduled') return { art: EMPTY_ART.scheduled, lines: ["Currently, you don't have any scheduled reports.", 'Go to a report and schedule it to view it here.'] };
    return { art: EMPTY_ART.folder, lines: ['There are no reports inside this folder.'] };
  };
  const empty = emptyFor();

  const open = (id: string, create = false) => {
    setVisits((v) => ({ ...v, [id]: fmtStamp(new Date()) }));
    setOpened((o) => ({ id, key: (o?.key ?? 0) + 1, create }));
  };
  const toggleFavourite = (id: string) => {
    const name = nameOf(id);
    setFavourites((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));
    toast.success(favourites.includes(id) ? `${name} has been removed from favorites.` : `${name} has been marked as favorite.`);
  };

  const upsertSchedule = (reportId: string, reportName: string, draft: ScheduleDraft) => {
    setSchedules((list) => {
      const at = list.findIndex((s) => s.reportId === reportId);
      const next = { id: at >= 0 ? list[at].id : `sch-${Date.now()}`, reportId, reportName, ...draft };
      return at >= 0 ? list.map((s, i) => (i === at ? next : s)) : [...list, next];
    });
  };

  const bulkExport = ({ reportId, preset, format }: BulkExportChoice) => {
    const def = REPORTS.find((r) => r.id === reportId);
    if (!def) return;
    const criteria = { ...defaultCriteria(def), preset };
    const range = presetRange(preset);
    const period = def.asOf ? `As of ${fmtDate(range.to)}` : `From ${fmtDate(range.from)} To ${fmtDate(range.to)}`;
    const sheet = buildSheet(def, { ranges: compareRanges(range, criteria.compare), basis: criteria.basis, accounts: criteria.accounts, columns: criteria.columns });
    const table = toExportTable(def.name, [...(layout.orgName ? [REPORT_ORG] : []), def.name, ...(def.basis ? [`Basis : ${criteria.basis}`] : []), period], sheet);
    const t = EXPORT_TYPES[format];
    const data = format === 'csv' ? toCsv(table) : format === 'xls' ? toSpreadsheetMl(table) : toXlsx(table);
    const name = `${def.name}.${t.ext}`;
    setExports((e) => [{ id: `exp-${Date.now()}`, reportName: def.name, period, format: t.label, at: fmtStamp(new Date()), by: CURRENT_USER.name, file: { name, data, type: t.mime } }, ...e]);
    setDialog('history');
    toast.success(`${def.name} has been exported as ${t.label}.`);
  };

  if (opened) {
    const saved = custom.find((c) => c.id === opened.id);
    return (
      <ReportDetails
        key={opened.key}
        reportId={saved?.baseId ?? opened.id}
        custom={saved}
        folders={folders}
        layout={layout}
        schedule={schedules.find((s) => s.reportId === opened.id)}
        share={shares[opened.id]}
        startCreate={opened.create}
        onClose={() => setOpened(null)}
        onOpen={(id) => open(id)}
        onFolder={(fid) => { setOpened(null); setQuery(''); setView(`folder:${fid}`); }}
        onSaveCustom={(report, extras) => {
          const id = `custom-${Date.now()}`;
          setCustom((c) => [...c, { ...report, id, createdBy: CURRENT_USER.name }]);
          setShares((s) => ({ ...s, [id]: { reportId: id, ...extras.share } }));
          if (extras.schedule) upsertSchedule(id, report.name, extras.schedule);
          toast.success('Custom report has been saved.');
          open(id);
        }}
        onSchedule={(draft) => upsertSchedule(opened.id, saved?.name ?? nameOf(opened.id), draft)}
        onShare={(sharedWith, entries) => setShares((s) => ({ ...s, [opened.id]: { reportId: opened.id, sharedWith, entries } }))}
        onExported={(rec) => setExports((e) => [rec, ...e])}
      />
    );
  }

  const listFolders = order ?? folders;
  const editingSchedule = schedules.find((s) => s.id === editing);
  const folderBeingEdited = folders.find((f) => f.id === folderDialog?.id);

  return (
    <Stack gap={0} className="h-full min-h-0 bg-reports-wash bg-repeat-x">
      <HeaderBand
        title="Reports Center"
        search={{ placeholder: 'Search reports', value: query, onChange: setQuery }}
        actions={(
          <>
            <ToolButton tone="primary" label="Create New Report" onClick={() => { setMethod('existing'); setBase(''); setCreating(true); }} />
            <ToolButton icon={MORE_V} aria-label="More options" title="More options" aria-expanded={Boolean(kebab)}
              onClick={(e) => setKebab(kebab ? null : e.currentTarget)} />
          </>
        )}
      />
      <Inline gap={10} align="stretch" className="flex-1 min-h-0 pt-bs-9 px-10 pb-10">
        <CardNav
          label="Reports"
          currentId={query.trim() ? undefined : view}
          onSelect={(id) => { setQuery(''); setView(id as View); }}
          items={[
            { id: 'home', label: 'Home', icon: HOME },
            { id: 'favourites', label: 'Favorites', icon: STAR_EMPTY },
            { id: 'shared', label: 'Shared Reports', icon: SHARED },
            { id: 'my', label: 'My Reports', icon: MY_REPORTS },
            { id: 'scheduled', label: 'Scheduled Reports', icon: SCHEDULE },
          ]}
          group={{
            title: 'Folder',
            action: order ? undefined : (
              <ToolButton tone="link" icon={MORE_H} aria-label="Folder options" title="Folder options" aria-expanded={Boolean(folderMenu)}
                onClick={(e) => setFolderMenu(folderMenu ? null : e.currentTarget)} />
            ),
            items: listFolders.map((f) => ({
              id: `folder:${f.id}`,
              label: f.name,
              icon: FOLDER,
              action: f.custom && !order ? (
                <ToolButton tone="link" icon={MORE_H} aria-label={`${f.name} options`} title="More options"
                  aria-expanded={rowMenu?.id === f.id} onClick={(e) => { e.stopPropagation(); setRowMenu(rowMenu?.id === f.id ? null : { id: f.id, el: e.currentTarget }); }} />
              ) : undefined,
            })),
            reorder: order ? {
              onMove: (from, to) => setOrder((o) => {
                if (!o) return o;
                const next = [...o];
                const [moved] = next.splice(from, 1);
                next.splice(to, 0, moved);
                return next;
              }),
              onSave: () => { setFolders(order); setOrder(null); toast.success('Folders have been reordered.'); },
              onCancel: () => setOrder(null),
            } : undefined,
          }}
        />
        {view === 'scheduled' && !query.trim() && scheduleRows.length ? (
          <ScheduleList rows={scheduleRows} onOpen={setEditing} />
        ) : (
          <ReportList
            title={title}
            rows={rows}
            showFolder={view === 'home' || view === 'favourites' || view === 'shared' || Boolean(query.trim())}
            onOpen={(id) => open(id)}
            onToggleFavourite={toggleFavourite}
            empty={(
              <>
                <img src={empty.art} alt="" width={120} height={120} />
                {empty.lines.map((l) => <Text key={l} size="body">{l}</Text>)}
              </>
            )}
          />
        )}
      </Inline>

      <Menu anchor={kebab} open={Boolean(kebab)} onClose={() => setKebab(null)} align="end" label="More options"
        entries={[
          { id: 'export', label: 'Schedule Report Export', icon: UPLOAD, onSelect: () => setDialog('bulk') },
          { id: 'history', label: 'View Export History', icon: CLOCK, onSelect: () => setDialog('history') },
          { id: 'layout', label: 'Configure Report Layout', icon: COG, onSelect: () => setDialog('layout') },
        ]} />
      <Menu anchor={folderMenu} open={Boolean(folderMenu)} onClose={() => setFolderMenu(null)} align="end" label="Folder options"
        entries={[
          { id: 'reorder', label: 'Reorder Folders', onSelect: () => setOrder(folders) },
          { id: 'new', label: 'New Folder', onSelect: () => setFolderDialog({}) },
        ]} />
      <Menu anchor={rowMenu?.el ?? null} open={Boolean(rowMenu)} onClose={() => setRowMenu(null)} align="end" label="Folder"
        entries={[
          { id: 'edit', label: 'Edit', onSelect: () => setFolderDialog({ id: rowMenu?.id }) },
          { id: 'delete', label: 'Delete', tone: 'danger', onSelect: () => setDeleting(rowMenu?.id ?? null) },
        ]} />

      {/*  Books' "Create Custom Report": choose how, pick a report, Proceed into its steps. */}
      <Modal
        open={creating}
        title="Create Custom Report"
        width="md"
        onRequestClose={() => setCreating(false)}
        primaryAction={{ label: 'Proceed', disabled: method === 'existing' && !base, onSelect: () => { setCreating(false); if (base) open(base, true); } }}
        secondaryAction={{ label: 'Cancel', onSelect: () => setCreating(false) }}
      >
        <Stack gap={8}>
          <RadioGroup
            label="Choose how you would like to create the report"
            value={method}
            onChange={setMethod}
            layout="stacked"
            options={[
              { value: 'existing', label: 'Create from existing report', description: 'Start with an existing report and customize it by applying filters, modifying columns, adjusting layouts, grouping data, and more.' },
              { value: 'scratch', label: 'Create an entirely new report', description: 'Build reports from scratch using accounts or modules by custom report builder, and apply filters to display the required data.' },
            ]}
          />
          {method === 'existing' ? (
            <Field label="Select a Report">
              {({ id, describedBy }) => (
                <Select id={id} ariaDescribedBy={describedBy} value={base} onChange={setBase} placeholder="Select a Report"
                  options={REPORTS.map((r) => ({ value: r.id, label: r.name }))} />
              )}
            </Field>
          ) : null}
        </Stack>
      </Modal>

      {folderDialog ? (
        <FolderDialog
          edit={Boolean(folderBeingEdited)}
          initial={{ name: folderBeingEdited?.name ?? '', description: folderBeingEdited?.description ?? '' }}
          onClose={() => setFolderDialog(null)}
          onSave={({ name, description }) => {
            if (folderBeingEdited) {
              setFolders((fs) => fs.map((f) => (f.id === folderBeingEdited.id ? { ...f, name, description } : f)));
              toast.success('Folder has been updated');
            } else {
              const id = `custom_${Date.now()}`;
              setFolders((fs) => [...fs, { id, name, description, custom: true }]);
              setView(`folder:${id}`);
              toast.success('Folder has been created');
            }
            setFolderDialog(null);
          }}
        />
      ) : null}
      {deleting ? (
        <DeleteFolderDialog
          name={folderName(deleting)}
          onClose={() => setDeleting(null)}
          onDelete={() => {
            setCustom((cs) => cs.map((c) => (c.folder === deleting ? { ...c, folder: REPORTS.find((r) => r.id === c.baseId)?.folder ?? c.folder } : c)));
            setFolders((fs) => fs.filter((f) => f.id !== deleting));
            if (view === `folder:${deleting}`) setView('home');
            setDeleting(null);
            toast.success('Folder has been deleted');
          }}
        />
      ) : null}
      {editingSchedule ? (
        <ScheduleDialog
          reportName={editingSchedule.reportName}
          edit
          initial={{
            frequency: editingSchedule.frequency, startDate: editingSchedule.startDate, hours: editingSchedule.hours, minutes: editingSchedule.minutes,
            recipients: editingSchedule.recipients, additional: editingSchedule.additional, format: editingSchedule.format, active: editingSchedule.active,
          }}
          onClose={() => setEditing(null)}
          onSave={(draft) => {
            upsertSchedule(editingSchedule.reportId, editingSchedule.reportName, draft);
            setEditing(null);
            toast.success('The schedule has been updated.');
          }}
        />
      ) : null}
      {dialog === 'layout' ? (
        <LayoutDialog value={layout} onClose={() => setDialog(null)}
          onSave={(next) => { setLayout(next); setDialog(null); toast.success('Report layout has been saved.'); }} />
      ) : null}
      {dialog === 'bulk' ? (
        <BulkExportDialog reports={REPORTS.map((r) => ({ value: r.id, label: r.name }))} onClose={() => setDialog(null)} onExport={bulkExport} />
      ) : null}
      <ExportHistoryPanel open={dialog === 'history'} records={exports} onClose={() => setDialog(null)} />
    </Stack>
  );
}
