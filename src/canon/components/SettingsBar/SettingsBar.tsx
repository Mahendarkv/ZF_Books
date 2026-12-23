import { useEffect, useId, useRef, useState } from 'react';
import type { ReactNode, RefObject } from 'react';
import { Icon } from '../../icons';
import { cn } from '../../utils/cn';

/**
 * SETTINGS BAR — the bar at the top of the settings area. ZF-SETTINGS-BAR.md.
 *
 * ── IT REPLACES THE TOP BAR. THAT IS THE WHOLE DESIGN. ───────────────────────
 * §1: this is not a second bar stacked under the product chrome. Entering
 * settings swaps one full-width bar for another, and that swap is what tells the
 * user they have left the product and entered a configuration mode. Stacking
 * them would say the opposite — that settings is just another page.
 *
 * Two consequences the spec draws out, and both are load-bearing:
 *
 * · **The gutter is the page's column, not TopBar's 20.** ZF-SETTINGS-PAGE.md
 *   §2.1 amends the original reasoning: the bar was built to keep TopBar's
 *   leading edge so nothing shifted sideways, but TopBar is *gone* in settings,
 *   so the only alignment left that matters is with the page beneath. Content
 *   sits in the same centred 1292 column; the background stays full-bleed.
 * · **The height does NOT match.** 48 → 72, deliberately. A vertical change
 *   reads as a mode change, which is exactly the message.
 *
 * ── WHY IT OWNS THE SCROLL CONTAINER ─────────────────────────────────────────
 * `position: sticky` needs an unclipped scroll ancestor and a positioned parent
 * for the sentinel. A screen cannot supply either without a styled bare element,
 * which rule 4 rejects — correctly, because "the settings region scrolls and the
 * bar sticks to it" is a design decision. So the component takes `children` and
 * renders the region itself. It is the bar plus the scroll context the bar
 * requires, and there is no correct way to split those.
 *
 * ── BOOKS' BAND, EXACTLY (7 Dec 2026) ─────────────────────────────────────────
 * The user asked for the settings bar "same as in Zoho Books", so the band is
 * Books' `.settings-dboard-header` (zohobooks_web templates/settings.hbs,
 * layout.scss) at both levels: a white band with a 1px edge, rounded 0 0 16 16
 * and the faint 0 4 20 shadow; content 98% wide in the three-track grid below.
 *  · LEFT — the product mark as a button that leaves settings (Books'
 *    `takeMeBack`), a 40px rule, then — only on a settings page — a bordered
 *    back button that returns to All Settings, then "All Settings" (18 medium)
 *    with the organisation under it (12, `text-neutral-1500`).
 *  · CENTRE — a 300 × 40 field on `#F6F6FA`, no border, its placeholder
 *    "Search settings ( / )" centred with the glyph beside it. Focused it grows
 *    to 350, gains its border, and the placeholder and glyph move to the start.
 *    `/` anywhere outside a field focuses it, which is what the "( / )" says.
 *  · RIGHT — "Close Settings" on `#F6F6FA` with Books' red cross.
 *
 * ── THE THREE-TRACK GRID ─────────────────────────────────────────────────────
 * §3.1 is the thing that is easy to get wrong and hard to notice. The search is
 * centred on the BAR, not between the clusters: two `minmax(0, 1fr)` tracks
 * resolve equal by definition, so the middle track sits on the centre line
 * whatever the sides contain. A flex row with spacers puts it 5px off and makes
 * it DRIFT every time the title's length changes.
 *
 * `minmax(0, 1fr)` rather than `1fr`, and `min-w-0` on both the brand and the
 * title: a bare `1fr` takes its content as an automatic minimum, so the brand
 * refuses to shrink and paints over the search — measured at 1590px of brand
 * inside a 586px track, with the ellipsis hidden underneath the field.
 */
export interface SettingsBarProps {
  /** The settings area's `<h1>`. Truncates; the full string stays in `title`. */
  title?: string;
  /**
   * The product's own mark — an instance swap in Figma, a node here.
   *
   * §6 treats this as a BRAND ASSET: it does not inherit `currentColor`, does
   * not change in Dark, and must not be recoloured or swapped for a ZF icon.
   * A monochrome product glyph that DOES follow the theme is a deliberate
   * departure the caller makes, not something this component decides.
   */
  mark: ReactNode;
  /**
   * The organisation the settings belong to, under the title. Settings are
   * per-org, so which org you are configuring is not decoration — it is the
   * single most important qualifier on every destination below.
   */
  org?: string;
  searchPlaceholder?: string;
  showSearch?: boolean;
  showClose?: boolean;
  onSearch?: (query: string) => void;
  onClose: () => void;
  /**
   * WHICH SETTINGS LEVEL THIS BAR IS SITTING ON — and this is ONE axis, not
   * four props, which is the whole reason it exists.
   *
   * ZF-SETTINGS-NAV.md §2.3 files this as open item 60: level 1 overrides the
   * bar's corner radii and hides its rule on the instance, "fine for one
   * consumer and wrong for two". Four things change between the levels:
   *
   *   | | `flush` (level 0) | `floating` (level 1) |
   *   | gutter    | the page's 1292 column, 110 | the rail's first glyph, 22 |
   *   | radius    | none                        | `0 0 12 12`               |
   *   | rule      | shown                       | hidden (§2.3)             |
   *   | scrolling | owns the scroll container   | a static grid row         |
   *
   * All four are perfectly correlated — there is no drawn design with a flush
   * bar at a rail gutter, or a floating bar that also owns a scroller. By
   * CLAUDE.md's modelling test 4 ("does one value mean ignore another axis?")
   * that makes them one dimension with two values, not four booleans whose
   * sixteen combinations are mostly nonsense.
   *
   * §2.2 is why the gutter rides along rather than being its own prop: the rule
   * was never "the bar's gutter is 110", it is "the bar's left content aligns
   * with whatever is directly beneath it". Level 0 has a centred column
   * beneath, level 1 has a 240 rail. The gutter is a consequence of the dock,
   * not an independent choice.
   */
  dock?: 'flush' | 'floating';
  /**
   * Level 1's back control — Books' `zb-branded-back-button`: a bordered
   * square with a small left caret, between the rule and the title, that
   * returns to All Settings. Omitted (level 0), there is no back button; the
   * title and organisation stay as they are at both levels, as in Books.
   */
  onBack?: () => void;
  /**
   * `floating` only. The bar no longer owns a scroller, so it cannot observe
   * its own sentinel — the shell owns the body scroller and reports upward.
   * Books' band keeps one faint shadow whatever the scroll, so this is only
   * reported on `data-state` for hosts that want it.
   */
  scrolled?: boolean;
  /** `floating` only, below `settings-nav`: reveals the rail as a drawer. */
  onToggleNav?: () => void;
  navOpen?: boolean;
  navToggleRef?: RefObject<HTMLButtonElement | null>;
  /** The settings content that scrolls under the bar. `flush` only. */
  children?: ReactNode;
  className?: string;
}

export function SettingsBar({
  title = 'All Settings',
  mark,
  org,
  searchPlaceholder = 'Search settings ( / )',
  showSearch = true,
  showClose = true,
  onSearch,
  onClose,
  dock = 'flush',
  onBack,
  scrolled: scrolledProp,
  onToggleNav,
  navOpen = false,
  navToggleRef,
  children,
  className,
}: SettingsBarProps) {
  const sentinel = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const [ownScrolled, setOwnScrolled] = useState(false);
  const [query, setQuery] = useState('');
  const searchId = useId();
  const floating = dock === 'floating';
  const scrolled = floating ? Boolean(scrolledProp) : ownScrolled;

  useEffect(() => {
    if (floating) return undefined;
    const el = sentinel.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(
      ([e]) => setOwnScrolled(!e.isIntersecting),
      { threshold: 1 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [floating]);

  /*  §9.2 — Escape leaves settings, but never from inside the search (where it
      clears the field) and never from inside an open dialog (which owns its
      own Escape). `closest('dialog[open]')` covers every overlay the canon has.

      `/` focuses the search — the "( / )" in Books' placeholder is a promise.
      Not while typing in a field, and not with a modifier, so it never eats a
      real slash or a browser shortcut.  */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const inDialog = Boolean(t && typeof t.closest === 'function' && t.closest('dialog[open]'));
      if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey && !inDialog) {
        const editable = t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
        if (!editable && search.current) {
          e.preventDefault();
          search.current.focus();
        }
        return;
      }
      if (e.key !== 'Escape') return;
      if (t && typeof t.closest === 'function') {
        if (t.closest('[data-zf-settings-search]')) return;
        if (inDialog) return;
      }
      onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  /*  Two things this component cannot fix but must not fail silently on.  */
  useEffect(() => {
    if (import.meta.env.PROD) return;
    if (document.querySelectorAll('[role="banner"]').length > 1) {
      console.error(
        'SettingsBar: two banners on the page. The settings bar REPLACES TopBar — '
        + 'render one or the other, never both.',
      );
    }
    let el = floating ? null : (bar.current?.parentElement ?? null);
    while (el && el !== document.body) {
      const o = getComputedStyle(el).overflow;
      if (o.includes('hidden') || o.includes('clip')) {
        console.error(`SettingsBar: an ancestor has overflow:${o} — sticky will not work.`, el);
        break;
      }
      el = el.parentElement;
    }
    const port = floating
      ? null
      : (bar.current?.closest('[data-zf-settings-scrollport]') as HTMLElement | null);
    if (port && port.scrollHeight <= port.clientHeight + 1 && port.clientHeight > window.innerHeight) {
      console.error(
        'SettingsBar: its scroll container is taller than the viewport, so it never '
        + 'scrolls and the bar cannot stick. Give the host a definite height.',
        port,
      );
    }
  }, [floating]);

  const header = (
  <header
    ref={bar}
    role="banner"
    data-zf-settings-bar
    data-state={scrolled ? 'scrolled' : 'rest'}
    className={cn(
      //  Books' `.settings-dboard-header`: white, a 1px #F1F1FA edge, rounded
      //  0 0 16 16, `0 4px 20px #21263C05` — the same at rest and scrolled.
      'box-border flex justify-center w-full bg-surface-default',
      'border border-solid border-settings-band-edge rounded-b-2xl shadow-settings-card',
      !floating && 'sticky top-0 z-20',
    )}
  >
    <div className="grid items-center grid-cols-settings w-settings-band h-settings-bar">
    {/*  BRAND. `min-w-0` + `max-w-full` + `overflow-hidden`, all three: the
         track clamps the width, `min-w-0` lets the flex item shrink below its
         content, and the clip makes the excess disappear rather than paint
         over the search. */}
    <div className="col-start-1 justify-self-start flex items-center min-w-0 max-w-full overflow-hidden">
      {/*  §6.6 — the drawer toggle, only where the drawer exists. */}
      {floating && onToggleNav ? (
        <button
          ref={navToggleRef}
          type="button"
          onClick={onToggleNav}
          aria-expanded={navOpen}
          aria-label={navOpen ? 'Hide settings navigation' : 'Show settings navigation'}
          className={cn(
            'hidden max-settings-nav:inline-grid place-items-center flex-none',
            'size-settings-back rounded-md border-0 cursor-pointer',
            'bg-transparent text-icon-default',
            'transition-colors motion-reduce:transition-none',
            'hover:bg-surface-hover active:bg-surface-pressed',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
          )}
        >
          <Icon name="sidebar-collapse" size="md" tone="inherit" />
        </button>
      ) : null}
      {/*  THE MARK IS A BUTTON. Books' settings logo is an icon button that
           leaves settings (`takeMeBack`, labelled "Close Settings"): 25px mark,
           padding 5 7 7, radius 8, #F6F6FA on hover. The mark keeps its brand
           colour — `brand/*` does not flip with the mode. */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close Settings"
        data-zf-settings-home
        className={cn(
          'flex-none grid place-items-center box-border cursor-pointer',
          'w-settings-logo-w h-settings-logo-h pb-1 rounded-lg border-0',
          'bg-transparent text-brand-solid',
          'transition-colors duration-200 motion-reduce:transition-none',
          'hover:bg-settings-well',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
        )}
      >
        <span aria-hidden className="grid place-items-center size-settings-logo-mark">
          {mark}
        </span>
      </button>
      {/*  Books' `.separationline.mx-2.h-40px`: a 1px #E0E0E0 rule, 40 tall,
           5 before it and 13 after (its own 8px padding plus the 5). */}
      <span
        aria-hidden
        data-zf-settings-divider
        className="flex-none w-px h-20 ms-settings-rule-before me-settings-rule-after bg-chrome-divider"
      />
      {onBack ? (
        /*  §3.4 — a REAL button, not a link: it returns to All Settings within
            the settings surface. Books' `zb-branded-back-button`: 1px #D7D5E2
            border, radius 6, padding 12 10 round an 8px caret; on hover it
            fills with the primary colour and the caret turns white.  */
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to All Settings"
          data-zf-settings-back
          className={cn(
            'flex-none grid place-items-center box-border cursor-pointer',
            'w-settings-return-w h-settings-return-h me-5 mb-1',
            'rounded-md border border-solid border-settings-back-edge',
            'bg-transparent text-text-default',
            'transition-all duration-200 motion-reduce:transition-none',
            'hover:bg-settings-back-hover hover:border-settings-back-hover hover:text-primary-on-primary',
            'focus-visible:bg-settings-back-hover focus-visible:border-settings-back-hover',
            'focus-visible:text-primary-on-primary',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
          )}
        >
          <svg viewBox="0 0 512 512" aria-hidden focusable="false" fill="currentColor"
            className="block size-settings-caret">
            <path d="M397 400.1 254 256l142.9-144.1c25.5-25.7 25.4-67.3-.3-92.8-25.7-25.6-67.2-25.4-92.7.3L115.1 209.8c-25.4 25.6-25.4 66.9 0 92.5L304 492.7c12.8 12.9 29.7 19.4 46.5 19.4 16.7 0 33.4-6.4 46.2-19.1 25.6-25.6 25.8-67.2.3-92.9z" />
          </svg>
        </button>
      ) : null}
      {/*  "All Settings" at BOTH levels, as Books has it — the page you are on
           is named by the rail and the page, not the band. 18 medium, line
           1.3; the organisation under it at 12 regular, truncating at 235. */}
      <div className="min-w-0 flex flex-col">
        <h1 title={title}
          className="m-0 truncate text-heading leading-settings-title font-medium text-text-default">
          {title}
        </h1>
        {org ? (
          <span title={org}
            className="block max-w-settings-org truncate text-body-sm font-regular text-settings-org">
            {org}
          </span>
        ) : null}
      </div>
    </div>
    {showSearch ? (
      <form
        role="search"
        data-zf-settings-search
        className="group/search col-start-2 justify-self-center relative"
        onSubmit={(e) => e.preventDefault()}
      >
        <label htmlFor={searchId} className="sr-only">Search settings</label>
        {/*  Books' `.settings-dboard-search .form-control`. The placeholder is
             14 and CENTRED at rest; focused, the field grows 300 → 350, gains
             a 1px border on a clear fill, and the placeholder moves to the
             start. Typed text is the body's 13. */}
        <input
          ref={search}
          id={searchId}
          type="search"
          placeholder={searchPlaceholder}
          value={query}
          onChange={(e) => { setQuery(e.target.value); onSearch?.(e.target.value); }}
          className={cn(
            'block box-border h-20 w-settings-search px-15 m-0',
            'rounded-settings border-0 border-solid border-border-default bg-settings-well',
            'text-body text-text-default',
            'placeholder:text-body-lg placeholder:text-settings-placeholder placeholder:text-center',
            'transition-all duration-200 motion-reduce:transition-none',
            'outline-none focus:w-settings-search-open focus:border focus:bg-transparent',
            'focus:placeholder:text-start',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
          )}
        />
        {/*  Books' search glyph, #2762D9, beside the centred placeholder — and
             at the start once the field is focused or holds a query. */}
        <svg
          viewBox="0 0 512 512"
          aria-hidden
          focusable="false"
          fill="currentColor"
          className={cn(
            'absolute top-1/2 -translate-y-1/2 size-icon-sm pointer-events-none',
            'text-settings-search-icon transition-all duration-200 motion-reduce:transition-none',
            query ? 'start-settings-search-glyph-open'
              : 'start-settings-search-glyph group-focus-within/search:start-settings-search-glyph-open',
          )}
        >
          <path d="M455 455a25 25 0 0 1-35.4 0l-81.3-81.2a32.2 32.2 0 0 1-.9-44.7 137 137 0 0 0-101-229.5h-.5a136 136 0 0 0-97 40.9 137.3 137.3 0 0 0 .6 192.7 136.4 136.4 0 0 0 139.2 33.6 25 25 0 0 1 15.3 47.6 187 187 0 0 1-190-46 187.5 187.5 0 0 1-.8-263 185.6 185.6 0 0 1 132.5-55.8h.8A187 187 0 0 1 385 350l69.9 69.8a25 25 0 0 1 0 35.4Z" />
        </svg>
      </form>
    ) : null}
    {showClose ? (
      /*  Books' `.close-settings`: #F6F6FA, radius 6, a transparent 1px border,
          padding 8 10, a 15px line; #F1F1FA on hover. The cross is Books'
          `cross_filled`, #FF5273, 12px.  */
      <button
        type="button"
        onClick={onClose}
        data-zf-settings-close
        className={cn(
          'col-start-3 justify-self-end me-settings-close-end box-border inline-flex items-center gap-2',
          'h-settings-close-h px-5 py-4 rounded-md border border-solid border-transparent',
          'cursor-pointer whitespace-nowrap',
          'bg-settings-well text-body leading-settings-close text-text-default',
          'transition-colors duration-200 motion-reduce:transition-none',
          'hover:bg-settings-well-hover',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
        )}
      >
        Close Settings
        {/*  Decorative: the label already says it. */}
        <svg viewBox="0 0 512 512" aria-hidden focusable="false" fill="currentColor"
          className="block flex-none size-icon-xs text-settings-close-icon">
          <path d="m313.3 255.5 121.2-121.2c15.3-16 14.7-41.5-1.3-56.8-15.5-14.8-40-14.8-55.5 0L256.5 198.7 135.3 77.5c-16-15.4-41.4-14.9-56.8 1.1-15 15.6-15 40.2 0 55.7l121.2 121.2L78.5 376.7c-15.9 15.5-16.2 40.9-.7 56.8s40.9 16.2 56.8.7l.7-.7 121.2-121.2 121.2 121.2c16 15.4 41.4 14.9 56.8-1.1 15-15.6 15-40.2 0-55.7L313.3 255.5z" />
        </svg>
      </button>
    ) : null}
    </div>
  </header>
  );

  /*  §2.3 / open item 60 — FLOATING RETURNS THE BAR AND NOTHING ELSE. At
      level 1 the shell owns the layout: the bar is grid row 1, the rail and
      the body are row 3, and all three are siblings.  */
  if (floating) return header;

  return (
    //  `relative` for the sentinel, and this element is the scroll container
    //  the sticky bar needs. `h-full` AND `flex-1`, because the host is not
    //  guaranteed to be a flex box (`#root` is a block).
    <div
      data-zf-settings-scrollport
      className={cn('relative h-full flex-1 min-h-0 overflow-y-auto bg-surface-canvas', className)}
    >
      {/*  §5 — ABSOLUTE, not in flow, so the bar's top sits at y=0. */}
      <div ref={sentinel} aria-hidden className="absolute inset-x-0 top-0 h-px pointer-events-none" />
      {header}
      {children}
    </div>
  );
}
