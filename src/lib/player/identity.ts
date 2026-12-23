/**
 * Anonymous-first identity, modelled on ai-doctor-admin's UID rules
 * (docs/UID_RULE_AUDIT.md there) and specified in
 * docs/nghiep-vu/01-kien-truc-du-lieu.md §3.
 *
 *  - A guest player id is created on the first visit, read-or-create in ONE
 *    IndexedDB transaction (StrictMode double mounts and parallel tabs cannot
 *    fork two ids).
 *  - Signing in links the guest to the account (id kept) or merges it into the
 *    account's primary player; the device then switches to the id the server
 *    returns, re-keying its local rows in one transaction.
 *  - Signing out reuses a pending guest, or creates the next one.
 *  - No fingerprinting: a "device" is one browser profile on one origin.
 */

import { inTx, req, getAllByPlayer, openDb, PLAYER_SCOPED_STORES, type StoreName } from './db';
import { newDeviceSecret } from './ids';
import type { AccountIdentity, ActiveIdentity, GuestIdentity, OutboxEvent } from './types';

export const IDENTITY_CHANNEL = 'game9k-identity';

/**
 * Read the pending guest, creating it if there is none. Read first: a browser runs one write at a
 * time, so opening a page must not queue behind a write that is stuck when there is nothing to
 * write. Creating stays one transaction, which looks again (another tab may have been first).
 */
export async function getOrCreateGuest(): Promise<GuestIdentity> {
    const known = await inTx(['identity'], 'readonly', async (tx) => (await req(tx.objectStore('identity').get('guest'))) as GuestIdentity | undefined);
    if (known?.playerId && known.secret) return known;
    return inTx(['identity'], 'readwrite', async (tx) => {
        const store = tx.objectStore('identity');
        const existing = (await req(store.get('guest'))) as GuestIdentity | undefined;
        if (existing?.playerId && existing.secret) return existing;
        const guest: GuestIdentity = {
            key: 'guest',
            playerId: crypto.randomUUID(),
            secret: newDeviceSecret(),
            createdAt: new Date().toISOString(),
            registeredAt: null,
        };
        await req(store.put(guest));
        return guest;
    });
}

export async function markGuestRegistered(playerId: string): Promise<void> {
    await inTx(['identity'], 'readwrite', async (tx) => {
        const store = tx.objectStore('identity');
        const guest = (await req(store.get('guest'))) as GuestIdentity | undefined;
        // A late response must not touch a guest that was consumed meanwhile.
        if (!guest || guest.playerId !== playerId || guest.registeredAt) return;
        await req(store.put({ ...guest, registeredAt: new Date().toISOString() }));
    });
}

export async function readAccount(): Promise<AccountIdentity | null> {
    return inTx(['identity'], 'readonly', async (tx) => {
        const row = (await req(tx.objectStore('identity').get('account'))) as AccountIdentity | undefined;
        return row ?? null;
    });
}

/**
 * The identity this tab writes as. `sessionUserId` comes from NextAuth; when
 * the cached account belongs to someone else (or the session expired) the
 * device falls back to its guest.
 */
export async function resolveActiveIdentity(sessionUserId: string | null): Promise<ActiveIdentity> {
    if (sessionUserId) {
        const account = await readAccount();
        if (account && account.userId === sessionUserId) {
            return { kind: 'account', playerId: account.playerId, userId: account.userId, ephemeral: false };
        }
    }
    const guest = await getOrCreateGuest();
    return {
        kind: 'guest',
        playerId: guest.playerId,
        secret: guest.secret,
        registered: Boolean(guest.registeredAt),
        ephemeral: false,
    };
}

/** Used when IndexedDB is blocked: play works, nothing is registered or synced. */
export function ephemeralIdentity(): ActiveIdentity {
    return { kind: 'ephemeral', playerId: crypto.randomUUID(), ephemeral: true };
}

/**
 * The study notebook's steps (src/lib/learn/book.ts), only on sign-in and sign-out, so no page carries them.
 * Fetched before the transaction: IndexedDB closes one that waits for a download. When the file cannot be
 * had the notebook stays as it is; the account reads its notes back from the server.
 */
const notebookSteps = () => import('@/src/lib/learn/book').catch(() => null);
/** The game saves' steps (src/lib/saves/book.ts), the same way. Without the file a guest's saves stay under the guest's id. */
const saveSteps = () => import('@/src/lib/saves/book').catch(() => null);

function rekeyedOutbox(row: OutboxEvent, to: string): OutboxEvent {
    return { ...row, playerId: to };
}

/**
 * Commit a successful link/merge on the device, AFTER the server confirmed it.
 *
 * In one transaction: the guest pointer is consumed only if it is still the
 * guest that was linked (a newer guest in another tab is left alone), its
 * local rows move to the account's player id, and the account pointer is set.
 * Projections (gameStats, days) of the guest are dropped when the id changed:
 * the server snapshot that follows is the merged truth.
 */
export async function commitLink(guestPlayerId: string, account: Omit<AccountIdentity, 'key'>): Promise<void> {
    const stores: StoreName[] = ['identity', 'outbox', 'gameStats', 'days', 'recent', 'plans', 'shares', 'meta'];
    const [notebook, saves] = await Promise.all([notebookSteps(), saveSteps()]);
    await inTx(stores, 'readwrite', async (tx) => {
        const identity = tx.objectStore('identity');
        const guest = (await req(identity.get('guest'))) as GuestIdentity | undefined;
        const to = account.playerId;

        if (guest && guest.playerId === guestPlayerId) {
            if (to !== guestPlayerId) {
                const outbox = tx.objectStore('outbox');
                for (const row of await getAllByPlayer<OutboxEvent>(tx, 'outbox', guestPlayerId)) {
                    await req(outbox.put(rekeyedOutbox(row, to)));
                }
                for (const name of ['plans', 'shares'] as StoreName[]) {
                    const store = tx.objectStore(name);
                    for (const row of await getAllByPlayer<Record<string, unknown>>(tx, name, guestPlayerId)) {
                        if (name === 'plans') await req(store.delete([guestPlayerId, row.termKey as string]));
                        await req(store.put({ ...row, playerId: to }));
                    }
                }
                for (const name of ['gameStats', 'days'] as StoreName[]) {
                    const store = tx.objectStore(name);
                    const keyField = name === 'gameStats' ? 'gameSlug' : 'day';
                    for (const row of await getAllByPlayer<Record<string, unknown>>(tx, name, guestPlayerId)) {
                        await req(store.delete([guestPlayerId, row[keyField] as string]));
                    }
                }
                // The study notebook goes along; its events are in the outbox or already merged on the server.
                await notebook?.moveBook(tx, guestPlayerId, to);
                await saves?.moveRows(tx, guestPlayerId, to);
                const recent = tx.objectStore('recent');
                const fromRecent = (await req(recent.get(guestPlayerId))) as { ids: string[] } | undefined;
                if (fromRecent) {
                    const toRecent = (await req(recent.get(to))) as { ids: string[] } | undefined;
                    const ids = [...fromRecent.ids, ...(toRecent?.ids ?? [])].filter((id, i, all) => all.indexOf(id) === i);
                    await req(recent.put({ playerId: to, ids: ids.slice(0, 20) }));
                    await req(recent.delete(guestPlayerId));
                }
            }
            await req(identity.delete('guest'));
        }
        await req(identity.put({ key: 'account', ...account } satisfies AccountIdentity));
    });
}

/**
 * Sign-out on the device. The account's local copy is removed only when its
 * outbox is empty, so nothing unsynced is lost; a shared device then shows
 * nothing of the account. Returns the guest to continue as.
 */
export async function signOutDevice(): Promise<GuestIdentity> {
    const account = await readAccount();
    if (account) {
        const [notebook, saves] = await Promise.all([notebookSteps(), saveSteps()]);
        await inTx(['identity', ...PLAYER_SCOPED_STORES, 'recent', 'meta'], 'readwrite', async (tx) => {
            const pending = await getAllByPlayer<OutboxEvent>(tx, 'outbox', account.playerId);
            if (pending.length === 0) {
                for (const name of ['gameStats', 'days', 'plans', 'shares'] as StoreName[]) {
                    const store = tx.objectStore(name);
                    const keys = await req(store.index('by_player').getAllKeys(account.playerId));
                    for (const key of keys) await req(store.delete(key));
                }
                await req(tx.objectStore('recent').delete(account.playerId));
                await notebook?.dropBook(tx, account.playerId);
            }
            // A game save the account does not have yet stays, for the next sign-in here.
            await saves?.dropSent(tx, account.playerId);
            await req(tx.objectStore('identity').delete('account'));
        });
    }
    return getOrCreateGuest();
}

/**
 * Serialise whole sign-in / sign-out operations across tabs (Web Locks where
 * supported, an in-page queue otherwise). Guest creation is already safe
 * through its single transaction.
 */
let queue: Promise<unknown> = Promise.resolve();
export function withIdentityLock<T>(fn: () => Promise<T>): Promise<T> {
    const locks = typeof navigator !== 'undefined' ? (navigator as Navigator & { locks?: LockManager }).locks : undefined;
    if (locks?.request) return locks.request('game9k-identity', fn) as Promise<T>;
    const run = queue.then(fn, fn);
    queue = run.catch(() => undefined);
    return run;
}

/** Tell other tabs the identity changed; they reload to drop stale caches. */
export function broadcastIdentityChange(): void {
    if (typeof BroadcastChannel === 'undefined') return;
    const channel = new BroadcastChannel(IDENTITY_CHANNEL);
    channel.postMessage({ type: 'identity-changed', at: Date.now() });
    channel.close();
}

/** True when IndexedDB can be opened (false in some private modes). */
export async function deviceStoreAvailable(): Promise<boolean> {
    try {
        await openDb();
        return true;
    } catch {
        return false;
    }
}
