import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/src/lib/prisma';
import { getUserId } from '@/src/lib/auth/getUserIdServerAction';
import { findGame } from '@/src/lib/catalog/studio';
import { HOME_EXCLUDED } from '@/src/lib/shelves/home-excluded';
import { vnDay } from '@/src/lib/player/ids';
import { refuseBanned } from '@/src/lib/auth/active-user';

/**
 * Admin scheduling of daily challenges (B3): GET lists the next 30 days,
 * PUT sets one day. Only today and later can be set, so a finished day's
 * completions are never re-judged against a different goal.
 */

const bodySchema = z.object({
    day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    gameSlug: z.string().min(1).max(64),
    goal: z.enum(['SCORE', 'ROUNDS', 'PLAY_MINUTES']),
    target: z.number().int().positive().max(1e12),
    skill: z.enum(['MEMORY', 'LOGIC', 'REFLEX', 'LANGUAGE', 'MATH', 'CREATIVITY']).nullable().optional(),
});

async function requireAdmin(): Promise<string | NextResponse> {
    const userId = await getUserId();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { role: true } });
    if (user?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    return userId;
}

export async function GET() {
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const from = new Date(`${vnDay()}T00:00:00.000Z`);
    const rows = await prisma.dailyChallenge.findMany({ where: { day: { gte: from } }, orderBy: { day: 'asc' }, take: 30 });
    return NextResponse.json(
        rows.map((r) => ({ day: r.day.toISOString().slice(0, 10), gameSlug: r.gameSlug, goal: r.goal, target: Number(r.target), skill: r.skill }))
    );
}

export async function PUT(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const parsed = bodySchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Invalid body', issues: parsed.error.issues }, { status: 400 });
    const { day, gameSlug, goal, target } = parsed.data;
    if (day < vnDay()) return NextResponse.json({ error: 'Past days cannot change' }, { status: 409 });
    if (HOME_EXCLUDED.has(gameSlug)) return NextResponse.json({ error: 'Game gieo xúc xắc không được đặt ở trang chủ (luật A2)', code: 'daily.dice_game' }, { status: 409 });
    if (!(await findGame(gameSlug))) return NextResponse.json({ error: 'Unknown game' }, { status: 400 });
    const curation = await prisma.gameCuration.findUnique({ where: { gameSlug }, select: { shelf: true, primarySkill: true } });
    if (curation && (curation.shelf === 'HIDDEN' || curation.shelf === 'REMOVED')) {
        return NextResponse.json({ error: 'Game is not on the shelf' }, { status: 409 });
    }
    const skill = parsed.data.skill ?? curation?.primarySkill ?? null;
    const date = new Date(`${day}T00:00:00.000Z`);
    const row = await prisma.dailyChallenge.upsert({
        where: { day: date },
        create: { day: date, gameSlug, goal, target: BigInt(target), skill, createdById: admin },
        update: { gameSlug, goal, target: BigInt(target), skill, createdById: admin },
    });
    return NextResponse.json({ day, gameSlug: row.gameSlug, goal: row.goal, target: Number(row.target), skill: row.skill });
}
