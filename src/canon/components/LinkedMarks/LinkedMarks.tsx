import { cn } from '../../utils/cn';

/**
 * LINKED MARKS — two products joined: each mark on a raised white tile, a
 * dashed connector between them with a dot at its middle. Books' "See What You
 * Can Do" hero (zohobooks_web home.scss `.mcp-ideas-logos`): 48 tiles with a 26
 * mark, a 56 connector dashed 4.15 / 5.2 at 70%, an 8px dot with a 3px halo.
 *
 * One image to assistive technology, named "Zoho Books connected to Claude".
 */

export interface LinkedMark {
  /** An image URL (a product's own mark keeps its own colours). */
  src: string;
  /** The product's name. */
  label: string;
}

export interface LinkedMarksProps {
  start: LinkedMark;
  end: LinkedMark;
  className?: string;
}

const tile = cn(
  'grid flex-none place-items-center size-showcase-tile box-border',
  'rounded-xl bg-surface-default border border-solid border-showcase-tile-border shadow-showcase-tile',
);

export function LinkedMarks({ start, end, className }: LinkedMarksProps) {
  return (
    <div role="img" aria-label={`${start.label} connected to ${end.label}`}
      className={cn('flex items-center gap-5', className)}>
      <span className={tile}>
        <img src={start.src} alt="" className="size-showcase-logo" draggable={false} />
      </span>
      <span aria-hidden className="relative grid flex-none place-items-center w-showcase-connector text-showcase-connector">
        <svg width="56" height="10" viewBox="0 0 56 10" className="block overflow-visible" focusable="false">
          <line x1="0.75" y1="5" x2="55.25" y2="5" stroke="currentColor" strokeWidth="1.5"
            strokeDasharray="4.15 5.2" strokeLinecap="round" strokeOpacity="0.7" />
        </svg>
        <span className="absolute size-4 rounded-full bg-primary-selected shadow-showcase-dot" />
      </span>
      <span className={tile}>
        <img src={end.src} alt="" className="size-showcase-logo" draggable={false} />
      </span>
    </div>
  );
}
