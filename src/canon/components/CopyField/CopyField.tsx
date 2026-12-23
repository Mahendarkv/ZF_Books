import { useEffect, useId, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { BooksGlyph } from '../../icons/books';
import { Text } from '../../primitives';
import { cn } from '../../utils/cn';

/**
 * COPY FIELD — a read-only value (a server URL) with its Copy button joined on
 * the trailing edge. Books' MCP server URL (zohobooks_web settings.scss
 * `.mcp-url-field`, `.mcp-copy-btn`): mono 12, tracked 1px; the button turns
 * green and says "Copied" for two seconds, and a status line announces it.
 *
 *   compact  the button is a 36 icon-only square, for a field inside a step.
 */
export interface CopyFieldProps {
  value: string;
  /** The field's visible label ("Server URL"); in `compact` it is the accessible name only. */
  label: string;
  compact?: boolean;
  hint?: ReactNode;
  copyLabel?: string;
  copiedLabel?: string;
  /** Called after a successful copy. */
  onCopy?: () => void;
  className?: string;
}

export function CopyField({
  value, label, compact = false, hint, copyLabel = 'Copy', copiedLabel = 'Copied', onCopy, className,
}: CopyFieldProps) {
  const labelId = useId();
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = () => {
    void navigator.clipboard?.writeText(value);
    setCopied(true);
    onCopy?.();
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={cn('min-w-0', className)}>
      {compact ? null : (
        <Text id={labelId} size="body" weight="medium" className="block mb-4">{label}</Text>
      )}
      <div className={cn(
        'flex items-center h-copy-field box-border rounded-md bg-surface-default',
        'border border-solid border-border-default',
        'transition-all duration-200 motion-reduce:transition-none',
        'focus-within:border-primary-selected focus-within:shadow-copy-focus',
      )}>
        <input
          type="text"
          readOnly
          value={value}
          title={value}
          aria-label={compact ? label : undefined}
          aria-labelledby={compact ? undefined : labelId}
          className="flex-1 min-w-0 h-copy-button px-4 box-border bg-transparent border-0 outline-none font-mono text-body-sm tracking-url text-text-default truncate"
        />
        <button
          type="button"
          onClick={copy}
          aria-label={compact ? `${copyLabel} ${label}` : undefined}
          className={cn(
            'flex flex-none items-center justify-center gap-1 h-copy-button box-border cursor-pointer',
            'border-0 border-s border-solid border-border-default rounded-e-md text-body font-medium',
            'transition-colors duration-200 motion-reduce:transition-none',
            'outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring',
            compact ? 'w-copy-field px-0' : 'px-6',
            copied ? 'bg-live-surface text-live-text' : 'bg-surface-band text-primary-selected hover:bg-tile-blue-surface',
          )}
        >
          {/*  Books' `tick_filled` / `zfi-copy`, 12px (mcp-server-details.hbs:40-43). */}
          <BooksGlyph name={copied ? 'tick' : 'copy'} className="size-icon-xs" />
          {compact ? null : (copied ? copiedLabel : copyLabel)}
        </button>
      </div>
      {hint ? <div className="mt-5">{hint}</div> : null}
      <span className="sr-only" role="status">{copied ? copiedLabel : ''}</span>
    </div>
  );
}
