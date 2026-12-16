import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { MAX_WAITING, submissionSchema } from '@/src/lib/studio/rules';
import { requireStudioUser, signature, studioRole } from '@/src/lib/studio/server';

/** POST /api/studio/submissions — E1: a studio member sends a game for QA. */
export async function POST(request: Request) {
    const user = await requireStudioUser();
    if (user instanceof NextResponse) return user;

    const parsed = submissionSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Invalid input', fields: parsed.error.issues.map((i) => String(i.path[0])) }, { status: 400 });
    const { studioId, declaration, ...game } = parsed.data;

    if (!(await studioRole(user.id, studioId))) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    const waiting = await prisma.gameSubmission.count({ where: { studioId, status: { in: ['SUBMITTED', 'IN_QA'] } } });
    if (waiting >= MAX_WAITING) return NextResponse.json({ error: 'waiting' }, { status: 429 });

    const created = await prisma.gameSubmission.create({
        data: { ...game, studioId, submittedById: user.id, declarations: { create: signature(declaration, { studioId, userId: user.id, title: game.title, playUrl: game.playUrl }) } },
        select: { id: true },
    });
    return NextResponse.json({ ok: true, id: created.id }, { status: 201 });
}
