'use client';

/**
 * Nuôi Chip on the device: reads the care record (IndexedDB `meta`, key chipCare:<player>),
 * today's play (LocalDay) and the under-18 limit, works out Chip's mood with chipMood(),
 * and applies care actions. A counted action also goes to the outbox as a `chip_care`
 * track event (no XP). Without IndexedDB (private mode) everything stays in memory.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { getMeta, readDay, setMeta } from '@/src/lib/player/record';
import { DAY_LIMIT_MS } from '@/src/lib/player/age';
import type { AgeGateMeta } from '@/src/components/play/use-time-guard';
import {
    applyCare,
    careEvent,
    careMetaKey,
    chipMood,
    emptyCareMeta,
    limitState,
    MOOD_BRIDGE_KEY,
    moodBridgeValue,
    parseCareMeta,
    visit,
    type CareAction,
    type ChipCareMeta,
    type ChipMood,
    type Food,
    type LimitState,
    type Welcome,
} from './care';

export interface ChipCare {
    ready: boolean;
    meta: ChipCareMeta;
    mood: ChipMood;
    limit: LimitState;
    welcome: Welcome | null;
    dismissWelcome: () => void;
    /** Returns whether the action counted today. */
    act: (action: CareAction, food?: Food) => Promise<boolean>;
    setHidden: (hidden: boolean) => Promise<void>;
}

interface DayFacts {
    playedMs: number;
    highlight: boolean;
    newThing: boolean;
    limit: LimitState;
}

/** Same key as AGE_GATE_META in use-time-guard.ts; repeated so the home card does not load the play page's code. */
const AGE_GATE_META = 'ageGate';

const NO_DAY: DayFacts = { playedMs: 0, highlight: false, newThing: false, limit: 'ok' };

/** The first frame's clock, before mount: noon in Vietnam, so Chip is awake (matches the server render). */
const FIRST_FRAME = new Date('2026-01-01T05:00:00.000Z');

export function useChipCare(options: { onChipHome: boolean; highlight?: boolean }): ChipCare {
    const player = useOptionalPlayer();
    const identity = player?.identity ?? null;
    const serverAge = player?.progress?.age;
    const record = player?.record;
    const [meta, setMetaState] = useState<ChipCareMeta>(emptyCareMeta);
    const [day, setDay] = useState<DayFacts>(NO_DAY);
    const [ready, setReady] = useState(false);
    const [welcome, setWelcome] = useState<Welcome | null>(null);
    // Null until mounted: a page built at 20:59 and opened at 21:01 must render the same first frame
    // on server and client (React #418), so the clock is read only after hydration.
    const [clock, setNow] = useState<Date | null>(null);
    const now = clock ?? FIRST_FRAME;
    const metaRef = useRef(meta);
    metaRef.current = meta;
    const persistent = identity !== null && !identity.ephemeral;
    const playerId = identity?.playerId ?? null;

    // A clock for night and wake-up, once a minute.
    useEffect(() => {
        setNow(new Date());
        const t = window.setInterval(() => setNow(new Date()), 60_000);
        return () => window.clearInterval(t);
    }, []);

    useEffect(() => {
        if (!playerId) return;
        let live = true;
        void (async () => {
            const at = new Date();
            const stored = persistent ? await getMeta<unknown>(careMetaKey(playerId)).catch(() => null) : null;
            let m = parseCareMeta(stored);
            if (options.onChipHome) {
                const v = visit(m, at);
                m = v.meta;
                if (live) setWelcome(v.welcome);
                if (persistent) await setMeta(careMetaKey(playerId), m).catch(() => undefined);
            }
            const today = persistent ? await readDay(playerId).catch(() => null) : null;
            let minor = serverAge?.minor ?? false;
            let dayMs = Math.max(today?.playMs ?? 0, serverAge?.dayMs ?? 0);
            let dayLimitMs = serverAge?.dayLimitMs || DAY_LIMIT_MS;
            if (!serverAge && identity?.kind === 'account') {
                const cached = await getMeta<AgeGateMeta>(AGE_GATE_META).catch(() => null);
                if (cached && cached.userId === identity.userId) {
                    minor = cached.minor;
                    dayLimitMs = cached.dayLimitMs || DAY_LIMIT_MS;
                }
            }
            dayMs = Math.max(dayMs, 0);
            if (!live) return;
            setMetaState(m);
            setDay({
                playedMs: today?.playMs ?? 0,
                highlight: (today?.bests ?? 0) > 0,
                newThing: (today?.newGames ?? 0) > 0,
                limit: limitState(minor, dayMs, dayLimitMs),
            });
            setReady(true);
        })();
        return () => {
            live = false;
        };
        // identity object changes on re-resolve; the player id is what matters.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [playerId, persistent, options.onChipHome, serverAge?.minor, serverAge?.dayMs, serverAge?.dayLimitMs]);

    const mood = useMemo(
        () =>
            chipMood({
                now,
                meta,
                playedMsToday: day.playedMs,
                limit: day.limit,
                highlight: day.highlight || Boolean(options.highlight),
                newThing: day.newThing,
                onChipHome: options.onChipHome,
            }),
        [now, meta, day, options.highlight, options.onChipHome]
    );

    // Cầu g9kc_mood: the end screen of own games (chip-kit) reads Chip's mood from here.
    useEffect(() => {
        if (!ready || !clock) return;
        try {
            localStorage.setItem(MOOD_BRIDGE_KEY, moodBridgeValue(day.limit === 'hit' ? 'asleep' : mood, now));
        } catch {
            // Private mode: the kit just goes without.
        }
    }, [ready, clock, mood, now, day.limit]);

    const save = useCallback(
        async (next: ChipCareMeta) => {
            setMetaState(next);
            if (persistent && playerId) await setMeta(careMetaKey(playerId), next).catch(() => undefined);
        },
        [persistent, playerId]
    );

    const act = useCallback(
        async (action: CareAction, food?: Food) => {
            const at = new Date();
            setNow(at);
            const { meta: next, counted } = applyCare(metaRef.current, action, at, food);
            await save(next);
            if (counted && record) await record(careEvent(action, food)).catch(() => null);
            return counted;
        },
        [save, record]
    );

    const setHidden = useCallback(async (hidden: boolean) => save({ ...metaRef.current, hidden }), [save]);

    return { ready, meta, mood, limit: day.limit, welcome, dismissWelcome: () => setWelcome(null), act, setHidden };
}
