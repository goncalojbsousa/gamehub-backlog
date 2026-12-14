import { auth } from '@/src/lib/auth/authConfig';
import { prisma } from '@/src/lib/prisma';

/**
 * Who is asking, and may they read reviews whose author asked for privacy?
 *
 * `areReviewsPublic` is a per-user switch, independent of `isProfilePublic`:
 * the profile switch hides the profile page (bio, backlog, review tab), this
 * one hides the reviews a person wrote on *game* pages - which are public by
 * nature and were always readable regardless of the profile setting.
 *
 * A private review is still readable by:
 *  - its author (they must see what they wrote, and the game page shows
 *    their own review at the top of the list), and
 *  - administrators (moderation needs the content to act on reports).
 */
export interface ReviewViewer {
    userId: string | null;
    isAdmin: boolean;
}

export async function reviewViewer(): Promise<ReviewViewer> {
    const session = await auth();
    const userId = session?.user?.id ?? null;
    if (!userId) return { userId: null, isAdmin: false };

    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { role: true },
    });
    return { userId, isAdmin: user?.role === 'ADMIN' };
}

/**
 * Prisma `where` fragment for the reviews a viewer is allowed to read.
 * Spread into the query: `{ ...targetWhere(target), ...visibleReviewWhere(viewer) }`.
 */
export function visibleReviewWhere(viewer: ReviewViewer): Record<string, unknown> {
    if (viewer.isAdmin) return {};
    const or: Record<string, unknown>[] = [{ user: { areReviewsPublic: true } }];
    if (viewer.userId) or.push({ userId: viewer.userId });
    return { OR: or };
}
