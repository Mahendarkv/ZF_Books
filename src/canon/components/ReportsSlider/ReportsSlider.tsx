import { useEffect, useId, useRef, useState } from 'react';
import { cn } from '../../utils/cn';

/**
 * REPORTS SLIDER — the report list a report opens from its ☰ button: Books'
 * reports slider (zohobooks_web components/reports/common/reports-slider.hbs,
 * reports.scss `.reports-navbar`), exactly: a white panel sliding in from the
 * start edge over the report (0.4s, `0 0 6px 1px #E0E0E0`); "Reports" at
 * 20 / 600 with Books' red close cross; a "Search reports" field with its
 * glyph; "ALL REPORTS" (12 / 600 uppercase); then every folder as a
 * disclosure — Books' folder glyph, the name at 500, a caret — opening onto its
 * reports, the current one highlighted. The current report's folder starts
 * open; typing filters every folder at once.
 */

export interface SliderFolder {
  id: string;
  name: string;
  reports: { id: string; name: string }[];
}

export interface ReportsSliderProps {
  open: boolean;
  onClose: () => void;
  folders: SliderFolder[];
  currentId?: string;
  onSelect: (id: string) => void;
  className?: string;
}

export function ReportsSlider({ open, onClose, folders, currentId, onSelect, className }: ReportsSliderProps) {
  const uid = useId();
  const panel = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const owning = folders.find((f) => f.reports.some((r) => r.id === currentId))?.id;
  const [expanded, setExpanded] = useState<string[]>(owning ? [owning] : []);
  const q = query.trim().toLowerCase();
  const shown = folders
    .map((f) => ({ ...f, reports: q ? f.reports.filter((r) => r.name.toLowerCase().includes(q)) : f.reports }))
    .filter((f) => !q || f.reports.length);

  useEffect(() => {
    if (!open) return undefined;
    panel.current?.querySelector<HTMLInputElement>('input')?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <>
      <div aria-hidden className="absolute inset-0 z-30" onClick={onClose} />
      <div
        ref={panel}
        role="dialog"
        aria-labelledby={`${uid}-t`}
        className={cn(
          'absolute inset-y-0 start-0 z-40 flex flex-col w-reports-slider bg-surface-default shadow-reports-slider',
          'animate-panel-in motion-reduce:animate-none',
          className,
        )}
      >
        <div className="px-10 py-bs-3">
          <div className="flex items-center pb-bs-4 pt-bs-2">
            <h2 id={`${uid}-t`} className="m-0 flex-1 text-title font-semibold text-text-default">Reports</h2>
            <button type="button" aria-label="Hide the reports sidebar" title="Hide the reports sidebar" onClick={onClose}
              className="grid place-items-center p-0 me-bs-1 border-0 bg-transparent cursor-pointer text-reports-close rounded-sm focus-visible:outline-2 focus-visible:outline-focus-ring">
              <svg viewBox="0 0 512 512" aria-hidden focusable="false" fill="currentColor" className="block size-icon-xs">
                <path d="M318.9 243.3 457 105.2c13.7-13.7 13.7-36 0-49.7l-.5-.5c-13.7-13.7-36-13.7-49.7 0L268.7 193.1c-6.9 6.9-18.2 6.9-25.1 0L105.2 55c-13.7-13.7-36-13.7-49.7 0l-.5.5c-13.7 13.7-13.7 36 0 49.7l138.1 138.1c6.9 6.9 6.9 18.2 0 25.1L55 406.8c-13.7 13.7-13.7 36 0 49.7l.5.5c13.7 13.7 36 13.7 49.7 0l138.1-138.1c6.9-6.9 18.2-6.9 25.1 0L406.5 457c13.7 13.7 36 13.7 49.7 0l.5-.5c13.7-13.7 13.7-36 0-49.7L318.6 268.7c-6.6-7.4-6.6-18.3.3-25.4z" />
              </svg>
            </button>
          </div>
          <div className="relative">
            <label htmlFor={`${uid}-q`} className="sr-only">Search reports</label>
            <svg viewBox="0 0 512 512" aria-hidden focusable="false" fill="currentColor"
              className="absolute top-1/2 -translate-y-1/2 start-5 block size-icon-sm text-reports-nav-glyph pointer-events-none">
              <path d="M455 455a25 25 0 0 1-35.4 0l-81.3-81.2a32.2 32.2 0 0 1-.9-44.7 137 137 0 0 0-101-229.5h-.5a136 136 0 0 0-97 40.9 137.3 137.3 0 0 0 .6 192.7 136.4 136.4 0 0 0 139.2 33.6 25 25 0 0 1 15.3 47.6 187 187 0 0 1-190-46 187.5 187.5 0 0 1-.8-263 185.6 185.6 0 0 1 132.5-55.8h.8A187 187 0 0 1 385 350l69.9 69.8a25 25 0 0 1 0 35.4Z" />
            </svg>
            <input id={`${uid}-q`} type="text" placeholder="Search reports" value={query} onChange={(e) => setQuery(e.target.value)}
              className="box-border block w-full h-reports-chip ps-15 pe-5 rounded-md border border-solid border-reports-btn-edge text-body outline-none focus:border-reports-accent" />
          </div>
        </div>
        <div className="flex-1 min-h-0 overflow-auto">
          {shown.length === 0 ? (
            <p className="m-0 p-bs-3 text-center text-body text-reports-head-text">No results found</p>
          ) : (
            <>
              {q ? null : <p className="m-0 ps-10 pt-bs-4 text-body-sm font-semibold uppercase text-reports-group-title">All Reports</p>}
              <ul className="list-none m-0 p-bs-3 pb-20 flex flex-col">
                {shown.map((f) => {
                  const isOpen = Boolean(q) || expanded.includes(f.id);
                  return (
                    <li key={f.id}>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setExpanded((e) => (e.includes(f.id) ? e.filter((x) => x !== f.id) : [...e, f.id]))}
                        className={cn(
                          'flex items-center gap-2 w-full py-reports-nav-y px-3 m-0 border-0 bg-transparent cursor-pointer rounded-md text-start',
                          'text-body font-medium text-reports-nav-text hover:bg-reports-head-band',
                          'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring',
                        )}
                      >
                        <svg viewBox="0 0 468 423" aria-hidden focusable="false" fill="currentColor" className="block flex-none size-8 text-reports-nav-glyph"><path d="M384 423H84c-46 0-84-37-84-84V84C0 38 38 0 84 0h67c17 0 33 7 44 20l44 49c3 3 7 5 11 5h134c47 0 84 37 84 84v181c0 47-37 84-84 84ZM84 42c-23 0-42 19-42 42v255c0 24 19 42 42 42h300c23 0 42-18 42-42V158c0-23-19-42-42-42H250c-16 0-31-7-42-19l-44-49c-3-4-8-6-13-6H84Z" /></svg>
                        <span className="flex-1 min-w-0 truncate">{f.name}</span>
                        <svg viewBox="0 0 8 5" width="8" height="5" aria-hidden focusable="false" fill="currentColor"
                          className={cn('block flex-none text-reports-nav-glyph transition-transform', !isOpen && '-rotate-90')}>
                          <path d="M0 0h8L4 5z" />
                        </svg>
                      </button>
                      {isOpen ? (
                        <ul className="list-none m-0 p-0">
                          {f.reports.map((r) => (
                            <li key={r.id}>
                              <a
                                href={`#report/${r.id}`}
                                aria-current={r.id === currentId ? 'page' : undefined}
                                onClick={(e) => { e.preventDefault(); onSelect(r.id); }}
                                className={cn(
                                  'block truncate py-bs-3 ps-15 pe-5 rounded-md no-underline text-body',
                                  r.id === currentId ? 'bg-reports-nav-current font-medium text-reports-link' : 'text-reports-nav-text hover:bg-reports-head-band',
                                  'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring',
                                )}
                              >
                                {r.name}
                              </a>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>
      </div>
    </>
  );
}
