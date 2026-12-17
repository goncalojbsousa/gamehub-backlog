import { NextResponse } from 'next/server';
import { weekSteps } from '@/src/lib/astro/three-body-server';
import { journeyPlayer } from '../../journey/auth';
import { tbRun } from '../http';

/** GET /api/three-body/week — the missions this player has done ({ steps: ['LAB', ...] }). */
export async function GET(request: Request) {
    const playerId = await journeyPlayer(request);
    if (playerId instanceof NextResponse) return playerId;
    return tbRun(async () => ({ steps: await weekSteps(playerId) }));
}
