import type { Meta, StoryObj } from '@storybook/react-vite';
import { PatternBand } from './PatternBand';
import { Stack, Text } from '../../primitives';

/**
 * A page's top band with a faint repeating illustration — Books' Home header.
 * The SVG is a MASK over `border/divider`, so the doodles follow the theme: see Dark.
 */
const meta = {
  title: 'Components/PatternBand', component: PatternBand,
  parameters: { layout: 'fullscreen' },
  args: { pattern: '/illustrations/home-header-pattern.svg', children: null },
} satisfies Meta<typeof PatternBand>;
export default meta;
type Story = StoryObj<typeof meta>;

const Body = () => (
  <Stack gap={2} className="px-10 py-12">
    <Text as="h1" size="heading" weight="medium">Hello, Jenner</Text>
    <Text size="body" tone="tertiary">Zlyker Org</Text>
  </Stack>
);

export const HomeHeader: Story = { render: (a) => <PatternBand pattern={a.pattern}><Body /></PatternBand> };

export const Dark: Story = {
  ...HomeHeader,
  decorators: [(Story) => <div data-theme="dark" className="bg-surface-default"><Story /></div>],
};
