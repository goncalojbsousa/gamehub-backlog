import { NextResponse } from 'next/server';
import { z } from 'zod';
import { PRESET_IDS } from '@/src/lib/astro/orbit-sim';
import { saveRun } from '@/src/lib/astro/orbit-lab-server';
import { journeyPlayer } from '../../journey/auth';
import { invalid, tbRun } from '../http';
import { refuseBanned } from '@/src/lib/auth/active-user';

const vec = z.object({ x: z.number(), y: z.number(), z: z.number() }).strict();
const body = z
    .object({
        preset: z.enum(PRESET_IDS as unknown as [string, ...string[]]),
        bodies: z.array(z.object({ m: z.number(), p: vec, v: vec }).strict()).length(3),
    })
    .strict();

/**
 * POST /api/orbit-lab/run — a lab run the player finished. Only the starting bodies are sent:
 * the server checks them against the preset and works the outcome out itself. Returns the run's
 * id (for the share card) and the outcome; from 03 to 10/01/2027 it also counts the LAB step.
 */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const parsed = body.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return invalid();
    const playerId = await journeyPlayer(request);
    if (playerId instanceof NextResponse) return playerId;
    return tbRun(() => saveRun(playerId, parsed.data.preset as (typeof PRESET_IDS)[number], parsed.data.bodies), 201);
}
