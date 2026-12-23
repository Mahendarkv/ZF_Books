import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { Text } from '../../primitives';
import { Button } from '../Button/Button';

/**
 * WHAT'S NEXT — the banner Books puts above a transaction's document on its
 * details page (zohobooks_web templates/invoices/list/details.hbs
 * `.border.rounded-lg.m-5.bl-4` around components/common/txn-next-action.hbs),
 * exactly:
 *  · a box with a 1px #EBEAF2 border, 4px on the start side, 0.3rem corners and
 *    15px padding;
 *  · optional notices above a rule — "Credits Available: ₹x  Apply Now";
 *  · the sparkle (Books' gradient `sprakle.svg`, 16px) and "WHAT'S NEXT?" in 11px
 *    semibold, then the description in 12px with an optional "Learn More" link
 *    (#2098FF, `text-dodgerblue`);
 *  · a small primary button and an optional outline one ("Send Invoice" /
 *    "Mark As Sent", "Record Payment").
 */

export interface WhatsNextAction {
  label: string;
  onSelect: () => void;
  disabled?: boolean;
}

export interface WhatsNextProps {
  description: ReactNode;
  primary?: WhatsNextAction;
  secondary?: WhatsNextAction;
  learnMore?: { label: string; href: string };
  /** Lines above the rule — Books' available credits / retainers notices. */
  notices?: ReactNode;
  /** The sparkle mark; Books' gradient sprakle.svg. */
  icon?: ReactNode;
  /** The heading — "WHAT'S NEXT?". */
  heading?: string;
  className?: string;
}

export function WhatsNext({
  description, primary, secondary, learnMore, notices, icon, heading = "WHAT'S NEXT?", className,
}: WhatsNextProps) {
  return (
    <section aria-label={heading}
      className={cn('box-border border border-s-4 border-solid border-sales-banner-edge rounded-sm p-bs-4', className)}>
      {notices ? (
        <div className="flex flex-col gap-bs-3 pb-bs-4 mb-bs-4 border-0 border-b border-solid border-sales-banner-edge">
          {notices}
        </div>
      ) : null}
      <div className="flex flex-wrap items-center gap-y-bs-2">
        <div className="flex items-center gap-bs-2">
          {icon ? <span className="inline-flex size-icon-md shrink-0" aria-hidden="true">{icon}</span> : null}
          <Text as="span" size="label" weight="semibold">{heading}</Text>
        </div>
        <div className="flex flex-1 flex-wrap items-center gap-bs-3 ms-bs-2 min-w-0">
          <Text as="p" size="body-sm" className="m-0">
            {description}
            {learnMore ? (
              <>
                {' '}
                <a href={learnMore.href} target="_blank" rel="noopener noreferrer"
                  className="text-body-sm text-sales-link no-underline hover:underline">{learnMore.label}</a>
              </>
            ) : null}
          </Text>
          {primary || secondary ? (
            <div className="flex items-center gap-bs-3">
              {primary ? <Button size="sm" disabled={primary.disabled} onClick={primary.onSelect}>{primary.label}</Button> : null}
              {secondary ? (
                <Button size="sm" emphasis="secondary" disabled={secondary.disabled} onClick={secondary.onSelect}>{secondary.label}</Button>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
