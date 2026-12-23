import { useState } from 'react';
import {
  Button, Divider, Icon, Inline, Stack, Surface, Text, Upload,
} from '@canon';
import type { UploadFile } from '@canon';

export interface ExpenseCaptureStepProps {
  emailAddress: string;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024;

function toUploadFile(file: File, index: number): UploadFile {
  return {
    id: `${file.name}-${file.size}-${index}`,
    name: file.name,
    size: file.size,
    state: 'complete',
    kind: file.name.split('.').pop()?.toUpperCase(),
  };
}

export function ExpenseCaptureStep({ emailAddress }: ExpenseCaptureStepProps) {
  const [files, setFiles] = useState<UploadFile[]>([]);
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    if (!navigator.clipboard?.writeText) return;
    await navigator.clipboard.writeText(emailAddress);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <Stack gap={6}>
          <Surface tone="default" pad={8} radius="lg" border="default">
            <Stack gap={6}>
              <Inline align="start" justify="between" gap={4} wrap>
                <Inline align="start" gap={4} className="min-w-0">
                  <Surface tone="sunken" pad={3} radius="full" className="shrink-0 mt-1">
                    <Icon name="upload" size="sm" tone="primary" />
                  </Surface>
                  <Stack gap={1} className="min-w-0">
                    <Text size="subheading" weight="semibold">Upload expense documents</Text>
                    <Text size="body-sm" tone="secondary">
                      Drag and drop receipts, bills, and invoices to create expenses automatically.
                    </Text>
                  </Stack>
                </Inline>

                <Surface tone="default" pad={3} radius="full" border="default" className="w-fit shrink-0">
                  <Inline align="center" gap={3}>
                    <Icon name="sparkle" size="sm" tone="primary" />
                    <Text size="body-sm" weight="medium">Auto-record</Text>
                  </Inline>
                </Surface>
              </Inline>

              <Upload
                title="Drag and drop files here"
                hint="or browse from your device to upload receipts, bills, and expense documents"
                accept=".pdf,.png,.jpg,.jpeg"
                maxSize={MAX_FILE_SIZE}
                size="compact"
                files={files}
                onAdd={(added) => setFiles((current) => [
                  ...current,
                  ...added.map((file, index) => toUploadFile(file, current.length + index)),
                ])}
                onRemove={(id) => setFiles((current) => current.filter((file) => file.id !== id))}
                onRetry={() => {}}
                onCancel={(id) => setFiles((current) => current.filter((file) => file.id !== id))}
              />

              <Text size="body-sm" tone="secondary">
                Supported files: PDF, JPG, JPEG, PNG. Each file can be up to 10 MB.
              </Text>
            </Stack>
          </Surface>

          <Surface tone="default" pad={8} radius="lg" border="default">
            <Stack gap={6}>
              <Inline align="start" gap={4}>
                <Surface tone="sunken" pad={3} radius="full" className="shrink-0 mt-1">
                  <Icon name="mail" size="sm" tone="primary" />
                </Surface>
                <Stack gap={1} className="min-w-0">
                  <Text size="subheading" weight="semibold">Email receipts</Text>
                  <Text size="body-sm" tone="secondary">
                    If you do not want to upload now, forward your receipts here and we will scan and record them automatically.
                  </Text>
                </Stack>
              </Inline>

              <Divider />

              <Surface tone="sunken" pad={5} radius="md" border="default">
                <Inline align="center" justify="between" gap={4} className="min-w-0">
                  <Text size="body-sm" weight="medium" className="leading-6 break-all flex-1 min-w-0">{emailAddress}</Text>
                  <Button
                    emphasis="tertiary"
                    size="sm"
                    icon="clone"
                    label={copied ? 'Copied email' : 'Copy email'}
                    title={copied ? 'Copied email' : 'Copy email'}
                    onClick={() => { void copyEmail(); }}
                  />
                </Inline>
              </Surface>

              <Text size="body-sm" tone="secondary">
                Forward receipts from your inbox or ask vendors to send them to this address so Zoho Books can scan and record the expense for your review.
              </Text>
            </Stack>
          </Surface>
    </Stack>
  );
}