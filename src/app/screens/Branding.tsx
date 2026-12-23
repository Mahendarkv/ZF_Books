import {
  Button, Divider, Inline, LogoUpload, Stack, Text, ThemeSelection, Toggle, useToast,
} from '@canon';
import { BRANDING_COPY as B, PROFILE_COPY as C } from '../data/org-profile';
import { setBranding, useBranding } from './useBranding';

/**
 * SETTINGS → ORGANIZATION → BRANDING — Books' Branding page (zohobooks_web
 * templates/settings/preferences/branding/index.hbs, components/settings/
 * branding/theme-selection), for a Books India org:
 *  · Organization Logo: Books' dashed logo box (the same logo as Organization
 *    Profile) with its help and "Remove Logo";
 *  · Appearance and Accent Color, applied to the whole app the moment they are
 *    chosen, as Books does — the nav, the top bar, the current-page pill, the
 *    + tile, tabs, menus and primary buttons all follow;
 *  · "I'd like to keep Zoho branding for this organization", with its toggle.
 * There is no Save: every change here saves on its own and says so in a toast.
 */
export function Branding() {
  const toast = useToast();
  const { logo, accent, appearance, keepZohoBranding } = useBranding();

  return (
    <Stack gap={0} className="max-w-pref-body pe-10 pb-20">
      <Stack gap={0} className="mb-3 text-subheading text-pref-ink">
        <Text as="h2" size="inherit" weight="regular" tone="inherit" className="m-0">{B.logoHeading}</Text>
      </Stack>
      <Inline gap={0} align="start">
        <Stack gap={0} className="w-1/3 pe-bs-4">
          <LogoUpload
            variant="box"
            src={logo}
            label={C.uploadLogo}
            onUpload={(url) => { setBranding({ logo: url }); toast.success(B.logoUploaded); }}
            onError={(m) => toast.error(m)}
          />
        </Stack>
        <Stack gap={0} className="w-1/2 ps-bs-4 text-pref-ink">
          <Text size="body" tone="inherit" className="mb-2">{C.logoHelp}</Text>
          <Stack gap={0} className="text-pref-muted">
            {C.logoSize.map((l) => <Text key={l} size="body-sm" tone="inherit">{l}</Text>)}
          </Stack>
          {logo ? (
            <Inline gap={0} className="mt-2">
              <Button emphasis="tertiary" size="sm" onClick={() => { setBranding({ logo: null }); toast.success(B.logoRemoved); }}>
                {C.removeLogo}
              </Button>
            </Inline>
          ) : null}
        </Stack>
      </Inline>

      <Divider gap="none" className="mt-bs-9 mb-bs-6" />

      <ThemeSelection
        appearance={appearance}
        onAppearanceChange={(next) => {
          if (next === appearance) return;
          setBranding({ appearance: next });
          toast.success(B.themeSaved);
        }}
        accent={accent}
        onAccentChange={(next) => {
          if (next === accent) return;
          setBranding({ accent: next });
          toast.success(B.themeSaved);
        }}
        note={(
          <>
            {B.noteLabel}{' '}
            <Text as="span" size="inherit" tone="secondary">{B.themesNote}</Text>
          </>
        )}
      />

      <Divider gap="none" className="my-bs-6" />

      <Inline gap={8} align="start" justify="between">
        <Stack gap={0} className="flex-1 min-w-0">
          <Stack gap={0} className="text-subheading text-pref-ink">
            <Text as="h2" size="inherit" weight="regular" tone="inherit" className="m-0">{B.includeZoho}</Text>
          </Stack>
          <Stack gap={0} className="text-pref-muted">
            <Text size="body-sm" tone="inherit">{B.includeZohoNotes}</Text>
          </Stack>
        </Stack>
        <Toggle
          checked={keepZohoBranding}
          onCheckedChange={(v) => { setBranding({ keepZohoBranding: v }); toast.success(B.preferenceSaved); }}
          label={B.includeZoho}
          labelHidden
        />
      </Inline>
    </Stack>
  );
}
