import { useRef, useState } from 'react';
import type { ReactNode } from 'react';
import {
  Button, ComboSelect, Divider, FieldInput, FormFooter, Inline, LogoUpload, Modal, Popover, PrefAlert,
  PreferenceRow, RadioGroup, Stack, Text, useToast,
} from '@canon';
import {
  DATE_FORMATS, DATE_SEPARATORS, FISCAL_YEARS, INDIAN_STATES, INDUSTRIES, INITIAL_PROFILE, LANGUAGES, ORG,
  PROFILE_COPY as C, PROFILE_ERRORS, REPORT_BASIS, TIME_ZONES, formatDatePattern,
} from '../data/org-profile';
import type { OrgAddress, OrgProfileForm } from '../data/org-profile';
import { BRANDING_COPY } from '../data/org-profile';
import { setBranding, useBranding } from './useBranding';

/**
 * SETTINGS → ORGANIZATION → PROFILE — Books' Organization Profile
 * (zohobooks_web templates/settings/orgprofile.hbs, controllers/common/
 * settings/orgprofile.js, components/common/edit-orglogo, edit-orgaddress,
 * edit-organization-address), for a Books India org:
 *  · the logo widget (shared with Branding), name, industry, location;
 *  · the address shown read-only with Books' pencil, edited in a popover, then
 *    applied to new or to all transactions (Books' two-step popover);
 *  · website, the primary contact card, base currency (locked: the org has
 *    transactions), fiscal year, report basis, language, time zone, date
 *    format + separator, Company ID, additional fields, the address-format note;
 *  · Save / Cancel in the fixed footer with Privacy Policy. Save validates,
 *    asks Books' confirmations (all-transactions address, time zone), then
 *    toasts Books' reply; Cancel puts back the last saved values.
 */

const today = new Date();
const strip = (s: string) => s.trim();

/*  The 15px semibold block heading Books uses for Organization Logo and
    Primary Contact (`h4.font-medium.text-black-semibold.text-medium`).  */
function BlockHeading({ children }: { children: ReactNode }) {
  return (
    <Stack gap={0} className="mb-bs-4 text-books-15 font-medium text-pref-ink">
      <Text as="h2" size="inherit" weight="inherit" tone="inherit" className="m-0">{children}</Text>
    </Stack>
  );
}

/*  The header band's content: title, Books' ID pill and the setup video link. */
export function OrgProfileHeader() {
  return (
    <Inline gap={0} align="center" justify="between" grow>
      <Inline gap={0} align="center">
        <Text as="h1" size="title" weight="medium" className="m-0">{C.title}</Text>
        <Stack gap={0} className="ms-bs-3 px-4 pt-3 pb-bs-3 rounded-full bg-pref-badge text-body font-medium text-pref-ink">
          <Text as="span" size="inherit" weight="inherit" tone="inherit">{`${C.idLabel}: ${ORG.id}`}</Text>
        </Stack>
      </Inline>
      <Button
        emphasis="tertiary"
        intent="neutral"
        icon={<img src="/illustrations/books/home/pill-play.svg" alt="" width={16} height={16} />}
        iconRight="chevron-right"
        onClick={() => window.open(C.helpVideoUrl, '_blank', 'noopener,noreferrer')}
      >
        {C.helpVideo}
      </Button>
    </Inline>
  );
}

export function OrgProfile() {
  const toast = useToast();
  const { logo } = useBranding();
  const [saved, setSaved] = useState<OrgProfileForm>(INITIAL_PROFILE);
  const [form, setForm] = useState<OrgProfileForm>(INITIAL_PROFILE);
  const [errors, setErrors] = useState<Partial<Record<keyof typeof PROFILE_ERRORS, string>>>({});
  const [confirm, setConfirm] = useState<null | 'address' | 'timezone' | 'logo'>(null);
  const top = useRef<HTMLDivElement>(null);

  //  The address popover: edit, then choose where the change applies.
  const [pencil, setPencil] = useState<HTMLElement | null>(null);
  const [addrOpen, setAddrOpen] = useState(false);
  const [addrStep, setAddrStep] = useState<'edit' | 'apply'>('edit');
  const [draft, setDraft] = useState<OrgAddress>(INITIAL_PROFILE.address);
  const [applyAll, setApplyAll] = useState('false');
  const [addressChangedAll, setAddressChangedAll] = useState(false);

  const set = <K extends keyof OrgProfileForm>(key: K, value: OrgProfileForm[K]) => setForm((f) => ({ ...f, [key]: value }));
  const setAddr = (key: keyof OrgAddress, value: string) => setDraft((d) => ({ ...d, [key]: value }));

  const openAddress = () => {
    setDraft(form.address);
    setAddrStep('edit');
    setApplyAll('false');
    setAddrOpen(true);
  };
  const saveAddress = () => {
    set('address', draft);
    setAddressChangedAll(applyAll === 'true');
    setAddrOpen(false);
  };

  const validate = () => {
    const e: typeof errors = {};
    if (!strip(form.name)) e.name = PROFILE_ERRORS.name;
    if (!strip(form.industry)) e.industry = PROFILE_ERRORS.industry;
    if (!strip(form.address.state)) e.state = PROFILE_ERRORS.state;
    if (strip(form.website) && !/^(https?:\/\/)?[\w-]+(\.[\w-]+)+\S*$/i.test(strip(form.website))) e.website = PROFILE_ERRORS.website;
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const commit = () => {
    setSaved(form);
    setAddressChangedAll(false);
    setConfirm(null);
    toast.success(C.saved);
  };
  //  Books' order (orgprofile.js saveOrgProfile): the all-transactions address
  //  warning first, then the time zone warning, then the save.
  const afterAddress = () => {
    if (form.timeZone !== saved.timeZone && ORG.hasTransactions) {
      setConfirm('timezone');
      return;
    }
    commit();
  };
  const save = () => {
    if (!validate()) {
      top.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
      return;
    }
    if (addressChangedAll) {
      setConfirm('address');
      return;
    }
    afterAddress();
  };
  const cancel = () => {
    setForm(saved);
    setErrors({});
    setAddressChangedAll(false);
  };

  const dateOptions = DATE_FORMATS.map((d) => ({
    value: d.value,
    group: d.group,
    label: `${d.separated ? d.value.replace(/\//g, form.separator) : d.value} [ ${formatDatePattern(d.value, today, form.separator)} ]`,
  }));
  const separated = DATE_FORMATS.find((d) => d.value === form.dateFormat)?.separated ?? false;
  const errorList = Object.values(errors).filter(Boolean) as string[];

  return (
    <Stack gap={0} className="max-w-pref-body pe-10 pb-20">
      <Stack gap={0} className="scroll-mt-10">
        <div ref={top} />
      </Stack>
      {errorList.length ? <PrefAlert tone="danger" items={errorList} className="mb-bs-6" /> : null}

      {/*  Organization Logo — Books' small upload widget beside its help. */}
      <BlockHeading>{C.logoHeading}</BlockHeading>
      <Inline gap={0} align="start">
        <LogoUpload
          src={logo}
          label={C.uploadLogo}
          onUpload={(url) => { setBranding({ logo: url }); toast.success(BRANDING_COPY.logoUploaded); }}
          onRemove={() => setConfirm('logo')}
          onError={(m) => toast.error(m)}
        />
        <Stack gap={0} className="ps-bs-6 w-1/2 text-pref-ink">
          <Text size="body" tone="inherit" className="mb-2">{C.logoHelp}</Text>
          <Stack gap={0} className="text-pref-muted">
            {C.logoSize.map((l) => <Text key={l} size="body-sm" tone="inherit">{l}</Text>)}
          </Stack>
        </Stack>
      </Inline>
      <Divider gap="none" className="my-bs-6" />

      <PreferenceRow label={C.name} required htmlFor="org-name">
        <FieldInput id="org-name" value={form.name} onChange={(v) => set('name', v)} invalid={Boolean(errors.name)} required />
      </PreferenceRow>

      <PreferenceRow label={C.industry} required help={C.industryHelp}>
        {({ labelId }) => (
          <ComboSelect
            ariaLabelledby={labelId}
            options={INDUSTRIES.map((i) => ({ value: i, label: i }))}
            value={form.industry}
            onChange={(v) => set('industry', v)}
            creatable
            clearable
            invalid={Boolean(errors.industry)}
            required
          />
        )}
      </PreferenceRow>

      <PreferenceRow label={C.location} required>
        {({ labelId }) => (
          <ComboSelect ariaLabelledby={labelId} options={[{ value: 'India', label: 'India' }]} value={form.location} onChange={(v) => set('location', v)} disabled />
        )}
      </PreferenceRow>

      {/*  Organization Address — read-only fields and Books' pencil. */}
      <PreferenceRow label={C.address} help={C.addressHelp} span="wide">
        <Inline gap={4} align="start">
          <Stack gap={5} className="w-2/3">
            <FieldInput value={form.address.attention} onChange={() => undefined} placeholder={C.attention} ariaLabel={C.attention} disabled />
            <FieldInput value={form.address.street1} onChange={() => undefined} placeholder={C.street1} ariaLabel={C.street1} disabled />
            <FieldInput value={form.address.street2} onChange={() => undefined} placeholder={C.street2} ariaLabel={C.street2} disabled />
            <Inline gap={4}>
              <Stack gap={0} className="flex-1"><FieldInput value={form.address.city} onChange={() => undefined} placeholder={C.city} ariaLabel={C.city} disabled /></Stack>
              <Stack gap={0} className="flex-1"><FieldInput value={form.address.pin} onChange={() => undefined} placeholder={C.pin} ariaLabel={C.pin} disabled /></Stack>
            </Inline>
            <Inline gap={4}>
              <Stack gap={0} className="flex-1"><FieldInput value={form.address.state} onChange={() => undefined} placeholder={C.state} ariaLabel={C.state} disabled invalid={Boolean(errors.state)} /></Stack>
              <Stack gap={0} className="flex-1"><FieldInput value={form.address.phone} onChange={() => undefined} placeholder={C.phone} ariaLabel={C.phone} disabled /></Stack>
            </Inline>
            <FieldInput value={form.address.fax} onChange={() => undefined} placeholder={C.fax} ariaLabel={C.fax} disabled />
            <Inline gap={0}>
              <Button emphasis="tertiary" intent="neutral" size="sm" iconRight="chevron-right">{C.addressFormat}</Button>
            </Inline>
          </Stack>
          <Button
            emphasis="tertiary"
            size="sm"
            icon="edit"
            label={C.editAddress}
            aria-haspopup="dialog"
            aria-expanded={addrOpen}
            onClick={(e) => { setPencil(e.currentTarget); openAddress(); }}
          />
        </Inline>
      </PreferenceRow>

      <Popover anchor={pencil} open={addrOpen} onClose={() => setAddrOpen(false)} label={addrStep === 'edit' ? C.editAddressTitle : C.updateAddressTitle} width="auto" inset="flush">
        <Stack gap={0} className="w-pref-popover">
          <Inline gap={4} align="center" justify="between" className="px-bs-4 py-bs-3 border-0 border-b border-solid border-pref-edge">
            <Text as="h2" size="body-lg" weight="medium" className="m-0">{addrStep === 'edit' ? C.editAddressTitle : C.updateAddressTitle}</Text>
            <Button emphasis="tertiary" intent="danger" size="sm" icon="close" label="Close this popup" onClick={() => setAddrOpen(false)} />
          </Inline>
          {addrStep === 'edit' ? (
            <Stack gap={4} className="px-bs-4 pt-bs-4 pb-bs-3">
              <PopField label={C.attention}><FieldInput value={draft.attention} onChange={(v) => setAddr('attention', v)} placeholder={C.attention} ariaLabel={C.attention} /></PopField>
              <PopField label={C.addressLabel}>
                <Stack gap={4}>
                  <FieldInput value={draft.street1} onChange={(v) => setAddr('street1', v)} placeholder={C.street1} ariaLabel={C.street1} />
                  <FieldInput value={draft.street2} onChange={(v) => setAddr('street2', v)} placeholder={C.street2} ariaLabel={C.street2} />
                </Stack>
              </PopField>
              <Inline gap={4} align="start">
                <Stack gap={0} className="flex-1"><PopField label={C.city}><FieldInput value={draft.city} onChange={(v) => setAddr('city', v)} placeholder={C.city} ariaLabel={C.city} /></PopField></Stack>
                <Stack gap={0} className="flex-1"><PopField label={C.pin}><FieldInput value={draft.pin} onChange={(v) => setAddr('pin', v)} placeholder={C.pin} ariaLabel={C.pin} /></PopField></Stack>
              </Inline>
              <Inline gap={4} align="start">
                <Stack gap={0} className="flex-1">
                  <PopField label={C.state}>
                    <ComboSelect inline options={INDIAN_STATES.map((s) => ({ value: s, label: s }))} value={draft.state} onChange={(v) => setAddr('state', v)} placeholder={C.state} ariaLabel={C.state} />
                  </PopField>
                </Stack>
                <Stack gap={0} className="flex-1"><PopField label={C.phone}><FieldInput value={draft.phone} onChange={(v) => setAddr('phone', v)} placeholder={C.phone} ariaLabel={C.phone} type="tel" /></PopField></Stack>
              </Inline>
              <PopField label={C.fax}><FieldInput value={draft.fax} onChange={(v) => setAddr('fax', v)} placeholder={C.fax} ariaLabel={C.fax} /></PopField>
            </Stack>
          ) : (
            <Stack gap={0} className="px-bs-8 py-bs-4">
              <RadioGroup
                label={C.updateAddressTitle}
                hideLabel
                layout="stacked"
                value={applyAll}
                onChange={setApplyAll}
                options={[
                  { value: 'false', label: C.updateNew, description: C.updateNewDescription },
                  { value: 'true', label: C.updateAll, description: C.updateAllDescription },
                ]}
              />
            </Stack>
          )}
          <Inline gap={5} align="center" className="px-bs-4 py-bs-3 border-0 border-t border-solid border-pref-edge">
            {addrStep === 'edit' ? (
              <>
                <Button onClick={() => setAddrStep('apply')}>{C.proceed}</Button>
                <Button emphasis="secondary" onClick={() => setAddrOpen(false)}>{C.cancel}</Button>
              </>
            ) : (
              <>
                <Button emphasis="secondary" icon="chevron-left" label="Back to Edit" onClick={() => setAddrStep('edit')} />
                <Button onClick={saveAddress}>{C.savePreference}</Button>
                <Button emphasis="secondary" onClick={() => setAddrOpen(false)}>{C.cancel}</Button>
              </>
            )}
          </Inline>
        </Stack>
      </Popover>

      <PreferenceRow label={C.website} htmlFor="org-website">
        <FieldInput id="org-website" type="url" value={form.website} onChange={(v) => set('website', v)} placeholder={C.website} invalid={Boolean(errors.website)} />
      </PreferenceRow>

      <Divider gap="none" />

      {/*  Primary Contact — Books' grey card: who sends, and how mail leaves. */}
      <Stack gap={0} className="mt-bs-7 mb-bs-7">
        <BlockHeading>{C.contact}</BlockHeading>
        <Inline gap={0} align="stretch" className="w-3/4 rounded-xlg bg-pref-disabled p-books-13">
          <Stack gap={0} className="w-5/12 pe-bs-4 border-0 border-e border-solid border-pref-edge">
            <Stack gap={0} className="mb-bs-3 text-body-sm font-medium uppercase text-pref-muted">
              <Text as="span" size="inherit" weight="inherit" tone="inherit">{C.sender}</Text>
            </Stack>
            <Text size="body-lg" weight="medium">{ORG.contactName}</Text>
            <Stack gap={0} className="text-pref-subtle"><Text size="body-sm" tone="inherit">{`(${ORG.contactEmail})`}</Text></Stack>
          </Stack>
          <Stack gap={0} className="flex-1 ps-bs-4">
            <Stack gap={0} className="mb-bs-3 text-body-sm font-medium uppercase text-pref-muted">
              <Text as="span" size="inherit" weight="inherit" tone="inherit">{C.emailFlow}</Text>
            </Stack>
            <Text size="body-lg" weight="medium">{C.senderAddress}</Text>
            <Stack gap={0} className="text-pref-subtle"><Text size="body-sm" tone="inherit">{`(${ORG.contactEmail})`}</Text></Stack>
          </Stack>
        </Inline>
      </Stack>

      <PreferenceRow label={C.baseCurrency} help={C.baseCurrencyHelp}>
        {({ labelId }) => (
          <Stack gap={2}>
            <ComboSelect ariaLabelledby={labelId} options={[{ value: 'INR', label: 'INR' }]} value={form.currency} onChange={(v) => set('currency', v)} disabled />
            <Stack gap={0} className="text-pref-muted"><Text size="body-sm" tone="inherit">{C.baseCurrencyLocked}</Text></Stack>
          </Stack>
        )}
      </PreferenceRow>

      <PreferenceRow label={C.fiscalYear}>
        {({ labelId }) => <ComboSelect ariaLabelledby={labelId} options={FISCAL_YEARS} value={form.fiscalYear} onChange={(v) => set('fiscalYear', v)} />}
      </PreferenceRow>

      <PreferenceRow label={C.reportBasis}>
        <RadioGroup label={C.reportBasis} hideLabel layout="stacked" value={form.reportBasis} onChange={(v) => set('reportBasis', v)} options={REPORT_BASIS} />
      </PreferenceRow>

      <PreferenceRow label={C.language} help={C.languageHelp}>
        {({ labelId }) => <ComboSelect ariaLabelledby={labelId} options={LANGUAGES} value={form.language} onChange={(v) => set('language', v)} />}
      </PreferenceRow>

      <PreferenceRow label={C.timeZone}>
        {({ labelId }) => <ComboSelect ariaLabelledby={labelId} options={TIME_ZONES} value={form.timeZone} onChange={(v) => set('timeZone', v)} />}
      </PreferenceRow>

      <PreferenceRow label={C.dateFormat}>
        {({ labelId }) => (
          <Inline gap={4} align="start">
            <Stack gap={0} className={separated ? 'w-2/3' : 'w-full'}>
              <ComboSelect ariaLabelledby={labelId} options={dateOptions} value={form.dateFormat} onChange={(v) => set('dateFormat', v)} />
            </Stack>
            {separated ? (
              <Stack gap={0} className="w-1/3">
                <ComboSelect ariaLabel={C.dateSeparator} options={DATE_SEPARATORS} value={form.separator} onChange={(v) => set('separator', v)} />
              </Stack>
            ) : null}
          </Inline>
        )}
      </PreferenceRow>

      <PreferenceRow label={C.companyId} htmlFor="org-company-id">
        <FieldInput id="org-company-id" value={form.companyId} onChange={(v) => set('companyId', v)} />
      </PreferenceRow>

      {/*  Additional Fields — Books' label / value table and "+ New Field". */}
      <Stack gap={0} className="pt-bs-5 mb-bs-5 border-0 border-t border-solid border-pref-edge">
        <Stack gap={0} className="mb-bs-2 text-books-15 font-medium text-pref-ink">
          <Text as="h2" size="inherit" weight="inherit" tone="inherit" className="m-0">{C.additionalFields}</Text>
        </Stack>
        <Stack gap={4} className="w-3/4">
          <Inline gap={8} className="text-label font-medium uppercase text-pref-muted">
            <Stack gap={0} className="flex-1"><Text as="span" size="inherit" weight="inherit" tone="inherit">{C.labelName}</Text></Stack>
            <Stack gap={0} className="flex-1"><Text as="span" size="inherit" weight="inherit" tone="inherit">{C.value}</Text></Stack>
          </Inline>
          {form.fields.map((f, i) => (
            <Inline key={f.id} gap={8}>
              <Stack gap={0} className="flex-1">
                <FieldInput value={f.label} placeholder="Label" ariaLabel={`${C.labelName} ${i + 1}`}
                  onChange={(v) => set('fields', form.fields.map((x) => (x.id === f.id ? { ...x, label: v } : x)))} />
              </Stack>
              <Stack gap={0} className="flex-1">
                <FieldInput value={f.value} placeholder={C.value} ariaLabel={`${C.value} ${i + 1}`}
                  onChange={(v) => set('fields', form.fields.map((x) => (x.id === f.id ? { ...x, value: v } : x)))} />
              </Stack>
            </Inline>
          ))}
          <Inline gap={0}>
            <Button emphasis="tertiary" size="sm" icon="plus-circle"
              onClick={() => set('fields', [...form.fields, { id: `f${Date.now()}`, label: '', value: '' }])}>
              {C.newField}
            </Button>
          </Inline>
        </Stack>
      </Stack>

      <Stack gap={0} className="w-3/4 mb-bs-6">
        <PrefAlert>
          <Text as="span" size="body-sm" tone="inherit">{C.addressInfo}{' '}</Text>
          <Button emphasis="tertiary" size="sm">{C.addressInfoLink}</Button>
        </PrefAlert>
      </Stack>

      <FormFooter>
        <Button onClick={save}>{C.save}</Button>
        <Button emphasis="secondary" onClick={cancel}>{C.cancel}</Button>
        <Inline gap={0} className="ms-auto">
          <Button emphasis="tertiary" size="sm" icon="lock" onClick={() => window.open(C.privacyUrl, '_blank', 'noopener,noreferrer')}>{C.privacy}</Button>
        </Inline>
      </FormFooter>

      <Modal
        open={confirm === 'logo'}
        variant="classic"
        width="xs"
        title={C.deleteLogoTitle}
        onRequestClose={() => setConfirm(null)}
        primaryAction={{ label: C.delete, onSelect: () => { setBranding({ logo: null }); setConfirm(null); toast.success(BRANDING_COPY.logoRemoved); } }}
        secondaryAction={{ label: C.cancel, onSelect: () => setConfirm(null) }}
      >
        <Text size="body">{C.deleteLogoMessage}</Text>
      </Modal>
      <Modal
        open={confirm === 'address' || confirm === 'timezone'}
        variant="confirm"
        width="xs"
        title={confirm === 'address' ? C.updateAddressTitle : C.timeZone}
        icon={<img src="/illustrations/books/caution.svg" alt="" width={32} height={32} />}
        onRequestClose={() => setConfirm(null)}
        primaryAction={{ label: C.proceed, onSelect: () => (confirm === 'address' ? afterAddress() : commit()) }}
        secondaryAction={{ label: C.cancel, onSelect: () => setConfirm(null) }}
      >
        <Text size="body">{confirm === 'address' ? C.addressWarn : C.timeZoneWarn}</Text>
      </Modal>
    </Stack>
  );
}

/*  A labelled field inside the address popover (Books' `col-form-label` above). */
function PopField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Stack gap={2}>
      <Stack gap={0} className="text-body text-pref-ink"><Text as="span" size="inherit" tone="inherit">{label}</Text></Stack>
      {children}
    </Stack>
  );
}
