/**
 * Outbox sync: send recorded events to POST /api/player/sync in batches.
 *
 *  - Idempotent: clientEventId is unique on the server, so a retry after a lost
 *    response is harmless.
 *  - Never reports success it did not get: rows leave the outbox only when the
 *    server accepted them (or rejected them for good).
 *  - Exponential backoff per row (2^n s, max 10 min) on transient failures.
 *  - One flush at a time per tab.
 *
 * Spec: docs/nghiep-vu/01-kien-truc-du-lieu.md §4.
 */

import { getAllByPlayer, inTx, req } from './db';
import { markGuestRegistered } from './identity';
import type { ActiveIdentity, OutboxEvent, ProgressSnapshot } from './types';

export const SYNC_BATCH = 100;
const MAX_BACKOFF_MS = 10 * 60_000;

export interface SyncResponse {
    accepted: string[];
    rejected: { clientEventId: string; reason: string; permanent: boolean }[];
    progress?: ProgressSnapshot;
}

export interface FlushResult {
    sent: number;
    remaining: number;
    progress?: ProgressSnapshot;
    /** Set when the server refused the identity itself (401/403/409). */
    identityError?: string;
}

type FetchLike = typeof fetch;

export function backoffMs(attempts: number): number {
    return Math.min(MAX_BACKOFF_MS, 1000 * Math.pow(2, Math.max(0, attempts)));
}

export function authHeaders(identity: ActiveIdentity): Record<string, string> {
    if (identity.kind === 'guest') return { 'X-Player-Id': identity.playerId, 'X-Player-Secret': identity.secret };
    return {};
}

export async function registerGuest(identity: ActiveIdentity, fetchImpl: FetchLike = fetch): Promise<boolean> {
    if (identity.kind !== 'guest' || identity.registered) return true;
    const res = await fetchImpl('/api/player/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId: identity.playerId, secret: identity.secret }),
    });
    if (!res.ok) return false;
    await markGuestRegistered(identity.playerId);
    // The caller keeps this object for later flushes: do not register twice.
    identity.registered = true;
    return true;
}

async function pendingFor(playerId: string): Promise<OutboxEvent[]> {
    return inTx(['outbox'], 'readonly', (tx) => getAllByPlayer<OutboxEvent>(tx, 'outbox', playerId));
}

let inFlight: Promise<FlushResult> | null = null;

/**
 * The server answers 429 to a second write from one player within 500 ms
 * (throttlePlayer), and registering counts as one: wait this long after a
 * fresh registration before the first sync.
 */
export const REGISTER_GAP_MS = 600;

type FlushOptions = { fetchImpl?: FetchLike; now?: number; keepalive?: boolean; registerGapMs?: number };

export function flushOutbox(identity: ActiveIdentity, options: FlushOptions = {}): Promise<FlushResult> {
    if (identity.kind === 'ephemeral') return Promise.resolve({ sent: 0, remaining: 0 });
    if (inFlight) return inFlight;
    inFlight = doFlush(identity, options).finally(() => {
        inFlight = null;
    });
    return inFlight;
}

async function doFlush(
    identity: Exclude<ActiveIdentity, { kind: 'ephemeral' }>,
    options: FlushOptions
): Promise<FlushResult> {
    const fetchImpl = options.fetchImpl ?? fetch;
    const now = options.now ?? Date.now();

    const fresh = identity.kind === 'guest' && !identity.registered;
    if (!(await registerGuest(identity, fetchImpl))) {
        const remaining = (await pendingFor(identity.playerId)).length;
        return { sent: 0, remaining };
    }
    // A first visit registers then syncs at once: without the gap every new guest got a 429.
    const gap = options.registerGapMs ?? REGISTER_GAP_MS;
    if (fresh && gap > 0 && (await pendingFor(identity.playerId)).length) await new Promise((r) => setTimeout(r, gap));

    let sent = 0;
    let progress: ProgressSnapshot | undefined;
    let reRegistered = false;
    // Drain in batches; stop at the first batch that does not fully succeed.
    for (;;) {
        const all = await pendingFor(identity.playerId);
        const due = all
            .filter((row) => row.nextAttemptAt <= now)
            .sort((a, b) => (a.clientEventId < b.clientEventId ? -1 : 1))
            .slice(0, SYNC_BATCH);
        if (due.length === 0) return { sent, remaining: all.length, progress };

        let res: Response;
        try {
            res = await fetchImpl('/api/player/sync', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', ...authHeaders(identity) },
                credentials: 'same-origin',
                keepalive: options.keepalive,
                body: JSON.stringify({
                    playerId: identity.playerId,
                    // How wrong this device's clock is: the server moves the batch by it (skew.ts).
                    sentAt: new Date().toISOString(),
                    events: due.map((row) => ({
                        clientEventId: row.clientEventId,
                        originPlayerId: row.originPlayerId,
                        occurredAt: row.occurredAt,
                        ...row.body,
                    })),
                }),
            });
        } catch (error) {
            await deferRows(due, now, error instanceof Error ? error.message : 'network');
            return { sent, remaining: all.length, progress };
        }

        if (res.status === 401 || res.status === 403 || res.status === 409) {
            const text = await res.text().catch(() => '');
            // The server lost this guest (clean-up, restored database) while the
            // device still thinks it is registered: introduce it again, once.
            if (identity.kind === 'guest' && !reRegistered && text.includes('"player.unknown"')) {
                reRegistered = true;
                identity.registered = false;
                if (await registerGuest(identity, fetchImpl)) {
                    if (gap > 0) await new Promise((r) => setTimeout(r, gap));
                    continue;
                }
            }
            return { sent, remaining: all.length, progress, identityError: `${res.status} ${text}`.trim() };
        }
        if (!res.ok) {
            await deferRows(due, now, `HTTP ${res.status}`);
            return { sent, remaining: all.length, progress };
        }

        const data = (await res.json()) as SyncResponse;
        const done = new Set<string>(data.accepted);
        for (const r of data.rejected) if (r.permanent) done.add(r.clientEventId);
        const retry = due.filter((row) => !done.has(row.clientEventId));
        await inTx(['outbox'], 'readwrite', async (tx) => {
            const store = tx.objectStore('outbox');
            for (const id of done) await req(store.delete(id));
        });
        if (retry.length) await deferRows(retry, now, 'rejected');
        sent += done.size;
        progress = data.progress ?? progress;
        if (retry.length || due.length < SYNC_BATCH) {
            const remaining = (await pendingFor(identity.playerId)).length;
            return { sent, remaining, progress };
        }
        // More than one batch (played offline for long): the next one inside 500 ms would get a 429.
        if (gap > 0) await new Promise((r) => setTimeout(r, gap));
    }
}

async function deferRows(rows: OutboxEvent[], now: number, error: string): Promise<void> {
    await inTx(['outbox'], 'readwrite', async (tx) => {
        const store = tx.objectStore('outbox');
        for (const row of rows) {
            const current = (await req(store.get(row.clientEventId))) as OutboxEvent | undefined;
            if (!current) continue; // deleted meanwhile (e.g. accepted by another flush)
            const attempts = current.attempts + 1;
            await req(
                store.put({ ...current, attempts, nextAttemptAt: now + backoffMs(attempts), lastError: error.slice(0, 200) })
            );
        }
    });
}

export async function pendingCount(playerId: string): Promise<number> {
    return (await pendingFor(playerId)).length;
}
