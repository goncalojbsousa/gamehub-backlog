import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { submissionSchema } from '@/src/lib/studio/rules';
import { requireStudioUser, studioRole } from '@/src/lib/studio/server';

/** POST /api/studio/submissions — E1: a studio member sends a game for QA. */
export async function POST(request: Request) {
    const user = await requireStudioUser();
    if (user instanceof NextResponse) return user;

    const parsed = submissionSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Invalid input', fields: parsed.error.issues.map((i) => String(i.path[0])) }, { status: 400 });
    const { studioId, ...game } = parsed.data;

    if (!(await studioRole(user.id, studioId))) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    const created = await prisma.gameSubmission.create({
        data: { ...game, studioId, submittedById: user.id },
        select: { id: true },
    });
    return NextResponse.json({ ok: true, id: created.id }, { status: 201 });
}
