import { useState } from 'react';
import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { DropdownList } from '../DropdownList/DropdownList';
import { FlyoutHeader } from '../Flyout/Flyout';
import { Popover } from '../Popover/Popover';

/**
 * NOTIFICATIONS PANEL — the contents of Books' Notifications flyout
 * (zohobooks_web user-notifications.hbs, layout.scss `.nav-tabs-dashed`): a
 * #F7F7FE header — "Notifications", the preferences cog, the red close — over
 * Books' dashed tabs: the current filter ("All") with a caret that opens the
 * filter list, then "Mentions"; unselected labels #4C526C, the selected one in
 * the default ink over a 3px #408DFB bar rounded on top. "Mark All as Read"
 * sits at the tabs' end while anything is unread. With nothing to show, Books'
 * empty art at 170 and "Uhh... There are no notifications at the moment."
 *
 * Render it inside a `Flyout caret="band"`.
 */

export interface NotificationsPanelProps {
  onClose: () => void;
  /** The filters behind the first tab's caret, in order; the first is the default. */
  filters: string[];
  /** Unread count: shows "Mark All as Read" when above 0. */
  unread?: number;
  onMarkAllRead?: () => void;
  onPreferences?: () => void;
  /** Rows, when there are any. */
  children?: ReactNode;
  /** The empty state's art (an image URL) and message. */
  emptyArt: string;
  emptyText?: string;
  title?: string;
  mentionsLabel?: string;
  markAllLabel?: string;
  preferencesLabel?: string;
  /** The cog and mark-as-read glyphs, `currentColor` marks. */
  marks: { cog: ReactNode; markRead: ReactNode; caret: ReactNode };
}

const TAB = cn(
  'relative m-0 px-0 pt-3 pb-4 bg-transparent border-0 cursor-pointer text-body',
  'after:absolute after:inset-x-0 after:-bottom-px after:h-tab-indicator after:rounded-t-full',
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
);

export function NotificationsPanel({
  onClose, filters, unread = 0, onMarkAllRead, onPreferences, children, emptyArt,
  emptyText = 'Uhh... There are no notifications at the moment.', title = 'Notifications',
  mentionsLabel = 'Mentions', markAllLabel = 'Mark All as Read',
  preferencesLabel = 'Notification Preferences', marks,
}: NotificationsPanelProps) {
  const [tab, setTab] = useState<'filter' | 'mentions'>('filter');
  const [filter, setFilter] = useState(filters[0]);
  const [menuOpen, setMenuOpen] = useState(false);
  //  State, not a ref: the popover needs the element during render.
  const [caretEl, setCaretEl] = useState<HTMLButtonElement | null>(null);

  const glyphButton = (label: string, glyph: ReactNode, onClick: (() => void) | undefined, size: 'sm' | 'lg') => (
    <button type="button" aria-label={label} title={label} onClick={onClick} className={cn(
      'grid flex-none place-items-center p-0 m-0 bg-transparent border-0 cursor-pointer text-text-default',
      'hover:text-primary-default',
      'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
      size === 'sm' ? 'size-icon-sm' : 'size-flyout-icon',
    )}>{glyph}</button>
  );

  return (
    <>
      <FlyoutHeader
        title={title}
        onClose={onClose}
        actions={onPreferences ? (
          <span className="flex items-center gap-5 pe-3 border-0 border-e border-solid border-dropdown-shadow">
            {glyphButton(preferencesLabel, marks.cog, onPreferences, 'sm')}
          </span>
        ) : null}
      >
        <div className="flex items-end justify-between">
          <div role="tablist" aria-label={title} className="flex items-end gap-8">
            <span className="flex items-center gap-2">
              <button type="button" role="tab" aria-selected={tab === 'filter'} onClick={() => setTab('filter')}
                className={cn(TAB, tab === 'filter'
                  ? 'text-text-default after:bg-tab-indicator' : 'text-tab-text after:bg-transparent')}>
                {filter}
              </button>
              <button ref={setCaretEl} type="button" aria-label={`Filter: ${filter}`} aria-haspopup="dialog"
                aria-expanded={menuOpen} onClick={() => setMenuOpen((o) => !o)}
                className={cn(
                  'grid place-items-center ms-2 ps-5 h-6 p-0 bg-transparent cursor-pointer text-tab-text',
                  'border-0 border-s border-solid border-dropdown-shadow',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
                )}>
                <span className="grid size-4">{marks.caret}</span>
              </button>
            </span>
            <button type="button" role="tab" aria-selected={tab === 'mentions'} onClick={() => setTab('mentions')}
              className={cn(TAB, tab === 'mentions'
                ? 'text-text-default after:bg-tab-indicator' : 'text-tab-text after:bg-transparent')}>
              {mentionsLabel}
            </button>
          </div>
          {unread > 0 ? <span className="pb-3">{glyphButton(markAllLabel, marks.markRead, onMarkAllRead, 'lg')}</span> : null}
        </div>
      </FlyoutHeader>
      <Popover anchor={caretEl} open={menuOpen} onClose={() => setMenuOpen(false)} label="Notification filters">
        <DropdownList
          label="Notification filters"
          select
          items={filters.map((f) => ({
            id: f, label: f, selected: f === filter,
            onSelect: () => { setFilter(f); setTab('filter'); setMenuOpen(false); },
          }))}
        />
      </Popover>
      {children ?? (
        <div role="tabpanel" className="flex flex-col items-center gap-8 px-10 pt-20 pb-15 text-center">
          <img src={emptyArt} alt="" className="block w-flyout-empty h-auto" draggable={false} />
          <p className="m-0 text-subheading text-text-default">{emptyText}</p>
        </div>
      )}
    </>
  );
}
