import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

/**
 * TYPING TEXT — one line that types itself in: Books' `.typing-animation`
 * (zohobooks_web zf-zia.scss:115-130), exactly. The line is clipped to a width
 * that grows from 0 to 100% of its row over 3s in 40 jumps (`steps(40, end)`),
 * with no caret — Zia's "Hey, I'm Zia…" greeting on Zia's Summary.
 *
 * The whole string is in the DOM from the first frame, so assistive technology
 * reads it at once; only the paint is revealed. Reduced motion shows it whole.
 * It never wraps (Books' `white-space: nowrap`), so keep it to one line.
 */

export interface TypingTextProps {
  children: ReactNode;
  /** The element — Books uses an h4. */
  as?: 'h2' | 'h3' | 'h4' | 'p';
  className?: string;
}

export function TypingText({ children, as: Tag = 'p', className }: TypingTextProps) {
  return (
    <Tag className={cn(
      'm-0 min-w-0 overflow-hidden whitespace-nowrap animate-typing motion-reduce:animate-none',
      className,
    )}>
      {children}
    </Tag>
  );
}
