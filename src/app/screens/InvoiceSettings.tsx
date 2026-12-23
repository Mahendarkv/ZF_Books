import { useState } from 'react';
import type { ReactNode } from 'react';
import {
  Button, Checkbox, Divider, Field, Inline, PrefAlert, RadioGroup, SidePanel, Stack, StatusBadge,
  Table, Tabs, Text, Textarea, Toggle, useToast,
} from '@canon';
import type { TableColumn } from '@canon';
import {
  INVOICE_FIELDS, INVOICE_TABS, PREF_DEFAULTS, SUB_MODULES,
} from '../data/invoice-settings';
import type { InvoiceField, InvoicePrefs, SubModule } from '../data/invoice-settings';
import {
  DeleteSubModal, NextStepsModal, SubModuleFormModal, SubModuleOverview, SubModulesHeaderActions, SubModulesTab,
} from './SubModules';
import type { SubActions, SubFormValues } from './SubModules';

/**
 * SETTINGS › SALES › INVOICES — module and sub-module preferences.
 * Source: Catalyst "Submodule UX V2 · Zoho ERP" (round 13) — Settings › Invoices
 * › Preferences, the Preferences drawer, and the sub-module Overview's note.
 *
 * ── ONE SET OF PREFERENCES ───────────────────────────────────────────────────
 * Invoices and its sub-modules share the same preferences, so there is exactly
 * one `prefs` value here. The Preferences TAB (the full set) and the DRAWER (the
 * subset the form header's settings button opens) both read and write it, and
 * the drawer says so in its note.
 *
 * Like AiIntegration and SubmoduleMapping, the page owns its title and tab strip
 * (`body="bleed"` in Settings.tsx), so every panel carries its own padding.
 */

const NOTE_TAB = 'These preferences apply to all invoices, including those created in sub-modules.';

type Patch = <K extends keyof InvoicePrefs>(key: K, value: InvoicePrefs[K]) => void;

/** A titled group of preferences — the prototype's `pf-sec`. */
function Section({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <Stack gap={5}>
      <Divider />
      {title ? <Text as="h3" size="body" weight="semibold">{title}</Text> : null}
      <Stack gap={5}>{children}</Stack>
    </Stack>
  );
}

function Check({ id, label, prefs, set, description }: {
  id: 'editSent' | 'expRcpt' | 'payNotify' | 'payReceipt' | 'payThanks' | 'zeroHide';
  label: string; prefs: InvoicePrefs; set: Patch; description?: string;
}) {
  return (
    <Checkbox
      label={label}
      description={description}
      selection={prefs[id] ? 'checked' : 'unchecked'}
      onSelectionChange={(s) => set(id, s === 'checked')}
    />
  );
}

function Switch({ id, label, prefs, set, description }: {
  id: 'earlyDisc' | 'installments'; label: string; prefs: InvoicePrefs; set: Patch; description?: ReactNode;
}) {
  return (
    <Stack gap={2}>
      <Toggle label={label} checked={prefs[id]} onCheckedChange={(v) => set(id, v)} />
      {description ? <Text size="body-sm" tone="secondary">{description}</Text> : null}
    </Stack>
  );
}

/** Invoice QR Code — one switch for the whole section: title left, state + switch right. */
function QrSection({ prefs, set }: { prefs: InvoicePrefs; set: Patch }) {
  return (
    <Section>
      <Inline align="center" justify="between" gap={8}>
        <Text as="h3" size="body" weight="semibold">Invoice QR Code</Text>
        <Inline align="center" gap={4}>
          <Text size="body-sm" tone="secondary">{prefs.qr ? 'Enabled' : 'Disabled'}</Text>
          <Toggle label="Invoice QR Code" labelHidden checked={prefs.qr} onCheckedChange={(v) => set('qr', v)} />
        </Inline>
      </Inline>
      <Text size="body-sm" tone="secondary">
        Enable and configure the QR code you want to display on the PDF copy of an Invoice. Your customers can scan the QR code using their device to access the URL or other information that you configure.
      </Text>
    </Section>
  );
}

const ZERO_VALUE_HELP = 'Choose whether you want to hide zero-value line items in an invoice’s PDF and the Customer Portal. They will still be visible while editing an invoice. This setting will not apply to invoices whose total is zero.';
const TERMS_PLACEHOLDER = 'Enter the terms and conditions of your business to be displayed in your transaction';

/* ── Settings › Invoices › Preferences ──────────────────────────────────── */
function PreferencesTab({ saved, onSave }: { saved: InvoicePrefs; onSave: (p: InvoicePrefs) => void }) {
  const [draft, setDraft] = useState(saved);
  const set: Patch = (k, v) => setDraft((d) => ({ ...d, [k]: v }));

  return (
    <Stack gap={8} className="px-10 pt-10 pb-10">
      <PrefAlert><Text as="span" weight="semibold">Note:</Text> {NOTE_TAB}</PrefAlert>

      <Section>
        <Check id="editSent" label="Allow editing of Sent Invoice?" prefs={draft} set={set} />
        <Check id="expRcpt" label="Associate and display expense receipts in Invoice PDF" prefs={draft} set={set} />
      </Section>

      <Section title="Invoice Order Number">
        <RadioGroup
          label="Invoice Order Number"
          hideLabel
          layout="stacked"
          value={draft.orderNo}
          onChange={(v) => set('orderNo', v as InvoicePrefs['orderNo'])}
          options={[
            { value: 'so', label: 'Use Sales Order Number' },
            { value: 'soref', label: 'Use Sales Order Reference Number' },
          ]}
        />
      </Section>

      <Section title="Payments">
        <Check id="payNotify" label="Get notified when customers pay online" prefs={draft} set={set} />
        <Check id="payReceipt" label="Do you want to include the payment receipt along with the Thank You note?" prefs={draft} set={set} />
        <Check id="payThanks" label="Automate thank you note to customer on receipt of online payment" prefs={draft} set={set} />
      </Section>

      <QrSection prefs={draft} set={set} />

      <Section title="Zero-Value Line Items">
        <Check id="zeroHide" label="Hide zero-value line items" description={ZERO_VALUE_HELP} prefs={draft} set={set} />
      </Section>

      <Section title="Setup Fee Label">
        <Field
          label="Setup Fee Label"
          value={draft.setupFee}
          maxLength={40}
          onChange={(e) => set('setupFee', e.target.value)}
        />
        <Text size="body-sm" tone="secondary">The name of the setup fee line on invoices raised for subscriptions.</Text>
      </Section>

      <Section title="Terms & Conditions">
        <Textarea
          aria-label="Terms & Conditions"
          rows={4}
          placeholder={TERMS_PLACEHOLDER}
          value={draft.terms}
          onChange={(e) => set('terms', e.target.value)}
        />
      </Section>

      <Section title="Customer Notes">
        <Textarea
          aria-label="Customer Notes"
          rows={3}
          value={draft.notes}
          onChange={(e) => set('notes', e.target.value)}
        />
        <Text size="body-sm" tone="secondary">Shown on every new invoice. You can change it on the invoice.</Text>
      </Section>

      <Inline gap={4}>
        <Button onClick={() => onSave(draft)}>Save</Button>
      </Inline>
    </Stack>
  );
}

/* ── Settings › Invoices › Fields & Tables ──────────────────────────────── */
function FieldsTab() {
  const custom = INVOICE_FIELDS.filter((f) => !f.sys);
  const sys = INVOICE_FIELDS.filter((f) => f.sys);
  const columns: TableColumn<InvoiceField>[] = [
    { id: 'name', header: 'Field Name', cell: (f) => <Text>{f.label}{f.mandatory ? ' *' : ''}</Text> },
    { id: 'type', header: 'Data Type', cell: (f) => <Text tone="secondary">{f.type}</Text> },
    { id: 'mandatory', header: 'Mandatory', cell: (f) => <Text>{f.mandatory ? 'Yes' : 'No'}</Text> },
    { id: 'pdf', header: 'Show in All PDFs', cell: (f) => <Text>{f.sys ? 'Yes' : 'No'}</Text> },
    { id: 'status', header: 'Status', cell: () => <StatusBadge status="success">Active</StatusBadge> },
  ];
  return (
    <Stack gap={8} className="px-10 pt-10 pb-10">
      <Text as="h3" size="body" weight="semibold">Custom Fields · {custom.length}</Text>
      <Table caption="Invoice custom fields" columns={columns} rows={custom} rowKey={(f) => f.id} placement="card" />
      <Text as="h3" size="body" weight="semibold">System Fields · {sys.length}</Text>
      <Table caption="Invoice system fields" columns={columns} rows={sys} rowKey={(f) => f.id} placement="card" />
    </Stack>
  );
}

/* ── the Preferences drawer ─────────────────────────────────────────────── */
function PreferencesDrawer({ open, sub, saved, onSave, onClose, onAll }: {
  open: boolean; sub: SubModule | null; saved: InvoicePrefs;
  onSave: (p: InvoicePrefs) => void; onClose: () => void; onAll: () => void;
}) {
  //  Remounted per open (see the `key` at the call site) so a cancelled edit
  //  never leaks into the next one.
  const [draft, setDraft] = useState(saved);
  const [pane, setPane] = useState('prefs');
  const set: Patch = (k, v) => setDraft((d) => ({ ...d, [k]: v }));
  const custom = INVOICE_FIELDS.filter((f) => !f.sys);

  return (
    <SidePanel
      open={open}
      onClose={onClose}
      title="Preferences"
      footer={pane === 'prefs' ? (
        <>
          <Button onClick={() => onSave(draft)}>Save</Button>
          <Button emphasis="secondary" onClick={onClose}>Cancel</Button>
        </>
      ) : undefined}
    >
      <Tabs
        size="sm"
        labels="quiet"
        label="Preferences"
        items={[{ id: 'prefs', label: 'Preferences' }, { id: 'fields', label: 'Fields' }]}
        value={pane}
        onChange={setPane}
        inset="none"
      >
        {pane === 'prefs' ? (
          <Stack gap={8} className="pt-8">
            <Inline justify="end">
              <Button emphasis="tertiary" size="sm" onClick={onAll}>All Preferences</Button>
            </Inline>
            <PrefAlert>
              {sub
                ? <><Text as="span" weight="semibold">{sub.plural}</Text> use the Invoices preferences, so a change here applies to Invoices and every sub-module.</>
                : 'Invoices and its sub-modules share these preferences, so a change here applies to all of them.'}
            </PrefAlert>
            <Section>
              <Check id="expRcpt" label="Associate and display expense receipts in Invoice PDF" prefs={draft} set={set} />
            </Section>
            <Section title="Early Payment Discount">
              <Switch
                id="earlyDisc" label="Offer a discount for early payment" prefs={draft} set={set}
                description="Customers get a discount when they pay before the due date. Note: set the discount in each payment term."
              />
            </Section>
            <Section title="Installment Payments">
              <Switch id="installments" label="Allow payment in installments" prefs={draft} set={set} />
              <PrefAlert>Installments apply to invoices created after you turn this on. They can't be used in recurring invoices.</PrefAlert>
            </Section>
            <Section title="Payments">
              <Check id="payNotify" label="Get notified when customers pay online" prefs={draft} set={set} />
              <Check id="payReceipt" label="Include the payment receipt along with the Thank You note" prefs={draft} set={set} />
              <Check id="payThanks" label="Automate thank you note to customer on receipt of online payment" prefs={draft} set={set} />
            </Section>
            <QrSection prefs={draft} set={set} />
            <Section title="Zero-Value Line Items">
              <Check id="zeroHide" label="Hide zero-value line items" description={ZERO_VALUE_HELP} prefs={draft} set={set} />
            </Section>
            <Section title="Terms & Conditions">
              <Textarea
                aria-label="Terms & Conditions"
                rows={4}
                placeholder={TERMS_PLACEHOLDER}
                value={draft.terms}
                onChange={(e) => set('terms', e.target.value)}
              />
            </Section>
          </Stack>
        ) : (
          <Stack gap={6} className="pt-8">
            <PrefAlert>
              The custom fields <Text as="span" weight="semibold">this layout</Text> shows. Invoices and its sub-modules share them; each layout places its own.
            </PrefAlert>
            {custom.map((f) => (
              <Inline key={f.id} justify="between" gap={6}>
                <Text>{f.label}{f.mandatory ? ' *' : ''}</Text>
                <Text size="body-sm" tone="secondary">{f.type}</Text>
              </Inline>
            ))}
          </Stack>
        )}
      </Tabs>
    </SidePanel>
  );
}

/* ── the page ───────────────────────────────────────────────────────────── */
const TODAY = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

export function InvoiceSettings({ initialTab = 'preferences' }: { initialTab?: string } = {}) {
  const toast = useToast();
  const [tab, setTab] = useState(initialTab);
  const [prefs, setPrefs] = useState<InvoicePrefs>(PREF_DEFAULTS);
  const [subs, setSubs] = useState<SubModule[]>(SUB_MODULES);
  //  The open Overview, by id — an id and not the object, so edits to `subs`
  //  show in the Overview without a second copy to keep in step.
  const [subId, setSubId] = useState<string | null>(null);
  //  At most one sub-module dialog is open at a time.
  const [dialog, setDialog] = useState<
    | { kind: 'form'; edit: SubModule | null }
    | { kind: 'next'; id: string }
    | { kind: 'delete'; id: string }
    | null
  >(null);
  const [drawer, setDrawer] = useState(0);   // each open bumps it, remounting the drawer
  const [drawerOpen, setDrawerOpen] = useState(false);

  const sub = subs.find((s) => s.id === subId) ?? null;
  const dialogSub = dialog && dialog.kind !== 'form' ? subs.find((s) => s.id === dialog.id) ?? null : null;

  const openDrawer = () => { setDrawer((n) => n + 1); setDrawerOpen(true); };
  const savePage = (p: InvoicePrefs) => { setPrefs(p); toast.success('Preferences saved. Invoices and its sub-modules use them.'); };
  const saveDrawer = (p: InvoicePrefs) => {
    setPrefs(p);
    setDrawerOpen(false);
    toast.success(sub ? `Saved. ${sub.plural}, Invoices and the other sub-modules use them.` : 'Preferences saved for Invoices and its sub-modules');
  };

  /* ── sub-modules ── */
  const patchSub = (id: string, patch: Partial<SubModule>) =>
    setSubs((xs) => xs.map((s) => (s.id === id ? { ...s, ...patch } : s)));

  const saveForm = (v: SubFormValues) => {
    if (dialog?.kind !== 'form') return;
    if (dialog.edit) {
      patchSub(dialog.edit.id, v);
      setDialog(null);
      toast.success(`${v.name} updated`);
      return;
    }
    //  Saved now, as a DRAFT with a first layout of its own ("Layout 1"). The
    //  source then morphs into the layout builder (phase 6); until that is
    //  ported we land on the same "what to do next" dialog its first save opens.
    const id = `sm_${Date.now()}`;
    const created: SubModule = {
      id, ...v, status: 'draft', roles: [], created: TODAY,
      layouts: [{ id: `L_${id}`, name: 'Layout 1', status: 'draft', isDefault: true, assignedTo: '', updated: TODAY, by: 'Aswin' }],
    };
    setSubs((xs) => [...xs, created]);
    setDialog({ kind: 'next', id });
  };

  const actions: SubActions = {
    onOpen: (s) => setSubId(s.id),
    onEdit: (s) => setDialog({ kind: 'form', edit: s }),
    onToggleActive: (s) => {
      if (s.status === 'success') {
        patchSub(s.id, { status: 'inactive' });
        toast.success(`${s.name} is inactive. It's hidden from users until you activate it.`);
        return;
      }
      //  A module can only be active with at least one active layout to open.
      if (!s.layouts.some((l) => l.status === 'success')) {
        toast.error(`No layout is active, so ${s.name} can’t be enabled. Mark one of its layouts as active first.`);
        return;
      }
      patchSub(s.id, { status: 'success' });
      toast.success(s.status === 'draft' ? `${s.name} is active` : `${s.name} is active again.`);
    },
    onDelete: (s) => setDialog({ kind: 'delete', id: s.id }),
  };

  const deleteSub = () => {
    if (dialog?.kind !== 'delete' || !dialogSub) return;
    setSubs((xs) => xs.filter((s) => s.id !== dialogSub.id));
    if (subId === dialogSub.id) setSubId(null);
    setDialog(null);
    toast.success(`${dialogSub.name} deleted`);
  };

  const overview = tab === 'submodules' && sub;
  const newSub = () => setDialog({ kind: 'form', edit: null });

  return (
    <>
      <Stack gap={0}>
        {overview ? null : (
          <Inline align="center" justify="between" gap={8} className="px-10 pt-10 pb-6">
            <Text as="h1" size="heading" weight="medium">Invoices</Text>
            {tab === 'submodules' && subs.length ? <SubModulesHeaderActions onNew={newSub} /> : null}
          </Inline>
        )}
        {overview ? (
          <SubModuleOverview sub={sub} actions={actions} onBack={() => setSubId(null)} onPreferences={openDrawer} />
        ) : (
          <Tabs size="sm" labels="quiet" label="Invoices settings" items={INVOICE_TABS} value={tab} onChange={(t) => { setTab(t); setSubId(null); }} inset="bleed">
            {tab === 'preferences' ? <PreferencesTab key={JSON.stringify(prefs)} saved={prefs} onSave={savePage} />
              : tab === 'fields' ? <FieldsTab />
                : tab === 'submodules' ? <SubModulesTab subs={subs} actions={actions} onNew={newSub} />
                  : (
                    <Stack gap={4} className="px-10 pt-10">
                      <Text tone="secondary">Not part of this prototype. Try the Sub-Modules and Preferences tabs.</Text>
                    </Stack>
                  )}
          </Tabs>
        )}
      </Stack>

      {dialog?.kind === 'form' ? (
        <SubModuleFormModal
          key={dialog.edit?.id ?? 'new'}
          edit={dialog.edit}
          others={subs.filter((s) => s.id !== dialog.edit?.id)}
          onSave={saveForm}
          onClose={() => setDialog(null)}
        />
      ) : null}
      {dialog?.kind === 'next' && dialogSub ? <NextStepsModal sub={dialogSub} onClose={() => { setDialog(null); setTab('submodules'); setSubId(dialogSub.id); }} /> : null}
      {dialog?.kind === 'delete' && dialogSub ? <DeleteSubModal sub={dialogSub} onConfirm={deleteSub} onClose={() => setDialog(null)} /> : null}

      <PreferencesDrawer
        key={drawer}
        open={drawerOpen}
        sub={sub}
        saved={prefs}
        onSave={saveDrawer}
        onClose={() => setDrawerOpen(false)}
        onAll={() => { setDrawerOpen(false); setSubId(null); setTab('preferences'); }}
      />
    </>
  );
}
