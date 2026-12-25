import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { resolveWriter } from '@/src/lib/player/server';
import { CHIP_CHOICES, isChipChoice, isChipDay, type ChipChoice } from '@/src/lib/chip/days';
import { refuseBanned } from '@/src/lib/auth/active-user';

/**
 * Điện thoại của Chip (docs/nghiep-vu/31-dien-thoai-cua-chip.md).
 *
 * GET  /api/chip/choices?day=3  → how many players picked each answer that day.
 * POST /api/chip/choices {day, choice} with the player's credentials → records the
 * player's answer once (a second answer for the same day changes nothing).
 *
 * Only counts leave the server, never who answered what. When the table is not
 * there yet (migration not applied) both answer quietly and the page hides the share.
 */

type Counts = Record<ChipChoice, number>;

export async function GET(request: Request) {
    const day = Number(new URL(request.url).searchParams.get('day'));
    if (!isChipDay(day)) return NextResponse.json({ error: 'Bad day', code: 'chip.day' }, { status: 400 });
    try {
        const rows = await prisma.chipChoice.groupBy({ by: ['choice'], where: { day }, _count: { _all: true } });
        const counts = Object.fromEntries(CHIP_CHOICES.map((c) => [c, 0])) as Counts;
        for (const r of rows) if (isChipChoice(r.choice)) counts[r.choice] = r._count._all;
        return NextResponse.json({ day, counts }, { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' } });
    } catch (error) {
        console.error('chip choices read failed', error);
        return NextResponse.json({ day, counts: null }, { headers: { 'Cache-Control': 'no-store' } });
    }
}

export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    let body: { day?: unknown; choice?: unknown };
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ error: 'Bad body', code: 'chip.body' }, { status: 400 });
    }
    if (!isChipDay(body.day) || !isChipChoice(body.choice)) {
        return NextResponse.json({ error: 'Bad answer', code: 'chip.answer' }, { status: 400 });
    }
    const writer = await resolveWriter(request, null);
    if (writer instanceof NextResponse) return writer;
    try {
        await prisma.$executeRaw`
            INSERT INTO "ChipChoice" ("playerId", "day", "choice")
            VALUES (${writer.playerId}::uuid, ${body.day}, ${body.choice})
            ON CONFLICT ("playerId", "day") DO NOTHING`;
        return NextResponse.json({ ok: true });
    } catch (error) {
        console.error('chip choice write failed', error);
        return NextResponse.json({ ok: false }, { status: 503 });
    }
}
