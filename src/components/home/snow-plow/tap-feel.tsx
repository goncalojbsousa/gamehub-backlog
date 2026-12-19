'use client';

/**
 * Tap a game on the home page: the tile gives a short wiggle and the phone a short buzz, and the
 * game opens at once (owner's idea, 19/12/2026). Nothing waits for the effect: the link goes as
 * usual, the wiggle plays while the next page loads.
 *
 * One listener for the whole page (every `/play/…` link: the first-screen tiles, rows, shelves),
 * so no card has to change. The buzz uses navigator.vibrate, which Android browsers have; iPhone
 * Safari has none, so there it is the wiggle alone. Less motion asked for: neither.
 */

import { useEffect } from 'react';

const WIGGLE = 'g9k-wiggle';

export function TapFeel() {
    useEffect(() => {
        const calm = matchMedia('(prefers-reduced-motion: reduce)');
        const onDown = (e: PointerEvent) => {
            if (calm.matches || e.button > 0) return;
            const tile = (e.target as Element | null)?.closest?.('a[href^="/play/"]');
            if (!(tile instanceof HTMLElement)) return;
            tile.classList.remove(WIGGLE);
            void tile.offsetWidth; // restart the animation on a second tap
            tile.classList.add(WIGGLE);
            window.setTimeout(() => tile.classList.remove(WIGGLE), 450);
            // A tap is a user gesture, so the browser allows a short buzz; 25 ms is a light tick, not an alarm.
            if (e.pointerType === 'touch') navigator.vibrate?.(25);
        };
        document.addEventListener('pointerdown', onDown, { passive: true });
        return () => document.removeEventListener('pointerdown', onDown);
    }, []);
    return null;
}
