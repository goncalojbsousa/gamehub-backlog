'use client';

import { useEffect } from 'react';
import { captureInstall } from '@/src/lib/perf/install';

/**
 * Registers public/sw.js for every visitor once the page is idle, so Game9K's
 * own games and /offline.html are on the device before the network drops.
 * The same worker carries the opt-in daily reminders (push-switch.tsx), which
 * registers it again harmlessly. Not in development: a worker there would serve
 * stale /g/ files while they are being edited.
 */
export default function OfflineReady() {
    useEffect(() => {
        captureInstall();
        if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
        const register = () => {
            navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => undefined);
        };
        const idle = window.requestIdleCallback ?? ((fn: () => void) => window.setTimeout(fn, 3000));
        let id: number | undefined;
        const start = () => {
            id = idle(register) as number;
        };
        if (document.readyState === 'complete') start();
        else window.addEventListener('load', start, { once: true });
        return () => {
            window.removeEventListener('load', start);
            if (id !== undefined && window.cancelIdleCallback) window.cancelIdleCallback(id);
        };
    }, []);
    return null;
}
