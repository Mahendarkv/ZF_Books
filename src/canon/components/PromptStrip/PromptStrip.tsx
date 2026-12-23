import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

/**
 * PROMPT STRIP — a slim tinted strip that invites one action: a glyph, a line,
 * a button and a dismiss. Books' Home feedback banner (zohobooks_web
 * templates/home/dashboard.hbs:1080-1097), exactly: #F3F6FD, radius 6, 5 above
 * and below, 20 under it; an 18 glyph 20 in, the 16 / 500 line 10 after it, the
 * action 150 after that, and a 12 close glyph in #3E3E3E at the far end, 10 in.
 *
 * The strip is a `region` named by its line; the dismiss carries its own label
 * (Books' "Close the feedback banner") and doubles as its tooltip.
 */

export interface PromptStripProps {
  /** An 18px glyph painting `currentColor` — Books' `zfi-star-empty`. */
  icon: ReactNode;
  title: string;
  /** The call to action — a primary `Button`. */
  action: ReactNode;
  onDismiss: () => void;
  dismissLabel: string;
  className?: string;
}

export function PromptStrip({ icon, title, action, onDismiss, dismissLabel, className }: PromptStripProps) {
  return (
    <section
      aria-label={title}
      className={cn('flex items-center py-bs-2 mb-bs-5 rounded-md bg-feedback-strip text-text-default', className)}
    >
      <span aria-hidden className="block flex-none size-books-icon-lg ms-bs-5">{icon}</span>
      <h2 className="m-0 ms-bs-3 text-books-16 font-medium">{title}</h2>
      <div className="flex-none ms-feedback-cta-gap">{action}</div>
      <button
        type="button"
        aria-label={dismissLabel}
        title={dismissLabel}
        onClick={onDismiss}
        className={cn(
          'grid flex-none place-items-center ms-auto me-bs-3 p-1 border-0 rounded-sm bg-transparent cursor-pointer',
          'text-feedback-strip-close hover:bg-surface-hover',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
        )}
      >
        {/*  Books' `close-icon`, 12px, painted #3E3E3E (fill-dark-gunmetal-gray). */}
        <svg viewBox="0 0 512 512" aria-hidden focusable="false" fill="currentColor" className="block size-icon-xs">
          <path d="M318.9 243.3 457 105.2c13.7-13.7 13.7-36 0-49.7l-.5-.5c-13.7-13.7-36-13.7-49.7 0L268.7 193.1c-6.9 6.9-18.2 6.9-25.1 0L105.2 55c-13.7-13.7-36-13.7-49.7 0l-.5.5c-13.7 13.7-13.7 36 0 49.7l138.1 138.1c6.9 6.9 6.9 18.2 0 25.1L55 406.8c-13.7 13.7-13.7 36 0 49.7l.5.5c13.7 13.7 36 13.7 49.7 0l138.1-138.1c6.9-6.9 18.2-6.9 25.1 0L406.5 457c13.7 13.7 36 13.7 49.7 0l.5-.5c13.7-13.7 13.7-36 0-49.7L318.6 268.7c-6.6-7.4-6.6-18.3.3-25.4z" />
        </svg>
      </button>
    </section>
  );
}
