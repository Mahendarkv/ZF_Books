import { useSyncExternalStore } from 'react';
import { CURRENT_USER_ID, RESEND_COOLDOWN_MS, SEED_CONNECTIONS, SEED_EMAILS, SEED_ORG } from '../data/dre';
import type { Connection, Org, VerifiedEmail } from '../data/dre';

/**
 * MOCK DRE API — one module-level store shared by every screen, so a user
 * removed on the Console tab shows up as an ownerless connection in My
 * Connections. Every mutation is async with a short delay, shaped like the real
 * call: the screens `await` it and handle a rejection, so wiring real endpoints
 * later means replacing the bodies below and nothing in a screen.
 */

interface State { org: Org; emails: VerifiedEmail[]; connections: Connection[]; currentUserId: string }

let state: State = { org: SEED_ORG, emails: SEED_EMAILS, connections: SEED_CONNECTIONS, currentUserId: CURRENT_USER_ID };
const listeners = new Set<() => void>();
const set = (patch: Partial<State>) => { state = { ...state, ...patch }; listeners.forEach((l) => l()); };
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
const snapshot = () => state;
const wait = (ms = 450) => new Promise<void>((r) => setTimeout(r, ms));
const fail = (m: string): never => { throw new Error(m); };

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Stands in for the signed-in Zoho Books user. */
export const setCurrentUser = (id: string) => set({ currentUserId: id });

/*  PUT /org  { name } */
export async function updateOrgName(name: string): Promise<void> {
  await wait();
  if (!name.trim()) fail('Enter an organization name.');
  set({ org: { ...state.org, name: name.trim() } });
}

/*  PUT /org/admin  { adminId } — the admin must be an admin in Books. */
export async function changeAdmin(adminId: string): Promise<void> {
  await wait();
  const next = state.org.members.find((m) => m.id === adminId);
  if (!next) fail('Not an active member of this organization.');
  if (next && next.role !== 'admin') fail(`${next.name} is not an admin in Zoho Books.`);
  set({ org: { ...state.org, adminId } });
}

/*  POST /org/emails  { email, name } — DRE sends the verification mail. */
export async function addEmail(email: string, name: string): Promise<void> {
  await wait();
  if (!EMAIL_RE.test(email)) fail('Invalid email address.');
  if (!name.trim()) fail('Enter a name.');
  if (state.emails.some((e) => e.email.toLowerCase() === email.toLowerCase())) fail('Already on the list.');
  set({ emails: [...state.emails, { email, name: name.trim(), status: 'pending', sentAt: Date.now() }] });
}

/*  POST /org/emails/:email/resend */
export async function resendEmail(email: string): Promise<void> {
  await wait();
  set({ emails: state.emails.map((e) => (e.email === email ? { ...e, sentAt: Date.now() } : e)) });
}

/*  DELETE /org/emails/:email */
export async function removeEmail(email: string): Promise<void> {
  await wait(250);
  set({ emails: state.emails.filter((e) => e.email !== email) });
  //  Removing the primary promotes the next verified one, so there is always one.
  if (!state.emails.some((e) => e.primary) && state.emails.length) {
    const first = state.emails.find((e) => e.status === 'verified') ?? state.emails[0];
    set({ emails: state.emails.map((e) => ({ ...e, primary: e.email === first.email })) });
  }
}

/*  Stands in for the user clicking the link in the mail (DRE's callback). */
export function simulateVerified(email: string) {
  set({ emails: state.emails.map((e) => (e.email === email ? { ...e, status: 'verified' } : e)) });
}

/** The rule: the owner modifies; everyone invited uses. An admin may also fix an ownerless one. */
export function canModify(c: Connection, userId = state.currentUserId): boolean {
  if (c.ownerId === userId) return true;
  const user = state.org.members.find((m) => m.id === userId);
  return c.ownerId === null && user?.role === 'admin';
}

/*  PUT /connections/owner  { connectionIds, ownerId } — only the owner may do this. */
export async function updateConnectionOwner(connectionIds: string[], ownerId: string): Promise<void> {
  await wait();
  if (!state.org.members.some((m) => m.id === ownerId)) fail('Not an active member of this organization.');
  const ids = new Set(connectionIds);
  const blocked = state.connections.filter((c) => ids.has(c.id) && !canModify(c));
  if (blocked.length) fail(`Only the owner can change the owner of ${blocked.map((c) => c.name).join(', ')}.`);
  set({ connections: state.connections.map((c) => (ids.has(c.id) ? { ...c, ownerId, formerOwnerName: null } : c)) });
}

/*  POST /connections/:id/revoke and /reconnect — owner only. */
export async function setConnectionHealth(id: string, health: Connection['health']): Promise<void> {
  await wait();
  const c = state.connections.find((x) => x.id === id);
  if (!c || !canModify(c)) fail('Only the owner can modify this connection.');
  set({ connections: state.connections.map((x) => (x.id === id ? { ...x, health } : x)) });
}

/*  POST /connections — the signed-in user creates it, or names another owner. */
export async function createConnection(name: string, service: string, ownerId: string = state.currentUserId): Promise<Connection> {
  await wait();
  const creator = state.org.members.find((m) => m.id === state.currentUserId);
  if (!state.org.members.some((m) => m.id === ownerId)) fail('Not an active member of this organization.');
  const link = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_');
  const created: Connection = {
    id: `c${Date.now()}`, name, linkName: link, service, scopes: [], createdBy: creator?.name ?? 'Unknown',
    ownerId, formerOwnerName: null, health: 'connected', loginUserCredentials: true,
  };
  set({ connections: [...state.connections, created] });
  return created;
}

/** Connections a user owns — what the delete-user hook has to deal with. */
export const connectionsOwnedBy = (userId: string) => state.connections.filter((c) => c.ownerId === userId);

/*  DELETE /org/members/:id — the delete-user hook. Connections the user owns
    are reassigned to `reassignTo` when given; otherwise they are left ownerless
    and flagged "Owner removed" so an admin can fix them from My Connections.  */
export async function removeMember(userId: string, reassignTo?: string): Promise<{ reassigned: number }> {
  await wait();
  if (userId === state.org.adminId) fail('Reassign the admin before removing this user.');
  const user = state.org.members.find((m) => m.id === userId);
  if (!user) return fail('User not found.');
  const owned = connectionsOwnedBy(userId);
  set({
    org: { ...state.org, members: state.org.members.filter((m) => m.id !== userId) },
    connections: state.connections.map((c) => {
      if (c.ownerId !== userId) return c;
      return reassignTo
        ? { ...c, ownerId: reassignTo, formerOwnerName: null }
        : { ...c, ownerId: null, formerOwnerName: user.name };
    }),
  });
  return { reassigned: reassignTo ? owned.length : 0 };
}

export const useOrg = () => useSyncExternalStore(subscribe, snapshot).org;
export const useEmails = () => useSyncExternalStore(subscribe, snapshot).emails;
export const useConnections = () => useSyncExternalStore(subscribe, snapshot).connections;
export const useCurrentUser = () => {
  const s = useSyncExternalStore(subscribe, snapshot);
  return s.org.members.find((m) => m.id === s.currentUserId) ?? s.org.members[0];
};
export { RESEND_COOLDOWN_MS };
