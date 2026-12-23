import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { Text } from '../../primitives';
import { StatusRibbon } from '../StatusRibbon/StatusRibbon';
import type { StatusRibbonTone } from '../StatusRibbon/StatusRibbon';

/**
 * RECEIPT PREVIEW — a payment as Books renders it on its details page: the
 * "Standard" payment-receipt sheet (the PDF Books serves into
 * templates/paymentsreceived/list/details.hbs), with the same page chrome as
 * `DocumentPreview`:
 *  · the org block, a rule, then "PAYMENT RECEIPT" centred;
 *  · the payment's facts (Payment Date, Reference Number, Payment Mode, Amount
 *    Received In Words) as label / value rows on the left, each over a rule,
 *    and Books' green "Amount Received" box on the right;
 *  · "Received From" and the customer, with "Authorized Signature" opposite;
 *  · "Payment for" — the invoices the payment settled (Invoice Number, Invoice
 *    Date, Invoice Amount, Payment Amount) — and any trailing rows (Over Payment).
 */

export interface ReceiptPreviewProps {
  ribbon?: { label: string; tone: StatusRibbonTone };
  org: { name: string; lines: string[] };
  /** "PAYMENT RECEIPT", printed in capitals. */
  title?: string;
  details: { label: string; value: string }[];
  amount: { label: string; value: string };
  receivedFrom: { label: string; name: string; lines?: string[] };
  signature?: string;
  paymentFor?: {
    title: string;
    columns: string[];
    rows: { key: string; cells: ReactNode[] }[];
  };
  /** Rows under the table — "Over Payment ₹x". */
  footer?: { label: string; value: string }[];
  className?: string;
}

const HEAD = 'px-5 py-3 text-overline font-regular uppercase text-txn-head bg-list-head-band border-0 border-b border-solid border-txn-rule';
const CELL = 'px-5 py-4 align-top border-0 border-b border-solid border-txn-rule';

export function ReceiptPreview({
  ribbon, org, title = 'PAYMENT RECEIPT', details, amount, receivedFrom, signature = 'Authorized Signature',
  paymentFor, footer = [], className,
}: ReceiptPreviewProps) {
  return (
    <article aria-label={title}
      className={cn('relative box-border w-full max-w-doc mx-auto bg-surface-default shadow-gs-box p-bs-8', className)}>
      {ribbon ? <StatusRibbon label={ribbon.label} tone={ribbon.tone} /> : null}
      <div className="flex flex-col gap-1 ps-10 pb-bs-5 border-0 border-b border-solid border-txn-rule">
        <Text size="body-lg" weight="semibold">{org.name}</Text>
        {org.lines.map((l) => <Text key={l} size="body-sm" tone="secondary">{l}</Text>)}
      </div>
      <p className="m-0 mt-bs-6 text-center text-books-16 font-regular uppercase text-text-default">{title}</p>
      <div className="flex items-start justify-between gap-10 mt-bs-6">
        <dl className="m-0 flex flex-col flex-1 min-w-0">
          {details.map((d) => (
            <div key={d.label} className="flex items-end gap-8 py-3">
              <dt className="w-2/5 shrink-0 text-body text-text-secondary">{d.label}</dt>
              <dd className="m-0 flex-1 min-w-0 pb-2 border-0 border-b border-solid border-txn-rule text-body font-semibold text-text-default">
                {d.value}
              </dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-col items-center justify-center gap-2 w-1/3 shrink-0 py-bs-6 px-bs-4 box-border bg-sales-receipt text-primary-on-primary text-center">
          <span className="text-body">{amount.label}</span>
          <span className="text-books-22 font-semibold">{amount.value}</span>
        </div>
      </div>
      <div className="flex items-end justify-between gap-10 mt-bs-7">
        <div className="flex flex-col gap-1">
          <Text size="body-sm" tone="secondary">{receivedFrom.label}</Text>
          <Text size="body" weight="semibold" tone="link">{receivedFrom.name}</Text>
          {(receivedFrom.lines ?? []).map((l) => <Text key={l} size="body-sm" tone="secondary">{l}</Text>)}
        </div>
        <div className="flex flex-col items-center gap-2 w-1/3 shrink-0">
          <span className="block w-full border-0 border-b border-solid border-txn-rule" aria-hidden="true" />
          <Text size="body-sm" tone="secondary">{signature}</Text>
        </div>
      </div>
      {paymentFor ? (
        <div className="flex flex-col gap-bs-3 mt-bs-8">
          <Text size="body-lg" weight="semibold">{paymentFor.title}</Text>
          <table className="w-full border-collapse text-body">
            <thead>
              <tr>
                {paymentFor.columns.map((c, i) => (
                  <th key={c} scope="col" className={cn(HEAD, i < 2 ? 'text-start' : 'text-end')}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paymentFor.rows.map((r) => (
                <tr key={r.key}>
                  {r.cells.map((c, i) => (
                    <td key={paymentFor.columns[i] ?? i} className={cn(CELL, i < 2 ? 'text-start' : 'text-end')}>{c}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      {footer.length ? (
        <dl className="m-0 mt-bs-4 ms-auto w-1/2 flex flex-col">
          {footer.map((f) => (
            <div key={f.label} className="flex justify-between gap-8 px-5 py-2 text-body">
              <dt className="text-text-secondary">{f.label}</dt>
              <dd className="m-0 text-text-default">{f.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </article>
  );
}
