import type { ReactNode, Ref } from 'react';
import { Icon } from '../../icons';
import { BooksGlyph } from '../../icons/books';
import type { IconName } from '../../icons';
import { cn } from '../../utils/cn';

/**
 * MENU TRIGGER — a small bordered button that opens a menu: a glyph and a
 * caret that turns over while the menu is open. Books' settings gear on the
 * MCP card (zohobooks_web settings.scss `.mcp-access-settings`): 32 tall, 10
 * inline, 6 between, the glyph and caret in blue on white; hovered or open it
 * tints to blue/200 under a blue/500 edge.
 *
 * Icon-only, so `label` is its accessible name. Pair it with `Menu`, passing
 * the same `ref` as the menu's `anchor`.
 */
export interface MenuTriggerProps {
  label: string;
  /** A roster glyph, or a supplied mark painting `currentColor` (Books' gear-outline). */
  icon: IconName | ReactNode;
  open?: boolean;
  onClick?: () => void;
  ref?: Ref<HTMLButtonElement>;
  className?: string;
}

export function MenuTrigger({ label, icon, open = false, onClick, ref, className }: MenuTriggerProps) {
  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      title={label}
      aria-haspopup="menu"
      aria-expanded={open}
      onClick={onClick}
      className={cn(
        'inline-flex flex-none items-center gap-3 h-16 px-5 box-border cursor-pointer',
        'rounded-md border border-solid text-primary-selected',
        'transition-colors duration-150 motion-reduce:transition-none',
        'outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
        open
          ? 'bg-tile-blue-surface border-tile-blue-border'
          : 'bg-surface-default border-border-divider hover:bg-tile-blue-surface hover:border-tile-blue-border',
        className,
      )}
    >
      <span aria-hidden className="grid place-items-center size-icon-sm">
        {typeof icon === 'string' ? <Icon name={icon as IconName} size="sm" tone="inherit" /> : icon}
      </span>
      {/*  Books' `down-open-mini`, 8px (mcp-access-card.hbs:46). */}
      <BooksGlyph name="caret-down"
        className={cn('size-4 transition-transform duration-200 motion-reduce:transition-none', open && 'rotate-180')} />
    </button>
  );
}
