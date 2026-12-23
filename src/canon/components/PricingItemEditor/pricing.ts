/** A row of `PricingItemEditor`, and the blank-row helpers it uses. Internal to the canon. */

export interface PricingTier {
  key: string;
  start: string;
  end: string;
  price: string;
}

export interface PricingItem {
  key: string;
  itemId: string;
  description: string;
  unit: string;
  method: 'unit' | 'volume';
  tiers: PricingTier[];
}

let seq = 0;
const nextKey = (p: string) => { seq += 1; return `${p}-${Date.now()}-${seq}`; };

export const blankPricingTier = (start = '1', end = '1'): PricingTier => ({ key: nextKey('tier'), start, end, price: '' });
export const blankPricingItem = (): PricingItem => ({
  key: nextKey('ci'), itemId: '', description: '', unit: '', method: 'unit', tiers: [blankPricingTier()],
});
