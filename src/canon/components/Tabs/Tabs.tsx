import { useId, useRef } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent, ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { Icon } from '../../icons';
import type { IconName } from '../../icons';

/**
 * TABS — one record, several views of it.
 *
 * **No md on disk.** Measured off the reference and built to the ARIA Authoring
 * Practices tabs pattern, which is unusually worth following literally here:
 * tabs are the control people most often build out of buttons and `hidden`, and
 * the result announces as a row of buttons next to some text with no stated
 * relationship between them.
 *
 * ── THE FOUR THINGS THAT MAKE IT A TAB AND NOT A BUTTON ─────────────────────
 * **1 · One tab stop for the strip.** `role="tablist"` with a roving
 * `tabIndex` — Tab moves *past* the tabs to the panel, arrows move *between*
 * them. Three tabs that are three tab stops is three presses to reach the
 * content, and the content is what the user came for. 2.1.1.
 *
 * **2 · The panel is `aria-labelledby` its tab and the tab is `aria-controls`
 * its panel.** That pairing is the entire semantic content of the pattern. A
 * screen-reader user who lands in the panel is told which tab they are in.
 *
 * **3 · Selection follows focus, and the panel is `tabIndex={0}`.** Arrowing
 * onto a tab activates it — the APG's default for a cheap panel — and the panel
 * itself takes focus next, so Tab out of the strip lands *in* the content
 * rather than skipping it.
 *
 * **4 · The indicator is 2px, not 1.** A 1px underline sits directly on the
 * strip's own 1px bottom rule and the two read as one slightly darker hairline;
 * at 2 the selected tab is unambiguous. It is also drawn on `primary/default`
 * (4.32:1) with the label on `primary/text` (5.92) — the indicator is a
 * graphic and clears 1.4.11's 3:1; the label is text and clears 1.4.3's 4.5.
 * Using one role for both would fail one of the two.
 *
 * ── AND THE THING IT DELIBERATELY DOES NOT DO ───────────────────────────────
 * No `orientation="vertical"`, and no scrolling strip. A vertical tab list is a
 * different component with a different keyboard model (Up/Down, not Left/Right)
 * — §1's test: *if two values need different HTML, they are different
 * components*, and this one would need different behaviour as well.
 */
export interface TabItem {
  id: string;
  label: string;
  /** Announced after the label — "Activity, 12 items". Never colour alone. */
  badge?: string;
  /**
   * A glyph before the label — Books' ✧ on "Zia's Summary". Decorative: the
   * label carries the meaning, so the glyph is hidden from the accessible name.
   * Inherits the tab's colour, so it follows the selected and hover states.
   * A roster name, or a supplied `currentColor` mark — Books' own
   * `pro_inv_checklist` sparkle, drawn at its 12px (`icon-xs`).
   */
  icon?: IconName | ReactNode;
  disabled?: boolean;
}

export interface TabsProps {
  items: TabItem[];
  /**
   * HOW LOUDLY THE STRIP ASKS — and it is a size, not a place.
   *
   * `md` (14 / `body-lg`) is the strip inside a card: the invoice detail view,
   * where the tabs are one section of a longer page and must not out-shout the
   * record above them.
   *
   * `lg` (18 / `heading`) is the strip that IS the page's navigation: a
   * settings configuration page, where the tabs are the first thing under the
   * chrome and there is no heading for them to compete with. ZF's AI
   * Integration mock draws 18, and at 14 the strip reads as a sub-control of a
   * page that has nothing above it.
   */
  /**
   * `sm` (13 / `body`) is Books' settings sub-tab strip (zohobooks_web
   * `.sub-tab .nav-tabs-dashed`, base font size): the AI Integration page,
   * where a page title sits above the strip and the tabs must not compete
   * with it.
   */
  size?: 'sm' | 'md' | 'lg';
  /**
   * How the labels carry state.
   *   weighted (default) — selected is semibold `text/default`, the rest
   *     medium `text/secondary`: the label and the bar both say "you are here".
   *   plain — every label regular `text/default`, and the 3px bar ALONE marks
   *     the open tab. Books' Home tabs (Dashboard, Getting Started…) draw it
   *     this way; with no weight change there is nothing for the reserved
   *     semibold copy to protect, and nothing shifts either way.
   *   quiet — Books' settings sub-tabs: the selected label medium
   *     `text/default`, the rest regular `tab/text` (#4C526C), over the
   *     `tab/indicator` bar.
   */
  labels?: 'weighted' | 'plain' | 'quiet';
  value: string;
  onChange: (next: string) => void;
  /** Names the strip: "Invoice views". Required — `role="tablist"` needs one. */
  label: string;
  /**
   * Sits at the far end of the strip, on the same baseline as the tabs. For a
   * control that acts on whichever tab is open — a `Segmented` view switch, a
   * filter. NOT for a tab: anything in here is outside the arrow-key model.
   */
  trailing?: ReactNode;
  /**
   * How far the strip is inset from its container.
   *
   * `section` (default) — `space/15`, 30. For a card that is `pad={0}` so the
   * strip's rule can reach its edges: the strip supplies the inset itself.
   *
   * `none` — flush on BOTH axes, top padding included. A container that has
   * already inset its own content has usually also set the gap above the strip,
   * and `pt-10` on top of that gap is two owners for one number: the section
   * heading sat 40 clear of its own tabs. For
   * creation-page body being the case that found this: at `section` the tabs
   * sat 30 further in than the form labels above them, and the rule that is
   * supposed to be their shared baseline started in the wrong place.
   */
  inset?: 'section' | 'none' | 'bleed';
  /** The panel. One node — the caller decides what the active tab renders. */
  children: ReactNode;
  className?: string;
}

export function Tabs({
  items, size = 'md', labels = 'weighted', value, onChange, label, trailing, inset = 'section', children, className,
}: TabsProps) {
  const uid = useId();
  const stripRef = useRef<HTMLDivElement>(null);
  const tabId = (id: string) => `${uid}-tab-${id}`;
  const panelId = `${uid}-panel`;

  //  Disabled tabs are SKIPPED by the arrows rather than focused-and-inert.
  //  A menu row disabled in place is discoverable; a tab is a destination, and
  //  arrowing onto one you cannot open is a dead end with no way to know why.
  const reachable = items.filter((t) => !t.disabled);

  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
    const fwd = rtl ? 'ArrowLeft' : 'ArrowRight';
    const back = rtl ? 'ArrowRight' : 'ArrowLeft';
    const at = reachable.findIndex((t) => t.id === value);
    let next: number | null = null;
    if (e.key === fwd) next = (at + 1) % reachable.length;
    else if (e.key === back) next = (at - 1 + reachable.length) % reachable.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = reachable.length - 1;
    if (next === null || !reachable[next]) return;
    e.preventDefault();
    //  Selection follows focus — APG's default. `onChange` first so the panel
    //  has re-rendered by the time focus lands.
    onChange(reachable[next].id);
    stripRef.current
      ?.querySelector<HTMLButtonElement>(`#${CSS.escape(tabId(reachable[next].id))}`)
      ?.focus();
  };

  return (
    <div className={cn('flex flex-col min-h-0', className)}>
      {/* The strip's rule runs the FULL width, under the trailing control too —
          it is the boundary between chrome and content, not a decoration on the
          tabs. The indicator then sits on top of it. */}
      {/* TWO ELEMENTS, and that is the whole point: the padding is on the outer
          one and the RULE is on the inner one, so the rule starts at the first
          tab rather than at the card's edge.

          A `border-b` on the padded element spans its padding box and runs edge
          to edge — which reads as the card being divided in two, rather than as
          the tabs having a baseline. Inset, it starts under the first tab and
          ends level with the panel's own inset below, so the rule, the first
          tab's box and the content beneath it share one left edge.

          `pt-10` (20) and `px-15` (30) — both plain steps now. The 30 used to
          be `--zf-chrome-section-pad` because 30 was retired; it is declared as
          `space/15` since ZF-CREATE-PAGE.md §3.1, so the token is gone and the
          form grid and this strip share one owner for the number.

          `pt` only on the outer: the strip's bottom edge IS the rule, and
          padding under it is a gap the indicator would float above. */}
      <div className={cn(
        //  `bleed` pads NOTHING here, and that is the whole point. This
        //  wrapper is OUTSIDE the box carrying the rule, so any padding on it
        //  moves the rule inward — which is exactly the bug the first attempt
        //  shipped: `px-10` here put the rule at 20 and the `ps-10` meant for
        //  the tabs landed on top of it, at 40. The 20 belongs on the strip
        //  itself, where the border spans the padding box.
        //
        //  `pt-tab-lead` (15) under bleed, and NOT zero as first shipped. The
        //  mock's tab list sits at `top-0`, which I read as meaning no lead —
        //  but the 15 is on the first tab's LINK, so it is the gap between the
        //  panel's top edge and the labels, not internal padding that the
        //  height absorbs. Without it the labels sit flush against the chrome.
        //
        //  15 is off the spacing ramp, so it is `--zf-chrome-tab-lead`. It
        //  goes on this wrapper rather than the tab, so the rule travels down
        //  with the labels instead of the strip growing under them.
        inset === 'section' ? 'pt-10 px-15'
          : inset === 'bleed' ? 'pt-tab-lead px-0'
            : 'pt-0 px-0',
      )}>
      {/* `items-start`, and that matters: the row's height must be the TABLIST's
          — 28 — because the rule hangs off it and the indicator has to reach it.
          Under `items-stretch` the trailing wrapper's own natural height (24 + 8
          of padding = 32) set the row instead, the rule dropped to 32, the tab
          bottom stayed at 30, and the bar stopped 1px short of the line it is
          supposed to sit on. */}
      {/*  THE RULE IS ON THIS BOX, AND A BORDER SPANS THE PADDING BOX — which is
           what makes `bleed` possible at all. `ps-10` moves the first tab 20 in
           while the `border-b` still runs the element's full width, so the rule
           divides the whole panel and the tabs sit on the content's edge.

           ZF's AI Integration mock draws exactly that: the first tab's link has
           `padding-left: 20` and the tab list is `left-0 right-0`. Padding the
           tab itself would have been the other way to get there, but then the
           indicator — which is `inset-x-0` on the tab — would grow with the
           padding and stop matching the label. The mock is explicit that the
           bar is the width of the word: 50.664 for "Setup", against an 84.703
           tab. */}
      <div className={cn(
        'flex items-start border-b border-border-divider',
        //  THE GAP FOLLOWS THE SIZE, not the inset: a bigger label wants more
        //  air beside it, and tying it to the inset would have changed the two
        //  14px strips already shipped. `md` keeps 16. `lg` takes 30
        //  (`space/15`) against the mock's 28.08 — which is a Figma artefact
        //  (14.04 of padding on each of two tabs) rather than a designed
        //  number, and 30 is both the nearest step and the one this strip
        //  already uses for its `section` inset.
        size === 'lg' ? 'gap-15' : 'gap-8',
        inset === 'bleed' && 'ps-10',
      )}>
        <div
          ref={stripRef}
          role="tablist"
          aria-label={label}
          aria-orientation="horizontal"
          onKeyDown={onKeyDown}
          //  THE GAP MOVES HERE. With the tab's own inline padding gone, two
          //  labels would otherwise touch — the 16 between them used to be the
          //  two tabs' 8s meeting. Same rhythm, different owner, and now the
          //  space between tabs is one number instead of a sum.
          //  `sm` takes Books' 20 between settings sub-tabs (`.settings-container
          //  .nav-tabs-dashed .nav-link { padding-left: 20px }`).
          className={cn('flex items-center min-w-0', size === 'sm' ? 'gap-10' : 'gap-8')}
        >
          {items.map((t) => {
            const selected = t.id === value;
            return (
              <button
                key={t.id}
                id={tabId(t.id)}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={selected ? panelId : undefined}
                //  Roving: exactly one tab is tabbable, and it is the selected
                //  one — so Shift+Tab back into the strip returns you to where
                //  you were, not to the first tab.
                tabIndex={selected ? 0 : -1}
                disabled={t.disabled}
                onClick={() => onChange(t.id)}
                className={cn(
                  //  NO INLINE PADDING, and the height comes from the label
                  //  plus `pb-4` rather than from a fixed 40. Two consequences,
                  //  both wanted:
                  //
                  //  · the INDICATOR is exactly the width of its label. Padding
                  //    would make the bar 16 wider than the word it underlines,
                  //    which reads as an underlined button rather than a marked
                  //    word.
                  //  · the 8 is a real 8 — measured from the text to the rule.
                  //    Inside a fixed 40 with `items-center` it would have been
                  //    8 plus half the leftover leading, which is 14, and the
                  //    number in the spec would not be the number on screen.
                  //  `pb-6` — 12, `space/6`. Measured from the label's line box
                  //  to the rule, which is only true because the tab has no
                  //  fixed height: inside one, `items-center` would add half the
                  //  leftover leading and the 12 would render as 16 or more.
                  'relative inline-flex items-center gap-3 flex-none px-0',
                  //  Books' sub-tab bar sits closer to its 13px label.
                  size === 'sm' ? 'pb-5' : 'pb-6',
                  'border-0 bg-transparent cursor-pointer whitespace-nowrap',
                  //  14/20 — `body-lg`, a retired size re-entered on purpose and
                  //  declared in the guard's RETIRED_EXCEPTIONS. The ramp jumps
                  //  13 to 16 and a tab sits between: 13 reads as body text that
                  //  happens to be clickable, 16 competes with the heading.
                  size === 'lg' ? 'text-heading' : size === 'sm' ? 'text-body' : 'text-body-lg',
                  'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring',
                  'transition-colors duration-150 motion-reduce:transition-none',
                  //  One branch. Two `text-*` on one element are settled by the
                  //  stylesheet's emission order, not the className's.
                  //  One branch each. Two `text-*` or two `font-*` on one
                  //  element are settled by the stylesheet's emission order, not
                  //  the className's.
                  //  SELECTED IS BLACK, not blue. `text/default` at 15.15:1 —
                  //  the darkest text role there is. The blue is now spent on
                  //  hover instead, which makes the two states say different
                  //  things: black-and-semibold is "you are here", blue is "you
                  //  could go here".
                  //
                  //  The indicator stays `primary/default`, so the active tab is
                  //  a black label over a blue bar. That is the one place blue
                  //  still means "current", and it is a graphic rather than
                  //  text, so it is answering 1.4.11's 3:1 and not 1.4.3's 4.5.
                  t.disabled ? 'text-text-disabled cursor-default font-medium'
                    : labels === 'plain'
                      ? cn('text-text-default font-regular', !selected && 'hover:text-primary-text')
                      : labels === 'quiet'
                        ? (selected ? 'text-text-default font-medium' : 'text-tab-text font-regular hover:text-primary-text')
                      : selected ? 'text-text-default font-semibold'
                        //  `primary/text` (5.92), not `primary/default` (4.32):
                        //  this is 14px text and 4.32 fails 1.4.3's 4.5.
                        : 'text-text-secondary hover:text-primary-text font-medium',
                )}
              >
                {/* THE WEIGHT CHANGES ON SELECT, SO THE WIDTH MUST NOT.
                    Semibold is wider than medium, so selecting a tab would grow
                    it and shove every tab after it sideways — under the pointer
                    that just clicked, and again on every arrow press. The fix is
                    to reserve the widest state always: a hidden semibold copy
                    sets the column's width and the visible copy renders at
                    whatever weight the state actually is.

                    `grid` with both in cell 1/1 rather than absolute
                    positioning, so the reserved copy still contributes height
                    and the row cannot collapse. */}
                {typeof t.icon === 'string'
                  ? <Icon name={t.icon as IconName} size="sm" tone="inherit" className="flex-none" />
                  : t.icon ? <span aria-hidden className="flex-none block size-icon-xs">{t.icon}</span> : null}
                <span className="grid">
                  <span aria-hidden className={cn('col-start-1 row-start-1 invisible', labels === 'plain' ? 'font-regular' : labels === 'quiet' ? 'font-medium' : 'font-semibold')}>
                    {t.label}
                  </span>
                  <span className="col-start-1 row-start-1">{t.label}</span>
                </span>
                {t.badge ? (
                  //  Inside the tab so it is part of the accessible name: a
                  //  count announced as a separate node is a number floating
                  //  next to a word.
                  <span className={cn(
                    'inline-flex items-center justify-center flex-none',
                    //  20 tall — exactly the label's line-height, so the pill
                    //  cannot make the tab taller than its own text. `min-w` and
                    //  not a fixed width: a circle at one or two digits, a pill
                    //  at three, never a clipped square at 128.
                    'h-10 min-w-10 px-2 rounded-full',
                    //  `tabular-nums` so 9 → 10 cannot resize it.
                    'text-body-sm font-medium tabular-nums',
                    'transition-colors duration-150 motion-reduce:transition-none',
                    //  ONE branch. Two fills or two colours on one element are
                    //  settled by the stylesheet's emission order.
                    t.disabled ? 'bg-surface-sunken text-text-disabled'
                      : selected
                        //  `primary/HOVER`, not `primary/default`. This is a
                        //  12px number and white on `primary/default` is
                        //  **4.32** — it fails 1.4.3's 4.5. `primary/hover` is
                        //  5.48 Light / 8.62 Dark. Third component in this menu
                        //  family to land on the same substitution.
                        ? 'bg-primary-hover text-primary-on-primary'
                        //  `surface/pressed` is the most visible of the three
                        //  neutral fills — 1.20 against the card in Light, 1.16
                        //  in Dark — and `text/secondary` on it is 5.68 / 8.15.
                        : 'bg-surface-pressed text-text-secondary',
                  )}>
                    {t.badge}
                  </span>
                ) : null}
                {/* THE INDICATOR — 3 tall, and `-bottom-px` puts its lower edge
                    level with the rule's rather than on top of it. The two are
                    then one line: 2 of visible bar over the 1 it has covered. A
                    bar that stops at the rule leaves that hairline showing
                    underneath and reads as two lines that failed to meet.

                    TOP corners only, at `radius/xs` (2). The bottom two are
                    inside the rule, and rounding them would let it show through
                    the notches. 2 of curve on a 3 bar is most of its height —
                    which is the point: it reads as a soft mark rather than a
                    cut-off rectangle.

                    `absolute`, so the selected tab is not 3px taller than its
                    neighbours — which would move every label on selection.
                    `aria-hidden` because `aria-selected` already said it. */}
                {selected ? (
                  <span
                    aria-hidden
                    className={cn(
                      'absolute inset-x-0 -bottom-px h-tab-indicator',
                      //  Books' own strips (plain, quiet) draw Books' #408DFB bar.
                      'rounded-t-xs', labels === 'weighted' ? 'bg-primary-default' : 'bg-tab-indicator',
                    )}
                  />
                ) : null}
              </button>
            );
          })}
        </div>

        {/* CENTRED ON THE TAB TEXT, not on the tab box — and those stopped
            being the same line when the tab gained `pb-4`. The tab is 28 tall
            with its label in the top 20, so its text centre is at 10 while its
            box centre is at 14: an `items-center` row put this control 4px low.

            The wrapper is exactly the label's LINE BOX tall — `h-tab-label`
            points at `--zf-text-body-lg-line-height`, the same declaration the
            label reads, so this is by reference and not by a matching number.
            `items-center` inside it centres a taller control on that line box,
            overflowing it evenly above and below.

            It must not be taller than the tablist or it takes over the row's
            height and drags the rule down with it — which is what an earlier
            `pb` on this wrapper did. */}
        {trailing ? (
          <div className="flex flex-none items-center h-tab-label ms-auto">{trailing}</div>
        ) : null}
      </div>
      </div>

      {/* `tabIndex={0}` so Tab out of the strip lands IN the content. Without it
          the panel is skipped entirely when it holds no focusable child, which
          is the common case for a read-only record view. */}
      <div
        id={panelId}
        role="tabpanel"
        aria-labelledby={tabId(value)}
        tabIndex={0}
        className={cn(
          'flex-1 min-h-0 outline-none',
          'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring',
          //  THE ONLY INSET THAT PADS THE PANEL. `section` and `none` leave it
          //  alone because their consumers pad their own content — but `bleed`
          //  exists precisely to tie the content's left edge to the first tab's,
          //  and it cannot do that from the strip alone.
          inset === 'bleed' && 'px-10 pt-10',
        )}
      >
        {children}
      </div>
    </div>
  );
}
