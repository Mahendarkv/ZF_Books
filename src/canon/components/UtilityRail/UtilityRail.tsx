import type { KeyboardEvent } from 'react';
import { Icon } from '../../icons';
import type { IconName } from '../../icons';
import { cn } from '../../utils/cn';

/**
 * UTILITY RAIL — the narrow column of tools down the right edge of the app:
 * help, Zia, agents, announcements, webinars, chat, notebook, widgets.
 *
 * Books' right-hand sidebar, drawn to the cannon-2.0 Figma capture of the live
 * app (file rMzdcIJLrs5lBfHazihrWw, node 6:2; order and names from zohobooks_web
 * services/rhs-navbar.ts). 43 wide on the bar's `#F7F7FE` ground with a 1px
 * `#DFE0EB` leading edge (`chrome/rail-edge`); 26px tiles (an 18 glyph, 3 of
 * padding, a 1px border) on an 8px pitch; a dashed rule between groups with 10
 * above and below; a round 32px collapse button 40 from the bottom.
 *
 * Every tile is a real <button> named by its label. Tools open things
 * (panels, chats), so this is a toolbar, not navigation: one tab stop, arrow
 * keys between tiles, the APG toolbar pattern. The collapse button sits
 * outside the toolbar — it is not a tool.
 */

/** One tool. Exactly one of `icon` (a roster glyph) or `image` (Books' colour art). */
export type UtilityRailTool = {
  id: string;
  label: string;
  /** An unread count, drawn on the tile's corner and appended to its name. */
  badge?: number;
  /**
   * `help` paints a roster glyph white on an orange square, Books' help tile.
   * Not needed with `image`: Books' own help art is already the orange square.
   */
  emphasis?: 'help';
} & ({ icon: IconName; image?: never } | { image: string; icon?: never });

export type UtilityRailEntry = UtilityRailTool | { separator: true };

export interface UtilityRailTileProps {
  label: string;
  icon?: IconName;
  /**
   * A URL to multi-colour art (Books' rail glyphs are illustrations, not
   * one-ink icons). Drawn at its own intrinsic size, centred in the 18 slot, so
   * a 15 x 18 glyph is not stretched.
   */
  image?: string;
  badge?: number;
  emphasis?: 'help';
  /** The tool whose panel is open. */
  selected?: boolean;
  onSelect?: () => void;
  /** The roving tab stop; UtilityRail manages it. */
  tabIndex?: number;
  className?: string;
}

/**
 * UTILITY RAIL TILE — one tool in the rail: a 26px button holding an 18px glyph
 * or a piece of colour art. Rests transparent, lifts onto `surface/default`
 * behind a border on hover, and adds the accent border while its panel is open.
 */
export function UtilityRailTile({
  label, icon, image, badge, emphasis, selected = false, onSelect, tabIndex, className,
}: UtilityRailTileProps) {
  return (
    <button
      type="button"
      data-rail-tile
      aria-label={badge ? `${label}, ${badge} new` : label}
      aria-pressed={selected}
      tabIndex={tabIndex}
      onClick={onSelect}
      className={cn(
        'relative grid flex-none place-items-center size-utility-rail-tile p-0 box-border',
        'rounded-md border border-solid cursor-pointer',
        'transition-colors duration-150 motion-reduce:transition-none',
        'outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring',
        selected
          ? 'bg-surface-default border-chrome-accent shadow-popover'
          : 'bg-transparent border-transparent hover:bg-surface-default hover:border-chrome-rail-edge',
        emphasis === 'help' && !image ? 'text-primary-on-primary' : 'text-chrome-text-muted',
        className,
      )}
    >
      <span aria-hidden className="grid place-items-center size-utility-rail-icon">
        {image ? (
          <img src={image} alt="" draggable={false} />
        ) : emphasis === 'help' ? (
          <span className="grid place-items-center size-utility-rail-icon rounded-sm bg-chart-5">
            {icon ? <Icon name={icon} size="xs" tone="inherit" /> : null}
          </span>
        ) : icon ? (
          <Icon name={icon} size="md" tone="inherit" />
        ) : null}
      </span>
      {badge ? (
        <span aria-hidden className={cn(
          'absolute -top-2 -end-2 grid place-items-center box-border',
          'min-w-topbar-badge-w h-topbar-badge px-1 rounded-full',
          'border border-solid border-chrome-surface',
          'bg-chrome-badge text-chrome-badge-text text-label font-regular tabular-nums',
        )}>
          {badge > 99 ? '99+' : badge}
        </span>
      ) : null}
    </button>
  );
}

export interface UtilityRailProps {
  entries: UtilityRailEntry[];
  /** The tool whose panel is open, if any. */
  selectedId?: string;
  onSelect?: (id: string) => void;
  /** Names the toolbar. */
  label?: string;
  /**
   * Books' round chevron at the foot of the rail hides the rail. Collapsed, only
   * that button is left, floating over the page's trailing edge to bring it back.
   * The button renders only when `onCollapsedChange` is given.
   */
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** The collapse button's names. */
  collapseLabel?: string;
  expandLabel?: string;
  className?: string;
}

export function UtilityRail({
  entries, selectedId, onSelect, label = 'Tools', collapsed = false, onCollapsedChange,
  collapseLabel = 'Hide sidebar widgets', expandLabel = 'Show sidebar widgets', className,
}: UtilityRailProps) {
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'Home' && e.key !== 'End') return;
    const tiles = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('button[data-rail-tile]'));
    const i = tiles.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    e.preventDefault();
    const next = e.key === 'Home' ? 0
      : e.key === 'End' ? tiles.length - 1
        : (i + (e.key === 'ArrowDown' ? 1 : tiles.length - 1)) % tiles.length;
    tiles[next]?.focus();
  };

  //  The first TOOL is the toolbar's tab stop (a separator can come first).
  const firstTool = entries.findIndex((x) => !('separator' in x));

  return (
    <div className={cn(
      'relative flex flex-none flex-col box-border',
      collapsed
        ? 'w-0'
        : 'w-utility-rail bg-chrome-rail-surface border-0 border-s border-solid border-chrome-rail-edge',
      className,
    )}>
      {collapsed ? null : (
        <div
          role="toolbar"
          aria-orientation="vertical"
          aria-label={label}
          onKeyDown={onKeyDown}
          className="flex flex-1 min-h-0 flex-col items-center pb-4 overflow-y-auto"
        >
          {entries.map((e, i) => {
            const afterRule = i > 0 && 'separator' in entries[i - 1];
            return 'separator' in e ? (
              //  Books' rule between groups: 10 in from each side of the 42
              //  interior (so 22 wide), 10 above and below. Books' CSS says
              //  dashed at 2.5px; Figma draws it as a row of dots, and the
              //  Figma file is the reference.
              <span key={`sep-${i}`} aria-hidden
                className="flex-none self-stretch mx-5 mt-5 border-t-2 border-dotted border-chrome-rail-edge" />
            ) : (
              <UtilityRailTile
                key={e.id}
                label={e.label}
                icon={e.icon}
                image={e.image}
                badge={e.badge}
                emphasis={e.emphasis}
                selected={selectedId === e.id}
                onSelect={() => onSelect?.(e.id)}
                tabIndex={i === firstTool ? 0 : -1}
                className={afterRule ? 'mt-5' : 'mt-4'}
              />
            );
          })}
        </div>
      )}

      {onCollapsedChange ? (
        <button
          type="button"
          aria-expanded={!collapsed}
          aria-label={collapsed ? expandLabel : collapseLabel}
          onClick={() => onCollapsedChange(!collapsed)}
          className={cn(
            //  Figma 6:76 — 32 round, 6 in from the leading edge, 40 off the foot.
            //  Collapsed it floats over the page's trailing edge instead.
            'absolute z-10 bottom-20 grid place-items-center size-16 p-0 rounded-full border-0 cursor-pointer',
            collapsed ? 'end-2 shadow-popover' : 'start-3',
            'bg-chrome-rail-toggle text-chrome-rail-toggle-icon',
            'hover:bg-chrome-item-pressed',
            'transition-colors duration-150 motion-reduce:transition-none',
            'outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
          )}
        >
          <Icon name="chevron-right-bold" size="xs" tone="inherit" className={collapsed ? 'rotate-180' : undefined} />
        </button>
      ) : null}
    </div>
  );
}
