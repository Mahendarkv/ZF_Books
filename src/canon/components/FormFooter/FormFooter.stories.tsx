import type { Meta, StoryObj } from '@storybook/react-vite';
import { FormFooter } from './FormFooter';
import { Button } from '../Button/Button';
import { Stack, Surface, Text } from '../../primitives';

/** Books' fixed Save / Cancel bar. Outside a SettingsShell it sticks to the bottom of its scroller. */
const meta = {
  title: 'Components/FormFooter', component: FormFooter,
  parameters: { layout: 'fullscreen' },
  args: { children: null },
} satisfies Meta<typeof FormFooter>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Surface className="h-dvh overflow-y-auto">
      <Stack gap={10} className="p-10">
        {Array.from({ length: 30 }, (_, i) => (
          <Text key={i}>Preference row {i + 1}</Text>
        ))}
      </Stack>
      <FormFooter>
        <Button>Save</Button>
        <Button emphasis="secondary">Cancel</Button>
      </FormFooter>
    </Surface>
  ),
};
