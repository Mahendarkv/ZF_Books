import type { Meta, StoryObj } from '@storybook/react-vite';
import { Toast, ToastProvider } from './Toast';
import { useToast } from './context';
import { Button } from '../Button/Button';
import { Inline, Stack } from '../../primitives';

/** Books' notification: success clears itself after 2s, an error waits for its ✕. */
const meta = {
  title: 'Components/Toast', component: Toast,
  parameters: { layout: 'padded' },
  args: { tone: 'success', message: 'MCP access has been updated.' },
} satisfies Meta<typeof Toast>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Tones: Story = {
  render: () => (
    <Stack gap={10} align="start">
      <Toast tone="success" message="MCP access has been updated." />
      <Toast tone="success" message="Successfully Copied" />
      <Toast tone="error" message="Unable to copy. Please try again." onClose={() => undefined} />
      <Toast tone="info" message="Your export is being prepared." />
    </Stack>
  ),
};

function Raise() {
  const toast = useToast();
  return (
    <Inline gap={5}>
      <Button onClick={() => toast.success('MCP access has been updated.')}>Success</Button>
      <Button emphasis="secondary" onClick={() => toast.error('Unable to copy. Please try again.')}>Error</Button>
      <Button emphasis="secondary" onClick={() => toast.info('Your export is being prepared.')}>Info</Button>
    </Inline>
  );
}

/** Fixed 25px from the top and centred, above any open dialog. */
export const Live: Story = {
  render: () => (
    <ToastProvider>
      <Raise />
    </ToastProvider>
  ),
};
