import { NextResponse } from 'next/server';
import { z } from 'zod';
import { PRESET_IDS } from '@/src/lib/astro/three-body';
import { saveRun } from '@/src/lib/astro/three-body-server';
import { journeyPlayer } from '../../journey/auth';
import { invalid, tbRun } from '../http';

const vec = z.object({ x: z.number(), y: z.number(), z: z.number() }).strict();
const body = z
    .object({
        preset: z.enum(PRESET_IDS as unknown as [string, ...string[]]),
        bodies: z.array(z.object({ m: z.number(), p: vec, v: vec }).strict()).length(3).optional(),
        // Khối Lạnh: the date its start was built for, the aim (degrees) and the speed relative to Jupiter (km/s).
        aim: z.object({ at: z.string().max(40), angle: z.number(), speed: z.number() }).strict().optional(),
    })
    .strict()
    .refine((b) => (b.preset === 'cold-block' ? Boolean(b.aim) : Boolean(b.bodies)));

/**
 * POST /api/three-body/run — a lab run the player finished. Only the starting bodies are sent
 * (for Khối Lạnh only the date, aim and speed; the server builds the bodies itself):
 * the server checks them against the preset and works the outcome out itself. Returns the run's
 * id (for the share card) and the outcome; during the week it also counts the LAB mission.
 */
export async function POST(request: Request) {
    const parsed = body.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return invalid();
    const playerId = await journeyPlayer(request);
    if (playerId instanceof NextResponse) return playerId;
    return tbRun(() => saveRun(playerId, parsed.data.preset as (typeof PRESET_IDS)[number], parsed.data.bodies, new Date(), parsed.data.aim), 201);
}
