'use client';

/**
 * Starts Chip's snow plow (./show.ts) on the home page, or does nothing. This file is all the home
 * page carries; the show itself and its two pictures load only when every condition below holds.
 *
 * Never: before the page has loaded and the phone is idle; when the player asked for less motion
 * or less data; on a weak device; outside the snowy months (1 Dec – end of Feb); more than once a
 * day; in a background tab. Tests force it with localStorage "game9k.snowPlow" = "force" (date, once a
 * day and device checks skipped; less motion and less data still win).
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
    if (localStorage.getItem(KEY) === vnToday()) return false;
    const month = Number(vnToday().slice(5, 7));
    if (month !== 12 && month > 2) return false;
    if ((nav.deviceMemory ?? 4) < 4 || (navigator.hardwareConcurrency ?? 4) < 4) return false;
    return document.visibilityState === 'visible';
}

export function SnowPlowLoader() {
    const { t } = useLanguage();
    useEffect(() => {
        let cancelled = false;
        let idle = 0;
        const begin = () => {
            if (cancelled || !allowed()) return;
            const go = () => {
                if (cancelled || window.scrollY > 40) return;
                void import('./show').then(async ({ runSnowPlow }) => {
                    if (cancelled) return;
                    const shown = await runSnowPlow({ cta: t('snowShow.cta'), skip: t('snowShow.skip'), label: t('snowShow.label') });
                    if (shown && localStorage.getItem(KEY) !== 'force') localStorage.setItem(KEY, vnToday());
                });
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
        };
    }, [t]);
    return null;
}
