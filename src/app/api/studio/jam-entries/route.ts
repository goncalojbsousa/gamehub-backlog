import { NextResponse } from 'next/server';
import { z } from 'zod';
import '@/src/lib/zod-jitless';
import { prisma } from '@/src/lib/prisma';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { requireStudioUser, studioRole } from '@/src/lib/studio/server';
import { findJam } from '@/src/lib/jams/rules';
import { JAM_ERROR_STATUS, enterUpdate, jamError } from '@/src/lib/jams/server';

const schema = z
    .object({
        jam: z.string().max(60),
        submissionId: z.uuid(),
        /** What the new edition adds (a chapter, a level, a mode). */
        note: z.string().trim().min(10).max(300).refine((v) => !/[<>]/.test(v)),
    })
    .strict();

/**
 * POST /api/studio/jam-entries — doc 70: enter a game the studio already has on the shelf, as its
 * edition for the jam ("Cập nhật game"). The new build goes through the usual build QA; the jam entry waits
 * for an admin to accept it. One game per studio per jam; the database keeps the deadline and the limit.
 */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const user = await requireStudioUser();
    if (user instanceof NextResponse) return user;
    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    const jam = findJam(parsed.data.jam);
    if (!jam) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const sub = await prisma.gameSubmission.findUnique({ where: { id: parsed.data.submissionId }, select: { studioId: true, status: true, gameSlug: true } });
    if (!sub || !(await studioRole(user.id, sub.studioId))) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    if (sub.status !== 'APPROVED' || !sub.gameSlug) return NextResponse.json({ error: 'jam_bad_submission' }, { status: 400 });
    try {
        const entry = await enterUpdate(jam.slug, { submissionId: parsed.data.submissionId, studioId: sub.studioId, note: parsed.data.note });
        return NextResponse.json({ ok: true, entry }, { status: 201 });
    } catch (error) {
        const code = jamError(error);
        if (code) return NextResponse.json({ error: `jam_${code}` }, { status: JAM_ERROR_STATUS[code] ?? 409 });
        throw error;
    }
}
