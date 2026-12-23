import { useId, useLayoutEffect, useRef } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { cn } from '../../utils/cn';

/**
 * LOGO TABS — a row of tabs, each a product's logo and name, with a 2px bar
 * that slides under the open one. Books' "Set up in your AI client" (zohobooks_web
 * settings.scss `.mcp-client-tabs`, `.mcp-client-tab`, `.mcp-client-tab-indicator`):
 * 13px, 20 apart, the open tab semibold; the bar moves in 300ms on the standard
 * ease, and does not animate into its first place.
 *
 * The APG tabs pattern: one tab stop, Left / Right wrap, Home / End jump, the
 * panel is labelled by its tab. The panel's content is keyed by the open tab,
 * so it replays its own entrance.
 */
export interface LogoTab {
  id: string;
  label: string;
  /** The product's logo, an image URL (its own colours). */
  logo: string;
}

export interface LogoTabsProps {
  /** Names the tablist. */
  label: string;
  items: LogoTab[];
  value: string;
  onChange: (id: string) => void;
  children: ReactNode;
  className?: string;
}

export function LogoTabs({ label, items, value, onChange, children, className }: LogoTabsProps) {
  const uid = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const placed = useRef(false);
  const tabId = (id: string) => `${uid}-tab-${id}`;

  //  Measured, not computed: the bar is exactly the open tab's width at its offset.
  useLayoutEffect(() => {
    const bar = barRef.current;
    const tab = listRef.current?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!bar || !tab) return;
    bar.style.width = `${tab.offsetWidth}px`;
    bar.style.transform = `translateX(${tab.offsetLeft}px)`;
    if (!placed.current) {
      placed.current = true;
      requestAnimationFrame(() => bar.setAttribute('data-ready', ''));
    }
  }, [value]);

  const onKeyDown = (e: KeyboardEvent) => {
    const i = items.findIndex((t) => t.id === value);
    const next = e.key === 'ArrowRight' ? (i + 1) % items.length
      : e.key === 'ArrowLeft' ? (i - 1 + items.length) % items.length
        : e.key === 'Home' ? 0 : e.key === 'End' ? items.length - 1 : null;
    if (next === null) return;
    e.preventDefault();
    onChange(items[next].id);
    document.getElementById(tabId(items[next].id))?.focus();
  };

  return (
    <div className={className}>
      <div ref={listRef} role="tablist" aria-label={label} onKeyDown={onKeyDown}
        className="relative flex gap-10 mb-12 border-0 border-b border-solid border-border-default">
        {items.map((t) => {
          const selected = t.id === value;
          return (
            <button
              key={t.id}
              id={tabId(t.id)}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`${uid}-panel`}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(t.id)}
              className={cn(
                'flex items-center gap-2 py-4 -mb-px border-0 bg-transparent cursor-pointer whitespace-nowrap text-body',
                'transition-colors duration-200 motion-reduce:transition-none',
                'outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring rounded-sm',
                selected ? 'font-semibold text-text-default' : 'font-regular text-text-secondary hover:text-text-default',
              )}
            >
              <img src={t.logo} alt="" draggable={false} className="flex-none size-icon-md object-contain" />
              {t.label}
            </button>
          );
        })}
        <span ref={barRef} aria-hidden className={cn(
          'absolute -bottom-px start-0 h-1 rounded-t-xs bg-primary-selected',
          'data-ready:transition-all data-ready:duration-300 data-ready:ease-in-out motion-reduce:transition-none',
        )} />
      </div>
      <div id={`${uid}-panel`} role="tabpanel" aria-labelledby={tabId(value)}>
        <div key={value}>{children}</div>
      </div>
    </div>
  );
}
