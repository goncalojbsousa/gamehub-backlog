import { z } from 'zod';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { badRequest, friendsRoute } from '@/src/lib/friends/http';
import { passportGroups, postPassport } from '@/src/lib/year-passport/server';

type Context = { params: Promise<{ year: string }> };
const body = z.object({ groupId: z.string().uuid() });

/** GET /api/player/passport/{year}/groups — my groups, where I may post and where I already did. */
export async function GET(_request: Request, { params }: Context) {
    const year = Number((await params).year);
    if (!Number.isInteger(year)) return badRequest();
    return friendsRoute((playerId) => passportGroups(playerId, year));
}

/** POST /api/player/passport/{year}/groups — post my passport into one group; only from the holder's tap. */
export async function POST(request: Request, { params }: Context) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const year = Number((await params).year);
    const parsed = body.safeParse(await request.json().catch(() => null));
    if (!parsed.success || !Number.isInteger(year)) return badRequest();
    return friendsRoute((playerId) => postPassport(playerId, parsed.data.groupId, year), 201);
}
