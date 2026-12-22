import { NextResponse } from 'next/server';
import { z } from 'zod';
import '@/src/lib/zod-jitless';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { currentViewer } from '@/src/lib/expert/auth';
import { PAIR_PICKS } from '@/src/lib/jams/rules';
import { JAM_ERROR_STATUS, jamError } from '@/src/lib/jams/server';
import { judgeSeat } from '@/src/lib/jams/judging';
import { PAIR_SIDES, writePair } from '@/src/lib/jams/pairs';

const pick = z.enum(PAIR_PICKS);
const schema = z.union([
    z.object({ picks: z.object({ judgeScore: pick, themeScore: pick }).strict() }).strict(),
    z.object({ skip: z.literal(true) }).strict(),
    z.object({ recuse: z.enum(PAIR_SIDES) }).strict(),
]);

/**
 * PATCH /api/jams/{slug}/pairs/{id} — doc 79, by the judge the pair was given to: `{picks}` (locks, and
 * answers with the two names), `{skip: true}` (another pair, please) or `{recuse: "A"|"B"}` (ties with that studio).
 */
export async function PATCH(request: Request, { params }: { params: Promise<{ slug: string; id: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const v = await currentViewer();
    if (!v) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const { slug, id } = await params;
    const seat = await judgeSeat(slug, v.id, v.isAdmin);
    if (!seat?.canScore) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success || !z.uuid().safeParse(id).success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    try {
        const done = await writePair(seat, id, v.id, parsed.data);
        if (!done) return NextResponse.json({ error: 'Not found' }, { status: 404 });
        return NextResponse.json(done, { headers: { 'Cache-Control': 'private, no-store' } });
    } catch (error) {
        const code = jamError(error);
        if (code) return NextResponse.json({ error: `jam_${code}` }, { status: JAM_ERROR_STATUS[code] ?? 409 });
        throw error;
    }
}
