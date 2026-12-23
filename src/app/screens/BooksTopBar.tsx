import { useState } from 'react';
import {
  AppsPanel, DropdownList, Flyout, NotificationsPanel, OrgSwitcherPanel, Popover, ProfilePanel,
  QuickCreateMenu, ReferPanel, TopBar, useToast,
} from '@canon';
import type { TopBarAction } from '@canon';
import { BAR_ACTIONS } from '../data/books';
import { HISTORY_MARK } from '../data/books-marks';
import {
  APP_CATEGORIES, FINANCE_APPS, NOTIFICATIONS, ORGS, PROFILE, QUICK_CREATE, RECENT_ACTIVITIES, RECENT_LABEL,
  REFER, SEARCH_FOOTER, SEARCH_SCOPES, TOPBAR_MARKS,
} from '../data/topbar';

/**
 * BOOKS' TOP BAR, working — every control opens what Books opens
 * (zohobooks_web unified-topband.hbs and its children):
 *  · the clock → Recent Activities, a dropdown;
 *  · the search caret → the module list, which sets the field's scope;
 *  · the org name → the Organizations flyout;
 *  · + → Quick Create, Books' multi-column menu;
 *  · the people glyph → Refer and Earn; the bell → Notifications;
 *  · the gear → Settings (unchanged); the avatar → My Profile;
 *  · the nine dots → All Zoho Apps.
 * One panel at a time: opening another replaces it, the way Books' flyouts do.
 */

type Panel = 'recent' | 'scope' | 'org' | 'create' | 'refer' | 'notifications' | 'profile' | 'apps';

export interface BooksTopBarProps {
  /** The page the bar sits over — the search scope until one is picked. */
  page: string;
  query: string;
  onQueryChange: (q: string) => void;
  /** Go to a section; `create` opens its creation page when it has one. */
  onNavigate: (section: string, create?: boolean) => void;
}

/*  Books' default scope (search.js:26-259): the module of the current page
    when it is searchable, else the first searchable module — Customers. So the
    Reports Center reads "Search in Customers ( / )", as the user's screenshots
    of the live app show. Home keeps "Home" (their Home screenshot).  */
//  Pages whose nav label differs from Books' search-module name.
const SCOPE_ALIAS: Record<string, string> = { 'Chart of Accounts': 'Accounts', 'Manual Journals': 'Journals' };
const defaultScope = (page: string) => {
  //  A nav child names its module with "All …" ("All Items" → Items).
  const module = SCOPE_ALIAS[page] ?? page.replace(/^All /, '');
  return SEARCH_SCOPES.includes(module) ? module : 'Customers';
};

export function BooksTopBar({ page, query, onQueryChange, onNavigate }: BooksTopBarProps) {
  const toast = useToast();
  const [panel, setPanel] = useState<Panel | null>(null);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [scope, setScope] = useState<string | null>(null);

  //  The same control toggles; another control swaps the panel.
  const toggle = (p: Panel) => (el: HTMLElement) => {
    setAnchor(el);
    setPanel((cur) => (cur === p ? null : p));
  };
  const close = () => setPanel(null);
  const openOnly = (p: Panel) => panel === p;

  const focusSearch = () => {
    //  Books focuses the field after a module is picked.
    requestAnimationFrame(() => document.querySelector<HTMLInputElement>('[role="search"] input[name="q"]')?.focus());
  };

  const actions: TopBarAction[] = BAR_ACTIONS.map((a) => {
    if (a.id === 'new') return { ...a, label: 'Quick Create', open: openOnly('create'), onSelect: toggle('create') };
    if (a.id === 'invite') return { ...a, label: 'Refer and Earn', open: openOnly('refer'), onSelect: toggle('refer') };
    if (a.id === 'notifications') return { ...a, open: openOnly('notifications'), onSelect: toggle('notifications') };
    return a;
  });

  const copied = () => toast.success('Successfully Copied');

  return (
    <>
      <TopBar
        leading={[{
          id: 'recent', label: RECENT_LABEL, icon: HISTORY_MARK, open: openOnly('recent'), onSelect: toggle('recent'),
        }]}
        search={{
          scope: scope ?? defaultScope(page),
          value: query,
          onValueChange: onQueryChange,
          onSubmit: () => {},
          //  Anchored to the whole field, as Books' 335 list is.
          onScopeOpen: (el) => toggle('scope')(el.closest('form') ?? el),
          scopeOpen: openOnly('scope'),
        }}
        org={{ name: ORGS[0].name, onOpen: toggle('org'), open: openOnly('org') }}
        actions={actions}
        //  No initials: Books shows an empty ringed disc until the photo loads.
        //  Books' default avatar until a photo is uploaded (user-thumbnail.png),
        //  as the user's screenshots of the live app show it.
        account={{
          name: PROFILE.user.name, photo: '/illustrations/books/topbar/user-thumbnail.png',
          tooltip: 'My Profile', onOpen: toggle('profile'), open: openOnly('profile'),
        }}
        apps={{ onOpen: toggle('apps'), open: openOnly('apps') }}
      />

      <Popover anchor={anchor} open={openOnly('recent')} onClose={close} label={RECENT_LABEL} gap="far">
        <DropdownList
          label={RECENT_LABEL}
          items={RECENT_ACTIVITIES.map((r) => ({
            ...r,
            onSelect: () => {
              close();
              onNavigate(r.tag === 'Customer' ? 'customers' : r.tag === 'Bill' ? 'bills' : r.tag === 'Quote' ? 'quotes'
                : r.tag === 'Customer Payment' ? 'payments-received' : 'invoices');
            },
          }))}
        />
      </Popover>

      <Popover anchor={anchor} open={openOnly('scope')} onClose={close} label="Search in" width="wide">
        <DropdownList
          label="Search in"
          select
          items={SEARCH_SCOPES.map((s) => ({
            id: s, label: s, selected: s === (scope ?? defaultScope(page)),
            onSelect: () => { setScope(s); close(); focusSearch(); },
          }))}
          footer={[
            { id: 'advanced', label: SEARCH_FOOTER.advanced.label, hint: SEARCH_FOOTER.advanced.hint, icon: TOPBAR_MARKS.search, onSelect: close },
            { id: 'zia', label: SEARCH_FOOTER.zia.label, hint: SEARCH_FOOTER.zia.hint, icon: <img src={SEARCH_FOOTER.zia.art} alt="" width={14} height={14} />, onSelect: close },
          ]}
        />
      </Popover>

      <Popover anchor={anchor} open={openOnly('create')} onClose={close} label="Quick Create" placement="bottom-end" width="auto" inset="flush">
        <QuickCreateMenu
          sections={QUICK_CREATE.map((s) => ({
            ...s,
            items: s.items.map((it) => ({
              id: it.id, label: it.label,
              onSelect: () => { close(); if (it.to) onNavigate(it.to, true); },
            })),
          }))}
        />
      </Popover>

      <Flyout open={openOnly('org')} onClose={close} label="Organizations" anchor={anchor} caret="band">
        <OrgSwitcherPanel
          orgs={ORGS}
          orgMark={TOPBAR_MARKS.org}
          onSelect={close}
          onCopyId={(o) => { void navigator.clipboard?.writeText(o.orgId); copied(); }}
          onManage={close}
          onClose={close}
        />
      </Flyout>

      <Flyout open={openOnly('refer')} onClose={close} label="Refer and Earn" anchor={anchor} caret="band">
        <ReferPanel
          onClose={close}
          art={REFER.art}
          heading={REFER.heading}
          offer={REFER.offer}
          cta={REFER.cta}
          onRefer={close}
          howTitle={REFER.howTitle}
          steps={REFER.steps}
          limit={REFER.limit}
          terms={REFER.terms}
        />
      </Flyout>

      <Flyout open={openOnly('notifications')} onClose={close} label="Notifications" anchor={anchor} caret="band">
        <NotificationsPanel
          onClose={close}
          filters={NOTIFICATIONS.filters}
          unread={1}
          onMarkAllRead={() => {}}
          onPreferences={() => {}}
          emptyArt={NOTIFICATIONS.emptyArt}
          marks={{ cog: TOPBAR_MARKS.cog, markRead: TOPBAR_MARKS.markRead, caret: TOPBAR_MARKS.caret }}
        />
      </Flyout>

      <Flyout open={openOnly('profile')} onClose={close} label="My Profile" anchor={anchor} caret="soft">
        <ProfilePanel
          user={PROFILE.user}
          onClose={close}
          onMyAccount={close}
          onSignOut={close}
          tiles={PROFILE.tiles}
          accessibility={PROFILE.accessibility}
          assistanceTitle={PROFILE.assistanceTitle}
          assistance={PROFILE.assistance}
          whatsNew={PROFILE.whatsNew}
          guides={PROFILE.guides}
          mobile={{ ...PROFILE.mobile, platforms: [TOPBAR_MARKS.apple, TOPBAR_MARKS.android] }}
          marks={{ close: TOPBAR_MARKS.close, signOut: TOPBAR_MARKS.signOut, arrow: TOPBAR_MARKS.arrow, chevron: TOPBAR_MARKS.chevron }}
        />
      </Flyout>

      <Flyout open={openOnly('apps')} onClose={close} label="All Zoho Apps" anchor={anchor} backdrop="apps">
        <AppsPanel
          onClose={close}
          finance={FINANCE_APPS}
          categories={APP_CATEGORIES}
          marks={{ search: TOPBAR_MARKS.appsSearch, close: TOPBAR_MARKS.appsClose, arrow: TOPBAR_MARKS.appsArrow, caret: TOPBAR_MARKS.appsCaret }}
        />
      </Flyout>
    </>
  );
}
