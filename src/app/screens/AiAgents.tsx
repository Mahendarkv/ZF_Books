import { useState } from 'react';
import {
  AgentCard, Button, ChatThread, Checkbox, ComboSelect, FieldInput, Inline, Menu, Modal, OptionCardGroup,
  PreferenceRow, Stack, StepStrip, Table, Text, useToast,
} from '@canon';
import {
  AGENT_HISTORY, AGENT_ICON, AGENTS_COPY, AI_AGENTS, DEPLOY_COPY, DEPLOY_OPTIONS, DOCUMENT_PREVIEW,
  SCHEDULE_COPY, WARNING_ICON,
} from '../data/ai-agents';
import type { AgentSchedule, AiAgent, DeployType } from '../data/ai-agents';
import { DELETE, DETAILED_VIEW, EDIT, LEFT_ARROW, PLUS } from '../data/books-glyphs';

/**
 * SETTINGS → AI INTEGRATION → AI AGENTS, as Books has it
 * (zohobooks_web templates/settings/ai/ziaagents/index.hbs + details.hbs,
 * controllers/settings/ai/ziaagents, ziaagent-deploy-modal.hbs):
 *
 *  · one `AgentCard` per agent, 20 apart — its 65px art, its name with the
 *    Deployed / Active / Inactive pills, its description and "View Details";
 *  · by state: not deployed → Deploy; deployed → Undeploy (or Authorise for an
 *    OAuth deployment not yet authorised) and More ▾ (Edit Preference,
 *    Re-authorise / Undeploy, Active ↔ Inactive);
 *  · a pending-requests alert ("3 requests are pending to be reviewed. View
 *    Requests") and a dotted footer (+ New Schedule, Frequency with edit and
 *    delete, Default Document);
 *  · Deploy opens Books' two-step "Agent Deployment" wizard (Deploy Preference,
 *    then AI Provider Selection); Edit Preference opens the provider step alone;
 *    Undeploy asks first; the schedule and document dialogs; and the agent's
 *    Details page with its execution history.
 *
 * Every action changes this screen's state and confirms with Books' toast.
 */

export function AiAgents() {
  const toast = useToast();
  const [agents, setAgents] = useState<AiAgent[]>(AI_AGENTS);
  const [details, setDetails] = useState<AiAgent | null>(null);
  const [deploy, setDeploy] = useState<{ agent: AiAgent; edit: boolean } | null>(null);
  const [undeploy, setUndeploy] = useState<AiAgent | null>(null);
  const [schedule, setSchedule] = useState<AiAgent | null>(null);
  const [preview, setPreview] = useState<AiAgent | null>(null);
  const [menu, setMenu] = useState<{ id: string; anchor: HTMLElement } | null>(null);

  const patch = (id: string, p: Partial<AiAgent>) => setAgents((as) => as.map((a) => (a.id === id ? { ...a, ...p } : a)));

  if (details) {
    return <AgentDetails agent={details} onBack={() => setDetails(null)} />;
  }

  const menuAgent = menu ? agents.find((x) => x.id === menu.id) : undefined;

  return (
    <Stack gap={10}>
      {agents.map((a) => {
        const oauthPending = a.deployed && a.deploymentType === 'useroauth' && !a.authorized;
        const hasFooter = Boolean((a.deployed && a.supportsSchedule) || a.sampleDocument);
        return (
          <AgentCard
            key={a.id}
            id={a.templateName}
            icon={<img src={AGENT_ICON} alt="" className="block size-full" />}
            name={a.name}
            badges={a.deployed ? [
              { label: AGENTS_COPY.deployed, tone: 'green' },
              a.status === 'active' ? { label: AGENTS_COPY.active, tone: 'blue' } : { label: AGENTS_COPY.inactive, tone: 'orange' },
            ] : undefined}
            description={a.description}
            detailsLink={a.deployed && a.pending === 0 ? { label: AGENTS_COPY.viewDetails, onSelect: () => setDetails(a) } : undefined}
            actions={a.deployed ? (
              <>
                {oauthPending ? (
                  <Button onClick={() => patch(a.id, { authorized: true })}>{AGENTS_COPY.authorise}</Button>
                ) : (
                  <Button onClick={() => setUndeploy(a)}>{AGENTS_COPY.undeploy}</Button>
                )}
                <Button
                  emphasis="secondary"
                  aria-haspopup="menu"
                  aria-expanded={menu?.id === a.id}
                  onClick={(e) => setMenu(menu?.id === a.id ? null : { id: a.id, anchor: e.currentTarget })}
                >
                  {AGENTS_COPY.more}
                </Button>
              </>
            ) : (
              <Button onClick={() => setDeploy({ agent: a, edit: false })}>{AGENTS_COPY.deploy}</Button>
            )}
            warning={a.pending > 0 ? {
              icon: <img src={WARNING_ICON} alt="" className="block size-full" />,
              message: AGENTS_COPY.pending(a.pending),
              action: { label: AGENTS_COPY.viewRequests, onSelect: () => setDetails(a) },
            } : undefined}
            footer={hasFooter ? (
              <>
                {a.deployed && a.schedule ? (
                  <Inline gap={2} align="center">
                    <Text as="span" size="inherit" tone="inherit">{`${AGENTS_COPY.frequency} : ${a.schedule.frequency}`}</Text>
                    <Button emphasis="tertiary" size="sm" icon={EDIT} label={AGENTS_COPY.editSchedule} onClick={() => setSchedule(a)} />
                    <Button emphasis="tertiary" size="sm" icon={DELETE} label={AGENTS_COPY.deleteSchedule}
                      onClick={() => { patch(a.id, { schedule: undefined }); toast.success(AGENTS_COPY.scheduleDeleted); }} />
                  </Inline>
                ) : a.deployed && a.supportsSchedule ? (
                  <Button emphasis="tertiary" size="sm" icon={PLUS} onClick={() => setSchedule(a)}>{AGENTS_COPY.newSchedule}</Button>
                ) : null}
                {a.sampleDocument ? (
                  <Inline gap={2} align="center">
                    <Text as="span" size="inherit" tone="inherit">{`${AGENTS_COPY.defaultDocument} : `}</Text>
                    <Button emphasis="tertiary" size="sm" icon={DETAILED_VIEW} onClick={() => setPreview(a)}>{a.sampleDocument}</Button>
                  </Inline>
                ) : null}
              </>
            ) : undefined}
          />
        );
      })}

      {/*  More ▾ — Books' order: Edit Preference, the OAuth row, the status flip. */}
      {menu && menuAgent ? (
        <Menu
          anchor={menu.anchor}
          open
          onClose={() => setMenu(null)}
          align="end"
          label={`${menuAgent.name} actions`}
          entries={[
            { id: 'edit', label: AGENTS_COPY.editPreference, onSelect: () => { setMenu(null); setDeploy({ agent: menuAgent, edit: true }); } },
            ...(menuAgent.deploymentType === 'useroauth' && menuAgent.authorized
              ? [{ id: 'reauth', label: AGENTS_COPY.reauthorise, onSelect: () => setMenu(null) }] : []),
            ...(menuAgent.deploymentType === 'useroauth' && !menuAgent.authorized
              ? [{ id: 'undeploy', label: AGENTS_COPY.undeploy, onSelect: () => { setMenu(null); setUndeploy(menuAgent); } }] : []),
            {
              id: 'status',
              label: menuAgent.status === 'active' ? AGENTS_COPY.inactive : AGENTS_COPY.active,
              onSelect: () => {
                const next = menuAgent.status === 'active' ? 'inactive' : 'active';
                setMenu(null);
                patch(menuAgent.id, { status: next });
                toast.success(AGENTS_COPY.statusUpdated(next));
              },
            },
          ]}
        />
      ) : null}

      {deploy ? (
        <DeployDialog
          agent={deploy.agent}
          edit={deploy.edit}
          onClose={() => setDeploy(null)}
          onConfirm={(type, vendor, model) => {
            if (deploy.edit) {
              patch(deploy.agent.id, { vendor, model });
              toast.success(AGENTS_COPY.preferenceUpdated);
            } else {
              //  Books deploys, then (for OAuth) waits on the consent window;
              //  the agent comes back deployed and running.
              patch(deploy.agent.id, {
                deployed: true, status: 'active', deploymentType: type, authorized: type !== 'useroauth', vendor, model,
              });
            }
            setDeploy(null);
          }}
        />
      ) : null}

      <Modal
        open={Boolean(undeploy)}
        variant="classic"
        width="sm"
        title={AGENTS_COPY.undeployTitle}
        onRequestClose={() => setUndeploy(null)}
        primaryAction={{
          label: AGENTS_COPY.undeploy,
          onSelect: () => {
            if (undeploy) patch(undeploy.id, { deployed: false, status: 'inactive', deploymentType: undefined, schedule: undefined });
            setUndeploy(null);
            toast.success(AGENTS_COPY.configurationDeleted);
          },
        }}
        secondaryAction={{ label: AGENTS_COPY.cancel, onSelect: () => setUndeploy(null) }}
      >
        <Text size="body">{AGENTS_COPY.undeployMessage}</Text>
      </Modal>

      {schedule ? (
        <ScheduleDialog
          agent={schedule}
          onClose={() => setSchedule(null)}
          onSave={(s) => { patch(schedule.id, { schedule: s }); setSchedule(null); toast.success(AGENTS_COPY.scheduleSaved); }}
        />
      ) : null}

      <Modal
        open={Boolean(preview)}
        variant="classic"
        width="lg"
        title={preview?.sampleDocument ?? ''}
        onRequestClose={() => setPreview(null)}
      >
        <Text size="body">{preview ? DOCUMENT_PREVIEW(preview.templateName) : ''}</Text>
      </Modal>
    </Stack>
  );
}

/* ── Agent Deployment / Edit Agent Preference ──────────────────────────── */

function DeployDialog({ agent, edit, onClose, onConfirm }: {
  agent: AiAgent;
  edit: boolean;
  onClose: () => void;
  onConfirm: (type: DeployType, vendor: string, model: string) => void;
}) {
  const steps = edit ? [DEPLOY_COPY.steps.provider] : [DEPLOY_COPY.steps.preference, DEPLOY_COPY.steps.provider];
  const options = DEPLOY_OPTIONS.filter((o) => agent.deployTypes.includes(o.value));
  const firstVendor = agent.vendor ?? agent.vendors[0]?.id ?? '';
  const [step, setStep] = useState(1);
  const [type, setType] = useState<DeployType>(agent.deploymentType ?? options[0]?.value ?? 'digitalemployee');
  const [vendor, setVendor] = useState(firstVendor);
  const [model, setModel] = useState(agent.model ?? agent.models[firstVendor]?.[0]?.id ?? '');
  const last = step === steps.length;
  const onProvider = steps[step - 1] === DEPLOY_COPY.steps.provider;
  const ready = Boolean(vendor && model);

  return (
    <Modal
      open
      variant="classic"
      width="lg"
      title={edit ? DEPLOY_COPY.editTitle : DEPLOY_COPY.title}
      onRequestClose={onClose}
      backAction={step > 1 ? { label: DEPLOY_COPY.back, icon: LEFT_ARROW, onSelect: () => setStep((s) => s - 1) } : undefined}
      primaryAction={last
        ? { label: edit ? DEPLOY_COPY.editConfirm : DEPLOY_COPY.confirm, disabled: !ready, onSelect: () => onConfirm(type, vendor, model) }
        : { label: DEPLOY_COPY.next, disabled: onProvider && !ready, onSelect: () => setStep((s) => s + 1) }}
      secondaryAction={{ label: AGENTS_COPY.cancel, onSelect: onClose }}
    >
      <Stack gap={0}>
        <StepStrip steps={steps} current={step} label="Deployment steps" className="mb-bs-3" />
        {!onProvider ? (
          <Stack gap={0} className="pt-bs-4">
            <Stack gap={0} className="mb-bs-4 text-agents-ink">
              <Text size="body" tone="inherit">{DEPLOY_COPY.choosePreference}</Text>
            </Stack>
            <OptionCardGroup
              label={DEPLOY_COPY.choosePreference}
              hideLabel
              appearance="radio"
              value={type}
              onChange={(v) => setType(v as DeployType)}
              options={options.map((o) => ({ value: o.value, title: o.title, description: o.description }))}
            />
          </Stack>
        ) : (
          <Stack gap={8} className="pt-bs-4">
            <Text size="body">{DEPLOY_COPY.chooseProvider}</Text>
            <PreferenceRow label={DEPLOY_COPY.provider} required>
              {({ labelId }) => (
                <ComboSelect
                  ariaLabelledby={labelId}
                  required
                  options={agent.vendors.map((v) => ({ value: v.id, label: v.label }))}
                  value={vendor}
                  onChange={(v) => { setVendor(v); setModel(agent.models[v]?.[0]?.id ?? ''); }}
                />
              )}
            </PreferenceRow>
            <PreferenceRow label={DEPLOY_COPY.model} required>
              {({ labelId }) => (
                <ComboSelect
                  ariaLabelledby={labelId}
                  required
                  options={(agent.models[vendor] ?? []).map((m) => ({ value: m.id, label: m.label }))}
                  value={model}
                  onChange={setModel}
                />
              )}
            </PreferenceRow>
          </Stack>
        )}
      </Stack>
    </Modal>
  );
}

/* ── New Schedule / Edit schedule ──────────────────────────────────────── */

function ScheduleDialog({ agent, onClose, onSave }: {
  agent: AiAgent;
  onClose: () => void;
  onSave: (s: AgentSchedule) => void;
}) {
  const [frequency, setFrequency] = useState<AgentSchedule['frequency']>(agent.schedule?.frequency ?? 'daily');
  const [every, setEvery] = useState(String(agent.schedule?.interval ?? 1));
  const [excludeWeekends, setExcludeWeekends] = useState(agent.schedule?.excludeWeekends ?? false);
  const [day, setDay] = useState(SCHEDULE_COPY.days[1]);
  const [start, setStart] = useState(agent.schedule?.start ?? '');
  const unit = SCHEDULE_COPY.frequencies.find((f) => f.id === frequency)?.unit ?? '';

  return (
    <Modal
      open
      variant="classic"
      width="lg"
      title={agent.schedule ? AGENTS_COPY.editSchedule : AGENTS_COPY.newSchedule}
      onRequestClose={onClose}
      primaryAction={{
        label: SCHEDULE_COPY.save,
        disabled: !Number(every) || !start,
        onSelect: () => onSave({ frequency, interval: Number(every), excludeWeekends, start }),
      }}
    >
      <Stack gap={8}>
        <PreferenceRow label={SCHEDULE_COPY.frequency} required>
          {({ labelId }) => (
            <ComboSelect
              ariaLabelledby={labelId}
              required
              options={SCHEDULE_COPY.frequencies.map((f) => ({ value: f.id, label: f.label }))}
              value={frequency}
              onChange={(v) => setFrequency(v as AgentSchedule['frequency'])}
            />
          )}
        </PreferenceRow>
        <Inline gap={4} align="center" wrap>
          <Text as="span" size="body-sm" tone="secondary">{SCHEDULE_COPY.runEvery}</Text>
          <Stack gap={0} className="w-20">
            <FieldInput value={every} onChange={setEvery} type="number" ariaLabel={`Every how many ${unit}`} />
          </Stack>
          <Text as="span" size="body-sm" weight="semibold">{unit}</Text>
          {frequency === 'daily' ? (
            <Checkbox label={SCHEDULE_COPY.excludeWeekends} selection={excludeWeekends ? 'checked' : 'unchecked'}
              onSelectionChange={(s) => setExcludeWeekends(s === 'checked')} />
          ) : null}
        </Inline>
        {frequency === 'weekly' ? (
          <PreferenceRow label={SCHEDULE_COPY.executeOn} required>
            {({ labelId }) => (
              <ComboSelect ariaLabelledby={labelId} required options={SCHEDULE_COPY.days.map((d) => ({ value: d, label: d }))}
                value={day} onChange={setDay} />
            )}
          </PreferenceRow>
        ) : null}
        <PreferenceRow label={SCHEDULE_COPY.start} required>
          {({ labelId }) => (
            <FieldInput type="datetime-local" value={start} onChange={setStart} ariaLabelledby={labelId} />
          )}
        </PreferenceRow>
      </Stack>
    </Modal>
  );
}

/* ── The agent's Details page ──────────────────────────────────────────── */

type HistoryRow = (typeof AGENT_HISTORY.rows)[number];

function AgentDetails({ agent, onBack }: { agent: AiAgent; onBack: () => void }) {
  const toast = useToast();
  const [open, setOpen] = useState<HistoryRow | null>(null);
  const [reply, setReply] = useState('');

  return (
    <Stack gap={0}>
      {/*  Books: `left-arrow` back to the list, then "Details" (h3), padding 10 / 20. */}
      <Inline gap={2} align="center" className="pb-10">
        <Button emphasis="tertiary" intent="neutral" icon={LEFT_ARROW} label={`Back to ${agent.name}`} onClick={onBack} />
        <Text as="h3" size="heading" weight="regular">{AGENT_HISTORY.title}</Text>
      </Inline>
      <Table
        caption={`${agent.name} — execution history`}
        rowKey={(r: HistoryRow) => r.id}
        rows={AGENT_HISTORY.rows}
        columns={[
          ...AGENT_HISTORY.columns.map((c) => ({ id: c.id, header: c.label, cell: (r: HistoryRow) => r.inputs[c.id] ?? '' })),
          {
            id: 'details_view',
            header: '',
            cell: (r: HistoryRow) => (
              <Button emphasis="tertiary" size="sm" onClick={() => { setReply(''); setOpen(r); }}>{AGENTS_COPY.viewDetails}</Button>
            ),
          },
        ]}
      />

      <Modal
        open={Boolean(open)}
        variant="classic"
        width="lg"
        title={AGENT_HISTORY.modalTitle}
        onRequestClose={() => setOpen(null)}
        primaryAction={open?.status === 'Pending' ? {
          label: AGENT_HISTORY.proceed,
          onSelect: () => { setOpen(null); toast.success(AGENTS_COPY.messageSent); },
        } : undefined}
        secondaryAction={{ label: AGENTS_COPY.cancel, onSelect: () => setOpen(null) }}
      >
        <Stack gap={5}>
          <Text size="body">{AGENT_HISTORY.modalDescription}</Text>
          <ChatThread label="Agent execution history" turns={(open?.result ?? []).map((m, i) => ({ id: String(i), message: m.message }))} />
          {open?.status === 'Pending' ? (
            <FieldInput multiline rows={3} value={reply} onChange={setReply} placeholder={AGENT_HISTORY.placeholder} ariaLabel={AGENT_HISTORY.placeholder} />
          ) : null}
        </Stack>
      </Modal>
    </Stack>
  );
}
