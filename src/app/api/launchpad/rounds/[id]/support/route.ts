import { NextResponse } from 'next/server';
import { auth } from '@/src/lib/auth/authConfig';
import { prisma } from '@/src/lib/prisma';
import { supportSchema } from '@/src/lib/launchpad/rules';
import { publicRound } from '@/src/lib/launchpad/server';
import { isStudioAge } from '@/src/lib/studio/rules';
import { refuseBanned } from '@/src/lib/auth/active-user';

/** The signed-in player, whether they are a known adult, and the plan (only one players may see). */
async function ask(params: Promise<{ id: string }>) {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const { id } = await params;
    const [user, round] = await Promise.all([prisma.user.findUnique({ where: { id: session.user.id }, select: { birthYear: true, isBanned: true } }), publicRound(id)]);
    if (!user || user.isBanned) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    if (!round) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return { userId: session.user.id, adult: isStudioAge(user.birthYear), round };
}

/** GET — what this player answered, and whether they may name an amount or ask to test (known adults only). */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
    const a = await ask(params);
    if (a instanceof NextResponse) return a;
    const mine = await prisma.roundSupport.findUnique({ where: { roundId_userId: { roundId: a.round.id, userId: a.userId } }, select: { amountVnd: true, wantsTest: true } });
    return NextResponse.json({ adult: a.adult, mine }, { headers: { 'Cache-Control': 'private, no-store' } });
}

/** PUT {amountVnd, wantsTest} — follow the plan. No money moves. */
export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const a = await ask(params);
    if (a instanceof NextResponse) return a;
    const parsed = supportSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    if (a.round.status !== 'OPEN' && a.round.status !== 'BUILDING') return NextResponse.json({ error: 'bad_state' }, { status: 409 });
    if (!a.adult && (parsed.data.amountVnd > 0 || parsed.data.wantsTest)) return NextResponse.json({ error: 'age' }, { status: 403 });
    const key = { roundId: a.round.id, userId: a.userId };
    await prisma.roundSupport.upsert({ where: { roundId_userId: key }, create: { ...key, ...parsed.data }, update: parsed.data });
    return NextResponse.json({ ok: true });
}

/** DELETE — stop following. */
export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const a = await ask(params);
    if (a instanceof NextResponse) return a;
    await prisma.roundSupport.deleteMany({ where: { roundId: a.round.id, userId: a.userId } });
    return NextResponse.json({ ok: true });
}
