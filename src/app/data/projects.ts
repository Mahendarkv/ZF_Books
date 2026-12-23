/**
 * Books' Time Tracking → Projects — this org's projects and Books' strings
 * (zohobooks_web templates/timesheet/projectlist.hbs, projectdetails.hbs and its
 * tabs, templates/components/projects/projectcreation-form.hbs,
 * utils/statusconstants.js billingMethods / budgetTypes; app/i18n/en:
 * zb.project.*, zb.projects.*, zb.timesheet.*).
 *
 * The org has no projects (Home: "no projects", data/home.ts), so the list
 * opens on Books' "Create your first project" intro and Home's Projects panel
 * stays on "Add Project(s) to this watchlist". A project created here lives in
 * the session's Time Tracking store (screens/useTimeTracking.ts), shared with
 * the Timesheet; logged time posts nothing to the books until it is invoiced,
 * so no Report moves.
 */

export type BillingMethod = 'fixed_cost_for_project' | 'based_on_project_hours' | 'based_on_task_hours' | 'based_on_staff_hours';
export type BudgetType = 'total_project_hours' | 'hours_per_task' | 'hours_per_staff';

export interface ProjectUser {
  key: string;
  name: string;
  email: string;
  /** Rate Per Hour when billing on staff hours. */
  rate: string;
  /** "Cost Per Hour" — what the staff costs this project. */
  cost: string;
}

export interface ProjectTask {
  key: string;
  name: string;
  description: string;
  /** Rate Per Hour when billing on task hours. */
  rate: string;
  billable: boolean;
}

export interface Project {
  id: string;
  name: string;
  code: string;
  customerId: string;
  billingMethod: BillingMethod;
  /** Total Project Cost (fixed cost) or Rate Per Hour (project hours). */
  rate: string;
  description: string;
  budget: boolean;
  budgetType: BudgetType;
  /** HH:MM */
  budgetHours: string;
  users: ProjectUser[];
  tasks: ProjectTask[];
  status: 'active' | 'inactive';
  watchlist: boolean;
}

export const PROJECTS: Project[] = [];

/** The org's one user — the account owner (data/topbar.tsx). */
export const ORG_USERS = [{ name: 'Jenner Dopeson', email: 'jenner@meedium.in' }];

export const BILLING_METHODS: { value: BillingMethod; label: string }[] = [
  { value: 'fixed_cost_for_project', label: 'Fixed Cost for Project' },
  { value: 'based_on_project_hours', label: 'Based on Project Hours' },
  { value: 'based_on_task_hours', label: 'Based on Task Hours' },
  { value: 'based_on_staff_hours', label: 'Based on Staff Hours' },
];

export const BUDGET_TYPES: { value: BudgetType; label: string }[] = [
  { value: 'total_project_hours', label: 'Total Budget Hours' },
  { value: 'hours_per_task', label: 'Hours Per Task' },
  { value: 'hours_per_staff', label: 'Hours Per Staff' },
];

export const PROJECT_VIEWS = [
  { id: 'all', label: 'All Projects' },
  { id: 'active', label: 'Active Projects' },
  { id: 'inactive', label: 'Inactive Projects' },
];

export const PROJECT_EMPTY: Record<string, string> = {
  all: 'There are no projects.',
  active: 'There are no active projects.',
  inactive: 'There are no inactive projects.',
};

export const PROJECT_COPY = {
  projects: 'Projects',
  emptyTitle: 'Create your first project',
  emptyMessage: 'Keep track of time you spend on various projects.',
  emptyAction: 'Create new project',
  newProject: 'New Project',
  editProject: 'Edit Project',
  customerName: 'Customer Name',
  projectName: 'Project Name',
  projectCode: 'Project Code',
  billingMethod: 'Billing Method',
  hoursBudgetType: 'Hours Budget Type',
  status: 'Status',
  description: 'Description',
  maxChars: 'Max. 2000 characters',
  totalCost: 'Total Project Cost',
  ratePerHour: 'Rate Per Hour',
  costPerHour: 'Cost Per Hour',
  budget: 'Budget',
  addBudget: 'Add budget for project hours.',
  budgetHours: 'Budget Hours (HH:MM)',
  users: 'Users',
  user: 'User',
  email: 'Email',
  addUser: 'Add User',
  noUsers: 'No users have been added.',
  projectTasks: 'Project Tasks',
  taskName: 'Task Name',
  billable: 'Billable',
  addTask: 'Add Project Task',
  noTasks: 'No project tasks have been added.',
  associateAll: 'Associate with all users',
  watchlist: 'Add to the watchlist on my dashboard',
  watchlistHelp: 'The dashboard shows only projects with logged time or recorded expenses.',
  // the details page
  overview: 'Overview',
  timesheet: 'Timesheet',
  purchases: 'Purchases',
  journals: 'Journals',
  comments: 'Comments',
  loggedHours: 'Logged Hours',
  billableHours: 'Billable Hours',
  billedHours: 'Billed Hours',
  unbilledHours: 'Unbilled Hours',
  nonBillableHours: 'Non-Billable Hours',
  billedAmount: 'Billed Amount',
  unbilledAmount: 'Unbilled Amount',
  addToDashboard: 'Add to dashboard watchlist.',
  logTime: 'Log Time',
  markInactive: 'Mark as Inactive',
  markActive: 'Mark as Active',
  active: 'Active',
  inactive: 'Inactive',
  // Stand-ins: Books' server returns these.
  nameEmpty: 'Please enter the project name.',
  customerEmpty: 'Please select a customer.',
  rateEmpty: 'Please enter a valid amount.',
  budgetEmpty: 'Please enter the budget hours in HH:MM format.',
  added: 'The project has been created.',
  updated: 'The project has been updated.',
  deleted: 'The project has been deleted.',
  deleteConfirm: 'Are you sure you want to delete this project?',
  noPurchases: 'There are no purchases recorded for this project.',
  noJournals: 'There are no journals for this project.',
  noComments: 'No comments yet.',
};
