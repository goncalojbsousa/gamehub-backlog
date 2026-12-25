'use client';

import { useCallback, useEffect, useRef } from 'react';

/** How long the screen may stay on without a tap on our own controls. */
const HOLD_MS = 20 * 60_000;

/**
 * Keeps a phone's screen on while a game is open (Screen Wake Lock API, in all
 * major browsers since 2024): games driven by tilt, by watching or by slow
 * thinking otherwise go dark mid-level. The lock is dropped when the tab is
 * hidden (the browser does that) and taken again on return; it also lapses
 * after 20 minutes so a phone left on a table does not stay lit. `renew()`
 * restarts that clock - call it from fullscreen, reload and similar taps.
 */
export function useScreenAwake(active: boolean): { renew: () => void } {
    const lock = useRef<WakeLockSentinel | null>(null);
    const until = useRef(0);

    const acquire = useCallback(async () => {
        if (!('wakeLock' in navigator) || document.visibilityState !== 'visible') return;
        if (lock.current && !lock.current.released) return;
        try {
            lock.current = await navigator.wakeLock.request('screen');
        } catch {
            lock.current = null; // battery saver, permissions policy, or not allowed: nothing to do
        }
    }, []);

    const renew = useCallback(() => {
        until.current = Date.now() + HOLD_MS;
        void acquire();
    }, [acquire]);

    useEffect(() => {
        if (!active) return;
        renew();
        const onVisible = () => {
            if (document.visibilityState === 'visible' && Date.now() < until.current) void acquire();
        };
        const timer = window.setInterval(() => {
            if (Date.now() >= until.current && lock.current && !lock.current.released) void lock.current.release();
        }, 60_000);
        document.addEventListener('visibilitychange', onVisible);
        return () => {
            document.removeEventListener('visibilitychange', onVisible);
            window.clearInterval(timer);
            void lock.current?.release().catch(() => undefined);
            lock.current = null;
        };
    }, [active, acquire, renew]);

    return { renew };
}

/**
 * In fullscreen, a phone that tips over mid-game should not flip the game.
 * Locks to whatever orientation the player is holding (never forces landscape
 * on a portrait game); unlocks on leaving fullscreen. Android only in practice:
 * elsewhere `lock` rejects and nothing changes.
 */
export function lockCurrentOrientation(): void {
    const orientation = screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> };
    if (!orientation?.lock) return;
    orientation.lock(orientation.type).catch(() => undefined);
}

export function unlockOrientation(): void {
    try {
        screen.orientation?.unlock?.();
    } catch {
        /* not supported */
    }
}
