import { useId, useState } from 'react';
import type { ReactNode } from 'react';
import { Icon } from '../../icons';
import { BooksGlyph } from '../../icons/books';
import type { IconName } from '../../icons';
import { cn } from '../../utils/cn';

/**
 * DISCLOSURE — a link-styled "show more" that opens a section in place, with a
 * few facts about it on the trailing edge. Books' "How to Setup" under the
 * Claude connector (zohobooks_web settings.scss `.mcp-access-setup`,
 * `.mcp-claude-setup`): a blue medium label with an 8px chevron that turns
 * over, "2 min · 50+ tools" in grey on the right, and the steps sliding open.
 *
 * Not an Accordion: there is no bordered row and no header bar; it reads as a
 * link inside the card, which is how Books draws it.
 *
 *   size     sm 13 (the Features card) | md 14 (the MCP Client page)
 *   divided  a rule above it, 16 clear of the content before (the Features card)
 */
export interface DisclosureMeta {
  label: string;
  /** A roster name, or a supplied `currentColor` mark (Books' `zb-mcp-clock`), drawn at 12px. */
  icon?: IconName | ReactNode;
}

export interface DisclosureProps {
  label: string;
  meta?: DisclosureMeta[];
  size?: 'sm' | 'md';
  divided?: boolean;
  defaultOpen?: boolean;
  children: ReactNode;
  className?: string;
}

export function Disclosure({
  label, meta, size = 'sm', divided = false, defaultOpen = false, children, className,
}: DisclosureProps) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return (
    <div className={cn(divided && 'mt-8 pt-6 border-0 border-t border-solid border-border-divider', className)}>
      <div className="flex items-center justify-between gap-6">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((o) => !o)}
          className={cn(
            'inline-flex items-center gap-1 p-0 border-0 bg-transparent cursor-pointer',
            'font-medium text-primary-selected',
            size === 'md' ? 'text-body-lg' : 'text-body',
            'outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring rounded-xs',
          )}
        >
          {label}
          {/*  Books' `down-open-mini`, 8px (mcp-access-card.hbs:115). */}
          <BooksGlyph name="caret-down"
            className={cn('size-4 transition-transform duration-300 motion-reduce:transition-none', open && 'rotate-180')} />
        </button>
        {meta?.length ? (
          <span className="flex items-center gap-4 text-body-sm text-text-tertiary">
            {meta.map((m, i) => (
              <span key={m.label} className="contents">
                {i > 0 ? <span aria-hidden className="flex-none size-2 rounded-full bg-border-default" /> : null}
                <span className="inline-flex items-center gap-1">
                  {typeof m.icon === 'string'
                    ? <Icon name={m.icon as IconName} size="xs" tone="inherit" />
                    : m.icon ? <span aria-hidden className="block flex-none size-icon-xs">{m.icon}</span> : null}
                  {m.label}
                </span>
              </span>
            ))}
          </span>
        ) : null}
      </div>
      {open ? (
        //  0fr -> 1fr: the grid row grows to its content without a measured height.
        <div id={id} className="grid animate-disclosure-in motion-reduce:animate-none">
          <div className="overflow-hidden min-h-0">{children}</div>
        </div>
      ) : <div id={id} hidden />}
    </div>
  );
}
