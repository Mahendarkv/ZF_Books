import { useState } from 'react';
import {
  Banner, Button, Checkbox, CreatePage, FormRow, FormSection, Inline, InputField, PageHeader, ProductTable, Select,
  Stack, Text, Textarea, useToast,
} from '@canon';
import type { UploadFile } from '@canon';
import { ITEMS } from '../data/items';
import { PAYMENT_TERMS } from '../data/customers';
import { SC_CURRENCIES, SC_LOCATIONS } from '../data/salescontracts';
import { PC_COPY as C, PC_ERRORS as E } from '../data/purchaseagreements';
import type { PurchaseContract } from '../data/purchaseagreements';
import { VENDOR_OPTIONS, vendorOf } from './usePayables';
import { ContractDocument } from './NewSalesContract';
import { blankContractItem, contractColumns, contractItemsFrom, contractRowMenu, contractRows } from './contractGrid';
import type { ContractPick } from './contractGrid';

/**
 * PURCHASES → PURCHASE CONTRACTS → NEW / EDIT — Books' purchase contract form
 * (zohobooks_web templates/purchasecontracts/new.hbs,
 * controllers/purchasecontracts/new.ts, components/common/contracts/*), the twin
 * of the sales contract form, in the ZF canon's own creation page:
 *  · `PageHeader type="create"` over a `CreatePage` with the Save row pinned;
 *  · Basic Details as one `FormSection` — Contract Name, Purchase Contract#
 *    (auto-number cog), Reference Number, Vendor Name, Currency, Contract Value
 *    on the left; Contract Duration (Start, End, Never Expires), Payment Terms,
 *    Renewal Reminder and Location on the right;
 *  · Internal Notes beside the contract document (`Upload`);
 *  · Contract Items — the same `ProductTable` grid as the sales contract, over
 *    the org's purchasable items, priced at their purchase rate;
 *  · Save as Published (approvals are off for this org), Save as Draft (Save
 *    when editing), Cancel; Books' validation on the rows and above the table.
 */

export interface PurchaseContractFormProps {
  /** The contract being edited. */
  initial?: PurchaseContract;
  number: string;
  onCancel: () => void;
  onSave: (contract: PurchaseContract, publish: boolean) => void;
}

const isDate = (d: string) => /^\d{2}\/\d{2}\/\d{4}$/.test(d.trim());
const pickPurchase: ContractPick = (id) => {
  const it = ITEMS.find((x) => x.id === id);
  return it ? { unit: it.unit, description: it.purchaseDescription || it.description, price: (it.purchaseRate ?? 0).toFixed(2) } : {};
};

export function PurchaseContractForm({ initial, number, onCancel, onSave }: PurchaseContractFormProps) {
  const toast = useToast();
  const [c, setC] = useState<PurchaseContract>(() => initial ?? {
    id: '', number, title: '', reference: '', vendorId: '', currency: 'INR', total: '', startDate: '', endDate: '',
    neverExpires: false, paymentTerms: 'due_on_receipt', reminder: '', location: 'Head Office', notes: '',
    items: [blankContractItem('pci')], status: 'draft', reason: '', owner: 'Jenner Dopeson', logs: [],
  });
  const [errors, setErrors] = useState<string[]>([]);
  const [files, setFiles] = useState<UploadFile[]>([]);
  const set = (patch: Partial<PurchaseContract>) => setC((cur) => ({ ...cur, ...patch }));
  const isEdit = Boolean(initial);
  const err = (e: string) => (errors.includes(e) ? e : undefined);
  const itemOptions = ITEMS.filter((it) => it.purchasable && (it.active || c.items.some((x) => x.itemId === it.id)))
    .map((it) => ({ value: it.id, label: it.name }));

  const save = (publish: boolean) => {
    const e: string[] = [];
    if (!c.number.trim()) e.push(E.number);
    if (!c.title.trim()) e.push(E.name);
    if (!c.vendorId) e.push(E.vendor);
    if (!isDate(c.startDate)) e.push(E.start);
    if (!c.neverExpires && !isDate(c.endDate)) e.push(E.end);
    if (c.reminder.trim() && !(Number(c.reminder) >= 1 && Number(c.reminder) <= 90)) e.push(E.reminder);
    //  Books validates only the rows that have something in them (`getNonEmptyLineItems`).
    const used = c.items.filter((it) => it.itemId || it.tiers.some((t) => t.price.trim()));
    if (used.some((it) => !it.itemId)) e.push(E.item);
    if (used.some((it) => it.tiers.some((t) => !t.price.trim()))) e.push(E.price);
    setErrors(e);
    if (e.length) return;
    onSave({ ...c, items: used, endDate: c.neverExpires ? '' : c.endDate }, publish);
  };

  const itemErrors = errors.filter((e) => e === E.item || e === E.price);

  return (
    <>
      <PageHeader type="create" title={isEdit ? C.editTitle : C.newTitle}
        actions={[{ id: 'close', label: 'Close', icon: 'close', onSelect: onCancel }]} />

      <CreatePage
        reserveEndLane
        footer={(
          <>
            {/* Save FIRST — §7.1. */}
            <Button onClick={() => save(true)}>{C.savePublished}</Button>
            <Button emphasis="secondary" onClick={() => save(false)}>{isEdit ? C.save : C.saveDraft}</Button>
            <Button emphasis="secondary" onClick={onCancel}>{C.cancel}</Button>
          </>
        )}
      >
        <Stack gap={0}>
          <FormSection
            dividerGap="tight"
            trailing={(
              <>
                <FormRow label={C.contractStart} required error={err(E.start)}>
                  {({ id, required, error, describedBy }) => (
                    <InputField id={id} required={required} aria-required={required || undefined} error={error}
                      aria-describedby={describedBy} format="date" placeholder={C.startDate}
                      value={c.startDate} onChange={(e) => set({ startDate: e.target.value })} />
                  )}
                </FormRow>
                <FormRow label={C.contractEnd} required={!c.neverExpires} error={err(E.end)}>
                  {({ id, required, error, describedBy }) => (
                    <Stack gap={4}>
                      <InputField id={id} required={required} aria-required={required || undefined} error={error}
                        aria-describedby={describedBy} format="date" placeholder={C.endDate} disabled={c.neverExpires}
                        value={c.neverExpires ? '' : c.endDate} onChange={(e) => set({ endDate: e.target.value })} />
                      <Checkbox label={C.neverExpires} selection={c.neverExpires ? 'checked' : 'unchecked'}
                        onSelectionChange={(s) => set({ neverExpires: s === 'checked' })} />
                    </Stack>
                  )}
                </FormRow>
                <FormRow label={C.paymentTerms}>
                  {({ id }) => (
                    <Select id={id} placeholder={C.termsPlaceholder} options={PAYMENT_TERMS} value={c.paymentTerms}
                      onChange={(v) => set({ paymentTerms: v })} />
                  )}
                </FormRow>
                <FormRow label={C.reminder} error={err(E.reminder)}>
                  {({ id, error, describedBy }) => (
                    <Stack gap={2}>
                      <InputField id={id} error={error} aria-describedby={describedBy} format="numeric" suffix={C.days}
                        value={c.reminder} onChange={(e) => set({ reminder: e.target.value })} />
                      <Text size="body-sm" tone="secondary">{C.reminderHelp}</Text>
                    </Stack>
                  )}
                </FormRow>
                <FormRow label={C.location}>
                  {({ id }) => <Select id={id} options={SC_LOCATIONS} value={c.location} onChange={(v) => set({ location: v })} />}
                </FormRow>
              </>
            )}
          >
            <FormRow label={C.contractName} required error={err(E.name)}>
              {({ id, required, error, describedBy }) => (
                <InputField id={id} required={required} aria-required={required || undefined} error={error}
                  aria-describedby={describedBy} placeholder={C.namePlaceholder}
                  value={c.title} onChange={(e) => set({ title: e.target.value })} />
              )}
            </FormRow>
            <FormRow label={C.contractNo} required error={err(E.number)}>
              {({ id, required, error, describedBy }) => (
                <Inline gap={2} align="center">
                  <InputField id={id} required={required} aria-required={required || undefined} error={error}
                    aria-describedby={describedBy} placeholder={C.noPlaceholder}
                    value={c.number} onChange={(e) => set({ number: e.target.value })} />
                  <Button emphasis="tertiary" intent="neutral" icon="settings" label="Configure contract number preferences"
                    onClick={() => toast.info(C.autoNumber)} />
                </Inline>
              )}
            </FormRow>
            <FormRow label={C.reference}>
              {({ id }) => (
                <InputField id={id} placeholder={C.refPlaceholder} value={c.reference}
                  onChange={(e) => set({ reference: e.target.value })} />
              )}
            </FormRow>
            <FormRow label={C.vendorName} required error={err(E.vendor)}>
              {({ id, required, error, describedBy }) => (
                <Select id={id} required={required} error={error} ariaDescribedBy={describedBy}
                  placeholder={C.selectVendor} options={VENDOR_OPTIONS} value={c.vendorId}
                  onChange={(v) => set({ vendorId: v, paymentTerms: vendorOf(v)?.paymentTerms || c.paymentTerms })} />
              )}
            </FormRow>
            <FormRow label={C.currency} required>
              {({ id, required }) => (
                <Select id={id} required={required} options={SC_CURRENCIES} value={c.currency} onChange={(v) => set({ currency: v })} />
              )}
            </FormRow>
            <FormRow label={C.contractValue}>
              {({ id }) => (
                <InputField id={id} format="decimal" suffix={c.currency} placeholder={C.valuePlaceholder}
                  value={c.total} onChange={(e) => set({ total: e.target.value })} />
              )}
            </FormRow>
          </FormSection>

          <FormSection
            dividerGap="tight"
            trailing={(
              <FormRow label={C.contractDocument}>
                {() => <ContractDocument files={files} onChange={setFiles} title={C.dropTitle} hint={C.maxSize} />}
              </FormRow>
            )}
          >
            <FormRow label={C.internalNotes}>
              {({ id }) => (
                <Textarea id={id} rows={3} placeholder={C.notesPlaceholder} value={c.notes}
                  onChange={(e) => set({ notes: e.target.value })} />
              )}
            </FormRow>
          </FormSection>

          {itemErrors.length ? (
            <Stack gap={0} className="pb-8">
              <Banner tone="danger">
                <Stack gap={1}>{itemErrors.map((e) => <Text key={e} as="span" size="body" tone="inherit">{e}</Text>)}</Stack>
              </Banner>
            </Stack>
          ) : null}
          <ProductTable
            title={C.itemDetails}
            columns={contractColumns(itemOptions)}
            rows={contractRows(c.items)}
            onRowsChange={(next) => {
              const items = contractItemsFrom(next, c.items, pickPurchase);
              set({ items: items.length ? items : [blankContractItem('pci')] });
            }}
            onAddRow={() => set({ items: [...c.items, blankContractItem('pci')] })}
            onAddRows={(n) => set({ items: [...c.items, ...Array.from({ length: n }, () => blankContractItem('pci'))] })}
            onRowMenu={(id, action) => set({ items: contractRowMenu(c.items, id, action, 'pci') })}
          />
        </Stack>
      </CreatePage>
    </>
  );
}
