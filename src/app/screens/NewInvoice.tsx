import { useState } from 'react';
import type { ReactNode } from 'react';
import {
  Banner, Button, CreatePage, FormRow, FormSection, Inline, InputField, PageHeader, ProductTable, RadioGroup, Select,
  SplitButton, Stack, Text, Textarea, Upload, useToast,
} from '@canon';
import type { ProductColumn, ProductRow, TotalRow, UploadFile } from '@canon';
import { INVOICE_COPY, INVOICE_ERRORS, ME, TCS_OPTIONS, TDS_OPTIONS, TODAY, dueFor, isDate } from '../data/invoices';
import type { Invoice } from '../data/invoices';
import { ITEMS } from '../data/items';
import { PAYMENT_TERMS, PLACE_OPTIONS, gstTreatmentLabel } from '../data/customers';
import { SALESPEOPLE, TAX_OPTIONS, fmt2, lineTotal, taxFor } from '../data/sales-txn';
import type { TxnLine } from '../data/sales-txn';
import { CUSTOMER_OPTIONS, customerOf, invoiceTotals } from './useSales';
import { addressLines, glyph, newLine } from './salesKit';
import { COG } from '../data/books-glyphs';

/**
 * SALES → INVOICES → NEW / EDIT — Books' invoice fields (zohobooks_web
 * templates/invoices/new.hbs, components/txn-fields/*, models/invoice.js) in
 * the ZF canon's creation page (CLAUDE.md "Every line-item table is the same
 * table"):
 *  · `PageHeader type="create"` over `CreatePage reserveEndLane`;
 *  · the customer section — Customer Name, Place of Supply (CGST + SGST or
 *    IGST), the customer's billing / shipping address and GST treatment;
 *  · Invoice# (with its auto-number cog), Order Number, Salesperson, Subject;
 *    Invoice Date · Terms · Due Date in the right half (the due date follows the
 *    terms);
 *  · the item table — `ProductTable` with Books' India taxes; its totals card
 *    carries Sub Total, Discount, the tax lines, TDS / TCS, Adjustment and Total;
 *  · Customer Notes, Terms & Conditions, TDS / TCS, and the attachments;
 *  · Save and Send ▾ (Save and Send Later), Save as Draft, Cancel. A field's
 *    error sits under the field; the table's and the total's in a Banner.
 */

export interface InvoiceFormProps {
  /** The invoice being edited. */
  initial?: Invoice;
  /** Fields to start a new invoice from (Clone). */
  seed?: Partial<Invoice>;
  number: string;
  onCancel: () => void;
  onSave: (inv: Invoice, send: boolean) => void;
}

const ITEM_OPTIONS = ITEMS.filter((it) => it.sellable && it.active).map((it) => ({ value: it.id, label: it.name }));
const TAX_SELECT = TAX_OPTIONS.map((t) => ({ value: t.value, label: t.label }));
const toTime = (d: string) => { const [dd, mm, yy] = d.split('/').map(Number); return new Date(yy, mm - 1, dd).getTime(); };

/** Re-tax picked items for a place of supply. */
const retax = (lines: TxnLine[], pos: string) => lines.map((l) => {
  const it = ITEMS.find((x) => x.id === l.itemId);
  return it && it.taxPreference === 'taxable' ? { ...l, tax: taxFor(pos, it.intraTax, it.interTax) } : l;
});

/* ── the item table ──────────────────────────────────────────────────────── */

export interface TxnItemsTableProps {
  lines: TxnLine[];
  onLinesChange: (lines: TxnLine[]) => void;
  /** What picking an item fills in — its rate, description and tax. */
  onPickItem: (itemId: string) => Partial<TxnLine>;
  itemOptions: { value: string; label: string }[];
  totals: TotalRow[];
  onTotalInput?: (id: string, next: string) => void;
  title?: string;
  titleTrailing?: ReactNode;
}

/**
 * A sales transaction's item table: `ProductTable`, with Books' columns — Item
 * Details, Description, Quantity, Rate, Discount %, Tax and the computed Amount
 * — over the module's own `TxnLine`s. The invoice and the credit note share it.
 */
export function TxnItemsTable({
  lines, onLinesChange, onPickItem, itemOptions, totals, onTotalInput, title = 'Item Table', titleTrailing,
}: TxnItemsTableProps) {
  //  The defaults sum to ~1030 — under the card at a 1280 viewport, so the
  //  sticky rail never sits over Amount. Item Details takes whatever is left.
  const columns: ProductColumn[] = [
    { id: 'item', label: 'Item Details', kind: 'select', width: 240, min: 160, flex: true, options: itemOptions, placeholder: 'Type or click to select an item.', required: true },
    { id: 'description', label: 'Description', kind: 'input', width: 190, min: 120, placeholder: 'Description' },
    { id: 'qty', label: 'Quantity', kind: 'input', width: 100, min: 80, format: 'decimal', placeholder: '1.00' },
    { id: 'rate', label: 'Rate', kind: 'input', width: 110, min: 80, format: 'decimal', placeholder: '0.00' },
    { id: 'discount', label: 'Discount', kind: 'input', width: 100, min: 80, format: 'decimal', placeholder: '0' },
    { id: 'tax', label: 'Tax', kind: 'select', width: 150, min: 120, options: TAX_SELECT, placeholder: 'Select a Tax' },
    { id: 'amount', label: 'Amount', kind: 'read-only', width: 120, min: 90, align: 'end', resizable: false },
  ];
  const rows: ProductRow[] = lines.map((l) => ({
    id: l.key,
    kind: 'item',
    values: {
      item: l.itemId, description: l.description, qty: l.qty, rate: l.rate, discount: l.discount, tax: l.tax,
      amount: fmt2(lineTotal(l)),
    },
  }));
  const fromRows = (next: ProductRow[]) => {
    const prev = new Map(lines.map((l) => [l.key, l]));
    return next.filter((r) => r.kind === 'item').map((r) => {
      const v = r.values ?? {};
      const was = prev.get(r.id);
      const line: TxnLine = {
        key: r.id, itemId: v.item ?? '', description: v.description ?? '', qty: v.qty ?? '1.00',
        rate: v.rate ?? '0.00', discount: v.discount ?? '0', tax: v.tax ?? '',
      };
      //  A newly picked item brings its own rate, description and tax.
      return line.itemId && line.itemId !== (was?.itemId ?? '') ? { ...line, ...onPickItem(line.itemId) } : line;
    });
  };
  return (
    <ProductTable
      title={title}
      titleTrailing={titleTrailing}
      columns={columns}
      rows={rows}
      onRowsChange={(next) => onLinesChange(fromRows(next))}
      totals={totals}
      onTotalInput={onTotalInput}
      onAddRow={() => onLinesChange([...lines, newLine()])}
      onAddRows={(n) => onLinesChange([...lines, ...Array.from({ length: n }, () => newLine())])}
    />
  );
}

/* ── the form ────────────────────────────────────────────────────────────── */

export function InvoiceForm({ initial, seed, number, onCancel, onSave }: InvoiceFormProps) {
  const toast = useToast();
  const [inv, setInv] = useState<Invoice>(() => initial ?? {
    id: '', number, orderNumber: '', customerId: '', placeOfSupply: 'TN', date: TODAY, paymentTerms: 'due_on_receipt',
    dueDate: TODAY, salesperson: '', subject: '', lines: [newLine()], discount: '0', adjustment: '0',
    withholding: { kind: 'TDS', tax: '' }, notes: 'Thanks for your business.', terms: '', attachments: [],
    state: 'draft', createdBy: ME, history: [],
    ...seed,
  });
  const [files, setFiles] = useState<UploadFile[]>(() => inv.attachments.map((name) => ({ id: name, name, size: 0, state: 'complete' })));
  const [errors, setErrors] = useState<string[]>([]);
  const set = (patch: Partial<Invoice>) => setInv((cur) => ({ ...cur, ...patch }));
  const isEdit = Boolean(initial);
  const customer = customerOf(inv.customerId);
  const totals = invoiceTotals(inv);
  const withholdingOptions = (inv.withholding.kind === 'TDS' ? TDS_OPTIONS : TCS_OPTIONS).map((o) => ({ value: o.value, label: o.label }));
  const fieldError = (e: string) => (errors.includes(e) ? e : undefined);
  const formErrors = errors.filter((e) => e === INVOICE_ERRORS.items || e === INVOICE_ERRORS.total);

  const pickCustomer = (id: string) => {
    const c = customerOf(id);
    if (!c) { set({ customerId: '' }); return; }
    const pos = c.placeOfSupply || 'TN';
    const terms = c.paymentTerms || 'due_on_receipt';
    set({
      customerId: id, placeOfSupply: pos, paymentTerms: terms, dueDate: dueFor(inv.date, terms),
      lines: retax(inv.lines, pos), taxOverride: undefined,
    });
  };

  const save = (send: boolean) => {
    const e: string[] = [];
    if (!inv.customerId) e.push(INVOICE_ERRORS.customer);
    if (!inv.number.trim()) e.push(INVOICE_ERRORS.number);
    if (!isDate(inv.date)) e.push(INVOICE_ERRORS.date);
    else if (isDate(inv.dueDate) && toTime(inv.dueDate) < toTime(inv.date)) e.push(INVOICE_ERRORS.due);
    const used = inv.lines.filter((l) => l.itemId);
    if (!used.length) e.push(INVOICE_ERRORS.items);
    if (totals.total < 0) e.push(INVOICE_ERRORS.total);
    setErrors(e);
    if (e.length) return;
    onSave({ ...inv, lines: used, state: send ? 'sent' : (initial?.state ?? 'draft') }, send);
  };

  const totalRows: TotalRow[] = [
    { id: 'sub', label: 'Sub Total', kind: 'static', amount: fmt2(totals.subTotal) },
    { id: 'discount', label: 'Discount (%)', kind: 'editable', input: inv.discount, amount: totals.discount ? `- ${fmt2(totals.discount)}` : '0.00' },
    ...totals.taxes.map((t): TotalRow => ({ id: `tax-${t.label}`, label: t.label, kind: 'static', amount: fmt2(t.amount) })),
    ...(totals.withholding ? [{
      id: 'withholding', label: `${inv.withholding.kind} (${totals.withholding.label})`, kind: 'static' as const,
      amount: `${totals.withholding.amount < 0 ? '- ' : ''}${fmt2(Math.abs(totals.withholding.amount))}`,
    }] : []),
    { id: 'adjustment', label: 'Adjustment', kind: 'editable', input: inv.adjustment, amount: fmt2(totals.adjustment) },
    { id: 'total', label: 'Total ( ₹ )', kind: 'emphasis', amount: fmt2(totals.total) },
  ];

  const footer = isEdit && initial?.state !== 'draft' ? (
    <>
      <Button onClick={() => save(false)}>{INVOICE_COPY.save}</Button>
      <Button emphasis="secondary" onClick={onCancel}>{INVOICE_COPY.cancel}</Button>
    </>
  ) : (
    <>
      {/* Save FIRST — §7.1. */}
      <SplitButton emphasis="primary" size="md" icon="mail" onSelect={() => save(true)}
        entries={[{ id: 'later', label: INVOICE_COPY.saveSendLater, onSelect: () => save(false) }]}>
        {INVOICE_COPY.saveSend}
      </SplitButton>
      <Button emphasis="secondary" onClick={() => save(false)}>{INVOICE_COPY.saveDraft}</Button>
      <Button emphasis="secondary" onClick={onCancel}>{INVOICE_COPY.cancel}</Button>
    </>
  );

  return (
    <Stack gap={0} className="h-full min-h-0">
      <PageHeader type="create" title={isEdit ? INVOICE_COPY.editTitle : INVOICE_COPY.newTitle} />
      <CreatePage reserveEndLane footer={footer}>
        <Stack gap={0}>
          {formErrors.length ? (
            <Stack gap={0} className="pb-8">
              <Banner tone="danger">
                <Stack gap={1}>{formErrors.map((e) => <Text key={e} size="body" tone="inherit">{e}</Text>)}</Stack>
              </Banner>
            </Stack>
          ) : null}

          {/* ── the customer ───────────────────────────────────────────── */}
          <FormSection
            dividerGap="tight"
            trailing={customer ? (
              <>
                <FormRow label={INVOICE_COPY.placeOfSupply} required>
                  {({ id, required }) => (
                    <Select id={id} required={required} options={PLACE_OPTIONS} value={inv.placeOfSupply}
                      onChange={(v) => set({ placeOfSupply: v, lines: retax(inv.lines, v), taxOverride: undefined })} />
                  )}
                </FormRow>
                <FormRow label={INVOICE_COPY.shippingAddress}>
                  {() => (
                    <Stack gap={1}>
                      {addressLines({ ...customer, billing: customer.shipping }).map((l) => <Text key={l} size="body-sm">{l}</Text>)}
                    </Stack>
                  )}
                </FormRow>
              </>
            ) : undefined}
          >
            <FormRow label={INVOICE_COPY.customerName} required error={fieldError(INVOICE_ERRORS.customer)}>
              {({ id, required, error }) => (
                <Select id={id} required={required} error={error} placeholder={INVOICE_COPY.selectCustomer}
                  options={CUSTOMER_OPTIONS} value={inv.customerId} onChange={pickCustomer} />
              )}
            </FormRow>
            {customer ? (
              <>
                <FormRow label={INVOICE_COPY.billingAddress}>
                  {() => <Stack gap={1}>{addressLines(customer).map((l) => <Text key={l} size="body-sm">{l}</Text>)}</Stack>}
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

          {/* ── the invoice ────────────────────────────────────────────── */}
          <FormSection
            dividerGap="tight"
            trailing={(
              <>
                <FormRow label={INVOICE_COPY.invoiceDate} required error={fieldError(INVOICE_ERRORS.date)}>
                  {({ id, required, error, describedBy }) => (
                    <InputField id={id} required={required} error={error} aria-describedby={describedBy} format="date"
                      placeholder="dd/MM/yyyy" value={inv.date}
                      onChange={(e) => set({ date: e.target.value, dueDate: dueFor(e.target.value, inv.paymentTerms) })} />
                  )}
                </FormRow>
                <FormRow label={INVOICE_COPY.terms}>
                  {({ id }) => (
                    <Select id={id} options={PAYMENT_TERMS} value={inv.paymentTerms}
                      onChange={(v) => set({ paymentTerms: v, dueDate: dueFor(inv.date, v) })} />
                  )}
                </FormRow>
                <FormRow label={INVOICE_COPY.dueDate} error={fieldError(INVOICE_ERRORS.due)}>
                  {({ id, error, describedBy }) => (
                    <InputField id={id} error={error} aria-describedby={describedBy} format="date" placeholder="dd/MM/yyyy"
                      value={inv.dueDate} onChange={(e) => set({ dueDate: e.target.value })} />
                  )}
                </FormRow>
              </>
            )}
          >
            <FormRow label={INVOICE_COPY.number} required error={fieldError(INVOICE_ERRORS.number)}>
              {({ id, required, error, describedBy }) => (
                <Inline gap={2} align="center">
                  <Stack gap={0} className="flex-1 min-w-0">
                    <InputField id={id} required={required} error={error} aria-describedby={describedBy}
                      value={inv.number} onChange={(e) => set({ number: e.target.value })} />
                  </Stack>
                  <Button emphasis="tertiary" intent="neutral" icon={glyph(COG)} label="Configure invoice number preferences"
                    onClick={() => toast.info(INVOICE_COPY.autoNumber)} />
                </Inline>
              )}
            </FormRow>
            <FormRow label={INVOICE_COPY.orderNumber}>
              {({ id }) => <InputField id={id} value={inv.orderNumber} onChange={(e) => set({ orderNumber: e.target.value })} />}
            </FormRow>
            <FormRow label={INVOICE_COPY.salesperson}>
              {({ id }) => (
                <Select id={id} placeholder={INVOICE_COPY.selectSalesperson} options={SALESPEOPLE} value={inv.salesperson}
                  onChange={(v) => set({ salesperson: v })} />
              )}
            </FormRow>
            <FormRow label={INVOICE_COPY.subject}>
              {({ id }) => (
                <Textarea id={id} rows={2} maxLength={250} placeholder={INVOICE_COPY.subjectPlaceholder}
                  value={inv.subject} onChange={(e) => set({ subject: e.target.value })} />
              )}
            </FormRow>
          </FormSection>

          {/* ── the items ──────────────────────────────────────────────── */}
          <TxnItemsTable
            lines={inv.lines}
            onLinesChange={(lines) => set({ lines, taxOverride: undefined })}
            itemOptions={ITEM_OPTIONS}
            onPickItem={(id) => {
              const it = ITEMS.find((x) => x.id === id);
              return it ? {
                rate: (it.rate ?? 0).toFixed(2), description: it.description,
                tax: it.taxPreference === 'taxable' ? taxFor(inv.placeOfSupply, it.intraTax, it.interTax) : 'exempt',
              } : {};
            }}
            totals={totalRows}
            onTotalInput={(id, v) => {
              if (id === 'discount') set({ discount: v });
              if (id === 'adjustment') set({ adjustment: v });
            }}
          />

          {/* ── notes, terms, withholding, attachments ────────────────── */}
          <FormSection
            last
            trailing={(
              <>
                <FormRow label="TDS / TCS">
                  {({ id }) => (
                    <Stack gap={4}>
                      <RadioGroup label="TDS or TCS" hideLabel layout="inline" value={inv.withholding.kind}
                        options={[{ value: 'TDS', label: 'TDS' }, { value: 'TCS', label: 'TCS' }]}
                        onChange={(v) => set({ withholding: { kind: v === 'TCS' ? 'TCS' : 'TDS', tax: '' } })} />
                      <Select id={id} ariaLabel={`${inv.withholding.kind} rate`} placeholder={INVOICE_COPY.selectTax}
                        options={withholdingOptions} value={inv.withholding.tax}
                        onChange={(v) => set({ withholding: { ...inv.withholding, tax: v } })} />
                    </Stack>
                  )}
                </FormRow>
                <FormRow label={INVOICE_COPY.termsConditions}>
                  {({ id }) => (
                    <Textarea id={id} rows={3} placeholder={INVOICE_COPY.termsPlaceholder} value={inv.terms}
                      onChange={(e) => set({ terms: e.target.value })} />
                  )}
                </FormRow>
              </>
            )}
            full={(
              <FormRow label={INVOICE_COPY.attach} span="full">
                {() => (
                  <Upload
                    title={INVOICE_COPY.uploadFile}
                    hint={INVOICE_COPY.attachHelp}
                    multiple
                    size="compact"
                    maxSize={10 * 1024 * 1024}
                    files={files}
                    onAdd={(added) => {
                      const next = [...files, ...added.map((f): UploadFile => ({ id: `${f.name}-${f.size}-${Date.now()}`, name: f.name, size: f.size, state: 'complete' }))].slice(0, 10);
                      setFiles(next);
                      set({ attachments: next.map((f) => f.name) });
                    }}
                    onRemove={(fid) => {
                      const next = files.filter((f) => f.id !== fid);
                      setFiles(next);
                      set({ attachments: next.map((f) => f.name) });
                    }}
                    onRetry={() => {}}
                    onCancel={() => {}}
                  />
                )}
              </FormRow>
            )}
          >
            <FormRow label={INVOICE_COPY.customerNotes}>
              {({ id }) => (
                <Stack gap={2}>
                  <Textarea id={id} rows={3} value={inv.notes} onChange={(e) => set({ notes: e.target.value })} />
                  <Text size="body-sm" tone="secondary">{INVOICE_COPY.notesHelp}</Text>
                </Stack>
              )}
            </FormRow>
          </FormSection>
        </Stack>
      </CreatePage>
    </Stack>
  );
}
