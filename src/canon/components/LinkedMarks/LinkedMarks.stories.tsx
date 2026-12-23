import type { Meta, StoryObj } from '@storybook/react-vite';
import { LinkedMarks } from './LinkedMarks';

/** Two products joined by a dashed connector — the "See What You Can Do" hero. */
const meta = {
  title: 'Components/LinkedMarks', component: LinkedMarks,
  parameters: { layout: 'centered' },
  args: {
    start: { src: '/illustrations/books/mcp/books-logo.svg', label: 'Zoho Books' },
    end: { src: '/illustrations/books/mcp/claude-icon.svg', label: 'Claude' },
  },
} satisfies Meta<typeof LinkedMarks>;
export default meta;
type Story = StoryObj<typeof meta>;

export const BooksAndClaude: Story = {};
export const OnTheHeroWash: Story = {
  decorators: [(Story) => (
    <div className="p-16 rounded-xl bg-linear-to-r from-showcase-wash-start via-showcase-wash-mid to-showcase-wash-end">
      <Story />
    </div>
  )],
};
