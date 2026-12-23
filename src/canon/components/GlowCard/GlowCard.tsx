import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

/**
 * GLOW CARD — a white card whose border lights up once with Zia's colours: a
 * blue, green, yellow and red sweep runs round the 1px edge, then fades to the
 * plain border. Books' MCP access card and its Claude connector card
 * (zohobooks_web settings.scss `.mcp-access-glow`, `.mcp-claude-card::before`;
 * 2.4s, ease-in-out).
 *
 * It plays when the card first draws, and again whenever `sweepKey` changes —
 * Books replays it when MCP is switched on or off. Without motion it does not
 * play at all.
 */
export interface GlowCardProps {
  children: ReactNode;
  /** Change it to play the sweep again. */
  sweepKey?: string | number;
  className?: string;
}

export function GlowCard({ children, sweepKey, className }: GlowCardProps) {
  return (
    <div className={cn(
      'relative box-border bg-surface-default border border-solid border-border-divider rounded-xl shadow-glow-card',
      className,
    )}>
      <span
        key={sweepKey}
        aria-hidden
        className="pointer-events-none absolute -inset-px z-10 rounded-xl glow-ring animate-zia-flow motion-reduce:animate-none motion-reduce:opacity-0"
      />
      {children}
    </div>
  );
}
