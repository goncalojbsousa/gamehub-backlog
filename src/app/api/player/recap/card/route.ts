import { NextResponse } from 'next/server';
import { playerError, resolveWriter } from '@/src/lib/player/server';
import { playerIds } from '@/src/lib/player/time';
import { publicYear, recapStaysPrivate, yearRecap } from '@/src/lib/recap/server';
import { openRecapYear } from '@/src/lib/recap/window';
import { recapImage } from '@/src/lib/recap/card';

/**
 * GET /api/player/recap/card — B5: the owner's year as a 1080×1920 PNG to
 * save or share. Only while the year recap is open. The nickname is the
 * account username, never a real name; guests get no name. Made to go public,
 * so not for players under 18 (owner 25/12/2026).
 */
export async function GET(request: Request) {
    const writer = await resolveWriter(request, request.headers.get('x-player-id'));
    if (writer instanceof NextResponse) return writer;
    const year = openRecapYear();
    if (!year) return NextResponse.json({ error: 'Recap closed', code: 'recap.closed' }, { status: 404 });
    if (await recapStaysPrivate(writer.playerId)) return playerError(403, 'recap.minor', 'This recap stays with its owner');
    const [recap, nickname] = await Promise.all([
        yearRecap(await playerIds(writer), year),
        writer.kind === 'account' ? usernameOf(writer.userId) : Promise.resolve(null),
    ]);
    const image = await recapImage(publicYear(recap), nickname, 'story');
    image.headers.set('Cache-Control', 'private, no-store');
    image.headers.set('Content-Disposition', `inline; filename="game9k-${year}.png"`);
    return image;
}

async function usernameOf(userId: string | undefined): Promise<string | null> {
    if (!userId) return null;
    const { prisma } = await import('@/src/lib/prisma');
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { username: true } });
    return user?.username ?? null;
}
