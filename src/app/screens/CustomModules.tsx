import {
  Table, Text,
} from '@canon';
import type { TableColumn } from '@canon';
import { CUSTOM_MODULES } from '../data/custom-modules';
import type { CustomModule } from '../data/custom-modules';

/**
 * CUSTOM MODULES — the level 1 body for Settings' Module Settings > Custom
 * Modules > Overview. The title and the Create Module action live in
 * `SettingsShell`'s own header slot, not here — see `Settings.tsx`.
 */
export function CustomModules() {
  const columns: TableColumn<CustomModule>[] = [
    {
      id: 'name', header: 'Module Name',
      cell: (m) => <Text as="a" href="#" tone="link" weight="medium">{m.name}</Text>,
    },
    {
      id: 'pluralName', header: 'Plural Name',
      cell: (m) => <Text as="span" tone="secondary">{m.pluralName}</Text>,
    },
    {
      id: 'description', header: 'Description',
      cell: (m) => <Text as="span" tone="secondary">{m.description}</Text>,
    },
  ];

  return (
    <Table
      caption={`Custom Modules — ${CUSTOM_MODULES.length} records`}
      columns={columns}
      rows={CUSTOM_MODULES}
      rowKey={(m) => m.id}
      placement="card"
    />
  );
}
