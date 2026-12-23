import { useState } from 'react';
import { Stack, Surface, Table, Tabs, Text } from '@canon';
import type { TableColumn } from '@canon';
import { DRE_COPY, USAGE_ROWS } from '../data/dre';

import { DelugeConsole } from './DelugeConsole';

const C = DRE_COPY;
type Row = (typeof USAGE_ROWS)[number];
const n = (v: number) => v.toLocaleString('en-US');

/** USAGE DETAILS — what Deluge's metered components have used today, from the old Deluge Components Usage page. */
function UsageDetails() {
  const columns: TableColumn<Row>[] = [
    { id: 'name', header: C.usage.cols.name, cell: (r) => <Text weight="medium">{r.name}</Text> },
    { id: 'total', header: C.usage.cols.total, align: 'end', cell: (r) => <Text>{n(r.total)}</Text> },
    { id: 'used', header: C.usage.cols.used, align: 'end', cell: (r) => <Text>{n(r.used)}</Text> },
    { id: 'remaining', header: C.usage.cols.remaining, align: 'end', cell: (r) => <Text>{n(r.total - r.used)}</Text> },
  ];
  return (
    <Stack gap={6} className="max-w-modal-xl">
      <Text as="h2" size="body-lg" weight="medium" className="m-0">{C.usage.heading}</Text>
      <Surface pad={0} radius="2xl" border="default" className="overflow-hidden">
        <Table caption={C.usage.caption} columns={columns} rows={[...USAGE_ROWS]} rowKey={(r) => r.name} />
      </Surface>
    </Stack>
  );
}

/**
 * SETTINGS → DEVELOPER DATA → DELUGE SETTINGS. This is the old Deluge
 * Components Usage page grown into two tabs: Console, where the org's Deluge
 * admin and verified sender addresses are managed, and Usage Details, which is
 * the page that was there.
 */
export function DelugeSettings() {
  const [tab, setTab] = useState('console');
  return (
    <Tabs label="Deluge Settings" value={tab} onChange={setTab} inset="none"
      items={[{ id: 'console', label: C.tabs.console }, { id: 'usage', label: C.tabs.usage }]}
    >
      <Stack gap={8} className="pt-10 pb-10">
        {tab === 'console' ? (
          <DelugeConsole />
        ) : <UsageDetails />}
      </Stack>
    </Tabs>
  );
}
