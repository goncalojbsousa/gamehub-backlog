'use client';

import { useOptionalPlayer } from '@/src/context/playerContext';
import { onlineCoopAllowed } from '@/src/lib/coop/online';

/** Show "Chơi cùng bạn" (an online room) only to a signed-in adult with a birth year. */
export function useOnlineCoop(): boolean {
    const player = useOptionalPlayer();
    return onlineCoopAllowed(player?.identity?.kind === 'account', player?.progress?.age);
}
