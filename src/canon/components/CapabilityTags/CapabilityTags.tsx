import { useState } from 'react';
import { BooksGlyph } from '../../icons/books';
import { cn } from '../../utils/cn';

/**
 * CAPABILITY TAGS — what a thing can do, as small ticked chips, the first few
 * shown and "+N more" for the rest. Books' "What this server can do" (zohobooks_web
 * settings.scss `.mcp-capability-tag`, `.mcp-capability-more`): 26 chips, 12/18,
 * an 8px green tick; four visible, then "+N more" / "Show less".
 */
export interface CapabilityTagsProps {
  items: string[];
  /** How many show before "+N more". */
  visible?: number;
  moreLabel?: (hidden: number) => string;
  lessLabel?: string;
  /** Names the list. */
  label?: string;
  className?: string;
}

export function CapabilityTags({
  items, visible = 4, moreLabel = (n) => `+${n} more`, lessLabel = 'Show less', label, className,
}: CapabilityTagsProps) {
  const [all, setAll] = useState(false);
  const hidden = Math.max(items.length - visible, 0);
  const shown = all ? items : items.slice(0, visible);
  return (
    <ul aria-label={label} className={cn('m-0 p-0 list-none flex flex-wrap items-center gap-4', className)}>
      {shown.map((c) => (
        <li key={c} className={cn(
          'inline-flex items-center gap-3 h-chip ps-4 pe-5 box-border rounded-md',
          'border border-solid border-border-divider bg-surface-default text-body-sm text-text-default',
        )}>
          {/*  Books' `tick_filled` (mcp-server-details.hbs:63). */}
          <BooksGlyph name="tick" className="size-icon-caret text-success-default" />
          {c}
        </li>
      ))}
      {hidden ? (
        <li className="inline-flex">
          <button
            type="button"
            aria-expanded={all}
            onClick={() => setAll((a) => !a)}
            className={cn(
              'h-chip px-2 border-0 bg-transparent cursor-pointer text-body-sm font-medium text-primary-text',
              'outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring rounded-xs',
            )}
          >
            {all ? lessLabel : moreLabel(hidden)}
          </button>
        </li>
      ) : null}
    </ul>
  );
}
