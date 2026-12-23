/**
 * Device side of sign-in (D1) and sign-out, per
 * docs/nghiep-vu/01-kien-truc-du-lieu.md §3.4–3.5.
 *
 * Order matters and every step is safe to repeat:
 *  1. drain the guest outbox as the guest (secret), so nothing is left behind;
 *  2. POST /api/player/link with the guest proof;
 *  3. only after the server answered, move local rows to the returned id and
 *     consume the guest pointer (commitLink, one IndexedDB transaction).
 * A network failure leaves the device a guest; the next page load retries.
 */

import { inTx, req } from './db';
import {
    broadcastIdentityChange,
    commitLink,
    getOrCreateGuest,
    readAccount,
    resolveActiveIdentity,
    signOutDevice,
} from './identity';
import { totalRounds } from './record';
import { flushOutbox } from './sync';
import type { ActiveIdentity, GuestIdentity, ProgressSnapshot } from './types';

type FetchLike = typeof fetch;

export interface LinkOutcome {
    identity: ActiveIdentity;
    progress?: ProgressSnapshot;
    /** The guest's progress was folded into an existing account player. */
    merged: boolean;
    /** Set when this call linked the device: rounds the guest brought along. */
    savedRounds?: number;
}

function guestIdentity(guest: GuestIdentity): ActiveIdentity {
    return { kind: 'guest', playerId: guest.playerId, secret: guest.secret, registered: Boolean(guest.registeredAt), ephemeral: false };
}

/** Drop a stale guest pointer (the server says that guest belongs to another account). */
async function discardGuest(playerId: string): Promise<void> {
    await inTx(['identity'], 'readwrite', async (tx) => {
        const store = tx.objectStore('identity');
        const guest = (await req(store.get('guest'))) as GuestIdentity | undefined;
        if (guest?.playerId === playerId) await req(store.delete('guest'));
    });
}

export async function linkDevice(userId: string, fetchImpl: FetchLike = fetch): Promise<LinkOutcome> {
    for (let attempt = 0; attempt < 2; attempt++) {
        const guest = await getOrCreateGuest();
        await flushOutbox(guestIdentity(guest), { fetchImpl });

        const res = await fetchImpl('/api/player/link', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'same-origin',
            body: JSON.stringify({ playerId: guest.playerId, secret: guest.secret }),
        });
        if (res.status === 403) {
            // Our guest pointer is stale (linked to someone else on this device).
            await discardGuest(guest.playerId);
            continue;
        }
        if (!res.ok) throw new Error(`link failed: HTTP ${res.status}`);

        const data = (await res.json()) as { playerId: string; merged: boolean; progress?: ProgressSnapshot };
        const savedRounds = await totalRounds(guest.playerId).catch(() => 0);
        await commitLink(guest.playerId, { playerId: data.playerId, userId, linkedAt: new Date().toISOString() });
        broadcastIdentityChange();
        return { identity: await resolveActiveIdentity(userId), progress: data.progress, merged: data.merged, savedRounds };
    }
    throw new Error('link failed: guest kept belonging to another account');
}

/**
 * Bring the device in line with the session: link after sign-in, step back to
 * a guest after sign-out. Returns the identity to write as.
 */
export async function reconcileIdentity(sessionUserId: string | null, fetchImpl: FetchLike = fetch): Promise<LinkOutcome> {
    const account = await readAccount();
    if (sessionUserId) {
        if (account?.userId === sessionUserId) {
            return { identity: await resolveActiveIdentity(sessionUserId), merged: false };
        }
        return linkDevice(sessionUserId, fetchImpl);
    }
    if (account) {
        // Flush what the account still owes while the cookie may still be valid.
        const accountIdentity: ActiveIdentity = { kind: 'account', playerId: account.playerId, userId: account.userId, ephemeral: false };
        await flushOutbox(accountIdentity, { fetchImpl }).catch(() => undefined);
        await import('@/src/lib/saves/device').then((m) => m.pushAll(accountIdentity, { fetchImpl })).catch(() => undefined);
        await signOutDevice();
        broadcastIdentityChange();
    }
    return { identity: await resolveActiveIdentity(null), merged: false };
}
