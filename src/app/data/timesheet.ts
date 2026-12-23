/**
 * Books' Time Tracking → Timesheet — this org's time entries and Books'
 * strings (zohobooks_web templates/timesheet/alltimeentries.hbs,
 * controllers/timesheet/alltimeentries.js, templates/components/timesheet/
 * log-entry.hbs, utils/statusconstants.js timeSheetPeriodHash; app/i18n/en:
 * zb.logtime.*, zb.timesheet.*, zb.project.*).
 *
 * The org has no projects and so no time logged: the list opens on Books'
 * "Create your first time entry" intro. Entries logged here live in the
 * session's Time Tracking store (screens/useTimeTracking.ts) and post nothing
 * to the books until they are invoiced.
 */

export type TimeStatus = 'unbilled' | 'invoiced' | 'nonbillable';

export interface TimeEntry {
  id: string;
  projectId: string;
  taskKey: string;
  user: string;
  /** dd/MM/yyyy */
  date: string;
  minutes: number;
  billable: boolean;
  notes: string;
  status: TimeStatus;
}

export const TIME_ENTRIES: TimeEntry[] = [];

export const TIME_STATUS: Record<TimeStatus, string> = { unbilled: 'Unbilled', invoiced: 'Invoiced', nonbillable: 'Non-Billable' };

export const TIMESHEET_VIEWS = [
  { id: 'all', label: 'All Timesheets' },
  { id: 'unbilled', label: 'Unbilled Timesheets' },
  { id: 'invoiced', label: 'Invoiced Timesheets' },
  { id: 'nonbillable', label: 'Non-Billable Timesheets' },
];

/** timeSheetPeriodHash, Books' order. */
export const PERIODS = [
  { id: 'all', label: 'All' },
  { id: 'today', label: 'Today' },
  { id: 'thisweek', label: 'This Week' },
  { id: 'thismonth', label: 'This Month' },
  { id: 'thisquarter', label: 'This Quarter' },
  { id: 'thisyear', label: 'This Year' },
  { id: 'yesterday', label: 'Yesterday' },
  { id: 'previousweek', label: 'Previous Week' },
  { id: 'previousmonth', label: 'Previous Month' },
  { id: 'previousquarter', label: 'Previous Quarter' },
  { id: 'previousyear', label: 'Previous Year' },
];

export const TIMESHEET_COPY = {
  timesheets: 'Timesheets',
  emptyTitle: 'Create your first time entry',
  emptyMessage: 'Log the time spent on project tasks and charge your customers accordingly.',
  logTime: 'Log Time',
  newLogEntry: 'New Log Entry',
  editLogEntry: 'Edit Log Entry',
  date: 'Date',
  projectName: 'Project Name',
  taskName: 'Task Name',
  enterTaskName: 'Enter task name',
  timeSpent: 'Time Spent',
  hhmm: 'HH:MM',
  setStartEnd: 'Set start and end time instead',
  enterDuration: 'Enter time duration instead',
  startTime: 'Start time',
  endTime: 'End time',
  billable: 'Billable',
  user: 'User',
  notes: 'Notes',
  addNotes: 'Add notes',
  startTimer: 'Start Timer',
  stopTimer: 'Stop Timer',
  customerName: 'Customer Name',
  status: 'Status',
  viewBy: 'View By',
  listView: 'List View',
  calendarView: 'Calendar View',
  summary: 'Timesheet Summary',
  periodFilter: 'Period Filter',
  customerFilter: 'Customer Filter',
  projectFilter: 'Project Filter',
  userFilter: 'User Filter',
  loggedHours: 'Logged Hours',
  billedHours: 'Billed Hours',
  unbilledHours: 'Unbilled Hours',
  nonBillableHours: 'Non-Billable Hours',
  // Stand-ins: Books' server returns these.
  dateEmpty: 'Please enter a valid date.',
  projectEmpty: 'Please select a project.',
  taskEmpty: 'Please select a task.',
  timeEmpty: 'Please enter the time spent in HH:MM format.',
  rangeEmpty: 'The end time must be after the start time.',
  userEmpty: 'Please select a user.',
  noProjects: 'Create a project first — time is logged against a project.',
  added: 'The time entry has been logged.',
  updated: 'The time entry has been updated.',
  deleted: 'The time entry has been deleted.',
  timerStarted: 'Timer started.',
  timerStopped: 'Timer stopped and the time has been logged.',
  deleteConfirm: 'Are you sure you want to delete this time entry?',
};

/** "1:30" → 90; "" or malformed → NaN. Accepts H, H:MM and decimals ("1.5"). */
export const parseHhmm = (s: string): number => {
  const t = s.trim();
  if (/^\d+(\.\d+)?$/.test(t)) return Math.round(Number(t) * 60);
  const m = t.match(/^(\d{1,3}):([0-5]\d)$/);
  return m ? Number(m[1]) * 60 + Number(m[2]) : NaN;
};
export const hhmm = (min: number) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
