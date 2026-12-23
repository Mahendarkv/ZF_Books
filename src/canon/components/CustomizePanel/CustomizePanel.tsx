import { Fragment, useId } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent, ReactNode } from 'react';
import { cn } from '../../utils/cn';

/**
 * CUSTOMIZE PANEL — Books' report criteria panel, the thing the sliders button
 * and "Save as Custom Report" open over a report (zohobooks_web
 * report-customization.hbs, new-criteriatab.hbs, reports.scss `.criteria-*`),
 * exactly:
 *  · it REPLACES the report: its own header (the title at 15 — "Customize
 *    Report", "Create Custom Report" — and Books' red close), sliding down from
 *    under it over 0.3s;
 *  · `side` (Customize Report): a 200px tab column on #F6F8F9 — tabs padded 15
 *    on a 1px #EEEEEE rule, blue (#1C5BD9) until active, then white, #333 and a
 *    3px #0088CC bar on the start edge — beside the content, which sits on white
 *    behind a 1px #DADADA rule, padded 20 / 15 / 15 / 20;
 *  · `steps` (Create Custom Report): Books' dashed tab strip with each tab's
 *    number in a 24px ringed circle and a › between tabs;
 *  · an action row under both: rules above and below, `0 0 6px 1px` at 5%,
 *    inset to line up with the content (215 for `side`, 20 for `steps`).
 *
 * The tabs are a WAI-ARIA tablist (arrow keys move, Home / End jump); the
 * content is the active tab's panel.
 */

export interface CustomizeTab {
  id: string;
  label: string;
}

export interface CustomizePanelProps {
  /** "Customize Report" / "Create Custom Report". */
  title: string;
  onClose: () => void;
  tabs: CustomizeTab[];
  value: string;
  onChange: (id: string) => void;
  /** `side` — Customize Report's vertical tabs; `steps` — the numbered custom-report steps. */
  variant?: 'side' | 'steps';
  /** The action row — Run Report / Save as Custom Report / Cancel, or Next / Cancel. */
  actions: ReactNode;
  children: ReactNode;
  className?: string;
}

/*  Books' close-icon, as the report header draws it.  */
const CLOSE = 'M318.9 243.3 457 105.2c13.7-13.7 13.7-36 0-49.7l-.5-.5c-13.7-13.7-36-13.7-49.7 0L268.7 193.1c-6.9 6.9-18.2 6.9-25.1 0L105.2 55c-13.7-13.7-36-13.7-49.7 0l-.5.5c-13.7 13.7-13.7 36 0 49.7l138.1 138.1c6.9 6.9 6.9 18.2 0 25.1L55 406.8c-13.7 13.7-13.7 36 0 49.7l.5.5c13.7 13.7 36 13.7 49.7 0l138.1-138.1c6.9-6.9 18.2-6.9 25.1 0L406.5 457c13.7 13.7 36 13.7 49.7 0l.5-.5c13.7-13.7 13.7-36 0-49.7L318.6 268.7c-6.6-7.4-6.6-18.3.3-25.4z';
/*  Books' ac-up-open-mini turned 90° — the › between steps.  */
const STEP_CARET = 'M2.157 159.57c0 13.773 5.401 27.542 16.195 38.02l198.975 192.867c21.411 20.725 55.94 20.725 77.34 0L493.63 197.59c21.508-20.846 21.637-54.778.269-75.773-21.35-20.994-56.104-21.098-77.612-.26L256.004 276.93 95.721 121.562c-21.528-20.833-56.268-20.734-77.637.26C7.472 132.261 2.157 145.923 2.157 159.57z';

const FOCUS = 'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring';

export function CustomizePanel({
  title, onClose, tabs, value, onChange, variant = 'side', actions, children, className,
}: CustomizePanelProps) {
  const uid = useId();
  const tabId = (id: string) => `${uid}-tab-${id}`;
  const panelId = `${uid}-panel`;

  const onKey = (e: ReactKeyboardEvent<HTMLButtonElement>, i: number) => {
    const next = variant === 'side' ? ['ArrowDown', 'ArrowUp'] : ['ArrowRight', 'ArrowLeft'];
    let to = -1;
    if (e.key === next[0]) to = (i + 1) % tabs.length;
    else if (e.key === next[1]) to = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') to = 0;
    else if (e.key === 'End') to = tabs.length - 1;
    if (to < 0) return;
    e.preventDefault();
    onChange(tabs[to].id);
    document.getElementById(tabId(tabs[to].id))?.focus();
  };

  const tab = (t: CustomizeTab, i: number) => {
    const on = t.id === value;
    return (
      <button
        key={t.id}
        id={tabId(t.id)}
        type="button"
        role="tab"
        aria-selected={on}
        aria-controls={panelId}
        tabIndex={on ? 0 : -1}
        onClick={() => onChange(t.id)}
        onKeyDown={(e) => onKey(e, i)}
        className={cn(
          'box-border m-0 cursor-pointer text-start text-body leading-books bg-transparent',
          FOCUS,
          variant === 'side'
            ? cn('p-bs-4 border-0 border-b border-s-3 border-solid border-b-reports-criteria-rule',
              on ? 'bg-surface-default border-s-reports-criteria-bar text-reports-criteria-tab'
                : 'border-s-transparent text-reports-link hover:bg-surface-default')
            : cn('relative flex items-center px-bs-3 pt-bs-4 pb-bs-4 border-0',
              on ? 'text-text-default' : 'text-reports-link'),
        )}
      >
        {variant === 'steps' ? (
          <>
            <span aria-hidden className="grid flex-none place-items-center box-border size-12 me-bs-2 rounded-full border border-solid border-reports-step-ring text-body text-text-default">
              {i + 1}
            </span>
            {t.label}
            {on ? <span aria-hidden className="absolute inset-x-bs-3 bottom-0 h-tab-indicator rounded-t-full bg-reports-accent" /> : null}
          </>
        ) : t.label}
      </button>
    );
  };

  return (
    <section
      aria-label={title}
      className={cn('flex flex-col flex-1 min-h-0 bg-surface-default overflow-hidden', className)}
    >
      <header className="flex flex-none items-center justify-between h-reports-toolbar ps-bs-5 bg-surface-default border-0 border-b border-solid border-reports-rule">
        <h2 className="m-0 text-books-15 leading-books-normal font-regular text-text-default">{title}</h2>
        <span className="flex items-center h-8 mx-10 ps-5">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close this page"
            title="Close this page"
            className={cn('grid place-items-center p-0 border-0 bg-transparent cursor-pointer text-reports-close rounded-sm', FOCUS)}
          >
            <svg viewBox="0 0 512 512" aria-hidden focusable="false" fill="currentColor" className="block size-8"><path d={CLOSE} /></svg>
          </button>
        </span>
      </header>

      <div className="flex flex-col flex-1 min-h-0 animate-criteria-in motion-reduce:animate-none">
        {variant === 'side' ? (
          <div className="flex flex-1 min-h-0 bg-reports-criteria-tabs">
            <div role="tablist" aria-orientation="vertical" aria-label={title} className="flex flex-col flex-none w-criteria-tabs">
              {tabs.map(tab)}
            </div>
            <div
              id={panelId}
              role="tabpanel"
              aria-labelledby={tabId(value)}
              className="flex-1 min-w-0 overflow-y-auto box-border pt-10 pe-bs-4 pb-bs-4 ps-10 bg-surface-default border-0 border-s border-solid border-reports-criteria-edge"
            >
              {children}
            </div>
          </div>
        ) : (
          <>
            <div role="tablist" aria-label={title} className="flex flex-none items-center px-bs-3 bg-surface-default border-0 border-b border-solid border-reports-rule">
              {tabs.map((t, i) => (
                <Fragment key={t.id}>
                  {i > 0 ? (
                    <svg viewBox="0 0 512 512" aria-hidden focusable="false" fill="currentColor" className="block flex-none size-5 mx-bs-2 -rotate-90 text-reports-head-text">
                      <path d={STEP_CARET} />
                    </svg>
                  ) : null}
                  {tab(t, i)}
                </Fragment>
              ))}
            </div>
            <div id={panelId} role="tabpanel" aria-labelledby={tabId(value)} className="flex-1 min-h-0 overflow-y-auto box-border p-10 bg-surface-default">
              {children}
            </div>
          </>
        )}

        <div className={cn(
          'flex flex-none items-center gap-bs-3 py-bs-4 bg-surface-default',
          'border-0 border-y border-solid border-reports-criteria-rule shadow-criteria-actions',
          variant === 'side' ? 'px-criteria-actions' : 'px-10',
        )}>
          {actions}
        </div>
      </div>
    </section>
  );
}
