import type { ReactNode } from 'react';
import { BooksGlyph } from '../../icons/books';
import { cn } from '../../utils/cn';

/**
 * LIST INTRO — what a Books module shows while it has no records: the
 * "intro" call to action, then the module's life cycle and what it lets you do.
 * Books' `Common::EmptyDetails` + `Common::EmptylistWorkflow` (zohobooks_web
 * common/empty-details.hbs, common/emptylist-workflow.hbs, txn-creation.scss
 * `.intro`, `.intro-lifecycle`, `.workflow-block`), exactly:
 *  · the intro: centred, 75 above and below, a 1px #E4E4E4 top edge; the title
 *    as Bootstrap's h3 (22.75 / regular), the note in #6C718A, and the primary
 *    action as Books' uppercase blue button (padding 10 24) 25 below;
 *  · the life cycle: a #FAFAFC band with a 1px #EBEDF6 top edge, "Life cycle of
 *    …" as an h4 (19.5 / regular) over the module's workflow image (1x / 2x);
 *  · "In the … module, you can:" — under a 1px #DDDDDD rule, 50 clear, a list
 *    starting a quarter of the 800 block in, 30px lines, each with Books'
 *    `tick-circled` in #1C5BD9.
 */

export interface ListIntroProps {
  title: string;
  message: string;
  /** The primary action — "CREATE ASSEMBLY". Shown upper-cased, as Books does. */
  action?: { label: string; onSelect: () => void };
  /** The module's life cycle: its heading and workflow art. */
  lifecycle?: { title: string; image: string; image2x?: string; alt?: string };
  /** "In the {module} module, you can:" and the lines under it. */
  workflow?: { title: ReactNode; items: string[] };
  className?: string;
}

export function ListIntro({ title, message, action, lifecycle, workflow, className }: ListIntroProps) {
  return (
    <div className={cn('flex flex-col', className)}>
      <section className="box-border text-center py-intro-pad px-10 border-0 border-t border-solid border-intro-rule">
        <h3 className="m-0 mb-3 text-books-h3 font-regular text-text-default">{title}</h3>
        <p className="m-0 text-body text-intro-muted">{message}</p>
        {action ? (
          <div className="mt-bs-6">
            <button
              type="button"
              onClick={action.onSelect}
              className={cn(
                'inline-flex items-center px-12 py-5 rounded-books-btn border-0 cursor-pointer',
                'bg-primary-default text-primary-on-primary text-body uppercase',
                'hover:bg-primary-hover active:bg-primary-active transition-colors motion-reduce:transition-none',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
              )}
            >
              {action.label}
            </button>
          </div>
        ) : null}
      </section>
      {lifecycle || workflow ? (
        <section className="box-border text-center pt-10 pb-intro-lifecycle-end border-0 border-t border-solid border-intro-lifecycle-rule bg-intro-lifecycle">
          {lifecycle ? (
            <>
              <h4 className="m-0 mb-3 text-books-h4 font-regular text-text-default">{lifecycle.title}</h4>
              <img
                src={lifecycle.image}
                srcSet={lifecycle.image2x ? `${lifecycle.image} 1x, ${lifecycle.image2x} 2x` : undefined}
                alt={lifecycle.alt ?? lifecycle.title}
                className="mt-bs-6 mx-auto max-w-full h-auto"
              />
            </>
          ) : null}
          {workflow ? (
            <div className={cn(
              'box-border mx-auto max-w-intro-workflow',
              lifecycle && 'my-intro-workflow-gap border-0 border-t border-solid border-intro-workflow-rule',
            )}>
              <div className="grid grid-cols-4">
                <div className={cn('col-start-2 col-span-3 text-start leading-intro-list', lifecycle && 'pt-intro-workflow-gap')}>
                  <h4 className="m-0 pb-5 text-books-h4 font-regular text-text-default">{workflow.title}</h4>
                  <ul className="list-none m-0 p-0 text-body text-text-default">
                    {workflow.items.map((it) => (
                      <li key={it} className="flex items-center gap-3">
                        <span aria-hidden className="block flex-none size-icon-md text-intro-tick">
                          <BooksGlyph name="tick-circled-line" className="size-full" />
                        </span>
                        {it}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
