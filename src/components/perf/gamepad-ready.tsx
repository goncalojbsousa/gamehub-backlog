'use client';

import { useEffect } from 'react';

/**
 * Waits for a gamepad, then loads the code that lets it move around the site.
 * Costs nothing for players without one: the navigation code is a separate
 * chunk fetched on the first `gamepadconnected`.
 */
export function GamepadReady() {
    useEffect(() => {
        let stop: (() => void) | undefined;
        let cancelled = false;
        const start = () => {
            if (stop) return;
            void import('@/src/lib/perf/gamepad-nav').then((m) => {
                if (!cancelled && !stop) stop = m.startGamepadNav();
            });
        };
        window.addEventListener('gamepadconnected', start);
        return () => {
            cancelled = true;
            window.removeEventListener('gamepadconnected', start);
            stop?.();
        };
    }, []);
    return null;
}
