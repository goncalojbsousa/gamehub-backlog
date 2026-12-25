/**
 * C1 · Share links on the device. The code is made here, so the link works
 * at once in the message being written; the server learns of it through
 * POST /api/share, retried from the `shares` store until it is accepted.
 */

import { inTx, getAllByPlayer, req } from '@/src/lib/player/db';
import { newShareCode } from '@/src/lib/player/ids';
import { authHeaders, registerGuest } from '@/src/lib/player/sync';
import type { ActiveIdentity } from '@/src/lib/player/types';

export type ShareKind = 'GAME' | 'RESULT' | 'CHALLENGE' | 'RECAP' | 'PLAN' | 'JOURNEY' | 'ASTRO' | 'ORBIT' | 'SEASON' | 'IDEA' | 'PASSPORT';
export type ShareChannel = 'zalo' | 'messenger' | 'facebook' | 'tiktok' | 'copy' | 'native' | 'qr';

export interface LocalShare {
    code: string;
    playerId: string;
    kind: ShareKind;
    channel: ShareChannel;
    gameSlug?: string;
    score?: number;
    createdAt: string;
    /** 'pending' until the server stored it; 'refused' when it never will. */
    state: 'pending' | 'synced' | 'refused';
}

export function shareUrl(code: string, origin: string = window.location.origin): string {
    return `${origin}/s/${code}`;
}

async function putShare(share: LocalShare): Promise<void> {
    await inTx(['shares'], 'readwrite', (tx) => req(tx.objectStore('shares').put(share)));
}

/** Send one link; returns the state it ends in ('pending' = try again later). */
export async function pushShare(identity: ActiveIdentity, share: LocalShare, fetchImpl: typeof fetch = fetch): Promise<LocalShare['state']> {
    if (identity.kind === 'ephemeral') return 'pending';
    try {
        if (!(await registerGuest(identity, fetchImpl))) return 'pending';
        const res = await fetchImpl('/api/share', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...authHeaders(identity) },
            credentials: 'same-origin',
            body: JSON.stringify({ code: share.code, kind: share.kind, channel: share.channel, gameSlug: share.gameSlug, score: share.score }),
        });
        if (res.status === 201) return 'synced';
        if (res.status === 400 || res.status === 409 || res.status === 422) return 'refused';
        return 'pending';
    } catch {
        return 'pending';
    }
}

/**
 * Make a link for one share action, store it on the device and try to send
 * it now. Resolves once the server answered or `waitMs` passed, so the caller
 * can open the channel with a link the preview crawler will find.
 */
export async function createShare(
    identity: ActiveIdentity,
    input: { kind: ShareKind; channel: ShareChannel; gameSlug?: string; score?: number; /** Made beforehand, when the link must be copied inside the click. */ code?: string },
    waitMs = 3000
): Promise<LocalShare> {
    const share: LocalShare = {
        ...input,
        code: input.code ?? newShareCode(),
        playerId: identity.playerId,
        createdAt: new Date().toISOString(),
        state: 'pending',
    };
    if (identity.kind === 'ephemeral') return share;
    await putShare(share).catch(() => undefined);
    const sent = pushShare(identity, share).then(async (state) => {
        share.state = state;
        await putShare(share).catch(() => undefined);
        return state;
    });
    await Promise.race([sent, new Promise((resolve) => setTimeout(resolve, waitMs))]);
    return share;
}

/** Retry links the server has not stored yet (called after each outbox flush). */
export async function syncPendingShares(identity: ActiveIdentity): Promise<void> {
    if (identity.kind === 'ephemeral') return;
    const all = await inTx(['shares'], 'readonly', (tx) => getAllByPlayer<LocalShare>(tx, 'shares', identity.playerId));
    for (const share of all.filter((s) => s.state === 'pending')) {
        const state = await pushShare(identity, share);
        if (state === 'pending') return; // offline or server trouble: stop for now
        await putShare({ ...share, state });
    }
}

/** Links this device made, newest first (guests' challenge history, C2). */
export async function listShares(playerId: string): Promise<LocalShare[]> {
    const all = await inTx(['shares'], 'readonly', (tx) => getAllByPlayer<LocalShare>(tx, 'shares', playerId));
    return all.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}
