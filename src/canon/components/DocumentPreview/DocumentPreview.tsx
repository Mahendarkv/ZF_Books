import { cn } from '../../utils/cn';
import { Text } from '../../primitives';
import { StatusRibbon } from '../StatusRibbon/StatusRibbon';
import type { StatusRibbonTone } from '../StatusRibbon/StatusRibbon';

/**
 * DOCUMENT PREVIEW — a sales transaction as Books renders it on its details
 * page: the printable sheet (zohobooks_web zb-txn-details.scss
 * `.pdf-container`, the "Standard" template) with the status ribbon across its
 * corner — the org block and the document's name and number, Bill To, the
 * dates, the line items (# · Item & Description · Qty · Rate · Amount), the
 * totals stacked on the right with the total in semibold, then Notes and Terms
 * & Conditions.
 */

export interface DocumentPreviewProps {
  ribbon?: { label: string; tone: StatusRibbonTone };
  org: { name: string; lines: string[] };
  /** "QUOTE", "SALES ORDER" — printed in capitals. */
  title: string;
  /** "# QT-000001". */
  number: string;
  billTo?: { name: string; lines?: string[] };
  /** The address block's heading — "Bill To" (sales); a purchase order prints "Vendor Address". */
  billToLabel?: string;
  /** A second address block under the first — a purchase order's "Deliver To". */
  deliverTo?: { label: string; name: string; lines?: string[] };
  meta?: { label: string; value: string }[];
  lines: { key: string; name: string; description?: string; qty: string; rate: string; amount: string }[];
  totals: { label: string; value: string; strong?: boolean }[];
  notes?: string;
  terms?: string;
  className?: string;
}

const HEAD = 'px-5 py-3 text-overline font-regular uppercase text-txn-head bg-list-head-band border-0 border-b border-solid border-txn-rule';
const CELL = 'px-5 py-4 align-top border-0 border-b border-solid border-txn-rule';

export function DocumentPreview({
  ribbon, org, title, number, billTo, billToLabel = 'Bill To', deliverTo, meta = [], lines, totals, notes, terms, className,
}: DocumentPreviewProps) {
  return (
    <article aria-label={`${title} ${number}`}
      className={cn('relative box-border w-full max-w-doc mx-auto bg-surface-default shadow-gs-box p-bs-8', className)}>
      {ribbon ? <StatusRibbon label={ribbon.label} tone={ribbon.tone} /> : null}
      <div className="flex items-start justify-between gap-10">
        <div className="flex flex-col gap-1 ps-10">
          <Text size="body-lg" weight="semibold">{org.name}</Text>
          {org.lines.map((l) => <Text key={l} size="body-sm" tone="secondary">{l}</Text>)}
        </div>
        <div className="flex flex-col items-end gap-1">
          <span className="text-books-28 font-regular uppercase text-text-default">{title}</span>
          <Text size="body" weight="semibold">{number}</Text>
        </div>
      </div>
      <div className="flex items-end justify-between gap-10 mt-bs-6">
        {billTo || deliverTo ? (
          <div className="flex flex-col gap-bs-4">
            {billTo ? (
              <div className="flex flex-col gap-1">
                <Text size="body-sm" tone="secondary">{billToLabel}</Text>
                <Text size="body" weight="semibold" tone="link">{billTo.name}</Text>
                {(billTo.lines ?? []).map((l) => <Text key={l} size="body-sm" tone="secondary">{l}</Text>)}
              </div>
            ) : null}
            {deliverTo ? (
              <div className="flex flex-col gap-1">
                <Text size="body-sm" tone="secondary">{deliverTo.label}</Text>
                <Text size="body" weight="semibold">{deliverTo.name}</Text>
                {(deliverTo.lines ?? []).map((l) => <Text key={l} size="body-sm" tone="secondary">{l}</Text>)}
              </div>
            ) : null}
          </div>
        ) : <span />}
        {meta.length ? (
          <dl className="m-0 grid grid-cols-2 gap-x-8 gap-y-2 text-body">
            {meta.map((m) => (
              <div key={m.label} className="contents">
                <dt className="text-end text-text-secondary">{m.label} :</dt>
                <dd className="m-0 text-end text-text-default">{m.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
      <table className="w-full mt-bs-6 border-collapse text-body">
        <thead>
          <tr>
            <th scope="col" className={cn(HEAD, 'text-start w-10')}>#</th>
            <th scope="col" className={cn(HEAD, 'text-start')}>Item &amp; Description</th>
            <th scope="col" className={cn(HEAD, 'text-end')}>Qty</th>
            <th scope="col" className={cn(HEAD, 'text-end')}>Rate</th>
            <th scope="col" className={cn(HEAD, 'text-end')}>Amount</th>
          </tr>
        </thead>
        <tbody>
          {lines.map((l, i) => (
            <tr key={l.key}>
              <td className={CELL}>{i + 1}</td>
              <td className={CELL}>
                <span className="block text-text-default">{l.name}</span>
                {l.description ? <span className="block text-body-sm text-text-secondary">{l.description}</span> : null}
              </td>
              <td className={cn(CELL, 'text-end')}>{l.qty}</td>
              <td className={cn(CELL, 'text-end')}>{l.rate}</td>
              <td className={cn(CELL, 'text-end')}>{l.amount}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex justify-end mt-bs-4">
        <dl className="m-0 w-1/2 flex flex-col">
          {totals.map((t) => (
            <div key={t.label} className={cn('flex justify-between gap-8 px-5 py-2 text-body',
              t.strong && 'bg-list-head-band font-semibold')}>
              <dt className={t.strong ? 'text-text-default' : 'text-text-secondary'}>{t.label}</dt>
              <dd className="m-0 text-text-default">{t.value}</dd>
            </div>
          ))}
        </dl>
      </div>
      {notes ? (
        <div className="flex flex-col gap-2 mt-bs-6">
          <Text size="body-sm" tone="secondary">Notes</Text>
          <Text size="body" className="whitespace-pre-line">{notes}</Text>
        </div>
      ) : null}
      {terms ? (
        <div className="flex flex-col gap-2 mt-bs-6">
          <Text size="body-sm" tone="secondary">Terms &amp; Conditions</Text>
          <Text size="body" className="whitespace-pre-line">{terms}</Text>
        </div>
      ) : null}
    </article>
  );
}
