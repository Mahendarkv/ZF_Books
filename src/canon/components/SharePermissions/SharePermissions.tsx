import { useId, useState } from 'react';
import { cn } from '../../utils/cn';
import { TokenSelect } from '../TokenSelect/TokenSelect';

/**
 * SHARE PERMISSIONS — Books' share list for a custom report (zohobooks_web
 * common/share-list.hbs, reports.scss `.share-modal`, `.share-table`), exactly:
 *  · a box with a 1px #EEEEEE border, radius 10;
 *  · "Share With" over three bordered radio cards on the #FAFAFC band — Only Me,
 *    Only Selected Users & Roles, Everyone ("Everyone in Zoho Books in This
 *    Organization");
 *  · for Only Selected: a picker row — Users / Roles, the multi-select, the
 *    permission (View only · View and Export · View, Export and Schedule) and
 *    "Add Users" / "Add Roles" — then "Access Details", a table of who has
 *    access with each one's permission and a × to remove them.
 */

export type SharedWith = 'onlyme' | 'selected' | 'everyone';
export type SharePermission = 'view' | 'export' | 'schedule';

export interface SharePerson {
  id: string;
  name: string;
  /** A user's email; absent for a role. */
  email?: string;
}

export interface ShareEntry {
  id: string;
  kind: 'user' | 'role';
  permission: SharePermission;
}

export interface SharePermissionsProps {
  sharedWith: SharedWith;
  onSharedWithChange: (next: SharedWith) => void;
  users: SharePerson[];
  roles: SharePerson[];
  entries: ShareEntry[];
  onEntriesChange: (next: ShareEntry[]) => void;
  /** "Zoho Books" — for the Everyone tooltip. */
  appName?: string;
  className?: string;
}

const SHARE_PERMISSIONS: { id: SharePermission; label: string }[] = [
  { id: 'view', label: 'View only' },
  { id: 'export', label: 'View and Export' },
  { id: 'schedule', label: 'View, Export and Schedule' },
];

const CARD = cn(
  'inline-flex items-center gap-bs-2 py-bs-2 px-bs-3 rounded-md bg-surface-default cursor-pointer',
  'border border-solid border-reports-btn-edge text-body text-text-default',
  'focus-within:outline-2 focus-within:outline-focus-ring',
);
const SELECT = cn(
  'box-border h-picker-field px-bs-3 border-0 bg-transparent text-body text-text-default cursor-pointer',
  'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring',
);

export function SharePermissions({
  sharedWith, onSharedWithChange, users, roles, entries, onEntriesChange, appName = 'Zoho Books', className,
}: SharePermissionsProps) {
  const name = useId();
  const [kind, setKind] = useState<'user' | 'role'>('user');
  const [picked, setPicked] = useState<string[]>([]);
  const [permission, setPermission] = useState<SharePermission>('view');
  const pool = kind === 'user' ? users : roles;
  const taken = new Set(entries.map((e) => `${e.kind}:${e.id}`));

  const addPicked = () => {
    if (!picked.length) return;
    onEntriesChange([...entries, ...picked.filter((id) => !taken.has(`${kind}:${id}`)).map((id) => ({ id, kind, permission }))]);
    setPicked([]);
  };
  const person = (e: ShareEntry) => (e.kind === 'user' ? users : roles).find((p) => p.id === e.id);

  const radio = (value: SharedWith, label: string, title?: string) => (
    <label className={CARD} title={title}>
      <input
        type="radio"
        name={name}
        value={value}
        checked={sharedWith === value}
        onChange={() => onSharedWithChange(value)}
        className="m-0 accent-reports-accent"
      />
      {label}
    </label>
  );

  return (
    <div className={cn('rounded-xlg border border-solid border-reports-criteria-rule', className)}>
      <fieldset className={cn('m-0 p-10 border-0 bg-reports-share-band rounded-t-xlg', sharedWith !== 'selected' && 'rounded-b-xlg')}>
        <legend className="p-0 mb-bs-3 text-body text-text-default">Share With</legend>
        <div className="flex flex-wrap gap-bs-3">
          {radio('onlyme', 'Only Me')}
          {radio('selected', 'Only Selected Users & Roles')}
          {radio('everyone', 'Everyone', `Everyone in ${appName} in This Organization`)}
        </div>
      </fieldset>

      {sharedWith === 'selected' ? (
        <div className="m-10">
          <div className="flex items-stretch rounded-md border border-solid border-reports-rule bg-surface-default">
            <select
              aria-label="Share with"
              value={kind}
              onChange={(e) => { setKind(e.target.value as 'user' | 'role'); setPicked([]); }}
              className={cn(SELECT, 'flex-none border-0 border-e border-solid border-reports-rule rounded-s-md')}
            >
              <option value="user">Users</option>
              <option value="role">Roles</option>
            </select>
            <div className="flex-1 min-w-0">
              <TokenSelect
                ariaLabel={kind === 'user' ? 'Select Users' : 'Add Roles'}
                placeholder={kind === 'user' ? 'Select Users' : 'Add Roles'}
                options={pool.filter((p) => !taken.has(`${kind}:${p.id}`)).map((p) => ({ value: p.id, label: p.name, description: p.email }))}
                value={picked}
                onChange={setPicked}
                bare
              />
            </div>
            <select
              aria-label="Permission"
              value={permission}
              onChange={(e) => setPermission(e.target.value as SharePermission)}
              className={cn(SELECT, 'flex-none border-0 border-s border-solid border-reports-rule')}
            >
              {SHARE_PERMISSIONS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
            </select>
            <button
              type="button"
              onClick={addPicked}
              disabled={!picked.length}
              className={cn(
                'flex-none inline-flex items-center gap-bs-2 px-bs-3 border-0 border-s border-solid border-reports-rule rounded-e-md',
                'bg-surface-default text-body text-reports-link cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed',
                'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring',
              )}
            >
              <img src="/illustrations/books/home/ac-plus.svg" alt="" width={14} height={14} />
              {kind === 'user' ? 'Add Users' : 'Add Roles'}
            </button>
          </div>

          <h5 className="m-0 pt-bs-4 pb-bs-3 text-body font-medium text-text-default">Access Details</h5>
          {entries.length ? (
            <table className="w-full border-collapse">
              <caption className="sr-only">Access Details</caption>
              <tbody>
                {entries.map((e) => {
                  const p = person(e);
                  if (!p) return null;
                  return (
                    <tr key={`${e.kind}:${e.id}`} className="border-0 border-t border-solid border-reports-rule hover:bg-reports-head-band">
                      <td className="py-bs-3 px-bs-2">
                        <span className="block text-body text-text-default">{p.name}</span>
                        <span className="block text-body-sm text-reports-head-text truncate">{p.email ?? 'Role'}</span>
                      </td>
                      <td className="py-bs-3 px-bs-2 w-px whitespace-nowrap">
                        <select
                          aria-label={`Permission for ${p.name}`}
                          value={e.permission}
                          onChange={(ev) => onEntriesChange(entries.map((x) => (x === e ? { ...x, permission: ev.target.value as SharePermission } : x)))}
                          className={cn(SELECT, 'h-8 px-0 text-body-sm')}
                        >
                          {SHARE_PERMISSIONS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
                        </select>
                      </td>
                      <td className="py-bs-3 px-bs-2 w-px">
                        <button
                          type="button"
                          onClick={() => onEntriesChange(entries.filter((x) => x !== e))}
                          aria-label={`Remove ${p.name}`}
                          className="grid place-items-center p-0 border-0 bg-transparent cursor-pointer text-reports-close rounded-sm focus-visible:outline-2 focus-visible:outline-focus-ring"
                        >
                          <svg viewBox="0 0 512 512" aria-hidden focusable="false" fill="currentColor" className="block size-icon-xs">
                            <path d="M318.9 243.3 457 105.2c13.7-13.7 13.7-36 0-49.7l-.5-.5c-13.7-13.7-36-13.7-49.7 0L268.7 193.1c-6.9 6.9-18.2 6.9-25.1 0L105.2 55c-13.7-13.7-36-13.7-49.7 0l-.5.5c-13.7 13.7-13.7 36 0 49.7l138.1 138.1c6.9 6.9 6.9 18.2 0 25.1L55 406.8c-13.7 13.7-13.7 36 0 49.7l.5.5c13.7 13.7 36 13.7 49.7 0l138.1-138.1c6.9-6.9 18.2-6.9 25.1 0L406.5 457c13.7 13.7 36 13.7 49.7 0l.5-.5c13.7-13.7 13.7-36 0-49.7L318.6 268.7c-6.6-7.4-6.6-18.3.3-25.4z" />
                          </svg>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <p className="m-0 py-bs-3 text-body text-reports-head-text">Select at least one user or role.</p>
          )}
        </div>
      ) : null}
    </div>
  );
}
