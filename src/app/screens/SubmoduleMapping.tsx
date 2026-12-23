import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import {
  Button, Checkbox, Divider, Field, FloatingDock, Icon, Inline, Modal, PreferenceRow, Segmented, Select,
  IconTile, SidePanel, Stack, Surface, Table, Tabs, Text, Textarea, Toggle, TokenSelect, useToast,
} from '@canon';
import type { TableColumn } from '@canon';
import {
  ALL_LAYOUTS, CARRIERS, CYCLE_STATUSES, DEPOSIT_ACCOUNTS, SALES_ORDER_STATUSES, defaultLayouts, layoutsOf, layoutRowsOf, INITIAL_RULES, INVOICE_SUBMODULES, MODULE_TABS, PAYMENT_MODES,
  QUOTE_ROWS, SALES_ORDER_ROWS, SHIPMENT_STATUSES, SOURCE_SUBMODULES,
} from '../data/submodule-mapping';
import type { ConversionRule, LayoutMappingRow, MappingModule, MappingRow, MappingTarget } from '../data/submodule-mapping';

/**
 * SETTINGS → QUOTES / SALES ORDERS → PREFERENCES — "Submodule mapping".
 * Figma: Records Cycle Mapping — Submodule › "Covert Sub Module case".
 *
 *   5:2    Quotes → Preferences        (submodule mapping for Create Invoice)
 *   17:2   Sales Orders → Preferences  (mapping + the Rule dropdown open)
 *   18:2   Manage rules                (SidePanel, opened from "Manage rules")
 *   18:429 Configure Rule Preferences  (Modal, opened from a rule's edit icon)
 *
 * ── ONE PAGE, TWO MODULES ────────────────────────────────────────────────────
 * Quotes and Sales Orders draw the same mapping table; the only differences are
 * the nouns and that a sales order row also carries a RULE. That is one axis
 * (`module`), not two screens — see CLAUDE.md "Modelling components".
 *
 * ── MANAGE RULES IS A PANEL, NOT A SECOND LEVEL ──────────────────────────────
 * Same reasoning as ReportingTags: a rule is supporting detail for the row you
 * are reading, which is what `SidePanel` is for, and it leaves `SettingsShell`'s
 * back control meaning one thing only.
 *
 * Like AiIntegration this page owns its own top (title + tab strip), so the
 * shell is asked for `body="bleed"` and every panel carries its own padding.
 */

const COPY = {
  quote: {
    title: 'Quotes',
    heading: 'Submodule mapping for Create Invoice',
    help: 'Choose what is created when a quote is converted to an invoice. A quote submodule must be mapped before it can be converted.',
    sourceHeader: 'Quote submodule',
    unmapped: (n: number) => `${n} quote submodule${n === 1 ? ' is' : 's are'} not mapped. Create Invoice is hidden for ${n === 1 ? 'it' : 'that'}.`,
  },
  'sales-order': {
    title: 'Sales Orders',
    heading: 'Submodule mapping for Convert to Invoice',
    help: 'Choose what is created when a sales order is converted, and which rule it follows. A sales order submodule must be mapped before it can be converted.',
    sourceHeader: 'Sales order submodule',
    unmapped: (n: number) => `${n} sales order submodule${n === 1 ? ' is' : 's are'} not mapped. Convert to Invoice is hidden for ${n === 1 ? 'it' : 'them'}.`,
  },
} as const;

const MANAGE_RULES = '__manage-rules__';

/** The actions a rule performs, as the Manage rules card words them. */
function actionsOf(rule: ConversionRule): string {
  return [
    rule.createInvoice && 'Create Invoice',
    rule.markAsSent && 'Mark As Sent',
    rule.recordPayment && 'Record Payment',
    rule.createPackage && 'Package',
    rule.createShipment && 'Shipment',
  ].filter(Boolean).join(', ');
}

/** An inline note: the info glyph, a bold "Note:", then the text — no fill, no box. */
function Note({ children }: { children: ReactNode }) {
  return (
    <Inline align="start" gap={4}>
      <Icon name="info" tone="primary" />
      <Text><Text as="span" weight="semibold">Note:</Text> {children}</Text>
    </Inline>
  );
}

/** A titled group of preferences, set off by a rule above it. */
function Section({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <Stack gap={5}>
      <Divider />
      {title ? <Text as="h3" size="body" weight="semibold">{title}</Text> : null}
      <Stack gap={5}>{children}</Stack>
    </Stack>
  );
}


/** "All layouts" is exclusive: picking it clears the rest, picking a layout clears it. */
function nextLayouts(prev: string[], next: string[]): string[] {
  const added = next.find((v) => !prev.includes(v));
  if (added === ALL_LAYOUTS) return [ALL_LAYOUTS];
  return next.filter((v) => v !== ALL_LAYOUTS);
}

const toOptions = (values: string[]) => values.map((v) => ({ value: v, label: v }));

export interface SubmoduleMappingProps {
  module: MappingModule;
  /** A tab id to open on — for deep links. */
  initialTab?: string;
}

export function SubmoduleMapping({ module, initialTab }: SubmoduleMappingProps) {
  const copy = COPY[module];
  const toast = useToast();
  const tabs = MODULE_TABS[module];

  const [tab, setTab] = useState(initialTab ?? 'preferences');
  const [rows, setRows] = useState<MappingRow[]>(module === 'quote' ? QUOTE_ROWS : SALES_ORDER_ROWS);
  const [rules, setRules] = useState<ConversionRule[]>(INITIAL_RULES);
  const [managing, setManaging] = useState(false);
  //  Version 2 — rows per source layout, for the submodules picked above the table.
  const [version, setVersion] = useState('v1');
  //  Every submodule of the module is listed — nothing to pick, one row per layout.
  const allV2Rows = () => SOURCE_SUBMODULES[module].flatMap(layoutRowsOf);
  //  One table per thing a record converts into. Quotes convert into invoices
  //  AND sales orders; a sales order only into invoices.
  const TARGETS: MappingTarget[] = module === 'quote' ? ['invoice', 'sales-order'] : ['invoice'];
  const [v2Rows, setV2Rows] = useState<Record<MappingTarget, LayoutMappingRow[]>>(
    () => ({ invoice: allV2Rows(), 'sales-order': allV2Rows() }),
  );
  //  The rule being edited, or null for none. A COPY, so Cancel discards it.
  const [draft, setDraft] = useState<ConversionRule | null>(null);
  const [draftIsNew, setDraftIsNew] = useState(false);
  const [nameError, setNameError] = useState(false);

  const [autoOn, setAutoOn] = useState(true);
  const [progressInvoice, setProgressInvoice] = useState(true);
  const [prefs, setPrefs] = useState({
    editAccepted: false, publicAccept: false, hideZero: false,
    retainNotes: false, retainTerms: false, retainAddress: false,
    terms: '', notes: 'Looking forward for your business.',
  });

  const unmapped = rows.filter((r) => !r.target).length;
  const usedIn = (ruleId: string) => rows.filter((r) => r.rule === ruleId).length;

  const setRow = (id: string, patch: Partial<MappingRow>) =>
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  const removeRow = (id: string) => setRows((rs) => rs.filter((r) => r.id !== id));

  const addRow = () => {
    const free = SOURCE_SUBMODULES[module].find((s) => !rows.some((r) => r.source === s));
    setRows((rs) => [...rs, { id: `row-${rs.length + 1}`, source: free ?? '', target: '', rule: '', sourceLayouts: defaultLayouts(free ?? ''), targetLayouts: [ALL_LAYOUTS] }]);
  };

  const ruleOptions = useMemo(
    () => [
      ...rules.map((r) => ({ value: r.id, label: r.name })),
      { value: MANAGE_RULES, label: 'Manage rules', action: true, icon: 'settings' as const },
    ],
    [rules],
  );

  /* ── the layout line under a submodule select ──────────────────────────── */
  //  One layout: nothing to choose, so it is stated and already selected.
  //  Several: a blank in the sentence that takes any number of them, or "All".
  //  Every cell is a select over a line of this height, filled or not, so the
  //  selects sit on the same two baselines in every row. An unchosen submodule
  //  leaves its line as empty space rather than collapsing it.
  const line = (children?: ReactNode) => (
    <Inline align="center" gap={2} wrap className="h-10">{children ?? <Text size="body-sm">{'\u00a0'}</Text>}</Inline>
  );

  const layoutLine = (row: MappingRow, side: 'source' | 'target') => {
    const name = row[side];
    if (!name) return line();
    const key = side === 'source' ? 'sourceLayouts' : 'targetLayouts';
    const all = layoutsOf(name);
    if (all.length === 1) {
      return line(<Text size="body-sm" tone="secondary">{name} of {all[0]}</Text>);
    }
    const options = [{ value: ALL_LAYOUTS, label: 'All layouts' }, ...all.map((l) => ({ value: l, label: l }))];
    return line(
      <>
        <Text size="body-sm" tone="secondary">{name} of</Text>
        <TokenSelect
          inline
          ariaLabel={`${name} layouts`}
          placeholder="--------"
          options={options}
          value={row[key]}
          onChange={(v) => setRow(row.id, { [key]: nextLayouts(row[key], v) })}
        />
      </>,
    );
  };

  /* ── the mapping table ─────────────────────────────────────────────────── */
  const columns: TableColumn<MappingRow>[] = [
    {
      id: 'source',
      header: copy.sourceHeader,
      cell: (row) => (
        <Stack gap={0} className="py-4">
          <Inline align="center" gap={6}>
            <Select
              ariaLabel={copy.sourceHeader}
              options={toOptions(SOURCE_SUBMODULES[module])}
              value={row.source}
              onChange={(v) => setRow(row.id, { source: v, sourceLayouts: defaultLayouts(v) })}
            />
            <Icon name="arrow-right" tone="muted" />
          </Inline>
          {layoutLine(row, 'source')}
        </Stack>
      ),
    },
    {
      id: 'target',
      header: 'What will be created while converting',
      cell: (row) => (
        <Stack gap={0} className="py-4">
          <Select
            ariaLabel="Invoice submodule"
            placeholder="Select invoice submodule"
            options={toOptions(INVOICE_SUBMODULES)}
            value={row.target}
            onChange={(v) => setRow(row.id, { target: v, targetLayouts: defaultLayouts(v) })}
          />
          {layoutLine(row, 'target')}
        </Stack>
      ),
    },
    {
      id: 'rule',
      header: module === 'quote' ? 'Status' : 'Rule',
      cell: (row: MappingRow) => {
        if (module === 'quote') {
          return (
            <Stack gap={0} className="py-4">
              <Select
                ariaLabel="Status of the invoice created"
                placeholder="Select status"
                options={toOptions(CYCLE_STATUSES)}
                value={row.rule}
                onChange={(v) => setRow(row.id, { rule: v })}
              />
              {line(row.rule ? <Text size="body-sm" tone="secondary">Invoice is created as {row.rule}</Text> : undefined)}
            </Stack>
          );
        }
        const rule = rules.find((r) => r.id === row.rule);
        return (
          <Stack gap={0} className="py-4">
            <Select
              ariaLabel="Rule"
              placeholder="Select rule"
              options={ruleOptions}
              value={row.rule}
              onChange={(v) => (v === MANAGE_RULES ? setManaging(true) : setRow(row.id, { rule: v }))}
            />
            {line(rule ? (
              <Text size="body-sm" tone="secondary">
                {actionsOf(rule)}{rule.createShipment && rule.status ? ` · Status: ${rule.status}` : ''}
              </Text>
            ) : undefined)}
          </Stack>
        );
      },
    },
    {
      id: 'remove',
      header: '',
      align: 'end',
      cell: (row: MappingRow) => (
        <Button
          emphasis="tertiary" size="sm" intent="danger" icon="delete"
          label={`Remove ${row.source || 'row'}`}
          onClick={() => removeRow(row.id)}
        />
      ),
    },
  ];

  const mapping = (
    <Stack gap={6}>
      <Stack gap={2}>
        <Text as="h2" size="heading" weight="regular">{copy.heading}</Text>
        <Text size="body-sm" tone="secondary">{copy.help}</Text>
      </Stack>
      <Surface pad={0} radius="card" border="default" className="overflow-hidden">
        <Table caption={copy.sourceHeader} columns={columns} rows={rows} rowKey={(r) => r.id} placement="page" />
        <Inline align="center" justify="between" gap={8} className="px-10 py-6 border-t border-border-divider">
          <Button emphasis="tertiary" size="sm" icon="plus" onClick={addRow}>Add rule</Button>
          {unmapped > 0 ? <Text size="body" tone="danger">{copy.unmapped(unmapped)}</Text> : null}
        </Inline>
      </Surface>
      <Surface tone="band" pad={0} radius="card" className="px-10 py-8">
        <Inline align="center" gap={8}>
          <IconTile icon="integration" size="md" />
          <Stack gap={1} className="flex-1 min-w-0">
            <Text weight="semibold">How this mapping works</Text>
            <Text size="body-sm" tone="secondary" className="max-w-feature-intro">
              Each field value in the {copy.sourceHeader.toLowerCase()} is carried into the matching field of the module it converts to.{' '}
              <Text as="span" size="body-sm" weight="semibold">Only mapped submodules</Text> show the convert action.
            </Text>
          </Stack>
        </Inline>
      </Surface>
    </Stack>
  );

  /* ── rules ─────────────────────────────────────────────────────────────── */
  const openNewRule = () => {
    setDraftIsNew(true);
    setNameError(false);
    setDraft({
      id: '', name: '', createInvoice: true, markAsSent: false, recordPayment: false, paymentMode: '',
      depositTo: '', createPackage: false, createShipment: false, carrier: '', status: '',
    });
  };
  const openEditRule = (rule: ConversionRule) => {
    setDraftIsNew(false);
    setNameError(false);
    setDraft({ ...rule });
  };
  const deleteRule = (rule: ConversionRule) => {
    setRules((rs) => rs.filter((r) => r.id !== rule.id));
    //  A row pointing at a deleted rule is "no rule chosen", not a dangling id.
    setRows((rs) => rs.map((r) => (r.rule === rule.id ? { ...r, rule: '' } : r)));
    toast.success(`Rule “${rule.name}” deleted.`);
  };
  const saveRule = () => {
    if (!draft) return;
    if (!draft.name.trim()) { setNameError(true); return; }
    const saved: ConversionRule = {
      ...draft,
      name: draft.name.trim(),
      id: draftIsNew ? `rule-${Date.now()}` : draft.id,
    };
    setRules((rs) => (draftIsNew ? [...rs, saved] : rs.map((r) => (r.id === saved.id ? saved : r))));
    setDraft(null);
    toast.success('Rule saved.');
  };
  const patchDraft = (patch: Partial<ConversionRule>) => setDraft((d) => (d ? { ...d, ...patch } : d));

  const ruleCard = (rule: ConversionRule) => {
    const n = usedIn(rule.id);
    return (
      <Surface key={rule.id} pad={8} radius="card" border="default">
        <Stack gap={6}>
          <Inline align="start" justify="between" gap={6}>
            <Stack gap={1}>
              <Text weight="medium">{rule.name}</Text>
              <Text size="body-sm" tone="secondary">Used in {n} submodule{n === 1 ? '' : 's'}</Text>
            </Stack>
            <Inline gap={2}>
              <Button emphasis="tertiary" size="sm" icon="edit" label={`Edit ${rule.name}`} onClick={() => openEditRule(rule)} />
              <Button emphasis="tertiary" size="sm" intent="danger" icon="delete" label={`Delete ${rule.name}`} onClick={() => deleteRule(rule)} />
            </Inline>
          </Inline>
          <Surface tone="sunken" pad={6} radius="md">
            <Inline align="start" justify="between" gap={8}>
              <Stack gap={2} className="flex-1 min-w-0">
                <Text size="overline" tone="secondary">Actions</Text>
                <Text>{actionsOf(rule)}</Text>
              </Stack>
              <Stack gap={2} className="flex-1 min-w-0">
                <Text size="overline" tone="secondary">Shipment preference</Text>
                <Text>{rule.carrier || '-'}</Text>
                {rule.status ? <Text size="body-sm" tone="secondary">Status - {rule.status}</Text> : null}
              </Stack>
            </Inline>
          </Surface>
        </Stack>
      </Surface>
    );
  };

  const manageRules = (
    <SidePanel open={managing} onClose={() => setManaging(false)} title="Manage rules">
      <Stack gap={8} className="px-10 py-8">
        <Text size="body-sm" tone="secondary">
          Rules decide what happens after a sales order is converted. Edit a rule to change its actions or name.
        </Text>
        <Inline align="center" justify="between" gap={6}>
          <Text size="body">
            {rules.length} rule{rules.length === 1 ? '' : 's'}
          </Text>
          <Button icon="plus" onClick={openNewRule}>New Rule</Button>
        </Inline>
        {rules.map(ruleCard)}
      </Stack>
    </SidePanel>
  );

  const configureRule = (
    <Modal
      open={draft !== null}
      title="Configure Rule Preferences"
      width="md"
      onRequestClose={() => { setDraft(null); }}
      primaryAction={{ label: 'Save', onSelect: saveRule }}
      secondaryAction={{ label: 'Cancel', onSelect: () => setDraft(null) }}
    >
      {draft ? (
        <Stack gap={8}>
          <Field
            label="Rule Name"
            required
            value={draft.name}
            onChange={(e) => { patchDraft({ name: e.target.value }); setNameError(false); }}
            error={nameError}
            message="Enter a rule name."
            showMessage={nameError}
          />
          <Text>Select the transactions that has to be created after a sales order.</Text>
          <Stack gap={4}>
            <Checkbox
              label="Create an invoice"
              selection={draft.createInvoice ? 'checked' : 'unchecked'}
              onSelectionChange={(s) => patchDraft({ createInvoice: s === 'checked' })}
            />
            {draft.createInvoice ? (
              <Stack gap={4} className="ps-10">
                <Checkbox
                  label="Mark it as sent"
                  selection={draft.markAsSent ? 'checked' : 'unchecked'}
                  onSelectionChange={(s) => patchDraft({ markAsSent: s === 'checked' })}
                />
                <Checkbox
                  label="Record a payment"
                  selection={draft.recordPayment ? 'checked' : 'unchecked'}
                  onSelectionChange={(s) => patchDraft({ recordPayment: s === 'checked' })}
                />
                {draft.recordPayment ? (
                  <Surface tone="sunken" pad={8} radius="md">
                    <Stack gap={6}>
                      <PreferenceRow label="Payment Mode" required>
                        <Select
                          ariaLabel="Payment Mode"
                          options={toOptions(PAYMENT_MODES)}
                          value={draft.paymentMode}
                          onChange={(v) => patchDraft({ paymentMode: v })}
                        />
                      </PreferenceRow>
                      <PreferenceRow label="Deposit To" required>
                        <Select
                          ariaLabel="Deposit To"
                          options={toOptions(DEPOSIT_ACCOUNTS)}
                          value={draft.depositTo}
                          onChange={(v) => patchDraft({ depositTo: v })}
                        />
                      </PreferenceRow>
                    </Stack>
                  </Surface>
                ) : null}
              </Stack>
            ) : null}
            <Checkbox
              label="Create a package"
              selection={draft.createPackage ? 'checked' : 'unchecked'}
              onSelectionChange={(s) => patchDraft({ createPackage: s === 'checked' })}
            />
            <Checkbox
              label="Create a shipment"
              selection={draft.createShipment ? 'checked' : 'unchecked'}
              onSelectionChange={(s) => patchDraft({ createShipment: s === 'checked' })}
            />
          </Stack>
          {draft.createShipment ? (
            <Surface tone="sunken" pad={8} radius="md">
              <Stack gap={6}>
                <Text size="overline" tone="secondary">Shipment preference</Text>
                <PreferenceRow label="Carrier" required>
                  <Select
                    ariaLabel="Carrier"
                    options={toOptions(CARRIERS)}
                    value={draft.carrier}
                    onChange={(v) => patchDraft({ carrier: v })}
                  />
                </PreferenceRow>
                <PreferenceRow label="Status">
                  <Select
                    ariaLabel="Status"
                    options={toOptions(SHIPMENT_STATUSES)}
                    value={draft.status}
                    onChange={(v) => patchDraft({ status: v })}
                  />
                </PreferenceRow>
              </Stack>
            </Surface>
          ) : null}
        </Stack>
      ) : null}
    </Modal>
  );

  /* ── version 2: submodule selection → one row per layout ───────────────── */
  const setV2Row = (kind: MappingTarget, id: string, patch: Partial<LayoutMappingRow>) =>
    setV2Rows((all) => ({ ...all, [kind]: all[kind].map((r) => (r.id === id ? { ...r, ...patch } : r)) }));

  const V2 = {
    invoice: {
      heading: copy.heading,
      noun: 'invoice',
      submodules: INVOICE_SUBMODULES,
      statuses: CYCLE_STATUSES,
    },
    'sales-order': {
      heading: 'Submodule mapping for Create Sales Order',
      noun: 'sales order',
      submodules: SOURCE_SUBMODULES['sales-order'],
      statuses: SALES_ORDER_STATUSES,
    },
  } as const;

  const v2Table = (kind: MappingTarget) => {
    const t = V2[kind];
    const data = v2Rows[kind];
    const unmapped = data.filter((r) => !r.target || !r.targetLayout).length;
    const set = (id: string, patch: Partial<LayoutMappingRow>) => setV2Row(kind, id, patch);
    const columns: TableColumn<LayoutMappingRow>[] = [
      {
        id: 'source',
        header: copy.sourceHeader,
        merge: true,
        cell: (row) => <Text weight="medium">{row.source}</Text>,
      },
      { id: 'sourceLayout', header: 'Layout', cell: (row) => <Text>{row.sourceLayout}</Text> },
      {
        id: 'target',
        header: 'Convert to submodule',
        cell: (row) => (
          <Inline align="center" gap={6} className="py-4">
            <Icon name="arrow-right" tone="muted" />
            <Select
              ariaLabel={`${row.source} ${row.sourceLayout} converts to`}
              placeholder={`Select ${t.noun} submodule`}
              options={toOptions([...t.submodules])}
              value={row.target}
              onChange={(v) => set(row.id, { target: v, targetLayout: '' })}
            />
          </Inline>
        ),
      },
      {
        id: 'targetLayout',
        header: 'Destination layout',
        cell: (row) => (
          <Select
            ariaLabel={`Destination layout for ${row.source} ${row.sourceLayout}`}
            placeholder={row.target ? 'Select layout' : 'Pick a submodule first'}
            disabled={!row.target}
            options={toOptions(row.target ? layoutsOf(row.target) : [])}
            value={row.targetLayout}
            onChange={(v) => set(row.id, { targetLayout: v })}
          />
        ),
      },
      {
        id: 'rule',
        header: module === 'quote' ? 'Status' : 'Rule',
        cell: (row) => {
          const rule = rules.find((r) => r.id === row.rule);
          return (
            <Stack gap={0} className="py-4">
              {module === 'quote' ? (
                <Select
                  ariaLabel={`Status of the ${t.noun} created`}
                  placeholder="Select status"
                  options={toOptions([...t.statuses])}
                  value={row.rule}
                  onChange={(v) => set(row.id, { rule: v })}
                />
              ) : (
                <Select
                  ariaLabel="Rule"
                  placeholder="Select rule"
                  options={ruleOptions}
                  value={row.rule}
                  onChange={(v) => (v === MANAGE_RULES ? setManaging(true) : set(row.id, { rule: v }))}
                />
              )}
              {line(module === 'sales-order' && rule ? <Text size="body-sm" tone="secondary">{actionsOf(rule)}</Text> : undefined)}
            </Stack>
          );
        },
      },
    ];
    return (
      <Stack key={kind} gap={6}>
        <Stack gap={2}>
          <Text as="h2" size="heading" weight="regular">{t.heading}</Text>
          <Text size="body-sm" tone="secondary">
            Every {copy.sourceHeader.toLowerCase()} is listed by layout. Choose the destination submodule and layout each one is converted to.
          </Text>
        </Stack>
        <Surface pad={0} radius="card" border="default" className="overflow-hidden">
          <Table caption={`${copy.sourceHeader} layouts to ${t.noun}`} columns={columns} rows={data} rowKey={(r) => r.id} rowGroup={(r) => r.source} placement="page" />
          {unmapped > 0 ? (
            <Inline align="center" justify="end" className="px-10 py-6 border-t border-border-divider">
              <Text size="body" tone="danger">
                {unmapped} layout{unmapped === 1 ? ' is' : 's are'} not mapped to a destination layout.
              </Text>
            </Inline>
          ) : null}
        </Surface>
      </Stack>
    );
  };

  const mappingV2 = <Stack gap={10}>{TARGETS.map(v2Table)}</Stack>;

  /* ── Preferences tab — Quotes: the full-page preference list ───────────── */
  const check = (id: keyof typeof prefs, label: string, description?: string) => (
    <Checkbox
      label={label}
      description={description}
      selection={prefs[id] ? 'checked' : 'unchecked'}
      onSelectionChange={(sel) => setPrefs((p) => ({ ...p, [id]: sel === 'checked' }))}
    />
  );

  const preferences = module === 'quote' ? (
    <Stack gap={8} className="px-10 pt-10 pb-10 max-w-feature-intro">
      <Stack gap={5}>
        {check('editAccepted', 'Allow editing of accepted quotes')}
      </Stack>

      <Section>
        {check('publicAccept', 'Allow customers to accept or decline the quotes via platforms like Whatsapp, and public link')}
      </Section>

      <Section>
        <Stack gap={2}>
          <Inline align="center" justify="between" gap={8}>
            <Text as="h3" size="body" weight="semibold">Automate accepted quotes to invoices conversion</Text>
            <Toggle label="Automate accepted quotes to invoices conversion" labelHidden checked={autoOn} onCheckedChange={setAutoOn} />
          </Inline>
          <Text size="body-sm" tone="secondary" className="max-w-feature-intro">
            Configure a Quote cycle where you can automatically create the set transaction in the specified status, applicable to your business case, you can also modify this cycle at each quote level
          </Text>
        </Stack>
        {autoOn ? (
          <Text size="body-sm" tone="secondary">Choose the status for each quote submodule in the Conversion Cycle tab.</Text>
        ) : null}
        <Note>This preference cannot be modified as Progress Invoice is enabled for this organization.</Note>
      </Section>

      <Section>
        <Stack gap={2}>
          <Inline align="center" justify="between" gap={8}>
            <Inline align="center" gap={4}>
              <Text as="h3" size="body" weight="semibold">Progress Invoice</Text>
              <Button emphasis="tertiary" size="sm">Learn More</Button>
            </Inline>
            <Toggle label="Progress Invoice" labelHidden checked={progressInvoice} onCheckedChange={setProgressInvoice} />
          </Inline>
          <Text size="body-sm" tone="secondary">
            Enable this option to projects your customers periodically based on the progress. Once enabled, users can create progress invoices from a quote.
          </Text>
        </Stack>
      </Section>

      <Section title="Zero-Value Line Items">
        {check(
          'hideZero', 'Hide zero-value line items',
          "Choose whether you want to hide zero-value line items in a quote's PDF and the Customer Portal. They will still be visible while editing a quote. This setting will not apply to quotes whose total is zero.",
        )}
      </Section>

      <Section title="Select the fields in a quote that you'd like to retain when you convert it into a sales order or invoice.">
        {check('retainNotes', 'Customer Notes')}
        {check('retainTerms', 'Terms & Conditions')}
        {check('retainAddress', 'Address')}
      </Section>

      <Section title="Terms & Conditions">
        <Textarea
          aria-label="Terms & Conditions"
          rows={6}
          value={prefs.terms}
          onChange={(e) => setPrefs((p) => ({ ...p, terms: e.target.value }))}
        />
      </Section>

      <Section title="Customer Notes">
        <Textarea
          aria-label="Customer Notes"
          rows={6}
          value={prefs.notes}
          onChange={(e) => setPrefs((p) => ({ ...p, notes: e.target.value }))}
        />
      </Section>

      <Divider />
      <Inline gap={4}>
        <Button onClick={() => toast.success('Preferences saved.')}>Save</Button>
      </Inline>
    </Stack>
  ) : (
    <Stack gap={8} className="px-10 pt-10 pb-10">
      <Text tone="secondary">Sales order preferences are configured under the Sales Order Cycle and Conversion Cycle tabs.</Text>
    </Stack>
  );

  /* ── Conversion Cycle tab — the submodule mapping, split out of Preferences ── */
  const conversion = (
    <Stack gap={10} className="px-10 pt-6 pb-10">
      <FloatingDock label="Mapping view">
        <Segmented
          label="Mapping view"
          size="sm"
          options={[{ value: 'v1', label: 'Version 1' }, { value: 'v2', label: 'Version 2 · By layout' }]}
          value={version}
          onChange={setVersion}
        />
      </FloatingDock>
      {version === 'v1' ? mapping : mappingV2}
      <Inline gap={4}>
        <Button onClick={() => toast.success('Conversion cycle saved.')}>Save</Button>
        <Button emphasis="secondary" onClick={() => {
          setRows(module === 'quote' ? QUOTE_ROWS : SALES_ORDER_ROWS);
          setV2Rows({ invoice: allV2Rows(), 'sales-order': allV2Rows() });
        }}>Cancel</Button>
      </Inline>
    </Stack>
  );

  /* ── Sales Order Cycle tab (behind the Configure Rule modal in 18:429) ──── */
  const cycle = (
    <Stack gap={8} className="px-10 pt-10 pb-10">
      <Text>Configure sales order cycle preference for manual sales orders.</Text>
      <Stack gap={6}>
        {rules.map(ruleCard)}
      </Stack>
      <Surface tone="sunken" pad={10} radius="card">
        <Inline align="center" justify="between" gap={8}>
          <Stack gap={2}>
            <Text as="h2" size="heading" weight="regular">Create sales order cycle rules for marketplace orders</Text>
            <Text size="body-sm" tone="secondary">
              Create sales order cycle rules for different marketplaces. The cycle runs automatically after an order is received from a marketplace.
            </Text>
          </Stack>
          <Button icon="plus" onClick={openNewRule}>New Rule</Button>
        </Inline>
      </Surface>
      <Inline align="start" gap={4}>
        <Icon name="info" tone="primary" />
        <Stack gap={2}>
          <Text weight="semibold">Note:</Text>
          <Text>You have to execute the sales order cycle from the sales order, not from a linked transaction.</Text>
          <Text>The custom fields in transactions will be left empty.</Text>
          <Text>Sales orders containing serial number or batch tracked items need their tracking details entered manually.</Text>
          <Text>Disable any functions that might interfere with automating the sales order cycle.</Text>
        </Stack>
      </Inline>
    </Stack>
  );

  const placeholder = (
    <Stack gap={4} className="px-10 pt-10">
      <Text tone="secondary">
        {tabs.find((t) => t.id === tab)?.label} is not part of the submodule mapping flow and has not been built yet.
      </Text>
    </Stack>
  );

  return (
    <>
      <Stack gap={0}>
        <Inline align="center" justify="between" gap={8} className="px-10 pt-10 pb-6">
          <Text as="h1" size="heading" weight="medium">{copy.title}</Text>
        </Inline>
        <Tabs size="sm" labels="quiet" label={`${copy.title} settings`} items={tabs} value={tab} onChange={setTab} inset="bleed">
          {tab === 'preferences' ? preferences
            : tab === 'sales-order-cycle' ? cycle
              : tab === 'conversion-cycle' ? conversion
                : placeholder}
        </Tabs>
      </Stack>
      {manageRules}
      {configureRule}
    </>
  );
}
