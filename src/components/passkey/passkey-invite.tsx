'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { useOptionalPlayer } from '@/src/context/playerContext';

// The card and its words load only for an adult who has just signed in on this device.
const Card = dynamic(() => import('./passkey-invite-card'), { ssr: false });

/** Right after the first sign-in on a device, offers a passkey once (docs/nghiep-vu/115-dang-nhap-passkey.md §4.1). */
export function PasskeyInvite() {
    const player = useOptionalPlayer();
    const [justSignedIn, setJustSignedIn] = useState(false);
    const summary = player?.signInSummary ?? null;
    useEffect(() => {
        if (summary) setJustSignedIn(true);
    }, [summary]);

    const age = player?.progress?.age;
    const adult = player?.identity?.kind === 'account' && age?.birthYear != null && !age.minor;
    // After the "saved" toast, which uses the same edge of the screen.
    return justSignedIn && adult && !summary ? <Card onDone={() => setJustSignedIn(false)} /> : null;
}
