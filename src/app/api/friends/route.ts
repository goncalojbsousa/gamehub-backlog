import { z } from 'zod';
import { createGroup, listGroups } from '@/src/lib/friends/server';
import { GROUP_KINDS } from '@/src/lib/friends/rules';
import { badRequest, friendsRoute } from '@/src/lib/friends/http';

/** GET /api/friends — my groups. POST { name, nickname, kind? } — create one (C3). */
export function GET() {
    return friendsRoute(async (playerId) => ({ groups: await listGroups(playerId) }));
}

const createSchema = z.object({ name: z.string().min(1).max(80), nickname: z.string().min(1).max(60), kind: z.enum(GROUP_KINDS).default('FRIENDS') });

export async function POST(request: Request) {
    const parsed = createSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return badRequest();
    return friendsRoute((playerId) => createGroup(playerId, parsed.data.name, parsed.data.nickname, parsed.data.kind), 201);
}
