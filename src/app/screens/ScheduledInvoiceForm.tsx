import { useState } from 'react';
import {
  Banner, Button, Checkbox, CreatePage, FormRow, FormSection, Inline, InputField, PageHeader, ProductTable, Select,
  Stack, Text, Textarea,
} from '@canon';
import type { ProductColumn, ProductRow, TotalRow } from '@canon';
import { ITEMS } from '../data/items';
import { INVOICE_COPY, ME, TODAY } from '../data/invoices';
import { PAYMENT_TERMS, PLACE_OPTIONS, gstTreatmentLabel } from '../data/customers';
import { SALESPEOPLE, TAX_OPTIONS, fmt2, lineTotal, taxFor } from '../data/sales-txn';
import type { TxnLine } from '../data/sales-txn';
import { CUSTOM_UNITS, FREQUENCIES, RI_COPY as R, RI_ERRORS as E, dateTime, isDdMmYyyy } from '../data/recurring';
import type { RecurringProfile } from '../data/recurring';
import { CUSTOMER_OPTIONS, customerOf, invoiceTotals } from './useSales';
import { addressLines, newLine } from './salesKit';

/**
 * SALES → SCHEDULED INVOICES → NEW / EDIT — Books' recurring invoice form
 * (zohobooks_web templates/recurringinvoices/new.hbs, controllers/recurringinvoices/new.js,
 * utils/common.js `repeat_def_freq` / `frequency_arr`), in the ZF canon's own
 * creation page (CLAUDE.md "Every line-item table is the same table"):
 *  · `PageHeader type="create"` over a `CreatePage` with Save / Cancel pinned;
 *  · the customer section — Customer Name, Place of Supply, GST Treatment, with
 *    the billing and shipping addresses beside them;
 *  · the profile section — Profile Name, Order Number, Repeat Every (Week …
 *    3 Years, or Custom: every N Day(s) / Week(s) / Month(s) / Year(s)), Payment
 *    Terms; Start On, Ends On · Never Expires, Salesperson, Subject;
 *  · the item table as a `ProductTable` with Sub Total, Discount (%), the taxes,
 *    Adjustment and Total in its totals card;
 *  · Customer Notes and Terms & Conditions.
 */

export interface ScheduledInvoiceFormProps {
  initial?: RecurringProfile;
  seed?: Partial<RecurringProfile>;
  onCancel: () => void;
  onSave: (profile: RecurringProfile) => void;
}

const ITEM_OPTIONS = ITEMS.filter((it) => it.sellable && it.active).map((it) => ({ value: it.id, label: it.name }));
const retax = (lines: TxnLine[], pos: string) => lines.map((l) => {
  const it = ITEMS.find((x) => x.id === l.itemId);
  return it && it.taxPreference === 'taxable' ? { ...l, tax: taxFor(pos, it.intraTax, it.interTax) } : l;
});

/** Books' item table: Item Details · Quantity · Rate · Discount (%) · Tax · Amount. */
const COLUMNS: ProductColumn[] = [
  {
    id: 'item', label: 'Item Details', kind: 'select', width: 280, min: 200, flex: true, required: true,
    options: ITEM_OPTIONS, placeholder: 'Type or click to select an item.',
  },
  { id: 'qty', label: 'Quantity', kind: 'input', width: 100, min: 80, format: 'decimal', required: true },
  { id: 'rate', label: 'Rate', kind: 'input', width: 110, min: 90, format: 'decimal' },
  { id: 'discount', label: 'Discount (%)', kind: 'input', width: 110, min: 90, format: 'decimal' },
  { id: 'tax', label: 'Tax', kind: 'select', width: 160, min: 120, options: TAX_OPTIONS, placeholder: 'Select a Tax' },
  { id: 'amount', label: 'Amount', kind: 'read-only', width: 120, min: 100, align: 'end' },
];

const toRows = (lines: TxnLine[]): ProductRow[] => lines.map((l) => ({
  id: l.key,
  kind: 'item',
  values: { item: l.itemId, qty: l.qty, rate: l.rate, discount: l.discount, tax: l.tax, amount: fmt2(lineTotal(l)) },
}));

export function ScheduledInvoiceForm({ initial, seed, onCancel, onSave }: ScheduledInvoiceFormProps) {
  const [p, setP] = useState<RecurringProfile>(() => initial ?? {
    id: '', name: '', customerId: '', placeOfSupply: 'TN', orderNumber: '', frequency: '1-weeks', customEvery: '1', customUnit: 'days',
    startDate: TODAY, endDate: '', neverExpires: true, paymentTerms: 'due_on_receipt', salesperson: '', subject: '',
    lines: [newLine()], discount: '0', adjustment: '0', withholding: { kind: 'TDS', tax: '' }, notes: 'Thanks for your business.',
    terms: '', status: 'active', lastInvoiceDate: '', preference: 'save_as_draft', childIds: [], manualIds: [], createdBy: ME,
    history: [],
    ...seed,
  });
  const [errors, setErrors] = useState<string[]>([]);
  const set = (patch: Partial<RecurringProfile>) => setP((cur) => ({ ...cur, ...patch }));
  const customer = customerOf(p.customerId);
  const totals = invoiceTotals(p);
  const err = (e: string) => (errors.includes(e) ? e : undefined);

  const pickCustomer = (id: string) => {
    const c = customerOf(id);
    if (!c) { set({ customerId: '' }); return; }
    const pos = c.placeOfSupply || 'TN';
    set({ customerId: id, placeOfSupply: pos, paymentTerms: c.paymentTerms || 'due_on_receipt', lines: retax(p.lines, pos) });
  };

  /** The grid's rows back into lines; picking an item fills its rate, description and tax. */
  const fromRows = (rows: ProductRow[]): TxnLine[] => rows.filter((r) => r.kind === 'item').map((r) => {
    const old = p.lines.find((l) => l.key === r.id);
    const v = r.values ?? {};
    const line: TxnLine = {
      key: r.id, itemId: v.item ?? '', description: old?.description ?? '', qty: v.qty ?? '1.00', rate: v.rate ?? '0.00',
      discount: v.discount ?? '0', tax: v.tax ?? '',
    };
    if (line.itemId && line.itemId !== (old?.itemId ?? '')) {
      const it = ITEMS.find((x) => x.id === line.itemId);
      if (it) {
        line.rate = (it.rate ?? 0).toFixed(2);
        line.description = it.description;
        line.tax = it.taxPreference === 'taxable' ? taxFor(p.placeOfSupply, it.intraTax, it.interTax) : 'exempt';
      }
    }
    return line;
  });

  const totalRows: TotalRow[] = [
    { id: 'sub', label: 'Sub Total', kind: 'static', amount: fmt2(totals.subTotal) },
    { id: 'discount', label: 'Discount (%)', kind: 'editable', input: p.discount, amount: totals.discount ? `- ${fmt2(totals.discount)}` : '0.00' },
    ...totals.taxes.map((t) => ({ id: `tax-${t.label}`, label: t.label, kind: 'static' as const, amount: fmt2(t.amount) })),
    { id: 'adjustment', label: 'Adjustment', kind: 'editable', input: p.adjustment, amount: fmt2(totals.adjustment) },
    { id: 'total', label: 'Total ( ₹ )', kind: 'emphasis', amount: fmt2(totals.total) },
  ];

  const save = () => {
    const e: string[] = [];
    if (!p.customerId) e.push(E.customer);
    if (!p.name.trim()) e.push(E.name);
    if (!isDdMmYyyy(p.startDate)) e.push(E.start);
    else if (!p.neverExpires && isDdMmYyyy(p.endDate) && dateTime(p.endDate) < dateTime(p.startDate)) e.push(E.end);
    const used = p.lines.filter((l) => l.itemId);
    if (!used.length) e.push(E.items);
    setErrors(e);
    if (e.length) return;
    onSave({ ...p, lines: used, endDate: p.neverExpires ? '' : p.endDate });
  };

  return (
    <>
      <PageHeader type="create" title={initial ? R.editTitle : R.newTitle}
        actions={[{ id: 'close', label: 'Close', icon: 'close', onSelect: onCancel }]} />

      <CreatePage
        reserveEndLane
        footer={(
          <>
            {/* Save FIRST — §7.1. */}
            <Button onClick={save}>{R.save}</Button>
            <Button emphasis="secondary" onClick={onCancel}>{R.cancel}</Button>
          </>
        )}
      >
        <Stack gap={0}>
          <FormSection
            dividerGap="tight"
            trailing={customer ? (
              <>
                <FormRow label={INVOICE_COPY.billingAddress}>
                  {() => <Stack gap={1}>{addressLines(customer).map((l) => <Text key={l} size="body">{l}</Text>)}</Stack>}
                </FormRow>
                <FormRow label={INVOICE_COPY.shippingAddress}>
                  {() => (
                    <Stack gap={1}>
                      {addressLines({ ...customer, billing: customer.shipping }).map((l) => <Text key={l} size="body">{l}</Text>)}
                    </Stack>
                  )}
                </FormRow>
              </>
            ) : undefined}
          >
            <FormRow label={INVOICE_COPY.customerName} required error={err(E.customer)}>
              {({ id, required, error, describedBy }) => (
                <Select id={id} required={required} error={error} ariaDescribedBy={describedBy}
                  placeholder={INVOICE_COPY.selectCustomer} options={CUSTOMER_OPTIONS} value={p.customerId} onChange={pickCustomer} />
              )}
            </FormRow>
            {customer ? (
              <>
                <FormRow label={INVOICE_COPY.placeOfSupply} required>
                  {({ id, required }) => (
                    <Select id={id} required={required} options={PLACE_OPTIONS} value={p.placeOfSupply}
                      onChange={(v) => set({ placeOfSupply: v, lines: retax(p.lines, v) })} />
                  )}
                </FormRow>
                <FormRow label={INVOICE_COPY.gstTreatment}>
                  {() => (
                    <Stack gap={1}>
                      <Text size="body">{gstTreatmentLabel(customer.gstTreatment)}</Text>
                      {customer.gstin ? <Text size="body-sm" tone="secondary">GSTIN: {customer.gstin}</Text> : null}
                    </Stack>
                  )}
                </FormRow>
              </>
            ) : null}
          </FormSection>

          <FormSection
            dividerGap="tight"
            trailing={(
              <>
                <FormRow label={R.startOn} required error={err(E.start)}>
                  {({ id, required, error, describedBy }) => (
                    <InputField id={id} required={required} aria-required={required || undefined} error={error}
                      aria-describedby={describedBy} format="date" placeholder="dd/MM/yyyy"
                      value={p.startDate} onChange={(e) => set({ startDate: e.target.value })} />
                  )}
                </FormRow>
                <FormRow label={R.endsOn} error={err(E.end)}>
                  {({ id, error, describedBy }) => (
                    <Stack gap={4}>
                      <InputField id={id} error={error} aria-describedby={describedBy} format="date" placeholder="dd/MM/yyyy"
                        disabled={p.neverExpires} value={p.neverExpires ? '' : p.endDate}
                        onChange={(e) => set({ endDate: e.target.value })} />
                      <Checkbox label={R.neverExpires} selection={p.neverExpires ? 'checked' : 'unchecked'}
                        onSelectionChange={(s) => set({ neverExpires: s === 'checked' })} />
                    </Stack>
                  )}
                </FormRow>
                <FormRow label={INVOICE_COPY.salesperson}>
                  {({ id }) => (
                    <Select id={id} placeholder={INVOICE_COPY.selectSalesperson} options={SALESPEOPLE}
                      value={p.salesperson} onChange={(v) => set({ salesperson: v })} />
                  )}
                </FormRow>
                <FormRow label={INVOICE_COPY.subject}>
                  {({ id }) => (
                    <Textarea id={id} rows={2} maxLength={250} placeholder={INVOICE_COPY.subjectPlaceholder}
                      value={p.subject} onChange={(e) => set({ subject: e.target.value })} />
                  )}
                </FormRow>
              </>
            )}
          >
            <FormRow label={R.profileName} required error={err(E.name)}>
              {({ id, required, error, describedBy }) => (
                <InputField id={id} required={required} aria-required={required || undefined} error={error}
                  aria-describedby={describedBy} value={p.name} onChange={(e) => set({ name: e.target.value })} />
              )}
            </FormRow>
            <FormRow label={INVOICE_COPY.orderNumber}>
              {({ id }) => <InputField id={id} value={p.orderNumber} onChange={(e) => set({ orderNumber: e.target.value })} />}
            </FormRow>
            <FormRow label={R.repeatEvery} required>
              {({ id, required }) => (
                <Stack gap={4}>
                  <Select id={id} required={required} options={FREQUENCIES} value={p.frequency} onChange={(v) => set({ frequency: v })} />
                  {p.frequency === 'custom' ? (
                    <Inline gap={4} align="center">
                      <InputField aria-label="Frequency" format="numeric" value={p.customEvery}
                        onChange={(e) => set({ customEvery: e.target.value })} />
                      <Select ariaLabel="Repeat Frequency" options={CUSTOM_UNITS} value={p.customUnit}
                        onChange={(v) => set({ customUnit: v })} />
                    </Inline>
                  ) : null}
                </Stack>
              )}
            </FormRow>
            <FormRow label={R.paymentTerms}>
              {({ id }) => <Select id={id} options={PAYMENT_TERMS} value={p.paymentTerms} onChange={(v) => set({ paymentTerms: v })} />}
            </FormRow>
          </FormSection>

          {errors.includes(E.items) ? (
            <Stack gap={0} className="pb-8"><Banner tone="danger">{E.items}</Banner></Stack>
          ) : null}
          <ProductTable
            title="Item Table"
            columns={COLUMNS}
            rows={toRows(p.lines)}
            onRowsChange={(next) => {
              const lines = fromRows(next);
              set({ lines: lines.length ? lines : [newLine()] });
            }}
            totals={totalRows}
            onTotalInput={(id, next) => {
              if (id === 'discount') set({ discount: next });
              if (id === 'adjustment') set({ adjustment: next });
            }}
            onAddRow={() => set({ lines: [...p.lines, newLine()] })}
            onAddRows={(n) => set({ lines: [...p.lines, ...Array.from({ length: n }, () => newLine())] })}
            onRowMenu={(id, action) => {
              const i = p.lines.findIndex((l) => l.key === id);
              if (i < 0) return;
              const add = action === 'clone' ? { ...p.lines[i], key: newLine().key } : newLine();
              set({ lines: [...p.lines.slice(0, i + 1), add, ...p.lines.slice(i + 1)] });
            }}
          />

          <FormSection last>
            <FormRow label={INVOICE_COPY.customerNotes}>
              {({ id }) => (
                <Stack gap={2}>
                  <Textarea id={id} rows={3} value={p.notes} onChange={(e) => set({ notes: e.target.value })} />
                  <Text size="body-sm" tone="secondary">{INVOICE_COPY.notesHelp}</Text>
                </Stack>
              )}
            </FormRow>
            <FormRow label={INVOICE_COPY.termsConditions}>
              {({ id }) => (
                <Textarea id={id} rows={3} placeholder={INVOICE_COPY.termsPlaceholder} value={p.terms}
                  onChange={(e) => set({ terms: e.target.value })} />
              )}
            </FormRow>
          </FormSection>
        </Stack>
      </CreatePage>
    </>
  );
}
