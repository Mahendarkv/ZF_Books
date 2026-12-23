import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ListHeader } from './ListHeader';
import { Button } from '../Button/Button';

const VIEWS = [
  { id: 'all', label: 'All Items' }, { id: 'active', label: 'Active Items' }, { id: 'inactive', label: 'Inactive Items' },
];

/** The band above a Books list — the view picker and actions, or the bulk bar while rows are selected. */
const meta = {
  title: 'Components/ListHeader', component: ListHeader,
  parameters: { layout: 'fullscreen' },
  args: { views: VIEWS, view: 'all', onViewChange: () => undefined },
} satisfies Meta<typeof ListHeader>;
export default meta;
type Story = StoryObj<typeof meta>;

function Demo({ count = 0 }: { count?: number }) {
  const [view, setView] = useState('all');
  const [n, setN] = useState(count);
  return (
    <div className="h-64">
      <ListHeader
        views={VIEWS}
        view={view}
        onViewChange={setView}
        onNewView={() => undefined}
        actions={<><Button>New</Button><Button emphasis="secondary" onClick={() => setN(2)}>Select two</Button></>}
        bulk={{
          count: n, allSelected: false, onToggleAll: () => setN(3), onClear: () => setN(0),
          actions: <><Button emphasis="secondary" size="sm">Mark as Active</Button><Button emphasis="secondary" size="sm">Delete</Button></>,
        }}
      />
    </div>
  );
}

export const Default: Story = { render: () => <Demo /> };
export const Bulk: Story = { render: () => <Demo count={2} /> };
