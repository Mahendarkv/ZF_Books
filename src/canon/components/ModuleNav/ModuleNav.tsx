import { useState } from 'react';
import type { ReactNode } from 'react';
import { Menu } from '../Menu/Menu';
import type { MenuEntry } from '../Menu/Menu';
import { cn } from '../../utils/cn';

/**
 * MODULE NAV — the dark column a Books module puts in place of the main sidebar
 * when it takes the whole app over. Books' Documents does this (routes/documents.js
 * `hideNavPane()`, templates/documents.hbs `.tab-column.nav-column.doc-tab`), so
 * the sidebar is not beside it but REPLACED by it, exactly:
 *  · the header (`.nav-column .header`, 84px): "← Back" (`.back-link`, 20 / 6
 *    padding, an xs left-arrow) over the module title (`.title p`, 23px, 15px in);
 *  · rows (`.doc-tab .nav-link`): 203 wide, 30 high, 5 / 5 / 5 / 7 padding, 8px
 *    corners, 2px apart; the sidebar's text and icon colour, its #333850-family
 *    hover and the primary #408DFB pill with white text when current;
 *  · section headers (`.nav-header.nav-link`): uppercase 11px in the tertiary
 *    sidebar tone, a 1px #DCDBDB rule under them, with trailing actions (Books'
 *    Folders: search, "+ Add New Folder"); `content` replaces the label — the
 *    folder search field;
 *  · dividers (`li.divider`): 15px of air;
 *  · a row's cog menu (`Common::NavlistMenuAction`) shown on hover / focus;
 *  · the footer row pinned to the bottom (Books' Trash, `.collapse-expand`).
 * The list between header and footer scrolls; the column is the sidebar's 221.
 */

export interface ModuleNavItem {
  type?: 'item';
  id: string;
  label: string;
  /** Books' 14px leading glyph — a supplied node painting `currentColor`. */
  icon?: ReactNode;
  /** A trailing count (Books' `.inbox-count`). */
  badge?: ReactNode;
  /** A trailing cog menu (Books' folder rows: Edit, Delete). */
  menu?: { label: string; icon: ReactNode; entries: MenuEntry[] };
}
/** A header's trailing icon button — Books' folder search and "+ Add New Folder". */
export interface ModuleNavAction { label: string; icon: ReactNode; onSelect: () => void }
export interface ModuleNavHeader {
  type: 'header';
  id: string;
  label: string;
  actions?: ModuleNavAction[];
  /** While `open`, a search field replaces the label and actions (Books'
   *  "Search Folders": the sidebar fill, a 1px primary edge, 6px corners,
   *  15 / 25 padding, a cancel-circled to close it). */
  search?: {
    open: boolean;
    value: string;
    onChange: (next: string) => void;
    placeholder: string;
    closeLabel: string;
    closeIcon: ReactNode;
    onClose: () => void;
  };
  /** Books' Folders header is 50 high (`.folder-section`), INBOXES the row's 30. */
  tall?: boolean;
}
export interface ModuleNavDivider { type: 'divider'; id: string }
/** A note inside the list — Books' "There are no folders." and its "Create New Folder" link. */
export interface ModuleNavNote { type: 'note'; id: string; text: string; action?: { label: string; onSelect: () => void } }
export type ModuleNavEntry = ModuleNavItem | ModuleNavHeader | ModuleNavDivider | ModuleNavNote;

export interface ModuleNavProps {
  /** The module's name, drawn as the 23px title and naming the landmark. */
  title: string;
  /** "← Back" — leaves the module for where the user came from. */
  back?: { label: string; icon: ReactNode; onSelect: () => void };
  entries: ModuleNavEntry[];
  /** Rows pinned under the scrolling list (Books' Trash). */
  footer?: ModuleNavItem[];
  currentId?: string;
  onNavigate: (id: string) => void;
  className?: string;
}

export function ModuleNav({ title, back, entries, footer, currentId, onNavigate, className }: ModuleNavProps) {
  const [menu, setMenu] = useState<{ id: string; el: HTMLElement } | null>(null);
  const menuItem = menu ? [...entries, ...(footer ?? [])].find(
    (e): e is ModuleNavItem => (e.type === undefined || e.type === 'item') && e.id === menu.id,
  ) : undefined;

  const row = (it: ModuleNavItem) => {
    const current = it.id === currentId;
    return (
      <li key={it.id} className="group/docrow relative flex justify-center mb-1">
        <a
          href="#"
          aria-current={current ? 'page' : undefined}
          onClick={(e) => { e.preventDefault(); onNavigate(it.id); }}
          className={cn(
            'flex items-center gap-3 w-docnav-row h-nav-row box-border py-bs-2 pe-bs-2 ps-docnav-row-pad',
            'rounded-lg text-body no-underline transition-colors duration-300 motion-reduce:transition-none',
            'focus-visible:outline-focus-ring',
            current ? 'bg-nav-item-current text-brand-on-solid' : 'text-nav-text hover:bg-nav-item-hover focus-visible:bg-nav-item-hover',
            it.menu && 'pe-12',
          )}
        >
          {it.icon ? <span aria-hidden className="flex flex-none size-icon-sm">{it.icon}</span> : null}
          <span className="flex-1 min-w-0 truncate">{it.label}</span>
          {it.badge != null ? (
            <span className={cn('flex-none py-1 px-bs-2 rounded-sm text-caption font-semibold',
              current ? 'bg-brand-on-solid text-nav-item-current' : 'bg-nav-item-pressed text-nav-text')}>{it.badge}</span>
          ) : null}
        </a>
        {it.menu ? (
          <button
            type="button"
            aria-label={it.menu.label}
            aria-haspopup="menu"
            aria-expanded={menu?.id === it.id}
            onClick={(e) => { const el = e.currentTarget; setMenu((m) => (m?.id === it.id ? null : { id: it.id, el })); }}
            className={cn(
              'absolute top-0 end-bs-3 flex items-center justify-center h-nav-row px-2 border-0 bg-transparent cursor-pointer',
              'focus-visible:outline-focus-ring',
              current ? 'text-brand-on-solid' : 'text-nav-text',
              menu?.id === it.id ? 'opacity-100' : 'opacity-0 group-hover/docrow:opacity-100 focus-visible:opacity-100',
            )}
          >
            <span aria-hidden className="flex size-icon-sm">{it.menu.icon}</span>
          </button>
        ) : null}
      </li>
    );
  };

  const entry = (e: ModuleNavEntry) => {
    if (e.type === 'divider') return <li key={e.id} aria-hidden className="h-bs-4" />;
    if (e.type === 'note') {
      return (
        <li key={e.id} className="flex flex-col items-center gap-2 pt-bs-3 text-center text-body">
          <span className="text-nav-text-tertiary">{e.text}</span>
          {e.action ? (
            <a href="#" onClick={(ev) => { ev.preventDefault(); e.action?.onSelect(); }}
              className="text-nav-item-current no-underline hover:underline focus-visible:outline-focus-ring">{e.action.label}</a>
          ) : null}
        </li>
      );
    }
    if (e.type === 'header') {
      return (
        <li key={e.id} className="flex justify-center mb-1">
          <div className={cn(
            'flex w-docnav-row box-border px-bs-2 border-0 border-b border-solid border-documents-nav-rule',
            e.tall ? 'h-docnav-folders items-start pt-bs-2' : 'h-nav-row items-center',
          )}>
            {e.search?.open ? (
              <span className="relative flex w-full">
                <input
                  type="search"
                  aria-label={e.search.placeholder}
                  placeholder={e.search.placeholder}
                  value={e.search.value}
                  //  Books' @autofocus: the field opens on demand, so focus goes to it.
                  autoFocus
                  onChange={(ev) => e.search?.onChange(ev.target.value)}
                  onKeyDown={(ev) => { if (ev.key === 'Escape') e.search?.onClose(); }}
                  className={cn('w-full h-nav-row box-border ps-bs-4 pe-bs-6 rounded-md text-body',
                    'bg-nav-surface text-nav-text placeholder:text-nav-text-tertiary',
                    'border border-solid border-nav-item-current outline-none [&::-webkit-search-cancel-button]:hidden')}
                />
                <button type="button" aria-label={e.search.closeLabel} title={e.search.closeLabel} onClick={e.search.onClose}
                  className="absolute end-2 top-0 bottom-0 flex items-center p-0 border-0 bg-transparent text-nav-text cursor-pointer focus-visible:outline-focus-ring">
                  <span aria-hidden className="flex size-icon-xs">{e.search.closeIcon}</span>
                </button>
              </span>
            ) : (
              <>
                <span className="flex-1 min-w-0 uppercase text-label text-nav-text-tertiary">{e.label}</span>
                {e.actions?.length ? (
                  <span className="flex flex-none items-center gap-6">
                    {e.actions.map((a) => (
                      <button key={a.label} type="button" aria-label={a.label} title={a.label} onClick={a.onSelect}
                        className="flex items-center justify-center p-0 border-0 bg-transparent text-nav-text cursor-pointer focus-visible:outline-focus-ring">
                        <span aria-hidden className="flex size-icon-sm">{a.icon}</span>
                      </button>
                    ))}
                  </span>
                ) : null}
              </>
            )}
          </div>
        </li>
      );
    }
    return row(e);
  };

  return (
    <nav
      aria-label={title}
      className={cn('sticky top-0 flex flex-col h-full w-nav box-border overflow-hidden',
        'bg-nav-surface text-nav-text border-0 border-e border-solid border-nav-border', className)}
    >
      <div className={cn('flex flex-col flex-none h-docnav-head box-border ps-bs-4', back ? 'justify-start' : 'justify-end')}>
        {back ? (
          <a
            href="#"
            onClick={(ev) => { ev.preventDefault(); back.onSelect(); }}
            className="flex items-center gap-1 self-start pt-bs-5 pb-3 text-body text-nav-text no-underline hover:underline focus-visible:outline-focus-ring"
          >
            <span aria-hidden className="flex size-icon-xs">{back.icon}</span>
            <span>{back.label}</span>
          </a>
        ) : null}
        <p className={cn('m-0 text-docnav-title text-nav-text', !back && 'pb-bs-3')}>{title}</p>
      </div>
      <ul className="flex flex-col flex-1 min-h-0 overflow-y-auto overflow-x-hidden m-0 p-0 list-none">
        {entries.map(entry)}
      </ul>
      {footer?.length ? (
        <ul className="flex flex-col flex-none m-0 pt-1 pb-bs-1 px-0 list-none bg-nav-surface">{footer.map(row)}</ul>
      ) : null}
      <Menu
        anchor={menu?.el ?? null}
        open={Boolean(menuItem)}
        onClose={() => setMenu(null)}
        align="end"
        label={menuItem?.menu?.label ?? title}
        entries={(menuItem?.menu?.entries ?? []).map((m) => ('onSelect' in m && m.onSelect
          ? { ...m, onSelect: () => { setMenu(null); m.onSelect?.(); } } : m))}
      />
    </nav>
  );
}
