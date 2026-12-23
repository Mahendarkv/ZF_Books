import { useMemo, useState } from 'react';
import {
  Banner, Button, CreatePage, FormRow, FormSection, InputField, PageHeader, ProductTable, Select, Stack, Text, Textarea,
} from '@canon';
import type { ProductColumn, ProductRow, TotalRow } from '@canon';
import { CUSTOMERS, PAYMENT_TERMS, PLACE_OPTIONS, gstTreatmentLabel } from '../data/customers';
import { ITEMS } from '../data/items';
import { DELIVERY_METHODS } from '../data/salesorders';
import {
  SALESPEOPLE, TAX_OPTIONS, TERMS_PLACEHOLDER, computeTotals, fmt2, lineTotal, taxFor,
} from '../data/sales-txn';
import type { TxnLine, TxnValues } from '../data/sales-txn';
import { formatINR } from '../data/home';

/**
 * SALES TRANSACTION FORM — Books' New / Edit Quote and Sales Order page
 * (zohobooks_web templates/quotes/new.hbs, templates/salesorders/new.hbs and the
 * shared txn-fields layouts), composed the ZF canon way: `PageHeader
 * type="create"`, `CreatePage` with its fixed footer, `FormSection`s of
 * `FormRow`s, and the item table as the canon `ProductTable` with its totals
 * card.
 *
 * Books' fields and behaviour are kept: Customer Name (its billing address, GST
 * treatment and GSTIN beside it), Place of Supply, the number, Reference#, the
 * two dates, Payment Terms and Delivery Method (sales orders), Salesperson,
 * Subject (quotes), the items, Customer Notes, Terms & Conditions; Save and
 * Send, Save as Draft, Cancel. Picking a customer sets the place of supply and
 * re-taxes every line — CGST + SGST inside Tamil Nadu, IGST anywhere else — and
 * picking an item fills its rate, description and tax.
 */

let rowSeq = 0;
const blank = (): TxnLine => { rowSeq += 1; return { key: `row-${Date.now()}-${rowSeq}`, itemId: '', description: '', qty: '1.00', rate: '0.00', discount: '0', tax: '' }; };
const parse = (d: string) => { const [dd, mm, yy] = d.split('/').map(Number); return new Date(yy || 0, (mm || 1) - 1, dd || 1).getTime(); };

const toRow = (l: TxnLine): ProductRow => ({
  id: l.key,
  kind: 'item',
  values: {
    item: l.itemId, description: l.description, qty: l.qty, rate: l.rate, discount: l.discount, tax: l.tax,
    amount: l.itemId ? fmt2(lineTotal(l)) : '',
  },
});

type RowSlot = { id: string; required: boolean; error: boolean; describedBy: string | undefined };

export function SalesTxnForm({
  kind, title, initial, onCancel, onSave,
}: {
  kind: 'quote' | 'so';
  title: string;
  initial: TxnValues;
  onCancel: () => void;
  onSave: (values: TxnValues, mode: 'draft' | 'send') => void;
}) {
  const [v, setV] = useState<TxnValues>(() => ({ ...initial, lines: initial.lines.length ? initial.lines : [blank()] }));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (patch: Partial<TxnValues>) => setV((cur) => ({ ...cur, ...patch }));
  const customer = CUSTOMERS.find((c) => c.id === v.customerId);
  const totals = useMemo(() => computeTotals(v.lines, v.discount, v.adjustment), [v.lines, v.discount, v.adjustment]);
  const isQuote = kind === 'quote';
  const noun = isQuote ? 'Quote' : 'Sales Order';

  const retax = (lines: TxnLine[], pos: string) => lines.map((l) => {
    const it = ITEMS.find((i) => i.id === l.itemId);
    return it ? { ...l, tax: taxFor(pos, it.intraTax, it.interTax) } : l;
  });

  const columns: ProductColumn[] = [
    {
      id: 'item', label: 'Item Details', kind: 'select', width: 240, min: 160, required: true, placeholder: 'Type or click to select an item.',
      options: ITEMS.filter((i) => i.sellable && (i.active || v.lines.some((l) => l.itemId === i.id))).map((i) => ({ value: i.id, label: i.name })),
    },
    { id: 'description', label: 'Description', kind: 'input', width: 240, min: 160, flex: true, placeholder: 'Add a description' },
    { id: 'qty', label: 'Quantity', kind: 'input', format: 'decimal', width: 100, min: 80, required: true },
    { id: 'rate', label: 'Rate', kind: 'input', format: 'decimal', width: 110, min: 90 },
    { id: 'discount', label: 'Discount %', kind: 'input', format: 'decimal', width: 100, min: 80 },
    { id: 'tax', label: 'Tax', kind: 'select', width: 150, min: 120, options: TAX_OPTIONS, placeholder: 'Select a Tax' },
    { id: 'amount', label: 'Amount', kind: 'read-only', align: 'end', width: 120, min: 100 },
  ];

  /* The table hands back its rows; they are read back into Books' line shape.
     A changed item fills the line from the item the way Books does — rate,
     description and the tax for this place of supply. */
  const onRowsChange = (next: ProductRow[]) => {
    const prev = new Map(v.lines.map((l) => [l.key, l]));
    const lines = next.filter((r) => r.kind === 'item').map((r): TxnLine => {
      const val = r.values ?? {};
      const was = prev.get(r.id);
      const line: TxnLine = {
        key: r.id, itemId: val.item ?? '', description: val.description ?? '', qty: val.qty ?? '1.00',
        rate: val.rate ?? '0.00', discount: val.discount ?? '0', tax: val.tax ?? '',
      };
      if (line.itemId && line.itemId !== (was?.itemId ?? '')) {
        const it = ITEMS.find((i) => i.id === line.itemId);
        if (it) return { ...line, rate: (it.rate ?? 0).toFixed(2), description: it.description, tax: taxFor(v.placeOfSupply, it.intraTax, it.interTax) };
      }
      return line;
    });
    set({ lines: lines.length ? lines : [blank()] });
  };

  const totalRows: TotalRow[] = [
    { id: 'sub', label: 'Sub Total', kind: 'static', amount: fmt2(totals.subTotal) },
    { id: 'discount', label: 'Discount %', kind: 'editable', input: v.discount, amount: totals.discount ? `-${fmt2(totals.discount)}` : '0.00' },
    ...totals.taxes.map((t): TotalRow => ({ id: `tax-${t.label}`, label: t.label, kind: 'static', amount: fmt2(t.amount) })),
    { id: 'adjustment', label: 'Adjustment', kind: 'editable', input: v.adjustment, amount: fmt2(totals.adjustment) },
    { id: 'total', label: 'Total ( ₹ )', kind: 'emphasis', amount: formatINR(totals.total) },
  ];

  const save = (mode: 'draft' | 'send') => {
    const e: Record<string, string> = {};
    if (!v.customerId) e.customer = 'Select a customer.';
    if (v.lines.every((l) => !l.itemId)) e.items = 'Select an item in the item table.';
    if (v.second && v.date && parse(v.second) < parse(v.date)) {
      e.second = isQuote ? 'The expiry date cannot be earlier than the quote date.' : 'The expected shipment date cannot be earlier than the sales order date.';
    }
    setErrors(e);
    if (Object.keys(e).length) return;
    onSave({ ...v, lines: v.lines.filter((l) => l.itemId) }, mode);
  };

  const text = (key: 'number' | 'reference' | 'date' | 'second', placeholder?: string, date = false) =>
    ({ id, required, error, describedBy }: RowSlot) => (
      <InputField id={id} value={v[key]} placeholder={placeholder} required={required} aria-required={required || undefined}
        error={error} aria-describedby={describedBy} format={date ? 'date' : 'text'}
        onChange={(e) => set({ [key]: e.target.value })} />
    );

  return (
    <Stack gap={0} className="h-full min-h-0">
      <PageHeader
        type="create"
        title={title}
        trailing={[{ id: 'close', label: 'Close', icon: 'close', onSelect: onCancel }]}
      />
      <CreatePage
        reserveEndLane
        footer={(
          <>
            {/* Save FIRST — §7.1. */}
            <Button onClick={() => save('send')}>Save and Send</Button>
            <Button emphasis="secondary" onClick={() => save('draft')}>Save as Draft</Button>
            <Button emphasis="secondary" onClick={onCancel}>Cancel</Button>
          </>
        )}
      >
        <Stack gap={0}>
          {Object.keys(errors).length ? (
            <Banner tone="danger" className="mb-12">
              <Stack gap={1}>{Object.values(errors).map((m) => <Text key={m} as="span" size="body" tone="inherit">{m}</Text>)}</Stack>
            </Banner>
          ) : null}

          <FormSection
            dividerGap="tight"
            trailing={customer ? (
              <Stack gap={1}>
                <Text size="body-sm" weight="semibold" tone="secondary" className="uppercase">Billing Address</Text>
                {[customer.billing.street1, `${customer.billing.city} ${customer.billing.state} ${customer.billing.pin}`.trim(), customer.billing.country]
                  .filter(Boolean).map((l) => <Text key={l} size="body-sm">{l}</Text>)}
                <Text size="body-sm" tone="secondary">GST Treatment: {gstTreatmentLabel(customer.gstTreatment)}</Text>
                {customer.gstin ? <Text size="body-sm" tone="secondary">GSTIN: {customer.gstin}</Text> : null}
              </Stack>
            ) : undefined}
          >
            <FormRow label="Customer Name" required error={errors.customer}>
              {({ id, required, error, describedBy }) => (
                <Select id={id} required={required} error={error} ariaDescribedBy={describedBy} value={v.customerId}
                  placeholder="Select or add a customer"
                  options={CUSTOMERS.filter((c) => c.active).map((c) => ({ value: c.id, label: c.displayName }))}
                  onChange={(cid) => {
                    const c = CUSTOMERS.find((x) => x.id === cid);
                    const pos = c?.placeOfSupply ?? v.placeOfSupply;
                    set({ customerId: cid, placeOfSupply: pos, paymentTerms: c?.paymentTerms ?? v.paymentTerms, lines: retax(v.lines, pos) });
                  }} />
              )}
            </FormRow>
            {customer ? (
              <FormRow label="Place of Supply" required>
                {({ id, required }) => (
                  <Select id={id} required={required} value={v.placeOfSupply} options={PLACE_OPTIONS}
                    onChange={(pos) => set({ placeOfSupply: pos, lines: retax(v.lines, pos) })} />
                )}
              </FormRow>
            ) : null}
          </FormSection>

          <FormSection
            dividerGap="tight"
            trailing={(
              <>
                {!isQuote ? (
                  <>
                    <FormRow label="Payment Terms">
                      {({ id }) => <Select id={id} value={v.paymentTerms} options={PAYMENT_TERMS} onChange={(n) => set({ paymentTerms: n })} />}
                    </FormRow>
                    <FormRow label="Delivery Method">
                      {({ id }) => (
                        <Select id={id} value={v.deliveryMethod} placeholder="Select a delivery method"
                          options={DELIVERY_METHODS} onChange={(n) => set({ deliveryMethod: n })} />
                      )}
                    </FormRow>
                  </>
                ) : null}
                <FormRow label="Salesperson">
                  {({ id }) => (
                    <Select id={id} value={v.salesperson} placeholder="Select or Add Salesperson"
                      options={SALESPEOPLE} onChange={(n) => set({ salesperson: n })} />
                  )}
                </FormRow>
              </>
            )}
            full={isQuote ? (
              <FormRow label="Subject" span="full">
                {({ id }) => (
                  <Textarea id={id} rows={2} value={v.subject} placeholder="Let your customer know what this Quote is for"
                    onChange={(e) => set({ subject: e.target.value })} />
                )}
              </FormRow>
            ) : undefined}
          >
            <FormRow label={isQuote ? 'Quote#' : 'Sales Order#'} required>{text('number')}</FormRow>
            <FormRow label="Reference#">{text('reference')}</FormRow>
            <FormRow label={isQuote ? 'Quote Date' : 'Sales Order Date'} required>{text('date', 'dd/MM/yyyy', true)}</FormRow>
            <FormRow label={isQuote ? 'Expiry Date' : 'Expected Shipment Date'} error={errors.second}>
              {text('second', 'dd/MM/yyyy', true)}
            </FormRow>
          </FormSection>

          {/* The item table is not a form row — it takes the full width and its
              own negative margins land the card on the form's twelve columns. */}
          <ProductTable
            title="Item Table"
            columns={columns}
            rows={v.lines.map(toRow)}
            onRowsChange={onRowsChange}
            totals={totalRows}
            onTotalInput={(id, next) => {
              if (id === 'discount') set({ discount: next.replace(/[^\d.]/g, '') });
              if (id === 'adjustment') set({ adjustment: next.replace(/[^\d.-]/g, '') });
            }}
            onAddRow={() => set({ lines: [...v.lines, blank()] })}
            onAddRows={(n) => set({ lines: [...v.lines, ...Array.from({ length: n }, blank)] })}
          />

          {/* `full`, so the two notes rows span the form's twelve columns and
              their controls start on the same edge as every row above. */}
          <FormSection
            last
            full={(
              <>
            <FormRow label="Customer Notes" span="full">
              {({ id }) => (
                <Stack gap={2}>
                  <Textarea id={id} rows={3} value={v.notes} onChange={(e) => set({ notes: e.target.value })} />
                  <Text size="body-sm" tone="secondary">Will be displayed on the {noun.toLowerCase()}</Text>
                </Stack>
              )}
            </FormRow>
            <FormRow label="Terms & Conditions" span="full">
              {({ id }) => (
                <Textarea id={id} rows={3} value={v.terms} placeholder={TERMS_PLACEHOLDER} onChange={(e) => set({ terms: e.target.value })} />
              )}
            </FormRow>
              </>
            )}
          >
            {null}
          </FormSection>
        </Stack>
      </CreatePage>
    </Stack>
  );
}
