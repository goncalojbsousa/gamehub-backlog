import { z } from 'zod';
import { createGroup, listGroups } from '@/src/lib/friends/server';
import { ensurePos, planetSummaries } from '@/src/lib/friends/planet';
import { GROUP_KINDS } from '@/src/lib/friends/rules';
import { badRequest, friendsRoute } from '@/src/lib/friends/http';

/**
 * GET /api/friends — my groups, each with its planet (S1 · N2: level, coordinates, weekly goal).
 * POST { name, nickname, kind? } — create one (C3); its planet is born with random coordinates (N3).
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
    const parsed = createSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return badRequest();
    return friendsRoute(async (playerId) => {
        const group = await createGroup(playerId, parsed.data.name, parsed.data.nickname, parsed.data.kind);
        // A taken point eight times in a row leaves it without one: the group page tries again.
        const pos = await ensurePos(group.id, { playerId, nickname: group.nickname }, true);
        return { ...group, pos };
    }, 201);
}
