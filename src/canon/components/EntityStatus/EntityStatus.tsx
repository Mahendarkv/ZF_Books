import { cn } from '../../utils/cn';
import { Text } from '../../primitives';

/**
 * ENTITY STATUS — Books' fold badge on an ERP details card (zohobooks_web
 * templates/components/common/erp/entity-status.hbs, erp.scss
 * `.summary-status-ribbon span`), exactly:
 *  · pinned 6px above the card's top edge and 26px in from its start
 *    (`top: -6px; left: 26px`);
 *  · 6 / 10 padding, square on top and 6px round underneath (`0 0 6px 6px`);
 *  · the label 12 semibold white with 0.5px tracking (`font-xs text-semibold`);
 *  · beside it, a 6px navy triangle (`border-bottom: 6px solid #21263c`) — the
 *    fold that makes the badge read as a tab tucked over the card's edge;
 *  · the fill from Books' badge classes (utilities/badges.scss): Draft #999,
 *    Pending Approval #EB6100, Approved #31708F, Terminated #DB584B, Expired /
 *    Rejected #777666.
 *
 * Absolutely positioned: the card it sits on must be `relative`.
 */

export type EntityStatusTone = 'draft' | 'pending' | 'approved' | 'terminated' | 'void';

const TONE: Record<EntityStatusTone, string> = {
  draft: 'bg-contract-badge-draft',
  pending: 'bg-contract-pending',
  approved: 'bg-contract-approved',
  terminated: 'bg-contract-badge-terminated',
  void: 'bg-contract-badge-void',
};

export interface EntityStatusProps {
  /** The status as Books formats it — "Pending Approval", not upper-cased. */
  label: string;
  tone: EntityStatusTone;
  className?: string;
}

export function EntityStatus({ label, tone, className }: EntityStatusProps) {
  return (
    <span
      className={cn(
        'absolute -top-3 start-fold-start z-1 inline-flex px-5 py-3 rounded-b-md tracking-list-head text-primary-on-primary',
        TONE[tone],
        className,
      )}
    >
      <Text as="span" size="body-sm" weight="semibold" tone="inherit">{label}</Text>
      <svg viewBox="0 0 6 6" aria-hidden focusable="false" className="absolute top-0 -end-3 block size-3 text-contract-fold">
        <path d="M0 0V6H6Z" fill="currentColor" />
      </svg>
    </span>
  );
}
