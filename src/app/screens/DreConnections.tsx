import { useEffect, useRef, useState } from 'react';
import {
  Avatar, Banner, Button, ComboSelect, FieldInput, IconTile, Inline, Menu, Modal, PreferenceRow, Stack, StatusBadge, Surface, Tabs, Text, useToast,
} from '@canon';
import { DRE_COPY, OVERLAY_COPY as O, SERVICES } from '../data/dre';
import type { Connection, ServiceKind } from '../data/dre';
import { CreateConnection } from './CreateConnection';
import { canModify, setConnectionHealth, updateConnectionOwner, useConnections, useCurrentUser, useOrg } from './useDre';

const C = DRE_COPY.connections;
const iconFor = (service: string) => SERVICES.find((s) => s.name === service)?.icon ?? 'apps';

export type ConnView = { page: 'list' } | { page: 'detail'; id: string } | { page: 'create'; kind: ServiceKind } | { page: 'system' };

/*  The one dot Books draws: green when live, grey when not.  A glyph, so it takes the text's own colour.  */
function StatusDot({ live, label }: { live: boolean; label: string }) {
  return (
    <Inline gap={0} align="center">
      <Text as="span" size="body" tone={live ? 'success' : 'disabled'} aria-hidden>●</Text>
      <Text as="span" size="caption" className="sr-only">{label}</Text>
    </Inline>
  );
}

/** The change-owner dialog. */
function OwnerModal({ target, onClose }: { target: Connection | null; onClose: () => void }) {
  const org = useOrg();
  const toast = useToast();
  const [ownerId, setOwnerId] = useState('');
  const [busy, setBusy] = useState(false);
  const [seen, setSeen] = useState<Connection | null>(null);
  if (target !== seen) { setSeen(target); setOwnerId(''); }

  const save = async () => {
    if (!target) return;
    setBusy(true);
    try {
      await updateConnectionOwner([target.id], ownerId);
      toast.success(C.updated(1));
      onClose();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={target !== null} title={C.modalTitle} width="sm" onRequestClose={() => { if (!busy) onClose(); }}
      primaryAction={{ label: C.save, onSelect: () => { void save(); }, disabled: busy || !ownerId }}
      secondaryAction={{ label: C.cancel, onSelect: onClose }}>
      <Stack gap={6} className="min-h-panel-sm">
        <Text>{C.modalBody(target?.name ?? '')}</Text>
        <PreferenceRow label={C.newOwner} required>
          {({ labelId }) => (
            <ComboSelect ariaLabelledby={labelId} value={ownerId} onChange={setOwnerId} placeholder={C.ownerPlaceholder} required
              options={org.members.filter((m) => m.id !== target?.ownerId).map((m) => ({ value: m.id, label: `${m.name} (${m.email})` }))} />
          )}
        </PreferenceRow>
      </Stack>
    </Modal>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <Stack gap={1}>
      <Text size="caption" tone="tertiary" className="uppercase">{label}</Text>
      {children}
    </Stack>
  );
}

const sample = (c: Connection) => ({
  deluge: `response = invokeUrl [\n    url : <url>\n    type : GET/POST/PUT/DELETE\n    parameters : <paramMap/string>\n    connection : "${c.linkName}"\n];`,
  json: JSON.stringify({ url: '<url>', type: 'GET', connection: c.linkName }, null, 2),
});

/** CONNECTION DETAIL — header with the live dot, summary, and the sample call. */
function Detail({ id, onBack }: { id: string; onBack: () => void }) {
  const org = useOrg();
  const toast = useToast();
  const c = useConnections().find((x) => x.id === id);
  const [tab, setTab] = useState('deluge');
  const [owner, setOwner] = useState<Connection | null>(null);
  const [menu, setMenu] = useState(false);
  const [busy, setBusy] = useState(false);
  const more = useRef<HTMLButtonElement>(null);
  if (!c) return null;

  const mayEdit = canModify(c);
  const live = c.health === 'connected';
  const ownerMember = org.members.find((m) => m.id === c.ownerId);
  const code = sample(c);
  const toggle = async () => {
    setBusy(true);
    try {
      await setConnectionHealth(c.id, live ? 'revoked' : 'connected');
      if (live) toast.success(C.revokedToast(c.name));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Stack gap={8}>
      <Inline gap={4} align="center">
        <Button emphasis="tertiary" intent="neutral" icon="chevron-left" label={C.back} onClick={onBack} />
        <Surface tone="default" pad={0} radius="none" className="relative">
          <IconTile icon={iconFor(c.service)} size="lg" />
          <Text as="span" size="body" tone={live ? 'success' : 'disabled'} className="absolute -top-1 -end-1" aria-hidden>●</Text>
        </Surface>
        <Stack gap={0}>
          <Text as="h2" size="heading" weight="medium" className="m-0">{c.name}</Text>
          <Text tone="secondary">{C.createdBy(c.createdBy)}</Text>
        </Stack>
        <Button intent={live ? 'warning' : 'default'} icon={live ? 'x-circle' : 'refresh'} disabled={!mayEdit || busy}
          title={mayEdit ? undefined : C.viewOnly} onClick={() => { void toggle(); }}>
          {live ? C.revoke : C.reconnect}
        </Button>
        <Button ref={more} emphasis="secondary" intent="neutral" icon="more" label={O.more} aria-haspopup="menu" aria-expanded={menu}
          onClick={() => setMenu((v) => !v)} />
        <Menu anchor={more} open={menu} onClose={() => setMenu(false)} label={O.more} align="start"
          entries={[{ id: 'owner', label: C.changeOwner, icon: 'users', disabled: !mayEdit, onSelect: () => setOwner(c) }]} />
      </Inline>
      {!mayEdit && <Banner tone="info">{C.viewOnly}</Banner>}

      <Surface tone="default" pad={0} radius="none" border="divider" className="border-x-0 border-b-0 pt-6">
        <Stack gap={6}>
          <Text size="label" tone="secondary" className="uppercase">{C.summary}</Text>
          <Inline gap={10} align="start" wrap>
            <Stack gap={6} className="flex-1 min-w-0">
              <Field label={C.f.name}><Text>{c.name}</Text></Field>
              <Field label={C.f.link}><Text>{c.linkName}</Text></Field>
              <Field label={C.f.scopes}>
                <Stack gap={1}>{c.scopes.length ? c.scopes.map((s) => <Text key={s}>{s}</Text>) : <Text tone="tertiary">—</Text>}</Stack>
              </Field>
            </Stack>
            <Stack gap={6} className="flex-1 min-w-0">
              <Field label={C.f.service}><Text>{c.service}</Text></Field>
              <Field label={C.f.status}>
                <Inline gap={2} align="center"><StatusDot live={live} label={live ? C.connected : C.revoked} /><Text>{live ? C.connected : C.revoked}</Text></Inline>
              </Field>
              <Field label={C.f.login}><Text>{c.loginUserCredentials ? C.yes : C.no}</Text></Field>
              <Field label={C.f.owner}>
                {ownerMember
                  ? <Inline gap={2} align="center"><Avatar name={ownerMember.name} size="sm" /><Text>{ownerMember.name}</Text></Inline>
                  : <StatusBadge status="overdue">{C.ownerRemoved}</StatusBadge>}
              </Field>
            </Stack>
          </Inline>
        </Stack>
      </Surface>

      <Surface tone="default" pad={0} radius="none" border="divider" className="border-x-0 border-b-0 pt-6">
        <Stack gap={4}>
          <Text size="label" tone="secondary" className="uppercase">{C.sample}</Text>
          <Tabs label="Sample code" value={tab} onChange={setTab} inset="none"
            items={[{ id: 'deluge', label: 'Deluge' }, { id: 'json', label: 'JSON' }]}>
            <Surface tone="sunken" pad={6} radius="none" className="relative">
              <Text as="pre" size="body" className="m-0 font-mono whitespace-pre-wrap">{tab === 'deluge' ? code.deluge : code.json}</Text>
              <Surface tone="default" pad={0} radius="none" className="absolute top-4 end-4">
                <Button emphasis="secondary" intent="neutral" icon="copy" label={C.copy}
                  onClick={() => { void navigator.clipboard?.writeText(tab === 'deluge' ? code.deluge : code.json); toast.info(C.copied); }} />
              </Surface>
            </Surface>
          </Tabs>
        </Stack>
      </Surface>

      <OwnerModal target={owner} onClose={() => setOwner(null)} />
    </Stack>
  );
}

/**
 * One card of the grid, drawn to Figma 1459:1381: a 128 tile (the service mark
 * and its name) above a 70 body (connection name, link name, the status dot).
 * The whole card opens the connection through a transparent button laid over it.
 * A `Button` cannot be the wrapper: it centres its content in a 32px box, so a
 * 200px card overflows it and paints over everything above and below.
 */
function Card({ c, onOpen }: { c: Connection; onOpen: () => void }) {
  const me = useCurrentUser();
  const live = c.health === 'connected';
  const tag = c.ownerId === null ? C.ownerRemoved : !canModify(c, me.id) ? C.viewOnlyBadge : null;
  return (
    <Surface tone="default" pad={0} radius="sm" border="default" className="relative w-conn-card overflow-hidden">
      <Surface tone="sunken" pad={0} radius="none" border="divider" className="relative h-conn-tile border-0 border-b grid place-items-center">
        <Stack gap={3} align="center">
          <IconTile icon={iconFor(c.service)} size="lg" />
          <Text tone={live ? 'secondary' : 'disabled'}>{c.service}</Text>
        </Stack>
        {tag && (
          <Surface tone="default" pad={0} radius="none" className="absolute top-3 start-3">
            <StatusBadge status={c.ownerId === null ? 'overdue' : 'unclassified'}>{tag}</StatusBadge>
          </Surface>
        )}
      </Surface>
      <Inline gap={2} align="start" justify="between" className="px-8 py-6">
        <Stack gap={0} className="min-w-0">
          <Text weight="medium" truncate>{c.name}</Text>
          <Text tone="secondary" truncate>{c.linkName}</Text>
        </Stack>
        <StatusDot live={live} label={live ? C.connected : C.revoked} />
      </Inline>
      <Button emphasis="tertiary" intent="neutral" label={c.name} onClick={onOpen}
        className="absolute inset-0 h-full w-full opacity-0 focus-visible:opacity-100" />
    </Surface>
  );
}

function List({ onOpen, onCreate }: { onOpen: (id: string) => void; onCreate: () => void }) {
  const connections = useConnections();
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [asc, setAsc] = useState(false);
  const ownerless = connections.filter((c) => c.ownerId === null).length;
  const shown = connections
    .filter((c) => `${c.name} ${c.linkName} ${c.service}`.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => (asc ? a.name.localeCompare(b.name) : 0));

  return (
    <Stack gap={6}>
      <Inline gap={4} align="start" justify="between">
        <Stack gap={1} className="min-w-0 flex-1">
          <Text as="h2" size="title" weight="medium" className="m-0">{O.listTitle}</Text>
          <Text size="body-sm" tone="secondary">{O.listIntro}</Text>
        </Stack>
        <Inline gap={2} align="center">
          {searching && <FieldInput value={query} onChange={setQuery} placeholder={O.search} ariaLabel={O.search} />}
          <Button emphasis="secondary" intent="neutral" icon="search" label={O.search} onClick={() => { setSearching((v) => !v); setQuery(''); }} />
          <Button emphasis="secondary" intent="neutral" icon="sort" label={O.sort} onClick={() => setAsc((v) => !v)} />
          <Button onClick={onCreate}>{O.create}</Button>
        </Inline>
      </Inline>
      {ownerless > 0 && <Banner tone="warning">{C.banner(ownerless)}</Banner>}
      <Inline gap={6} align="start" wrap>
        {shown.map((c) => <Card key={c.id} c={c} onOpen={() => onOpen(c.id)} />)}
      </Inline>
      {shown.length === 0 && <Text tone="secondary">{C.empty}</Text>}
    </Stack>
  );
}

/**
 * CONNECTIONS — Zoho Books' full-screen connections space (Figma "Connections |
 * Developer Space"): a title bar with a close control, a rail (Connections →
 * My / System; Services → Default / Custom), and one page in the body — the
 * card grid, a connection's detail, or Create Connection.
 *
 * The rule the pages show: the owner modifies, everyone invited uses. A card
 * you do not own reads "View only"; one whose owner left reads "Owner removed";
 * the owner reassigns from the detail page's menu.
 */
export function ConnectionsOverlay({ view, onView, onClose }: { view: ConnView; onView: (v: ConnView) => void; onClose: () => void }) {
  const connections = useConnections();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const rail = (id: string, label: string, active: boolean, go: () => void, count?: number) => (
    <Button key={id} emphasis="tertiary" intent={active ? 'default' : 'neutral'} onClick={go} aria-current={active ? 'page' : undefined}
      className={active ? 'w-full justify-start px-6 py-5 rounded-md bg-surface-default font-medium' : 'w-full justify-start px-6 py-5 rounded-md'}>
      {label}{count !== undefined ? ` ${count}` : ''}
    </Button>
  );
  const onList = view.page === 'list' || view.page === 'detail';

  return (
    <Surface tone="default" pad={0} radius="none" className="fixed inset-0 z-50 flex flex-col">
      <Inline gap={0} align="center" justify="between" className="px-10 py-6 shrink-0">
        <Text as="h1" size="title" weight="regular" className="m-0">{O.title}</Text>
        <Button emphasis="tertiary" intent="neutral" icon="close" label={O.close} onClick={onClose} />
      </Inline>
      <Inline gap={0} align="stretch" className="flex-1 min-h-0 border-t border-border-divider">
        <Surface tone="canvas" pad={8} radius="none" className="w-rail shrink-0 overflow-y-auto">
          <Stack gap={1}>
            <Text size="caption" tone="tertiary" className="uppercase px-6 pt-4 pb-2">{O.rail.connections}</Text>
            {rail('mine', O.rail.mine, onList, () => onView({ page: 'list' }), connections.length)}
            {rail('system', O.rail.system, view.page === 'system', () => onView({ page: 'system' }))}
            <Text size="caption" tone="tertiary" className="uppercase px-6 pt-10 pb-2">{O.rail.services}</Text>
            {rail('def', O.rail.def, view.page === 'create' && view.kind === 'default', () => onView({ page: 'create', kind: 'default' }))}
            {rail('custom', O.rail.custom, view.page === 'create' && view.kind === 'custom', () => onView({ page: 'create', kind: 'custom' }))}
          </Stack>
        </Surface>
        <Surface tone="default" pad={0} radius="none" className="flex-1 min-w-0 overflow-y-auto">
          <Stack gap={0} className="p-10">
            {view.page === 'list' && <List onOpen={(id) => onView({ page: 'detail', id })} onCreate={() => onView({ page: 'create', kind: 'default' })} />}
            {view.page === 'detail' && <Detail id={view.id} onBack={() => onView({ page: 'list' })} />}
            {view.page === 'create' && (
              <CreateConnection key={view.kind} initialKind={view.kind} onClose={() => onView({ page: 'list' })} onCreated={() => onView({ page: 'list' })} />
            )}
            {view.page === 'system' && <Text tone="secondary">{O.systemEmpty}</Text>}
          </Stack>
        </Surface>
      </Inline>
    </Surface>
  );
}
