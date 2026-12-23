import { Button, Inline, Stack, Surface, Text } from '@canon';
import { OVERVIEW_COPY as C } from '../data/dre';

/**
 * SETTINGS → DEVELOPER DATA → CONNECTIONS — Zoho Books' landing page for
 * connections: what they are, the two kinds, and the way into My Connections.
 * "New Connection" lives in the shell's header band, not here.
 */

function Block({ title, body, action, onAction }: { title: string; body: string; action: string; onAction: () => void }) {
  return (
    <Surface pad={10} radius="card" border="default" tone="sunken" className="flex-1 min-w-0">
      <Stack gap={6}>
        <Text as="h2" size="heading" weight="medium" className="m-0">{title}</Text>
        <Text tone="secondary">{body}</Text>
        <Inline gap={0}>
          <Button emphasis="tertiary" iconRight="chevron-right" onClick={onAction}>{action}</Button>
        </Inline>
      </Stack>
    </Surface>
  );
}

export function ConnectionsOverview({ onViewMine, onViewDefault, onViewCustom }: {
  onViewMine: () => void; onViewDefault: () => void; onViewCustom: () => void;
}) {
  return (
    <Stack gap={10}>
      <Block title={C.whatTitle} body={C.whatBody} action={C.viewMine} onAction={onViewMine} />
      <Text as="h2" size="heading" weight="medium" className="m-0">{C.typesTitle}</Text>
      <Inline gap={8} align="stretch" wrap>
        <Block title={C.preTitle} body={C.preBody} action={C.viewAll} onAction={onViewDefault} />
        <Block title={C.customTitle} body={C.customBody} action={C.viewAll} onAction={onViewCustom} />
      </Inline>
      <Text tone="secondary"><Text as="span" weight="medium">NOTE: </Text>{C.note}</Text>
    </Stack>
  );
}
