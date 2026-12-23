/**
 * MANUAL JOURNALS — Books' Accountant → Manual Journals (zohobooks_web
 * templates/accountant/journals/list.hbs, list/details.hbs, new.hbs;
 * controllers/accountant/journals/list.js; utils/list-entity-properties.js
 * `journal`).
 *
 * The org has one journal, a DRAFT: drafts don't post, so every report and the
 * Chart of Accounts stay as the posted sales and purchases leave them. Publish
 * it in the app and screens/useAccounting.ts posts it — Petty Cash, short by
 * ₹30,798.55 after the two bills were paid from it, is topped up by the owner.
 */

export type JournalStatus = 'draft' | 'published';
export type ReportingMethod = 'accrual_and_cash' | 'accrual' | 'cash';

export interface JournalLine {
  key: string;
  account: string;
  description: string;
  /** A customer or vendor id ('' for none) — Books' "Contact (INR)". */
  contact: string;
  debit: string;
  credit: string;
}

export interface Journal {
  id: string;
  date: string;          // dd/MM/yyyy
  number: string;
  reference: string;
  notes: string;
  reportingMethod: ReportingMethod;
  currency: string;
  lines: JournalLine[];
  status: JournalStatus;
  createdBy: string;
  attachments: string[];
}

export const JOURNALS: Journal[] = [
  {
    id: 'mj-1', date: '30/11/2026', number: '1', reference: 'PC-TOPUP-NOV', reportingMethod: 'accrual_and_cash', currency: 'INR',
    notes: 'Capital introduced by the owner to fund the petty cash used for the June bill payments.',
    lines: [
      { key: 'l1', account: 'Petty Cash', description: 'Petty cash top-up', contact: '', debit: '35000.00', credit: '' },
      { key: 'l2', account: 'Owner\'s Equity', description: 'Capital introduced', contact: '', debit: '', credit: '35000.00' },
    ],
    status: 'draft', createdBy: 'Jenner', attachments: [],
  },
];

export const JOURNAL_VIEWS = [
  { id: 'all', label: 'All Journals' },
  { id: 'draft', label: 'Draft Journals' },
  { id: 'published', label: 'Published Journals' },
];

export const JOURNAL_STATUS: Record<JournalStatus, string> = { draft: 'Draft', published: 'Published' };

export const REPORTING_METHODS: { value: ReportingMethod; label: string }[] = [
  { value: 'accrual_and_cash', label: 'Accrual and Cash' },
  { value: 'accrual', label: 'Accrual Only' },
  { value: 'cash', label: 'Cash Only' },
];

export const JOURNAL_COPY = {
  title: 'Manual Journals',
  journal: 'Journal',
  newJournal: 'New Journal',
  editJournal: 'Edit Journal',
  date: 'Date',
  number: 'Journal#',
  reference: 'Reference#',
  referenceNumber: 'Reference Number',
  notes: 'Notes',
  notesHelp: 'Max. 500 characters',
  reportingMethod: 'Reporting Method',
  reportingHelp: 'Choose whether you want this journal entry to appear in reports generated on cash basis, accrual basis, or both.',
  currency: 'Currency',
  account: 'Account',
  description: 'Description',
  contact: 'Contact (INR)',
  debits: 'Debits',
  credits: 'Credits',
  debit: 'Debit',
  credit: 'Credit',
  addRow: 'Add New Row',
  subTotal: 'Sub Total',
  total: 'Total (₹)',
  difference: 'Difference',
  attachments: 'Attach File(s) to Journal',
  attachHelp: 'You can upload a maximum of 5 files, 10MB each',
  saveDraft: 'Save as Draft',
  savePublish: 'Save and Publish',
  publish: 'Publish',
  makeRecurring: 'Make Recurring',
  amount: 'Amount',
  status: 'Status',
  createdBy: 'Created By',
  journalDetails: 'Journal Details',
  importJournals: 'Import Journals',
  exportJournals: 'Export Journals',
  introTitle: 'Start making journal entries.',
  introMessage: 'You can transfer & adjust money between accounts.',
  introAction: 'Create new journal',
  empty: 'There are no journals created.',
  dateEmpty: 'Journal date is mandatory.',
  numberEmpty: 'Journal# is mandatory.',
  notesEmpty: 'Notes field cannot be left empty.',
  accountEmpty: 'Please select the account',
  unequal: 'Please ensure that the Debits and Credits are equal',
  noAmount: 'Please enter a valid amount as Debit or Credit',
  deleteConfirm: 'Are you sure about deleting this journal entry?',
  created: 'The journal entry has been created.',
  updated: 'The journal entry has been updated.',
  published: 'The journal entry has been published.',
  deleted: 'The journal entry has been deleted.',
};
