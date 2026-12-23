import { useState } from 'react';
import {
  Button, Divider, FormFooter, Inline, Progress, Select, SettingsMatrix, Stack, Text, Toggle,
  Tabs, useToast,
} from '@canon';
import { AI_FEATURES, AI_MODELS, USAGE_DANGER_AT } from '../data/ai-features';
import type { AiFeature } from '../data/ai-features';
import { AiAgents } from './AiAgents';
import { AiSetup, ClaudeAgentPage } from './AiSetup';
import { McpAccessCard, McpClientActions, McpClientTab, McpDialogs } from './AiMcp';
import { useMcpState } from './useMcpState';
import { ARROW, USER_HOLLOW } from '../data/books-glyphs';
import type { McpState } from './useMcpState';

/**
 * SETTINGS → AI INTEGRATION. Figma 313:27685.
 *
 * The first real settings configuration page — every other level 1 destination
 * is still the shell's placeholder.
 *
 * ── A TITLE, THEN BOOKS' 13px SUB-TABS ──────────────────────────────────────
 * The zoho_mcp branch of Books gives this page an "AI Integration" header with
 * the tab strip under it (settings/ai.hbs), and its tabs are the base 13px
 * `.nav-tabs-dashed` — so the strip is `size="sm" labels="quiet"`, not the
 * 18px strip the earlier Figma drew when the page had no title.
 *
 * The shell is asked for `body="bleed"`, so the strip's rule reaches the
 * panel's edges. The page then owns the padding under it — which is why every
 * panel below carries `px-10 pt-10` rather than inheriting the shell's inset.
 */

/*  THE TABS, IN BOOKS' ORDER — Features, MCP Client, AI Agents, Setup
    (zohobooks_web app/templates/settings/ai.hbs). Features leads because it is
    what most people come here to change; Setup, bring-your-own-key, is last.
    MCP state lives here, above the tabs, because the same switch is reached
    from Features (the card) and from MCP Client (the empty state). */
const TABS = [
  { id: 'features', label: 'Features' },
  { id: 'mcp', label: 'MCP Client' },
  { id: 'agents', label: 'AI Agents' },
  { id: 'setup', label: 'Setup' },
];

export function AiIntegration({ initialTab = 'features', mcp: shared }: { initialTab?: string; mcp?: McpState } = {}) {
  const [tab, setTab] = useState(initialTab);
  //  The app shares one MCP state between Home (the Claude banner can switch
  //  MCP on) and this page; a page rendered on its own keeps its own.
  const own = useMcpState();
  const mcp = shared ?? own;
  //  Setup → Anthropic → Configure Agent opens Books' Claude Agent page, which
  //  replaces the whole AI Integration page (no tabs), as its own route does.
  const [claudeAgent, setClaudeAgent] = useState(false);

  if (claudeAgent) {
    return <ClaudeAgentPage onBack={() => { setClaudeAgent(false); setTab('setup'); }} />;
  }

  return (
    <Stack gap={0}>
      {/*  The zoho_mcp branch gives the page a title again (settings/ai.hbs:
           `.header` with "AI Integration" and a top-menu slot), with the 13px
           sub-tabs under it. "See API Usage" and "Disable MCP Access" sit in
           that slot while MCP is on, on the MCP Client tab. */}
      <Inline align="center" justify="between" gap={8} className="px-10 pt-10 pb-6">
        <Text as="h1" size="heading" weight="medium">AI Integration</Text>
        {tab === 'mcp' && mcp.enabled ? <McpClientActions mcp={mcp} /> : null}
      </Inline>
    <Tabs
      size="sm"
      labels="quiet"
      label="AI Integration"
      items={TABS}
      value={tab}
      onChange={setTab}
      //  `bleed`: the rule runs the panel's full width while the first tab and
      //  everything under it sit at 20.
      inset="bleed"
    >
      {tab === 'mcp' ? (
        <McpClientTab mcp={mcp} />
      ) : tab === 'setup' ? (
        //  Books' Setup tab (settings/ai/setup.hbs) — bring your own key.
        <AiSetup onConfigureAgent={() => setClaudeAgent(true)} />
      ) : tab === 'agents' ? (
        <AiAgents />
      ) : (
        //  Books' Features tab: MCP access first, a rule, then the AI features.
        <Stack gap={12}>
          <McpAccessCard mcp={mcp} />
          <Divider />
          <Preferences />
        </Stack>
      )}
      <McpDialogs mcp={mcp} />
    </Tabs>
    </Stack>
  );
}


/**
 * THE PREFERENCES TAB. Figma 284:880, plus the merge it does not yet draw.
 *
 * The mock has an ASSISTANT select and a MODEL select side by side, which lets
 * a user pick a pair that does not exist — Zia with GPT 4.0. Merged into one
 * list of real pairs, that becomes unrepresentable rather than merely
 * discouraged, which is the whole reason for the change.
 */
function Preferences() {
  const [features, setFeatures] = useState(AI_FEATURES);
  const toast = useToast();

  const set = (id: string, patch: Partial<AiFeature>) =>
    setFeatures((fs) => fs.map((f) => (f.id === id ? { ...f, ...patch } : f)));

  return (
    <Stack gap={10}>
      <Text size="body" tone="secondary" className="block max-w-integration-card">
        Zia already works across your Zoho Finance products for various features, however
        for few feature you could choose your vendor and model for your choice, which are
        listed below
      </Text>

      <SettingsMatrix
        //  50 of trailing gutter, on top of the panel's own 20 — the table was
        //  running to the content edge and the status column's switches sat
        //  hard against it. `me-*`, not `pe-*`: padding would widen the card
        //  and push the gap inside the border, leaving the rule where it was.
        className="me-matrix-end"
        label="AI feature preferences"
        columns={[
          { id: 'model', header: 'AI Assistant + Model' },
          { id: 'usage', header: 'Usage Limits' },
          { id: 'status', header: 'Status' },
        ]}
        rows={features.map((f) => {
          const pct = Math.round((f.used / f.limit) * 100);
          const model = AI_MODELS.find((m) => m.value === f.model);
          return {
            id: f.id,
            title: f.title,
            description: f.description,
            note: f.note ? (
              <>
                {/*  `user`, singular — the glyph supplied for this strip, and a
                     different drawing from the roster's `users`, which is its
                     own export and already has geometry. `xs` (12) because the
                     art is 11x12 and `caret` (7.5) would crop it.

                     `default`, not `subtle`. The mock paints it #58627F, which
                     is 17 from `icon/default` and 93 from `icon/subtle` — and
                     the tone map labels `subtle` 2.85:1, "decorative only".
                     This glyph is the only thing marking the strip as being
                     about people, so it is identifying, not decorative. */}
                {/*  Books' `user-hollow`, 13px in Bootstrap's blue-700 (preferences.hbs:80). */}
                <Stack gap={0} className="flex-none size-books-13 text-homehead-note-glyph">{USER_HOLLOW}</Stack>
                <Text size="body-sm">
                  This feature is enabled for{' '}
                  {/*  The COUNT is the only emphasised thing in the sentence,
                       which is what the mock bolds — the number is what the
                       reader came for. */}
                  <Text as="span" size="body-sm" weight="semibold">{f.note.users}</Text>
                  {' '}users.
                </Text>
                {/*  `Button emphasis="tertiary"` — the text button we added for
                     exactly this: transparent, `primary/text`, underlined on
                     hover and focus. A hand-rolled <button> here would be the
                     styled bare markup rule 4 forbids, and it would re-solve
                     focus and hover worse than the component already does.

                     A button and not a link: it opens a configuration surface,
                     which is a state change, not a destination with a URL. */}
                <Button
                  emphasis="tertiary"
                  size="sm"
                  //  Books' `arrow`, 10px (preferences.hbs:85).
                  iconRight={<Stack gap={0} className="size-5 text-homehead-note-glyph">{ARROW}</Stack>}
                  onClick={() => undefined}
                  className="flex-none"
                >
                  Configure
                </Button>
              </>
            ) : undefined,
            cells: {
              model: (
                <>
                  <Select
                    options={AI_MODELS}
                    value={f.model}
                    onChange={(v) => set(f.id, { model: v })}
                    disabled={f.locked}
                    ariaLabel={`Model for ${f.title}`}
                  />
                  {/*  The blurb follows the CHOSEN model, so it changes with the
                       select rather than describing the feature. It is the one
                       thing the merged control gains over two separate ones. */}
                  {model ? (
                    <Text size="body-sm" tone="tertiary">{model.blurb}</Text>
                  ) : null}
                </>
              ),
              usage: (
                <>
                  {/*  THE COUNT LEFT, THE PERCENTAGE RIGHT, both above the bar.
                       `justify="between"` rather than a spacer, so the two ends
                       are pinned to the cell's edges and the percentage lines
                       up with the bar's right end beneath it — which is the
                       whole point of putting it there rather than beside the
                       count. */}
                  <Inline gap={4} align="center" justify="between">
                    <Text size="body-sm">
                      {f.used.toLocaleString()} / {f.limit.toLocaleString()} requests
                    </Text>
                    {/*  `tabular-nums` so 24%, 43% and 100% are the same width.
                         Five right-aligned percentages whose digits disagree in
                         width read as misaligned against the bars below. */}
                    <Text size="body-sm" tone="tertiary" className="flex-none tabular-nums">
                      ({pct}%)
                    </Text>
                  </Inline>
                  {/*  `flex-none` because `Progress` ships `flex-1`, documented
                       as "the room a flex ROW has left". This is a column, so
                       that grow factor would apply to HEIGHT and stretch the
                       8px bar; `flex-none` hands `h-2` back, and the cell's
                       default `stretch` gives it the full width. */}
                  <Progress
                    className="flex-none"
                    value={pct}
                    tone={pct >= USAGE_DANGER_AT ? 'danger' : 'success'}
                    label={`${f.used.toLocaleString()} of ${f.limit.toLocaleString()} requests used`}
                  />
                </>
              ),
              status: (
                <Inline gap={4} align="center">
                  <Text size="body-sm" tone="secondary">
                    {f.enabled ? 'Enabled' : 'Disabled'}
                  </Text>
                  {/*  `labelHidden`: the state is already written to the left of
                       the switch, and rendering the label too printed it twice
                       in different words — "Enabled" beside "Ask Zia enabled".
                       The label stays in the DOM as `sr-only`, because a switch
                       with no accessible name announces as "switch". */}
                  <Toggle
                    checked={f.enabled}
                    onCheckedChange={(v) => set(f.id, { enabled: v })}
                    label={`${f.title} enabled`}
                    labelHidden
                  />
                </Inline>
              ),
            },
          };
        })}
      />

      {/*  Books' `.btn-toolbar.fixed-actions` (settings/ai/preferences.hbs):
           pinned under the page, Save then Cancel. Books' Save toasts the
           server's own message; this is a stand-in for it. */}
      <FormFooter>
        <Button onClick={() => toast.success('AI preferences have been saved.')}>Save</Button>
        <Button emphasis="secondary" onClick={() => setFeatures(AI_FEATURES)}>Cancel</Button>
      </FormFooter>
    </Stack>
  );
}
