import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { Text } from '../../primitives';
import { ComboSelect } from '../ComboSelect/ComboSelect';
import type { ComboOption } from '../ComboSelect/ComboSelect';
import { FieldInput } from '../FieldInput/FieldInput';
import { blankLine, lineAmount } from './lines';
import type { LineItem } from './lines';

/**
 * LINE ITEM EDITOR — Books' transaction item table (zohobooks_web
 * txn-creation.scss `.item-table-label` / `.line-item-table-light`,
 * templates/components/txn-fields/layouts/txn-lineitem.hbs), exactly:
 *  · a 48px "Item Table" label row with a 1px top rule and 6px top corners;
 *  · a header of 11px uppercase labels (0.6px tracking, #6C718A) — ITEM
 *    DETAILS, [ACCOUNT], QUANTITY, RATE, [DISCOUNT], TAX, AMOUNT — on white
 *    (a bill's table books each row to an account: `accountOptions`);
 *  · rows whose cells carry 1px #EBEAF2 borders: the item picker ("Type or click
 *    to select an item."), quantity and rate right-aligned, the tax picker
 *    ("Select a Tax") and the amount — semibold, black, right-aligned;
 *  · a remove ✕ beside every row but the last remaining one;
 *  · under the table, "Add New Row" and "Add Items in Bulk".
 *
 * Amounts are computed here (quantity × rate, less a line discount %); the caller
 * fills a row's rate, tax and description when an item is picked (`onPickItem`).
 */

export type { LineItem } from './lines';

export interface LineItemEditorProps {
  items: LineItem[];
  onChange: (next: LineItem[]) => void;
  itemOptions: ComboOption[];
  taxOptions: ComboOption[];
  /** Fields to fill when an item is picked — its rate, tax and description. */
  onPickItem?: (itemId: string) => Partial<LineItem>;
  /** Books shows a DISCOUNT column when discounts are at line level. */
  showDiscount?: boolean;
  /** A purchase table's ACCOUNT column (bills): the accounts a row can be booked to. */
  accountOptions?: ComboOption[];
  /** Rows whose account is missing when saving. */
  invalidAccountKeys?: ReadonlySet<string>;
  format: (amount: number) => string;
  /** Rows to mark invalid (no item picked when saving). */
  invalidKeys?: ReadonlySet<string>;
  onBulkAdd?: () => void;
  title?: string;
  /** Right side of the label row — Books' "Bulk Actions". */
  titleTrailing?: ReactNode;
  className?: string;
}

const HEAD = 'px-5 py-4 text-overline font-regular uppercase text-txn-head text-start border border-solid border-txn-rule bg-surface-default';
const CELL = 'px-5 py-4 align-top border border-solid border-txn-rule';

export function LineItemEditor({
  items, onChange, itemOptions, taxOptions, onPickItem, showDiscount = false, accountOptions, invalidAccountKeys, format,
  invalidKeys, onBulkAdd, title = 'Item Table', titleTrailing, className,
}: LineItemEditorProps) {
  const set = (key: string, patch: Partial<LineItem>) => onChange(items.map((l) => (l.key === key ? { ...l, ...patch } : l)));
  return (
    <div className={cn('flex flex-col w-full', className)}>
      <div className="flex items-center justify-between h-item-table-label px-5 border-0 border-t border-x border-solid border-txn-rule rounded-t-md bg-surface-default">
        <Text as="h3" size="body-lg" weight="semibold">{title}</Text>
        {titleTrailing}
      </div>
      <div className="w-full overflow-x-auto">
        <table className="w-full border-collapse text-body">
          <thead>
            <tr>
              <th scope="col" className={cn(HEAD, accountOptions ? 'w-1/4' : 'w-1/3')}>Item Details</th>
              {accountOptions ? <th scope="col" className={cn(HEAD, 'w-1/6')}>Account</th> : null}
              <th scope="col" className={cn(HEAD, 'text-end w-1/8')}>Quantity</th>
              <th scope="col" className={cn(HEAD, 'text-end w-1/8')}>Rate</th>
              {showDiscount ? <th scope="col" className={cn(HEAD, 'text-end w-1/8')}>Discount</th> : null}
              <th scope="col" className={cn(HEAD, 'w-1/6')}>Tax</th>
              <th scope="col" className={cn(HEAD, 'text-end w-1/6')}>Amount</th>
            </tr>
          </thead>
          <tbody>
            {items.map((l, i) => (
              <tr key={l.key} className="group/line">
                <td className={CELL}>
                  <div className="flex flex-col gap-2">
                    <ComboSelect
                      options={itemOptions}
                      value={l.itemId}
                      placeholder="Type or click to select an item."
                      ariaLabel={`Item, row ${i + 1}`}
                      invalid={invalidKeys?.has(l.key)}
                      onChange={(v) => set(l.key, { itemId: v, ...(v && onPickItem ? onPickItem(v) : {}) })}
                    />
                    {l.itemId ? (
                      <FieldInput multiline rows={2} value={l.description} ariaLabel={`Description, row ${i + 1}`}
                        placeholder="Add a description to your item" onChange={(v) => set(l.key, { description: v })} />
                    ) : null}
                  </div>
                </td>
                {accountOptions ? (
                  <td className={CELL}>
                    <ComboSelect options={accountOptions} value={l.account ?? ''} placeholder="Select an account"
                      ariaLabel={`Account, row ${i + 1}`} invalid={invalidAccountKeys?.has(l.key)}
                      onChange={(v) => set(l.key, { account: v })} />
                  </td>
                ) : null}
                <td className={CELL}>
                  <FieldInput type="number" value={l.qty} ariaLabel={`Quantity, row ${i + 1}`} className="text-end"
                    onChange={(v) => set(l.key, { qty: v })} />
                </td>
                <td className={CELL}>
                  <FieldInput type="number" value={l.rate} ariaLabel={`Rate, row ${i + 1}`} className="text-end"
                    onChange={(v) => set(l.key, { rate: v })} />
                </td>
                {showDiscount ? (
                  <td className={CELL}>
                    <FieldInput type="number" value={l.discount} ariaLabel={`Discount, row ${i + 1}`} className="text-end"
                      suffix="%" onChange={(v) => set(l.key, { discount: v })} />
                  </td>
                ) : null}
                <td className={CELL}>
                  <ComboSelect options={taxOptions} value={l.tax} placeholder="Select a Tax" ariaLabel={`Tax, row ${i + 1}`}
                    onChange={(v) => set(l.key, { tax: v })} />
                </td>
                <td className={cn(CELL, 'text-end')}>
                  <div className="flex items-start justify-end gap-2">
                    <span className="inline-block pt-3 font-semibold text-txn-amount">{format(lineAmount(l))}</span>
                    {items.length > 1 ? (
                      <button type="button" aria-label={`Remove row ${i + 1}`} onClick={() => onChange(items.filter((x) => x.key !== l.key))}
                        className={cn(
                          'grid place-items-center size-8 mt-1 -me-3 shrink-0 p-0 border-0 rounded-sm bg-transparent cursor-pointer text-danger-text',
                          'opacity-0 group-hover/line:opacity-100 focus-visible:opacity-100',
                          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
                        )}>
                        <svg viewBox="0 0 512 512" aria-hidden focusable="false" fill="currentColor" className="block size-icon-xs">
                          <path d="M318.9 243.3 457 105.2c13.7-13.7 13.7-36 0-49.7l-.5-.5c-13.7-13.7-36-13.7-49.7 0L268.7 193.1c-6.9 6.9-18.2 6.9-25.1 0L105.2 55c-13.7-13.7-36-13.7-49.7 0l-.5.5c-13.7 13.7-13.7 36 0 49.7l138.1 138.1c6.9 6.9 6.9 18.2 0 25.1L55 406.8c-13.7 13.7-13.7 36 0 49.7l.5.5c13.7 13.7 36 13.7 49.7 0l138.1-138.1c6.9-6.9 18.2-6.9 25.1 0L406.5 457c13.7 13.7 36 13.7 49.7 0l.5-.5c13.7-13.7 13.7-36 0-49.7L318.6 268.7c-6.6-7.4-6.6-18.3.3-25.4z" />
                        </svg>
                      </button>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center gap-5 mt-5">
        <button type="button" onClick={() => onChange([...items, blankLine()])}
          className={cn(
            'inline-flex items-center gap-3 h-control px-5 border border-solid border-txn-rule rounded-md cursor-pointer',
            'bg-list-count text-body text-list-count-text',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
          )}>
          <svg viewBox="0 0 512 512" aria-hidden focusable="false" fill="currentColor" className="block size-icon-sm text-list-caret">
            <path d="M256 15C122.9 15 15 122.9 15 256s107.9 241 241 241 241-107.9 241-241S389.1 15 256 15zm122 263H278v100c0 12.2-9.8 22-22 22s-22-9.8-22-22V278H134c-12.2 0-22-9.8-22-22s9.8-22 22-22h100V134c0-12.2 9.8-22 22-22s22 9.8 22 22v100h100c12.2 0 22 9.8 22 22s-9.8 22-22 22z" />
          </svg>
          Add New Row
        </button>
        {onBulkAdd ? (
          <button type="button" onClick={onBulkAdd}
            className={cn(
              'inline-flex items-center gap-3 h-control px-5 border border-solid border-txn-rule rounded-md cursor-pointer',
              'bg-list-count text-body text-list-count-text',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
            )}>
            <svg viewBox="0 0 512 512" aria-hidden focusable="false" fill="currentColor" className="block size-icon-sm text-list-caret">
              <path d="M256 15C122.9 15 15 122.9 15 256s107.9 241 241 241 241-107.9 241-241S389.1 15 256 15zm122 263H278v100c0 12.2-9.8 22-22 22s-22-9.8-22-22V278H134c-12.2 0-22-9.8-22-22s9.8-22 22-22h100V134c0-12.2 9.8-22 22-22s22 9.8 22 22v100h100c12.2 0 22 9.8 22 22s-9.8 22-22 22z" />
            </svg>
            Add Items in Bulk
          </button>
        ) : null}
      </div>
    </div>
  );
}
