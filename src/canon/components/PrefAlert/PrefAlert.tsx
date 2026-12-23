import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

/**
 * PREF ALERT — Books' in-page alert on settings forms (zohobooks_web
 * zb-layout.scss `.alert-info`, `.alert-danger`; Common::FormAlertError),
 * exactly: radius 10, padding 13, #212529 text.
 *  · `info` — #EBF3FE with Books' filled ⓘ in #408DFB, 14px, 5 before the text.
 *  · `danger` — #FEEDEE holding the form's error list, Books' "Please …"
 *    messages as an indented list; `role="alert"` so it is announced on Save.
 */

export interface PrefAlertProps {
  tone?: 'info' | 'danger';
  /** For `danger`: the messages, one per line. */
  items?: string[];
  children?: ReactNode;
  className?: string;
}

export function PrefAlert({ tone = 'info', items, children, className }: PrefAlertProps) {
  if (tone === 'danger') {
    return (
      <div role="alert" className={cn('box-border rounded-xlg p-books-13 bg-pref-error text-body leading-books text-pref-ink', className)}>
        {children}
        {items?.length ? (
          <ul className="m-0 ps-8">
            {items.map((m) => <li key={m}>{m}</li>)}
          </ul>
        ) : null}
      </div>
    );
  }
  return (
    <div className={cn('flex box-border rounded-xlg p-books-13 bg-pref-info text-body leading-books text-pref-ink', className)}>
      <svg viewBox="0 0 462.51 462.51" aria-hidden focusable="false" className="block flex-none size-icon-sm mt-1 me-bs-2 text-pref-info-glyph">
        <path fill="currentColor" d="M231.26 0C103.54 0 0 103.54 0 231.26s103.54 231.26 231.26 231.26 231.26-103.54 231.26-231.26S358.97 0 231.26 0Zm0 98.37c13.38 0 24.23 10.85 24.23 24.23s-10.85 24.23-24.23 24.23-24.23-10.85-24.23-24.23 10.85-24.23 24.23-24.23Zm47.88 249.77h-95.75c-13.25 0-24-10.75-24-24s10.75-24 24-24h23.88v-75.09h-14.12c-13.25 0-24-10.75-24-24s10.75-24 24-24h38.12c13.25 0 24 10.75 24 24v99.09h23.88c13.25 0 24 10.75 24 24s-10.75 24-24 24Z" />
        <path className="fill-surface-default" d="M207.03 122.6c0-13.38 10.85-24.23 24.23-24.23s24.23 10.85 24.23 24.23-10.85 24.23-24.23 24.23-24.23-10.85-24.23-24.23Zm72.1 177.54h-23.88v-99.09c0-13.25-10.75-24-24-24h-38.12c-13.25 0-24 10.75-24 24s10.75 24 24 24h14.12v75.09h-23.88c-13.25 0-24 10.75-24 24s10.75 24 24 24h95.75c13.25 0 24-10.75 24-24s-10.75-24-24-24Z" />
      </svg>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
