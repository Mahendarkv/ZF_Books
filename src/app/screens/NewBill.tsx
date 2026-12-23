import { useState } from 'react';
import {
  Banner, Button, CreatePage, FormRow, FormSection, Inline, InputField, PageHeader, ProductTable, RadioGroup, Select, Stack,
  Text, Textarea,
} from '@canon';
import { BILL_ACCOUNTS, BILL_COPY as C, BILL_ERRORS as E } from '../data/bills';
import type { Bill, BillLine } from '../data/bills';
import { ME, TCS_OPTIONS, TDS_OPTIONS, TODAY, dueFor, isDate } from '../data/invoices';
import { ITEMS } from '../data/items';
import { ORG_STATE, PAYMENT_TERMS, PLACE_OPTIONS, gstTreatmentLabel } from '../data/customers';
import { fmt2 } from '../data/sales-txn';
import { VENDOR_OPTIONS, billTotals, vendorLines, vendorOf } from './usePayables';
import { newLine } from './salesKit';
import { fromRows, lineColumns, rowMenu, toRows, totalRows } from './purchaseLines';

/**
 * PURCHASES → BILLS → NEW / EDIT — Books' bill form (zohobooks_web
 * templates/bills/new.hbs, components/txn-fields/*, models/bill.js), the twin
 * of the invoice form (NewInvoice.tsx), composed as the ZF canon's create page
 * (PageHeader type="create", CreatePage, FormSection / FormRow, ProductTable):
 *  · Vendor Name, then the vendor's BILLING ADDRESS, GST Treatment and GSTIN,
 *    Source of Supply and Destination of Supply (which decide CGST + SGST or IGST);
 *  · Bill# (the vendor's own number — Books does not auto-generate it), Order
 *    Number, Bill Date · Due Date · Payment Terms (the due date follows the
 *    terms), Subject;
 *  · the item table (`ProductTable` with Books' ACCOUNT column — a bill books
 *    each row to an account), its totals card (Sub
 *    Total, Discount, the tax lines, TDS / TCS, Adjustment, Total ( ₹ ));
 *  · Attach File(s) to Bill;
 *  · Save as Open, Save as Draft, Cancel — a field's error on its row, the rest
 *    in a Banner above the form.
 */

export interface BillFormProps {
  /** The bill being edited. */
  initial?: Bill;
  /** Fields to start a new bill from (Clone). */
  seed?: Partial<Bill>;
  onCancel: () => void;
  onSave: (bill: Bill, open: boolean) => void;
}

const toTime = (d: string) => { const [dd, mm, yy] = d.split('/').map(Number); return new Date(yy, mm - 1, dd).getTime(); };

/** The tax a purchased item carries — IGST across states, CGST + SGST within one. */
const billTax = (itemId: string, source: string, destination: string) => {
  const it = ITEMS.find((x) => x.id === itemId);
  if (!it) return '';
  if (it.taxPreference !== 'taxable') return 'exempt';
  return source && destination && source !== destination ? it.interTax : it.intraTax;
};
const retax = (lines: BillLine[], source: string, destination: string) =>
  lines.map((l) => (l.itemId ? { ...l, tax: billTax(l.itemId, source, destination) } : l));

const blankLine = (): BillLine => ({ ...newLine(), account: '' });

export function BillForm({ initial, seed, onCancel, onSave }: BillFormProps) {
  const [bill, setBill] = useState<Bill>(() => initial ?? {
    id: '', number: '', orderNumber: '', vendorId: '', sourceOfSupply: ORG_STATE, destinationOfSupply: ORG_STATE,
    date: TODAY, paymentTerms: 'due_on_receipt', dueDate: TODAY, subject: '', lines: [blankLine()], discount: '0',
    adjustment: '0', withholding: { kind: 'TDS', tax: '' }, notes: '', attachments: [], state: 'draft', createdBy: ME,
    history: [],
    ...seed,
  });
  const [errors, setErrors] = useState<string[]>([]);
  const set = (patch: Partial<Bill>) => setBill((cur) => ({ ...cur, ...patch }));
  const isEdit = Boolean(initial);
  const vendor = vendorOf(bill.vendorId);
  const totals = billTotals(bill);
  const withholdingOptions = (bill.withholding.kind === 'TDS' ? TDS_OPTIONS : TCS_OPTIONS).map((o) => ({ value: o.value, label: o.label }));
  //  Purchasable items — and any inactive one this bill already carries.
  const itemOptions = ITEMS.filter((it) => it.purchasable && (it.active || bill.lines.some((l) => l.itemId === it.id)))
    .map((it) => ({ value: it.id, label: it.name }));

  const pickVendor = (id: string) => {
    const v = vendorOf(id);
    if (!v) { set({ vendorId: '' }); return; }
    const source = v.sourceOfSupply || ORG_STATE;
    const terms = v.paymentTerms || 'due_on_receipt';
    set({
      vendorId: id, sourceOfSupply: source, paymentTerms: terms, dueDate: dueFor(bill.date, terms),
      lines: retax(bill.lines, source, bill.destinationOfSupply),
    });
  };

  const save = (open: boolean) => {
    const e: string[] = [];
    const bad = new Set<string>();
    const badAccounts = new Set<string>();
    if (!bill.vendorId) e.push(E.vendor);
    if (!bill.number.trim()) e.push(E.number);
    if (!isDate(bill.date)) e.push(E.date);
    else if (isDate(bill.dueDate) && toTime(bill.dueDate) < toTime(bill.date)) e.push(E.due);
    const used = bill.lines.filter((l) => l.itemId);
    if (!used.length) { e.push(E.items); bill.lines.forEach((l) => bad.add(l.key)); }
    used.forEach((l) => { if (!l.account) badAccounts.add(l.key); });
    if (badAccounts.size) e.push(E.account);
    if (totals.total < 0) e.push(E.total);
    setErrors(e);
    if (e.length) return;
    onSave({ ...bill, lines: used, state: open ? 'open' : (initial?.state ?? 'draft') }, open);
  };

  const lineRows = toRows(bill.lines);
  const pickItem = (id: string): Partial<BillLine> => {
    const it = ITEMS.find((x) => x.id === id);
    return it ? {
      rate: (it.purchaseRate ?? 0).toFixed(2), description: it.purchaseDescription || it.description,
      tax: billTax(id, bill.sourceOfSupply, bill.destinationOfSupply),
      //  A stocked good is booked to Inventory Asset; anything else to its purchase account.
      account: it.type === 'goods' ? 'Inventory Asset' : it.purchaseAccount,
    } : {};
  };
  const setLines = (lines: BillLine[]) => set({ lines });
  const fieldError = (msg: string) => (errors.includes(msg) ? msg : undefined);
  //  The messages no single field owns go in the banner above the form.
  const general = errors.filter((e) => ![E.vendor, E.number, E.date, E.due].includes(e));

  return (
    <Stack gap={0} className="h-full min-h-0">
      <PageHeader type="create" title={isEdit ? C.editTitle : C.newTitle} />
      <CreatePage
        reserveEndLane
        footer={isEdit && initial?.state !== 'draft' ? (
          <>
            <Button onClick={() => save(false)}>{C.save}</Button>
            <Button emphasis="secondary" onClick={onCancel}>{C.cancel}</Button>
          </>
        ) : (
          <>
            {/* Save FIRST — §7.1. */}
            <Button onClick={() => save(true)}>{C.saveOpen}</Button>
            <Button emphasis="secondary" onClick={() => save(false)}>{C.saveDraft}</Button>
            <Button emphasis="secondary" onClick={onCancel}>{C.cancel}</Button>
          </>
        )}
      >
        <Stack gap={0}>
          {general.length ? (
            <Stack gap={0} className="pb-8">
              <Banner tone="danger">
                <Stack gap={1}>{general.map((e) => <Text key={e} size="body" tone="inherit">{e}</Text>)}</Stack>
              </Banner>
            </Stack>
          ) : null}

          <FormSection
            dividerGap="tight"
            trailing={vendor ? (
              <>
                <FormRow label={C.sourceOfSupply} required>
                  {({ id, required }) => (
                    <Select id={id} required={required} options={PLACE_OPTIONS} value={bill.sourceOfSupply}
                      onChange={(v) => set({ sourceOfSupply: v, lines: retax(bill.lines, v, bill.destinationOfSupply) })} />
                  )}
                </FormRow>
                <FormRow label={C.destinationOfSupply} required>
                  {({ id, required }) => (
                    <Select id={id} required={required} options={PLACE_OPTIONS} value={bill.destinationOfSupply}
                      onChange={(v) => set({ destinationOfSupply: v, lines: retax(bill.lines, bill.sourceOfSupply, v) })} />
                  )}
                </FormRow>
              </>
            ) : undefined}
          >
            <FormRow label={C.vendorName} required error={fieldError(E.vendor)}>
              {({ id, required, error }) => (
                <Select id={id} required={required} error={error} placeholder={C.selectVendor}
                  options={VENDOR_OPTIONS} value={bill.vendorId} onChange={pickVendor} />
              )}
            </FormRow>
            {vendor ? (
              <FormRow label="Billing Address">
                {() => (
                  <Stack gap={1}>
                    {vendorLines(vendor).map((l) => <Text key={l} size="body">{l}</Text>)}
                  </Stack>
                )}
              </FormRow>
            ) : null}
            {vendor ? (
              <FormRow label="GST Treatment">
                {() => (
                  <Stack gap={1}>
                    <Text size="body">{gstTreatmentLabel(vendor.gstTreatment)}</Text>
                    {vendor.gstin ? <Text size="body-sm" tone="secondary">GSTIN: {vendor.gstin}</Text> : null}
                  </Stack>
                )}
              </FormRow>
            ) : null}
          </FormSection>

          <FormSection
            dividerGap="tight"
            trailing={(
              <>
                <FormRow label={C.billDate} required error={fieldError(E.date)}>
                  {({ id, required, error }) => (
                    <InputField id={id} required={required} aria-required={required || undefined} error={error}
                      format="date" placeholder="dd/MM/yyyy" value={bill.date}
                      onChange={(e) => set({ date: e.target.value, dueDate: dueFor(e.target.value, bill.paymentTerms) })} />
                  )}
                </FormRow>
                <FormRow label={C.dueDate} error={fieldError(E.due)}>
                  {({ id, error }) => (
                    <InputField id={id} error={error} format="date" placeholder="dd/MM/yyyy" value={bill.dueDate}
                      onChange={(e) => set({ dueDate: e.target.value })} />
                  )}
                </FormRow>
                <FormRow label={C.paymentTerms}>
                  {({ id }) => (
                    <Select id={id} options={PAYMENT_TERMS} value={bill.paymentTerms}
                      onChange={(v) => set({ paymentTerms: v, dueDate: dueFor(bill.date, v) })} />
                  )}
                </FormRow>
              </>
            )}
          >
            <FormRow label={C.number} required error={fieldError(E.number)}>
              {({ id, required, error }) => (
                <InputField id={id} required={required} aria-required={required || undefined} error={error}
                  value={bill.number} onChange={(e) => set({ number: e.target.value })} />
              )}
            </FormRow>
            <FormRow label={C.orderNumber}>
              {({ id }) => <InputField id={id} value={bill.orderNumber} onChange={(e) => set({ orderNumber: e.target.value })} />}
            </FormRow>
            <FormRow label={C.subject}>
              {({ id }) => (
                <Textarea id={id} rows={2} maxLength={250} placeholder={C.subjectPlaceholder}
                  value={bill.subject} onChange={(e) => set({ subject: e.target.value })} />
              )}
            </FormRow>
          </FormSection>

          {/*  §2 — not a form row: the product table takes the full width. */}
          <ProductTable
            title="Item Table"
            columns={lineColumns({ items: itemOptions, accounts: BILL_ACCOUNTS })}
            rows={lineRows}
            onRowsChange={(next) => setLines(fromRows(next, bill.lines, blankLine, pickItem))}
            onAddRow={() => setLines([...bill.lines, blankLine()])}
            onAddRows={(n) => setLines([...bill.lines, ...Array.from({ length: n }, blankLine)])}
            onRowMenu={(id, action) => setLines(rowMenu(bill.lines, id, action, blankLine))}
            totals={totalRows(totals, bill.discount, bill.adjustment, totals.withholding ? [{
              id: 'withholding',
              label: `${bill.withholding.kind} (${totals.withholding.label})`,
              kind: 'static',
              amount: `${totals.withholding.amount < 0 ? '- ' : ''}${fmt2(Math.abs(totals.withholding.amount))}`,
            }] : [])}
            onTotalInput={(id, v) => set(id === 'discount' ? { discount: v } : { adjustment: v })}
          />

          <FormSection
            last
            trailing={(
              <>
                <FormRow label="TDS / TCS">
                  {() => (
                    <RadioGroup label="TDS or TCS" hideLabel layout="inline" value={bill.withholding.kind}
                      options={[{ value: 'TDS', label: 'TDS' }, { value: 'TCS', label: 'TCS' }]}
                      onChange={(v) => set({ withholding: { kind: v === 'TCS' ? 'TCS' : 'TDS', tax: '' } })} />
                  )}
                </FormRow>
                <FormRow label={`${bill.withholding.kind} rate`}>
                  {({ id }) => (
                    <Select id={id} placeholder={C.selectTax} options={[{ value: '', label: 'None' }, ...withholdingOptions]}
                      value={bill.withholding.tax} onChange={(v) => set({ withholding: { ...bill.withholding, tax: v } })} />
                  )}
                </FormRow>
              </>
            )}
          >
            <FormRow label={C.notes}>
              {({ id }) => (
                <Stack gap={2}>
                  <Textarea id={id} rows={3} value={bill.notes} onChange={(e) => set({ notes: e.target.value })} />
                  <Text size="body-sm" tone="secondary">{C.notesHelp}</Text>
                </Stack>
              )}
            </FormRow>
            <FormRow label={C.attach}>
              {() => (
                <Stack gap={2}>
                  <Inline gap={4} align="center" wrap>
                    <Button emphasis="secondary" size="sm" icon="upload" onClick={() => {
                      const input = document.createElement('input');
                      input.type = 'file'; input.multiple = true;
                      input.onchange = () => set({
                        attachments: [...bill.attachments, ...Array.from(input.files ?? []).map((f) => f.name)].slice(0, 5),
                      });
                      input.click();
                    }}>{C.uploadFile}</Button>
                    {bill.attachments.map((a) => <Text key={a} size="body-sm" tone="secondary">{a}</Text>)}
                  </Inline>
                  <Text size="body-sm" tone="secondary">{C.attachHelp}</Text>
                </Stack>
              )}
            </FormRow>
          </FormSection>
        </Stack>
      </CreatePage>
    </Stack>
  );
}
