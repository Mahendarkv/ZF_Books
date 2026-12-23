import { useState } from 'react';
import { Button, Inline, SettingsBar, SettingsPage, SettingsShell, Text, ToastProvider } from '@canon';
import type { SettingsLink } from '@canon';
import { BOOKS_MARK } from '../data/books-marks';
import { OVERVIEW_COPY } from '../data/dre';
import { SETTINGS_SECTIONS } from '../data/settings';
import { ConnectionsOverlay } from './DreConnections';
import type { ConnView } from './DreConnections';
import { ConnectionsOverview } from './ConnectionsOverview';
import { DelugeSettings } from './DelugeSettings';
import { NewFunction } from './NewFunction';

const ORG_NAME = 'Dunder Mifflin pvt Ltd';

function findLink(id: string): SettingsLink | null {
  for (const s of SETTINGS_SECTIONS) for (const c of s.cards) for (const g of c.groups) {
    const hit = g.links.find((l) => l.id === id);
    if (hit) return hit;
  }
  return null;
}

/**
 * Zoho Books' settings surface, carrying the DRE hooks. Same two levels as the
 * canon's settings screen: the directory, then a page behind the rail. The
 * pages that exist are Connections (its overview here; My Connections, detail
 * and Create open in the full-screen Connections space), Deluge Settings, and
 * Workflow Actions (New Function). Every other link says it is not built.
 */
function Settings() {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState<SettingsLink | null>(() => findLink('deluge-settings'));
  const [space, setSpace] = useState<ConnView | null>(null);
  const [fnOpen, setFnOpen] = useState(false);

  const go = (l: SettingsLink) => { setActive(l); setFnOpen(false); };

  if (!active) {
    return (
      <SettingsBar title="All Settings" mark={BOOKS_MARK} org={ORG_NAME} onSearch={setQuery} onClose={() => undefined}>
        <SettingsPage sections={SETTINGS_SECTIONS} query={query} onNavigate={go} />
      </SettingsBar>
    );
  }

  const isConnections = active.id === 'connections';
  const isActions = active.id === 'workflow-actions';
  const isDeluge = active.id === 'deluge-settings';

  const title = <Text as="h1" size="heading" weight="medium">{isActions && fnOpen ? 'New Function' : active.label}</Text>;
  const header = isConnections ? (
    <Inline align="center" justify="between" grow>
      {title}
      <Button icon="plus" onClick={() => setSpace({ page: 'create', kind: 'default' })}>{OVERVIEW_COPY.newConnection}</Button>
    </Inline>
  ) : isActions && !fnOpen ? (
    <Inline align="center" justify="between" grow>
      {title}
      <Button icon="plus" onClick={() => setFnOpen(true)}>New Function</Button>
    </Inline>
  ) : title;

  let body;
  if (isDeluge) body = <DelugeSettings />;
  else if (isConnections) {
    body = (
      <ConnectionsOverview
        onViewMine={() => setSpace({ page: 'list' })}
        onViewDefault={() => setSpace({ page: 'create', kind: 'default' })}
        onViewCustom={() => setSpace({ page: 'create', kind: 'custom' })}
      />
    );
  } else if (isActions && fnOpen) {
    body = <NewFunction onClose={() => setFnOpen(false)} onOpenUsage={() => { const l = findLink('deluge-settings'); if (l) go(l); }} />;
  } else body = <Text tone="secondary">The configuration page for {active.label} has not been built yet.</Text>;

  return (
    <>
      <SettingsShell
        sections={SETTINGS_SECTIONS}
        currentId={active.id}
        onNavigate={go}
        mark={BOOKS_MARK}
        title="All Settings"
        org={ORG_NAME}
        onBack={() => setActive(null)}
        onClose={() => setActive(null)}
        header={header}
        body="inset"
      >
        {body}
      </SettingsShell>
      {space && <ConnectionsOverlay view={space} onView={setSpace} onClose={() => setSpace(null)} />}
    </>
  );
}

export function DreSettings() {
  return (
    <ToastProvider>
      <Settings />
    </ToastProvider>
  );
}
