import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ChoiceBand } from './ChoiceBand';

const OPTIONS = [
  { value: 'fixed_percentage', title: 'All Items', description: 'Mark up or mark down the rates of all items' },
  { value: 'per_item', title: 'Individual Items', description: 'Customize the rates of each item' },
];

/** Books' price-list type band: big radio cards with a circled tick. */
const meta = {
  title: 'Components/ChoiceBand', component: ChoiceBand,
  parameters: { layout: 'padded' },
  args: { label: 'Price List Type', options: OPTIONS, value: 'fixed_percentage', onChange: () => {} },
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    return <ChoiceBand {...args} value={value} onChange={setValue} />;
  },
} satisfies Meta<typeof ChoiceBand>;
export default meta;
type Story = StoryObj<typeof meta>;

export const AllItems: Story = {};
export const IndividualItems: Story = { args: { value: 'per_item' } };
export const Disabled: Story = { args: { disabled: true } };
