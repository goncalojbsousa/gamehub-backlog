'use client';

/**
 * D3b · The guest's age band, read from this device's localStorage and kept
 * in step across tabs. `undefined` until read (server render, first paint).
 * Nothing here talks to the network (src/lib/player/guest-age.ts).
 */

import { useEffect, useState } from 'react';
import { GUEST_AGE_EVENT, GUEST_AGE_KEY, readGuestAge, type GuestAgeBand } from '@/src/lib/player/guest-age';

export function useGuestAgeBand(): GuestAgeBand | null | undefined {
    const [band, setBand] = useState<GuestAgeBand | null | undefined>(undefined);
    useEffect(() => {
        const read = () => setBand(readGuestAge().band);
        const onStorage = (event: StorageEvent) => {
            if (event.key === null || event.key === GUEST_AGE_KEY) read();
        };
        read();
        window.addEventListener(GUEST_AGE_EVENT, read);
        window.addEventListener('storage', onStorage);
        return () => {
            window.removeEventListener(GUEST_AGE_EVENT, read);
            window.removeEventListener('storage', onStorage);
        };
    }, []);
    return band;
}
