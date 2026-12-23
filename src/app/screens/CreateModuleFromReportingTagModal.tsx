import { useState } from 'react';
import {
  Banner, Field, Modal, Select, Stack, Surface, Text,
} from '@canon';
import { REPORTING_TAGS } from '../data/reporting-tags';
import type { ReportingTag } from '../data/reporting-tags';

type Stage = 'select' | 'confirm';

export interface CreateModuleFromReportingTagModalProps {
  open: boolean;
  onClose: () => void;
  onScheduled: (tag: ReportingTag) => void;
}

const TAG_OPTIONS = REPORTING_TAGS.map((tag) => ({
  value: tag.id,
  label: tag.name,
}));

export function CreateModuleFromReportingTagModal({
  open, onClose, onScheduled,
}: CreateModuleFromReportingTagModalProps) {
  const [stage, setStage] = useState<Stage>('select');
  const [tagId, setTagId] = useState('');
  const selectedTag = REPORTING_TAGS.find((tag) => tag.id === tagId);

  const close = () => {
    setStage('select');
    setTagId('');
    onClose();
  };

  const schedule = () => {
    if (!selectedTag) return;
    onScheduled(selectedTag);
    close();
  };

  return (
    <>
      <Modal
        open={open && stage === 'select'}
        title="Create Module Using Reporting Tag"
        width="md"
        inset
        onRequestClose={close}
        primaryAction={{
          label: 'Create',
          disabled: !selectedTag,
          onSelect: () => setStage('confirm'),
        }}
        secondaryAction={{ label: 'Cancel', onSelect: close }}
      >
        <Stack gap={8}>
          <Banner tone="info">
            The selected reporting tag will be created as a custom module.
          </Banner>

          <Field label="Reporting Tag" required>
            {(field) => (
              <Select
                id={field.id}
                options={TAG_OPTIONS}
                value={tagId}
                onChange={setTagId}
                placeholder="Select a reporting tag"
                required={field.required}
                ariaDescribedBy={field.describedBy}
              />
            )}
          </Field>

          {selectedTag ? (
            <Stack gap={5}>
              <Stack gap={1}>
                <Text size="subheading" weight="semibold">{selectedTag.name} values</Text>
                <Text size="body-sm" tone="secondary">{selectedTag.description}</Text>
              </Stack>

              <Surface tone="default" radius="lg" border="default" pad={0}>
                <Stack gap={0}>
                  {selectedTag.values.map((value, index) => (
                    <Surface
                      key={value}
                      tone="default"
                      pad={5}
                      radius="none"
                      border={index < selectedTag.values.length - 1 ? 'divider' : 'none'}
                      className="border-x-0 border-t-0"
                    >
                      <Text as="span">{value}</Text>
                    </Surface>
                  ))}
                </Stack>
              </Surface>
            </Stack>
          ) : null}
        </Stack>
      </Modal>

      <Modal
        open={open && stage === 'confirm'}
        title="Confirm Custom Module Creation"
        width="sm"
        inset
        onRequestClose={close}
        primaryAction={{ label: 'Proceed', onSelect: schedule }}
        secondaryAction={{ label: 'Cancel', onSelect: close }}
      >
        <Stack gap={4}>
          <Text>
            Create a custom module from the <Text as="span" weight="semibold">{selectedTag?.name}</Text> reporting tag?
          </Text>
          <Text tone="secondary">
            This may take some time, and we&apos;ll notify you once it&apos;s done.
          </Text>
        </Stack>
      </Modal>
    </>
  );
}