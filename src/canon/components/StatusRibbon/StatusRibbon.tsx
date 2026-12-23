import { cn } from '../../utils/cn';

/**
 * STATUS RIBBON — the diagonal band across the top-left corner of a Books
 * transaction's PDF view (zohobooks_web zb-txn-details.scss `.ribbon`,
 * `.ribbon-inner`, `.ribbon-draft` / `-open` / `-success`), exactly: a 96 × 94
 * corner, 5px outside the document, clipped; the band 135 wide, rotated −45°,
 * 24 from the top and 31 left, padding 3, white centred text.
 *
 * Place it inside the document box (which must be `relative`). The status is
 * text, so it is read as part of the document.
 */

/** Books' `.ribbon-*` classes (zb-txn-details.scss): draft, open, success (paid /
 *  assembled / invoiced), accepted, overdue (overdue / expired), error (declined)
 *  and void. */
export type StatusRibbonTone = 'draft' | 'open' | 'success' | 'accepted' | 'overdue' | 'error' | 'void';

export interface StatusRibbonProps {
  /** The status as Books prints it — "Draft", "Confirmed", "Assembled". */
  label: string;
  tone: StatusRibbonTone;
  className?: string;
}

const TONE: Record<StatusRibbonTone, string> = {
  draft: 'bg-ribbon-draft',
  open: 'bg-ribbon-open',
  success: 'bg-ribbon-success',
  accepted: 'bg-ribbon-accepted',
  overdue: 'bg-ribbon-overdue',
  error: 'bg-ribbon-error',
  void: 'bg-ribbon-void',
};

export function StatusRibbon({ label, tone, className }: StatusRibbonProps) {
  return (
    <div className={cn('absolute -top-2 -start-2 w-ribbon-w h-ribbon-h overflow-hidden pointer-events-none', className)}>
      <div className={cn(
        'relative top-ribbon-top -start-ribbon-start w-ribbon-band box-border p-ribbon-pad -rotate-45',
        'text-center text-body text-primary-on-primary',
        TONE[tone],
      )}>
        {label}
      </div>
    </div>
  );
}
