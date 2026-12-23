import type { HTMLInputTypeAttribute, ReactNode } from 'react';
import { cn } from '../../utils/cn';

/**
 * FIELD INPUT — Books' `.form-control` (zohobooks_web app-variables.scss
 * `--zf-form-input-*`), exactly: 34 tall, padding 5 / 8, 13px #212529, a 1px
 * #D7D5E2 border, radius 6, placeholder #838195. Focused: a #408DFB border
 * and a 3px glow at 16%. Invalid: #F7525A and its red glow. Disabled: #F9F9FB.
 * `multiline` renders Books' textarea with the same skin.
 */

export interface FieldInputProps {
  value: string;
  onChange: (next: string) => void;
  id?: string;
  placeholder?: string;
  disabled?: boolean;
  invalid?: boolean;
  multiline?: boolean;
  rows?: number;
  maxLength?: number;
  type?: HTMLInputTypeAttribute;
  ariaLabel?: string;
  ariaLabelledby?: string;
  required?: boolean;
  /**
   * A fixed addon before the field — Books' currency box ("INR") on a price
   * (`.input-group-text`): #F9F9FB, the field's border, radius 6 on the start.
   * Text or a glyph (Books' search icon on "Search by Item Name/SKU").
   */
  prefix?: ReactNode;
  /** The same addon after the field — Books' "%" on a percentage. */
  suffix?: ReactNode;
  className?: string;
}

export function FieldInput({
  value, onChange, id, placeholder, disabled = false, invalid = false, multiline = false, rows = 4,
  maxLength, type = 'text', ariaLabel, ariaLabelledby, required, prefix, suffix, className,
}: FieldInputProps) {
  const skin = cn(
    'block box-border w-full m-0 px-4 text-body leading-books text-pref-ink',
    'border border-solid rounded-md outline-none transition-shadow motion-reduce:transition-none',
    'placeholder:text-pref-placeholder',
    disabled ? 'bg-pref-disabled border-pref-edge cursor-default'
      : invalid ? 'bg-surface-default border-pref-invalid focus:shadow-pref-invalid'
        : 'bg-surface-default border-pref-edge focus:border-pref-focus focus:shadow-pref-focus',
    className,
  );
  const common = {
    id,
    value,
    placeholder,
    disabled,
    maxLength,
    required,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    'aria-invalid': invalid || undefined,
  };
  if (multiline) {
    return <textarea {...common} rows={rows} onChange={(e) => onChange(e.target.value)} className={cn(skin, 'py-bs-2 resize-y')} />;
  }
  const input = (
    <input {...common} type={type} onChange={(e) => onChange(e.target.value)}
      className={cn(skin, 'h-control py-0', (prefix || suffix) ? 'min-w-0' : undefined, prefix ? 'rounded-s-none' : undefined, suffix ? 'rounded-e-none' : undefined)} />
  );
  const addon = (side: 'start' | 'end', node: ReactNode) => (
    <span aria-hidden className={cn(
      'flex flex-none items-center box-border h-control px-4',
      'border border-solid border-pref-edge bg-pref-disabled text-body text-pref-ink',
      side === 'start' ? 'rounded-s-md -me-px' : 'rounded-e-md -ms-px',
    )}>
      {node}
    </span>
  );
  return prefix || suffix ? (
    <span className="flex w-full">
      {prefix ? addon('start', prefix) : null}
      {input}
      {suffix ? addon('end', suffix) : null}
    </span>
  ) : input;
}
