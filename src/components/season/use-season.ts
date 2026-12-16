'use client';

/**
 * The seasonal look: which event (if any) dresses the site today, whether the
 * falling snow or petals may run, and the switch the visitor uses to stop them.
 *
 * Everything is read after mount so the prebuilt page and the first client
 * render agree; the season then appears a frame later, never as a mismatch.
 */

import { useCallback, useEffect, useState } from 'react';
import { vnDay } from '@/src/lib/player/ids';
import { bannerEvent, type SeasonalEvent } from '@/src/lib/events/seasonal';

const FX_KEY = 'g9k:season-fx';
const FX_EVENT = 'g9k:season-fx';

/** Today's Vietnam day, or null before mount. Moves on at midnight. */
export function useToday(): string | null {
    const [today, setToday] = useState<string | null>(null);
    useEffect(() => {
        setToday(vnDay());
        const id = window.setInterval(() => setToday(vnDay()), 60_000);
        return () => window.clearInterval(id);
    }, []);
    return today;
}

/** The event that dresses the site: from a week before its first day to its last. */
export function useSeason(): { today: string | null; event: SeasonalEvent | null } {
    const today = useToday();
    return { today, event: today ? bannerEvent(today) : null };
}

/** True when the visitor asked the system for less motion; follows the setting live. */
export function useReducedMotion(): boolean {
    const [reduced, setReduced] = useState(false);
    useEffect(() => {
        const query = window.matchMedia('(prefers-reduced-motion: reduce)');
        const update = () => setReduced(query.matches);
        update();
        query.addEventListener('change', update);
        return () => query.removeEventListener('change', update);
    }, []);
    return reduced;
}

function readFx(): boolean {
    try {
        return window.localStorage.getItem(FX_KEY) !== 'off';
    } catch {
        return true;
    }
}

/** The visitor's own switch for snow and petals, shared by every toggle on the page. */
export function useSeasonFx(): [boolean, (on: boolean) => void] {
    const [on, setOn] = useState(true);
    useEffect(() => {
        setOn(readFx());
        const sync = () => setOn(readFx());
        window.addEventListener(FX_EVENT, sync);
        window.addEventListener('storage', sync);
        return () => {
            window.removeEventListener(FX_EVENT, sync);
            window.removeEventListener('storage', sync);
        };
    }, []);
    const set = useCallback((next: boolean) => {
        try {
            if (next) window.localStorage.removeItem(FX_KEY);
            else window.localStorage.setItem(FX_KEY, 'off');
        } catch {
            // Private mode: the switch still works for this page.
        }
        setOn(next);
        window.dispatchEvent(new Event(FX_EVENT));
    }, []);
    return [on, set];
}

/** A clock that ticks every second while mounted (for countdowns). */
export function useNow(): Date | null {
    const [now, setNow] = useState<Date | null>(null);
    useEffect(() => {
        setNow(new Date());
        const id = window.setInterval(() => setNow(new Date()), 1000);
        return () => window.clearInterval(id);
    }, []);
    return now;
}
