import { Icon } from '../../icons';
import { cn } from '../../utils/cn';

/**
 * PERMISSION TAGS — what something may do, one tag per permission: ticked on a
 * white chip when allowed, crossed on a dashed, quieter chip when not. Books'
 * access tags on the MCP card (zohobooks_web settings.scss `.mcp-access-tag`):
 * 12/18 medium, a 10 tick in green or an 8 cross in grey.
 *
 * The state is never colour alone: the glyph changes and each tag says
 * "Allowed" or "Not allowed" to assistive technology.
 */
export interface PermissionTag {
  id: string;
  label: string;
  granted: boolean;
}

export interface PermissionTagsProps {
  items: PermissionTag[];
  /** Names the list — "Access". */
  label: string;
  allowedLabel?: string;
  deniedLabel?: string;
  className?: string;
}

export function PermissionTags({
  items, label, allowedLabel = 'Allowed', deniedLabel = 'Not allowed', className,
}: PermissionTagsProps) {
  return (
    <ul aria-label={label} className={cn('m-0 p-0 list-none flex flex-wrap items-center gap-3', className)}>
      {items.map((t) => (
        <li key={t.id} className={cn(
          'inline-flex items-center gap-2 px-4 py-1 box-border rounded-md border text-body-sm font-medium',
          t.granted
            ? 'border-solid border-border-divider bg-surface-default text-text-default'
            : 'border-dashed border-border-default bg-transparent text-text-tertiary',
        )}>
          {t.granted
            ? <Icon name="check" size="xs" tone="success" />
            : <Icon name="close" size="caret" tone="muted" />}
          {t.label}
          <span className="sr-only">{t.granted ? allowedLabel : deniedLabel}</span>
        </li>
      ))}
    </ul>
  );
}
