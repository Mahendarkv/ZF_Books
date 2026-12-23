import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { ToolButton } from '../ToolButton/ToolButton';

/**
 * REPORT TOOLBAR — a report's header: Books' report header (zohobooks_web
 * templates/reports.hbs `.reportslider` + new-criteriatab.hbs), exactly:
 *  · white, 70 tall; on the left a 32px secondary button with Books' three-bar
 *    `pagetips-menu` glyph that opens the report list, then the folder as a
 *    12px breadcrumb link (#4C526C) over the report's name (15 / 500), a 5px
 *    dot and the period (12px) — "From 01/04/2026 To 31/03/2027";
 *  · on the right the report's actions, 10 apart (customize, schedule, share ▾,
 *    Export ▾, history — or Insights on Chart View), then a 1px #E0E0E0 rule and
 *    Books' red close cross, 20 in from the edge.
 */

export interface ReportToolbarProps {
  /** The folder the report lives in — a link back to it. */
  folder: { label: string; onSelect: () => void };
  title: string;
  /** "From 01/04/2026 To 31/03/2027" or "As of 31/03/2027". */
  period?: string;
  onMenu: () => void;
  menuOpen?: boolean;
  /** The action buttons, in Books' order. */
  actions?: ReactNode;
  onClose: () => void;
  className?: string;
}

/*  Books' pagetips-menu (12 × 11) and close-icon, path for path.  */
const MENU = (
  <svg viewBox="0 0 12 11" className="block size-full" aria-hidden focusable="false" fill="currentColor">
    <rect x="0" y="0" width="12" height="1.8333" rx="0.9167" />
    <rect x="0" y="4.5833" width="12" height="1.8333" rx="0.9167" />
    <rect x="0" y="9.1667" width="12" height="1.8333" rx="0.9167" />
  </svg>
);

export function ReportToolbar({ folder, title, period, onMenu, menuOpen = false, actions, onClose, className }: ReportToolbarProps) {
  return (
    <header className={cn('box-border flex items-center gap-bs-4 h-reports-toolbar ps-bs-4 bg-surface-default', className)}>
      <ToolButton icon={MENU} aria-label="View the reports sidebar" aria-expanded={menuOpen} title="View the reports sidebar" onClick={onMenu} />
      <div className="flex flex-col min-w-0 flex-1">
        <button
          type="button"
          onClick={folder.onSelect}
          className={cn(
            'self-start p-0 m-0 border-0 bg-transparent cursor-pointer text-body-sm text-reports-crumb hover:underline',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring rounded-sm',
          )}
        >
          {folder.label}
        </button>
        <div className="flex items-center min-w-0 mt-1">
          <h1 className="m-0 truncate text-books-15 leading-books-normal font-medium text-text-default">{title}</h1>
          {period ? (
            <>
              <span aria-hidden className="flex-none size-org-dot mx-5 mt-1 rounded-full bg-homehead-muted" />
              <span className="flex-none mt-1 text-body-sm text-reports-cell">{period}</span>
            </>
          ) : null}
        </div>
      </div>
      <div className="flex flex-none items-center gap-5">{actions}</div>
      <div className="flex flex-none items-center h-8 mx-10 ps-5 border-0 border-s border-solid border-chrome-divider">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close this page"
          title="Close this page"
          className={cn(
            'grid place-items-center p-0 border-0 bg-transparent cursor-pointer text-reports-close rounded-sm',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
          )}
        >
          <svg viewBox="0 0 512 512" aria-hidden focusable="false" fill="currentColor" className="block size-8">
            <path d="M318.9 243.3 457 105.2c13.7-13.7 13.7-36 0-49.7l-.5-.5c-13.7-13.7-36-13.7-49.7 0L268.7 193.1c-6.9 6.9-18.2 6.9-25.1 0L105.2 55c-13.7-13.7-36-13.7-49.7 0l-.5.5c-13.7 13.7-13.7 36 0 49.7l138.1 138.1c6.9 6.9 6.9 18.2 0 25.1L55 406.8c-13.7 13.7-13.7 36 0 49.7l.5.5c13.7 13.7 36 13.7 49.7 0l138.1-138.1c6.9-6.9 18.2-6.9 25.1 0L406.5 457c13.7 13.7 36 13.7 49.7 0l.5-.5c13.7-13.7 13.7-36 0-49.7L318.6 268.7c-6.6-7.4-6.6-18.3.3-25.4z" />
          </svg>
        </button>
      </div>
    </header>
  );
}
