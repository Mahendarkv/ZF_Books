/**
 * REPORTING TAGS — the settings destination's data.
 *
 * Application data, not design data: the canon owns how a list row looks, this
 * owns which tags exist, what they are for and what values each one allows.
 *
 * ── WHERE THIS CAME FROM ─────────────────────────────────────────────────────
 * The nine tags, their descriptions and all 45 values are transcribed from the
 * reference screens. Nothing here is invented EXCEPT `mandatory`, which the
 * reference does not state — see the note on the field below.
 *
 * ── THE TWO KINDS, AND WHY THEY ARE NOT A FIELD ──────────────────────────────
 * The reference draws the tags in two groups: general business dimensions
 * (Department, Region, Brand, Customer Segment, Warehouse) and tags that change
 * an item's cost (Procurement Source, Quality, Origin, Status). That split is
 * real and the descriptions carry it in words — "none of them changes a cost"
 * versus "duty, freight, and clearing charges land in the item cost".
 *
 * It is NOT modelled as a field, because nothing on the list page consumes it:
 * the page shows a name, a description and whether the tag is required. Adding
 * a `kind` the UI never reads would be a column of data nobody can see, and the
 * moment it drifts from the descriptions there is no way to tell which is right.
 * The day something groups or filters by it, it becomes a field.
 */
export interface ReportingTag {
  id: string;
  name: string;
  description: string;
  /**
   * Whether a transaction must carry this tag.
   *
   * THE ONE FIELD NOT IN THE REFERENCE. The screens state a name, a description
   * and the values; they do not say which tags are required. Assigned on the
   * rationale the descriptions themselves give: a tag that CHANGES AN ITEM'S
   * COST cannot be optional, because a transaction missing it cannot be valued
   * at all — so the four cost-affecting tags are required and the five
   * reporting dimensions are not.
   *
   * `Warehouse` is deliberately NOT required, and it is the interesting one: it
   * looks like a cost layer and its own description says it is "a location
   * split, not a cost layer — the tag most often mistaken for one".
   *
   * Flip any of these freely; it is a business decision, not a derived value.
   */
  mandatory: boolean;
  /** The values this tag allows. Five each, as the reference draws them. */
  values: string[];
}

export const REPORTING_TAGS: ReportingTag[] = [
  {
    id: 'department',
    name: 'Department',
    description: 'Who owns the spend. Used to build a departmental P&L.',
    mandatory: false,
    values: ['Sales', 'HR', 'Finance', 'Operations', 'Support'],
  },
  {
    id: 'region',
    name: 'Region',
    description: 'Where the revenue came from. Sales performance by territory.',
    mandatory: false,
    values: ['North', 'South', 'East', 'West', 'Central'],
  },
  {
    id: 'brand',
    name: 'Brand',
    description: 'Groups items for brand-level sales and margin reporting.',
    mandatory: false,
    values: ['Alpha', 'Beta', 'Gamma', 'Delta', 'Epsilon'],
  },
  {
    id: 'customer-segment',
    name: 'Customer Segment',
    description: 'Volume and discount analysis by type of buyer.',
    mandatory: false,
    values: ['Enterprise', 'SME', 'Retail', 'Wholesale', 'Startups'],
  },
  {
    id: 'warehouse',
    name: 'Warehouse',
    description: "Where the transaction happened. A location split, not a cost layer — the tag most often mistaken for one.",
    mandatory: false,
    values: ['WH-01', 'WH-02', 'WH-03', 'WH-04', 'WH-05'],
  },
  {
    id: 'procurement-source',
    name: 'Procurement Source',
    description: "How the stock entered the business. Consignment stock isn't owned, so it can't sit in the same cost layer as purchased stock.",
    mandatory: true,
    values: ['INTERNAL', 'EXTERNAL', 'CONSIGNMENT', 'SUBCONTRACTED', 'STOCK_TRANSFER'],
  },
  {
    id: 'quality-condition',
    name: 'Quality / Condition',
    description: 'Rework and damage change unit cost and trigger different write-down rules.',
    mandatory: true,
    values: ['NEW', 'REWORKED', 'REFURBISHED', 'DAMAGED', 'REJECTED'],
  },
  {
    id: 'origin-geography',
    name: 'Origin / Geography',
    description: 'Landed cost differs by origin. Duty, freight, and clearing charges land in the item cost.',
    mandatory: true,
    values: ['DOMESTIC', 'IMPORTED', 'LOCAL', 'OVERSEAS', 'DUTY_PAID'],
  },
  {
    id: 'status-lifecycle',
    name: 'Status / Lifecycle',
    description: 'Used, repairable, and scrap stock is carried at a different value than new stock.',
    mandatory: true,
    values: ['NEW', 'USED', 'REFURBISHED', 'REPAIRABLE', 'SCRAP'],
  },
];
