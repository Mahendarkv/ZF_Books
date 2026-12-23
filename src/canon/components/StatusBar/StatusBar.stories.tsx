import type { Meta, StoryObj } from '@storybook/react-vite';
import { StatusBar, StatusBarItem } from './StatusBar';
import { Button } from '../Button/Button';
import { Text } from '../../primitives';

/** The strip across the bottom of the app — Books' chat bar. Full width, a footer landmark. */
const meta = {
  title: 'Components/StatusBar', component: StatusBar,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof StatusBar>;
export default meta;
type Story = StoryObj<typeof meta>;

const Bar = () => (
  <div className="flex h-dvh flex-col justify-end">
    <StatusBar end={
      <>
        <Text as="span" size="body-sm" tone="tertiary">Mon to Fri 9:00AM - 7:00PM</Text>
        <Button size="sm" icon="users">Chat with our experts</Button>
        <Button size="sm" emphasis="tertiary" icon="search" label="Search" />
      </>
    }>
      <StatusBarItem icon="pin" label="My Pins" />
      <StatusBarItem icon="mail" label="Chats" badge={2} />
      <StatusBarItem icon="users" label="Contacts" />
    </StatusBar>
  </div>
);
export const Books: Story = { render: () => <Bar /> };
export const Dark: Story = {
  render: () => <Bar />,
  decorators: [(Story) => <div data-theme="dark" className="bg-surface-canvas"><Story /></div>],
};
