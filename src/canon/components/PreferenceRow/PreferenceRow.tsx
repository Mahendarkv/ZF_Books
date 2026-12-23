import { useId } from 'react';
import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

/**
 * PREFERENCE ROW — one labelled setting on a Books preferences page
 * (zohobooks_web templates/settings/orgprofile.hbs `.form-group.row`), exactly:
 * the label in a `col-lg-3` track, the control in `col-lg-6`, the last three
 * columns empty, Bootstrap's 30px gutter, 25 under the row (`mb-6`).
 *
 *  · The label is 13 / 1.6 in #212529, 6px down so its first line sits level
 *    with a 34px control (`col-form-label`).
 *  · `required` paints the WHOLE label and its asterisk #D6141D — Books'
 *    `.required`, kept because the brief is Books exactly.
 *  · `help` adds Books' ? glyph (qb-export-help, 14, #B0ADBD) after the label
 *    with its tooltip: #21263C, white 12 / 1.4, radius 6, at most 250 wide.
 *    The tooltip shows on hover and keyboard focus and is the glyph's
 *    accessible description.
 *
 * `children` may be a function of the label's id, so a custom control can be
 * `aria-labelledby` it; a native input can take `id` via `htmlFor`.
 */

export interface PreferenceRowProps {
  label: string;
  required?: boolean;
  /** Books' ? tooltip beside the label. */
  help?: string;
  /** Point the <label> at a native control by id. */
  htmlFor?: string;
  /** `control` — Books' col-lg-6; `wide` — col-lg-9 (the control takes the empty columns too). */
  span?: 'control' | 'wide';
  /**
   * Row spacing. `settings` (default) is a settings page's 25px; `txn` is a
   * transaction form's — Books' `.row.form-group`, Bootstrap's 1rem = 13px
   * (zb-layout.scss:4323) — so a New Sales Order / Quote / Invoice form keeps
   * Books' tighter rhythm.
   */
  spacing?: 'settings' | 'txn';
  children: ReactNode | ((ids: { labelId: string }) => ReactNode);
  className?: string;
}

export function PreferenceRow({
  label, required = false, help, htmlFor, span = 'control', spacing = 'settings', children, className,
}: PreferenceRowProps) {
  const labelId = useId();
  const tipId = useId();
  const LabelTag = htmlFor ? 'label' : 'span';
  return (
    <div className={cn('grid grid-cols-pref gap-x-bs-7 items-start', spacing === 'txn' ? 'mb-books-13' : 'mb-bs-6', className)}>
      <div className="flex items-center flex-wrap pt-3 min-w-0">
        <LabelTag
          id={labelId}
          {...(htmlFor ? { htmlFor } : {})}
          className={cn('text-body leading-books', required ? 'text-pref-required' : 'text-pref-ink')}
        >
          {label}
          {required ? <span aria-hidden>*</span> : null}
        </LabelTag>
        {help ? (
          <span className="group/help relative inline-flex ms-bs-2">
            <button
              type="button"
              aria-label={`About ${label}`}
              aria-describedby={tipId}
              className={cn(
                'grid place-items-center p-0 m-0 border-0 bg-transparent cursor-pointer text-pref-help-glyph',
                'rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
              )}
            >
              <svg viewBox="0 0 430.82 432.25" aria-hidden focusable="false" fill="currentColor" className="block size-icon-sm">
                <path d="M331.99 0H98.84C44.25 0 0 44.26 0 98.84v234.57c0 54.59 44.25 98.84 98.84 98.84h233.15c54.58 0 98.83-44.25 98.83-98.84V98.84C430.82 44.26 386.57 0 331.99 0Zm-95.62 338.05c0 5.81-2.36 11.07-6.16 14.88-3.81 3.81-9.07 6.16-14.88 6.16-11.62 0-21.04-9.42-21.04-21.04v-.1c0-11.63 9.42-21.05 21.04-21.05s21.04 9.42 21.04 21.05v.1Zm20.51-113.19c-12.62 7.58-20.47 21.61-20.47 36.62 0 11.6-9.4 21-21 21s-21-9.4-21-21c0-29.69 15.66-57.52 40.88-72.64 12.26-7.35 19.48-20.81 18.82-35.12-.91-19.75-17.09-35.93-36.84-36.84-10.71-.49-20.88 3.3-28.61 10.68-7.73 7.38-11.99 17.33-11.99 28.02 0 11.6-9.4 21-21 21s-21-9.4-21-21c0-22.27 8.87-43.01 24.98-58.39 16.11-15.38 37.25-23.29 59.55-22.26 20.04.92 38.96 9.3 53.26 23.6s22.68 33.22 23.6 53.26c1.37 29.77-13.64 57.76-39.18 73.07Z" />
              </svg>
            </button>
            <span
              id={tipId}
              role="tooltip"
              className={cn(
                'pointer-events-none absolute bottom-full start-1/2 -translate-x-1/2 mb-3 z-50',
                'w-max max-w-pref-tip box-border px-5 py-3 rounded-md',
                'bg-pref-tip text-pref-tip-text text-body-sm leading-books-tip font-regular',
                'invisible opacity-0 transition-opacity duration-150 motion-reduce:transition-none',
                'group-hover/help:visible group-hover/help:opacity-100',
                'group-focus-within/help:visible group-focus-within/help:opacity-100',
              )}
            >
              {help}
            </span>
          </span>
        ) : null}
      </div>
      <div className={cn('min-w-0', span === 'wide' && 'col-span-2')}>
        {typeof children === 'function' ? children({ labelId }) : children}
      </div>
    </div>
  );
}
