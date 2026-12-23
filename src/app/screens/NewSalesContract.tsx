import { useState } from 'react';
import {
  Banner, Button, Checkbox, CreatePage, FormRow, FormSection, Inline, InputField, PageHeader, ProductTable, Select,
  SplitButton, Stack, Text, Textarea, Upload, useToast,
} from '@canon';
import type { UploadFile } from '@canon';
import { ITEMS } from '../data/items';
import { ME } from '../data/invoices';
import { PAYMENT_TERMS } from '../data/customers';
import { SC_COPY as C, SC_CURRENCIES, SC_ERRORS as E, SC_LOCATIONS } from '../data/salescontracts';
import type { SalesContract } from '../data/salescontracts';
import { CUSTOMER_OPTIONS, customerOf } from './useSales';
import { blankContractItem, contractColumns, contractItemsFrom, contractRowMenu, contractRows } from './contractGrid';
import type { ContractPick } from './contractGrid';

/**
 * SALES → SALES CONTRACTS → NEW / EDIT / CLONE — Books' contract form
 * (zohobooks_web templates/salescontracts/new.hbs, models/salescontract.ts
 * `validate`, controllers/salescontracts/new.ts `secondButton`), in the ZF
 * canon's own creation page (CLAUDE.md "Every line-item table is the same
 * table"):
 *  · `PageHeader type="create"` over a `CreatePage` with the Save row pinned;
 *  · Basic Details as one `FormSection` — Contract Name, Contract# (auto-number
 *    cog), Customer Name, Currency, Total Amount on the left; Contract Duration
 *    (Start, End, Never Expires), Payment Terms, Renewal Reminder and Location
 *    on the right;
 *  · Internal Notes beside the contract document (`Upload`);
 *  · the contract's items as a `ProductTable` — one row per price range, so a
 *    Volume Pricing item is several rows (Insert New Row on one adds a range);
 *  · Save and Submit ▾ (Save and Approve — this org's user is the approver),
 *    Save as Draft, Cancel; Books' validation on the rows and above the table.
 */

export type ContractSaveAction = 'draft' | 'submit' | 'approve';

export interface SalesContractFormProps {
  /** The contract being edited. */
  initial?: SalesContract;
  /** Fields to start a new contract from (Clone). */
  seed?: Partial<SalesContract>;
  number: string;
  onCancel: () => void;
  onSave: (contract: SalesContract, action: ContractSaveAction) => void;
}

/** The contract document box — one `Upload`, files kept on the form. */
export function ContractDocument({ files, onChange, title, hint }: {
  files: UploadFile[];
  onChange: (next: UploadFile[]) => void;
  title: string;
  hint: string;
}) {
  return (
    <Upload
      size="compact"
      title={title}
      hint={hint}
      maxSize={25 * 1024 * 1024}
      files={files}
      onAdd={(added) => onChange([...files, ...added.map((f, i) => ({
        id: `${f.name}-${files.length + i}`, name: f.name, size: f.size, state: 'complete' as const,
        kind: f.name.split('.').pop()?.toUpperCase(),
      }))])}
      onRemove={(id) => onChange(files.filter((f) => f.id !== id))}
      onRetry={() => {}}
      onCancel={(id) => onChange(files.filter((f) => f.id !== id))}
    />
  );
}

/* ── the form ───────────────────────────────────────────────────────────── */

const pickSales: ContractPick = (id) => {
  const it = ITEMS.find((x) => x.id === id);
  return it ? { unit: it.unit, description: it.description, price: (it.rate ?? 0).toFixed(2) } : {};
};
const isDate = (d: string) => /^\d{2}\/\d{2}\/\d{4}$/.test(d.trim());

export function SalesContractForm({ initial, seed, number, onCancel, onSave }: SalesContractFormProps) {
  const toast = useToast();
  const [c, setC] = useState<SalesContract>(() => initial ?? {
    id: '', number, title: '', customerId: '', currency: 'INR', total: '', startDate: '', endDate: '', neverExpires: false,
    paymentTerms: 'due_on_receipt', reminder: '', location: 'Head Office', notes: '', items: [blankContractItem()],
    status: 'draft', terminationReason: '', owner: ME, logs: [], invoiceIds: [],
    ...seed,
  });
  const [errors, setErrors] = useState<string[]>([]);
  const [files, setFiles] = useState<UploadFile[]>([]);
  const set = (patch: Partial<SalesContract>) => setC((cur) => ({ ...cur, ...patch }));
  const isEdit = Boolean(initial);
  const pending = initial?.status === 'pending_approval';
  const title = isEdit ? C.editTitle : seed ? C.cloneTitle : C.newTitle;
  const err = (e: string) => (errors.includes(e) ? e : undefined);
  //  An item the contract already uses stays pickable even once it is inactive.
  const itemOptions = ITEMS.filter((it) => it.sellable && (it.active || c.items.some((x) => x.itemId === it.id)))
    .map((it) => ({ value: it.id, label: it.name }));

  const save = (action: ContractSaveAction) => {
    const e: string[] = [];
    if (!c.number.trim()) e.push(E.number);
    if (!c.title.trim()) e.push(E.name);
    if (!c.customerId) e.push(E.customer);
    if (!isDate(c.startDate)) e.push(E.start);
    if (!c.neverExpires && !isDate(c.endDate)) e.push(E.end);
    if (c.reminder.trim() && !(Number(c.reminder) >= 1 && Number(c.reminder) <= 90)) e.push(E.reminder);
    //  Books validates only the rows that have something in them (`getNonEmptyLineItems`).
    const used = c.items.filter((it) => it.itemId || it.tiers.some((t) => t.price.trim()));
    if (used.some((it) => !it.itemId)) e.push(E.item);
    if (used.some((it) => it.tiers.some((t) => !t.price.trim()))) e.push(E.price);
    setErrors(e);
    if (e.length) return;
    onSave({ ...c, items: used, endDate: c.neverExpires ? '' : c.endDate }, action);
  };

  //  Save FIRST — §7.1: the primary action leads the row.
  const footer = pending ? (
    <>
      <Button onClick={() => save('approve')}>{C.saveApprove}</Button>
      <Button emphasis="secondary" onClick={() => save('draft')}>{C.save}</Button>
      <Button emphasis="secondary" onClick={onCancel}>{C.cancel}</Button>
    </>
  ) : isEdit ? (
    <>
      <Button onClick={() => save('draft')}>{C.save}</Button>
      <SplitButton emphasis="secondary" size="md" onSelect={() => save('submit')}
        entries={[{ id: 'approve', label: C.saveApprove, onSelect: () => save('approve') }]}>
        {C.saveSubmit}
      </SplitButton>
      <Button emphasis="secondary" onClick={onCancel}>{C.cancel}</Button>
    </>
  ) : (
    <>
      <SplitButton emphasis="primary" size="md" onSelect={() => save('submit')}
        entries={[{ id: 'approve', label: C.saveApprove, onSelect: () => save('approve') }]}>
        {C.saveSubmit}
      </SplitButton>
      <Button emphasis="secondary" onClick={() => save('draft')}>{C.saveDraft}</Button>
      <Button emphasis="secondary" onClick={onCancel}>{C.cancel}</Button>
    </>
  );

  const itemErrors = errors.filter((e) => e === E.item || e === E.price);

  return (
    <>
      <PageHeader type="create" title={title}
        actions={[{ id: 'close', label: 'Close', icon: 'close', onSelect: onCancel }]} />

      <CreatePage reserveEndLane footer={footer}>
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
                  {({ id }) => <Select id={id} options={PAYMENT_TERMS} value={c.paymentTerms} onChange={(v) => set({ paymentTerms: v })} />}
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
            <FormRow label={C.customerName} required error={err(E.customer)}>
              {({ id, required, error, describedBy }) => (
                <Select id={id} required={required} error={error} ariaDescribedBy={describedBy}
                  placeholder={C.selectCustomer} options={CUSTOMER_OPTIONS} value={c.customerId}
                  onChange={(v) => set({ customerId: v, paymentTerms: customerOf(v)?.paymentTerms || c.paymentTerms })} />
              )}
            </FormRow>
            <FormRow label={C.currency} required>
              {({ id, required }) => (
                <Select id={id} required={required} options={SC_CURRENCIES} value={c.currency} onChange={(v) => set({ currency: v })} />
              )}
            </FormRow>
            <FormRow label={C.totalAmount}>
              {({ id }) => (
                <InputField id={id} format="decimal" suffix={c.currency} placeholder="0.00"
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
              const items = contractItemsFrom(next, c.items, pickSales);
              set({ items: items.length ? items : [blankContractItem()] });
            }}
            onAddRow={() => set({ items: [...c.items, blankContractItem()] })}
            onAddRows={(n) => set({ items: [...c.items, ...Array.from({ length: n }, () => blankContractItem())] })}
            onRowMenu={(id, action) => set({ items: contractRowMenu(c.items, id, action, 'ci') })}
          />
        </Stack>
      </CreatePage>
    </>
  );
}
