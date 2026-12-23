import { useState } from 'react';
import {
  Banner, Inline, SettingsBar, SettingsPage, SettingsShell, SplitButton, Stack, Surface, Text,
} from '@canon';
import type { SettingsLink } from '@canon';
import { BOOKS_MARK } from '../data/books-marks';
import { AiIntegration } from './AiIntegration';
import type { McpState } from './useMcpState';
import { SETTINGS_SECTIONS } from '../data/settings';
import { CustomModules } from './CustomModules';
import { SubmoduleMapping } from './SubmoduleMapping';
import { InvoiceSettings } from './InvoiceSettings';
import { ReportingTags } from './ReportingTags';
import { OrgProfile, OrgProfileHeader } from './OrgProfile';
import { Branding } from './Branding';
import { CreateCustomModuleModal } from './CreateCustomModuleModal';
import { CreateModuleFromReportingTagModal } from './CreateModuleFromReportingTagModal';

/**
 * SETTINGS — both levels of the settings surface. ZF-SETTINGS-NAV.md §1.
 *
 * ── THIS SCREEN DOES NOT USE `AppShell`, AND THAT IS THE DESIGN ──────────────
 * CLAUDE.md makes the shell the default for every screen and asks that skipping
 * it be a deliberate, stated decision. This is one of the cases it allows for.
 *
 * ZF-SETTINGS-BAR.md §1 is explicit: the settings bar *replaces* the global top
 * bar rather than stacking beneath it, and that swap is the entire mechanism by
 * which the user knows they have left the product and entered a configuration
 * mode. Rendering it inside `AppShell` would keep the nav and the dark top bar
 * on screen and say the opposite — that settings is just another page.
 *
 * It is also not merely cosmetic: `role="banner"` must be unique, and the
 * settings bar claims it. Two banners on one page is an accessibility defect,
 * which is why `SettingsBar` asserts against exactly that in development.
 *
 * ── ONE PIECE OF STATE FOR TWO LEVELS ───────────────────────────────────────
 * `activeId` is the whole router. Null is the directory; a leaf id is the work
 * surface. §1 calls the transition "a re-layout, not a navigation" and that is
 * literally what this is — no route change, no unmount of the bar, one piece of
 * state deciding which body renders beside the same chrome.
 *
 * The two levels do NOT share a search box, and that is on purpose. Level 0's
 * query filters the directory; level 1's filters the rail. They are different
 * questions asked of the same array, and carrying a query across the fold would
 * land the user on a work surface pre-filtered by something they typed while
 * browsing.
 */

export interface SettingsProps {
  /** Returns to the page the user came from — never to a dashboard. */
  onClose: () => void;
  /**
   * Open straight onto a settings page instead of the directory — Home's
   * "Connect to Claude" lands on AI Integration. A link id from SETTINGS_SECTIONS.
   */
  initialPageId?: string;
  /** Passed to that page: AI Integration's tab ("mcp"). */
  initialTab?: string;
  /** The app's one MCP state, shared with Home's Claude banner. */
  mcp?: McpState;
}

/** A link anywhere in the directory, by id: sections → cards → groups → links. */
function findLink(id: string): SettingsLink | null {
  for (const s of SETTINGS_SECTIONS) {
    for (const c of s.cards) {
      for (const g of c.groups) {
        const hit = g.links.find((l) => l.id === id);
        if (hit) return hit;
      }
    }
  }
  return null;
}

/*  The level 1 body. There are no real configuration pages yet, so this states
    that plainly rather than dressing up an empty panel — a placeholder that
    looks finished is how a gap stops being tracked.

    NO PADDING HERE. The shell's header band and body inset own the 20/10
    geometry, so a page that adds its own would double it — which is the whole
    reason that geometry moved into the shell.  */
function Placeholder({ link }: { link: SettingsLink }) {
  return (
    <Stack gap={8}>
      <Surface pad={10} radius="card" border="default">
        <Text tone="secondary" className="block">
          The configuration page for {link.label} has not been built yet. The rail beside
          it is level 0 folded into a tree — the same links, the same array, re-presented.
        </Text>
      </Surface>
    </Stack>
  );
}

/** The organisation the screenshots configure — Home's "Meedium". */
const SETTINGS_ORG = 'Zylker';

export function Settings({ onClose, initialPageId, initialTab, mcp }: SettingsProps) {
  //  Level 0's search. The bar owns the field; this screen owns the query,
  //  because the PAGE is what filters. §6: typing narrows in place and never
  //  navigates.
  const [query, setQuery] = useState('');
  //  Null = the directory. A leaf = the work surface. See the note above.
  const [active, setActive] = useState<SettingsLink | null>(() => (initialPageId ? findLink(initialPageId) : null));
  //  The Custom Modules overview's own Create Module action — a mode of THIS
  //  screen, not a route, the same way Books.tsx's create pages are a mode of
  //  the section rather than a section of their own.
  const [createModuleOpen, setCreateModuleOpen] = useState(false);
  const [createFromTagOpen, setCreateFromTagOpen] = useState(false);
  const [scheduledNoticeOpen, setScheduledNoticeOpen] = useState(false);

  /*  ── LEVEL 1 ──────────────────────────────────────────────────────────────
      Returned INSTEAD of the level 0 bar, not inside it. `SettingsShell`
      renders its own `SettingsBar` at `dock="floating"`, and two bars would be
      two `role="banner"` landmarks — the defect `SettingsBar` asserts on.  */
  /*  The route table for level 1. One entry today; a Record rather than a
      ternary because this is the list that grows to ~90, and a chain that long
      is the thing Books' own comment called overdue at seven.  */
  const built = active?.id === 'ai-integration' ? <AiIntegration initialTab={initialPageId === 'ai-integration' ? initialTab : undefined} mcp={mcp} />
    //  Records Cycle Mapping — Submodule: Quotes and Sales Orders share one page.
    : active?.id === 'quotes' ? <SubmoduleMapping key="quote" module="quote" initialTab={initialPageId === 'quotes' ? initialTab : undefined} />
    : active?.id === 'sales-orders' ? <SubmoduleMapping key="sales-order" module="sales-order" initialTab={initialPageId === 'sales-orders' ? initialTab : undefined} />
    //  Invoices — module and sub-module preferences (Catalyst "Submodule UX V2").
    : active?.id === 'invoices' ? <InvoiceSettings initialTab={initialPageId === 'invoices' ? initialTab : undefined} />
    : null;

  if (active) {
    //  The one settings link with a real page behind it so far. Matched by id
    //  rather than by group, because `SettingsLink` carries no parent — 'overview'
    //  is unique across `SETTINGS_SECTIONS` today.
    const isCustomModulesOverview = active.id === 'overview';
    //  The second. `reporting-tags` is already a link in SETTINGS_SECTIONS —
    //  this branch gives it a page instead of the Placeholder, and nothing in
    //  the directory data changed.
    const isReportingTags = active.id === 'reporting-tags';
    //  Organization → Profile and → Branding: Books' Organization Profile and
    //  Branding pages, with their own headers (Books' 20 / 500 h3).
    const isOrgProfile = active.id === 'profile';
    const isBranding = active.id === 'branding';

    return (
      <>
        <SettingsShell
          sections={SETTINGS_SECTIONS}
          currentId={active.id}
          onNavigate={setActive}
          mark={BOOKS_MARK}
          //  Books' band reads "All Settings" and the org at every level; the
          //  page you are on is named by the rail and the page itself.
          title="All Settings"
          org={SETTINGS_ORG}
          //  §3.4 — back returns to the DIRECTORY, not out of settings. Closing
          //  is the separate control on the right of the same bar.
          onBack={() => setActive(null)}
          onClose={onClose}
          /*  THREE HEADERS, AND THE ORDER IS THE PRECEDENCE.
              `built` first: a page that owns its own top gets NO band at all.
              AI Integration opens with a tab strip, and its Figma has no page
              title because the rail already says "AI Integration" — a band here
              would be the same words a third time, pushing the tabs down behind
              a rule that divides nothing.

              Then Custom Modules, which needs an action beside its title.
              Then every other page, which is the title alone.  */
          header={built ? undefined
            : isOrgProfile ? <OrgProfileHeader />
            : isBranding ? <Text as="h1" size="title" weight="medium">{active.label}</Text>
            : isCustomModulesOverview ? (
              //  `grow` so the Inline fills the header band's width — the
              //  wrapper the shell renders `header` into sizes to its one
              //  child's content, and without it `justify="between"` has no
              //  room to push against.
              <Inline align="center" justify="between" grow>
                <Text as="h1" size="heading" weight="medium">Custom Modules</Text>
                <SplitButton
                  icon="plus"
                  emphasis="primary"
                  onSelect={() => setCreateModuleOpen(true)}
                  entries={[
                    {
                      id: 'create-from-reporting-tag',
                      label: 'Create Module Using Reporting Tag',
                      onSelect: () => setCreateFromTagOpen(true),
                    },
                  ]}
                >
                  Create Module
                </SplitButton>
              </Inline>
            ) : (
              <Text as="h1" size="heading" weight="medium">{active.label}</Text>
            )}
          /*  A built page owns its own top, so the shell must not inset it — a
              rule stopping 20px short of the edges reads as an underline on the
              tabs rather than a division of the page. Every other page keeps
              the 20. */
          body={built ? 'bleed' : 'inset'}
        >
          {built
            ?? (isOrgProfile ? <OrgProfile />
              : isBranding ? <Branding />
              : isCustomModulesOverview ? <CustomModules />
              : isReportingTags ? <ReportingTags />
                : <Placeholder link={active} />)}
        </SettingsShell>

        <CreateCustomModuleModal open={createModuleOpen} onClose={() => setCreateModuleOpen(false)} />
        <CreateModuleFromReportingTagModal
          open={createFromTagOpen}
          onClose={() => setCreateFromTagOpen(false)}
          onScheduled={() => setScheduledNoticeOpen(true)}
        />

        {scheduledNoticeOpen ? (
          <Stack className="fixed bottom-10 end-10 z-100 w-modal-sm max-w-full shadow-popover">
            <Banner tone="success" onDismiss={() => setScheduledNoticeOpen(false)}>
              We have scheduled this and will notify you when it&apos;s done.
            </Banner>
          </Stack>
        ) : null}
      </>
    );
  }

  /*  ── LEVEL 0 ─────────────────────────────────────────────────────────────*/
  return (
    <SettingsBar
      title="All Settings"
      mark={BOOKS_MARK}
      //  §6 — WHICH ORG YOU ARE CONFIGURING IS NOT DECORATION. Settings are
      //  per-org, so this is the single most important qualifier on every one
      //  of the ~90 destinations below it. `body-sm` (12) under the 20px title,
      //  `text/secondary`, truncating — the second line the bar already models.
      org={SETTINGS_ORG}
      onSearch={setQuery}
      onClose={onClose}
    >
      <SettingsPage sections={SETTINGS_SECTIONS} query={query} onNavigate={setActive} />
    </SettingsBar>
  );
}
