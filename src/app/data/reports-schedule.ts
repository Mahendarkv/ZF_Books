/**
 * REPORT SCHEDULES, SHARING, LAYOUT AND EXPORTS — the state behind Books' report
 * Schedule Report modal (reports/schedular.hbs, schedule-details.hbs), Share
 * Report modal (share-permissions-modal.hbs, common/share-list.hbs), Report
 * Layout options (common/customize-layout-body.hbs, header-footer-elements.hbs)
 * and View Export History. Strings are Books' (zb.* in app/i18n/en).
 */

import type { ShareEntry, SharedWith, TokenOption } from '@canon';

export type Frequency = 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';
export type AttachFormat = 'pdf' | 'csv' | 'xls';

/** Books' schedule frequencies (mirage/fixtures/schedulerreport.js, the server's list). */
export const FREQUENCIES: { value: Frequency; label: string }[] = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'quarterly', label: 'Quarterly' },
  { value: 'yearly', label: 'Yearly' },
];
/** Constants.HOURS / Constants.HALF_HOUR_MINUTES. */
export const HOURS = Array.from({ length: 24 }, (_, h) => String(h).padStart(2, '0'));
export const MINUTES = ['00', '30'];

export const ATTACH_FORMATS: { value: AttachFormat; label: string }[] = [
  { value: 'pdf', label: 'PDF' },
  { value: 'csv', label: 'CSV (Comma Separated Value)' },
  { value: 'xls', label: 'XLS (Microsoft Excel 1997-2004 Compatible)' },
];

/** This org's users and Books' default roles — the recipients and share targets. */
export const REPORT_USERS = [
  { id: 'u-jenner', name: 'Jenner Dopeson', email: 'jenner@meedium.in' },
  { id: 'u-priya', name: 'Priya Raman', email: 'priya@meedium.in' },
  { id: 'u-arjun', name: 'Arjun Mehta', email: 'arjun@meedium.in' },
];
export const REPORT_ROLES = [
  { id: 'r-admin', name: 'Admin' },
  { id: 'r-staff', name: 'Staff' },
  { id: 'r-staff-assigned', name: 'Staff (Assigned Customers Only)' },
  { id: 'r-timesheet', name: 'TimesheetStaff' },
];
export const RECIPIENT_OPTIONS: TokenOption[] = REPORT_USERS.map((u) => ({ value: u.id, label: u.name, description: u.email, group: 'Users' }));

export interface ReportSchedule {
  id: string;
  reportId: string;
  reportName: string;
  frequency: Frequency;
  /** dd/MM/yyyy. */
  startDate: string;
  hours: string;
  minutes: string;
  recipients: string[];
  additional: string;
  format: AttachFormat;
  active: boolean;
}

export interface ReportShare {
  reportId: string;
  sharedWith: SharedWith;
  entries: ShareEntry[];
}

/** Books' "Choose Details to Display" and the report layout (header-footer-elements, customize-layout-body). */
export interface LayoutPrefs {
  orgName: boolean;
  orgLogo: boolean;
  generatedDate: boolean;
  generatedTime: boolean;
  generatedBy: boolean;
  pageNumber: boolean;
  headerEachPage: boolean;
  density: 'classic' | 'compact';
  design: 'default' | 'bordered';
  fit: boolean;
  paper: 'A4' | 'letter';
  orientation: 'portrait' | 'landscape';
}

export const DEFAULT_LAYOUT: LayoutPrefs = {
  orgName: true,
  orgLogo: false,
  generatedDate: true,
  generatedTime: true,
  generatedBy: false,
  pageNumber: true,
  headerEachPage: true,
  density: 'classic',
  design: 'default',
  fit: false,
  paper: 'A4',
  orientation: 'portrait',
};

/** One line of Books' Export History (detailed-reports-line-item.hbs). */
export interface ExportRecord {
  id: string;
  reportName: string;
  /** "From 01/04/2026 To 31/03/2027" · "As of 07/12/2026". */
  period: string;
  /** "PDF" · "XLSX" · "XLS" · "CSV". */
  format: string;
  /** "07/12/2026 04:12 AM". */
  at: string;
  by: string;
  /** The file again, for Download (PDF exports print, so carry none). */
  file?: { name: string; data: string | Uint8Array; type: string };
}

/** Who this org's exports and schedules are by. */
export const CURRENT_USER = REPORT_USERS[0];

const pad = (n: number) => String(n).padStart(2, '0');
export const fmtDay = (d: Date) => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
export const fmtStamp = (d: Date) => {
  const h = d.getHours() % 12 || 12;
  return `${fmtDay(d)} ${pad(h)}:${pad(d.getMinutes())} ${d.getHours() < 12 ? 'AM' : 'PM'}`;
};
export const parseDay = (s: string) => {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s.trim());
  if (!m) return null;
  const d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
  return d.getMonth() === Number(m[2]) - 1 ? d : null;
};

/** The schedule's next run on or after now: its start, stepped by its frequency. */
export function nextRun(s: ReportSchedule, now = new Date()): string {
  const start = parseDay(s.startDate);
  if (!start) return '-';
  const at = new Date(start.getFullYear(), start.getMonth(), start.getDate(), Number(s.hours), Number(s.minutes));
  const step = (d: Date) => {
    if (s.frequency === 'daily') d.setDate(d.getDate() + 1);
    else if (s.frequency === 'weekly') d.setDate(d.getDate() + 7);
    else if (s.frequency === 'monthly') d.setMonth(d.getMonth() + 1);
    else if (s.frequency === 'quarterly') d.setMonth(d.getMonth() + 3);
    else d.setFullYear(d.getFullYear() + 1);
  };
  for (let i = 0; at < now && i < 2000; i += 1) step(at);
  return fmtStamp(at);
}

export const frequencyLabel = (f: Frequency) => FREQUENCIES.find((x) => x.value === f)?.label ?? f;
export const formatLabel = (f: AttachFormat) => (f === 'pdf' ? 'PDF' : f === 'csv' ? 'CSV' : 'XLS');
export const userName = (id: string) => REPORT_USERS.find((u) => u.id === id)?.name ?? id;

const EMAIL = /^[^\s@,]+@[^\s@,]+\.[^\s@,]+$/;
/** Books validates Additional Recipients as comma-separated emails. */
export const badEmails = (list: string) => list.split(',').map((e) => e.trim()).filter((e) => e && !EMAIL.test(e));

/** A schedule as the Schedule Report form edits it. */
export type ScheduleDraft = Omit<ReportSchedule, 'id' | 'reportId' | 'reportName'>;

/** A new schedule: weekly, from today at the next hour, to the current user, as PDF. */
export function newSchedule(now = new Date()): ScheduleDraft {
  return {
    frequency: 'weekly', startDate: fmtDay(now), hours: pad((now.getHours() + 1) % 24), minutes: '00',
    recipients: [CURRENT_USER.id], additional: '', format: 'pdf', active: true,
  };
}

/** The schedule's validation messages — Books' server errors, worded here. */
export function scheduleErrors(d: ScheduleDraft): string[] {
  const out: string[] = [];
  if (!parseDay(d.startDate)) out.push('Enter a valid start date (dd/MM/yyyy).');
  if (!d.recipients.length) out.push('Select at least one email recipient.');
  const bad = badEmails(d.additional);
  if (bad.length) out.push(`Enter valid email addresses in Additional Recipients: ${bad.join(', ')}`);
  return out;
}
