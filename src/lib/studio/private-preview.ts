import 'server-only';
/**
 * Doc 70 §5 · The studio's own trial link, /studio/preview/<submission>: the game in the shelf's frame
 * before it is public. Only members of the studio (and Game9K's admins, who do the QA) may open it.
 */
import { prisma } from '@/src/lib/prisma';
import { OPEN_BUILD } from './builds';

export async function privatePreview(submissionId: string, viewer: { id: string; isAdmin: boolean }): Promise<{ title: string; url: string } | null> {
    if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(submissionId)) return null;
    const sub = await prisma.gameSubmission.findUnique({
        where: { id: submissionId },
        select: {
            title: true,
            playUrl: true,
            // An active studio, and this person in it.
            studio: { select: { status: true, members: { where: { userId: viewer.id }, select: { userId: true } } } },
            // A new build under review is what the team wants to try, then the live one; before any build, the game as sent.
            builds: { where: { status: { in: [...OPEN_BUILD, 'LIVE'] } }, orderBy: { number: 'desc' }, take: 1, select: { playUrl: true } },
        },
    });
    const member = sub?.studio.status === 'ACTIVE' && sub.studio.members.length > 0;
    if (!sub || !(viewer.isAdmin || member)) return null;
    return { title: sub.title, url: sub.builds[0]?.playUrl ?? sub.playUrl };
}
