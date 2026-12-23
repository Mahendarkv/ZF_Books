import { useState } from 'react';
import { Button, FieldInput, IconTile, Inline, ComboSelect, PreferenceRow, Stack, Surface, Tabs, Text, useToast } from '@canon';
import { CREATE_COPY as C, SERVICES } from '../data/dre';
import type { Service, ServiceKind } from '../data/dre';
import { createConnection, useCurrentUser, useOrg } from './useDre';

/**
 * CREATE CONNECTION — Zoho Books' two-step page: pick a service, then give the
 * connection its details. The DRE addition is the Owner field in step 2: the
 * connection is created to run as a named org member, so that when the member
 * leaves, Connections can show who it used to belong to and offer a reassign.
 */
export function CreateConnection({ initialKind = 'default', onClose, onCreated }: {
  initialKind?: ServiceKind; onClose: () => void; onCreated: () => void;
}) {
  const org = useOrg();
  const me = useCurrentUser();
  const toast = useToast();
  const [kind, setKind] = useState<ServiceKind>(initialKind);
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [asc, setAsc] = useState(false);
  const [service, setService] = useState<Service | null>(null);
  const [name, setName] = useState('');
  const [ownerId, setOwnerId] = useState(me.id);
  const [busy, setBusy] = useState(false);

  const shown = SERVICES
    .filter((s) => s.kind === kind && s.name.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => (asc ? a.name.localeCompare(b.name) : 0));

  const pick = (s: Service) => { setService(s); setName((n) => n || `${s.name} Connection`); };
  const ready = Boolean(service && name.trim() && ownerId) && !busy;

  const create = async () => {
    if (!service) return;
    setBusy(true);
    try {
      const conn = await createConnection(name.trim(), service.name, ownerId);
      toast.success(C.created(conn.name));
      onCreated();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  const grid = (
    <Stack gap={4} className="p-10">
      <Inline gap={4} align="center" justify="end">
        {searching && (
          <FieldInput value={query} onChange={setQuery} placeholder={C.search} ariaLabel={C.search} />
        )}
        <Button emphasis="tertiary" intent="neutral" icon="search" label={C.search} onClick={() => { setSearching((v) => !v); setQuery(''); }} />
        <Button emphasis="tertiary" intent="neutral" icon="sort" label={C.sortLabel} onClick={() => setAsc((v) => !v)} />
      </Inline>
      <Inline gap={4} wrap>
        {shown.map((s) => (
          <Button
            key={s.id}
            emphasis="secondary"
            intent="neutral"
            aria-pressed={service?.id === s.id}
            className={service?.id === s.id ? 'w-modal-xs justify-start border-primary-default' : 'w-modal-xs justify-start'}
            icon={<IconTile icon={s.icon} size="md" />}
            onClick={() => pick(s)}
          >
            <Stack gap={0} align="start">
              <Text size="overline" tone="tertiary">{C.serviceName}</Text>
              <Text weight="medium">{s.name}</Text>
            </Stack>
          </Button>
        ))}
      </Inline>
    </Stack>
  );

  return (
    <Stack gap={8}>
      <Stack gap={1}>
        <Inline gap={2} align="center">
          <Button emphasis="tertiary" intent="neutral" icon="chevron-left" label="Back" onClick={onClose} />
          <Text as="h1" size="title" weight="medium" className="m-0">{C.title}</Text>
        </Inline>
        <Text tone="secondary">{C.intro}</Text>
      </Stack>

      <Surface pad={0} radius="card" border="default" className="overflow-hidden">
        <Stack gap={0}>
          <Text as="h2" size="body-lg" weight="medium" className="m-0 p-10">{C.step1}</Text>
          <Tabs
            label="Service type"
            value={kind}
            onChange={(next) => { setKind(next as ServiceKind); setService(null); }}
            items={[{ id: 'default', label: C.rail.def }, { id: 'custom', label: C.rail.custom }]}
          >
            {grid}
          </Tabs>
        </Stack>
      </Surface>

      <Surface pad={10} radius="card" border="default">
        <Stack gap={6}>
          <Text as="h2" size="body-lg" weight="medium" className="m-0">{C.step2}</Text>
          {service ? (
            <>
              <PreferenceRow label={C.serviceName} htmlFor="conn-service">
                <FieldInput id="conn-service" value={service.name} onChange={() => undefined} disabled />
              </PreferenceRow>
              <PreferenceRow label={C.connName} required htmlFor="conn-name">
                <FieldInput id="conn-name" value={name} onChange={setName} required />
              </PreferenceRow>
              <PreferenceRow label={C.owner} help={C.ownerHelp} required>
                {({ labelId }) => (
                  <ComboSelect
                    ariaLabelledby={labelId}
                    options={org.members.map((m) => ({ value: m.id, label: `${m.name} (${m.email})` }))}
                    value={ownerId}
                    onChange={setOwnerId}
                    required
                  />
                )}
              </PreferenceRow>
            </>
          ) : <Text tone="secondary">{C.pickFirst}</Text>}
        </Stack>
      </Surface>

      <Inline gap={4}>
        <Button disabled={!ready} onClick={() => { void create(); }}>{C.create}</Button>
        <Button emphasis="secondary" intent="neutral" onClick={onClose}>{C.cancel}</Button>
      </Inline>
    </Stack>
  );
}
