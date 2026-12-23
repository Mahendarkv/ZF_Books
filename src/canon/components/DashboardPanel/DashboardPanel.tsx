import { useId } from 'react';
import type { ReactNode } from 'react';
import { Text } from '../../primitives';
import { cn } from '../../utils/cn';

/**
 * DASHBOARD PANEL — one widget on a dashboard: a titled header band, a body,
 * an optional footer.
 *
 * Built for Books' Home dashboard (zohobooks_web app/templates/components/
 * dashboard/*.hbs), where every widget — Total Receivables, Cash Flow, Top
 * Expenses, Bank and Credit Cards — is this same frame around different
 * content. The header carries the title on the left and ONE control on the
 * right: Books puts either a "+ New" menu or a period select there, never both.
 *
 * ── A <section>, NAMED BY ITS TITLE ─────────────────────────────────────────
 * A dashboard is a page of landmarks, so each panel is a region a screen reader
 * can jump between ("Cash Flow, region"). `description` is Books' title tooltip
 * ("Amount of money moving in and out of your business"). There is no Tooltip
 * component in the canon yet, so it is the region's accessible DESCRIPTION
 * rather than hover-only text that a keyboard user could never reach.
 *
 * ── THE HEADER BAND ─────────────────────────────────────────────────────────
 * `surface/sunken` under a `border/divider` rule — Books' grey-200 band, 48
 * tall, its title 16 medium (.dashboard-card-header). The
 * band separates the title row from data that can be dense (a table, an axis)
 * without a second card inside the first.
 */

export interface DashboardPanelProps {
  title: string;
  /** What the panel shows, in a sentence — announced with the region. */
  description?: string;
  /** The one control in the header: a "+ New" menu button, or a period Select. */
  action?: ReactNode;
  children: ReactNode;
  /** A link row under the body — "Show All Banks", "Show All Projects →". */
  footer?: ReactNode;
  /** The body's inset. `none` for a table that runs edge to edge. */
  pad?: 'default' | 'none';
  /** Inside a DashboardGrid: half the row (Books' col-6) or all of it (col-12). */
  span?: 'half' | 'full';
  /**
   * Books' fixed panel heights (GridStack, card = h x 80 - 30): `sm` 210 for the
   * aging pair, `md` 370 for Cash Flow, `lg` 450 for the rest. `auto` hugs.
   */
  size?: 'auto' | 'sm' | 'md' | 'lg';
  className?: string;
}

export function DashboardPanel({
  title, description, action, children, footer, pad = 'default', span = 'half', size = 'auto', className,
}: DashboardPanelProps) {
  const id = useId();
  return (
    <section
      aria-labelledby={`${id}-t`}
      aria-describedby={description ? `${id}-d` : undefined}
      className={cn(
        'box-border min-w-0 flex flex-col overflow-hidden',
        //  Books: radius 12, a $zf-color-grey-500 (= border/divider) edge, and
        //  0 2px 10px at 4% — the integration card's shadow, to the decimal.
        'rounded-xl border border-border-divider bg-surface-default shadow-integration-card',
        span === 'full' && 'col-span-full',
        size === 'sm' && 'h-panel-sm', size === 'md' && 'h-panel-md', size === 'lg' && 'h-panel-lg',
        className,
      )}
    >
      <header className="flex flex-none items-center justify-between gap-6 min-h-dashboard-head px-10 bg-surface-band border-b border-border-divider">
        <Text as="h2" id={`${id}-t`} size="subheading" weight="medium" truncate className="min-w-0">{title}</Text>
        {action ? <div className="flex flex-none items-center">{action}</div> : null}
      </header>
      {description ? <span id={`${id}-d`} className="sr-only">{description}</span> : null}

      {/*  Books' card body: 16.25 (1.25rem on a 13px root) → space/8. */}
      <div className={cn('flex-1 min-h-0 overflow-auto', pad === 'default' && 'p-8')}>{children}</div>

      {footer ? (
        <footer className="flex flex-none items-center gap-6 px-10 py-5 bg-surface-band border-t border-border-divider">{footer}</footer>
      ) : null}
    </section>
  );
}

export interface DashboardGridProps {
  children: ReactNode;
  className?: string;
}

/**
 * Two equal columns of panels — Books' Bootstrap row of col-6 and col-12 cards.
 * A panel spans one column, or the row with `span="full"`. Below the `lg`
 * breakpoint it is one column, as Books' grid collapses.
 *
 * Rows STRETCH, so the two panels side by side are one height whatever their
 * content. Receivables and Payables line up even when one is empty.
 */
export function DashboardGrid({ children, className }: DashboardGridProps) {
  //  Books' GridStack gaps: 25 between columns (space/12, 24, is the step),
  //  30 between rows (space/15).
  return <div className={cn('grid grid-cols-1 lg:grid-cols-2 gap-x-12 gap-y-15 items-start', className)}>{children}</div>;
}
