import { useState } from 'react';
import {
  AgingBar, Button, DashboardFooter, DashboardGrid, Divider, ForecastChart, HelpCard, Inline, InsightCard, Progress,
  Stack, Surface, TaskChecklist, Text, TypingText, UpdateFeed,
} from '@canon';
import {
  FOOTER_COLUMNS, FOOTER_COPYRIGHT, FOOTER_HELPLINE, FOOTER_SLIDES,
} from '../data/home-footer';
import {
  GS_EXPLORE, GS_HELP, GS_INTRO, GS_TASKS, GS_TASK_SECTIONS, RU_HELP, RU_LINKS, RU_UPDATES, ZIA,
} from '../data/home-tabs';
import { PAYABLES, RECEIVABLES, formatINR } from '../data/home';
import {
  ARROW_THIN_RIGHT, CALENDAR, COPY, CURRENCY, PAYMENTS_MADE, PAYMENT_RECEIVED, PLAY, SPARKLE, VIDEO_TUTORIAL,
  VIEW_JOURNAL,
} from '../data/books-glyphs';

/**
 * Home's other three tabs, as Books draws them (zohobooks_web): Getting Started
 * (templates/home/gettingstarted.hbs → GsTasks + IntroBooksCommon), Recent
 * Updates (application-recentupdates.hbs) and Zia's Summary
 * (templates/home/zia-summary.hbs). Composed from `@canon` only.
 */

const open = (url: string) => window.open(url, '_blank', 'noopener,noreferrer');
const img = (src: string, size: number, alt = '') => <img src={src} alt={alt} width={size} height={size} />;

/* ── Getting Started ─────────────────────────────────────────────────────── */

/* ── the footer ─────────────────────────────────────────────────────────── */

/** Books' dashboard footer (dashboardfooter.hbs) — the Dashboard, Getting
 *  Started and Recent Updates tabs all end with it, full-bleed (`-mx-10`
 *  undoes the tab panel's 20, as Books' `margin: 50px -20px -50px` does). */
export function HomeFooter({ flush = false }: { flush?: boolean }) {
  const s = FOOTER_SLIDES;
  return (
    <DashboardFooter
      flush={flush}
      className="-mx-10"
      announcements={[
        {
          id: 'mobile', title: s.mobile.title, description: s.mobile.description,
          device: { phone: s.mobile.phone, qr: s.mobile.qr, qrAlt: s.mobile.qrAlt, link: s.mobile.learnMore },
        },
        {
          id: 'windows',
          art: <img src={s.windows.art} alt="" className="block w-full h-auto max-w-dash-window mb-bs-7" />,
          title: s.windows.title, description: s.windows.description, descriptionLink: s.windows.inlineLink,
          link: { label: 'Get it from Microsoft', href: s.windows.store, badge: s.windows.badge },
        },
        {
          id: 'guides', title: s.guides.title, description: s.guides.description, narrow: true,
          extra: <img src={s.guides.art} alt="" className="block w-full h-auto mb-bs-7" />,
          link: s.guides.link,
        },
      ]}
      columns={FOOTER_COLUMNS.map((c) => ({
        title: c.title,
        //  "Contact Support" opens Books' support form; here, a mail to support.
        links: c.links.map((l) => (l.href ? l : { label: l.label, onSelect: () => { window.location.href = 'mailto:support@zohobooks.com'; } })),
      }))}
      helpline={{
        icon: <img src={FOOTER_HELPLINE.icon} alt="" className="block size-full" />,
        hours: FOOTER_HELPLINE.hours, line: FOOTER_HELPLINE.line, languages: FOOTER_HELPLINE.languages,
      }}
      copyright={FOOTER_COPYRIGHT}
    />
  );
}

export function GettingStarted({ onNavigate }: { onNavigate: (section: string, create?: boolean) => void }) {
  const [tasks] = useState(GS_TASKS);
  const [active, setActive] = useState(() => GS_TASKS.find((t) => !t.done)?.id ?? GS_TASKS[0].id);
  const pct = Math.round((tasks.filter((t) => t.done).length / tasks.length) * 100);

  return (
    <Stack gap={0}>
      {/*  A — Books' task band (gs-tasks.hbs:106): FULL-BLEED. The Home tabs pad
           their panel 20 on the sides and top; Books' `.fill-container` +
           `me-n5` cancel exactly that, so the #F7F7FE band runs edge to edge
           straight under the tab rule, square, 25 above and below, with its
           column two-thirds wide and centred (`col-lg-8`, no max width). The
           inset, rounded card it used to be is the padding the user flagged. */}
      {/*  Books' colours and off-ramp sizes sit on plain Stack wrappers, never as a
           second class on a Surface/Text/Button: the canon's `cn` joins without
           resolving conflicts, so a duplicate `bg-*` or `text-*` loses or wins by
           stylesheet order. Text uses `size`/`tone="inherit"` under them. */}
      <Stack gap={0} className="-mx-10 -mt-10 py-bs-6 bg-gs-panel text-gs-ink">
        <Stack gap={0} className="mx-auto w-2/3">
          <Stack gap={0} className="py-bs-4">
            <Text as="h2" size="inherit" weight="inherit" tone="inherit" className="text-books-22 leading-books font-semibold">{GS_INTRO.title}</Text>
            <Stack gap={0} className="my-bs-2 text-gs-muted">
              <Text size="body" tone="inherit">{GS_INTRO.subtitle}</Text>
            </Stack>
          </Stack>

          {/*  The overview video (#E8F2FF, radius 10), then the Live Webinar row
               (#E6EFFC) as its foot — one card, no rule between. */}
          <Stack gap={0} className="mb-bs-6 overflow-hidden rounded-xlg bg-gs-video">
            <Inline gap={0} align="center" className="px-bs-4">
              <Stack gap={0} className="py-bs-4 flex-none">
                <img src={GS_INTRO.video.thumbnail} alt="" className="block h-auto max-h-gs-thumb w-auto rounded-xlg transition-transform duration-400 hover:scale-103 motion-reduce:transition-none" />
              </Stack>
              <Stack gap={0} className="flex-1 min-w-0 ms-bs-4">
                <Text as="h3" size="inherit" weight="inherit" tone="inherit" className="pb-bs-2 text-books-15 font-semibold">{GS_INTRO.video.title}</Text>
                <Text size="body" tone="inherit" className="pb-bs-4">{GS_INTRO.video.description}</Text>
                <Inline gap={5}>
                  {GS_INTRO.video.languages.map((l) => (
                    <Button key={l} emphasis="secondary" size="sm" icon={<img src="/illustrations/books/home/pill-play.svg" alt="" className="block size-full" />}>{l}</Button>
                  ))}
                </Inline>
              </Stack>
            </Inline>
            <Inline gap={2} align="center" wrap className="px-bs-4 py-bs-3 bg-gs-webinar">
              {img(GS_INTRO.webinar.icon, 16)}
              <Stack gap={0} className="text-gs-muted">
                <Text as="span" size="body" tone="inherit">{GS_INTRO.webinar.label}</Text>
              </Stack>
              <Text as="span" size="body" tone="inherit">{GS_INTRO.webinar.text}</Text>
              <Button emphasis="tertiary" size="sm" onClick={() => open('https://www.zoho.com/in/books/webinars/')}>
                {GS_INTRO.webinar.link}
              </Button>
            </Inline>
          </Stack>

          {/*  The task card — Books' `.gs-box`: white, SQUARE, `0 1px 6px` at 6%,
               no border — with Mark as Completed and the progress in its header. */}
          <Stack gap={0} className="bg-surface-default shadow-gs-box">
            <Inline gap={8} align="center" justify="between" className="px-bs-4 py-bs-3">
              <Inline gap={6} align="center">
                <Text as="h3" size="subheading" weight="medium" tone="inherit">{GS_INTRO.tasksTitle}</Text>
                <Button emphasis="secondary" size="sm">{GS_INTRO.markCompleted}</Button>
              </Inline>
              {/*  Books' progress: a quarter of the header's width, beside the title. */}
              <Inline gap={4} align="center" className="w-1/4 min-w-field-sm">
                <Progress value={pct} tone="success" label={`${pct}% of the set-up tasks completed`} />
                <Text as="span" size="subheading" tone="success" className="flex-none">{pct}%</Text>
                <Text as="span" size="body" tone="tertiary" className="flex-none">Completed</Text>
              </Inline>
            </Inline>
            <TaskChecklist
              label="Set-up tasks"
              tasks={tasks}
              activeId={active}
              onActiveChange={setActive}
              onAction={(id) => { const s = GS_TASK_SECTIONS[id]; if (s && s.section !== 'home') onNavigate(s.section, s.create); }}
            />
          </Stack>
        </Stack>
      </Stack>

      {/*  B, C, D, E — explore: header, feature cards, advanced features, videos. */}
      <Stack gap={10} className="mx-auto w-full max-w-integration-card pt-15">
        <Stack gap={2} align="center">
          <Text as="h2" size="title" weight="medium">{GS_EXPLORE.title}</Text>
          <Text size="body-lg" tone="secondary">{GS_EXPLORE.subtitle}</Text>
        </Stack>

        <DashboardGrid>
          {GS_EXPLORE.cards.map((c) => (
            <Surface key={c.id} tone="default" radius="sm" border="divider" elevation="raised" pad={10}>
              <Inline gap={10} align="start">
                {img(c.icon, 35)}
                <Stack gap={3} className="flex-1 min-w-0">
                  <Text as="h3" size="body-lg" weight="semibold">{c.title}</Text>
                  <Text size="body" tone="tertiary">{c.description}</Text>
                  {c.url ? (
                    <Inline gap={2} align="center">
                      <Text as="span" size="body-sm" tone="secondary" truncate>{c.url}</Text>
                      <Button emphasis="tertiary" size="sm" icon={COPY} label="Copy portal URL" />
                    </Inline>
                  ) : null}
                  <Inline gap={8} align="center" className="pt-2">
                    <Button emphasis="secondary" size="sm">{c.cta}</Button>
                    <Button emphasis="tertiary" size="sm" icon={PLAY}>Watch &amp; Learn</Button>
                  </Inline>
                </Stack>
              </Inline>
            </Surface>
          ))}
        </DashboardGrid>

        <Surface tone="default" radius="sm" border="divider" elevation="raised" pad={8}>
          <Stack gap={6}>
            <Text as="h3" size="body" weight="medium">{GS_EXPLORE.advancedTitle}</Text>
            <Inline gap={12} wrap>
              {GS_EXPLORE.advanced.map((a) => (
                <Inline key={a.id} gap={3} align="center">
                  {img(a.icon, 16)}
                  <Button emphasis="tertiary" size="sm">{a.label}</Button>
                </Inline>
              ))}
            </Inline>
          </Stack>
        </Surface>

        <Divider />
        <Inline gap={10} align="stretch" wrap>
          {GS_EXPLORE.videos.map((v) => (
            <Surface key={v.id} tone="default" radius="sm" border="divider" pad={0} className="flex-1 min-w-0 overflow-hidden">
              <Inline gap={8} align="center">
                <Surface tone="sunken" radius="none" pad={6}>
                  <img src={v.thumbnail} alt="" width={130} height={100} />
                </Surface>
                <Stack gap={3} className="flex-1 min-w-0 py-6 pe-6">
                  <Text as="h3" size="body" weight="semibold">{v.title}</Text>
                  {v.points.map((p) => (
                    <Inline key={p} gap={3} align="center">
                      <img src="/illustrations/books/home/blue-tick.svg" alt="" width={12} height={12} className="block flex-none" />
                      <Text as="span" size="body" tone="tertiary">{p}</Text>
                    </Inline>
                  ))}
                </Stack>
              </Inline>
            </Surface>
          ))}
        </Inline>
        <Inline justify="end">
          <Button emphasis="tertiary" size="sm" iconRight={<Stack gap={0} className="size-icon-xs">{ARROW_THIN_RIGHT}</Stack>}>View More</Button>
        </Inline>
        <Divider />

        {/*  F — the help row. */}
        <Inline gap={10} align="start" wrap>
          {GS_HELP.map((h) => (
            <Inline key={h.id} gap={8} align="start" className="flex-1 min-w-0 basis-field-md">
              {img(h.icon, 50)}
              <Stack gap={2} className="min-w-0">
                <Text as="h3" size="body" weight="semibold">{h.title}</Text>
                <Text size="body" tone="tertiary">{h.description}</Text>
                <Inline><Button emphasis="tertiary" size="sm" iconRight={<Stack gap={0} className="size-icon-xs">{ARROW_THIN_RIGHT}</Stack>}>{h.link}</Button></Inline>
              </Stack>
            </Inline>
          ))}
          <Stack gap={4} align="center" className="flex-1 min-w-0 basis-field-sm">
            <Text size="body" weight="semibold">Follow us and stay up to date</Text>
            <Inline gap={6}>
              <Button emphasis="tertiary" size="sm">Instagram</Button>
              <Button emphasis="tertiary" size="sm">Twitter</Button>
              <Button emphasis="tertiary" size="sm">YouTube</Button>
            </Inline>
          </Stack>
        </Inline>
      </Stack>
      <HomeFooter />
    </Stack>
  );
}

/* ── Recent Updates ──────────────────────────────────────────────────────── */

export function RecentUpdates() {
  return (
    //  Books' layout (home.scss:3280-3311): the timeline column is 60% of the
    //  body (max 1024, 40 above and below) on the left; the 280 help column
    //  sits on the right and sticks while the timeline scrolls.
    <>
    <Inline gap={10} align="start" justify="between" className="-mt-2 pb-bs-8">
      <UpdateFeed
        className="w-3/5 max-w-update-column py-bs-9"
        entries={RU_UPDATES.map((u) => ({ id: u.id, date: u.date, title: u.title, emphasis: u.emphasis, children: u.text }))}
        more={RU_LINKS.more}
      />

      {/*  Books sticks this 150 from the top of #home-screen, which is its own
           135 sticky header plus 15. The canon's Home header scrolls away
           rather than pinning, so the same "15 under whatever stays on screen"
           is 15 under the top bar. */}
      <Stack gap={0} className="flex-none w-update-aside sticky top-bs-4">
        <HelpCard
          art={RU_HELP.banner}
          eyebrow={{ icon: VIEW_JOURNAL, label: RU_HELP.label }}
          title={RU_HELP.title}
          actions={[
            { label: RU_HELP.primary, href: RU_LINKS.helpDoc, emphasis: 'primary' },
            { label: RU_HELP.faq, href: RU_LINKS.faq, emphasis: 'link' },
          ]}
        >
          {RU_HELP.text}
        </HelpCard>
        <HelpCard
          band
          className="mt-bs-6"
          eyebrow={{ icon: VIDEO_TUTORIAL, label: RU_HELP.videoLabel }}
          actions={[{ label: RU_HELP.videoLink, href: RU_LINKS.youtube, emphasis: 'link' }]}
        >
          {RU_HELP.videoText}
        </HelpCard>
      </Stack>
    </Inline>
    {/*  Books renders the dashboard footer here too, with no gap above it. */}
    <HomeFooter flush />
    </>
  );
}

/* ── Zia's Summary ───────────────────────────────────────────────────────── */

export function ZiaSummary({ onNavigate }: { onNavigate?: (section: string) => void }) {
  const more = { label: ZIA.more, onSelect: () => onNavigate?.('reports') };
  const common = {
    period: ZIA.period, periodIcon: CALENDAR, insightsLabel: ZIA.insightsLabel, insightsIcon: SPARKLE, bulb: ZIA.bulb,
  };
  const arTotal = RECEIVABLES.current + RECEIVABLES.overdue;
  const apTotal = PAYABLES.current + PAYABLES.overdue;
  return (
    //  Books' zia-summary.hbs: full-bleed (`mx-n5`) on the diagonal wash, 40
    //  above and below; a centred column 70% wide (at least 920) with 40 inside.
    //  The greeting types in over 3s; then the cards drop in together.
    <Inline gap={0} justify="center" className="-mx-10 -mt-10 py-bs-9 bg-zia-wash">
      <Stack gap={0} className="w-7/10 min-w-zia-column px-bs-9 box-border">
        <Inline gap={0} align="center" className="mb-bs-4">
          <img src={ZIA.icon} alt="" width={18} height={18} className="block flex-none size-books-icon-lg" />
          <TypingText as="h2" className="ms-bs-2 me-auto text-zia-intro font-regular text-text-default">{ZIA.intro}</TypingText>
        </Inline>

        <InsightCard
          {...common}
          icon={CURRENCY}
          title={ZIA.pl.title}
          description={ZIA.pl.description}
          chartTitle={ZIA.pl.chartTitle}
          chart={<ForecastChart label={ZIA.pl.chartTitle} actual={ZIA.pl.actual} forecast={ZIA.pl.forecast} format={formatINR} delay={3100} />}
          insights={ZIA.pl.insights}
          more={more}
        />
        <InsightCard
          {...common}
          icon={PAYMENT_RECEIVED}
          title={ZIA.ar.title}
          description={ZIA.ar.description}
          chartTitle={ZIA.ar.chartTitle}
          chart={(
            <AgingBar total={formatINR(arTotal)} label={`${ZIA.ar.chartTitle} by age`} format={formatINR} segments={[
                { id: 'current', label: 'Current', value: RECEIVABLES.current, tone: 'current' },
              { id: 'overdue', label: 'Overdue', value: RECEIVABLES.overdue, tone: 'overdue' },
            ]} />
          )}
          insights={ZIA.ar.insights}
        />
        <InsightCard
          {...common}
          icon={PAYMENTS_MADE}
          title={ZIA.ap.title}
          description={ZIA.ap.description}
          chartTitle={ZIA.ap.chartTitle}
          chart={(
            <AgingBar total={formatINR(apTotal)} label={`${ZIA.ap.chartTitle} by age`} format={formatINR} segments={[
                { id: 'current', label: 'Current', value: PAYABLES.current, tone: 'current' },
              { id: 'overdue', label: 'Overdue', value: PAYABLES.overdue, tone: 'overdue' },
            ]} />
          )}
          insights={ZIA.ap.insights}
        />
      </Stack>
    </Inline>
  );
}
