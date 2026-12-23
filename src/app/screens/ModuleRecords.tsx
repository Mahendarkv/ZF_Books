import { useRef, useState } from 'react';
import {
  ActionBar, Banner, Button, ColumnConfig, CreatePage, DescriptionList, FormRow, FormSection, Inline, InputField, ListIntro, Menu,
  MiniList, Modal, PageChrome, PageHeader, Select, SplitView, Stack, Surface, Table, Tabs, Text, Textarea, useToast,
} from '@canon';
import type { ColumnConfigItem, MenuEntry, MiniListItem, TableColumn, TableSort } from '@canon';
import { CUSTOM_MODULES } from '../data/custom-modules';
import type { CmField, CustomModule } from '../data/custom-modules';
import { CM_RECORDS, CM_STRINGS as T, CM_TOASTS } from '../data/custommodule-records';
import type { CmRecord } from '../data/custommodule-records';
import { ME } from '../data/invoices';
import { CLONE, CLOSE, DELETE, EDIT, LU_MORE, MAIL, PDF, PRINT } from '../data/books-glyphs';
import { ActionBand, MenuButton } from './salesParts';

/**
 * MODULE RECORDS — a custom module's records (zohobooks_web router `modulerecords`
 * /module/:api_name; templates/modulerecords/{list,new}.hbs, list/details.hbs;
 * controllers/modulerecords/*), generated from the module's fields in
 * Settings → Custom Modules (data/custom-modules.ts), so the two stay one:
 *  · the list: the "All <plural>" view, "+ New" ("Create <Module>"), the ⋯ menu
 *    (Import / Export <plural>, Export Current View, Refresh List), one column per
 *    list field, bulk Delete and Export; with no records, Books' intro ("Add New
 *    <plural>", "Create and customize …", "Create <Module>");
 *  · a record opens beside the 360 list: the record name, the action band (Edit,
 *    Send Email, PDF/Print ⌄, ⋯ Clone / Delete) and the ERP overview card with
 *    every field, plus History;
 *  · New / Edit / Clone: Books' form — one label / input row per field in the
 *    field's data type, required fields marked, validated on Save, with the fixed
 *    Save / Cancel bar.
 */

const NO_FIELDS: CmField[] = [];
const glyph = (node: React.ReactNode) => <Stack gap={0} className="size-full">{node}</Stack>;
const DATE_RE = /^(0[1-9]|[12]\d|3[01])\/(0[1-9]|1[0-2])\/\d{4}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const toTime = (dmy: string) => { const [d, m, y] = dmy.split('/').map(Number); return y && m && d ? new Date(y, m - 1, d).getTime() : 0; };
const nowStamp = () => {
  const n = new Date();
  return { date: n.toLocaleDateString('en-GB'), time: n.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) };
};

interface ModuleRecordsProps {
  /** The CUSTOM_MODULES id. */
  moduleId: string;
  creating: boolean;
  onCreate: () => void;
  onCreateDone: () => void;
}

type FormState = { mode: 'new' } | { mode: 'edit' | 'clone'; id: string } | null;

export function ModuleRecords({ moduleId, creating, onCreate, onCreateDone }: ModuleRecordsProps) {
  const mod = CUSTOM_MODULES.find((m) => m.id === moduleId) as CustomModule;
  const fields = mod.fields ?? NO_FIELDS;
  const nameField = fields[0];
  const toast = useToast();
  const [records, setRecords] = useState<CmRecord[]>(CM_RECORDS[moduleId] ?? []);
  const [sort, setSort] = useState<TableSort>({ columnId: nameField.id, direction: 'asc' });
  const [viewMenuOpen, setViewMenuOpen] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [openId, setOpenId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(null);
  const [confirm, setConfirm] = useState<string[] | null>(null);
  const moreRef = useRef<HTMLButtonElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [layout, setLayout] = useState<ColumnConfigItem[]>(() => fields.filter((f) => f.showInList)
    .map((f, i) => ({ id: f.id, label: f.label, visible: true, locked: i === 0 })));
  const [configOpen, setConfigOpen] = useState(false);
  const views = [{ id: 'all', label: `All ${mod.pluralName}` }];

  //  Not memoised: a handful of rows, and `fields` comes from module data.
  const rows = (() => {
    const f = fields.find((x) => x.id === sort.columnId);
    const val = (r: CmRecord) => {
      const v = r.values[sort.columnId] ?? '';
      return f?.dataType === 'date' ? toTime(v) : f?.dataType === 'number' || f?.dataType === 'decimal' ? Number(v || 0) : v.toLowerCase();
    };
    return [...records].sort((a, b) => {
      const x = val(a); const y = val(b);
      const c = x < y ? -1 : x > y ? 1 : 0;
      return sort.direction === 'asc' ? c : -c;
    });
  })();

  const exportCsv = (list: CmRecord[]) => {
    const esc = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
    const lines = [fields.map((f) => f.label), ...list.map((r) => fields.map((f) => r.values[f.id] ?? ''))].map((r) => r.map(esc).join(','));
    const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url; a.download = `${mod.pluralName}.csv`; a.click();
    URL.revokeObjectURL(url);
  };
  const remove = (ids: string[]) => {
    setRecords((all) => all.filter((r) => !ids.includes(r.id)));
    setSelected(new Set());
    if (openId && ids.includes(openId)) setOpenId(null);
    setConfirm(null);
    toast.success(CM_TOASTS.deleted(ids.length > 1 ? mod.pluralName : mod.name));
  };

  /* ── the form ── */
  if (creating || form) {
    const base = form && form.mode !== 'new' ? records.find((r) => r.id === form.id) : undefined;
    const close = () => { setForm(null); if (creating) onCreateDone(); };
    return (
      <RecordForm
        mod={mod}
        title={form?.mode === 'edit' ? T.editRecord(mod.name) : T.newRecord(mod.name)}
        initial={base?.values}
        onCancel={close}
        onSave={(values) => {
          const stamp = nowStamp();
          let id = base?.id ?? '';
          if (form?.mode === 'edit' && base) {
            setRecords((all) => all.map((r) => (r.id === base.id ? {
              ...r, values, history: [{ ...stamp, text: `${mod.name} updated.`, by: ME }, ...r.history],
            } : r)));
            toast.success(CM_TOASTS.updated(mod.name));
          } else {
            id = `${moduleId}-${Date.now()}`;
            setRecords((all) => [...all, { id, values, createdOn: stamp.date, history: [{ ...stamp, text: `${mod.name} created.`, by: ME }] }]);
            toast.success(form?.mode === 'clone' ? CM_TOASTS.cloned(mod.name) : CM_TOASTS.created(mod.name));
          }
          setOpenId(id);
          close();
        }}
      />
    );
  }

  const moreEntries: MenuEntry[] = [
    { id: 'import', label: T.importRecords(mod.pluralName), icon: 'import', onSelect: () => toast.info('Importing opens Books\' import wizard, which is not part of this preview.') },
    {
      id: 'export', label: 'Export', icon: 'export',
      children: [
        { id: 'export-all', label: T.exportRecords(mod.pluralName), onSelect: () => exportCsv(records) },
        { id: 'export-view', label: 'Export Current View', onSelect: () => exportCsv(rows) },
      ],
    },
    { separator: true },
    { id: 'refresh', label: 'Refresh List', icon: 'refresh', onSelect: () => setSelected(new Set()) },
  ];
  const bulk = (density?: 'compact') => (selected.size ? (
    <ActionBar
      density={density}
      count={selected.size}
      total={rows.length}
      actions={[
        { id: 'delete', label: 'Delete', onSelect: () => setConfirm([...selected]) },
        { id: 'export', label: 'Export', onSelect: () => exportCsv(records.filter((r) => selected.has(r.id))) },
      ]}
      onClear={() => setSelected(new Set())}
    />
  ) : undefined);

  const listFields = fields.filter((f) => f.showInList);
  const allColumns: TableColumn<CmRecord>[] = listFields.map((f, i) => ({
    id: f.id, header: f.label, sortable: true,
    align: f.dataType === 'number' || f.dataType === 'decimal' ? 'end' : 'start',
    cell: (r) => (i === 0
      ? <Text as="a" href="#" tone="link" weight="medium" onClick={() => setOpenId(r.id)}>{r.values[f.id] ?? ''}</Text>
      : <Text as="span" truncate>{r.values[f.id] ?? ''}</Text>),
  }));
  const byId = new Map(allColumns.map((c) => [c.id, c]));
  const columns = layout.filter((l) => l.visible).map((l) => byId.get(l.id)).filter((c): c is TableColumn<CmRecord> => Boolean(c));
  const second = listFields.find((f) => f.dataType === 'picklist');
  const dateField = listFields.find((f) => f.dataType === 'date');
  const items: MiniListItem[] = rows.map((r) => ({
    id: r.id,
    name: r.values[nameField.id] ?? '',
    meta: [second ? r.values[second.id] : '', dateField ? r.values[dateField.id] : ''].filter((x): x is string => Boolean(x)),
  }));

  const open = openId ? records.find((r) => r.id === openId) : undefined;

  return (
    <>
      {open ? (
        <SplitView
          list={(
            <MiniList
              label={mod.pluralName}
              items={items}
              activeId={open.id}
              onActivate={setOpenId}
              selection={{ selected, onChange: setSelected }}
              onCreate={onCreate}
              moreEntries={moreEntries}
              bar={bulk('compact')}
            />
          )}
        >
          <RecordDetails
            mod={mod}
            record={open}
            onClose={() => setOpenId(null)}
            onEdit={() => setForm({ mode: 'edit', id: open.id })}
            onClone={() => setForm({ mode: 'clone', id: open.id })}
            onDelete={() => setConfirm([open.id])}
            onInfo={(m) => toast.info(m)}
          />
        </SplitView>
      ) : (
        <Stack gap={0} className="h-full min-h-0">
          <PageChrome bar={bulk()}>
            <PageHeader
              type="list"
              title={views[0].label}
              views={views}
              onViewChange={() => setViewMenuOpen(false)}
              viewMenuOpen={viewMenuOpen}
              onViewMenuToggle={() => setViewMenuOpen((o) => !o)}
              cta={{ label: 'New', icon: 'plus', onSelect: onCreate }}
              trailing={[{
                id: 'more', label: `More actions for ${mod.pluralName}`, icon: 'more', ref: moreRef, expanded: menuOpen,
                onSelect: () => setMenuOpen((o) => !o),
              }]}
            />
          </PageChrome>
          {records.length === 0 ? (
            <Surface tone="default" pad={0} radius="none" className="flex-1 min-h-0 overflow-auto">
              <ListIntro title={T.addNew(mod.pluralName)} message={T.introNotes} action={{ label: T.create(mod.name), onSelect: onCreate }} />
            </Surface>
          ) : (
            <Surface tone="default" pad={0} radius="none" className="flex-1 min-h-0">
              <Table
                caption={`${views[0].label} — ${rows.length} records`}
                columns={columns}
                rows={rows}
                rowKey={(r) => r.id}
                sort={sort}
                onSortChange={setSort}
                placement="page"
                onConfigure={{ label: 'Rearrange the columns', expanded: configOpen, onSelect: () => setConfigOpen(true) }}
                selection={{
                  selected, onChange: setSelected,
                  allLabel: `Select all ${rows.length} ${mod.pluralName}`, rowLabel: (r) => `Select ${r.values[nameField.id] ?? ''}`,
                }}
                empty={<Text tone="secondary">There are no records.</Text>}
              />
            </Surface>
          )}
        </Stack>
      )}

      <Menu anchor={moreRef} open={menuOpen} onClose={() => setMenuOpen(false)} align="end" label={`More actions for ${mod.pluralName}`} entries={moreEntries} />
      <ColumnConfig open={configOpen} onClose={() => setConfigOpen(false)} items={layout}
        onSave={(next) => { setLayout(next); setConfigOpen(false); }} />

      <Modal
        open={Boolean(confirm)}
        variant="confirm"
        width="sm"
        title={`Delete ${mod.name}`}
        icon={<img src="/illustrations/books/caution.svg" alt="" className="size-16 object-contain" />}
        onRequestClose={() => setConfirm(null)}
        primaryAction={{ label: 'Delete', onSelect: () => confirm && remove(confirm) }}
        secondaryAction={{ label: 'Cancel', onSelect: () => setConfirm(null) }}
      >
        <Text size="body">{T.delConfirm(confirm && confirm.length > 1 ? mod.pluralName : mod.name)}</Text>
      </Modal>
    </>
  );
}

/* ── details (list/details.hbs, the ERP details wrapper) ──────────────────── */

function RecordDetails({ mod, record, onClose, onEdit, onClone, onDelete, onInfo }: {
  mod: CustomModule;
  record: CmRecord;
  onClose: () => void;
  onEdit: () => void;
  onClone: () => void;
  onDelete: () => void;
  onInfo: (message: string) => void;
}) {
  const [tab, setTab] = useState('overview');
  const fields = mod.fields ?? [];
  const title = record.values[fields[0]?.id] ?? '';
  const items = fields.slice(1).map((f) => ({ label: f.label, value: record.values[f.id] || '-' }));
  return (
    <Stack gap={0} className="flex-1 min-w-0 min-h-0">
      <Inline gap={6} align="center" justify="between" className="px-10 py-bs-4 border-0 border-b border-solid border-list-rule">
        <Stack gap={0} className="min-w-0">
          <Text size="body-sm" tone="secondary">{mod.name}</Text>
          <Text as="h2" size="heading" weight="regular" truncate>{title}</Text>
        </Stack>
        <Button emphasis="tertiary" intent="neutral" icon={glyph(CLOSE)} label="Close" onClick={onClose} />
      </Inline>
      <ActionBand>
        <Button emphasis="secondary" size="sm" icon={glyph(EDIT)} onClick={onEdit}>Edit</Button>
        <Button emphasis="secondary" size="sm" icon={glyph(MAIL)}
          onClick={() => onInfo(`Emailing a ${mod.name} opens Books' email composer, which is not part of this preview.`)}>Send Email</Button>
        <MenuButton label="PDF/Print" icon={glyph(PDF)} entries={[
          { id: 'pdf', label: 'PDF', icon: glyph(PDF), onSelect: () => onInfo('PDFs are rendered from Books\' templates, which are not part of this preview.') },
          { id: 'print', label: 'Print', icon: glyph(PRINT), onSelect: () => window.print() },
        ]} />
        <MenuButton label="More" iconOnly icon={glyph(LU_MORE)} align="end" entries={[
          { id: 'clone', label: 'Clone', icon: glyph(CLONE), onSelect: onClone },
          { id: 'delete', label: 'Delete', icon: glyph(DELETE), tone: 'danger', onSelect: onDelete },
        ]} />
      </ActionBand>
      <Stack gap={0} className="flex-1 min-h-0 overflow-auto p-10 bg-contract-body">
        <Surface tone="default" radius="card" pad={0} className="overflow-hidden shadow-erp-card">
          <Tabs items={[{ id: 'overview', label: 'Overview' }, { id: 'history', label: 'History' }]} size="md" labels="plain"
            label={`${title} details`} value={tab} onChange={setTab}>
            {tab === 'overview' ? (
              <Stack gap={8} className="px-15 pb-bs-6">
                <Text as="h3" size="body-lg" weight="medium">{mod.name} Information</Text>
                <Inline gap={20} align="start">
                  <DescriptionList layout="inline" items={items.filter((_, i) => i % 2 === 0)} className="flex-1 min-w-0" />
                  <DescriptionList layout="inline" items={items.filter((_, i) => i % 2 === 1)} className="flex-1 min-w-0" />
                </Inline>
              </Stack>
            ) : (
              <Stack gap={6} className="px-15 pb-bs-6">
                <Table
                  caption="History"
                  columns={[
                    { id: 'date', header: 'Date', cell: (h) => <Text as="span">{`${h.date} ${h.time}`}</Text> },
                    { id: 'details', header: 'Details', cell: (h) => <Text as="span">{`${h.text} by ${h.by}`}</Text> },
                  ]}
                  rows={record.history}
                  rowKey={(h) => h.date + h.time + h.text}
                  empty={<Text tone="secondary">No Recent History</Text>}
                />
              </Stack>
            )}
          </Tabs>
        </Surface>
      </Stack>
    </Stack>
  );
}

/* ── the form (modulerecords/new.hbs) ─────────────────────────────────────── */

function RecordForm({ mod, title, initial, onCancel, onSave }: {
  mod: CustomModule;
  title: string;
  initial?: Record<string, string>;
  onCancel: () => void;
  onSave: (values: Record<string, string>) => void;
}) {
  const fields = mod.fields ?? [];
  const [values, setValues] = useState<Record<string, string>>(initial ?? {});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (id: string, v: string) => setValues((cur) => ({ ...cur, [id]: v }));

  const save = () => {
    const e: Record<string, string> = {};
    for (const f of fields) {
      const v = (values[f.id] ?? '').trim();
      if (f.required && !v) { e[f.id] = `Enter ${f.label}.`; continue; }
      if (!v) continue;
      if (f.dataType === 'email' && !EMAIL_RE.test(v)) e[f.id] = `Enter a valid email address for ${f.label}.`;
      if (f.dataType === 'date' && !DATE_RE.test(v)) e[f.id] = `Enter ${f.label} in the dd/MM/yyyy format.`;
      if (f.dataType === 'number' && !/^\d+$/.test(v)) e[f.id] = `${f.label} should be a whole number.`;
      if (f.dataType === 'decimal' && !/^\d+(\.\d+)?$/.test(v)) e[f.id] = `${f.label} should be a number.`;
    }
    setErrors(e);
    if (Object.keys(e).length) return;
    onSave(Object.fromEntries(fields.map((f) => [f.id, (values[f.id] ?? '').trim()])));
  };

  const control = (f: CmField, p: { id: string; required: boolean; error: boolean; describedBy: string | undefined }) => {
    const common = {
      id: p.id, required: p.required, 'aria-required': p.required || undefined, error: p.error, 'aria-describedby': p.describedBy,
      value: values[f.id] ?? '',
    };
    switch (f.dataType) {
      case 'picklist':
        return (
          <Select id={p.id} required={p.required} error={p.error} ariaDescribedBy={p.describedBy} placeholder="Select"
            options={(f.options ?? []).map((o) => ({ value: o, label: o }))} value={values[f.id] ?? ''} onChange={(v) => set(f.id, v)} />
        );
      case 'text-multi':
        return <Textarea {...common} rows={3} onChange={(e) => set(f.id, e.target.value)} />;
      case 'date':
        return <InputField {...common} format="date" placeholder="dd/MM/yyyy" onChange={(e) => set(f.id, e.target.value)} />;
      case 'email':
        return <InputField {...common} type="email" onChange={(e) => set(f.id, e.target.value)} />;
      case 'phone':
        return <InputField {...common} format="tel" onChange={(e) => set(f.id, e.target.value)} />;
      case 'number':
        return <InputField {...common} format="numeric" onChange={(e) => set(f.id, e.target.value)} />;
      case 'decimal':
        return <InputField {...common} format="decimal" onChange={(e) => set(f.id, e.target.value)} />;
      default:
        return <InputField {...common} onChange={(e) => set(f.id, e.target.value)} />;
    }
  };

  const messages = Object.values(errors);
  return (
    <Stack gap={0} className="h-full min-h-0">
      <PageHeader type="create" title={title} />
      <CreatePage
        footer={(
          <>
            <Button onClick={save}>Save</Button>
            <Button emphasis="secondary" onClick={onCancel}>Cancel</Button>
          </>
        )}
      >
        <Stack gap={10}>
          {messages.length ? (
            <Banner tone="danger">
              <Stack gap={1}>{messages.map((m) => <Text key={m} as="span" size="body" tone="inherit">{m}</Text>)}</Stack>
            </Banner>
          ) : null}
          <FormSection last>
            {fields.map((f) => (
              <FormRow key={f.id} label={f.label} required={f.required} error={errors[f.id]}>
                {(p) => control(f, p)}
              </FormRow>
            ))}
          </FormSection>
        </Stack>
      </CreatePage>
    </Stack>
  );
}
