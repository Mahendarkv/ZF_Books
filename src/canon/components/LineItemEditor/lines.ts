/** A row of `LineItemEditor`, and the two helpers it uses. Internal to the canon. */

export interface LineItem {
  key: string;
  itemId: string;
  description: string;
  qty: string;
  rate: string;
  discount: string;
  tax: string;
  /** The account the row is booked to — a purchase (bill) row's ACCOUNT column. */
  account?: string;
}

export const lineAmount = (l: Pick<LineItem, 'qty' | 'rate' | 'discount'>) => {
  const gross = (Number(l.qty) || 0) * (Number(l.rate) || 0);
  return gross - (gross * (Number(l.discount) || 0)) / 100;
};

let seq = 0;
export const blankLine = (): LineItem => {
  seq += 1;
  return { key: `line-${Date.now()}-${seq}`, itemId: '', description: '', qty: '1.00', rate: '0.00', discount: '0', tax: '' };
};
