import { useState } from 'react';
import type { McpPermission } from '../data/mcp';

/**
 * MCP's state for Settings → AI Integration: whether it is on, what it grants,
 * and which of its dialogs is open. Held above the tabs, because the same
 * switch is reached from Features (the card) and MCP Client (the empty state).
 */

/**
 * `confirm` — Home's "Enable MCP to Connect Claude" dialog, which the Features
 * card's switch opens too (Books' mcp-access-card). `enable` — Settings'
 * "Enabling MCP Connection", from the MCP Client tab's empty state.
 */
export type McpDialog = 'confirm' | 'enable' | 'edit' | 'disable' | null;

export interface McpState {
  enabled: boolean;
  permissions: McpPermission[];
  dialog: McpDialog;
  open: (d: Exclude<McpDialog, null>) => void;
  close: () => void;
  enable: (permissions: McpPermission[]) => void;
  update: (permissions: McpPermission[]) => void;
  disable: () => void;
}

export function useMcpState(): McpState {
  const [enabled, setEnabled] = useState(false);
  const [permissions, setPermissions] = useState<McpPermission[]>(['read']);
  const [dialog, setDialog] = useState<McpDialog>(null);
  return {
    enabled, permissions, dialog,
    open: setDialog,
    close: () => setDialog(null),
    enable: (p) => { setPermissions(p); setEnabled(true); setDialog(null); },
    update: (p) => { setPermissions(p); setDialog(null); },
    disable: () => { setEnabled(false); setPermissions(['read']); setDialog(null); },
  };
}
