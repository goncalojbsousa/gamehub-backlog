import { NextResponse } from 'next/server';
import { markLight } from '@/src/lib/astro/orbit-lab-server';
import { journeyPlayer } from '../../journey/auth';
import { tbRun } from '../http';
import { refuseBanned } from '@/src/lib/auth/active-user';

/** POST /api/orbit-lab/light — the player looked up how long light takes from a body (LIGHT step, 03–10/01/2027 only). */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const playerId = await journeyPlayer(request);
    if (playerId instanceof NextResponse) return playerId;
    return tbRun(() => markLight(playerId));
}
