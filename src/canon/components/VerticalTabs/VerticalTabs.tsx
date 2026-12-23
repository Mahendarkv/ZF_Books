import { useId } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { Icon } from '../../icons';
import type { IconName } from '../../icons';
import { Text } from '../../primitives';
import { cn } from '../../utils/cn';

/**
 * VERTICAL TABS — a headed list of choices down the left, the chosen one's
 * content on the right. Books' "See What You Can Do" dialog (zohobooks_web
 * components/home/mcp-ideas-modal.hbs, home.scss `.mcp-ideas-list`,
 * `.mcp-idea-tab`, `.mcp-idea-detail`): a 293 list under a small heading, 36
 * rows with a 14 glyph, the open row tinted with a 3px accent bar on its
 * leading edge; the panel beside it scrolls on its own.
 *
 * The APG tabs pattern, vertical: one tab stop, Up / Down / Home / End move and
 * select, the panel is labelled by its tab. The panel's content is keyed by the
 * open tab and rises into place on every switch (`animate-showcase-in`), as
 * Books replays its entrance.
 */

export interface VerticalTabItem {
  id: string;
  label: string;
  /**
   * A roster glyph, or a supplied mark painting `currentColor` — Books' idea
   * glyphs are not on the 16-unit roster.
   */
  icon?: IconName | ReactNode;
}

export interface VerticalTabsProps {
  /** The list's visible heading, which also names the tablist — "What You Can Do". */
  label: string;
  items: VerticalTabItem[];
  value: string;
  onChange: (id: string) => void;
  /** The open tab's panel. */
  children: ReactNode;
  className?: string;
}

export function VerticalTabs({ label, items, value, onChange, children, className }: VerticalTabsProps) {
  const uid = useId();
  const tabId = (id: string) => `${uid}-tab-${id}`;
  const headingId = `${uid}-heading`;
  const panelId = `${uid}-panel`;
  const active = items.find((t) => t.id === value) ?? items[0];

  const onKeyDown = (e: KeyboardEvent) => {
    const i = items.findIndex((t) => t.id === active.id);
    const next = e.key === 'ArrowDown' ? (i + 1) % items.length
      : e.key === 'ArrowUp' ? (i - 1 + items.length) % items.length
        : e.key === 'Home' ? 0
          : e.key === 'End' ? items.length - 1 : null;
    if (next === null) return;
    e.preventDefault();
    onChange(items[next].id);
    document.getElementById(tabId(items[next].id))?.focus();
  };

  return (
    <div className={cn('flex min-w-0 h-showcase-body', className)}>
      <div className="flex flex-none flex-col w-showcase-list px-6 py-8 box-border overflow-y-auto border-0 border-e border-solid border-showcase-rule">
        <Text id={headingId} size="body-sm" weight="semibold" tone="inherit" className="block mb-6 ps-6 pb-3 text-showcase-muted">
          {label}
        </Text>
        <div role="tablist" aria-orientation="vertical" aria-labelledby={headingId} onKeyDown={onKeyDown}
          className="flex flex-col gap-1">
          {items.map((t) => {
            const selected = t.id === active.id;
            return (
              <button
                key={t.id}
                id={tabId(t.id)}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={panelId}
                tabIndex={selected ? 0 : -1}
                onClick={() => onChange(t.id)}
                className={cn(
                  'relative flex items-center gap-5 h-showcase-row ps-6 pe-5 box-border text-start',
                  'border-0 rounded-lg cursor-pointer whitespace-nowrap text-body',
                  'transition-colors duration-150 motion-reduce:transition-none',
                  'outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring',
                  selected
                    ? 'bg-showcase-item-selected text-showcase-item-selected-text font-semibold'
                    : 'bg-transparent text-text-secondary font-regular hover:bg-surface-band',
                )}
              >
                {selected ? (
                  //  Books' 3 x 18 accent on the open row's leading edge.
                  <span aria-hidden className="absolute start-0 top-1/2 -translate-y-1/2 w-tab-indicator h-showcase-bar rounded-xs bg-showcase-item-selected-text" />
                ) : null}
                {t.icon ? (
                  <span aria-hidden className={cn(
                    'grid flex-none place-items-center size-icon-sm',
                    selected ? 'text-showcase-item-selected-icon' : 'text-showcase-muted',
                  )}>
                    {typeof t.icon === 'string' ? <Icon name={t.icon as IconName} size="sm" tone="inherit" /> : t.icon}
                  </span>
                ) : null}
                <span className="flex-1 min-w-0 truncate">{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div id={panelId} role="tabpanel" aria-labelledby={tabId(active.id)}
        className="flex-1 min-w-0 px-12 py-10 box-border overflow-y-auto">
        <div key={active.id} className="animate-showcase-in motion-reduce:animate-none">
          {children}
        </div>
      </div>
    </div>
  );
}
