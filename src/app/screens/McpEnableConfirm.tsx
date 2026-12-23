import { useState } from 'react';
import { CheckboxGroup, MarkCluster, Modal, Stack, Text } from '@canon';
import { MCP_ENABLE, MCP_PERMISSIONS } from '../data/mcp';
import type { McpPermission } from '../data/mcp';

/**
 * "Enable MCP to Connect Claude" — Books' McpEnableConfirmModal, opened from
 * "Connect Now": switch MCP on for the organization and choose what Claude may
 * do. Read comes with MCP, ticked and locked; the rest stay off until ticked.
 */
export function McpEnableConfirmModal({ onClose, onEnable }: { onClose: () => void; onEnable: (p: McpPermission[]) => void }) {
  const [access, setAccess] = useState<McpPermission[]>(['read']);
  return (
    <Modal
      open
      variant="showcase"
      width="xs"
      title={MCP_ENABLE.title}
      description={MCP_ENABLE.description}
      art={(
        <MarkCluster
          label="Claude, Zia and Cursor"
          marks={[
            { src: '/illustrations/books/mcp/hero-claude.svg' },
            { src: '/illustrations/books/mcp/hero-zia.svg' },
            { src: '/illustrations/books/mcp/hero-cursor.svg' },
          ]}
        />
      )}
      onRequestClose={onClose}
      secondaryAction={{ label: 'Cancel', onSelect: onClose }}
      primaryAction={{ label: MCP_ENABLE.cta, onSelect: () => onEnable(access) }}
    >
      <Stack gap={6}>
        <CheckboxGroup
          label={MCP_ENABLE.legend}
          cards
          options={MCP_PERMISSIONS.map((p) => ({
            value: p.value, label: p.label, description: p.description, tag: p.tag, locked: p.locked,
          }))}
          value={access}
          onChange={(next) => setAccess(next.includes('read') ? next as McpPermission[] : ['read', ...next as McpPermission[]])}
        />
        <Text size="body-sm" tone="tertiary">{MCP_ENABLE.note}</Text>
      </Stack>
    </Modal>
  );
}
