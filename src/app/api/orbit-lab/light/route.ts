import { NextResponse } from 'next/server';
import { markLight } from '@/src/lib/astro/orbit-lab-server';
import { journeyPlayer } from '../../journey/auth';
import { tbRun } from '../http';

/** POST /api/orbit-lab/light — the player looked up how long light takes from a body (LIGHT step, 03–10/01/2027 only). */
export async function POST(request: Request) {
    const playerId = await journeyPlayer(request);
    if (playerId instanceof NextResponse) return playerId;
    return tbRun(() => markLight(playerId));
}
