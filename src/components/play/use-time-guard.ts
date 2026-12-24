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
 * Guests (D3b, docs/nghiep-vu/50-hoi-tuoi-khach.md), by the band they told
 * on this device (src/lib/player/guest-age.ts):
 *  - under 18: the same limits, counted from this device's IndexedDB day only.
 *    No request is made for them: even asking the server would tell it the
 *    guest is a minor;
 *  - 18+: no limit, as an adult account;
 *  - unknown: after 60 minutes of continuous play Chip says one quiet line
 *    about resting the eyes. The game is not stopped.
 * An account's birth year always wins over a band on the device.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { getMeta, readDay, setMeta } from '@/src/lib/player/record';
import { authHeaders } from '@/src/lib/player/sync';
import { DAY_LIMIT_MS, GUEST_BREAK_MS, WARN_LEFT_MS, safeAge, timeLeft, type LimitScope } from '@/src/lib/player/age';
import { vnDay } from '@/src/lib/player/ids';
import { PLAY_SAMPLE_MS } from '@/src/lib/player/playSession';
import { bandAge, bandIsMinor, guestAgeForNavigator } from '@/src/lib/player/guest-age';
import { useGuestAgeBand } from '@/src/components/age/use-guest-age';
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
    /** Guest of unknown age, 60 minutes on: one quiet line from Chip, the game goes on. */
    | { kind: 'nudge' };

interface Baseline {
    gameMs: number;
    dayMs: number;
    dayLimitMs: number;
    /** session.playedMs() when the baseline was taken. */
    at: number;
    /** The Vietnam day these minutes belong to (the server's, when it answered). */
    day: string;
    /** Do not ask again before this time (ms): the device's clock may run ahead of the server's day. */
    retryAt: number;
}

/** After midnight, how often to ask again while the server's day has not turned. */
const DAY_TURN_RETRY_MS = 60_000;

/** `gameAge`: the age this game asks for, known with the page; the server's own check can only raise it. */
export function useTimeGuard(gameSlug: string, session: PlaySession, gameAge = 0) {
    const player = useOptionalPlayer();
    const identity = player?.identity ?? null;
    const serverAge = player?.progress?.age;
    const [minor, setMinor] = useState<boolean | null>(null);
    const [state, setState] = useState<GuardState>({ kind: 'checking' });
    const base = useRef<Baseline | null>(null);
    /** Goes up when a new Vietnam day starts while the page is open: the limits run from 00:00 (spec 02 §0.2). */
    const [dayTurn, setDayTurn] = useState(0);
    const warned = useRef(false);
    const hitSent = useRef(false);
    const sessionRef = useRef(session);
    sessionRef.current = session;

    const userId = identity?.kind === 'account' ? identity.userId : null;
    // D3b: the band a guest told on this device; undefined until read.
    const band = useGuestAgeBand();
    const bandRef = useRef(band);
    bandRef.current = band;
    /** A guest who said 18+: no limit and no reminder, as an adult account. */
    const guestAdult = !userId && band === '18+';
    /** Minor only by the device band (a guest, or an account still without a birth year): count on the device only. */
    const bandOnly = useRef(false);

    // Who is this? Server answer first, cached answer offline; a guest by their own band.
    useEffect(() => {
        if (!identity || band === undefined) return;
        if (!userId) {
            bandOnly.current = bandIsMinor(band);
            setMinor(bandIsMinor(band));
            return;
        }
        if (serverAge) {
            // The account's birth year wins; the device band only fills in while there is none.
            const accountMinor = serverAge.minor || (serverAge.birthYear == null && bandIsMinor(band));
            bandOnly.current = !serverAge.minor && accountMinor;
            setMinor(accountMinor);
            void setMeta<AgeGateMeta>(AGE_GATE_META, {
                userId,
                minor: accountMinor,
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
    }, [identity, userId, serverAge, band]);

    // Baseline: this device's day, raised to the server's all-device numbers.
    useEffect(() => {
        if (!identity || minor === null) return;
        if (!minor) {
            // E.g. a guest changed their band from the menu: lift a stop this guard made.
            sessionRef.current.halt(false);
            setState({ kind: 'ok' });
            return;
        }
        let live = true;
        const at = sessionRef.current.playedMs();
        let dayOf = vnDay();
        void (async () => {
            const day = await readDay(identity.playerId).catch(() => null);
            let gameMs = day?.gameMs?.[gameSlug] ?? 0;
            let dayMs = day?.playMs ?? 0;
            // The last answer of the server, so age labels and a parent's limit also hold offline.
            const cached = await getMeta<AgeGateMeta>(AGE_GATE_META).catch(() => undefined);
            const known = cached && cached.userId === userId ? cached : undefined;
            const guestBand = bandRef.current;
            const myAge =
                serverAge?.birthYear != null ? safeAge(serverAge.birthYear) : known?.age ?? (guestBand && bandIsMinor(guestBand) ? bandAge(guestBand) : undefined);
            let dayLimitMs = serverAge?.dayLimitMs || known?.dayLimitMs || DAY_LIMIT_MS;
            let ageBlocked = myAge !== undefined && myAge < gameAge;
            let age = gameAge;
            // A band's limits are counted on the device only: no request may hint at that age.
            if (userId && !bandOnly.current) {
                try {
                    const res = await fetch(`/api/player/time?game=${encodeURIComponent(gameSlug)}&days=1`, {
                        headers: authHeaders(identity),
                        credentials: 'same-origin',
                        cache: 'no-store',
                    });
                    if (res.ok) {
                        const data = (await res.json()) as { gameMs: number | null; dayMs: number; dayLimitMs?: number; today?: { day?: string }; minor: boolean; blockedByAge?: boolean; requiredAge?: number };
                        gameMs = Math.max(gameMs, data.gameMs ?? 0);
                        dayMs = Math.max(dayMs, data.dayMs);
                        dayLimitMs = data.dayLimitMs ?? dayLimitMs;
                        dayOf = data.today?.day ?? dayOf;
                        if (data.blockedByAge) {
                            ageBlocked = true;
                            age = Math.max(age, data.requiredAge ?? 0);
                        }
                    }
                } catch {
                    /* offline: the device's own count still applies */
                }
            }
            if (!live) return;
            // A new day: yesterday's warning and stop are over (a stop still due comes back at the next tick).
            if (base.current && base.current.day !== dayOf) {
                warned.current = false;
                hitSent.current = false;
                sessionRef.current.halt(false);
            }
            base.current = { gameMs, dayMs, dayLimitMs, at, day: dayOf, retryAt: Date.now() + DAY_TURN_RETRY_MS };
            if (ageBlocked) {
                sessionRef.current.halt(true);
                setState({ kind: 'hit', scope: 'age', age });
                return;
            }
            const over = timeLeft(gameMs, dayMs, dayLimitMs).leftMs <= 0;
            setState((s) => (over && s.kind === 'hit' ? s : { kind: 'ok' }));
        })();
        return () => {
            live = false;
        };
        // The baseline is taken once per game, identity and Vietnam day.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [identity?.playerId, minor, gameSlug, dayTurn]);

    // Tick: compare with the limits (minor) or the continuous stretch (guest of unknown age).
    useEffect(() => {
        const tick = () => {
            if (minor && base.current) {
                if (base.current.day !== vnDay() && Date.now() >= base.current.retryAt) {
                    base.current.retryAt = Date.now() + DAY_TURN_RETRY_MS;
                    setDayTurn((n) => n + 1);
                    return;
                }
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
            if (identity && identity.kind !== 'account' && minor === false && !guestAdult && sessionRef.current.continuousMs() >= GUEST_BREAK_MS) {
                // Never halts the game: a line to read, not a wall (P6).
                setState((s) => (s.kind === 'nudge' ? s : { kind: 'nudge' }));
            }
        };
        tick();
        const timer = window.setInterval(tick, PLAY_SAMPLE_MS);
        return () => window.clearInterval(timer);
    }, [minor, identity, guestAdult]);

    const dismissWarn = useCallback(() => setState((s) => (s.kind === 'warn' ? { kind: 'ok' } : s)), []);
    /** Read and closed: the next reminder comes after another 60 minutes on. */
    const dismissNudge = useCallback(() => {
        sessionRef.current.resetContinuous();
        setState((s) => (s.kind === 'nudge' ? { kind: 'ok' } : s));
    }, []);

    /** Chip hoa tiêu: under 18, time left today right now (ms); null when no limit applies. */
    const leftMs = useCallback((): number | null => {
        if (!minor || !base.current) return null;
        const played = sessionRef.current.playedMs() - base.current.at;
        return Math.max(0, timeLeft(base.current.gameMs + played, base.current.dayMs + played, base.current.dayLimitMs).leftMs);
    }, [minor]);

    /**
     * D3b: a guest's own answer as an age for Chip hoa tiêu's age cap (knownAge),
     * on the safe side; under 18 only, so a guest saying 18+ keeps the general shelf.
     */
    const guestAge = userId ? null : guestAgeForNavigator(band);

    return { state, minor, dismissWarn, dismissNudge, leftMs, guestAge };
}
