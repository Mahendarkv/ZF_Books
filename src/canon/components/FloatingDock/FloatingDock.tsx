import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent, ReactNode } from 'react';
import { Icon } from '../../icons';
import { cn } from '../../utils/cn';

/**
 * FLOATING DOCK — a small control surface the user can put anywhere on the page.
 * For a control that rides above the content it affects (a view switch, a mode
 * toggle) and that would otherwise sit in the way of whatever is underneath it.
 *
 * NO md — nothing in design-refs measures a movable panel. Borrowed, not
 * invented: surface, `border/default`, `radius/lg` and `shadow/popover` from
 * Menu (the other floating thing); the grip glyph and its focus ring from
 * ReorderList.
 *
 * Drag is the pointer's shortcut and never the mechanism. A drag-only control
 * is a 2.1.1 failure, so the grip is a real button in the tab order and the
 * arrow keys move the dock (Shift for a larger step), announced into a polite
 * live region. `setPointerCapture` rather than HTML5 draggable, for the same
 * reasons ReorderList gives. The dock is clamped inside the viewport, on drag,
 * on keys and when the window resizes — it can never be lost off-screen.
 *
 * It starts at the bottom-end corner (logical, so it follows RTL) and switches
 * to measured left/top once it has been moved.
 */
export interface FloatingDockProps {
  /** Names the dock and its grip: "Move <label>". */
  label: string;
  children: ReactNode;
  className?: string;
}

const STEP = 16;
const STEP_LARGE = 64;

export function FloatingDock({ label, children, className }: FloatingDockProps) {
  const ref = useRef<HTMLDivElement>(null);
  const grab = useRef<{ dx: number; dy: number } | null>(null);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  const [announce, setAnnounce] = useState('');

  const clamp = (x: number, y: number) => {
    const el = ref.current;
    const w = el?.offsetWidth ?? 0;
    const h = el?.offsetHeight ?? 0;
    return {
      x: Math.min(Math.max(0, x), Math.max(0, window.innerWidth - w)),
      y: Math.min(Math.max(0, y), Math.max(0, window.innerHeight - h)),
    };
  };

  useEffect(() => {
    if (!pos) return undefined;
    const onResize = () => setPos((p) => (p ? clamp(p.x, p.y) : p));
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [pos]);

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    grab.current = { dx: e.clientX - r.left, dy: e.clientY - r.top };
    setDragging(true);
  };
  const onPointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (!grab.current) return;
    setPos(clamp(e.clientX - grab.current.dx, e.clientY - grab.current.dy));
  };
  const endDrag = () => { grab.current = null; setDragging(false); };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const dir = {
      ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
    }[e.key];
    if (!dir) return;
    e.preventDefault();
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    const step = e.shiftKey ? STEP_LARGE : STEP;
    const next = clamp(r.left + dir[0] * step, r.top + dir[1] * step);
    setPos(next);
    setAnnounce(`${label} moved to ${Math.round(next.x)}, ${Math.round(next.y)}`);
  };

  return (
    <div
      ref={ref}
      role="group"
      aria-label={label}
      style={pos ? { left: pos.x, top: pos.y } : undefined}
      className={cn(
        'fixed z-50 flex items-center gap-2 p-2 rounded-lg border border-border-default',
        'bg-surface-default shadow-popover',
        !pos && 'end-10 bottom-10',
        className,
      )}
    >
      <button
        type="button"
        aria-label={`Move ${label}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={onKeyDown}
        className={cn(
          'grid flex-none place-items-center size-12 p-0 border-0 rounded-sm bg-transparent',
          'touch-none text-icon-default',
          dragging ? 'cursor-grabbing' : 'cursor-grab',
          'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring',
        )}
      >
        <Icon name="drag-handle" size="sm" tone="inherit" />
      </button>
      {children}
      <span role="status" aria-live="polite" className="sr-only">{announce}</span>
    </div>
  );
}
