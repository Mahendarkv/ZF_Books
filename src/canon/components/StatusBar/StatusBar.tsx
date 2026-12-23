import type { ReactNode } from 'react';
import { Icon } from '../../icons';
import type { IconName } from '../../icons';
import { Text } from '../../primitives';
import { cn } from '../../utils/cn';

/**
 * STATUS BAR — the thin strip across the bottom of the app: quick switches on
 * the left, a status line and one action on the right.
 *
 * Books reserves 30px at the bottom for Zoho's chat strip ($wms-chatbar-height,
 * zb-layout.scss:3022): "My Pins", "Chats", "Contacts" on the left, the support
 * hours and "Chat with our experts" on the right. That strip is injected by
 * Zoho's messenger, not drawn by Books, so here it is a plain frame part that
 * a screen fills.
 *
 * It runs the FULL width of the app — under the sidebar too — as Books' does.
 * A <footer> landmark ("contentinfo"), outside <main>.
 */

export interface StatusBarProps {
  /** The leading cluster — StatusBarItems. */
  children?: ReactNode;
  /** The trailing cluster — text and an action. */
  end?: ReactNode;
  className?: string;
}

export function StatusBar({ children, end, className }: StatusBarProps) {
  return (
    <footer className={cn(
      'flex flex-none items-stretch justify-between h-statusbar',
      'bg-surface-default border-t border-chrome-border',
      className,
    )}>
      <div className="flex items-stretch">{children}</div>
      <div className="flex items-center gap-6">{end}</div>
    </footer>
  );
}

export interface StatusBarItemProps {
  icon: IconName;
  label: string;
  /** An unread count, on the glyph. */
  badge?: number;
  onClick?: () => void;
}

/**
 * One quick switch: a glyph over a 10px label, as Books' chat strip draws
 * "My Pins". The label is the button's name; the count is part of it.
 */
export function StatusBarItem({ icon, label, badge, onClick }: StatusBarItemProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={badge ? `${label}, ${badge} unread` : label}
      className={cn(
        'relative flex flex-col items-center justify-center px-10 cursor-pointer bg-transparent border-0',
        'text-text-secondary hover:bg-surface-hover',
        'outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring',
      )}
    >
      <span className="relative">
        <Icon name={icon} size="sm" tone="inherit" />
        {badge ? (
          <span aria-hidden className={cn(
            'absolute -top-2 -end-3 grid place-items-center min-w-topbar-badge h-topbar-badge px-1 rounded-full',
            'bg-chrome-badge text-text-inverse text-caption font-semibold tabular-nums',
          )}>
            {badge}
          </span>
        ) : null}
      </span>
      <Text as="span" size="caption" weight="semibold" tone="inherit" className="leading-none">{label}</Text>
    </button>
  );
}
