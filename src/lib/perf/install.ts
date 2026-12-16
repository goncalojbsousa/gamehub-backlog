'use client';

/**
 * "Install Game9K": Chrome and Edge offer it through `beforeinstallprompt`,
 * which fires once, early. capture() keeps the event (started from the root
 * layout); useInstall() shows a button only while the browser still offers it.
 * Never a pop-up: the player asks for it.
 */

import { useCallback, useEffect, useState } from 'react';

interface InstallEvent extends Event {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const CHANGED = 'g9k:install';
let offered: InstallEvent | null = null;
let listening = false;

export function captureInstall() {
    if (listening || typeof window === 'undefined') return;
    listening = true;
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault(); // keep Chrome's own mini-bar away; the button asks instead
        offered = e as InstallEvent;
        window.dispatchEvent(new Event(CHANGED));
    });
    window.addEventListener('appinstalled', () => {
        offered = null;
        window.dispatchEvent(new Event(CHANGED));
    });
}

export function useInstall(): { available: boolean; install: () => Promise<boolean> } {
    const [available, setAvailable] = useState(false);
    useEffect(() => {
        const update = () => setAvailable(offered !== null);
        update();
        window.addEventListener(CHANGED, update);
        return () => window.removeEventListener(CHANGED, update);
    }, []);
    const install = useCallback(async () => {
        const event = offered;
        if (!event) return false;
        offered = null; // a prompt can be shown once
        setAvailable(false);
        await event.prompt();
        const { outcome } = await event.userChoice;
        return outcome === 'accepted';
    }, []);
    return { available, install };
}
