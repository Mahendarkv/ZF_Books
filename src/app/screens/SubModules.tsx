import { useRef, useState } from 'react';
import type { ReactNode, RefObject } from 'react';
import {
  Button, Divider, Field, Icon, IconTile, Inline, Menu, Modal, PrefAlert, PreferenceRow, Stack, StatusBadge, Surface,
  Table, Text, Textarea, useToast,
} from '@canon';
import type { MenuEntry, TableColumn } from '@canon';
import { SUB_STATUS_LABEL, autoPlural } from '../data/invoice-settings';
import { INITIAL_RULES, QUOTE_ROWS, SALES_ORDER_ROWS, layoutPhrase } from '../data/submodule-mapping';
import type { SubLayout, SubModule } from '../data/invoice-settings';

/**
 * SETTINGS › INVOICES › SUB-MODULES — list, empty state, Overview, the New /
 * Edit Sub-Module dialog and the "what to do next" dialog.
 * Source: Catalyst "Submodule UX V2" — Sub-Modules tab, subOverviewHTML,
 * openNewSub / openSubDetails, openSuccess, howItWorksHTML.
 *
 * ── WHAT IS NOT HERE, AND WHY ────────────────────────────────────────────────
 * "Save & Customize Layout" in the source morphs into the layout builder
 * (phase 6). Until that is ported it saves the sub-module as a draft and opens
 * the same "what to do next" dialog the builder's first save opens. Manage
 * Access (phase 5) and Portal (phase 8) are shown but not actionable.
 */

const STATUS_TIP: Record<string, string> = { inactive: 'Hidden from users until you mark it as active.' };

const statusBadge = (s: SubModule) => (
  <StatusBadge status={s.status}>{SUB_STATUS_LABEL[s.status]}</StatusBadge>
);

/* ── the row / overview menu ────────────────────────────────────────────── */
export interface SubActions {
  onOpen: (s: SubModule) => void;
  onEdit: (s: SubModule) => void;
  onToggleActive: (s: SubModule) => void;
  onDelete: (s: SubModule) => void;
}

function SubMenu({ sub, anchor, open, onClose, actions, inOverview, onPreferences }: {
  sub: SubModule; anchor: RefObject<HTMLElement | null>; open: boolean; onClose: () => void;
  actions: SubActions; inOverview?: boolean; onPreferences?: () => void;
}) {
  //  In the Overview, Open Overview goes (you are in it) and Edit is a header
  //  button, so the menu holds only the status change and Delete.
  const entries: MenuEntry[] = [
    ...(inOverview ? [] : [
      { id: 'open', label: 'Open Overview', icon: 'info' as const, onSelect: () => actions.onOpen(sub) },
      { id: 'edit', label: 'Edit', icon: 'edit' as const, onSelect: () => actions.onEdit(sub) },
      { id: 'access', label: 'Manage Access', icon: 'users' as const, disabled: true },
      { separator: true as const },
    ]),
    ...(inOverview && onPreferences ? [
      { id: 'prefs', label: 'Preferences', icon: 'preference' as const, onSelect: onPreferences },
    ] : []),
    {
      id: 'status',
      label: sub.status === 'success' ? 'Mark as Inactive' : 'Mark as Active',
      icon: 'refresh' as const,
      onSelect: () => actions.onToggleActive(sub),
    },
    { id: 'delete', label: 'Delete', icon: 'delete' as const, tone: 'danger' as const, onSelect: () => actions.onDelete(sub) },
  ];
  return <Menu anchor={anchor} open={open} onClose={onClose} entries={entries} label={`Actions for ${sub.name}`} align="end" />;
}

/* ── "How it works?" — the swimlane flowchart in the empty state ────────── */
function FlowNode({ icon, label }: { icon: 'items' | 'preference' | 'documents' | 'users' | 'customization' | 'plus'; label: string }) {
  return (
    <Surface pad={4} radius="md" border="default" className="flex-1 min-w-0">
      <Inline align="center" gap={4}>
        <Icon name={icon} tone="muted" />
        <Text size="body-sm" weight="medium">{label}</Text>
      </Inline>
    </Surface>
  );
}

function HowItWorks() {
  return (
    <Stack gap={6}>
      <Text as="h2" size="body" weight="semibold">How it works?</Text>
      <Surface tone="sunken" pad={8} radius="card" border="default">
        <Stack gap={8}>
          <Stack gap={4}>
            <Inline align="center" gap={4}>
              <Text weight="semibold">Invoices</Text>
              <Text size="body-sm" tone="secondary">Parent module</Text>
            </Inline>
            <Inline gap={6}>
              <FlowNode icon="items" label="Fields from Invoices" />
              <FlowNode icon="preference" label="Preferences of Invoices" />
            </Inline>
          </Stack>
          <Stack gap={4}>
            <Inline align="center" gap={4}>
              <Text weight="semibold">Sub‑module</Text>
              <Text size="body-sm" tone="secondary">Configured independently</Text>
            </Inline>
            <Inline align="center" gap={4}>
              <FlowNode icon="plus" label="Create a Sub‑module" />
              <Icon name="arrow-right" tone="muted" />
              <FlowNode icon="customization" label="Customize Layouts" />
              <Icon name="arrow-right" tone="muted" />
              <FlowNode icon="users" label="Configure Role Access" />
              <Icon name="arrow-right" tone="muted" />
              <FlowNode icon="documents" label="Create Records" />
            </Inline>
            <Text size="body-sm" tone="secondary">Layouts, permissions, and records are managed separately for each sub‑module.</Text>
          </Stack>
        </Stack>
      </Surface>
    </Stack>
  );
}

/* ── shared bits ────────────────────────────────────────────────────────── */
/** "Admin, Accountant" then a link-coloured "+2" for the rest. */
function Listed({ items, shown = 2, empty }: { items: string[]; shown?: number; empty: string }) {
  if (!items.length) return <Text tone="secondary">{empty}</Text>;
  const rest = items.length - shown;
  return (
    <Inline align="center" gap={2}>
      <Text>{items.slice(0, shown).join(', ')}</Text>
      {rest > 0 ? <Text tone="link">+{rest}</Text> : null}
    </Inline>
  );
}

/** A small neutral tag — the canon has none yet (see docs/CATALYST-PORT.md). */
function Chip({ children, outline }: { children: ReactNode; outline?: boolean }) {
  return (
    <Surface tone={outline ? 'default' : 'sunken'} border={outline ? 'default' : 'none'} pad={0} radius="sm" className="px-4 py-1">
      <Inline align="center" gap={2}>{children}</Inline>
    </Surface>
  );
}

/* ── the page-header actions: New Sub-Module and the ⋯ ──────────────────── */
export function SubModulesHeaderActions({ onNew }: { onNew: () => void }) {
  const [menu, setMenu] = useState(false);
  const anchor = useRef<HTMLElement | null>(null);
  const toast = useToast();
  return (
    <Inline align="center" gap={4}>
      <Button icon="plus" onClick={onNew}>New Sub-Module</Button>
      <Button
        emphasis="secondary" icon="more" label="More actions"
        onClick={(e) => { anchor.current = e.currentTarget; setMenu(true); }}
      />
      {menu ? (
        <Menu
          anchor={anchor} open onClose={() => setMenu(false)} label="Sub-module actions" align="end"
          entries={[{ id: 'review', label: 'Review and Convert', icon: 'refresh' as const, onSelect: () => toast.info('Converting existing invoices is not part of this port yet.') }]}
        />
      ) : null}
    </Inline>
  );
}

/* ── the Sub-Modules tab ────────────────────────────────────────────────── */
export function SubModulesTab({ subs, actions, onNew }: { subs: SubModule[]; actions: SubActions; onNew: () => void }) {
  const [promo, setPromo] = useState(true);
  const toast = useToast();

  if (!subs.length) {
    return (
      <Stack gap={10} className="px-10 pt-10 pb-10">
        <Stack gap={4} align="center" className="py-10 text-center">
          <Text as="h2" size="heading" weight="medium">Split Invoices into sub-modules</Text>
          <Text tone="secondary" className="max-w-feature-intro">
            Sub-modules are separate modules inside Invoices. They use Invoice fields and preferences, and each gets its own layouts, permissions and records.
          </Text>
          <Button icon="plus" onClick={onNew}>New Sub-Module</Button>
        </Stack>
        <HowItWorks />
      </Stack>
    );
  }

  const columns: TableColumn<SubModule>[] = [
    { id: 'name', header: 'Module Name', cell: (s) => <Button emphasis="tertiary" size="sm" onClick={() => actions.onOpen(s)}>{s.name}</Button> },
    { id: 'plural', header: 'Plural Name', cell: (s) => <Text>{s.plural}</Text> },
    { id: 'status', header: 'Status', cell: statusBadge },
    {
      id: 'layouts', header: 'Layouts',
      cell: (s) => <Text className="underline decoration-dashed">{s.layouts.length} layout{s.layouts.length === 1 ? '' : 's'}</Text>,
    },
    { id: 'roles', header: 'Roles with Access', cell: (s) => <Listed items={s.roles} empty="No roles yet" /> },
  ];
  //  The panel of a `bleed` Tabs pads its content 20 / 20; the list runs edge to
  //  edge, so it takes that padding back.
  return (
    <Stack gap={0} className="-mx-10 -mt-10">
      {promo ? (
        <Surface tone="band" pad={0} radius="none" className="px-10 py-8">
          <Inline align="center" gap={8}>
            <IconTile icon="table-view" size="md" />
            <Stack gap={1} className="flex-1 min-w-0">
              <Text weight="semibold">Create invoices only in sub-modules</Text>
              <Text size="body-sm" tone="secondary" className="max-w-feature-intro">
                Move your existing invoices to a sub-module and manage all future invoices within sub-modules.{' '}
                <Text as="span" size="body-sm" weight="semibold">All Invoices</Text> will serve as a consolidated view of invoices across the sub-modules you have access to.
              </Text>
            </Stack>
            <Button onClick={() => toast.info('Converting existing invoices is not part of this port yet.')}>Review and Convert</Button>
            <Button emphasis="tertiary" size="sm" icon="close" label="Dismiss" onClick={() => setPromo(false)} />
          </Inline>
        </Surface>
      ) : null}
      <Table caption="Sub-modules" columns={columns} rows={subs} rowKey={(s) => s.id} placement="page" />
    </Stack>
  );
}

/* ── the Overview ───────────────────────────────────────────────────────── */
function Row({ label, hint, children }: { label: string; hint?: boolean; children: ReactNode }) {
  return (
    <Inline align="start" gap={8}>
      <Inline align="center" gap={2} className="w-field-label shrink-0">
        <Text tone="secondary">{label}</Text>
        {hint ? <Icon name="info" size="sm" tone="muted" /> : null}
      </Inline>
      <Stack gap={1} className="flex-1 min-w-0">
        {typeof children === 'string' ? <Text>{children}</Text> : children}
      </Stack>
    </Inline>
  );
}

function Caption({ icon, tone, children }: { icon: 'organization' | 'users'; tone: 'blue' | 'orange'; children: string }) {
  return (
    <Inline align="center" gap={4}>
      <IconTile icon={icon} tone={tone} size="md" />
      <Text as="h2" size="overline" weight="semibold" tone="secondary">{children}</Text>
    </Inline>
  );
}

function LayoutsTable({ layouts }: { layouts: SubLayout[] }) {
  const columns: TableColumn<SubLayout>[] = [
    {
      id: 'name',
      header: 'Layout Name',
      cell: (l) => (
        <Inline align="center" gap={3}>
          <Text tone="link">{l.name}</Text>
          {l.isDefault ? <Chip outline><Text size="body-sm" weight="medium">Default</Text></Chip> : null}
        </Inline>
      ),
    },
    { id: 'status', header: 'Status', cell: (l) => <StatusBadge status={l.status}>{SUB_STATUS_LABEL[l.status]}</StatusBadge> },
    {
      id: 'assigned', header: 'Assigned To',
      cell: (l) => (l.status === 'success' && l.assignedTo
        ? <Listed items={l.assignedTo.split(', ')} empty="Not assigned" />
        : <Text tone="secondary">Not assigned</Text>),
    },
    { id: 'updated', header: 'Last Modified', cell: (l) => <Text>{l.updated} <Text as="span" tone="secondary">by {l.by}</Text></Text> },
  ];
  return <Table caption="Layouts" columns={columns} rows={layouts} rowKey={(l) => l.id} placement="card" />;
}

/** Where a mapping is edited — the Conversion Cycle tab of the source module. */
const CONVERSION_SOURCES = [
  { module: 'Quote', page: 'quotes', rows: QUOTE_ROWS },
  { module: 'Sales Order', page: 'sales-orders', rows: SALES_ORDER_ROWS },
] as const;

interface ConversionLine { id: string; module: string; page: string; source: string; sourceLayouts: string; targetLayouts: string; rule: string }

/**
 * Conversion — what converts INTO this sub-module. The mapping itself is owned
 * by the source module's Conversion Cycle tab; this is the read-out for one
 * target, so the page for a sub-module says where its records come from.
 */
function ConversionSection({ sub }: { sub: SubModule }) {
  const lines: ConversionLine[] = CONVERSION_SOURCES.flatMap((c) => c.rows
    .filter((r) => r.target === sub.name)
    .map((r) => ({
      id: `${c.page}-${r.id}`, module: c.module, page: c.page, source: r.source,
      sourceLayouts: layoutPhrase(r.sourceLayouts), targetLayouts: layoutPhrase(r.targetLayouts),
      rule: INITIAL_RULES.find((x) => x.id === r.rule)?.name ?? '',
    })));
  const open = (page: string) => { window.location.assign(`#/settings/${page}/conversion-cycle`); };

  return (
    <Stack gap={4}>
      <Text as="h2" size="heading" weight="semibold">Conversion</Text>
      {lines.length ? (
        <>
          <Inline align="start" gap={4} className="max-w-feature-intro">
            <Icon name="info" tone="primary" />
            <Text>
              <Text as="span" weight="semibold">Note:</Text> Fields with matching properties across the mapped layouts are converted, and their values are filled into the fields of {sub.plural}. Only mapped submodules show the convert action.
            </Text>
          </Inline>
          <Surface pad={0} radius="card" border="default" className="overflow-hidden">
            <Stack gap={0}>
              {lines.map((l, i) => (
                <Inline
                  key={l.id} align="center" justify="between" gap={8}
                  className={i < lines.length - 1 ? 'px-10 py-6 border-b border-border-divider' : 'px-10 py-6'}
                >
                  <Stack gap={1} className="flex-1 min-w-0">
                    <Text>
                      <Text as="span" weight="medium">{l.source}</Text> of {l.sourceLayouts} converts into{' '}
                      <Text as="span" weight="medium">{sub.name}</Text> of {l.targetLayouts}.
                    </Text>
                    <Text size="body-sm" tone="secondary">
                      {l.module} submodule{l.rule ? ` · Rule: ${l.rule}` : ''}
                    </Text>
                  </Stack>
                  <Button emphasis="tertiary" size="sm" icon="edit" label={`Edit ${l.module} conversion`} onClick={() => open(l.page)} />
                </Inline>
              ))}
            </Stack>
          </Surface>
        </>
      ) : (
        <Surface pad={10} radius="card" border="default">
          <Stack gap={2} className="max-w-feature-intro">
            <Text weight="medium">Nothing converts into {sub.plural} yet</Text>
            <Text tone="secondary">
              Map a quote or sales order submodule to {sub.name} to show the convert action on it.
            </Text>
            <Inline gap={4}>
              <Button emphasis="tertiary" size="sm" onClick={() => open('quotes')}>Configure in Quotes</Button>
              <Button emphasis="tertiary" size="sm" onClick={() => open('sales-orders')}>Configure in Sales Orders</Button>
            </Inline>
          </Stack>
        </Surface>
      )}
    </Stack>
  );
}

export function SubModuleOverview({ sub, actions, onBack, onPreferences }: {
  sub: SubModule; actions: SubActions; onBack: () => void; onPreferences: () => void;
}) {
  const [menu, setMenu] = useState(false);
  const anchor = useRef<HTMLElement | null>(null);
  const toast = useToast();
  const later = (what: string) => toast.info(`${what} is not part of this port yet.`);
  const recordApi = sub.name.toLowerCase().replace(/[^a-z0-9]+/g, '_');
  const copy = () => { void navigator.clipboard?.writeText(recordApi); toast.success('Copied'); };
  return (
    <Stack gap={0}>
      <Inline align="center" justify="between" gap={8} className="px-10 py-6 border-b border-border-divider">
        <Inline align="center" gap={6}>
          <Button emphasis="secondary" icon="chevron-left" label="Back to Sub-Modules" onClick={onBack} />
          <Stack gap={1}>
            <Text size="body-sm" tone="secondary">Invoices / Sub-modules</Text>
            <Inline align="center" gap={4}>
              <Text as="h1" size="heading" weight="semibold">{sub.plural}</Text>
              {statusBadge(sub)}
              {STATUS_TIP[sub.status] ? <Text size="body-sm" tone="secondary">{STATUS_TIP[sub.status]}</Text> : null}
            </Inline>
          </Stack>
        </Inline>
        <Inline align="center" gap={4}>
          <Button emphasis="secondary" icon="edit" onClick={() => actions.onEdit(sub)}>Edit</Button>
          <Button emphasis="secondary" icon="users" onClick={() => later('Manage Access')}>Manage Access</Button>
          <Button
            emphasis="secondary" icon="more" label={`More actions for ${sub.name}`}
            onClick={(e) => { anchor.current = e.currentTarget; setMenu(true); }}
          />
        </Inline>
      </Inline>

      <Stack gap={8} className="px-10 pt-10 pb-10">
        <Inline align="start" gap={4}>
          <Icon name="info" tone="primary" />
          <Text><Text as="span" weight="semibold">Note:</Text> This sub-module inherits the preferences configured in the Invoices module.</Text>
        </Inline>

        <Surface pad={0} radius="card" border="default" className="overflow-hidden">
          <Inline align="stretch" gap={0}>
            <Stack gap={6} className="flex-1 min-w-0 px-12 py-10">
              <Row label="Module Name">{sub.name}</Row>
              <Row label="Plural Name">{sub.plural}</Row>
              <Row label="Record Type API" hint>
                <Inline align="center" gap={2}>
                  <Text>{recordApi}</Text>
                  <Button emphasis="tertiary" size="sm" icon="copy" label="Copy record type API" onClick={copy} />
                </Inline>
              </Row>
              <Row label="Description">{sub.desc || 'No description'}</Row>
              <Row label="Parent Module" hint>
                <Inline align="center" gap={2}>
                  <Text>Invoices</Text>
                  <Text tone="secondary">· System module</Text>
                </Inline>
              </Row>
              <Row label="Created On">{sub.created}</Row>
              <Divider />
              <Caption icon="organization" tone="blue">Portal Access</Caption>
              <Row label="Portal">
                <Inline align="center" gap={4}>
                  <Text weight="medium">Customer Portal</Text>
                  <Text tone={sub.status === 'success' ? 'success' : 'secondary'} weight="medium">● {sub.status === 'success' ? 'Enabled' : 'Disabled'}</Text>
                  <Button emphasis="tertiary" size="sm" icon="settings" onClick={() => later('Portal configuration')}>Configure</Button>
                </Inline>
                <Text size="body-sm" tone="secondary">Shared with all customers</Text>
              </Row>
            </Stack>
            <Divider orientation="vertical" />
            <Stack gap={6} className="flex-1 min-w-0 px-10 py-10">
              <Caption icon="users" tone="orange">Access Permission</Caption>
              <Surface pad={0} radius="md" border="default">
                <Stack gap={0}>
                  <Inline align="center" gap={4} className="px-8 py-6 border-b border-border-divider">
                    <Text weight="semibold">Can open {sub.plural}</Text>
                    <Chip><Text size="body-sm" tone="secondary">{sub.roles.length}</Text></Chip>
                  </Inline>
                  {sub.roles.length ? (
                    <Inline gap={4} wrap className="p-8">
                      {sub.roles.map((role, i) => (
                        <Chip key={role}>
                          <Text size="body-sm" weight="medium">{role}</Text>
                          <Text size="body-sm" tone="secondary">· {i === 0 ? 'Full Access' : 'View'}</Text>
                          {i > 0 ? <Chip outline><Text size="body-sm" tone="secondary">+{(i % 3) + 1}</Text></Chip> : null}
                        </Chip>
                      ))}
                    </Inline>
                  ) : <Text tone="secondary" className="p-8">No roles yet</Text>}
                </Stack>
              </Surface>
            </Stack>
          </Inline>
        </Surface>

        <Stack gap={4}>
          <Inline align="center" justify="between" gap={8}>
            <Text as="h2" size="heading" weight="semibold">Layouts</Text>
            <Inline gap={4}>
              <Button emphasis="secondary" icon="users" onClick={() => later('Assigning layouts to roles')}>Assign Layouts to Roles</Button>
              <Button icon="plus" onClick={() => later('The layout builder')}>New Layout</Button>
            </Inline>
          </Inline>
          <LayoutsTable layouts={sub.layouts} />
        </Stack>

        <ConversionSection sub={sub} />
      </Stack>
      {menu ? <SubMenu sub={sub} anchor={anchor} open onClose={() => setMenu(false)} actions={actions} inOverview onPreferences={onPreferences} /> : null}
    </Stack>
  );
}

/* ── New / Edit Sub-Module ──────────────────────────────────────────────── */
export interface SubFormValues { name: string; plural: string; desc: string }

export function SubModuleFormModal({ edit, others, onSave, onClose }: {
  /** The sub-module being edited, or null for New. */
  edit: SubModule | null;
  /** Every other sub-module — names and plurals must be unique among them. */
  others: SubModule[];
  onSave: (v: SubFormValues) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(edit?.name ?? '');
  const [plural, setPlural] = useState(edit?.plural ?? '');
  //  The plural follows the name until the user types in it themselves.
  const [pluralTouched, setPluralTouched] = useState(Boolean(edit?.plural));
  const [desc, setDesc] = useState(edit?.desc ?? '');
  const [errors, setErrors] = useState<Partial<Record<keyof SubFormValues, string>>>({});

  const validate = (): SubFormValues | null => {
    const n = name.trim(); const p = plural.trim(); const d = desc.trim();
    const e: typeof errors = {};
    if (!n) e.name = 'Enter a module name.';
    else if (others.some((s) => s.name.toLowerCase() === n.toLowerCase()) || ['invoice', 'invoices'].includes(n.toLowerCase())) e.name = 'A module with this name already exists.';
    if (!p) e.plural = 'Enter the plural name.';
    else if (others.some((s) => s.plural.toLowerCase() === p.toLowerCase())) e.plural = 'Another sub-module uses this plural name.';
    if (!d) e.desc = 'Add a short description.';
    setErrors(e);
    return Object.keys(e).length ? null : { name: n, plural: p, desc: d };
  };
  const save = () => { const v = validate(); if (v) onSave(v); };

  return (
    <Modal
      open
      title={edit ? 'Edit Sub-Module' : 'New Sub-Module'}
      description="Invoices"
      width="md"
      onRequestClose={() => { onClose(); }}
      primaryAction={{ label: edit ? 'Save' : 'Save & Customize Layout', onSelect: save }}
      secondaryAction={{ label: 'Cancel', onSelect: onClose }}
    >
      <Stack gap={8}>
        <Field
          label="Module Name"
          required
          maxLength={50}
          placeholder="e.g. Maintenance Invoice"
          value={name}
          error={Boolean(errors.name)}
          message={errors.name}
          showMessage={Boolean(errors.name)}
          onChange={(e) => {
            setName(e.target.value);
            if (!pluralTouched) setPlural(autoPlural(e.target.value));
            setErrors((x) => ({ ...x, name: undefined, plural: undefined }));
          }}
        />
        <Field
          label="Plural Name"
          required
          maxLength={60}
          placeholder="e.g. Maintenance Invoices"
          value={plural}
          error={Boolean(errors.plural)}
          message={errors.plural}
          showMessage={Boolean(errors.plural)}
          onChange={(e) => { setPlural(e.target.value); setPluralTouched(true); setErrors((x) => ({ ...x, plural: undefined })); }}
        />
        <PreferenceRow label="Description" required>
          <Textarea
            aria-label="Description"
            rows={3}
            maxLength={200}
            placeholder="What is this sub-module used for?"
            value={desc}
            error={Boolean(errors.desc)}
            onChange={(e) => { setDesc(e.target.value); setErrors((x) => ({ ...x, desc: undefined })); }}
          />
          {errors.desc ? <Text size="body-sm" tone="danger">{errors.desc}</Text> : null}
        </PreferenceRow>
        <PrefAlert>
          New sub-modules show after <Text as="span" weight="semibold">Invoices</Text> in the <Text as="span" weight="semibold">Standard</Text> Workbench. To reorder them, or place them differently for each role, use <Text as="span" weight="semibold">Workbench</Text> in Settings › Users &amp; Roles › Workbench.
        </PrefAlert>
      </Stack>
    </Modal>
  );
}

/* ── "what to do next" ──────────────────────────────────────────────────── */
export function NextStepsModal({ sub, onClose }: { sub: SubModule; onClose: () => void }) {
  const draft = sub.status === 'draft';
  const layOn = sub.layouts.some((l) => l.status === 'success');
  const accOn = sub.roles.length > 0;
  const steps = [
    { done: layOn, t: 'Mark a layout as active', d: 'At least one layout must be active before you can activate the sub‑module.' },
    { done: accOn, t: 'Configure role access', d: 'Choose which roles can access this sub‑module and what actions they can perform.' },
    { done: !draft, t: 'Mark the sub-module as active', d: 'Once you’re ready, activate the sub‑module to make it available to users with the configured permissions.' },
  ];
  return (
    <Modal
      open
      width="sm"
      title={draft ? `${sub.name} has been saved as a draft` : `${sub.name} is Active`}
      description={draft ? 'Complete the three steps below to make your sub‑module available to users.' : `Roles with access can create ${sub.plural} now.`}
      onRequestClose={() => { onClose(); }}
      primaryAction={{ label: 'Got it', onSelect: onClose }}
    >
      <Stack gap={6}>
        {steps.map((s, i) => (
          <Inline key={s.t} align="start" gap={5}>
            <Surface tone={s.done ? 'selected' : 'sunken'} radius="full" pad={0} className="size-8 shrink-0 flex items-center justify-center">
              {s.done ? <Icon name="check" size="sm" tone="success" label="Done" /> : <Text size="body-sm" tone="secondary">{i + 1}</Text>}
            </Surface>
            <Stack gap={1}>
              <Text weight="semibold">{s.t}</Text>
              <Text size="body-sm" tone="secondary">{s.d}</Text>
            </Stack>
          </Inline>
        ))}
      </Stack>
    </Modal>
  );
}

/* ── Delete ─────────────────────────────────────────────────────────────── */
export function DeleteSubModal({ sub, onConfirm, onClose }: { sub: SubModule; onConfirm: () => void; onClose: () => void }) {
  const n = sub.layouts.length;
  return (
    <Modal
      open
      width="sm"
      variant="confirm"
      title="Delete this sub-module?"
      onRequestClose={() => { onClose(); }}
      primaryAction={{ label: 'Delete', intent: 'danger', onSelect: onConfirm }}
      secondaryAction={{ label: 'Cancel', onSelect: onClose }}
    >
      <Text>
        <Text as="span" weight="semibold">{sub.name}</Text>, its {n} layout{n === 1 ? '' : 's'} and its role access will be deleted. Invoices and its fields stay as they are.
      </Text>
    </Modal>
  );
}
