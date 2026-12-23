import type { ProductColumn, ProductRow, SelectOption } from '@canon';
import { SC_UNITS } from '../data/salescontracts';
import type { ContractItem } from '../data/salescontracts';

/**
 * The contract item grid — Books' Contract Items (Unit / Volume Pricing) on the
 * canon's `ProductTable`, shared by NewSalesContract.tsx and
 * NewPurchaseAgreement.tsx. One grid row is one price range; a Volume Pricing
 * item is several rows, gathered back into the item by the key in the row id.
 */

let seq = 0;
/** A blank contract line, its key prefixed so the two forms' keys never collide. */
export const blankContractItem = (prefix = 'ci'): ContractItem => {
  seq += 1;
  const key = `${prefix}-${Date.now()}-${seq}`;
  return { key, itemId: '', description: '', unit: '', method: 'unit', tiers: [{ key: `${key}-1`, start: '1', end: '1', price: '' }] };
};

const METHODS: SelectOption[] = [
  { value: 'unit', label: 'Unit Pricing' },
  { value: 'volume', label: 'Volume Pricing' },
];

/** Books' Contract Items grid: Item Details · Unit · Pricing Method · Start / End Quantity · Price. */
export const contractColumns = (itemOptions: SelectOption[]): ProductColumn[] => [
  {
    id: 'item', label: 'Item Details', kind: 'select', width: 260, min: 180, flex: true, required: true,
    options: itemOptions, placeholder: 'Type or click to select an item.',
  },
  { id: 'unit', label: 'Unit', kind: 'select', width: 110, min: 90, options: SC_UNITS, placeholder: 'Unit' },
  { id: 'method', label: 'Pricing Method', kind: 'select', width: 150, min: 130, options: METHODS },
  { id: 'start', label: 'Start Quantity', kind: 'input', width: 120, min: 90, format: 'numeric' },
  { id: 'end', label: 'End Quantity', kind: 'input', width: 120, min: 90, format: 'numeric', placeholder: '∞' },
  { id: 'price', label: 'Price', kind: 'input', width: 120, min: 90, format: 'decimal', required: true, placeholder: '0.00' },
];

//  A row is one price range; its id carries the item it belongs to, so the
//  ranges of one Volume Pricing item can be gathered back into that item.
const SEP = '~';
const itemKeyOf = (rowId: string) => rowId.split(SEP)[0];
const tierKeyOf = (rowId: string) => rowId.split(SEP)[1] ?? `${itemKeyOf(rowId)}-1`;

export const contractRows = (items: ContractItem[]): ProductRow[] => items.flatMap((it) => it.tiers.map((t) => ({
  id: `${it.key}${SEP}${t.key}`,
  kind: 'item' as const,
  values: { item: it.itemId, unit: it.unit, method: it.method, start: t.start, end: t.end, price: t.price },
})));

export type ContractPick = (itemId: string) => { unit?: string; description?: string; price?: string };

/**
 * The grid's rows back into contract items. An item-level cell (item, unit,
 * method) can be edited on any of an item's ranges — the one that differs from
 * the item as it was is the edit. Picking an item fills its unit, description
 * and first price, as Books' `onPickItem` does.
 */
export function contractItemsFrom(rows: ProductRow[], prev: ContractItem[], pick: ContractPick): ContractItem[] {
  const order: string[] = [];
  const groups = new Map<string, ProductRow[]>();
  rows.forEach((r) => {
    if (r.kind !== 'item') return;
    const k = itemKeyOf(r.id);
    if (!groups.has(k)) { groups.set(k, []); order.push(k); }
    groups.get(k)?.push(r);
  });
  return order.map((k) => {
    const g = groups.get(k) ?? [];
    const old = prev.find((p) => p.key === k);
    const field = (f: 'item' | 'unit' | 'method', was: string) =>
      g.find((r) => (r.values?.[f] ?? '') !== was)?.values?.[f] ?? was;
    const itemId = field('item', old?.itemId ?? '');
    let unit = field('unit', old?.unit ?? '');
    const method: ContractItem['method'] = field('method', old?.method ?? 'unit') === 'volume' ? 'volume' : 'unit';
    let description = old?.description ?? '';
    let tiers = g.map((r) => ({
      key: tierKeyOf(r.id), start: r.values?.start ?? '', end: r.values?.end ?? '', price: r.values?.price ?? '',
    }));
    if (itemId && itemId !== (old?.itemId ?? '')) {
      const p = pick(itemId);
      unit = p.unit ?? unit;
      description = p.description ?? description;
      if (p.price !== undefined && !tiers[0].price.trim()) tiers = tiers.map((t, i) => (i === 0 ? { ...t, price: p.price ?? '' } : t));
    }
    if (method === 'unit') tiers = [{ ...tiers[0], start: '1', end: '1' }];
    //  Switching to Volume Pricing opens the first range from 1 with no end.
    if (method === 'volume' && old?.method === 'unit' && tiers.length === 1) tiers = [{ ...tiers[0], start: '1', end: '' }];
    return { key: k, itemId, description, unit, method, tiers };
  });
}

/**
 * The row ⋯: Clone copies the whole item; Insert New Row adds a price range to
 * a Volume Pricing item (a new item under a Unit Pricing one); Insert Header
 * has no meaning on a contract and adds a new item.
 */
export function contractRowMenu(
  items: ContractItem[], rowId: string, action: 'clone' | 'insert-row' | 'insert-header', prefix: string,
): ContractItem[] {
  const k = itemKeyOf(rowId);
  const i = items.findIndex((x) => x.key === k);
  if (i < 0) return items;
  const it = items[i];
  const insert = (next: ContractItem) => [...items.slice(0, i + 1), next, ...items.slice(i + 1)];
  if (action === 'clone') {
    const nk = blankContractItem(prefix).key;
    return insert({ ...it, key: nk, tiers: it.tiers.map((t, j) => ({ ...t, key: `${nk}-${j + 1}` })) });
  }
  if (action === 'insert-row' && it.method === 'volume') {
    const last = it.tiers[it.tiers.length - 1];
    const start = String((Number(last?.end) || Number(last?.start) || 0) + 1);
    seq += 1;
    return items.map((x) => (x.key === k
      ? { ...x, tiers: [...x.tiers, { key: `${k}-${Date.now()}-${seq}`, start, end: '', price: '' }] } : x));
  }
  return insert(blankContractItem(prefix));
}

