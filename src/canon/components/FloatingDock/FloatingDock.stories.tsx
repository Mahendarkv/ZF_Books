import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { FloatingDock } from './FloatingDock';
import { Segmented } from '../Segmented/Segmented';
import { Button } from '../Button/Button';
import { Stack, Text } from '../../primitives';

/**
 * Review script: drag the grip anywhere; drag it past every edge and
 * confirm it stops inside the viewport; Tab to the grip and move it with the
 * arrow keys (Shift = larger step); resize the window and confirm it follows.
 * Check all four pane × hue combinations — the dock is a raised surface and
 * must read against a dark canvas.
 */
const meta = {
  title: 'Components/FloatingDock', component: FloatingDock, parameters: { layout: 'fullscreen' },
  args: { label: 'Mapping view', children: null },
} satisfies Meta<typeof FloatingDock>;
export default meta;
type Story = StoryObj<typeof meta>;

const Page = ({ children }: { children: React.ReactNode }) => (
  <Stack gap={4} className="p-10 min-h-screen">
    <Text as="h2" size="heading">Page content</Text>
    <Text tone="secondary">The dock floats above this and can be dropped anywhere.</Text>
    {children}
  </Stack>
);

/** **SEGMENTED.** The real use: a view switch. */
export const WithSegmented: Story = {
  render: (args) => {
    const [v, setV] = useState('v1');
    return (
      <Page>
        <FloatingDock {...args}>
          <Segmented label="Mapping view" size="sm" value={v} onChange={setV}
            options={[{ value: 'v1', label: 'Version 1' }, { value: 'v2', label: 'Version 2 · By layout' }]} />
        </FloatingDock>
      </Page>
    );
  },
};

/** **SINGLE ACTION.** The narrowest realistic content. */
export const WithButton: Story = {
  render: (args) => (
    <Page><FloatingDock {...args} label="Quick action"><Button size="sm">Save</Button></FloatingDock></Page>
  ),
};
