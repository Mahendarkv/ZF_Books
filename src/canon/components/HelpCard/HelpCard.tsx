import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

/**
 * HELP CARD — Books' help cards beside the Recent Updates timeline
 * (zohobooks_web application-recentupdates.hbs:6-33, home.scss:3286-3298),
 * exactly: a #FBFCFF card, radius 12, a 4px white border, a soft
 * `0 0 6px #E5EEFD` glow, body padding 16.25.
 *
 * Two tops, as Books has them:
 *  · `art` + `eyebrow` — an illustration across the top, then a 12 / 600
 *    uppercase eyebrow (1px tracking) in `update/eyebrow` with its glyph in
 *    `update/eyebrow-glyph`: "Help resources".
 *  · `band` — a #FFF5F5 band with rounded top corners holding the eyebrow in
 *    `update/band-text`: "Video Tutorials".
 *
 * Actions open in a new tab and carry Books' `newtab` glyph: `primary` is the
 * 13 / 500 blue button ("Visit Help Doc"), `link` the 13 / 500 link ("FAQ").
 */

export interface HelpCardAction {
  label: string;
  href: string;
  emphasis?: 'primary' | 'link';
}

export interface HelpCardProps {
  /** An illustration across the card's top. */
  art?: string;
  /** The eyebrow — a glyph (a `currentColor` mark) and its label. */
  eyebrow: { icon: ReactNode; label: string };
  /** Draw the eyebrow in the pink band (Video Tutorials) instead of under `art`. */
  band?: boolean;
  /** The 15 / 600 question under the eyebrow. */
  title?: string;
  children: ReactNode;
  actions?: HelpCardAction[];
  className?: string;
}

/*  Books' `newtab`, 12px.  */
function NewTab() {
  return (
    <svg viewBox="0 0 382.91 382.85" aria-hidden focusable="false" fill="currentColor" className="block flex-none size-icon-xs">
      <path d="M382.91 21v122.26c0 11.6-9.4 21-21 21s-21-9.4-21-21V71.69l-9.39 9.39-122.36 122.36c-4.1 4.1-9.47 6.16-14.85 6.16s-10.75-2.06-14.85-6.16c-8.2-8.2-8.2-21.49 0-29.69L301.83 51.38l9.38-9.38h-71.57c-11.59 0-21-9.4-21-21s9.41-21 21-21h122.27c11.6 0 21 9.4 21 21Z" />
      <path d="M382.85 245.14v54.94c0 45.64-37.13 82.77-82.76 82.77H82.77C37.13 382.85 0 345.72 0 300.08V82.77C0 37.13 37.13 0 82.77 0h54.95c11.59 0 21 9.4 21 21s-9.41 21-21 21H82.77C60.29 42 42 60.29 42 82.77v217.31c0 22.48 18.29 40.77 40.77 40.77h217.32c22.47 0 40.76-18.29 40.76-40.77v-54.94c0-11.6 9.41-21 21-21s21 9.4 21 21Z" />
    </svg>
  );
}

const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring';

export function HelpCard({ art, eyebrow, band = false, title, children, actions = [], className }: HelpCardProps) {
  const label = (
    <p className={cn(
      'flex items-center gap-2 m-0 text-body-sm font-semibold uppercase tracking-books-eyebrow',
      band ? 'mt-bs-4 ms-10 mb-books-13 text-update-band-text' : 'text-update-eyebrow',
    )}>
      <span aria-hidden className={cn('flex-none', band ? 'size-8 text-update-band-text' : 'size-books-13 text-update-eyebrow-glyph')}>
        {eyebrow.icon}
      </span>
      {eyebrow.label}
    </p>
  );
  return (
    <section
      aria-label={eyebrow.label}
      className={cn(
        'flex flex-col box-border rounded-xl border-4 border-solid border-surface-default',
        'bg-update-card shadow-help-card',
        className,
      )}
    >
      {art ? <img src={art} alt="" className="block w-full h-auto" /> : null}
      {band ? <div className="bg-update-band rounded-t-xlg">{label}</div> : null}
      <div className="p-help-card-pad">
        {band ? null : label}
        {title ? <p className="my-5 text-books-15 font-semibold text-homehead-ink">{title}</p> : null}
        <div className="m-0 mb-books-13 text-body leading-books text-homehead-ink">{children}</div>
        {actions.length ? (
          <div className="flex flex-wrap items-center gap-5">
            {actions.map((a) => (
              <a
                key={a.label}
                href={a.href}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  'inline-flex items-center gap-2 text-body font-medium leading-books no-underline',
                  a.emphasis === 'primary'
                    ? 'p-5 rounded-books-btn bg-update-button text-primary-on-primary'
                    : 'text-update-link hover:text-primary-active',
                  FOCUS,
                )}
              >
                {a.label}
                <NewTab />
              </a>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
