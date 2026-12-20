import { z } from 'zod';
import { createGroup, listGroups } from '@/src/lib/friends/server';
import { logBorn, planetSummaries } from '@/src/lib/friends/planet';
import { GROUP_KINDS } from '@/src/lib/friends/rules';
import { badRequest, friendsRoute } from '@/src/lib/friends/http';
import { refuseBanned } from '@/src/lib/auth/active-user';

/**
 * GET /api/friends — my groups, each with its planet (S1 · N2: level, weekly goal).
 * POST { name, nickname, kind? } — create one (C3). Its planet is the Earth: no coordinates,
 * no theme (J4, docs/nghiep-vu/23 mục 4a).
 */
export function GET() {
    return friendsRoute(async (playerId) => {
        const groups = await listGroups(playerId);
        const planets = await planetSummaries(groups.map((g) => g.id));
        return { groups: groups.map((g) => ({ ...g, planet: planets.get(g.id) ?? null })) };
    });
}

const createSchema = z.object({ name: z.string().min(1).max(80), nickname: z.string().min(1).max(60), kind: z.enum(GROUP_KINDS).default('FRIENDS') });

export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const parsed = createSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return badRequest();
    return friendsRoute(async (playerId) => {
        const group = await createGroup(playerId, parsed.data.name, parsed.data.nickname, parsed.data.kind);
        await logBorn(group.id, { playerId, nickname: group.nickname });
        // `pos` stays in the answer for older pages; a group has no coordinates any more.
        return { ...group, pos: null };
    }, 201);
}
