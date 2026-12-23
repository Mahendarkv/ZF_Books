import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

/**
 * UPDATE FEED — dated release notes down a timeline: Books' Recent Updates tab,
 * exactly (zohobooks_web home.scss:3280-3449, which styles Zoho's "What's New"
 * page markup as the app renders it).
 *
 *  · The column is 80% of its container, centred; each entry carries a 1px
 *    `update/rule` left edge, and the edges stack into one line.
 *  · A dot sits ON the line: a 30 × 20 white box shifted 17px left, holding a
 *    10px ring in `update/dot` — filled for the first entry of a month. The
 *    white box is what breaks the line for 10px above each dot.
 *  · The text starts 51px right of the line: date 15 `update/date`, heading
 *    22 / 35 semibold `update/title`, note 16 / 26 `update/note`, with Books'
 *    paddings plus Bootstrap's 13px paragraph margin between them, and 50 under
 *    each entry — 78 from one note to the next date.
 *  · "More Updates →" under the list: 17 semibold `update/more`, centred.
 *
 * An <ol> of <article>s, newest first.
 */

export interface UpdateFeedEntry {
  id: string;
  /** As it should read — "29 Oct 2026". */
  date: string;
  title: string;
  children: ReactNode;
  /** The first entry of a month draws a filled dot. */
  emphasis?: boolean;
}

export interface UpdateFeedProps {
  entries: UpdateFeedEntry[];
  /** Books' "More Updates →" link to the full What's New page. */
  more?: { label: string; href: string };
  label?: string;
  className?: string;
}

export function UpdateFeed({ entries, more, label = 'Recent updates', className }: UpdateFeedProps) {
  return (
    <div className={cn('flex flex-col', className)}>
      <ol aria-label={label} className="m-0 p-0 list-none w-4/5 mx-auto">
        {entries.map((e) => (
          <li key={e.id} className="flex border-0 border-s border-solid border-update-rule">
            <span aria-hidden className="relative -start-update-dot-shift flex-none box-border w-15 h-10 ps-5 pt-5 bg-surface-default">
              <span className={cn(
                'block box-border size-5 rounded-full border border-solid border-update-dot',
                e.emphasis ? 'bg-update-dot' : 'bg-surface-default',
              )} />
            </span>
            <article className="min-w-0 ps-10 pb-update-gap">
              <p className="m-0 pt-bs-2 pb-update-date-after text-books-15 leading-books-normal text-update-date">{e.date}</p>
              <h3 className="m-0 pb-update-title-after text-books-22 leading-update-title font-semibold text-update-title">{e.title}</h3>
              <div className="m-0 pb-update-note-after text-books-16 leading-update-note text-update-note">{e.children}</div>
            </article>
          </li>
        ))}
      </ol>
      {more ? (
        <a
          href={more.href}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            'group self-center inline-flex items-center gap-3 mt-20 no-underline',
            'text-books-17 font-semibold text-update-more',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring rounded-sm',
          )}
        >
          {more.label}
          <svg viewBox="0 0 13 17" width="13" height="17" aria-hidden focusable="false" fill="currentColor"
            className="block transition-transform duration-300 ease-linear group-hover:translate-x-1 motion-reduce:transition-none">
            <path d="M8.3 3.2 7.1 4.4l3.2 3.2H0v1.7h10.3l-3.2 3.3 1.2 1.2 5.3-5.3z" />
          </svg>
        </a>
      ) : null}
    </div>
  );
}
