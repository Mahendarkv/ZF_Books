import type { ReactNode } from 'react';
import { Stack } from '@canon';
import type { StatusRibbonTone } from '@canon';
import type { TxnLine } from '../data/sales-txn';
import type { Customer } from '../data/customers';
import type { InvoiceStatus } from '../data/invoices';
import type { CnStatus } from '../data/creditnotes';
import { AC_DOWN } from '../data/books-glyphs';

/**
 * Constants and helpers Invoices, Payments Received and Credit Notes share
 * (the components are in salesParts.tsx): glyph slots, Books' status colours
 * (components/common/details-item.js `labelClass`) and ribbon tones, line and
 * address helpers, CSV export.
 */

export const glyph = (node: ReactNode) => <Stack gap={0} className="size-full">{node}</Stack>;
export const caret = <Stack gap={0} className="size-icon-xs p-1 box-border">{AC_DOWN}</Stack>;
export const sparkle = <img src="/illustrations/books/sales/sprakle.svg" alt="" className="size-full" />;

let seq = 0;
export const newLine = (): TxnLine => {
  seq += 1;
  return { key: `line-${Date.now()}-${seq}`, itemId: '', description: '', qty: '1.00', rate: '0.00', discount: '0', tax: '' };
};

export const addressLines = (c?: Customer) => {
  if (!c) return [];
  const a = c.billing;
  return [a.street1, a.street2, a.city, [a.state, a.pin].filter(Boolean).join(' '), 'India'].filter(Boolean);
};

export const INVOICE_TEXT: Record<InvoiceStatus, string> = {
  draft: 'text-txn-draft', sent: 'text-txn-open', overdue: 'text-txn-overdue', partially_paid: 'text-sales-partial',
  paid: 'text-txn-accepted', void: 'text-txn-void',
};
export const INVOICE_RIBBON: Record<InvoiceStatus, StatusRibbonTone> = {
  draft: 'draft', sent: 'open', overdue: 'overdue', partially_paid: 'open', paid: 'success', void: 'void',
};
export const CN_TEXT: Record<CnStatus, string> = {
  draft: 'text-txn-draft', open: 'text-txn-open', closed: 'text-sales-partial', void: 'text-txn-void',
};
export const CN_RIBBON: Record<CnStatus, StatusRibbonTone> = { draft: 'draft', open: 'open', closed: 'success', void: 'void' };

/** CSV download, as the list ⋯ menu's Export does. */
export function downloadCsv(name: string, head: string[], rows: string[][]) {
  const esc = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  const text = [head, ...rows].map((r) => r.map(esc).join(',')).join('\n');
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv' }));
  const a = document.createElement('a');
  a.href = url; a.download = name; a.click();
  URL.revokeObjectURL(url);
}
