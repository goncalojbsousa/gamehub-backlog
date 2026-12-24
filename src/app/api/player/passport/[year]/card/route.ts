import { NextResponse } from 'next/server';
import { playerError, resolveWriter } from '@/src/lib/player/server';
import { passportImage } from '@/src/lib/year-passport/card';
import { passportAccess, yearPassport } from '@/src/lib/year-passport/server';
import { passportOpen } from '@/src/lib/year-passport/window';

/**
 * GET /api/player/passport/{year}/card?shape=story|square — the picture to save and post (doc 132):
 * 1080×1920 or 1080×1080. Made to go public, so it follows the rule of the public link: adults only.
 */
export async function GET(request: Request, { params }: { params: Promise<{ year: string }> }) {
    const year = Number((await params).year);
    const shape = new URL(request.url).searchParams.get('shape') === 'square' ? 'square' : 'story';
    if (!passportOpen(year)) return playerError(404, 'passport.closed', 'This passport is not open');
    const writer = await resolveWriter(request, request.headers.get('x-player-id'));
    if (writer instanceof NextResponse) return writer;
    const access = await passportAccess(writer.playerId);
    if (access.publicBlock) return playerError(403, `passport.${access.publicBlock}`, 'This passport stays in the family');
    // The picture leaves the site: games for every age, as on a public link.
    const image = await passportImage(await yearPassport(writer.playerId, year, 12), access.name, shape);
    image.headers.set('Cache-Control', 'private, no-store');
    image.headers.set('Content-Disposition', `inline; filename="game9k-passport-${year}-${shape}.png"`);
    return image;
}
