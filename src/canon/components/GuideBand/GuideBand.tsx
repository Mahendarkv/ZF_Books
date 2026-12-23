import type { ReactNode } from 'react';
import { Text } from '../../primitives';
import { cn } from '../../utils/cn';

/**
 * GUIDE BAND — two columns of help on a tinted band, a rule between them:
 * steps on the left, videos on the right. Books' MCP set-up guide
 * (zohobooks_web settings.scss `.mcp-v2-guide`): `surface/band`, columns
 * 494 | 1 | rest, 40 apart, padded 48 72 48 80; headings 15/22 semibold
 * (`body-lg` here, the nearest step).
 *
 * It runs edge to edge: place it outside the page's padding, or let it grow to
 * fill the page's remaining height (`grow`).
 */
export interface GuideBandColumn {
  title: string;
  children: ReactNode;
}

export interface GuideBandProps {
  start: GuideBandColumn;
  end: GuideBandColumn;
  grow?: boolean;
  className?: string;
}

export function GuideBand({ start, end, grow = false, className }: GuideBandProps) {
  return (
    <div className={cn(
      'grid grid-cols-1 lg:grid-cols-guide gap-x-20 gap-y-12 box-border',
      'py-guide-pad-y ps-guide-pad-s pe-guide-pad-e bg-surface-band',
      grow && 'flex-1',
      className,
    )}>
      <section className="min-w-0">
        <Text as="h3" size="body-lg" weight="semibold" className="block mb-6">{start.title}</Text>
        {start.children}
      </section>
      <span aria-hidden className="hidden lg:block w-px bg-border-divider" />
      <section className="min-w-0">
        <Text as="h3" size="body-lg" weight="semibold" className="block mb-10">{end.title}</Text>
        {end.children}
      </section>
    </div>
  );
}
