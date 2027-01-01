'use client';

/**
 * PlayerProvider: the anonymous-first player for every page.
 *
 * On mount it makes sure the device has a player id (IndexedDB), lines it up
 * with the NextAuth session (link or merge after sign-in, back to a guest after
 * sign-out), moves legacy localStorage data in once, and keeps the outbox
 * draining (after each record, when the network returns, when the tab hides,
 * and every minute).
 *
 * Spec: docs/nghiep-vu/01-kien-truc-du-lieu.md.
 */

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useSession } from 'next-auth/react';
import { deviceStoreAvailable, ephemeralIdentity, IDENTITY_CHANNEL, withIdentityLock } from '@/src/lib/player/identity';
import { reconcileIdentity } from '@/src/lib/player/link';
import { migrateLegacyStorage } from '@/src/lib/player/legacy';
import { applyToStat, recordEvent, type RecordResult } from '@/src/lib/player/record';
import { authHeaders, flushOutbox, pendingCount } from '@/src/lib/player/sync';
import { uuidv7 } from '@/src/lib/player/ids';
import { createReadyGate, type ReadyGate } from '@/src/lib/player/ready';
import type { ActiveIdentity, EventBody, ProgressSnapshot, ScoreOrder } from '@/src/lib/player/types';

const FLUSH_DEBOUNCE_MS = 3_000;
const FLUSH_INTERVAL_MS = 60_000;
/** At most one identity re-resolve per this long after the server refuses the identity. */
const RE_RESOLVE_MS = 10 * 60_000;
/** How long opening a page waits for the outbox before it reads the player's numbers anyway. */
const FLUSH_WAIT_MS = 3_000;

export interface PlayerApi {
    identity: ActiveIdentity | null;
    progress: ProgressSnapshot | null;
    /** Events waiting on this device. */
    pending: number;
    /** Set when the last sign-in folded guest progress into an existing account. */
    mergedOnSignIn: boolean;
    /** Set once after this page linked the device on sign-in (A8 confirmation). */
    signInSummary: { merged: boolean; rounds: number } | null;
    clearSignInSummary: () => void;
    record: (body: EventBody, options?: { scoreOrder?: ScoreOrder }) => Promise<RecordResult | null>;
    flush: () => Promise<void>;
    refresh: () => Promise<void>;
}

const PlayerContext = createContext<PlayerApi | null>(null);

/** Sync answers carry no badge stats: keep the last ones /me sent. */
function keepStats(prev: ProgressSnapshot | null, next: ProgressSnapshot): ProgressSnapshot {
    if (!prev || prev.playerId !== next.playerId) return next;
    return { ...next, stats: next.stats ?? prev.stats, age: next.age ?? prev.age, redeemed: next.redeemed ?? prev.redeemed };
}

export function PlayerProvider({ children }: { children: ReactNode }) {
    const { data: session, status } = useSession();
    const sessionUserId = status === 'authenticated' ? (session?.user?.id ?? null) : null;

    const [identity, setIdentity] = useState<ActiveIdentity | null>(null);
    const [progress, setProgress] = useState<ProgressSnapshot | null>(null);
    const [pending, setPending] = useState(0);
    const [mergedOnSignIn, setMergedOnSignIn] = useState(false);
    const [signInSummary, setSignInSummary] = useState<PlayerApi['signInSummary']>(null);
    const [epoch, setEpoch] = useState(0);
    const gateRef = useRef<ReadyGate<ActiveIdentity> | null>(null);
    const gate = (gateRef.current ??= createReadyGate<ActiveIdentity>());
    const reResolvedAt = useRef(0);
    const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);

    const flush = useCallback(async (keepalive = false) => {
        const current = gate.current;
        if (!current || current.ephemeral) return;
        try {
            const result = await flushOutbox(current, { keepalive });
            if (result.progress) setProgress((prev) => keepStats(prev, result.progress!));
            setPending(result.remaining);
            // Re-resolve the identity, but not again and again: resolving ends in
            // another flush, and an identity the server keeps refusing would turn
            // the pair into an endless stream of requests.
            if (result.identityError && Date.now() - reResolvedAt.current > RE_RESOLVE_MS) {
                reResolvedAt.current = Date.now();
                setEpoch((n) => n + 1);
            }
            // C1: share links made offline reach the server with the next flush.
            if (!keepalive && !result.identityError) {
                const { syncPendingShares } = await import('@/src/lib/share/client');
                await syncPendingShares(current).catch(() => undefined);
                // Doc 100: game saves made offline, and a guest's after sign-in.
                if (current.kind === 'account') await import('@/src/lib/player/carry').then((m) => m.send(current));
            }
        } catch {
            /* stays in the outbox; next trigger retries */
        }
    }, [gate]);

    const refresh = useCallback(async () => {
        const current = gate.current;
        if (!current || current.ephemeral) return;
        try {
            const res = await fetch('/api/player/me', { headers: authHeaders(current), credentials: 'same-origin' });
            if (res.ok) {
                const next = (await res.json()) as ProgressSnapshot;
                setProgress((prev) => keepStats(prev, next));
            }
        } catch {
            /* offline: keep the last snapshot */
        }
    }, [gate]);

    // Resolve the identity whenever the session settles or changes.
    useEffect(() => {
        if (status === 'loading') return;
        let cancelled = false;
        (async () => {
            if (!(await deviceStoreAvailable())) {
                const temp = ephemeralIdentity();
                gate.set(temp);
                if (!cancelled) setIdentity(temp);
                return;
            }
            try {
                const outcome = await withIdentityLock(() => reconcileIdentity(sessionUserId));
                // Before the check below: linking tells every tab, this one too, which starts this effect again and
                // cancels this run. The next run finds the device linked already and has nothing to say.
                if (outcome.savedRounds !== undefined) {
                    setSignInSummary({ merged: outcome.merged, rounds: outcome.savedRounds });
                    if (outcome.merged) setMergedOnSignIn(true);
                }
                if (cancelled) return;
                gate.set(outcome.identity);
                setIdentity(outcome.identity);
                if (outcome.progress) setProgress((prev) => keepStats(prev, outcome.progress!));
                if (outcome.identity.kind === 'guest') await migrateLegacyStorage(outcome.identity.playerId);
                // Send what is waiting first, so the numbers below include it (and a new guest is known
                // to the server). But an outbox that is stuck, e.g. held by a page closed in the middle
                // of a send, must not leave this page without level, XP and progress for good.
                const { playerId } = outcome.identity;
                const sent = pendingCount(playerId)
                    .then(setPending)
                    .then(() => flush())
                    .catch(() => undefined);
                const inTime = await Promise.race([sent.then(() => true), new Promise<boolean>((r) => setTimeout(() => r(false), FLUSH_WAIT_MS))]);
                // Read before the outbox was through: read once more when it is, so level and XP do not stay behind.
                if (!inTime) void sent.then(() => (cancelled ? undefined : refresh()));
                if (!outcome.progress) await refresh();
            } catch {
                // Linking failed (offline?): keep writing as the guest; retry on next load.
                const { resolveActiveIdentity } = await import('@/src/lib/player/identity');
                const fallback = await resolveActiveIdentity(null);
                if (cancelled) return;
                gate.set(fallback);
                setIdentity(fallback);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [status, sessionUserId, epoch, flush, refresh, gate]);

    // Background triggers.
    useEffect(() => {
        const onOnline = () => void flush();
        const onHide = () => {
            if (document.visibilityState === 'hidden') void flush(true);
        };
        window.addEventListener('online', onOnline);
        document.addEventListener('visibilitychange', onHide);
        const timer = window.setInterval(() => void flush(), FLUSH_INTERVAL_MS);
        let channel: BroadcastChannel | null = null;
        if (typeof BroadcastChannel !== 'undefined') {
            channel = new BroadcastChannel(IDENTITY_CHANNEL);
            channel.onmessage = () => setEpoch((n) => n + 1);
        }
        return () => {
            window.removeEventListener('online', onOnline);
            document.removeEventListener('visibilitychange', onHide);
            window.clearInterval(timer);
            channel?.close();
        };
    }, [flush]);

    const record = useCallback<PlayerApi['record']>(
        async (body, options) => {
            // Events can come before the identity does (a game frame that loads
            // faster than the session answers): keep the time they happened and
            // wait, rather than drop them.
            const now = new Date();
            const current = gate.current ?? (await gate.ready());
            if (current.ephemeral) {
                // No device store: compute the result card, persist nothing.
                const at = now.toISOString();
                const event = { clientEventId: uuidv7(), originPlayerId: current.playerId, playerId: current.playerId, occurredAt: at, body, attempts: 0, nextAttemptAt: 0 };
                if (body.kind !== 'play') return { event, stat: null, day: null, personalBest: false, previousBest: null };
                const r = applyToStat(undefined, current.playerId, body, at, options?.scoreOrder ?? 'DESC');
                return { event, stat: r.stat, day: null, personalBest: r.personalBest, previousBest: r.previousBest };
            }
            const result = await recordEvent(current.playerId, body, { ...options, now });
            setPending((n) => n + 1);
            if (debounce.current) clearTimeout(debounce.current);
            debounce.current = setTimeout(() => void flush(), FLUSH_DEBOUNCE_MS);
            return result;
        },
        [flush, gate]
    );

    const value = useMemo<PlayerApi>(
        () => ({
            identity,
            progress,
            pending,
            mergedOnSignIn,
            signInSummary,
            clearSignInSummary: () => setSignInSummary(null),
            record,
            flush: () => flush(),
            refresh,
        }),
        [identity, progress, pending, mergedOnSignIn, signInSummary, record, flush, refresh]
    );

    return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

export function usePlayer(): PlayerApi {
    const ctx = useContext(PlayerContext);
    if (!ctx) throw new Error('usePlayer must be used inside <PlayerProvider>');
    return ctx;
}

/** Same as usePlayer but null outside the provider (for optional widgets). */
export function useOptionalPlayer(): PlayerApi | null {
    return useContext(PlayerContext);
}
