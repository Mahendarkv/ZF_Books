import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { CustomizePanel } from './CustomizePanel';
import { ToolButton } from '../ToolButton/ToolButton';

/** Books' report criteria panel — Customize Report (side tabs) and Create Custom Report (numbered steps). */
const meta = {
  title: 'Components/CustomizePanel', component: CustomizePanel,
  parameters: { layout: 'fullscreen' },
  args: { title: 'Customize Report', onClose: () => undefined, tabs: [], value: '', onChange: () => undefined, actions: null, children: null },
} satisfies Meta<typeof CustomizePanel>;
export default meta;
type Story = StoryObj<typeof meta>;

function Demo({ variant }: { variant: 'side' | 'steps' }) {
  const tabs = variant === 'side'
    ? [{ id: 'general', label: 'General' }, { id: 'columns', label: 'Show / Hide Columns' }]
    : [{ id: 'general', label: 'General' }, { id: 'columns', label: 'Show / Hide Columns' }, { id: 'layout', label: 'Report Layout' },
      { id: 'prefs', label: 'Report Preferences' }, { id: 'schedule', label: 'Schedule Report' }];
  const [tab, setTab] = useState('general');
  return (
    <div className="flex h-screen">
      <CustomizePanel
        title={variant === 'side' ? 'Customize Report' : 'Create Custom Report'}
        variant={variant}
        onClose={() => undefined}
        tabs={tabs}
        value={tab}
        onChange={setTab}
        actions={variant === 'side' ? (
          <>
            <ToolButton tone="primary" label="Run Report" />
            <ToolButton tone="link" label="Save as Custom Report" />
            <ToolButton tone="link" label="Cancel" />
          </>
        ) : (
          <>
            <ToolButton tone="primary" label="Next" />
            <ToolButton label="Cancel" />
          </>
        )}
      >
        <p className="m-0 text-body">{`The ${tabs.find((t) => t.id === tab)?.label} section.`}</p>
      </CustomizePanel>
    </div>
  );
}
export const CustomizeReport: Story = { render: () => <Demo variant="side" /> };
export const CreateCustomReport: Story = { render: () => <Demo variant="steps" /> };
