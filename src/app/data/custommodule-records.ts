/**
 * CUSTOM MODULE RECORDS — the records of the org's custom modules (Books'
 * modulerecords routes: /module/:api_name, list → details, new, edit). The one
 * module with records is Deliveries (Settings → Custom Modules → Delivery, nav
 * Custom Modules → Deliveries); its first record delivers the org's one sale,
 * INV-000001 to Kaveri Logistics (15/10/2026). Strings are Books' (settings
 * .properties zb.cm.record.*), verbatim.
 */

export interface CmHistory { date: string; time: string; text: string; by: string }

export interface CmRecord {
  id: string;
  /** Field id → value, as typed (dates DD/MM/YYYY). */
  values: Record<string, string>;
  createdOn: string;
  history: CmHistory[];
}

const ME = 'Jenner Dopeson';

export const CM_RECORDS: Record<string, CmRecord[]> = {
  delivery: [
    {
      id: 'dlv-1',
      values: {
        name: 'DLV-0001', customer: 'Kaveri Logistics', date: '18/10/2026', invoice: 'INV-000001', status: 'Delivered',
        packages: '3', phone: '98450 12345', email: 'karthik@kaverilogistics.in',
        address: '42, 3rd Cross, Peenya Industrial Area\nBengaluru, Karnataka 560058', notes: 'Received by Divya Nair at the Peenya gate.',
      },
      createdOn: '16/10/2026',
      history: [
        { date: '18/10/2026', time: '05:20 PM', text: 'Delivery Status updated from In Transit to Delivered.', by: ME },
        { date: '16/10/2026', time: '11:02 AM', text: 'Delivery created.', by: ME },
      ],
    },
    {
      id: 'dlv-2',
      values: {
        name: 'DLV-0002', customer: 'Meridian Textiles', date: '24/10/2026', invoice: '', status: 'Scheduled',
        packages: '12', phone: '022-2650 1180', email: 'ananya@meridiantextiles.com', address: '', notes: '',
      },
      createdOn: '20/10/2026',
      history: [{ date: '20/10/2026', time: '03:45 PM', text: 'Delivery created.', by: ME }],
    },
  ],
};

export const CM_STRINGS = {
  newRecord: (entity: string) => `New ${entity}`,
  editRecord: (entity: string) => `Edit ${entity}`,
  importRecords: (plural: string) => `Import ${plural}`,
  exportRecords: (plural: string) => `Export ${plural}`,
  addNew: (plural: string) => `Add New ${plural}`,
  create: (entity: string) => `Create ${entity}`,
  introNotes: "Create and customize based on your organization's needs.",
  delConfirm: (plural: string) => `The selected ${plural} will be deleted and cannot be retrieved later. Are you sure about deleting them?`,
  shareAll: 'Share with all users',
  sharingNote: "The record will be shared with users in read-only mode. They won't be able to edit or delete the displayed record.",
} as const;

/** Toasts — Books shows the server's message; this is its wording. */
export const CM_TOASTS = {
  created: (entity: string) => `${entity} has been created.`,
  updated: (entity: string) => `${entity} has been updated.`,
  deleted: (entity: string) => `The selected ${entity} has been deleted.`,
  cloned: (entity: string) => `${entity} has been cloned.`,
} as const;
