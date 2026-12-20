'use client';

/**
 * EMB-1: sets html[data-kid] while the player is known to be under 18 (an
 * account's birth year, or the band a guest gave on this device), so cards of
 * games whose player tracks before consent are hidden everywhere (globals.css,
 * src/lib/catalog/minor-blocked.ts). Nothing is sent anywhere.
 */
import { useEffect } from 'react';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { useGuestAgeBand } from '@/src/components/age/use-guest-age';
import { KID_ATTR, isKid } from '@/src/lib/catalog/minor-blocked';

export default function KidMode() {
    const player = useOptionalPlayer();
    const band = useGuestAgeBand();
    const kid = isKid(player?.progress?.age, player?.identity?.kind === 'account', band);
    useEffect(() => {
        const html = document.documentElement;
        if (kid) html.setAttribute(KID_ATTR, '');
        else html.removeAttribute(KID_ATTR);
    }, [kid]);
    return null;
}
