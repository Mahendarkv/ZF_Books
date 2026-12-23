import { useEffect, useMemo, useRef, useState } from 'react';
import { cn } from '../../utils/cn';
import type { SettingsLink, SettingsSection } from '../SettingsPage/filter';

/**
 * SETTINGS NAV — the level 1 rail. ZF-SETTINGS-NAV.md §3.
 *
 * ── THIS IS NOT A VARIANT OF `Nav` ──────────────────────────────────────────
 * The app's global rail and this one look related and are not. `Nav` ships a
 * 30px row at radius 6 with a collapsed mode, a logo well, a bottom toggle and
 * 24 measured variants; this is a 40px row at radius 8 with no collapse, no
 * chrome of its own, and two levels of nesting. Sharing a component would mean
 * a `mode` prop that switches nine geometry values at once — CLAUDE.md's
 * modelling test 2, and the answer is two components.
 *
 * What they DO share is the indent, deliberately: the 14px chevron gutter is
 * `chrome/nav-chev-slot`, the same token `Nav` uses, so the two rails in the
 * product indent identically. §3.1 asks for exactly that.
 *
 * ── ONE LINK SOURCE FOR BOTH LEVELS (§8.1) ──────────────────────────────────
 * `sections` is the same array `SettingsPage` renders as cards. Level 0 is a
 * browse surface, level 1 is a work surface, and nothing is added between them
 * — the rail IS level 0, folded into a tree. If the two ever disagree the user
 * has found a bug, so they must not be typed twice.
 *
 * ── WHY DISCLOSURE AND NOT `role="tree"` (§7.1) ─────────────────────────────
 * `tree` replaces Tab with a roving tabindex and arrow-key traversal, which is
 * right for a file explorer and surprising in a settings sidebar. It also
 * obliges every row to be a `treeitem`, which costs the `<a href>` that gives
 * leaves middle-click, copy-link and open-in-new-tab. Nested disclosures keep
 * all three.
 */

export interface SettingsNavProps {
  /**
   * THE SAME ARRAY `SettingsPage` TAKES. Not a nav-shaped copy of it.
   *
   * ZF-SETTINGS-NAV.md §8 defines a second set of types for level 1 —
   * `SettingsNavSection` / `SettingsNavGroup` / `SettingsNavLeaf` — and then
   * §8.1 argues the two levels must never diverge. Those two things are in
   * tension: a second type needs an adapter, and an adapter is exactly the
   * seam where divergence happens.
   *
   * So the rail reads `SettingsSection[]` and folds the cards away itself. It
   * can, because a card carries no meaning: it is where a group sits in level
   * 0's five-track grid, and level 1 has one track. `tone` and `icon` are
   * likewise level 0's — the rail row is a caret and a label (§3).
   */
  sections: SettingsSection[];
  /** The leaf id for the current route. */
  currentId?: string;
  /** Called with the leaf that was activated. Omit to let the `<a href>` win. */
  onNavigate?: (leaf: SettingsLink) => void;
  className?: string;
}

/*  §3.1 — ONE LEFT EDGE, AND IT IS DERIVED.
    Panel `px-2` (4) + row `px-8` (16) = 20, where the section label and every
    caret sit. Labels are 14 further on at 34, and that 14 is the chevron
    gutter — RESERVED ON LEAF ROWS TOO, even though they have no caret. That is
    what keeps group and leaf labels on one edge, and it is why §8.1 calls the
    empty span on a leaf load-bearing rather than an oversight: deleting it
    moves every leaf label 14px left.

    The rail is 240 and indenting children would cost horizontal space the
    labels need more — the label box is 186 and product-configurable names go
    through it.  */
/*  ── THE ROW'S THREE STATES ARE MUTUALLY EXCLUSIVE STRINGS, NOT OVERRIDES ───
    A row is resting, or its group is open, or it is the current page. Exactly
    one, always. So the state fills are picked, never layered — and that is a
    correctness fix, not a tidiness one.

    Layering them looked fine and was broken. `cn` is a plain joiner: it decides
    nothing. Two utilities at the same specificity are settled by the order
    Tailwind EMITTED them, which has no relationship to the order they appear in
    the class string. Measured in the built sheet, base beating current:

      bg-transparent            @35667  beat  bg-primary-default        @34455
      text-text-default         @46387  beat  text-primary-on-primary   @46087
      hover:bg-surface-hover    @62599  beat  hover:bg-primary-hover    @62363
      active:bg-surface-pressed @67724  beat  active:bg-primary-active  @67642

    Every one of those is the resting state winning over the current-page state.
    Together they meant the selected row lost its fill entirely and rendered
    `text/default` on whatever showed through — and `text/default` on
    `primary/default`, if the fill did win the race, is 3.24:1 and fails 1.4.3.

    THE RULE THAT FALLS OUT: `ROW_BASE` carries no colour property at all. Not
    the fill, not the label colour, not the outline colour — every one of those
    is owned by exactly one state string, so no element ever holds two
    candidates for the same property and there is nothing to arbitrate. Fixing
    only the fills, which is what a first pass does, leaves `color` and
    `outline-color` still racing; that is how the dark-label-on-blue survived a
    round of exactly this fix.

    A `!` would settle one instance and leave the shape intact. Adding a fourth
    state to this scheme keeps the property for free.  */
/*  ── BOOKS' RAIL, EXACTLY (7 Dec 2026) ───────────────────────────────────────
    The user asked for the settings menu "same as in Zoho Books", so the rows are
    Books' `.settings-navbar` (zohobooks_web layout.scss, templates/settings.hbs):
      · a group head — padding 8, radius 10, an 8px caret (#838195, #333850
        when open) that points right when closed and down when open, then the
        label at 14 regular; open or holding the current page it is 500 on
        #F7F7FE, and every row is #F7F7FE on hover;
      · a link — 14, padding 8 10 8 26 (so its text starts on the head label's
        edge), radius 8, 4 apart; the current page is 500 white on the primary
        blue #408DFB.
    White on #408DFB measures 3.27:1, under 1.4.3's 4.5 — Books' own colour,
    kept because the brief is Books exactly, and recorded rather than fixed.  */
const ROW_FOCUS = 'focus-visible:outline-2 focus-visible:-outline-offset-2';

const HEAD = cn(
  'box-border flex items-center gap-5 w-full p-4 m-0',
  'rounded-settings border-0 text-start cursor-pointer',
  'text-body-lg leading-settings-row text-text-default',
  'transition-colors motion-reduce:transition-none',
  'hover:bg-settings-row-open hover:rounded-lg',
  ROW_FOCUS, 'focus-visible:outline-focus-ring',
);

const LINK = cn(
  'box-border block w-full py-4 pe-5 ps-settings-link-indent',
  'rounded-lg no-underline cursor-pointer truncate',
  'text-body-lg leading-settings-row',
  'transition-colors motion-reduce:transition-none',
  ROW_FOCUS,
);

const LINK_REST = cn(
  'text-text-default hover:bg-settings-row-open',
  'focus-visible:outline-focus-ring',
);

/*  The ring on the blue row is white: `focus/ring` is a blue too and would
    vanish against it.  */
const LINK_CURRENT = cn(
  'font-medium text-primary-on-primary bg-settings-link-current',
  'focus-visible:outline-primary-on-primary',
);

/*  Books' `ac-down-open-mini`, 8px. Rotated -90° while the group is closed,
    over half a second, as Books' `.accordion-arrow` does.  */
function Caret({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 512 512"
      aria-hidden
      focusable="false"
      fill="currentColor"
      className={cn(
        'block flex-none size-settings-caret',
        'transition-transform duration-500 motion-reduce:transition-none',
        open ? 'text-settings-caret-open' : '-rotate-90 text-settings-caret',
      )}
    >
      <path d="M2.157 159.57c0 13.773 5.401 27.542 16.195 38.02l198.975 192.867c21.411 20.725 55.94 20.725 77.34 0L493.63 197.59c21.508-20.846 21.637-54.778.269-75.773-21.35-20.994-56.104-21.098-77.612-.26L256.004 276.93 95.721 121.562c-21.528-20.833-56.268-20.734-77.637.26C7.472 132.261 2.157 145.923 2.157 159.57z" />
    </svg>
  );
}

export function SettingsNav({ sections, currentId, onNavigate, className }: SettingsNavProps) {
  /*  Cards folded away — see the `sections` prop. One `flatMap`, and level 1
      stops caring about level 0's columns entirely.  */
  const folded = useMemo(
    () => sections.map((s) => ({ ...s, groups: s.cards.flatMap((c) => c.groups) })),
    [sections],
  );

  /*  §5 — the open branch is derived from the ROUTE, not from a click. A user
      who deep-links into a leaf must find its group already open; a user who
      clicks one must not see it close. Deriving it means both fall out of the
      same expression instead of being two code paths.  */
  const owningGroup = useMemo(
    () => folded
      .flatMap((s) => s.groups)
      .find((g) => g.links.some((c) => c.id === currentId))?.id ?? null,
    [folded, currentId],
  );
  /*  ADJUSTED DURING RENDER, NOT IN AN EFFECT.
      `openId` is derived-but-overridable: the route seeds it, a click replaces
      it. The obvious spelling is `useEffect(() => setOpenId(owningGroup))`,
      which is what the spec's own listing does — and it is wrong twice. It
      paints the old branch first and corrects it on a second pass, so a deep
      link visibly flashes the previous group open; and React 19's
      `set-state-in-effect` rule rejects it outright.

      Comparing against the last-seen value and adjusting during render is
      React's documented pattern for exactly this. React re-runs the component
      immediately, before committing anything to the DOM, so there is no extra
      paint — the branch is simply open on the first frame.  */
  const [openId, setOpenId] = useState<string | null>(owningGroup);
  const [seenGroup, setSeenGroup] = useState(owningGroup);
  if (seenGroup !== owningGroup) {
    setSeenGroup(owningGroup);
    setOpenId(owningGroup);
  }

  const currentRef = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    //  `nearest`, NOT `center` — an already-visible item must not jump.
    currentRef.current?.scrollIntoView({ block: 'nearest' });
  }, [currentId]);

  return (
    <nav
      aria-label="Settings"
      data-zf-settings-nav
      className={cn(
        //  Books' `.settings-navbar`: white, radius 10; its body pads 0 4.
        'box-border flex flex-col px-2 pb-10',
        'bg-surface-default rounded-settings',
        'min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain',
        className,
      )}
    >
      {folded.map((section) => (
        <div key={section.id} className="flex flex-col">
          {/*  Books' `.settings-group-title`: 11, 500, uppercase, 0.4px
               tracking, #6C7184, margin 25 10 10. */}
          <h2
            id={`zf-set-sec-${section.id}`}
            className={cn(
              'm-0 mt-settings-title-top mx-5 mb-5',
              'text-label font-medium uppercase tracking-settings-title text-settings-group-title',
            )}
          >
            {section.title}
          </h2>
          <ul
            aria-labelledby={`zf-set-sec-${section.id}`}
            className="list-none m-0 p-0 flex flex-col gap-settings-item-gap"
          >
            {section.groups.map((group) => {
              const open = openId === group.id;
              //  Books' `.selected-item`: the group that holds the current
              //  page stays 500 on #F7F7FE even when it is folded away.
              const holdsCurrent = group.id === owningGroup;
              return (
                <li key={group.id} className="flex flex-col">
                  <button
                    type="button"
                    aria-expanded={open}
                    /*  §8 — emitted only when the list exists: a collapsed
                        group's children are not rendered, and a dangling
                        IDREF tells a screen reader there is something to
                        look at and then does not provide it. */
                    aria-controls={open ? `zf-set-grp-${group.id}` : undefined}
                    onClick={() => setOpenId(open ? null : group.id)}
                    className={cn(HEAD, (open || holdsCurrent) && 'font-medium bg-settings-row-open')}
                  >
                    <Caret open={open} />
                    <span className="flex-1 min-w-0 truncate">{group.title}</span>
                  </button>
                  {/*  NOT RENDERED when closed — §7.2. */}
                  {open && group.links.length > 0 ? (
                    <ul
                      id={`zf-set-grp-${group.id}`}
                      className="list-none m-0 py-px px-0 flex flex-col gap-2"
                    >
                      {group.links.map((leaf, i) => {
                        const current = leaf.id === currentId;
                        return (
                          <li key={leaf.id} className={cn(i === 0 && 'pt-2', i === group.links.length - 1 && 'pb-2')}>
                            <a
                              ref={current ? currentRef : undefined}
                              href={leaf.href}
                              title={leaf.label}
                              aria-current={current ? 'page' : undefined}
                              onClick={onNavigate
                                ? (e) => { e.preventDefault(); onNavigate(leaf); }
                                : undefined}
                              className={cn(LINK, current ? LINK_CURRENT : LINK_REST)}
                            >
                              {leaf.label}
                            </a>
                          </li>
                        );
                      })}
                    </ul>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
