import type { Meta, StoryObj } from '@storybook/react-vite';
import { DetailsMenuBar } from './DetailsMenuBar';
import { Button } from '../Button/Button';
import { BooksGlyph } from '../../icons/books';

/** Books' record action bar: flat items, 20px rules between them, white + border on hover. */
const meta = {
  title: 'Components/DetailsMenuBar', component: DetailsMenuBar,
  parameters: { layout: 'fullscreen' },
  args: { label: 'Invoice actions', children: null },
} satisfies Meta<typeof DetailsMenuBar>;
export default meta;
type Story = StoryObj<typeof meta>;

const caret = <BooksGlyph name="caret-down" className="size-icon-xs p-1 box-border" />;

export const Default: Story = {
  render: (args) => (
    <DetailsMenuBar {...args}>
      <Button emphasis="secondary" icon="edit">Edit</Button>
      <Button emphasis="secondary" icon="mail" iconRight={caret} aria-haspopup="menu" aria-expanded={false}>Send</Button>
      <Button emphasis="secondary" icon="share">Share</Button>
      <Button emphasis="secondary" icon="bell" iconRight={caret} aria-haspopup="menu" aria-expanded>Reminders</Button>
      <Button emphasis="secondary" icon="pdf" iconRight={caret}>PDF/Print</Button>
      <Button emphasis="secondary" icon="more" label="More" />
    </DetailsMenuBar>
  ),
};

export const WithDisabled: Story = {
  render: (args) => (
    <DetailsMenuBar {...args}>
      <Button emphasis="secondary" icon="edit">Edit</Button>
      <Button emphasis="secondary" icon="delete" disabled>Delete</Button>
    </DetailsMenuBar>
  ),
};
