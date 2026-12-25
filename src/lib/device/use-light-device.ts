'use client';

/**
 * Doc 80 · True on a light device, for the order of the shelves and the "Chạy mượt" label.
 *
 * Always false where the player agreed to Clarity: it records the page, so a label or an order
 * that only a light device shows would tell it about the device. False on the server and in the
 * first client render, so the prebuilt HTML matches.
 */
import { useSyncExternalStore } from 'react';
import { CONSENT_EVENT, CONSENT_KEY } from '@/src/lib/clarity/policy';
import { readDevice } from './tier';

let known: boolean | undefined;

function agreedToClarity(): boolean {
    try {
        return localStorage.getItem(CONSENT_KEY)?.includes('"yes"') ?? false;
    } catch {
        return false;
    }
}

const snapshot = () => (known ??= readDevice().tier === 'light' && !agreedToClarity());
const onServer = () => false;

function subscribe(changed: () => void) {
    const again = () => {
        known = undefined;
        if (!snapshot()) document.documentElement.removeAttribute('data-fit');
        changed();
    };
    const onStorage = (e: StorageEvent) => {
        if (e.key === CONSENT_KEY || e.key === null) again();
    };
    window.addEventListener(CONSENT_EVENT, again);
    window.addEventListener('storage', onStorage);
    return () => {
        window.removeEventListener(CONSENT_EVENT, again);
        window.removeEventListener('storage', onStorage);
    };
}

export function useLightDevice(): boolean {
    return useSyncExternalStore(subscribe, snapshot, onServer);
}
