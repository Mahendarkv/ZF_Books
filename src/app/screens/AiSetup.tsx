import { useState } from 'react';
import {
  Button, FieldInput, Inline, Menu, Modal, PreferenceRow, Stack, Text, VendorCard, useToast,
} from '@canon';
import { AI_VENDORS, CLAUDE_AGENT_COPY, SETUP_COPY } from '../data/ai-agents';
import type { AiVendor } from '../data/ai-agents';
import { LEFT_ARROW } from '../data/books-glyphs';

/**
 * SETTINGS → AI INTEGRATION → SETUP, as Books has it (zohobooks_web
 * templates/settings/ai/setup.hbs, controllers/settings/ai/setup.ts,
 * components/settings/ai-integrations/byok-info + byok-key, vendor-item.ts):
 *
 *  · the Zia note (13, #6C718A, 900 wide, 20 under it) and "Connect by bringing
 *    your own key" (Books' h4, 16.9 regular);
 *  · a `VendorCard` per provider — OpenAI, Anthropic, GeminiAI;
 *  · not connected → Setup Now: Books' "Before you proceed" notice, then
 *    "Connect with {provider}" asking for the API key (Connect Now stays off
 *    until a key is typed) — connected, the card shows Active and offers Edit
 *    API Key and Delete (Delete asks first); Anthropic instead offers Configure
 *    Agent and More ▾ (Edit API Key, Delete);
 *  · Configure Agent opens the Claude Agent page (`ClaudeAgentPage`).
 */

const PLATE = 'flex flex-none items-center justify-center box-border h-agents-logo min-w-agents-logo rounded-xlg bg-agents-logo border border-solid border-agents-logo-edge';

export function AiSetup({ onConfigureAgent }: { onConfigureAgent: () => void }) {
  const toast = useToast();
  const [vendors, setVendors] = useState<AiVendor[]>(AI_VENDORS);
  const [info, setInfo] = useState<AiVendor | null>(null);
  const [keyFor, setKeyFor] = useState<AiVendor | null>(null);
  const [key, setKey] = useState('');
  const [remove, setRemove] = useState<AiVendor | null>(null);
  const [menu, setMenu] = useState<{ id: string; anchor: HTMLElement } | null>(null);

  const set = (id: string, enabled: boolean) => setVendors((vs) => vs.map((v) => (v.id === id ? { ...v, enabled } : v)));
  const openKey = (v: AiVendor) => { setKey(''); setKeyFor(v); };
  const menuVendor = menu ? vendors.find((v) => v.id === menu.id) : undefined;

  return (
    <Stack gap={0}>
      <Stack gap={0} className="pb-10 w-agents-card max-w-full text-agents-muted">
        <Text size="body" tone="inherit">{SETUP_COPY.intro}</Text>
      </Stack>
      <Stack gap={0} className="text-text-default">
        <Text as="h4" size="inherit" weight="inherit" tone="inherit" className="m-0 text-zia-intro font-regular">{SETUP_COPY.byok}</Text>
      </Stack>

      <Stack gap={10} className="pt-10">
        {vendors.map((v) => (
          <VendorCard
            key={v.id}
            logo={<img src={v.logo} alt="" className="block size-full" />}
            name={v.name}
            active={v.enabled}
            activeLabel={SETUP_COPY.active}
            description={SETUP_COPY.description(v.name)}
            actions={!v.enabled ? (
              <Button onClick={() => setInfo(v)}>{SETUP_COPY.setupNow}</Button>
            ) : v.id === 'anthropic' ? (
              <>
                <Button onClick={onConfigureAgent}>{SETUP_COPY.configureAgent}</Button>
                <Button
                  emphasis="secondary"
                  aria-haspopup="menu"
                  aria-expanded={menu?.id === v.id}
                  onClick={(e) => setMenu(menu?.id === v.id ? null : { id: v.id, anchor: e.currentTarget })}
                >
                  {SETUP_COPY.more}
                </Button>
              </>
            ) : (
              <>
                <Button emphasis="secondary" onClick={() => openKey(v)}>{SETUP_COPY.editKey}</Button>
                <Button emphasis="secondary" onClick={() => setRemove(v)}>{SETUP_COPY.delete}</Button>
              </>
            )}
          />
        ))}
      </Stack>

      {menu && menuVendor ? (
        <Menu
          anchor={menu.anchor}
          open
          onClose={() => setMenu(null)}
          align="end"
          label={`${menuVendor.name} actions`}
          entries={[
            { id: 'edit', label: SETUP_COPY.editKey, onSelect: () => { setMenu(null); openKey(menuVendor); } },
            { id: 'delete', label: SETUP_COPY.delete, onSelect: () => { setMenu(null); setRemove(menuVendor); } },
          ]}
        />
      ) : null}

      {/*  byok-info: "Before you proceed", the provider's logo beside it. */}
      <Modal
        open={Boolean(info)}
        variant="classic"
        width="lg"
        title={SETUP_COPY.infoTitle}
        onRequestClose={() => setInfo(null)}
        primaryAction={{ label: SETUP_COPY.proceed, onSelect: () => { const v = info; setInfo(null); if (v) openKey(v); } }}
        secondaryAction={{ label: SETUP_COPY.cancel, onSelect: () => setInfo(null) }}
      >
        <Inline gap={10} align="start">
          {info ? (
            <Stack gap={0} className={PLATE}>
              <img src={info.logo} alt="" className="block size-20" />
            </Stack>
          ) : null}
          <Stack gap={5} className="flex-1 min-w-0 text-text-default">
            <Text size="body" tone="inherit">{info ? SETUP_COPY.infoDesc(info.name) : ''}</Text>
            <Text size="body" tone="inherit">{SETUP_COPY.infoData}</Text>
            <Text size="body" tone="inherit">{SETUP_COPY.infoTerms}</Text>
          </Stack>
        </Inline>
      </Modal>

      {/*  byok-key: the API key, required; Connect Now only once one is typed. */}
      <Modal
        open={Boolean(keyFor)}
        variant="classic"
        width="sm"
        title={keyFor ? SETUP_COPY.connectTitle(keyFor.name) : ''}
        onRequestClose={() => setKeyFor(null)}
        primaryAction={{
          label: SETUP_COPY.connectNow,
          disabled: !key.trim(),
          onSelect: () => {
            if (!keyFor) return;
            set(keyFor.id, true);
            toast.success(SETUP_COPY.saved(keyFor.name));
            setKeyFor(null);
          },
        }}
        secondaryAction={{ label: SETUP_COPY.cancel, onSelect: () => setKeyFor(null) }}
      >
        <Stack gap={5}>
          <PreferenceRow label={SETUP_COPY.apiKey} required span="wide">
            {({ labelId }) => (
              <FieldInput value={key} onChange={setKey} placeholder={SETUP_COPY.apiKeyPlaceholder} ariaLabelledby={labelId} required />
            )}
          </PreferenceRow>
          {keyFor ? (
            <Inline>
              <Button emphasis="tertiary" size="sm" onClick={() => window.open(keyFor.helpUrl, '_blank', 'noopener,noreferrer')}>
                {SETUP_COPY.findKey}
              </Button>
            </Inline>
          ) : null}
        </Stack>
      </Modal>

      <Modal
        open={Boolean(remove)}
        variant="confirm"
        width="sm"
        title={SETUP_COPY.deleteConfirm}
        icon={<img src="/illustrations/books/caution.svg" alt="" className="block size-full" />}
        onRequestClose={() => setRemove(null)}
        primaryAction={{
          label: SETUP_COPY.delete,
          onSelect: () => { if (remove) set(remove.id, false); setRemove(null); toast.success(SETUP_COPY.deleted); },
        }}
        secondaryAction={{ label: SETUP_COPY.cancel, onSelect: () => setRemove(null) }}
      >
        <Text size="body">{SETUP_COPY.deleteConfirm}</Text>
      </Modal>
    </Stack>
  );
}

/**
 * CLAUDE AGENT — Books' page behind Setup → Anthropic → Configure Agent
 * (zohobooks_web templates/settings/ai/claude-agent.hbs): a back arrow and
 * "Claude Agent", then — until enabled — the empty state: the Claude mark at 35
 * on a #FAFAFC plate (1px #E9EAF5, radius 16), "Get Started with Claude Agents"
 * (16 / 500), the description (13, #4A4D63, at most 500) and Enable. Enabled, it
 * shows the agent list — empty here: "No agents found."
 */
export function ClaudeAgentPage({ onBack }: { onBack: () => void }) {
  const toast = useToast();
  const [enabled, setEnabled] = useState(false);
  return (
    <Stack gap={0}>
      <Inline gap={2} align="center" className="p-10">
        <Button emphasis="tertiary" intent="neutral" icon={LEFT_ARROW} label={CLAUDE_AGENT_COPY.back} onClick={onBack} />
        <Text as="h3" size="heading" weight="regular">{CLAUDE_AGENT_COPY.title}</Text>
      </Inline>
      {enabled ? (
        <Stack gap={0} align="center" className="pt-20 text-agents-muted">
          <Text size="body" tone="inherit">{CLAUDE_AGENT_COPY.empty}</Text>
        </Stack>
      ) : (
        <Stack gap={0} align="center" className="pt-20">
          <Stack gap={0} className="mb-10 box-border rounded-2xl bg-agents-logo border border-solid border-agents-logo-edge">
            <img src="/illustrations/books/ai/claude-icon.svg" alt="" className="block m-10 size-agents-claude" />
          </Stack>
          <Stack gap={0} className="mb-bs-2 text-agents-title">
            <Text as="h4" size="subheading" weight="medium" tone="inherit">{CLAUDE_AGENT_COPY.setupTitle}</Text>
          </Stack>
          <Stack gap={0} className="max-w-agents-copy text-center text-agents-subtitle">
            <Text size="body" tone="inherit">{CLAUDE_AGENT_COPY.setupDescription}</Text>
          </Stack>
          <Inline className="mt-bs-4">
            <Button onClick={() => { setEnabled(true); toast.success(CLAUDE_AGENT_COPY.enabled); }}>{CLAUDE_AGENT_COPY.enable}</Button>
          </Inline>
        </Stack>
      )}
    </Stack>
  );
}
