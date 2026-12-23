import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { LogoUpload } from './LogoUpload';
import { Inline, Stack } from '../../primitives';

const SAMPLE = '/illustrations/books/topbar/user-thumbnail.png';

/** Books' logo pickers: Organization Profile's widget and Branding's box. */
const meta = {
  title: 'Components/LogoUpload', component: LogoUpload,
  parameters: { layout: 'padded' },
  args: { src: null, onUpload: () => undefined },
} satisfies Meta<typeof LogoUpload>;
export default meta;
type Story = StoryObj<typeof meta>;

function Demo({ start }: { start: string | null }) {
  const [src, setSrc] = useState<string | null>(start);
  return (
    <Inline gap={20} align="start">
      <LogoUpload src={src} onUpload={(u) => setSrc(u)} onRemove={() => setSrc(null)} />
      <Stack gap={0} className="w-field-md">
        <LogoUpload variant="box" src={src} onUpload={(u) => setSrc(u)} />
      </Stack>
    </Inline>
  );
}

export const Empty: Story = { render: () => <Demo start={null} /> };
export const WithLogo: Story = { render: () => <Demo start={SAMPLE} /> };
