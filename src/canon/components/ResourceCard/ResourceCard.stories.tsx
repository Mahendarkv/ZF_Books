import type { Meta, StoryObj } from '@storybook/react-vite';
import { ResourceCard, ResourceCardGrid } from './ResourceCard';
import { Button } from '../Button/Button';

/**
 * One thing you can add, in a grid of its peers — a TILE, where IntegrationCard
 * is a ROW. The tint is categorical (Books' tile pairs), never a status.
 */
const meta = {
  title: 'Components/ResourceCard', component: ResourceCard,
  parameters: { layout: 'padded' },
  args: { icon: 'reports', title: '', description: '' },
} satisfies Meta<typeof ResourceCard>;
export default meta;
type Story = StoryObj<typeof meta>;

const actions = (
  <>
    <Button size="sm" iconRight="chevron-down">Install</Button>
    <Button size="sm" emphasis="tertiary" iconRight="chevron-right">View more</Button>
  </>
);

/** The four Zoho MCP servers, as the MCP Client tab lays them out. */
export const Servers: Story = {
  render: () => (
    <div className="max-w-integration-card">
      <ResourceCardGrid label="Zoho MCP servers">
        <ResourceCard icon={{ src: '/illustrations/books/mcp/server-accountant.svg' }} tone="blue" title="Accountant Management System"
          description="Manage accountants, their roles, permissions, and access across your accounting workflows." actions={actions} />
        <ResourceCard icon={{ src: '/illustrations/books/mcp/server-financial.svg' }} tone="orange" title="Books Financial Overview"
          description="Get a quick view of your organization's financial health, including cash flow, receivables, payables, and key reports." actions={actions} />
        <ResourceCard icon={{ src: '/illustrations/books/mcp/server-transactions.svg' }} tone="green" title="Books Transactions & Creation"
          description="Create and manage transactions such as invoices, bills, expenses, and payments directly from your AI agent." actions={actions} />
        <ResourceCard icon={{ src: '/illustrations/books/mcp/server-custom-modules.svg' }} tone="purple" title="Custom Module Customisation"
          description="Read and manage records in your custom modules, and keep their fields and data in sync with your workflows." actions={actions} />
      </ResourceCardGrid>
    </div>
  ),
};

/** Every tone, to compare the tints side by side. */
export const Tones: Story = {
  render: () => (
    <ResourceCardGrid>
      {(['blue', 'green', 'orange', 'purple'] as const).map((t) => (
        <ResourceCard key={t} icon="integration" tone={t} title={t} description="A categorical tint, not a state." />
      ))}
    </ResourceCardGrid>
  ),
};

/** No actions, and a long title — the card holds its row height and wraps the text. */
export const Overflow: Story = {
  render: () => (
    <div className="max-w-integration-card">
      <ResourceCardGrid>
        <ResourceCard icon="reports" tone="orange" title="Books Financial Overview with Budgets, Forecasts and Consolidated Reporting"
          description="Get a quick view of your organization's financial health, including cash flow, receivables, payables, budgets against actuals, and every report your accountant asks for at the end of the quarter." actions={actions} />
        <ResourceCard icon="sales" tone="green" title="Transactions" description="Short." />
        <ResourceCard icon="custom-modules" tone="purple" title="Custom Modules" description="Read and manage records in your custom modules." actions={actions} />
      </ResourceCardGrid>
    </div>
  ),
};

/** Dark — the avatar pairs are defined in both panes. */
export const Dark: Story = {
  ...Servers,
  decorators: [(Story) => <div data-theme="dark" className="p-10 bg-surface-canvas"><Story /></div>],
};
