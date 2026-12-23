import { useContext } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../../utils/cn';
import { FormFooterHost } from './host';

/**
 * FORM FOOTER — a form's Save / Cancel row, pinned to the bottom of the page
 * panel. Books' `.btn-toolbar.fixed-actions` (zohobooks_web txn-creation.scss,
 * settings.scss; used by every settings form, e.g. templates/settings/ai/
 * preferences.hbs): white, a 1px #EEEEEE top edge, `0 -4px 5px -3px` at 10%,
 * padding 15, the primary action first and Cancel after it, 10 apart. It does
 * not scroll with the form — the form scrolls under it.
 *
 * ── WHERE IT GOES ─────────────────────────────────────────────────────────────
 * The PAGE owns its actions (it knows what Save does) but the SHELL owns where
 * they sit. So a page renders `<FormFooter>` wherever its form is, and inside a
 * `SettingsShell` the footer is portalled into the shell's footer row — below
 * the scroller, inside the rounded panel, so the panel's 10px corners clip it
 * as Books' `border-radius: 0 0 10px 10px` does. Outside a shell it falls back
 * to `sticky bottom-0` in place.
 */

export interface FormFooterProps {
  /** The actions — the primary first, then Cancel. */
  children: ReactNode;
  className?: string;
}

export function FormFooter({ children, className }: FormFooterProps) {
  const host = useContext(FormFooterHost);
  const bar = (
    <div
      data-zf-form-footer
      className={cn(
        'box-border flex items-center gap-5 w-full p-form-footer-pad',
        'bg-surface-default border-0 border-t border-solid border-settings-footer-edge shadow-form-footer',
        !host && 'sticky bottom-0 z-10',
        className,
      )}
    >
      {children}
    </div>
  );
  return host ? createPortal(bar, host) : bar;
}
