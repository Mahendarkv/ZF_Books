import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

/**
 * LIVE BADGE — a green pill with a pulsing dot: something is switched on and
 * running. Books' "Active" beside "MCP Client" (zohobooks_web settings.scss
 * `.mcp-access-status`): 12/18 medium on `live/surface`, a 6px dot whose ring
 * pulses out to 2.8x every 2s. Without motion the dot is still.
 *
 * Not a StatusBadge: that names a record's place in a workflow and never moves;
 * this says a connection is live.
 */
export interface LiveBadgeProps {
  children: ReactNode;
  className?: string;
}

export function LiveBadge({ children, className }: LiveBadgeProps) {
  return (
    <span className={cn(
      'inline-flex items-center gap-3 ps-3 pe-4 py-px box-border rounded-full',
      'border border-solid border-live-border bg-live-surface text-live-text text-body-sm font-medium',
      className,
    )}>
      <span aria-hidden className="relative flex-none size-3 rounded-full bg-live-dot">
        <span className="absolute inset-0 rounded-full bg-live-dot animate-live-pulse motion-reduce:animate-none" />
      </span>
      {children}
    </span>
  );
}
