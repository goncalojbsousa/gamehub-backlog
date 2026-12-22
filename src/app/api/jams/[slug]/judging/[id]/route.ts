import { NextResponse } from 'next/server';
import { z } from 'zod';
import '@/src/lib/zod-jitless';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { currentViewer } from '@/src/lib/expert/auth';
import { FACT_CHECKS } from '@/src/lib/jams/rules';
import { JAM_ERROR_STATUS, jamError } from '@/src/lib/jams/server';
import { judgeSeat, judgingWrite } from '@/src/lib/jams/judging';

const mark = z.number().int().min(0).max(100);
const plain = (max: number) => z.string().trim().max(max).refine((v) => !/[<>]/.test(v));
const schema = z.union([
    z.object({ scores: z.object({ judgeScore: mark, themeScore: mark }).strict() }).strict(),
    // A failed check says what is wrong, so the studio can fix it.
    z.object({ factCheck: z.enum(FACT_CHECKS), note: plain(500) }).strict().refine((v) => v.factCheck !== 'FAIL' || v.note.length >= 10),
    z.object({ recuse: plain(300) }).strict(),
]);

/**
 * PATCH /api/jams/{slug}/judging/{entry} — doc 70 §7a, by a judge of this jam or an admin, for themselves:
 * `{scores}`, `{factCheck, note}` or `{recuse: reason}`. The database checks the seat, the ties and the lock again.
 */
export async function PATCH(request: Request, { params }: { params: Promise<{ slug: string; id: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const v = await currentViewer();
    if (!v) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const { slug, id } = await params;
    const seat = await judgeSeat(slug, v.id, v.isAdmin);
    if (!seat) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success || !z.uuid().safeParse(id).success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    try {
        if (!(await judgingWrite(seat, id, v.id, parsed.data))) return NextResponse.json({ error: 'Not found' }, { status: 404 });
        return NextResponse.json({ ok: true });
    } catch (error) {
        const code = jamError(error);
        if (code) return NextResponse.json({ error: `jam_${code}` }, { status: JAM_ERROR_STATUS[code] ?? 409 });
        throw error;
    }
}
