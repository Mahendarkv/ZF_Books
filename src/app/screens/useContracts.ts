import { useSyncExternalStore } from 'react';
import { SALES_CONTRACTS } from '../data/salescontracts';
import type { SalesContract } from '../data/salescontracts';
import { RECURRING } from '../data/recurring';
import type { RecurringProfile } from '../data/recurring';

/**
 * Sales Contracts and Scheduled Invoices, as Books keeps them on the server:
 * module stores, so a contract converted to an invoice still shows that invoice
 * under Related Transactions after a visit to Invoices, and a scheduled
 * invoice's child invoices survive leaving the page. In memory for the session.
 */

function store<T>(initial: T[]) {
  let rows = initial;
  const listeners = new Set<() => void>();
  const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
  return {
    update(fn: (rows: T[]) => T[]) { rows = fn(rows); listeners.forEach((l) => l()); },
    use: () => useSyncExternalStore(subscribe, () => rows, () => rows),
  };
}

const contracts = store<SalesContract>(SALES_CONTRACTS);
const recurring = store<RecurringProfile>(RECURRING);

export const updateContracts = contracts.update;
export const useContracts = (): SalesContract[] => contracts.use();
export const updateRecurring = recurring.update;
export const useRecurring = (): RecurringProfile[] => recurring.use();

/** A history line stamped now. */
export const logNow = (text: string, by: string, date: string) => ({
  date, time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }), text, by,
});
