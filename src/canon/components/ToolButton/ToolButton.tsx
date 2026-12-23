import { forwardRef } from 'react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '../../utils/cn';

/**
 * TOOL BUTTON — Books' `.btn-secondary` (zohobooks_web bt-buttons.scss,
 * app-variables.scss), exactly: #F5F5F5 on a 1px #DDDDDD border, radius 6,
 * 13px; on hover #F8F8F8 with a #C6C6C6 border. 32 tall — square when it is
 * only a glyph (the report header's customize, schedule and history buttons,
 * the Reports Center kebab), padded when it has a label ("Export ▾").
 *
 * `caret` draws Books' split-button triangle after the label. A glyph-only
 * button needs `aria-label`; `title` is Books' tooltip text.
 *
 * `tone="primary"` is Books' `.btn-primary` instead: #408DFB fill and border,
 * white text ("Create New Report"). `tone="link"` is Books' `.btn-link`: no fill or
 * border, the link blue — Customize Report's "Save as Custom Report" and
 * "Cancel".
 *
 * `dot` is Books' status dot on the schedule and share buttons (reports.scss
 * `.schedule-icon`): a 10px circle in a 2px #F9F9FB ring at the top end —
 * green while the report's schedule is active, red while it is inactive, blue
 * once a custom report is shared.
 */

export interface ToolButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  /** A `currentColor` mark, drawn 13px. */
  icon?: ReactNode;
  /** A text label; without one the button is a 32px square. */
  label?: string;
  /** Books' dropdown triangle after the label or glyph. */
  caret?: boolean;
  /** Draw the glyph larger (16) — the report's close-style controls. */
  glyphSize?: 'sm' | 'md';
  tone?: 'secondary' | 'primary' | 'link';
  dot?: 'active' | 'inactive' | 'shared';
}

const DOT = { active: 'bg-reports-dot-active', inactive: 'bg-reports-dot-inactive', shared: 'bg-reports-dot-shared' } as const;

export const ToolButton = forwardRef<HTMLButtonElement, ToolButtonProps>(function ToolButton(
  { icon, label, caret = false, glyphSize = 'sm', tone = 'secondary', dot, className, disabled, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type="button"
      disabled={disabled}
      className={cn(
        'relative box-border inline-flex flex-none items-center justify-center gap-3 h-reports-btn m-0',
        'rounded-md border border-solid text-body leading-books whitespace-nowrap',
        tone === 'primary'
          ? 'bg-reports-accent border-reports-accent text-primary-on-primary'
          : tone === 'link'
            ? 'bg-transparent border-transparent text-reports-link'
            : 'bg-reports-btn border-reports-btn-edge text-reports-nav-text',
        'transition-colors motion-reduce:transition-none',
        label ? 'px-5' : (caret ? 'px-4' : 'w-reports-btn p-0'),
        disabled
          ? 'opacity-60 cursor-not-allowed'
          : cn('cursor-pointer', tone === 'primary'
            ? 'hover:opacity-90'
            : tone === 'link'
              ? 'hover:underline'
              : 'hover:bg-reports-btn-hover hover:border-reports-btn-hover-edge'),
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
        className,
      )}
      {...rest}
    >
      {icon ? (
        <span aria-hidden className={cn('block flex-none', glyphSize === 'md' ? 'size-8' : 'size-books-13')}>{icon}</span>
      ) : null}
      {label}
      {caret ? (
        <svg viewBox="0 0 8 5" width="8" height="5" aria-hidden focusable="false" fill="currentColor" className="block flex-none">
          <path d="M0 0h8L4 5z" />
        </svg>
      ) : null}
      {dot ? (
        <span aria-hidden className={cn('absolute top-3 end-2 box-border size-5 rounded-full border-2 border-solid border-reports-dot-ring', DOT[dot])} />
      ) : null}
    </button>
  );
});
