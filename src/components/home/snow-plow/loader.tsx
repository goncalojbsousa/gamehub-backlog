'use client';

/**
 * Starts Chip's snow plow (./show.ts) on the home page, or does nothing. This file is all the home
 * page carries; the show itself and its two pictures load only when every condition below holds.
 *
 * "Chip ủi tuyết trên Game9K". Never: before the page has loaded and the phone is idle; when the
 * player asked for less motion or less data; on a weak device; outside the snowy months (1 Dec –
 * end of Feb); in a background tab. Every page view (also a reload) plays it, in a loop with rests
 * (owner 20/12/2026: the old once-a-day limit is gone). Tests force it with localStorage
 * "game9k.snowPlow" = "force" (date and device checks skipped; less motion and less data still win),
 * and fix the 9KShip's way out with "game9k.snowPlow.direction" = "left" | "right".
 */

import { useEffect } from 'react';
import { useLanguage } from '@/src/context/languageContext';

const KEY = 'game9k.snowPlow';

function vnToday(): string {
    return new Date(Date.now() + 7 * 3_600_000).toISOString().slice(0, 10);
}

function allowed(): boolean {
    // Less motion and less data always win, even in tests.
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    const nav = navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string }; deviceMemory?: number };
    if (nav.connection?.saveData || /2g/.test(nav.connection?.effectiveType ?? '')) return false;
    if (localStorage.getItem(KEY) === 'force') return true;
    localStorage.removeItem(KEY); // the day stamp of the old once-a-day limit
    const month = Number(vnToday().slice(5, 7));
    if (month !== 12 && month > 2) return false;
    // Weak devices only: iPhone Safari has no deviceMemory and may report few cores, so it is judged by cores
    // alone (≥ 2); Android reports both, and a mid-range phone (3–4 GB, deviceMemory 2–4) passes.
    const cores = navigator.hardwareConcurrency || 4;
    if (nav.deviceMemory === undefined ? cores < 2 : nav.deviceMemory < 2 || cores < 4) return false;
    return document.visibilityState === 'visible';
}

export function SnowPlowLoader() {
    const { t } = useLanguage();
    useEffect(() => {
        let cancelled = false;
        let idle = 0;
        let show: { dispose: () => void } | null = null;
        const begin = () => {
            if (cancelled || !allowed()) return;
            const go = () => {
                if (cancelled) return;
                void import('./show').then(({ startSnowPlow }) => {
                    // Tests and shots fix the ship's way out ("left" | "right"); players get 50/50 each round.
                    const dir = localStorage.getItem(`${KEY}.direction`);
                    const direction = dir === 'left' || dir === 'right' ? dir : undefined;
                    if (!cancelled) show = startSnowPlow({ cta: t('snowShow.cta'), label: t('snowShow.label') }, { direction });
                    // Leaving the page while the show is on its way (WebKit: ChunkLoadError): no show, no error.
                }, () => {});
            };
            const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
            idle = ric ? ric(go, { timeout: 4000 }) : window.setTimeout(go, 1500);
        };
        // A moment after the page has fully loaded, so the games always come first.
        const timer = window.setTimeout(() => (document.readyState === 'complete' ? begin() : window.addEventListener('load', begin, { once: true })), 2000);
        return () => {
            cancelled = true;
            window.clearTimeout(timer);
            window.clearTimeout(idle);
            window.removeEventListener('load', begin);
            // Leaving the home page (or into a game): the loop, its timer and its layers go.
            show?.dispose();
        };
    }, [t]);
    return null;
}
