import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { FlyoutHeader } from '../Flyout/Flyout';

/**
 * ORG SWITCHER PANEL — the contents of Books' Organizations flyout
 * (zohobooks_web orglist-topband.hbs, orglist-topband-row.hbs, zb-layout.scss
 * `.orglist-topband`). A #F7F7FE header — "Organizations", a Manage link with
 * the cog, the red close — then "My Organizations" at 15 medium and one row per
 * org: padding 15 10 15 20, a 40px white tile (radius 10, 1px #DFDFEB) holding
 * the org glyph in #B0ADBD (#2762D9 for the current org), the name, and an 11px
 * #495569 line "Organization ID: …", a copy button and "• plan". The current
 * org sits on #F9F9FB between #EBEAF2 rules, its name medium, with Books'
 * 18px blue filled tick at the end; any row takes that fill on hover.
 *
 * Render it inside a `Flyout caret="band"`.
 */

export interface OrgSwitcherOrg {
  id: string;
  name: string;
  /** "Organization ID: …" */
  orgId: string;
  /** The plan, after a dot — "Standard". */
  plan?: string;
  current?: boolean;
}

export interface OrgSwitcherPanelProps {
  orgs: OrgSwitcherOrg[];
  onSelect: (org: OrgSwitcherOrg) => void;
  onCopyId?: (org: OrgSwitcherOrg) => void;
  onManage?: () => void;
  onClose: () => void;
  /** The org glyph (Books' `zfi-org`), a `currentColor` mark. */
  orgMark: ReactNode;
  title?: string;
  sectionLabel?: string;
  manageLabel?: string;
  /** "Organization ID" */
  idLabel?: string;
  /** The copy button's name. */
  copyLabel?: string;
}

export function OrgSwitcherPanel({
  orgs, onSelect, onCopyId, onManage, onClose, orgMark,
  title = 'Organizations', sectionLabel = 'My Organizations', manageLabel = 'Manage',
  idLabel = 'Organization ID', copyLabel = 'Copy',
}: OrgSwitcherPanelProps) {
  return (
    <>
      <FlyoutHeader
        title={title}
        onClose={onClose}
        actions={onManage ? (
          <button type="button" onClick={onManage} className={cn(
            'flex flex-none items-center gap-1 py-2 pe-5 m-0 bg-transparent cursor-pointer',
            'border-0 border-e border-solid border-flyout-rule',
            'text-body-sm text-orgswitch-link hover:underline',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
          )}>
            {/*  Books' `zfi-cog`, 14px. */}
            <svg viewBox="0 0 500.6 512" aria-hidden focusable="false" fill="currentColor" className="block size-icon-sm">
              <path d="m469.1 275.1c-7.6-11.6-7.6-26.6 0-38.2l28.3-43c4.2-6.3 4.4-14.4.6-21l-51.9-89.8c-3.8-6.5-10.9-10.4-18.5-10l-51.4 3c-13.9.8-26.8-6.7-33.1-19.1l-23.1-46c-3.4-6.8-10.3-11-17.9-11h-103.7c-7.6 0-14.5 4.3-17.9 11l-23.1 46c-6.2 12.4-19.2 19.9-33.1 19.1l-51.4-3c-7.6-.5-14.7 3.4-18.5 10L2.7 172.9c-3.8 6.5-3.5 14.7.6 21l28.3 43c7.6 11.6 7.6 26.6 0 38.2l-28.3 43c-4.2 6.3-4.4 14.4-.6 21l51.9 89.8c3.8 6.5 10.9 10.4 18.5 10l51.4-3c13.9-.8 26.8 6.7 33.1 19.1l23.1 46c3.4 6.8 10.3 11 17.9 11h103.7c7.6 0 14.5-4.3 17.9-11l23.1-46c6.2-12.4 19.2-19.9 33.1-19.1l51.4 3c7.6.5 14.7-3.4 18.5-10l51.9-89.8c3.8-6.5 3.5-14.7-.6-21l-28.3-43Zm-51.4 123.1-39.1-2.3c-29.8-1.7-57.7 14.4-71.1 41.1l-17.6 35h-79.1l-17.6-35c-13.4-26.7-41.3-42.8-71.1-41.1l-39.1 2.3-39.5-68.5 21.5-32.7c16.4-25 16.4-57.2 0-82.1l-21.5-32.7 39.5-68.5 39.1 2.3c29.8 1.7 57.7-14.4 71.1-41.1l17.6-35h79.1l17.6 35c12.7 25.4 38.6 41.2 66.8 41.2 1.5 0 2.9 0 4.4-.1l39.1-2.3 39.5 68.5-21.5 32.7c-16.4 25-16.4 57.2 0 82.1l21.5 32.7-39.5 68.5Z" />
              <path d="m250.3 174.3c-45.1 0-81.7 36.7-81.7 81.7s36.7 81.7 81.7 81.7 81.7-36.7 81.7-81.7-36.7-81.7-81.7-81.7Zm0 123.5c-23 0-41.7-18.7-41.7-41.7s18.7-41.7 41.7-41.7 41.7 18.7 41.7 41.7-18.7 41.7-41.7 41.7Z" />
            </svg>
            {manageLabel}
          </button>
        ) : null}
      />
      <h3 className="m-0 mx-10 py-5 text-flyout-section font-medium text-text-default">{sectionLabel}</h3>
      <ul className="m-0 p-0 list-none" aria-label={sectionLabel}>
        {orgs.map((o) => (
          <li key={o.id} className={cn(
            'group flex items-center gap-6 py-flyout-gap pe-5 ps-10',
            'border-0 border-y border-solid',
            o.current ? 'bg-orgswitch-current border-flyout-rule' : 'border-transparent',
            'hover:bg-orgswitch-current hover:border-flyout-rule',
          )}>
            <span aria-hidden className={cn(
              'grid flex-none place-items-center size-20 box-border rounded-settings',
              'bg-surface-default border border-solid border-orgswitch-tile-edge',
              o.current ? 'text-orgswitch-tile-icon-current' : 'text-orgswitch-tile-icon',
            )}>
              <span className="grid size-icon-sm">{orgMark}</span>
            </span>
            <span className="flex flex-col flex-1 min-w-0">
              <button
                type="button"
                aria-current={o.current ? 'true' : undefined}
                onClick={() => onSelect(o)}
                className={cn(
                  'm-0 p-0 max-w-org-name truncate text-start bg-transparent border-0 cursor-pointer',
                  'text-body-lg text-text-default',
                  o.current ? 'font-medium' : 'font-regular group-hover:font-medium',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
                )}
              >
                {o.name}
              </button>
              <span className="flex items-center gap-1 min-w-0 text-label text-orgswitch-meta">
                <span className="truncate">{idLabel}: {o.orgId}</span>
                {onCopyId ? (
                  <button type="button" aria-label={`${copyLabel} ${idLabel}`} title={copyLabel}
                    onClick={() => onCopyId(o)}
                    className={cn(
                      'grid flex-none place-items-center p-0 m-0 bg-transparent border-0 cursor-pointer',
                      'text-orgswitch-meta hover:text-orgswitch-tile-icon-current',
                      'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
                    )}>
                    {/*  Books' `zfi-copy`, 10px. */}
                    <svg viewBox="0 0 512 512" aria-hidden focusable="false" fill="currentColor" className="block size-flyout-mini">
                      <path d="M403.92 19.59H199.55c-48.82 0-88.54 39.71-88.54 88.53v8.45h-10.39c-44.67 0-81 36.33-81 81v219.44c0 44.67 36.33 81 81 81h219.44c44.66 0 81-36.33 81-81v-15.98h2.86c48.82 0 88.54-39.72 88.54-88.53V108.12c0-48.82-39.72-88.53-88.54-88.53Zm-44.86 397.42c0 21.51-17.5 39-39 39H100.62c-21.51 0-39-17.49-39-39V197.57c0-21.51 17.49-39 39-39h219.44c21.5 0 39 17.49 39 39v219.44Zm91.4-104.51c0 25.66-20.88 46.53-46.54 46.53h-2.86V197.57c0-44.67-36.34-81-81-81H153.01v-8.45c0-25.66 20.88-46.53 46.54-46.53h204.37c25.66 0 46.54 20.87 46.54 46.53v204.38Z" />
                    </svg>
                  </button>
                ) : null}
                {o.plan ? <span className="flex-none">• {o.plan}</span> : null}
              </span>
            </span>
            {o.current ? (
              //  Books' `tick-circled-filled`, 18px blue with a white tick.
              <svg viewBox="0 0 431.5 429.81" aria-hidden focusable="false"
                className="block flex-none size-flyout-icon me-2 text-orgswitch-tick">
                <path fill="currentColor" d="M215.75 0C96.6 0 0 96.22 0 214.91s96.6 214.9 215.75 214.9 215.75-96.22 215.75-214.9S334.91 0 215.75 0zm111.47 165.67L195.51 297.38c-4.59 4.59-10.6 6.88-16.62 6.88s-12.02-2.29-16.61-6.88l-52-52c-9.17-9.17-9.17-24.05 0-33.23 9.18-9.18 24.06-9.18 33.24 0l35.37 35.38 115.1-115.1c9.17-9.17 24.05-9.17 33.23 0 9.18 9.18 9.18 24.06 0 33.24z" />
                <path className="fill-surface-default" d="M327.22 165.67 195.51 297.38c-4.59 4.59-10.6 6.88-16.62 6.88s-12.02-2.29-16.61-6.88l-52-52c-9.17-9.17-9.17-24.05 0-33.23 9.18-9.18 24.06-9.18 33.24 0l35.37 35.38 115.1-115.1c9.17-9.17 24.05-9.17 33.23 0 9.18 9.18 9.18 24.06 0 33.24z" />
              </svg>
            ) : null}
          </li>
        ))}
      </ul>
    </>
  );
}
