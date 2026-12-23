import type { Meta, StoryObj } from '@storybook/react-vite';
import { OrgSwitcherPanel } from './OrgSwitcherPanel';
import { Surface } from '../../primitives';

const org = <svg viewBox="0 0 16 16" fill="currentColor" className="block size-full" aria-hidden><rect x="2" y="2" width="12" height="12" rx="2" /></svg>;

/** The Organizations flyout's contents. */
const meta = {
  title: 'Components/OrgSwitcherPanel', component: OrgSwitcherPanel,
  parameters: { layout: 'padded' },
  args: {
    orgs: [
      { id: 'meedium', name: 'Meedium', orgId: '60034781205', plan: 'Standard', current: true },
      { id: 'zylker', name: 'Zylker Traders', orgId: '60034781311', plan: 'Premium' },
    ],
    orgMark: org, onSelect: () => {}, onCopyId: () => {}, onManage: () => {}, onClose: () => {},
  },
} satisfies Meta<typeof OrgSwitcherPanel>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => <Surface tone="default" border="divider" pad={0} className="w-flyout"><OrgSwitcherPanel {...args} /></Surface>,
};
