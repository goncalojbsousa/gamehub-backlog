import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { MAX_STUDIOS_PER_USER, studioOpenSchema } from '@/src/lib/studio/rules';
import { hashStudioCode } from '@/src/lib/studio/codes';
import { requireStudioUser, studiosOf } from '@/src/lib/studio/server';
import { prizesOfStudios } from '@/src/lib/jams/awards';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { enforceRateLimit } from '@/src/lib/gamification/http';

/** GET /api/studio — E1: the signed-in adult's studios and their submissions. */
export async function GET() {
    const user = await requireStudioUser();
    if (user instanceof NextResponse) return user;
    const studios = await studiosOf(user.id);
    const prizes = await prizesOfStudios(studios.map((s) => s.id));
    const withAwards = studios.map((s) => ({
        ...s,
        jamAwards: prizes.filter((p) => p.winner.studioId === s.id).flatMap((p) => p.winner.awards.map((a) => ({ jam: p.jam.slug, award: a, game: p.winner.title }))),
    }));
    return NextResponse.json({ studios: withAwards }, { headers: { 'Cache-Control': 'no-store' } });
}

/** POST /api/studio {code, name, contactEmail} — E1: open a studio. The invite code is optional: every game is reviewed before players see it. */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    // Invite codes are guessed here: the same per-IP limit as the link check.
    const denied = await enforceRateLimit();
    if (denied) return denied;
    const user = await requireStudioUser();
    if (user instanceof NextResponse) return user;

    const parsed = studioOpenSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    const { code, name, contactEmail } = parsed.data;

    try {
        const studio = await prisma.$transaction(async (tx) => {
            const count = await tx.studioMember.count({ where: { userId: user.id } });
            if (count >= MAX_STUDIOS_PER_USER) throw new StudioError('limit');

            const now = new Date();
            const invite = code && (await tx.studioInvite.findUnique({ where: { codeHash: hashStudioCode(code) }, select: { id: true } }));
            if (code && !invite) throw new StudioError('code');
            const created = await tx.studio.create({ data: { name, contactEmail }, select: { id: true } });
            if (invite) {
                // Single use: only an unused, unexpired invite flips; a race loses here.
                const claimed = await tx.studioInvite.updateMany({
                    where: { id: invite.id, usedAt: null, expiresAt: { gt: now } },
                    data: { usedAt: now, studioId: created.id },
                });
                if (claimed.count !== 1) throw new StudioError('code');
            }
            await tx.studioMember.create({ data: { studioId: created.id, userId: user.id, role: 'OWNER' } });
            return created;
        });
        return NextResponse.json({ ok: true, studioId: studio.id }, { status: 201 });
    } catch (e) {
        if (e instanceof StudioError) return NextResponse.json({ error: e.code }, { status: e.code === 'limit' ? 409 : 400 });
        throw e;
    }
}

class StudioError extends Error {
    constructor(readonly code: 'limit' | 'code') {
        super(code);
    }
}
