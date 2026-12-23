import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

/**
 * REFER PANEL — the contents of Books' Refer and Earn flyout (zohobooks_web
 * referral-component.hbs, whose colours are inline): the close cross alone at
 * the top right; a #F7F7FE band with the referral illustration (165 wide), the
 * heading at 22 bold in #165077, the offer between two dashed #165077 rules in
 * #FF3E3E, and the "Refer and Earn" button on #165077; then "How does it
 * work?" in muted uppercase over a rule, the four steps, the no-limit line, and
 * "*Terms and Conditions apply" in #165077 at 10.
 *
 * Render it inside a `Flyout caret="band"`. Rich strings (bold amounts, red
 * figures) come in as nodes.
 */

export interface ReferPanelProps {
  onClose: () => void;
  art: string;
  heading: ReactNode;
  offer: ReactNode;
  cta: string;
  onRefer: () => void;
  howTitle: string;
  steps: ReactNode[];
  limit: ReactNode;
  terms: string;
  onTerms?: () => void;
  closeLabel?: string;
}

export function ReferPanel({
  onClose, art, heading, offer, cta, onRefer, howTitle, steps, limit, terms, onTerms, closeLabel = 'Close',
}: ReferPanelProps) {
  return (
    <div className="relative flex flex-col">
      <button type="button" aria-label={closeLabel} onClick={onClose} className={cn(
        'absolute top-0 end-0 grid place-items-center p-10 m-0 bg-transparent border-0 cursor-pointer text-text-default',
        'focus-visible:outline-2 focus-visible:-outline-offset-8 focus-visible:outline-focus-ring',
      )}>
        {/*  Books' `close`, 12px, in the ink. */}
        <svg viewBox="0 0 512 512" aria-hidden focusable="false" fill="currentColor" className="block size-icon-xs">
          <path d="M289.9 256 471.8 74.2c9.4-9.4 9.4-24.6 0-33.9-9.4-9.4-24.6-9.4-33.9 0L256 222.1 74.2 40.2c-9.4-9.4-24.6-9.4-33.9 0-9.4 9.4-9.4 24.6 0 33.9L222.1 256 40.2 437.8c-9.4 9.4-9.4 24.6 0 33.9 4.7 4.7 10.8 7 17 7s12.3-2.3 17-7L256 289.9l181.8 181.8c4.7 4.7 10.8 7 17 7s12.3-2.3 17-7c9.4-9.4 9.4-24.6 0-33.9L289.9 256z" />
        </svg>
      </button>
      <div className="flex flex-col items-center px-5 py-10 text-center bg-refer-band text-refer-ink">
        <img src={art} alt="" draggable={false} className="block w-flyout-refer-art h-auto mt-15 ps-15" />
        <div className="w-3/4 my-5">
          <p className="m-0 mb-6 text-refer-heading font-bold">{heading}</p>
          <div className="py-5 border-0 border-y border-dashed border-refer-ink text-body text-refer-accent">
            {offer}
          </div>
        </div>
        <button type="button" onClick={onRefer} className={cn(
          'mt-5 mb-15 px-5 py-2 rounded-sm border-0 cursor-pointer text-body',
          'bg-refer-ink text-primary-on-primary hover:opacity-90',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
        )}>
          {cta}
        </button>
      </div>
      <div className="mx-10 my-10 px-15 py-2 text-body text-text-default">
        <p className="m-0 font-bold uppercase text-text-tertiary">{howTitle}</p>
        <hr className="mt-5 mb-6 border-0 border-t border-solid border-flyout-rule" />
        <ul className="m-0 mb-1 ps-5 list-disc">
          {steps.map((s, i) => <li key={i} className="mb-2">{s}</li>)}
        </ul>
        <p className="m-0 mt-6">{limit}</p>
      </div>
      <button type="button" onClick={onTerms} className={cn(
        'self-start mx-10 px-15 p-0 bg-transparent border-0 cursor-pointer text-caption text-refer-ink hover:underline',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
      )}>
        *{terms}
      </button>
    </div>
  );
}
