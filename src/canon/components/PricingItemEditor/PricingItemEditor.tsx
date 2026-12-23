import { Fragment } from 'react';
import { cn } from '../../utils/cn';
import { Text } from '../../primitives';
import { ComboSelect } from '../ComboSelect/ComboSelect';
import type { ComboOption } from '../ComboSelect/ComboSelect';
import { FieldInput } from '../FieldInput/FieldInput';
import { blankPricingItem, blankPricingTier } from './pricing';
import type { PricingItem, PricingTier } from './pricing';

/**
 * PRICING ITEM EDITOR — Books' item table on a Sales Contract (zohobooks_web
 * templates/salescontracts/new.hbs `#lineitems-section`,
 * templates/components/invoices/inv-lineitem.hbs `isSalesContract`,
 * controllers/salescontracts/new.ts `baseHeaderColumns`), exactly:
 *  · the 48px "Item Details" label row over `.line-item-table-light`;
 *  · ITEM NAME · UNIT · PRICING METHOD · START QUANTITY · END QUANTITY · PRICE —
 *    11px uppercase #6C718A headers, 1px #EBEAF2 cells;
 *  · Unit Pricing: one price, the quantity range shown as a disabled 1 – 1;
 *  · Volume Pricing: one row per range (start, end, price — an empty end means
 *    "and above"), a ✕ to remove a range once there are two, and "Add New Range"
 *    under the last one; the item, unit and method cells span every range;
 *  · under the table, "Add New Item" and "Add Items in Bulk".
 *
 * The caller fills a row's unit, description and first price when an item is
 * picked (`onPickItem`) and marks rows Books rejects on save (`invalidKeys` for
 * "Enter a valid Item Name", `invalidPrices` for "Enter the Item Price").
 */

export type { PricingItem, PricingTier } from './pricing';

export interface PricingItemEditorProps {
  items: PricingItem[];
  onChange: (next: PricingItem[]) => void;
  itemOptions: ComboOption[];
  unitOptions: ComboOption[];
  /** Fills a row when an item is picked: unit, description, a first price. */
  onPickItem?: (itemId: string) => { unit?: string; description?: string; price?: string };
  /** Item rows with no item picked. */
  invalidKeys?: ReadonlySet<string>;
  /** Pricing ranges (tier keys) with no price. */
  invalidPrices?: ReadonlySet<string>;
  onBulkAdd?: () => void;
  /** The label band. Books: "Item Details". */
  title?: string;
  className?: string;
}

const HEAD = 'px-5 py-4 text-overline font-regular uppercase text-txn-head text-start border border-solid border-txn-rule bg-surface-default';
const CELL = 'px-5 py-4 align-top border border-solid border-txn-rule';
const PILL = cn(
  'inline-flex items-center gap-3 h-control px-5 border border-solid border-txn-rule rounded-md cursor-pointer',
  'bg-list-count text-body text-list-count-text',
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
);
const PLUS = 'M256 15C122.9 15 15 122.9 15 256s107.9 241 241 241 241-107.9 241-241S389.1 15 256 15zm122 263H278v100c0 12.2-9.8 22-22 22s-22-9.8-22-22V278H134c-12.2 0-22-9.8-22-22s9.8-22 22-22h100V134c0-12.2 9.8-22 22-22s22 9.8 22 22v100h100c12.2 0 22 9.8 22 22s-9.8 22-22 22z';
const CROSS = 'M318.9 243.3 457 105.2c13.7-13.7 13.7-36 0-49.7l-.5-.5c-13.7-13.7-36-13.7-49.7 0L268.7 193.1c-6.9 6.9-18.2 6.9-25.1 0L105.2 55c-13.7-13.7-36-13.7-49.7 0l-.5.5c-13.7 13.7-13.7 36 0 49.7l138.1 138.1c6.9 6.9 6.9 18.2 0 25.1L55 406.8c-13.7 13.7-13.7 36 0 49.7l.5.5c13.7 13.7 36 13.7 49.7 0l138.1-138.1c6.9-6.9 18.2-6.9 25.1 0L406.5 457c13.7 13.7 36 13.7 49.7 0l.5-.5c13.7-13.7 13.7-36 0-49.7L318.6 268.7c-6.6-7.4-6.6-18.3.3-25.4z';

const METHODS: ComboOption[] = [
  { value: 'unit', label: 'Unit Pricing' },
  { value: 'volume', label: 'Volume Pricing' },
];

function Glyph({ d, className }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 512 512" aria-hidden focusable="false" fill="currentColor" className={cn('block', className)}>
      <path d={d} />
    </svg>
  );
}

export function PricingItemEditor({
  items, onChange, itemOptions, unitOptions, onPickItem, invalidKeys, invalidPrices, onBulkAdd,
  title = 'Item Details', className,
}: PricingItemEditorProps) {
  const set = (key: string, patch: Partial<PricingItem>) => onChange(items.map((it) => (it.key === key ? { ...it, ...patch } : it)));
  const setTier = (it: PricingItem, tierKey: string, patch: Partial<PricingTier>) =>
    set(it.key, { tiers: it.tiers.map((t) => (t.key === tierKey ? { ...t, ...patch } : t)) });
  const addRange = (it: PricingItem) => {
    const last = it.tiers[it.tiers.length - 1];
    //  Books starts the new range one past the last one's end (`findNextImmediateNumber`).
    const start = last?.end ? String(Number(last.end) + 1) : '';
    set(it.key, { tiers: [...it.tiers, { ...blankPricingTier(start, ''), price: '' }] });
  };
  const setMethod = (it: PricingItem, method: 'unit' | 'volume') => {
    const first = it.tiers[0] ?? blankPricingTier();
    set(it.key, {
      method,
      tiers: method === 'unit' ? [{ ...first, start: '1', end: '1' }] : [{ ...first, start: '1', end: '' }],
    });
  };

  const itemCell = (it: PricingItem, i: number, rowSpan: number) => (
    <td className={cn(CELL, 'group/item')} rowSpan={rowSpan}>
      <div className="flex items-start gap-2">
        <div className="flex flex-col gap-2 flex-1 min-w-0">
          <ComboSelect
            options={itemOptions}
            value={it.itemId}
            placeholder="Type or click to select an item."
            ariaLabel={`Item Name, row ${i + 1}`}
            invalid={invalidKeys?.has(it.key)}
            onChange={(v) => {
              const fill = v && onPickItem ? onPickItem(v) : {};
              set(it.key, {
                itemId: v,
                unit: fill.unit ?? it.unit,
                description: fill.description ?? it.description,
                tiers: fill.price !== undefined && it.tiers.length
                  ? [{ ...it.tiers[0], price: fill.price }, ...it.tiers.slice(1)] : it.tiers,
              });
            }}
          />
          {it.itemId ? (
            <FieldInput multiline rows={2} value={it.description} ariaLabel={`Description, row ${i + 1}`}
              placeholder="Add a description to your item" onChange={(v) => set(it.key, { description: v })} />
          ) : null}
        </div>
        {items.length > 1 ? (
          <button type="button" aria-label={`Remove item, row ${i + 1}`} onClick={() => onChange(items.filter((x) => x.key !== it.key))}
            className={cn(
              'grid place-items-center size-8 mt-1 shrink-0 p-0 border-0 rounded-sm bg-transparent cursor-pointer text-danger-text',
              'opacity-0 group-hover/item:opacity-100 focus-visible:opacity-100',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
            )}>
            <Glyph d={CROSS} className="size-icon-xs" />
          </button>
        ) : null}
      </div>
    </td>
  );
  const unitCell = (it: PricingItem, i: number, rowSpan: number) => (
    <td className={CELL} rowSpan={rowSpan}>
      <ComboSelect options={unitOptions} value={it.unit} placeholder="Unit" ariaLabel={`Unit, row ${i + 1}`} clearable
        onChange={(v) => set(it.key, { unit: v })} />
    </td>
  );
  const methodCell = (it: PricingItem, i: number, rowSpan: number) => (
    <td className={CELL} rowSpan={rowSpan}>
      <ComboSelect options={METHODS} value={it.method} ariaLabel={`Pricing Method, row ${i + 1}`}
        onChange={(v) => setMethod(it, v === 'volume' ? 'volume' : 'unit')} />
    </td>
  );
  const priceInput = (it: PricingItem, t: PricingTier, i: number, r: number) => (
    <FieldInput type="number" value={t.price} className="text-end" invalid={invalidPrices?.has(t.key)}
      ariaLabel={it.method === 'volume' ? `Price, row ${i + 1}, range ${r + 1}` : `Price, row ${i + 1}`}
      onChange={(v) => setTier(it, t.key, { price: v })} />
  );

  return (
    <div className={cn('flex flex-col w-full', className)}>
      <div className="flex items-center h-item-table-label px-5 border-0 border-t border-x border-solid border-txn-rule rounded-t-md bg-surface-default">
        <Text as="h3" size="body-lg" weight="semibold">{title}</Text>
      </div>
      <div className="w-full overflow-x-auto">
        <table className="w-full border-collapse text-body">
          <thead>
            <tr>
              <th scope="col" className={cn(HEAD, 'w-1/4')}>Item Name</th>
              <th scope="col" className={cn(HEAD, 'w-1/8')}>Unit</th>
              <th scope="col" className={cn(HEAD, 'w-1/6')}>Pricing Method</th>
              <th scope="col" className={cn(HEAD, 'text-end w-1/8')}>Start Quantity</th>
              <th scope="col" className={cn(HEAD, 'text-end w-1/8')}>End Quantity</th>
              <th scope="col" className={cn(HEAD, 'text-end w-1/6')}>Price</th>
            </tr>
          </thead>
          <tbody>
            {items.map((it, i) => {
              if (it.method === 'unit') {
                const t = it.tiers[0] ?? blankPricingTier();
                return (
                  <tr key={it.key}>
                    {itemCell(it, i, 1)}
                    {unitCell(it, i, 1)}
                    {methodCell(it, i, 1)}
                    <td className={CELL}>
                      <FieldInput value="1" disabled ariaLabel={`Start Quantity, row ${i + 1}`} className="text-end" onChange={() => undefined} />
                    </td>
                    <td className={CELL}>
                      <FieldInput value="1" disabled ariaLabel={`End Quantity, row ${i + 1}`} className="text-end" onChange={() => undefined} />
                    </td>
                    <td className={CELL}>{priceInput(it, t, i, 0)}</td>
                  </tr>
                );
              }
              const span = it.tiers.length + 1;
              return (
                <Fragment key={it.key}>
                  {it.tiers.map((t, r) => (
                    <tr key={t.key}>
                      {r === 0 ? <>{itemCell(it, i, span)}{unitCell(it, i, span)}{methodCell(it, i, span)}</> : null}
                      <td className={CELL}>
                        <FieldInput type="number" value={t.start} className="text-end" ariaLabel={`Start Quantity, row ${i + 1}, range ${r + 1}`}
                          onChange={(v) => setTier(it, t.key, { start: v })} />
                      </td>
                      <td className={CELL}>
                        <FieldInput type="number" value={t.end} className="text-end" ariaLabel={`End Quantity, row ${i + 1}, range ${r + 1}`}
                          onChange={(v) => setTier(it, t.key, { end: v })} />
                      </td>
                      <td className={CELL}>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 min-w-0">{priceInput(it, t, i, r)}</div>
                          {it.tiers.length > 1 ? (
                            <button type="button" aria-label={`Remove Range ${r + 1}, row ${i + 1}`}
                              onClick={() => set(it.key, { tiers: it.tiers.filter((x) => x.key !== t.key) })}
                              className={cn(
                                'grid place-items-center size-8 shrink-0 p-0 border-0 rounded-sm bg-transparent cursor-pointer text-text-secondary',
                                'hover:text-danger-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
                              )}>
                              <Glyph d={CROSS} className="size-icon-xs" />
                            </button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  ))}
                  <tr>
                    <td className={CELL} colSpan={3}>
                      <button type="button" onClick={() => addRange(it)}
                        className={cn(
                          'inline-flex items-center gap-2 p-0 border-0 bg-transparent cursor-pointer text-body text-text-default',
                          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
                        )}>
                        <Glyph d={PLUS} className="size-icon-sm text-list-caret" />
                        Add New Range
                      </button>
                    </td>
                  </tr>
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="flex items-center gap-5 mt-5">
        <button type="button" className={PILL} onClick={() => onChange([...items, blankPricingItem()])}>
          <Glyph d={PLUS} className="size-icon-sm text-list-caret" />
          Add New Item
        </button>
        {onBulkAdd ? (
          <button type="button" className={PILL} onClick={onBulkAdd}>
            <Glyph d={PLUS} className="size-icon-sm text-list-caret" />
            Add Items in Bulk
          </button>
        ) : null}
      </div>
    </div>
  );
}
