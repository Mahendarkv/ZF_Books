import { cn } from '../../utils/cn';
import { Text } from '../../primitives';
import { FieldInput } from '../FieldInput/FieldInput';

/**
 * SUMMARY TOTALS — Books' totals box under a transaction's item table
 * (zohobooks_web layout.scss `.total-section-bg`: #FAFAFC, `rounded-xlg`,
 * 15 / 10 padding): Sub Total; an editable Discount (%) and Adjustment with the
 * amounts they produce; the tax lines; then a rule and "Total ( ₹ )" in
 * semibold. Every figure is pre-formatted by the caller.
 */

export interface SummaryTotalsProps {
  subTotal: string;
  discount?: { value: string; onChange: (next: string) => void; amount: string };
  /** Tax lines, e.g. "CGST9 (9%)". */
  taxes?: { label: string; amount: string }[];
  adjustment?: { value: string; onChange: (next: string) => void; amount: string };
  total: string;
  totalLabel?: string;
  className?: string;
}

const ROW = 'flex items-center justify-between gap-6 py-3 text-body';

export function SummaryTotals({
  subTotal, discount, taxes = [], adjustment, total, totalLabel = 'Total ( ₹ )', className,
}: SummaryTotalsProps) {
  return (
    <section aria-label="Totals" className={cn('box-border w-full rounded-xlg bg-txn-totals px-bs-4 py-bs-3', className)}>
      <div className={ROW}>
        <Text as="span" size="body" weight="medium">Sub Total</Text>
        <Text as="span" size="body" weight="medium">{subTotal}</Text>
      </div>
      {discount ? (
        <div className={ROW}>
          <span className="flex items-center gap-5 flex-1 min-w-0">
            <Text as="span" size="body">Discount</Text>
            <span className="w-field-label">
              <FieldInput type="number" value={discount.value} onChange={discount.onChange} ariaLabel="Discount" suffix="%" className="text-end" />
            </span>
          </span>
          <Text as="span" size="body">{discount.amount}</Text>
        </div>
      ) : null}
      {taxes.map((t) => (
        <div key={t.label} className={ROW}>
          <Text as="span" size="body">{t.label}</Text>
          <Text as="span" size="body">{t.amount}</Text>
        </div>
      ))}
      {adjustment ? (
        <div className={ROW}>
          <span className="flex items-center gap-5 flex-1 min-w-0">
            <Text as="span" size="body">Adjustment</Text>
            <span className="w-field-label">
              <FieldInput type="number" value={adjustment.value} onChange={adjustment.onChange} ariaLabel="Adjustment" className="text-end" />
            </span>
          </span>
          <Text as="span" size="body">{adjustment.amount}</Text>
        </div>
      ) : null}
      <div className="flex items-center justify-between gap-6 mt-3 pt-5 border-0 border-t border-solid border-txn-rule">
        <span className="text-books-15 font-semibold text-text-default">{totalLabel}</span>
        <span className="text-books-15 font-semibold text-text-default">{total}</span>
      </div>
    </section>
  );
}
