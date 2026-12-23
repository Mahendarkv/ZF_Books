import { cn } from '../../utils/cn';

/**
 * MARK CLUSTER — three round marks overlapping in a row, the middle one first:
 * it pops in, then the outer two slide out of it to either side. Books' MCP
 * agent logos (zohobooks_web components/settings/ai/mcp-agent-logos.hbs,
 * settings.scss `.mcp-agent-logos`): Claude, Zia and Cursor as 77px circles
 * (65 plus room for their baked-in shadow), on the MCP tabs and in Home's
 * "Enable MCP to Connect Claude" dialog.
 *
 * The leading mark paints on top, then the middle, then the trailing one, as
 * Books stacks them. One image to assistive technology, named by `label`.
 * Without motion (reduced-motion), the marks simply sit in place.
 */

export interface ClusterMark {
  /** A round mark's image URL — its own art, shadow included. */
  src: string;
}

export interface MarkClusterProps {
  /** Leading, middle, trailing. */
  marks: [ClusterMark, ClusterMark, ClusterMark];
  /** Names the group — "Claude, Zia and Cursor". */
  label: string;
  className?: string;
}

export function MarkCluster({ marks, label, className }: MarkClusterProps) {
  const [lead, middle, trail] = marks;
  return (
    <div role="img" aria-label={label} className={cn('flex items-center justify-center', className)}>
      <img src={lead.src} alt="" draggable={false}
        className="relative z-30 flex-none size-mark animate-mark-spread-start motion-reduce:animate-none" />
      <img src={middle.src} alt="" draggable={false}
        className="relative z-20 flex-none size-mark -ms-mark-overlap animate-mark-pop motion-reduce:animate-none" />
      <img src={trail.src} alt="" draggable={false}
        className="relative z-10 flex-none size-mark -ms-mark-overlap animate-mark-spread-end motion-reduce:animate-none" />
    </div>
  );
}
