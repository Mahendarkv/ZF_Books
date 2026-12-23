import { useRef, useState } from 'react';
import {
  Button, CapabilityTags, CheckboxGroup, Coachmark, CopyField, Disclosure, Divider, EmptyState, GlowCard, GuideBand,
  IconTile, Inline, LiveBadge, LogoTabs, MarkCluster, Menu, MenuTrigger, Modal, PermissionTags, PromoBanner,
  ResourceCard, ResourceCardGrid, SidePanel, Stack, StepList, Surface, Text, Toggle, VideoCard, useToast,
} from '@canon';
import {
  CLAUDE_CONNECTOR_URL, CLAUDE_SETUP_STEPS, HOW_TO_CONNECT, INSTALL_CLIENTS, MCP_ACCESS, MCP_ACCESS_COPY, MCP_CARD,
  MCP_CLIENTS, MCP_CLIENT_OFF, MCP_CLIENT_ON, MCP_CLIENT_STEPS, MCP_DETAILS, MCP_DISABLE, MCP_EDIT,
  MCP_SERVERS, MCP_SETTINGS_ENABLE, MCP_VIDEOS,
} from '../data/mcp';
import type { McpClientId, McpPermission, McpServer, McpVideo } from '../data/mcp';
import type { McpState } from './useMcpState';
import { McpEnableConfirmModal } from './McpEnableConfirm';
import { GEAR_OUTLINE } from '../data/mcp-marks';
import { AC_DOWN, CLOCK, COPY, LOCK, NEWTAB, TICK_FILLED } from '../data/books-glyphs';

/**
 * SETTINGS → AI INTEGRATION → MCP, as the zoho_mcp branch of Books draws it
 * (zohobooks_web components/settings/ai/mcp-access-card, templates/settings/ai/
 * mcp-client, components/settings/ai/mcp-empty-state-v3, mcp-setup-guide,
 * mcp-server-details, mcp-enable-modal; styles in settings.scss):
 *
 *   McpAccessCard   the Features tab's card — off: the switch and what MCP is;
 *                   on: "MCP Client · Active", the access tags and the gear.
 *                   The Claude connector under it, and "How to Setup" once on.
 *   McpClientTab    the MCP Client tab — off: the agent logos, benefits and the
 *                   set-up guide band; on: the Claude card, the Zoho MCP
 *                   servers and "Create your own Zoho MCP Server".
 *   McpDialogs      Home's enable dialog (from the switch), Settings' Enable and
 *                   Edit dialogs, and the disable confirmation.
 *
 * The state lives in Books.tsx (useMcpState.ts), shared with Home's banner.
 */

const ZOHO_MCP_URL = 'https://www.zoho.com/mcp/';
const MCP_ART = '/illustrations/books/mcp';
const openExternal = (url: string) => window.open(url, '_blank', 'noopener,noreferrer');

/** "2 min · 50+ tools" beside How to Setup. */
//  Books' `zb-mcp-clock` (mcp-access-card.hbs:119), not the roster clock.
const SETUP_META = [{ icon: CLOCK, label: MCP_CARD.setupTime }, { label: MCP_CARD.setupTools }];

/* ── the Features tab card ───────────────────────────────────────────────── */

export function McpAccessCard({ mcp }: { mcp: McpState }) {
  const toggleRef = useRef<HTMLSpanElement>(null);
  const settingsRef = useRef<HTMLButtonElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [coach, setCoach] = useState(false);

  return (
    <Stack gap={8} className="max-w-integration-card">
      <Text as="h2" size="subheading" weight="medium">{MCP_CARD.heading}</Text>

      {/*  Zia's colours sweep the border when the card draws, and again when MCP
           is switched on or off (Books re-renders the glow on each). */}
      <GlowCard sweepKey={mcp.enabled ? 'on' : 'off'}>
        <Surface
          pad={0}
          radius="none"
          tone={mcp.enabled ? 'band' : 'default'}
          className={mcp.enabled ? 'px-12 py-5 rounded-t-xl' : 'px-12 py-10 rounded-t-xl'}
        >
          {mcp.enabled ? (
            <Inline gap={12} align="center" justify="between" wrap>
              <Inline gap={4} align="center">
                <Text as="h3" size="body-lg" weight="semibold">{MCP_CARD.activeTitle}</Text>
                <LiveBadge>Active</LiveBadge>
              </Inline>
              <Inline gap={6} align="center">
                <PermissionTags
                  label="Access"
                  items={MCP_ACCESS.map((p) => ({ id: p.value, label: p.label, granted: mcp.permissions.includes(p.value) }))}
                />
                <Divider orientation="vertical" className="h-10" />
                {/*  Books' gear: Configure Access and Disable. Icon-only, so the
                     label is its accessible name. */}
                <MenuTrigger
                  ref={settingsRef}
                  label="MCP settings"
                  icon={GEAR_OUTLINE}
                  open={menuOpen}
                  onClick={() => setMenuOpen((o) => !o)}
                />
              </Inline>
            </Inline>
          ) : (
            <Inline gap={6} align="start">
              {/*  The switch LEADS, as the AI features below do. It opens the
                   enable dialog: MCP is not on until its access is chosen, so it
                   reads ON only while that dialog is up. */}
              <span ref={toggleRef}>
                <Toggle
                  checked={mcp.dialog === 'confirm'}
                  onCheckedChange={() => mcp.open('confirm')}
                  label={MCP_CARD.title}
                  labelHidden
                />
              </span>
              <Stack gap={2} className="min-w-0">
                <Text as="h3" size="body-lg" weight="semibold">{MCP_CARD.title}</Text>
                <Text size="body" tone="secondary" className="max-w-feature-intro">{MCP_CARD.description}</Text>
              </Stack>
            </Inline>
          )}
        </Surface>

        <Surface pad={0} radius="none" className="px-12 py-12 border-0 border-t border-solid border-border-divider rounded-b-xl">
          <Inline gap={6} align="center">
            <IconTile src={`${MCP_ART}/claude-icon.svg`} size="md" mark="lg" />
            <Stack gap={1} className="flex-1 min-w-0">
              <Text as="h4" size="body-lg" weight="medium">{MCP_CARD.claudeTitle}</Text>
              <Text size="body" tone="secondary">{MCP_CARD.claudeDescription}</Text>
            </Stack>
            {/*  Off, the button is dimmed but not dead: it points at the switch,
                 the one thing standing in the way (Books' coach spotlight). */}
            <Button
              className={mcp.enabled ? undefined : 'opacity-50'}
              aria-disabled={!mcp.enabled}
              iconRight={mcp.enabled ? 'external-link' : undefined}
              onClick={() => (mcp.enabled ? openExternal(CLAUDE_CONNECTOR_URL) : setCoach(true))}
            >
              {MCP_CARD.claudeCta}
            </Button>
          </Inline>
          {mcp.enabled ? (
            <Disclosure label={MCP_CARD.setupHeader} meta={SETUP_META} divided>
              <StepList marker="decimal" items={CLAUDE_SETUP_STEPS} label="How to set up the Claude connector" className="mt-4" />
            </Disclosure>
          ) : null}
        </Surface>
      </GlowCard>

      <Menu
        anchor={settingsRef}
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        align="end"
        label="MCP settings"
        entries={[
          { id: 'configure', label: 'Configure Access', onSelect: () => mcp.open('edit') },
          { id: 'disable', label: 'Disable', tone: 'danger', onSelect: () => mcp.open('disable') },
        ]}
      />

      <Coachmark
        open={coach}
        anchor={toggleRef}
        title={MCP_CARD.coachTitle}
        description={MCP_CARD.coachDescription}
        actionLabel={MCP_CARD.coachOk}
        onDismiss={() => setCoach(false)}
        onTargetActivate={() => { setCoach(false); mcp.open('confirm'); }}
      />
    </Stack>
  );
}

/* ── the dialogs ─────────────────────────────────────────────────────────── */

export function McpDialogs({ mcp }: { mcp: McpState }) {
  const toast = useToast();
  return (
    <>
      {/*  Mounted only while open, so each opening starts a fresh draft. The
           Features switch opens Home's "Enable MCP to Connect Claude" dialog,
           as Books' mcp-access-card does; the MCP Client tab's button opens
           Settings' own "Enabling MCP Connection". */}
      {mcp.dialog === 'confirm' ? <McpEnableConfirmModal onClose={mcp.close} onEnable={mcp.enable} /> : null}
      {mcp.dialog === 'enable' ? <AccessDialog
        title={MCP_SETTINGS_ENABLE.title}
        description={MCP_SETTINGS_ENABLE.description}
        cta={MCP_SETTINGS_ENABLE.cta}
        initial={['read']}
        onSave={mcp.enable}
        onClose={mcp.close}
      /> : null}
      {mcp.dialog === 'edit' ? <AccessDialog
        title={MCP_EDIT.title}
        description={MCP_EDIT.description}
        cta={MCP_EDIT.cta}
        initial={mcp.permissions}
        //  Books' mcp-access-card `updateAccess`: save, close, then a success
        //  toast (zb.ai.preferences.mcp.access.updated).
        onSave={(p) => { mcp.update(p); toast.success(MCP_ACCESS_COPY.updated); }}
        onClose={mcp.close}
      /> : null}
      {/*  Books' confirm-dialog: no title bar, its caution beside the message,
           the primary in the ordinary blue ("Disable MCP Access"), Cancel. */}
      <Modal
        open={mcp.dialog === 'disable'}
        variant="confirm"
        title={MCP_DISABLE.title}
        width="sm"
        icon={<img src="/illustrations/books/caution.svg" alt="" className="size-16 object-contain" />}
        onRequestClose={mcp.close}
        primaryAction={{ label: MCP_DISABLE.cta, onSelect: mcp.disable }}
        secondaryAction={{ label: 'Cancel', onSelect: mcp.close }}
      >
        <Text size="body">{MCP_DISABLE.description}</Text>
      </Modal>
    </>
  );
}

/**
 * Settings::Ai::McpEnableModal — "Enabling MCP Connection" and "Edit MCP
 * Access": Settings' names for the access levels, Read locked on, and the note
 * that a change reaches every connected client. Save is always live, as in Books.
 */
function AccessDialog({
  title, description, cta, initial, onSave, onClose,
}: {
  title: string; description: string; cta: string;
  initial: McpPermission[]; onSave: (p: McpPermission[]) => void; onClose: () => void;
}) {
  const [draft, setDraft] = useState<McpPermission[]>(initial.includes('read') ? initial : ['read', ...initial]);
  return (
    <Modal
      open
      variant="classic"
      title={title}
      width="sm"
      onRequestClose={onClose}
      primaryAction={{ label: cta, onSelect: () => onSave(draft) }}
      secondaryAction={{ label: 'Cancel', onSelect: onClose }}
    >
      <Stack gap={8}>
        <Text size="body" tone="secondary">{description}</Text>
        <CheckboxGroup
          label={MCP_ACCESS_COPY.legend}
          framed
          options={MCP_ACCESS.map((p) => ({
            value: p.value, label: p.label, description: p.description, tag: p.tag, locked: p.locked,
          }))}
          value={draft}
          onChange={(next) => setDraft(next.includes('read') ? next as McpPermission[] : ['read', ...next as McpPermission[]])}
        />
        {/*  Books' note: its filled blue info circle (info-circled-blue, 14). */}
        <Inline gap={4} align="start">
          <img src="/illustrations/books/mcp/info-circled-blue.svg" alt="" className="flex-none size-icon-sm mt-px" />
          <Text size="body-sm" tone="tertiary">{MCP_ACCESS_COPY.note}</Text>
        </Inline>
      </Stack>
    </Modal>
  );
}

/* ── the MCP Client tab ──────────────────────────────────────────────────── */

/** Books puts these in the page header's top menu while MCP is on. */
export function McpClientActions({ mcp }: { mcp: McpState }) {
  return (
    <Inline gap={5} align="center">
      {/*  Books links to Reports → API Usage, which the canon has not built.
           Disabled rather than live and silent. */}
      <Button emphasis="tertiary" disabled>{MCP_CLIENT_ON.apiUsage}</Button>
      <Button emphasis="secondary" onClick={() => mcp.open('disable')}>{MCP_CLIENT_ON.disable}</Button>
    </Inline>
  );
}

export function McpClientTab({ mcp }: { mcp: McpState }) {
  const [video, setVideo] = useState<McpVideo | null>(null);

  return (
    <>
      {mcp.enabled ? <McpClientOn /> : (
        //  Books' V3 empty state: the agent logos, what MCP is for and the
        //  benefits panel, then the set-up guide on a band to the page's edges.
        <Stack gap={0}>
          <EmptyState
            className="pt-guide-pad-y pb-20"
            art={(
              <MarkCluster
                label="Claude, Zia and Cursor"
                marks={[
                  { src: `${MCP_ART}/hero-claude.svg` },
                  { src: `${MCP_ART}/hero-zia.svg` },
                  { src: `${MCP_ART}/hero-cursor.svg` },
                ]}
              />
            )}
            title={MCP_CLIENT_OFF.title}
            description={MCP_CLIENT_OFF.description}
            checklist={MCP_CLIENT_OFF.benefits}
            checklistStyle="panel"
            checkMark={`${MCP_ART}/check-badge.svg`}
            action={<Button onClick={() => mcp.open('enable')}>{MCP_CLIENT_OFF.cta}</Button>}
          />
          <GuideBand
            className="-mx-10"
            start={{ title: MCP_CLIENT_OFF.howHeader, children: <StepList marker="list" items={HOW_TO_CONNECT} /> }}
            end={{
              title: MCP_CLIENT_OFF.videoHeader,
              children: (
                <Stack gap={8}>
                  {MCP_VIDEOS.map((v) => (
                    <VideoCard
                      key={v.id}
                      theme={v.theme}
                      title={v.title}
                      description={v.description}
                      duration={v.duration}
                      marks={v.marks.map((m) => <img key={m.src} src={m.src} alt="" className="size-full object-contain" />)}
                      onPlay={() => setVideo(v)}
                      link={{
                        label: 'Learn more',
                        external: true,
                        onClick: () => openExternal(v.id === 'zoho-mcp' ? ZOHO_MCP_URL : CLAUDE_CONNECTOR_URL),
                      }}
                    />
                  ))}
                </Stack>
              ),
            }}
          />
        </Stack>
      )}

      {/*  Books' video URLs are placeholders in its own controller — the
           walkthroughs are not published. Playing says so, rather than doing
           nothing. */}
      <Modal
        open={video !== null}
        title={video?.title ?? 'Video'}
        width="md"
        onRequestClose={() => setVideo(null)}
        secondaryAction={{ label: 'Close', onSelect: () => setVideo(null) }}
      >
        <Stack gap={6} className="py-6 px-10">
          <Text size="body" tone="secondary">
            This {video?.duration} walkthrough is coming soon. Until then, Learn more covers the same steps.
          </Text>
        </Stack>
      </Modal>
    </>
  );
}

function McpClientOn() {
  const [server, setServer] = useState<McpServer | null>(null);
  const [client, setClient] = useState<McpClientId>('claude');
  const view = (s: McpServer, c: McpClientId = 'claude') => { setClient(c); setServer(s); };

  return (
    <Stack gap={16} className="max-w-mcp-page pb-20">
      {/*  Claude first, as Books orders it: the one-click connector, on the same
           Zia-swept card as the Features tab. */}
      <GlowCard className="px-10">
        <Inline gap={10} align="start" className="py-10 border-0 border-b border-solid border-tile-blue-border">
          <IconTile src={`${MCP_ART}/claude-icon.svg`} mark="md" />
          <Stack gap={1} className="flex-1 min-w-0">
            <Text as="h3" size="subheading" weight="medium">{MCP_CARD.claudeTitle}</Text>
            <Text size="body" tone="secondary" className="max-w-integration-text">{MCP_CARD.claudeDescription}</Text>
          </Stack>
          <Button className="self-center" iconRight={<Stack gap={0} className="size-icon-xs">{NEWTAB}</Stack>} onClick={() => openExternal(CLAUDE_CONNECTOR_URL)}>
            {MCP_CLIENT_ON.claudeCta}
          </Button>
        </Inline>
        <Disclosure label={MCP_CARD.setupHeader} meta={SETUP_META} size="md" className="pt-6 pb-8">
          <StepList marker="decimal" items={CLAUDE_SETUP_STEPS} label="How to set up the Claude connector" className="mt-5" />
        </Disclosure>
      </GlowCard>

      <Stack gap={10}>
        <Inline gap={8} align="center" justify="between">
          <Stack gap={1} className="min-w-0">
            <Text as="h3" size="subheading" weight="medium">{MCP_CLIENT_ON.serversHeader}</Text>
            <Text size="body" tone="secondary">{MCP_CLIENT_ON.serversDescription}</Text>
          </Stack>
          <Button emphasis="secondary" iconRight={<Stack gap={0} className="size-icon-xs p-1 box-border -rotate-90">{AC_DOWN}</Stack>} onClick={() => openExternal(ZOHO_MCP_URL)}>
            {MCP_CLIENT_ON.seeAll}
          </Button>
        </Inline>
        <ResourceCardGrid label="Zoho MCP servers">
          {MCP_SERVERS.map((s) => <ServerCard key={s.id} server={s} onView={view} />)}
        </ResourceCardGrid>
      </Stack>

      <PromoBanner
        tone="lilac"
        mark={<img src={`${MCP_ART}/zoho-mcp-logo.svg`} alt="" className="size-full object-contain" />}
        title={
          <>
            Create your{' '}
            <Text as="span" size="subheading" weight="semibold" tone="inherit" className="text-promo-highlight">{MCP_CLIENT_ON.createHighlight}</Text>
            {' '}Server
          </>
        }
        description={MCP_CLIENT_ON.createDescription}
        action={
          <Button emphasis="secondary" iconRight={<Stack gap={0} className="size-icon-xs">{NEWTAB}</Stack>} onClick={() => openExternal(ZOHO_MCP_URL)}>
            {MCP_CLIENT_ON.createCta}
          </Button>
        }
      />

      {/*  Keyed by server, so "+N more" starts collapsed for each one. */}
      {server ? (
        <ServerDetails key={server.id} server={server} client={client} onClient={setClient} onClose={() => setServer(null)} />
      ) : null}
    </Stack>
  );
}

/** One Zoho MCP server: Install ▾ (VS Code, Windsurf, Cursor) and View more, both opening the details. */
function ServerCard({ server, onView }: { server: McpServer; onView: (s: McpServer, c?: McpClientId) => void }) {
  const installRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  return (
    <>
      <ResourceCard
        icon={{ src: server.icon }}
        tone={server.tone}
        title={server.name}
        description={server.description}
        actions={
          <>
            <Button ref={installRef} size="sm" iconRight={<Stack gap={0} className={open ? 'size-icon-xs p-1 box-border rotate-180' : 'size-icon-xs p-1 box-border'}>{AC_DOWN}</Stack>} aria-haspopup="menu" aria-expanded={open}
              onClick={() => setOpen((o) => !o)}>
              {MCP_CLIENT_ON.install}
            </Button>
            <Button size="sm" emphasis="tertiary" iconRight={<Stack gap={0} className="size-icon-xs p-1 box-border -rotate-90">{AC_DOWN}</Stack>} onClick={() => onView(server)}>
              {MCP_CLIENT_ON.viewMore}
            </Button>
          </>
        }
      />
      <Menu
        anchor={installRef}
        open={open}
        onClose={() => setOpen(false)}
        align="start"
        label={`Install ${server.name}`}
        entries={INSTALL_CLIENTS.map((id) => {
          const c = MCP_CLIENTS.find((x) => x.id === id)!;
          return { id: c.id, label: c.name, onSelect: () => onView(server, c.id) };
        })}
      />
    </>
  );
}

/**
 * The server's details, as Books' flyout draws them: a hero washed in the
 * server's hue (its URL to copy, what it can do), then per-client set-up under
 * logo tabs, and a footer that copies the URL (Claude) or installs (the rest).
 */
/*  Books' mcp-server-details `copySuccess`: the button says "Copied" AND a
    success toast reads "Successfully Copied" (zb.form.clipboard.success).  */
function useCopiedToast() {
  const toast = useToast();
  return () => toast.success(MCP_DETAILS.copiedToast);
}

function ServerDetails({ server, client, onClient, onClose }: {
  server: McpServer; client: McpClientId; onClient: (c: McpClientId) => void; onClose: () => void;
}) {
  const active = MCP_CLIENTS.find((c) => c.id === client) ?? MCP_CLIENTS[0];
  const copied = useCopiedToast();
  return (
    <SidePanel
      open
      onClose={onClose}
      title={server.name}
      width="sm"
      footerAlign="start"
      hero={{
        tone: server.tone,
        icon: server.icon,
        subtitle: MCP_DETAILS.subtitle,
        content: (
          <Stack gap={0}>
            <Text size="body" tone="secondary" className="block mx-10 mb-8">{server.description}</Text>
            <Surface border="divider" radius="xl" pad={8} className="mx-10 shadow-url-card">
              <CopyField
                value={server.url}
                label={MCP_DETAILS.urlLabel}
                copyLabel={MCP_DETAILS.copy}
                copiedLabel={MCP_DETAILS.copied}
                onCopy={copied}
                hint={(
                  <Inline gap={2} align="center">
                    <Stack gap={0} className="size-icon-xs text-text-tertiary">{LOCK}</Stack>
                    <Text as="span" size="body-sm" tone="secondary">{MCP_DETAILS.urlHint}</Text>
                  </Inline>
                )}
              />
            </Surface>
            <Stack gap={6} className="mx-10 mt-12 mb-2">
              <Inline gap={4} align="baseline" justify="between">
                <Text as="h3" size="body" weight="medium">{MCP_DETAILS.capabilitiesHeader}</Text>
                <Text as="span" size="body-sm" tone="tertiary">{server.tools} tools</Text>
              </Inline>
              <CapabilityTags items={server.capabilities} visible={MCP_DETAILS.visibleCapabilities} />
            </Stack>
          </Stack>
        ),
      }}
      footer={(
        <>
          {active.canInstall
            ? <Button onClick={() => undefined}>{MCP_DETAILS.install(active.name)}</Button>
            : <CopyUrlButton url={server.url} />}
          <Button emphasis="secondary" onClick={onClose}>{MCP_DETAILS.close}</Button>
        </>
      )}
    >
      <Stack gap={0} className="p-10">
        <LogoTabs
          label={MCP_DETAILS.setupHeader}
          items={MCP_CLIENTS.map((c) => ({ id: c.id, label: c.name, logo: c.logo }))}
          value={client}
          onChange={(v) => onClient(v as McpClientId)}
        >
          <StepList
            marker="timeline"
            label={`Set up in ${active.name}`}
            items={MCP_CLIENT_STEPS[client].map((s) => ({
              id: s.id,
              title: s.title,
              children: s.description,
              content: s.url ? <CopyField value={server.url} label={MCP_DETAILS.urlLabel} compact copyLabel={MCP_DETAILS.copy} copiedLabel={MCP_DETAILS.copied} onCopy={copied} /> : undefined,
            }))}
          />
        </LogoTabs>
      </Stack>
    </SidePanel>
  );
}

/** The footer's "Copy URL", which says "Copied" for two seconds (Claude has nothing to install). */
function CopyUrlButton({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);
  const toastCopied = useCopiedToast();
  return (
    <Button
      icon={copied ? TICK_FILLED : COPY}
      onClick={() => {
        void navigator.clipboard?.writeText(url);
        setCopied(true);
        toastCopied();
        window.setTimeout(() => setCopied(false), 2000);
      }}
    >
      {copied ? MCP_DETAILS.copied : MCP_DETAILS.copyUrl}
    </Button>
  );
}
