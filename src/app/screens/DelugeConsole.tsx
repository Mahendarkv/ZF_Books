import { useEffect, useState } from 'react';
import {
  Avatar, Banner, Button, ComboSelect, FieldInput, Icon, IconTile, Inline, Modal, PreferenceRow, Stack, StatusBadge, Surface, Table, Text, useToast,
} from '@canon';
import type { TableColumn } from '@canon';
import { CONSOLE_COPY as K, DRE_COPY } from '../data/dre';
import type { VerifiedEmail } from '../data/dre';
import {
  EMAIL_RE, RESEND_COOLDOWN_MS, addEmail, changeAdmin, removeEmail,
  resendEmail, simulateVerified, useEmails, useOrg,
} from './useDre';

const O = DRE_COPY.org;
const E = DRE_COPY.email;

/*  A label on the left in a quiet tone, its value beside it — one repeated unit.  */
function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <Inline gap={6} align="center" className="py-5">
      <Text tone="secondary" className="w-panel-sm shrink-0">{label}</Text>
      <Stack gap={0} className="min-w-0">{children}</Stack>
    </Inline>
  );
}

/**
 * The profile card — a narrow card on the left, the way a profile page reads:
 * who this org is, and who administers it. Edit is a quiet icon button at the
 * corner; it opens the dialog where the name and the admin are changed.
 */
function ProfileCard() {
  const org = useOrg();
  const toast = useToast();
  const admin = org.members.find((m) => m.id === org.adminId);

  const [open, setOpen] = useState(false);
  const [adminId, setAdminId] = useState(org.adminId);
  const [confirming, setConfirming] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const admins = org.members.filter((m) => m.role === 'admin');
  const next = org.members.find((m) => m.id === adminId);
  const adminChanged = adminId !== org.adminId;

  const start = () => { setAdminId(org.adminId); setError(null); setConfirming(false); setOpen(true); };
  const commit = async () => {
    setSaving(true);
    setError(null);
    try {
      if (adminChanged) await changeAdmin(adminId);
      toast.success(O.saved);
      setOpen(false);
    } catch (e) {
      setConfirming(false);
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setSaving(false);
    }
  };
  const submit = () => {
    if (adminChanged && !confirming) { setConfirming(true); return; }
    void commit();
  };

  return (
    <Surface pad={0} radius="2xl" border="default">
      <Inline gap={6} align="center" justify="between" className="px-10 py-8">
        <Inline gap={6} align="center">
          <IconTile icon="admin" size="md" tone="orange" />
          <Stack gap={0}>
            <Text weight="medium">{org.name}</Text>
            <Text size="caption" tone="tertiary">{`${K.fields.orgId} ${org.id}`}</Text>
          </Stack>
        </Inline>
        <Button emphasis="secondary" intent="neutral" size="sm" icon="edit" onClick={start}>{K.edit}</Button>
      </Inline>
      <Stack gap={0} className="px-10 pb-10">
        <Row label={K.fields.admin}>
          <Inline gap={4} align="center"><Avatar name={admin?.name ?? '?'} size="sm" /><Text weight="medium">{admin?.name}</Text></Inline>
        </Row>
        <Row label={K.fields.email}><Text>{admin?.email}</Text></Row>
        <Row label={K.fields.role}><StatusBadge status="approved">{K.roleAdmin}</StatusBadge></Row>
      </Stack>

      <Modal open={open} title={confirming ? O.confirmTitle : K.editTitle} width="sm"
        variant={confirming ? 'confirm' : 'default'}
        onRequestClose={() => { if (!saving) setOpen(false); }}
        primaryAction={{ label: confirming ? O.confirm : O.save, onSelect: submit, disabled: saving || !adminChanged }}
        secondaryAction={{ label: confirming ? 'Back' : O.cancel, onSelect: () => (confirming ? setConfirming(false) : setOpen(false)) }}>
        {confirming ? (
          <Text>{O.confirmBody(admin?.name ?? '', next?.name ?? '')}</Text>
        ) : (
          <Stack gap={6} className="min-h-panel-sm">
            {error && <Banner tone="danger" onDismiss={() => setError(null)}>{error}</Banner>}
            <PreferenceRow label={K.fields.admin} help={K.adminHelp} required>
              {({ labelId }) => (
                <ComboSelect ariaLabelledby={labelId} value={adminId} onChange={setAdminId} placeholder={O.adminPlaceholder} required
                  options={admins.map((m) => ({ value: m.id, label: `${m.name} (${m.email})` }))} />
              )}
            </PreferenceRow>
          </Stack>
        )}
      </Modal>
    </Surface>
  );
}

/** Verified senders — a card: title and Add on top, quiet rows, the note as a tinted foot. */
function VerifiedEmails() {
  const emails = useEmails();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [senderName, setSenderName] = useState('');
  const [touched, setTouched] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());

  //  Tick only while some pending row is still cooling down.
  const cooling = emails.some((e) => e.sentAt && e.status === 'pending' && e.sentAt + RESEND_COOLDOWN_MS > now);
  useEffect(() => {
    if (!cooling) return undefined;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [cooling]);

  const trimmed = email.trim();
  const nameProblem = senderName.trim() ? null : K.nameRequired;
  const problem = !EMAIL_RE.test(trimmed) ? E.invalid
    : emails.some((e) => e.email.toLowerCase() === trimmed.toLowerCase()) ? E.duplicate : null;

  const send = async () => {
    setTouched(true);
    if (problem || nameProblem) return;
    setSending(true);
    setError(null);
    try {
      await addEmail(trimmed, senderName);
      setNow(Date.now());
      toast.success(E.sent(trimmed));
      setOpen(false);
      setEmail('');
      setSenderName('');
      setTouched(false);
    } catch {
      setError(E.failed);
    } finally {
      setSending(false);
    }
  };

  const columns: TableColumn<VerifiedEmail>[] = [
    {
      id: 'name', header: K.cols.name,
      cell: (e) => <Text weight="medium">{e.name}</Text>,
    },
    { id: 'email', header: K.cols.email, cell: (e) => <Text>{e.email}</Text> },
    {
      id: 'status', header: K.cols.status,
      cell: (e) => (e.status === 'verified'
        ? <StatusBadge status="success">{E.status.verified}</StatusBadge>
        : <StatusBadge status="pending">{E.status.pending}</StatusBadge>),
    },
    {
      id: 'actions', header: '', align: 'end',
      cell: (e) => {
        const wait = e.sentAt ? Math.max(0, Math.ceil((e.sentAt + RESEND_COOLDOWN_MS - now) / 1000)) : 0;
        return (
          <Inline gap={2} justify="end">
            {e.status === 'pending' && (
              <>
                <Button emphasis="tertiary" size="sm" disabled={wait > 0}
                  onClick={() => { void resendEmail(e.email).then(() => { setNow(Date.now()); toast.success(E.sent(e.email)); }); }}>
                  {wait > 0 ? E.cooldown(wait) : E.resend}
                </Button>
                <Button emphasis="tertiary" intent="neutral" size="sm" onClick={() => simulateVerified(e.email)}>{E.simulate}</Button>
              </>
            )}
            <Button emphasis="tertiary" intent="neutral" size="sm" icon="delete" label={`${E.remove} ${e.email}`} disabled={Boolean(e.primary)}
              onClick={() => { void removeEmail(e.email).then(() => toast.info(E.removed(e.email))); }} />
          </Inline>
        );
      },
    },
  ];

  return (
    <Stack gap={6}>
      <Inline gap={6} align="center" justify="between">
        <Text as="h2" size="body-lg" weight="medium" className="m-0">{K.emailsTitle}</Text>
        <Button emphasis="secondary" intent="neutral" size="sm" icon="plus" onClick={() => { setError(null); setOpen(true); }}>{K.addEmail}</Button>
      </Inline>
      <Surface pad={0} radius="2xl" border="default" className="overflow-hidden">
        <Table caption={K.emailsTitle} columns={columns} rows={emails} rowKey={(e) => e.email} empty={<Text tone="secondary">{E.empty}</Text>} />
      </Surface>
      <Inline gap={4} align="start">
        <Icon name="info" size="sm" tone="primary" />
        <Text size="body-sm" tone="secondary"><Text as="span" size="inherit" weight="medium" tone="default">{K.noteLead} </Text>{K.note}</Text>
      </Inline>

      <Modal open={open} title={K.addTitle} width="sm"
        onRequestClose={() => { if (!sending) setOpen(false); }}
        primaryAction={{ label: K.sendVerification, onSelect: () => { void send(); }, disabled: sending }}
        secondaryAction={{ label: DRE_COPY.org.cancel, onSelect: () => setOpen(false) }}>
        <Stack gap={6}>
          <Text tone="secondary">{K.addBody}</Text>
          {error && <Banner tone="danger" onDismiss={() => setError(null)}>{error}</Banner>}
          <PreferenceRow label={K.nameLabel} required help={K.nameHelp} htmlFor="add-name">
            <FieldInput id="add-name" value={senderName} onChange={setSenderName} placeholder={K.namePlaceholder}
              invalid={touched && Boolean(nameProblem)} required />
            {touched && nameProblem && <Text size="caption" tone="danger">{nameProblem}</Text>}
          </PreferenceRow>
          <PreferenceRow label={K.addLabel} required htmlFor="add-email">
            <FieldInput id="add-email" type="email" value={email} onChange={(v) => { setEmail(v); setError(null); }}
              placeholder={E.placeholder} invalid={touched && Boolean(problem)} required />
            {touched && problem && <Text size="caption" tone="danger">{problem}</Text>}
          </PreferenceRow>
        </Stack>
      </Modal>
    </Stack>
  );
}

/** DELUGE SETTINGS → CONSOLE — the admin's profile, then the verified senders, in one half-width column. */
export function DelugeConsole() {
  return (
    <Stack gap={10} className="w-1/2 min-w-modal-lg">
      <ProfileCard />
      <VerifiedEmails />
    </Stack>
  );
}
