import { NextResponse } from 'next/server';
import { z } from 'zod';
import { readFermi, saveFermi } from '@/src/lib/astro/three-body-server';
import { journeyPlayer } from '../../journey/auth';
import { invalid, tbRun } from '../http';

const groupOf = (request: Request) => {
    const g = new URL(request.url).searchParams.get('groupId');
    return g ? (z.uuid().safeParse(g).success ? g : undefined) : null;
};

/** GET /api/three-body/fermi[?groupId=] — the player's own answer, and the group's answers (members only). */
export async function GET(request: Request) {
    const groupId = groupOf(request);
    if (groupId === undefined) return invalid();
    const playerId = await journeyPlayer(request);
    if (playerId instanceof NextResponse) return playerId;
    return tbRun(() => readFermi(playerId, groupId));
}

const body = z.object({ text: z.string().max(1000), groupId: z.uuid().optional() }).strict();

/** POST /api/three-body/fermi { text, groupId? } — write or change the player's answer. No score, no right or wrong. */
export async function POST(request: Request) {
    const parsed = body.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return invalid();
    const playerId = await journeyPlayer(request);
    if (playerId instanceof NextResponse) return playerId;
    return tbRun(() => saveFermi(playerId, parsed.data.groupId ?? null, parsed.data.text));
}
