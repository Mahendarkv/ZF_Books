import { useState } from 'react';
import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

/**
 * APPS PANEL — the contents of Books' All Zoho Apps flyout (@zoho/zf-products-
 * menu, zf-products-menu.hbs and addon.scss): a 65px white header — "All Zoho
 * Apps" at 16 medium, a search toggle, a rule, the close — then "FINANCE APPS":
 * one card per finance product on #F9F9FB with a 1px #E9EBF6 edge and radius
 * 10, its 34px logo, the name at 14 medium and a one-line description, an arrow
 * appearing on hover; then "Other Apps" and each category's apps four to a row,
 * a 32 × 34 logo over a 12px name. Searching narrows both lists by name;
 * nothing left shows Books' "No apps found for …" message.
 *
 * Logos are images (Books ships them as sprites). Render it inside a
 * `Flyout backdrop="apps"`.
 */

export interface AppsPanelApp {
  id: string;
  name: string;
  /** Image URL. */
  logo: string;
  href: string;
  /** Finance apps only. */
  description?: string;
}

export interface AppsPanelCategory {
  id: string;
  title: string;
  apps: AppsPanelApp[];
}

export interface AppsPanelProps {
  onClose: () => void;
  finance: AppsPanelApp[];
  categories: AppsPanelCategory[];
  marks: { search: ReactNode; close: ReactNode; arrow: ReactNode; caret: ReactNode };
  title?: string;
  financeLabel?: string;
  otherLabel?: string;
  searchPlaceholder?: string;
  notFound?: string;
  notFoundHint?: ReactNode;
}

const RING = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring';

export function AppsPanel({
  onClose, finance, categories, marks, title = 'All Zoho Apps', financeLabel = 'FINANCE APPS',
  otherLabel = 'Other Apps', searchPlaceholder = 'Search', notFound = 'No apps found for',
  notFoundHint = 'Try a different search term, or view a list of all Zoho apps.',
}: AppsPanelProps) {
  const [searching, setSearching] = useState(false);
  const [q, setQ] = useState('');
  const term = q.trim().toLowerCase();
  const match = (a: AppsPanelApp) => term.length < 2 || a.name.toLowerCase().includes(term);
  const fin = finance.filter(match);
  const cats = categories.map((c) => ({ ...c, apps: c.apps.filter(match) })).filter((c) => c.apps.length);

  return (
    <div className="flex flex-col">
      <div className="sticky top-0 z-1 flex items-center gap-5 h-flyout-head px-10 bg-surface-default">
        <h2 className="m-0 flex-1 min-w-0 truncate text-subheading font-medium text-text-default">{title}</h2>
        <span className={cn('flex items-center gap-2', searching && 'px-4 py-2 rounded-md border border-solid border-flyout-rule')}>
          <button type="button" aria-label={searchPlaceholder} aria-expanded={searching}
            onClick={() => { setSearching((s) => !s); setQ(''); }}
            className={cn('grid place-items-center size-icon-md p-0 bg-transparent border-0 cursor-pointer text-text-secondary', RING)}>
            {marks.search}
          </button>
          {searching ? (
            <input
              type="search"
              autoFocus
              aria-label={searchPlaceholder}
              placeholder={searchPlaceholder}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="w-dropdown-min max-w-full min-w-0 p-0 border-0 bg-transparent outline-none text-body text-text-default placeholder:text-text-placeholder"
            />
          ) : null}
        </span>
        <span aria-hidden className="w-px h-8 bg-flyout-rule" />
        <button type="button" aria-label="Close" onClick={onClose}
          className={cn('grid place-items-center size-icon-sm p-0 bg-transparent border-0 cursor-pointer text-text-secondary', RING)}>
          {marks.close}
        </button>
      </div>

      <div className="px-10 pb-15">
        {fin.length === 0 && cats.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-20 text-center">
            <p className="m-0 text-flyout-section font-medium text-text-default">{notFound} <span className="uppercase">&quot;{q}&quot;</span></p>
            <p className="m-0 text-body text-text-tertiary">{notFoundHint}</p>
          </div>
        ) : null}

        {fin.length ? (
          <section aria-label={financeLabel} className="pb-5">
            <p className="m-0 pt-12 pb-5 text-body-sm font-medium text-text-secondary">{financeLabel}</p>
            <ul className="m-0 p-0 list-none flex flex-col gap-flyout-gap">
              {fin.map((a) => (
                <li key={a.id}>
                  <a href={a.href} target="_blank" rel="noreferrer noopener" className={cn(
                    'group flex items-center py-flyout-gap no-underline rounded-settings box-border',
                    'bg-apps-card border border-solid border-apps-card-edge', RING)}>
                    <img src={a.logo} alt="" className="block flex-none size-apps-logo ms-10 me-flyout-gap" />
                    <span className="flex flex-col min-w-0 flex-1">
                      <span className="text-body-lg font-medium text-text-default">{a.name}</span>
                      <span className="truncate text-body-sm text-text-tertiary">{a.description}</span>
                    </span>
                    <span aria-hidden className="grid flex-none size-icon-xs me-10 -rotate-90 text-text-secondary opacity-0 group-hover:opacity-100">
                      {marks.arrow}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {cats.length ? (
          <>
            <p className="m-0 flex items-center gap-2 pb-flyout-gap text-flyout-section font-medium text-text-default">
              {otherLabel}
              <span aria-hidden className="grid size-icon-xs">{marks.caret}</span>
            </p>
            {cats.map((c) => (
              <section key={c.id} aria-label={c.title}>
                <p className="m-0 py-flyout-gap text-body-sm uppercase text-text-secondary">{c.title}</p>
                <ul className="m-0 p-0 list-none grid grid-cols-4 rounded-settings">
                  {c.apps.map((a) => (
                    <li key={a.id} className="text-center px-5">
                      <a href={a.href} target="_blank" rel="noreferrer noopener" className={cn(
                        'flex flex-col items-center gap-1 py-flyout-gap no-underline text-text-default',
                        'transition-transform duration-200 hover:scale-105 motion-reduce:transition-none', RING)}>
                        <img src={a.logo} alt="" className="block w-apps-logo-w h-apps-logo" />
                        <span className="text-body-sm">{a.name}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </>
        ) : null}
      </div>
    </div>
  );
}
