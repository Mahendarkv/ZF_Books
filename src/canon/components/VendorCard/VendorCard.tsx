import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

/**
 * VENDOR CARD — one "bring your own key" AI provider on Books' Settings → AI
 * Integration → Setup (zohobooks_web templates/settings/ai/setup.hbs,
 * settings.scss `.ai-vendor-container` / `.ai-logo-container`), exactly:
 *  · a 900-wide row, padding 20, 12 between its parts, 1px #E3E7EF, radius 12,
 *    `0 2px 10px #1C233E0A`;
 *  · the provider's 40px logo on a 60 plate (#FAFAFC, 1px #E9EAF5, radius 10);
 *  · its name at 14 regular, Books' "Active" badge once connected (11 / 500,
 *    #198754 on #E8F7F1, padding 1 / 5, radius 3), and the 12px description in
 *    #6C718A, 5 below;
 *  · the actions on the right — Setup Now, or Edit API Key / Delete, or
 *    Configure Agent / More ▾ for Anthropic.
 */

export interface VendorCardProps {
  /** The provider's logo, drawn at 40. */
  logo: ReactNode;
  name: string;
  /** Connected — shows the "Active" badge. */
  active?: boolean;
  activeLabel?: string;
  description: string;
  actions?: ReactNode;
  className?: string;
}

export function VendorCard({
  logo, name, active = false, activeLabel = 'Active', description, actions, className,
}: VendorCardProps) {
  return (
    <section
      aria-label={name}
      className={cn(
        'flex items-center gap-6 box-border w-agents-card max-w-full p-10',
        'bg-surface-default border border-solid border-agents-vendor-edge rounded-xl shadow-agents-card',
        className,
      )}
    >
      <span aria-hidden className={cn(
        'flex flex-none items-center justify-center box-border h-agents-logo min-w-agents-logo rounded-xlg',
        'bg-agents-logo border border-solid border-agents-logo-edge',
      )}>
        <span className="block size-20">{logo}</span>
      </span>
      <div className="w-7/10 min-w-0">
        <div className="w-4/5">
          <div className="flex items-center gap-bs-2">
            <h4 className="m-0 text-body-lg font-regular text-text-default">{name}</h4>
            {active ? (
              <span className="text-books-11 font-medium text-agents-active-text bg-agents-active py-px px-bs-2 rounded-books-xs">
                {activeLabel}
              </span>
            ) : null}
          </div>
          <p className="m-0 mt-bs-2 text-body-sm text-agents-muted">{description}</p>
        </div>
      </div>
      {actions ? <div className="flex flex-none items-center gap-bs-3 ms-auto">{actions}</div> : null}
    </section>
  );
}
