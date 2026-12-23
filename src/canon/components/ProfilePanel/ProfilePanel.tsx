import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

/**
 * PROFILE PANEL — the contents of Books' My Profile flyout (zohobooks_web
 * orgprofile-topband.hbs, zb-layout.scss `.top-profile-menu-item`,
 * `.bottom-profile-menu-item`, `.assistance-menu-item`, `.profile-menu-svg`),
 * top to bottom:
 *  · a #F9F9FB header — the photo, the name at 15 medium, the email muted, the
 *    red close; "User ID: … • Organization ID: …" at 12; then "My Account" and
 *    "Sign Out" (Books' red sign-out glyph) over a rule;
 *  · the help tiles, three to a row: Books' 40px duotone art that recolours on
 *    hover, the tile turning #F5F5FA inside a #408DFB edge;
 *  · "Accessibility Preferences" on #F9F9FB, radius 8;
 *  · "Need Assistance?" at 16 medium and its rows — a 16px #838195 glyph, the
 *    label at 14, Books' small blue arrow — each #F9F9FB on hover;
 *  · the What's New card, the three guide tiles two to a row on #F9F9FB, and
 *    the mobile-app footer with its 80px QR.
 *
 * Every glyph and piece of art comes in as a node, so the panel draws no
 * product's marks of its own. Render it inside a `Flyout caret="soft"`.
 */

export interface ProfileLink {
  id: string;
  label: string;
  /** Art or glyph, sized by the slot it sits in. */
  icon: ReactNode;
  /** A muted line under the label — the chat hours, the helpline. */
  caption?: ReactNode;
  onSelect?: () => void;
}

export interface ProfilePanelProps {
  user: { name: string; email: string; userId: string; orgId: string; photo?: string };
  onClose: () => void;
  onMyAccount: () => void;
  onSignOut: () => void;
  /** The six help tiles. Their art should carry `group-hover/tile:` recolours. */
  tiles: ProfileLink[];
  accessibility: ProfileLink;
  assistanceTitle: string;
  assistance: ProfileLink[];
  whatsNew: { title: string; caption: string; art: string; onSelect?: () => void };
  /** The three guide tiles under What's New. */
  guides: ProfileLink[];
  /** `platforms` — the store glyphs (Apple, Android), each set at 14. */
  mobile: { qr: string; title: string; caption: string; platforms: ReactNode[] };
  marks: { close: ReactNode; signOut: ReactNode; arrow: ReactNode; chevron: ReactNode };
  labels?: { userId?: string; orgId?: string; myAccount?: string; signOut?: string; close?: string; qr?: string };
}

const RING = 'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring';

export function ProfilePanel({
  user, onClose, onMyAccount, onSignOut, tiles, accessibility, assistanceTitle, assistance,
  whatsNew, guides, mobile, marks, labels = {},
}: ProfilePanelProps) {
  const L = {
    userId: 'User ID', orgId: 'Organization ID', myAccount: 'My Account', signOut: 'Sign Out',
    close: 'Close', qr: 'Scan to download the mobile app', ...labels,
  };
  const chevron = <span aria-hidden className="grid flex-none size-4 ms-1 text-profile-arrow">{marks.chevron}</span>;

  return (
    <div className="flex flex-col">
      <div className="px-10 bg-flyout-soft border-0 border-b border-solid border-flyout-rule">
        <div className="flex items-start gap-6 pt-flyout-top pb-5">
          {user.photo ? (
            <img src={user.photo} alt="" className="block flex-none size-flyout-photo rounded-xs object-cover" />
          ) : (
            <span aria-hidden className="block flex-none size-flyout-photo rounded-xs box-border bg-surface-default border border-solid border-chrome-avatar-ring" />
          )}
          <span className="flex flex-col flex-1 min-w-0">
            <span className="truncate text-flyout-section font-medium text-text-default">{user.name}</span>
            <span className="truncate text-body text-text-tertiary">{user.email}</span>
          </span>
          <button type="button" aria-label={L.close} onClick={onClose} className={cn(
            'grid flex-none place-items-center size-icon-button p-0 rounded-md border-0 bg-transparent cursor-pointer',
            'text-flyout-close hover:bg-surface-hover', RING)}>
            <span aria-hidden className="grid size-icon-xs">{marks.close}</span>
          </button>
        </div>
        <p className="m-0 pb-5 text-body-sm font-medium text-text-default">
          {L.userId}: {user.userId} <span>• {L.orgId}: {user.orgId}</span>
        </p>
        <div className="flex items-center justify-between py-5 text-body-sm border-0 border-t border-solid border-flyout-rule">
          <button type="button" onClick={onMyAccount} className={cn('p-0 m-0 bg-transparent border-0 cursor-pointer text-orgswitch-link hover:underline', RING)}>
            {L.myAccount}
          </button>
          <button type="button" onClick={onSignOut} className={cn('flex items-center gap-2 p-0 m-0 bg-transparent border-0 cursor-pointer text-orgswitch-link hover:underline', RING)}>
            <span aria-hidden className="grid size-icon-xs text-profile-signout">{marks.signOut}</span>
            {L.signOut}
          </button>
        </div>
      </div>

      <ul className="m-0 mx-5 mt-flyout-gap mb-5 p-0 list-none grid grid-cols-3 gap-4">
        {tiles.map((t) => (
          <li key={t.id}>
            <button type="button" onClick={t.onSelect} className={cn(
              'group/tile flex flex-col items-center justify-start gap-2 w-full h-full box-border m-0 px-2 py-8',
              'rounded-lg border border-solid border-transparent bg-transparent cursor-pointer text-center',
              'text-body text-text-default hover:font-medium',
              'hover:border-profile-tile-hover-edge hover:bg-profile-tile-hover', RING)}>
              <span aria-hidden className="grid size-flyout-art">{t.icon}</span>
              <span className="break-words">{t.label}</span>
            </button>
          </li>
        ))}
      </ul>

      <button type="button" onClick={accessibility.onSelect} className={cn(
        'flex items-center gap-6 mx-10 mb-flyout-gap px-flyout-gap py-5 rounded-lg box-border',
        'border border-solid border-flyout-rule bg-flyout-soft cursor-pointer text-start text-body text-text-default', RING)}>
        <span aria-hidden className="grid flex-none size-flyout-icon text-text-secondary">{accessibility.icon}</span>
        <span className="flex-1">{accessibility.label}</span>
        <span aria-hidden className="grid flex-none size-icon-xs text-profile-muted-arrow">{marks.arrow}</span>
      </button>

      <div className="pb-2 border-0 border-t border-solid border-flyout-rule">
        <h3 className="m-0 px-10 py-flyout-gap text-subheading font-medium text-text-default">{assistanceTitle}</h3>
        <ul className="m-0 p-0 list-none">
          {assistance.map((a) => (
            <li key={a.id}>
              <button type="button" onClick={a.onSelect} className={cn(
                'flex flex-wrap items-center w-full box-border m-0 px-10 py-6 border-0 bg-transparent cursor-pointer text-start',
                'hover:bg-flyout-soft', RING)}>
                <span aria-hidden className="grid flex-none size-icon-md text-profile-glyph">{a.icon}</span>
                <span className="ms-6 text-body-lg text-text-default">{a.label}</span>
                {chevron}
                {a.caption ? (
                  <span className="basis-full ms-12 mt-2 text-caption text-text-tertiary">{a.caption}</span>
                ) : null}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="mx-10 border-0 border-t border-solid border-flyout-rule" />
      <button type="button" onClick={whatsNew.onSelect} className={cn(
        'flex items-center mx-10 mt-flyout-top p-5 rounded-settings border border-solid border-transparent',
        'bg-flyout-soft cursor-pointer text-start text-body-sm',
        'hover:border-profile-tile-hover-edge hover:bg-profile-tile-hover', RING)}>
        <img src={whatsNew.art} alt="" className="block flex-none w-flyout-sparkle-w h-flyout-sparkle-h py-flyout-gap mx-2 box-content object-contain" />
        <span className="flex flex-col ms-2">
          <span className="text-body-lg font-medium text-text-default">{whatsNew.title}</span>
          <span className="text-profile-caption">{whatsNew.caption} {chevron}</span>
        </span>
      </button>

      <ul className="m-0 mx-5 p-0 list-none grid grid-cols-2 gap-6 mt-10">
        {guides.map((g) => (
          <li key={g.id}>
            <button type="button" onClick={g.onSelect} className={cn(
              'group/tile flex flex-col items-start w-full h-full box-border m-0 p-8 rounded-lg',
              'border border-solid border-transparent bg-flyout-soft cursor-pointer text-start',
              'text-body text-text-default hover:font-medium',
              'hover:border-profile-tile-hover-edge hover:bg-profile-tile-hover', RING)}>
              <span aria-hidden className="grid size-flyout-art">{g.icon}</span>
              <span className="mt-8 break-words">{g.label} {chevron}</span>
            </button>
          </li>
        ))}
      </ul>

      <div className="flex items-center gap-8 p-flyout-gap mt-5">
        <img src={mobile.qr} alt={L.qr} className="block flex-none size-flyout-qr box-border rounded-settings border border-solid border-flyout-rule" />
        <span className="flex flex-col gap-1">
          <span className="text-body-lg font-medium text-text-default">{mobile.title}</span>
          <span className="text-body-sm text-profile-caption">{mobile.caption}</span>
          <span className="flex items-center gap-2 mt-1 text-profile-glyph">
            {mobile.platforms.map((p, i) => <span key={i} aria-hidden className="grid size-icon-sm">{p}</span>)}
          </span>
        </span>
      </div>
    </div>
  );
}
