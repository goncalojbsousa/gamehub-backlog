import { refuseBanned } from '@/src/lib/auth/active-user';
import { badRequest, friendsRoute, isUuid } from '@/src/lib/friends/http';
import { openGroupPassport, removeGroupPassport } from '@/src/lib/year-passport/server';

type Context = { params: Promise<{ id: string; post: string }> };

/** GET /api/friends/{id}/passports/{post} — open one; anyone outside the group gets a 404. */
export async function GET(_request: Request, { params }: Context) {
    const { id, post } = await params;
    if (!isUuid(id) || !isUuid(post)) return badRequest();
    return friendsRoute((playerId) => openGroupPassport(playerId, id, post));
}

/** DELETE /api/friends/{id}/passports/{post} — take it out of the group (its holder, the owner or a deputy). */
export async function DELETE(_request: Request, { params }: Context) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const { id, post } = await params;
    if (!isUuid(id) || !isUuid(post)) return badRequest();
    return friendsRoute((playerId) => removeGroupPassport(playerId, id, post));
}
