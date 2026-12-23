import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { DropZone } from './DropZone';
import { Stack } from '../../primitives/Stack';
import { Text } from '../../primitives/Text';

/** Drop files on the box — the names list under it. */
const meta = {
  title: 'Components/DropZone', component: DropZone,
  args: { label: 'Drag & Drop Files Here', onFiles: () => undefined, children: null },
  render: (args) => {
    const [names, setNames] = useState<string[]>([]);
    return (
      <Stack gap={4}>
        <DropZone {...args} maxBytes={10 * 1024 * 1024} onFiles={(f) => setNames(f.map((x) => x.name))}
          className="p-20 border-2 border-solid border-documents-upload-edge rounded-doc-upload">
          <Text size="body-lg" weight="semibold">Drag & Drop Files Here</Text>
          <Text size="body-sm" tone="secondary">Upload your documents (Images, PDF, Docs or Sheets) here</Text>
        </DropZone>
        <Text size="body">{names.length ? names.join(', ') : 'Nothing dropped yet.'}</Text>
      </Stack>
    );
  },
} satisfies Meta<typeof DropZone>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
