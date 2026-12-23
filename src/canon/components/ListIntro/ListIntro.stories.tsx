import type { Meta, StoryObj } from '@storybook/react-vite';
import { ListIntro } from './ListIntro';

/** Books' empty-module page: the intro, the life cycle and what the module does. */
const meta = {
  title: 'Components/ListIntro', component: ListIntro,
  parameters: { layout: 'fullscreen' },
  args: {
    title: 'Build Finished Goods from Components',
    message: "Assemble items to make finished goods and track it's activity.",
    action: { label: 'Create Assembly', onSelect: () => undefined },
    lifecycle: {
      title: 'Life cycle of Assembly',
      image: '/illustrations/books/inventory/assembly-workflow.png',
      image2x: '/illustrations/books/inventory/assembly-workflow@2x.png',
    },
    workflow: {
      title: 'In the Assemblies module, you can:',
      items: [
        'Combine individual components to create finished goods.',
        'Track stock levels of both components and assembled items.',
      ],
    },
  },
} satisfies Meta<typeof ListIntro>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Assemblies: Story = {};
/** Without the life-cycle band. */
export const IntroOnly: Story = { args: { lifecycle: undefined, workflow: undefined } };
