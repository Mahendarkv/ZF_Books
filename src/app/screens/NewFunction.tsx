import { useState } from 'react';
import { Banner, Button, ComboSelect, FieldInput, Inline, Modal, PreferenceRow, Stack, StatusBadge, Surface, Text, Textarea, useToast } from '@canon';
import { FUNCTION_COPY as C } from '../data/dre';
import { useConnections, useOrg } from './useDre';

/**
 * SETTINGS → AUTOMATION → WORKFLOW ACTIONS → NEW FUNCTION — the Deluge script
 * page. The DRE hook is the "Connections" link above the editor: it lists the
 * org's connections and inserts a call to the chosen one, and it refuses a
 * connection whose owner was removed, because that call would fail at run time.
 */
export function NewFunction({ onClose, onOpenUsage }: { onClose: () => void; onOpenUsage: () => void }) {
  const toast = useToast();
  const org = useOrg();
  const connections = useConnections();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [module, setModule] = useState('quote');
  const [language, setLanguage] = useState('deluge');
  const [code, setCode] = useState('/*\nThis is a sample function. Uncomment to execute or make changes to this function.\nestimateID = estimate.get("estimate_id");\n*/');
  const [pickOpen, setPickOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const signature = `void ${name.trim() || 'functionName'}( Map estimate , Map organization , Map user ) {`;
  const insert = (snippet: string) => setCode((c) => `${c}${c.endsWith('\n') || !c ? '' : '\n'}${snippet.replace(/\\n/g, '\n')}\n`);
  const lines = code.split('\n').length;

  const save = () => {
    if (!name.trim()) { setError(C.nameRequired); return; }
    setError(null);
    toast.success(C.saved);
  };

  return (
    <Stack gap={8}>
      {error && <Banner tone="danger" onDismiss={() => setError(null)}>{error}</Banner>}

      <Stack gap={6}>
        <PreferenceRow label={C.name} required htmlFor="fn-name">
          <FieldInput id="fn-name" value={name} onChange={setName} invalid={Boolean(error)} required />
        </PreferenceRow>
        <PreferenceRow label={C.description} htmlFor="fn-desc">
          <FieldInput id="fn-desc" multiline rows={3} value={description} onChange={setDescription} />
        </PreferenceRow>
        <PreferenceRow label={C.module} required>
          {({ labelId }) => (
            <ComboSelect ariaLabelledby={labelId} value={module} onChange={setModule} required
              options={[{ value: 'quote', label: 'Quote' }, { value: 'invoice', label: 'Invoice' }, { value: 'bill', label: 'Bill' }]} />
          )}
        </PreferenceRow>
        <PreferenceRow label={C.language} required>
          {({ labelId }) => (
            <ComboSelect ariaLabelledby={labelId} value={language} onChange={setLanguage} required
              options={[{ value: 'deluge', label: 'Deluge' }]} />
          )}
        </PreferenceRow>
      </Stack>

      <Inline gap={4} align="center" justify="between" wrap>
        <Text>{C.hint}</Text>
        <Inline gap={2}>
          <Button emphasis="tertiary">{C.links.status}</Button>
          <Button emphasis="tertiary" onClick={onOpenUsage}>{C.links.usage}</Button>
          <Button emphasis="tertiary" icon="configure" onClick={() => setPickOpen(true)}>{C.links.connections}</Button>
        </Inline>
      </Inline>

      <Surface pad={0} radius="card" border="default" className="overflow-hidden">
        <Stack gap={0}>
          <Surface tone="sunken" pad={4} radius="none" className="font-mono">
            <Text size="body" className="font-mono">{signature}</Text>
          </Surface>
          <Inline gap={0} align="stretch">
            <Surface tone="sunken" pad={4} radius="none" className="w-modal-xs shrink-0">
              <Stack gap={4}>
                {C.palette.map((g) => (
                  <Stack key={g.group} gap={2}>
                    <Text size="overline" tone="tertiary">{g.group}</Text>
                    {g.items.map((it) => (
                      <Button key={it.label} emphasis="secondary" intent="neutral" size="sm" className="justify-start" onClick={() => insert(it.code)}>
                        {it.label}
                      </Button>
                    ))}
                  </Stack>
                ))}
              </Stack>
            </Surface>
            <Inline gap={0} align="start" grow className="min-w-0">
              <Stack gap={0} className="p-4 text-end select-none" aria-hidden>
                {Array.from({ length: lines }, (_, i) => <Text key={i} size="body-sm" tone="tertiary" className="font-mono">{i + 1}</Text>)}
              </Stack>
              <Textarea
                aria-label="Function script"
                rows={18}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                spellCheck={false}
                className="font-mono flex-1 min-w-0"
              />
            </Inline>
          </Inline>
        </Stack>
      </Surface>

      <Inline gap={4}>
        <Button onClick={save}>{C.save}</Button>
        <Button emphasis="secondary" intent="neutral" onClick={onClose}>{C.cancel}</Button>
      </Inline>

      <Modal open={pickOpen} title={C.connModalTitle} width="sm" onRequestClose={() => setPickOpen(false)}
        secondaryAction={{ label: C.cancel, onSelect: () => setPickOpen(false) }}>
        <Stack gap={4}>
          <Text tone="secondary">{C.connModalBody}</Text>
          {connections.map((c) => {
            const owner = org.members.find((m) => m.id === c.ownerId);
            return (
              <Inline key={c.id} gap={4} align="center" justify="between">
                <Stack gap={0}>
                  <Text weight="medium">{c.name}</Text>
                  <Text size="caption" tone="tertiary">{owner ? owner.name : C.connNoOwner}</Text>
                </Stack>
                {owner ? (
                  <Button size="sm" emphasis="secondary" onClick={() => {
                    insert(`response = invokeurl\n[\n  url: "https://api.example.com"\n  type: GET\n  connection: "${c.name.toLowerCase().replace(/[^a-z0-9]+/g, '_')}"\n];`);
                    toast.info(C.connInserted(c.name));
                    setPickOpen(false);
                  }}>Insert</Button>
                ) : <StatusBadge status="overdue">Owner removed</StatusBadge>}
              </Inline>
            );
          })}
        </Stack>
      </Modal>
    </Stack>
  );
}
