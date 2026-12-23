import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

/**
 * REPORT TOOLS — the view tools at the end of a report's Table View / Chart
 * View strip: Books' report format options (zohobooks_web
 * report-format-customization.hbs, reports.scss `.format-item`), exactly:
 * each tool a 14px grey glyph, 5 before its text; tools 10 apart with a 1px
 * #D3DCE4 rule between them; "Compare With :" muted before its value at 500
 * with a small caret; "Customize Report Columns" with a light-blue count pill;
 * the gear on its own. Each opens its panel, anchored to itself.
 */

export interface ReportTool {
  id: string;
  /** A 14px `currentColor` glyph. */
  icon: ReactNode;
  /** Text after the glyph; a muted label when `value` follows it. */
  label?: string;
  value?: string;
  /** A count pill after the text. */
  count?: number;
  /** Names a glyph-only tool. */
  ariaLabel?: string;
  onOpen: (anchor: HTMLElement) => void;
  open?: boolean;
}

export interface ReportToolsProps {
  tools: ReportTool[];
  className?: string;
}

export function ReportTools({ tools, className }: ReportToolsProps) {
  return (
    <div className={cn('flex items-center', className)}>
      {tools.map((t0, i) => (
        <span key={t0.id} className={cn('flex items-center px-5', i < tools.length - 1 && 'border-0 border-e border-solid border-reports-tool-rule')}>
          <button
            type="button"
            aria-haspopup="dialog"
            aria-expanded={Boolean(t0.open)}
            aria-label={t0.ariaLabel}
            title={t0.ariaLabel}
            onClick={(e) => t0.onOpen(e.currentTarget)}
            className={cn(
              'inline-flex items-center gap-bs-2 p-0 m-0 border-0 bg-transparent cursor-pointer text-body-lg whitespace-nowrap',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring rounded-sm',
            )}
          >
            <span aria-hidden className="block flex-none size-icon-sm text-reports-head-text">{t0.icon}</span>
            {t0.label ? (
              <span className={t0.value ? 'text-reports-head-text' : 'text-reports-cell'}>
                {t0.label}{t0.value ? ' :' : ''}
              </span>
            ) : null}
            {t0.value ? (
              <span className="inline-flex items-center gap-2 font-medium text-reports-cell">
                {t0.value}
                <svg viewBox="0 0 8 5" width="8" height="5" aria-hidden focusable="false" fill="currentColor"
                  className={cn('block', t0.open && 'rotate-180')}>
                  <path d="M0 0h8L4 5z" />
                </svg>
              </span>
            ) : null}
            {t0.count !== undefined ? (
              <span className="px-4 py-bs-1 rounded-full bg-reports-count text-body-sm font-medium text-reports-count-text">{t0.count}</span>
            ) : null}
          </button>
        </span>
      ))}
    </div>
  );
}
