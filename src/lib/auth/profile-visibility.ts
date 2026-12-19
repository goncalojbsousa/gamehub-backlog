import { prisma } from '@/src/lib/prisma';
import { checkCanViewProfile } from '@/src/lib/auth/checkCanViewProfileServerAction';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * May the caller see the games and reviews of the profile with this user id?
 * The same rule as the page /user/[username]: a public profile is open to
 * everyone, a private one (every under-18 profile is) only to its owner, an
 * admin, or a friend-group mate of the minor (checkCanViewProfile).
 *
 * QA 19/12/2026 (docs/kiem-thu/2026-12-ky-thuat.md, API-2): the profile APIs
 * answered for any id, so a private or child's game list was one request away.
 */
export async function canViewProfileOf(userId: string | null | undefined): Promise<boolean> {
    if (!userId || !UUID.test(userId)) return false;
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { username: true, isProfilePublic: true } });
    if (!user?.username) return false;
    if (user.isProfilePublic) return true;
    return checkCanViewProfile(user.username);
}
