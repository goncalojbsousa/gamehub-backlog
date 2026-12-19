'use client';

/**
 * D3 · Play-time guard on the play screen.
 *
 * Under-18 accounts: 60 min per game and 180 min per day (Nghị định 147).
 * The starting point is the larger of this device's IndexedDB day and the
 * server's total over every device (GET /api/player/time), so a limit reached
 * on another device holds here. Time played on this screen is then added from
 * the PlayClock, which keeps counting offline. The minor flag is cached in
 * IndexedDB so an offline signed-in device still enforces it.
 *
 * A parent in a family group may set a shorter day; it comes with both answers.
 *
 * Guests: a skippable break reminder after 60 minutes of continuous play.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { getMeta, readDay, setMeta } from '@/src/lib/player/record';
import { authHeaders } from '@/src/lib/player/sync';
import { DAY_LIMIT_MS, GUEST_BREAK_MS, WARN_LEFT_MS, safeAge, timeLeft, type LimitScope } from '@/src/lib/player/age';
import { PLAY_SAMPLE_MS } from '@/src/lib/player/playSession';
import type { PlaySession } from './use-play-session';

export const AGE_GATE_META = 'ageGate';
export interface AgeGateMeta {
    userId: string;
    minor: boolean;
    /** Full years on the safe side, so age labels hold when the server does not answer. */
    age?: number;
    dayLimitMs?: number;
}

export type GuardState =
    | { kind: 'checking' }
    | { kind: 'ok' }
    | { kind: 'warn'; scope: LimitScope; leftMs: number }
    | { kind: 'hit'; scope: LimitScope | 'age'; age?: number; dayMinutes?: number }
    | { kind: 'break' };

interface Baseline {
    gameMs: number;
    dayMs: number;
    dayLimitMs: number;
    /** session.playedMs() when the baseline was taken. */
    at: number;
}

/** `gameAge`: the age this game asks for, known with the page; the server's own check can only raise it. */
export function useTimeGuard(gameSlug: string, session: PlaySession, gameAge = 0) {
    const player = useOptionalPlayer();
    const identity = player?.identity ?? null;
    const serverAge = player?.progress?.age;
    const [minor, setMinor] = useState<boolean | null>(null);
    const [state, setState] = useState<GuardState>({ kind: 'checking' });
    const base = useRef<Baseline | null>(null);
    const warned = useRef(false);
    const hitSent = useRef(false);
    const sessionRef = useRef(session);
    sessionRef.current = session;

    const userId = identity?.kind === 'account' ? identity.userId : null;

    // Who is this? Server answer first, cached answer offline; guests are never "minor".
    useEffect(() => {
        if (!identity) return;
        if (!userId) {
            setMinor(false);
            return;
        }
        if (serverAge) {
            setMinor(serverAge.minor);
            void setMeta<AgeGateMeta>(AGE_GATE_META, {
                userId,
                minor: serverAge.minor,
                age: serverAge.birthYear == null ? undefined : safeAge(serverAge.birthYear),
                dayLimitMs: serverAge.dayLimitMs,
            });
            return;
        }
        let live = true;
        void getMeta<AgeGateMeta>(AGE_GATE_META).then((m) => {
            if (live && m && m.userId === userId) setMinor((prev) => prev ?? m.minor);
        });
        return () => {
            live = false;
        };
    }, [identity, userId, serverAge]);

    // Baseline: this device's day, raised to the server's all-device numbers.
    useEffect(() => {
        if (!identity || minor === null) return;
        if (!minor) {
            setState({ kind: 'ok' });
            return;
        }
        let live = true;
        const at = sessionRef.current.playedMs();
        void (async () => {
            const day = await readDay(identity.playerId).catch(() => null);
            let gameMs = day?.gameMs?.[gameSlug] ?? 0;
            let dayMs = day?.playMs ?? 0;
            // The last answer of the server, so age labels and a parent's limit also hold offline.
            const cached = await getMeta<AgeGateMeta>(AGE_GATE_META).catch(() => undefined);
            const known = cached && cached.userId === userId ? cached : undefined;
            const myAge = serverAge?.birthYear != null ? safeAge(serverAge.birthYear) : known?.age;
            let dayLimitMs = serverAge?.dayLimitMs || known?.dayLimitMs || DAY_LIMIT_MS;
            let ageBlocked = myAge !== undefined && myAge < gameAge;
            let age = gameAge;
            try {
                const res = await fetch(`/api/player/time?game=${encodeURIComponent(gameSlug)}&days=1`, {
                    headers: authHeaders(identity),
                    credentials: 'same-origin',
                    cache: 'no-store',
                });
                if (res.ok) {
                    const data = (await res.json()) as { gameMs: number | null; dayMs: number; dayLimitMs?: number; minor: boolean; blockedByAge?: boolean; requiredAge?: number };
                    gameMs = Math.max(gameMs, data.gameMs ?? 0);
                    dayMs = Math.max(dayMs, data.dayMs);
                    dayLimitMs = data.dayLimitMs ?? dayLimitMs;
                    if (data.blockedByAge) {
                        ageBlocked = true;
                        age = Math.max(age, data.requiredAge ?? 0);
                    }
                }
            } catch {
                /* offline: the device's own count still applies */
            }
            if (!live) return;
            base.current = { gameMs, dayMs, dayLimitMs, at };
            if (ageBlocked) {
                sessionRef.current.halt(true);
                setState({ kind: 'hit', scope: 'age', age });
                return;
            }
            setState({ kind: 'ok' });
        })();
        return () => {
            live = false;
        };
        // The baseline is taken once per game and identity.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [identity?.playerId, minor, gameSlug]);

    // Tick: compare with the limits (minor) or the continuous stretch (guest).
    useEffect(() => {
        const tick = () => {
            if (minor && base.current) {
                const played = sessionRef.current.playedMs() - base.current.at;
                const left = timeLeft(base.current.gameMs + played, base.current.dayMs + played, base.current.dayLimitMs);
                if (left.leftMs <= 0) {
                    sessionRef.current.halt(true);
                    setState((s) => (s.kind === 'hit' ? s : { kind: 'hit', scope: left.scope, dayMinutes: Math.round((base.current?.dayLimitMs ?? DAY_LIMIT_MS) / 60_000) }));
                    if (!hitSent.current) {
                        hitSent.current = true;
                        sessionRef.current.track('time_limit_hit', { scope: left.scope });
                    }
                } else if (left.leftMs <= WARN_LEFT_MS) {
                    if (!warned.current) {
                        warned.current = true;
                        sessionRef.current.track('time_limit_warn', { scope: left.scope });
                        setState({ kind: 'warn', scope: left.scope, leftMs: left.leftMs });
                    }
                }
                return;
            }
            if (identity && identity.kind !== 'account' && sessionRef.current.continuousMs() >= GUEST_BREAK_MS) {
                sessionRef.current.halt(true);
                setState((s) => (s.kind === 'break' ? s : { kind: 'break' }));
            }
        };
        tick();
        const timer = window.setInterval(tick, PLAY_SAMPLE_MS);
        return () => window.clearInterval(timer);
    }, [minor, identity]);

    const dismissWarn = useCallback(() => setState((s) => (s.kind === 'warn' ? { kind: 'ok' } : s)), []);
    const skipBreak = useCallback(() => {
        const s = sessionRef.current;
        s.resetContinuous();
        s.halt(false);
        s.track('break_skip', {});
        setState({ kind: 'ok' });
    }, []);

    /** Chip hoa tiêu: under 18, time left today right now (ms); null when no limit applies. */
    const leftMs = useCallback((): number | null => {
        if (!minor || !base.current) return null;
        const played = sessionRef.current.playedMs() - base.current.at;
        return Math.max(0, timeLeft(base.current.gameMs + played, base.current.dayMs + played, base.current.dayLimitMs).leftMs);
    }, [minor]);

    return { state, minor, dismissWarn, skipBreak, leftMs };
}
