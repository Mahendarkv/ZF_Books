import { Children, Fragment, isValidElement } from 'react';
import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { MenuBarContext } from './context';

/**
 * DETAILS MENU BAR — the action bar under a record's header: Books'
 * `.details-menu-bar.actions-menu` (zohobooks_web components/common/details/
 * actions-menu-bar.hbs, zb-layout.scss), exactly:
 *  · a 40px #F7F8FC bar with a 1px #E9EAF5 bottom edge and a faint shadow;
 *  · the actions as FLAT items — no box at rest, a 13px label beside a 14px
 *    #565A70 glyph, 29 tall, padding 5 × 7, 5 apart; on hover (or while its
 *    menu is open) the item turns white with a 1px #D6D9E4 border and 5px
 *    corners, and its glyph darkens to #21263C;
 *  · a 20px #DFE0EB rule between every two actions (Books' `li.separationline`).
 *
 * Put ordinary canon `Button`s (and menu triggers built from them) inside it:
 * through `MenuBarContext` every non-primary Button draws as a menu item, so a
 * record screen needs no styling of its own. Empty children are skipped and
 * never leave a stray rule.
 */

export interface DetailsMenuBarProps {
  /** The bar's accessible name — "Invoice actions". */
  label?: string;
  children: ReactNode;
  className?: string;
}

export function DetailsMenuBar({ label = 'Actions', children, className }: DetailsMenuBarProps) {
  const items = Children.toArray(children).filter((c) => isValidElement(c) || (typeof c === 'string' && c.trim()));
  return (
    <MenuBarContext.Provider value>
      <div
        role="toolbar"
        aria-label={label}
        className={cn(
          'flex items-center flex-nowrap gap-bs-2 box-border h-menubar px-bs-2 overflow-x-auto',
          'bg-menubar-surface border-0 border-b border-solid border-menubar-edge shadow-menubar',
          className,
        )}
      >
        {items.map((child, i) => (
          <Fragment key={i}>
            {i > 0 ? <span aria-hidden className="flex-none self-center w-px h-10 bg-menubar-rule" /> : null}
            {child}
          </Fragment>
        ))}
      </div>
    </MenuBarContext.Provider>
  );
}
