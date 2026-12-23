import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';

/**
 * PRINT AREA — what Books' report PDF export and Print send to paper: a copy of
 * the report alone. While `open`, its children are portalled into <body> as
 * [data-zf-print-root]; a print rule in scale.css hides every other child of
 * <body> in print, and the copy itself is hidden on screen. With `autoPrint` it
 * opens the browser's print dialog (where "Save as PDF" makes the PDF) and
 * calls `onDone` once printing ends.
 *
 * `documentTitle` names the saved file — Books' "Export File Name". `paper`,
 * `orientation` and `pageNumbers` are Books' Report Layout, set on the printed
 * page (@page size, and the page counter in the bottom-right margin).
 */

export interface PrintAreaProps {
  open: boolean;
  children: ReactNode;
  autoPrint?: boolean;
  documentTitle?: string;
  onDone?: () => void;
  paper?: 'A4' | 'letter';
  orientation?: 'portrait' | 'landscape';
  pageNumbers?: boolean;
}

export function PrintArea({
  open, children, autoPrint = true, documentTitle, onDone, paper = 'A4', orientation = 'portrait', pageNumbers = true,
}: PrintAreaProps) {
  useEffect(() => {
    if (!open || !autoPrint) return undefined;
    const previous = document.title;
    if (documentTitle) document.title = documentTitle;
    const done = () => { document.title = previous; onDone?.(); };
    window.addEventListener('afterprint', done, { once: true });
    const raf = window.requestAnimationFrame(() => window.print());
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('afterprint', done);
      document.title = previous;
    };
  }, [open, autoPrint, documentTitle, onDone]);

  if (!open) return null;
  return createPortal(
    <div data-zf-print-root className="hidden print:block bg-surface-default text-text-default">
      <style>{`@page { size: ${paper} ${orientation};${pageNumbers ? ' @bottom-right { content: counter(page); }' : ''} }`}</style>
      {children}
    </div>,
    document.body,
  );
}
