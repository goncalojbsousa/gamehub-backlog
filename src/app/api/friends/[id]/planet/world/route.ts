import { NextResponse } from 'next/server';
import { getUserId } from '@/src/lib/auth/getUserIdServerAction';
import { ensurePrimaryPlayer } from '@/src/lib/player/store';
import { FriendsError } from '@/src/lib/friends/server';
import { badRequest, friendsRoute, isUuid } from '@/src/lib/friends/http';
import { MAX_WORLD_BYTES } from '@/src/lib/planet/workshop';
import { loadWorkshop, saveWorkshop } from '@/src/lib/planet/workshop-server';
import { refuseBanned } from '@/src/lib/auth/active-user';

type Ctx = { params: Promise<{ id: string }> };
const noStore = { 'Cache-Control': 'private, no-store' };

/**
 * GET /api/friends/[id]/planet/world — H2 · Trái Đất và xưởng: the group's Earth, its stage 1
 * progress (XP, target, best share reached) and whether the caller may edit it. Members always;
 * anyone else only for a friend group shown on the 9K map (read-only). Signing in is not needed
 * to look at such a planet.
 */
export async function GET(_request: Request, { params }: Ctx) {
    const { id } = await params;
    if (!isUuid(id)) return badRequest();
    const userId = await getUserId();
    try {
        const playerId = userId ? await ensurePrimaryPlayer(userId) : null;
        return NextResponse.json(await loadWorkshop(id, playerId), { headers: noStore });
    } catch (error) {
        if (error instanceof FriendsError) return NextResponse.json({ error: error.code, code: error.code }, { status: error.status });
        throw error;
    }
}

/**
 * PUT /api/friends/[id]/planet/world { rev, world } — members only. The planet is always the
 * Earth; every tool, time, name and action in `world` must be open for the group's share of
 * stage 1 (checked in `saveWorkshop`, not trusted from the page); at most 64 KiB. 409 when
 * another member saved since `rev`.
 */
export async function PUT(request: Request, { params }: Ctx) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const { id } = await params;
    if (!isUuid(id)) return badRequest();
    const declared = Number(request.headers.get('content-length') ?? 0);
    if (declared > MAX_WORLD_BYTES + 1024) return NextResponse.json({ error: 'workshop.too_large', code: 'workshop.too_large' }, { status: 413 });
    const text = await request.text().catch(() => '');
    if (text.length > MAX_WORLD_BYTES + 1024) return NextResponse.json({ error: 'workshop.too_large', code: 'workshop.too_large' }, { status: 413 });
    let body: unknown;
    try {
        body = JSON.parse(text);
    } catch {
        return badRequest();
    }
    const { rev, world } = (body ?? {}) as { rev?: unknown; world?: unknown };
    if (typeof rev !== 'number' || !Number.isInteger(rev) || rev < 0 || world === undefined) return badRequest();
    let failure: NextResponse | null = null;
    const ok = await friendsRoute(async (playerId) => {
        const result = await saveWorkshop(id, playerId, rev, world);
        if (!result.ok) {
            const { status, ...rest } = result;
            failure = NextResponse.json({ error: rest.code, ...rest }, { status, headers: noStore });
            return null;
        }
        return { rev: result.rev };
    });
    return failure ?? ok;
}
