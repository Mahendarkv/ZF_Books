import { useMemo, useState } from 'react';
import {
  Button, Divider, Inline, InputField, OptionCardGroup, Stack, Surface, Text,
} from '@canon';
import type { OptionCardItem } from '@canon';
import { AIS_PROVIDER, BANKS } from '../data/banks';

/**
 * THE BANKING STEP'S INLINE FLOW — the expanded body of the first checklist card.
 *
 * ── WHY THIS STEP IS EXPANDED AND THE OTHER THREE ARE NOT ────────────────────
 * Every other step sends the user to a page that already exists, so its card is
 * a title and a link. This one has nowhere to send them: connecting a bank is a
 * short, self-contained choice, and bouncing to a settings page and back to tick
 * a checklist is more navigation than the task is worth.
 *
 * So the card IS the flow, and it collapses when the step completes — the
 * checklist shows one thing to do next rather than four things to read.
 *
 * ── THE TWO PICKERS ARE ONE CONTROL ──────────────────────────────────────────
 * `OptionCardGroup` at both densities: `stacked` for the two ways in, `grid` for
 * the bank tiles. Both are radio groups, which is what makes the tile grid
 * keyboard-operable — seven `<button>`s would be seven tab stops and none of
 * them would be "3 of 7".
 */
export interface BankConnectStepProps {
  /** Connecting IS completing the step, so the card collapses on success. */
  onConnect: () => void;
}

const MODES: OptionCardItem[] = [
  {
    value: 'connect',
    title: 'Connect your bank',
    description: 'Securely link your bank or credit card to fetch transactions automatically.',
  },
  {
    value: 'manual',
    title: 'Add bank manually',
    description: 'Enter your bank or credit card details yourself and import statements later.',
    icon: 'bank',
  },
];

export function BankConnectStep({ onConnect }: BankConnectStepProps) {
  const [mode, setMode] = useState('connect');
  const [query, setQuery] = useState('');
  const [bankId, setBankId] = useState('');

  //  Case-insensitive substring on the name, which is all a seven-item list
  //  needs. The provider's real search is server-side over thousands.
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? BANKS.filter((b) => b.name.toLowerCase().includes(q)) : BANKS;
  }, [query]);

  const tiles: OptionCardItem[] = matches.map((b) => ({
    value: b.id,
    title: b.name,
    icon: 'bank',
  }));

  const selected = BANKS.find((b) => b.id === bankId);

  return (
    <Stack gap={8}>
      <OptionCardGroup
        label="How would you like to add your bank?"
        //  The question is already the card's own title, so asking it again
        //  above the options would be the same sentence twice. Hidden, not
        //  removed: the legend is what a screen reader reads as the question.
        hideLabel
        layout="columns"
        options={MODES}
        value={mode}
        onChange={setMode}
      />

      {mode === 'connect' ? (
        <Surface tone="default" pad={10} radius="lg" border="default">
          <Stack gap={8}>
            <Stack gap={4}>
              <InputField
                icon="search"
                placeholder="Search"
                aria-label="Search for your bank"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              {/*  WHO IS READING THE ACCOUNT, named before the user picks one.
                   Open banking hands the connection to a third party, and that
                   is a consent question rather than a footnote — which is why
                   it sits under the field and not at the foot of the card. */}
              <Text size="body-sm" tone="secondary">
                Account information services provided by{' '}
                <Text as="a" href={AIS_PROVIDER.href} tone="link" size="body-sm">
                  {AIS_PROVIDER.name}
                </Text>
                .
              </Text>
            </Stack>

            <OptionCardGroup
              label="Choose your bank"
              hideLabel
              layout="grid"
              options={tiles}
              value={bankId}
              onChange={setBankId}
              //  A grid that renders nothing reads as a broken panel rather
              //  than as a search with no results.
              empty={<Text tone="secondary">No bank matches “{query.trim()}”.</Text>}
            />

            {selected ? (
              <>
                <Divider />
                <Inline align="center" justify="between" gap={5}>
                  <Stack gap={1} className="min-w-0">
                    <Text size="body-sm" tone="secondary">Selected bank</Text>
                    <Text weight="medium" className="block">{selected.name}</Text>
                  </Stack>
                  {/*  Change CLEARS the selection rather than scrolling
                       anywhere: the grid is still on screen above, so the only
                       thing "change" can usefully mean here is "not that one". */}
                  <Button emphasis="tertiary" onClick={() => setBankId('')}>Change</Button>
                </Inline>
              </>
            ) : null}
          </Stack>
        </Surface>
      ) : (
        //  The manual form is not built. Stated rather than mocked — the same
        //  choice Settings' Placeholder makes, for the same reason: a panel that
        //  looks finished is how a gap stops being tracked.
        <Surface tone="sunken" pad={10} radius="lg" border="default">
          <Text tone="secondary">
            The manual bank form has not been built yet. Choose “Connect your bank”
            to link an account through {AIS_PROVIDER.name}.
          </Text>
        </Surface>
      )}

      <Inline gap={12} align="center" wrap>
        {/*  Disabled until a bank is chosen, because there is nothing to connect
             to. Not hidden — a button that appears on selection moves the two
             beside it and reads as the page changing under the user. */}
        <Button
          emphasis="primary"
          size="lg"
          disabled={mode !== 'connect' || !selected}
          onClick={onConnect}
        >
          Connect
        </Button>
      </Inline>
    </Stack>
  );
}
