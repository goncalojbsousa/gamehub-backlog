import { NextResponse } from 'next/server';
import { z } from 'zod';
import { enforceRateLimit, readJson } from '@/src/lib/gamification/http';
import { checkGame } from '@/src/lib/studio/fetch-game';
import { httpsUrl } from '@/src/lib/studio/fields';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { ownHosts } from '@/src/lib/studio/server';

export const maxDuration = 20;
const schema = z.object({ url: httpsUrl, title: z.string().max(80).default('') }).strict();

/** POST /api/studio/check — reads a game's page and reports what a reviewer would look for first. Open to anyone; the page's content is never returned. */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const denied = await enforceRateLimit();
    if (denied) return denied;
    const parsed = schema.safeParse(await readJson(request));
    if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    return NextResponse.json(await checkGame(parsed.data.url, parsed.data.title, ownHosts(request)), { headers: { 'Cache-Control': 'no-store' } });
}
