import { useState } from 'react';
import {
  Checkbox, Divider, Field, FormRow, Icon, Inline, InputField, Modal, RadioGroup, Select, Stack, Text, Textarea, Wizard,
} from '@canon';
import type { Step } from '@canon';

//  The reference screen's own list, in its own order — Zoho Books checked by
//  default because this module is being created from inside Zoho Books.
const CUSTOM_MODULE_APPS = [
  'Zoho Books',
  'Revenue Acceleration Platform',
  'Zoho Billing',
  'Zoho Expense',
  'Zoho Inventory',
  'Zoho Procurement',
  'Zoho Payroll',
  'Zoho Commerce',
  'Zoho POS',
  'Zoho Practice',
];

const DATA_TYPES = [
  { value: 'text-single', label: 'Text Box (Single Line)' },
  { value: 'text-multi', label: 'Text Box (Multi Line)' },
  { value: 'email', label: 'Email' },
  { value: 'phone', label: 'Phone' },
  { value: 'number', label: 'Number' },
  { value: 'decimal', label: 'Decimal' },
  { value: 'date', label: 'Date' },
  { value: 'picklist', label: 'Picklist' },
];

type WizardStep = 'details' | 'fields';

export interface CreateCustomModuleModalProps {
  open: boolean;
  onClose: () => void;
}

export function CreateCustomModuleModal({ open, onClose }: CreateCustomModuleModalProps) {
  const [step, setStep] = useState<WizardStep>('details');
  const [name, setName] = useState('');
  const [pluralName, setPluralName] = useState('');
  const [description, setDescription] = useState('');
  const [asReportingTag, setAsReportingTag] = useState(false);
  const [apps, setApps] = useState<ReadonlySet<string>>(new Set(['Zoho Books']));
  const [labelName, setLabelName] = useState('');
  const [dataType, setDataType] = useState('text-single');
  const [preventDuplicates, setPreventDuplicates] = useState('no');

  const toggleApp = (app: string) => {
    setApps((prev) => {
      const next = new Set(prev);
      if (next.has(app)) next.delete(app); else next.add(app);
      return next;
    });
  };

  //  One veto path for both the ✕ and Cancel/Back-to-close: whatever state the
  //  form is in when the dialog closes should not leak into the next open.
  const reset = () => {
    setStep('details');
    setName('');
    setPluralName('');
    setDescription('');
    setAsReportingTag(false);
    setApps(new Set(['Zoho Books']));
    setLabelName('');
    setDataType('text-single');
    setPreventDuplicates('no');
  };

  const requestClose = () => {
    reset();
    onClose();
  };

  const steps: Step[] = [
    { id: 'details', label: 'Module Details', state: step === 'details' ? 'current' : 'completed' },
    { id: 'fields', label: 'Primary Field Properties', state: step === 'fields' ? 'current' : 'upcoming' },
  ];

  const detailsComplete = name.trim() !== '' && pluralName.trim() !== '' && description.trim() !== '';
  const fieldsComplete = asReportingTag || labelName.trim() !== '';

  return (
    <Modal
      open={open}
      title="Create Module"
      width="md"
      onRequestClose={() => { requestClose(); }}
      primaryAction={step === 'details' ? {
        label: 'Next',
        disabled: !detailsComplete,
        onSelect: () => setStep('fields'),
      } : {
        label: 'Save',
        disabled: !fieldsComplete,
        onSelect: requestClose,
      }}
      secondaryAction={step === 'details' ? {
        label: 'Cancel',
        onSelect: requestClose,
      } : {
        label: 'Back',
        onSelect: () => setStep('details'),
      }}
    >
      <Stack gap={8}>
        <Wizard label="Create Module steps" steps={steps} />

        {step === 'details' ? (
          <Stack gap={6}>
            <Field
              label="Module Name"
              required
              placeholder="e.g. Department"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Field
              label="Plural Name"
              required
              placeholder="e.g. Departments"
              value={pluralName}
              onChange={(e) => setPluralName(e.target.value)}
            />
            <Field label="Description" required>
              {(f) => (
                <Textarea
                  id={f.id}
                  aria-required={f.required || undefined}
                  aria-describedby={f.describedBy}
                  error={f.error}
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              )}
            </Field>

            <Stack gap={3} className="rounded-xl border border-warning-border bg-warning-subtle px-8 py-6">
              <Checkbox
                label="Create this custom module as a reporting tag too"
                selection={asReportingTag ? 'checked' : 'unchecked'}
                onSelectionChange={() => setAsReportingTag((v) => !v)}
              />

              <Text as="h2" size="body-sm" tone="secondary">
                <Text as="span" weight="semibold" tone="default">Choose this</Text>
                {' '}when you want to use the same label in reports, or when this value
                needs to be managed as its own set of records outside the custom module.
              </Text>

              {asReportingTag ? (
                <Inline gap={2} align="start">
                  <Icon name="alert-triangle" size="sm" tone="warning" />
                  <Text size="body-sm" tone="secondary">
                    Reporting tag properties need to be configured from the
                    <Text as="span" weight="semibold" tone="default"> Reporting tag configuration</Text>.
                  </Text>
                </Inline>
              ) : null}
            </Stack>

            <Stack gap={3}>
              <Text size="body" weight="medium">Use Custom Module In</Text>
              <Stack gap={3}>
                {CUSTOM_MODULE_APPS.map((app) => (
                  <Inline key={app} gap={2} align="center">
                    <Checkbox
                      label={app}
                      selection={apps.has(app) ? 'checked' : 'unchecked'}
                      onSelectionChange={() => toggleApp(app)}
                    />
                    <Icon name="info" size="sm" tone="subtle" />
                  </Inline>
                ))}
              </Stack>
            </Stack>

            <Text size="body-sm" tone="secondary">
              <Text as="span" weight="semibold" tone="default">Note:</Text>
              {' '}Only admins and users with relevant permission can access the records
              of this custom module.
            </Text>
          </Stack>
        ) : (
          <Stack gap={6}>
            {asReportingTag ? (
              <>
                <Stack gap={4}>
                  <Text as="h3" size="subheading" weight="semibold">1. Reporting Tag Name</Text>

                  <FormRow label="Label Name" required>
                    {(f) => (
                      <InputField
                        id={f.id}
                        required={f.required}
                        aria-required={f.required || undefined}
                        value="Reporting Tag Name"
                        disabled
                      />
                    )}
                  </FormRow>

                  <FormRow label="Data Type" required>
                    {(f) => (
                      <Select
                        id={f.id}
                        options={DATA_TYPES}
                        value="text-single"
                        onChange={() => {}}
                        required={f.required}
                        disabled
                      />
                    )}
                  </FormRow>
                </Stack>

                <Divider gap="tight" />

                <Stack gap={4}>
                  <Text as="h3" size="subheading" weight="semibold">2. Reporting Tag Code</Text>

                  <FormRow label="Label Name" required>
                    {(f) => (
                      <InputField
                        id={f.id}
                        required={f.required}
                        aria-required={f.required || undefined}
                        value="Reporting Tag Code"
                        disabled
                      />
                    )}
                  </FormRow>

                  <FormRow label="Data Type" required>
                    {(f) => (
                      <Select
                        id={f.id}
                        options={DATA_TYPES}
                        value="number"
                        onChange={() => {}}
                        required={f.required}
                        disabled
                      />
                    )}
                  </FormRow>
                </Stack>

                <Divider gap="tight" />

                <Stack gap={4}>
                  <Text as="h3" size="subheading" weight="semibold">3. Reporting Tag Description</Text>

                  <FormRow label="Label Name" required>
                    {(f) => (
                      <InputField
                        id={f.id}
                        required={f.required}
                        aria-required={f.required || undefined}
                        value="Reporting Tag Description"
                        disabled
                      />
                    )}
                  </FormRow>

                  <FormRow label="Data Type" required>
                    {(f) => (
                      <Select
                        id={f.id}
                        options={DATA_TYPES}
                        value="text-multi"
                        onChange={() => {}}
                        required={f.required}
                        disabled
                      />
                    )}
                  </FormRow>
                </Stack>

                <Stack gap={2} className="rounded-lg border border-warning-border bg-warning-subtle px-6 py-4">
                  <Text size="body-sm" tone="secondary">
                    Since you have chosen to create this custom module as a reporting tag,
                    these fields will be created by default.
                  </Text>
                </Stack>
              </>
            ) : (
              <>
                <FormRow label="Label Name" required>
                  {(f) => (
                    <InputField
                      id={f.id}
                      required={f.required}
                      aria-required={f.required || undefined}
                      aria-describedby={f.describedBy}
                      error={f.error}
                      placeholder="e.g. Department Name"
                      value={labelName}
                      onChange={(e) => setLabelName(e.target.value)}
                    />
                  )}
                </FormRow>

                <FormRow label="Data Type" required>
                  {(f) => (
                    <Select
                      id={f.id}
                      options={DATA_TYPES}
                      value={dataType}
                      onChange={setDataType}
                      required={f.required}
                    />
                  )}
                </FormRow>

                <FormRow label="Prevent Duplicate Values">
                  {() => (
                    <RadioGroup
                      label="Prevent Duplicate Values"
                      hideLabel
                      options={[
                        { value: 'yes', label: 'Yes' },
                        { value: 'no', label: 'No' },
                      ]}
                      value={preventDuplicates}
                      onChange={setPreventDuplicates}
                    />
                  )}
                </FormRow>
              </>
            )}
          </Stack>
        )}
      </Stack>
    </Modal>
  );
}
