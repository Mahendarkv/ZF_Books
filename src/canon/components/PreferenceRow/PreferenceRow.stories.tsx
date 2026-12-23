import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { PreferenceRow } from './PreferenceRow';
import { FieldInput } from '../FieldInput/FieldInput';
import { ComboSelect } from '../ComboSelect/ComboSelect';

/** One labelled setting on a Books preferences page: col-lg-3 label, col-lg-6 control. */
const meta = {
  title: 'Components/PreferenceRow', component: PreferenceRow,
  parameters: { layout: 'padded' },
  args: { label: 'Organization Name', children: null },
  decorators: [(Story) => <div className="max-w-pref-body pt-20"><Story /></div>],
} satisfies Meta<typeof PreferenceRow>;
export default meta;
type Story = StoryObj<typeof meta>;

function Demo() {
  const [name, setName] = useState('Meedium');
  const [industry, setIndustry] = useState('Technology');
  return (
    <>
      <PreferenceRow label="Organization Name" required htmlFor="pr-name">
        <FieldInput id="pr-name" value={name} onChange={setName} invalid={!name.trim()} />
      </PreferenceRow>
      <PreferenceRow label="Industry" required
        help="Select your industry type to help us fine-tune your experience. If you can't find your industry type from the list of options, you can input your own.">
        {({ labelId }) => (
          <ComboSelect ariaLabelledby={labelId} value={industry} onChange={setIndustry} creatable clearable
            options={['Agriculture', 'Consulting', 'Services', 'Technology'].map((v) => ({ value: v, label: v }))} />
        )}
      </PreferenceRow>
      <PreferenceRow label="Website URL" htmlFor="pr-web">
        <FieldInput id="pr-web" value="" onChange={() => undefined} placeholder="Website URL" />
      </PreferenceRow>
    </>
  );
}

export const Rows: Story = { render: () => <Demo /> };
