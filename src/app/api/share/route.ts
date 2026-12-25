import { NextResponse } from 'next/server';
import { z } from 'zod';
import { SHARE_CODE_RE } from '@/src/lib/player/ids';
import { playerError, resolveWriter } from '@/src/lib/player/server';
import { createShareLink, SHARE_CHANNELS, SHARE_KINDS } from '@/src/lib/share/server';
import { refuseBanned } from '@/src/lib/auth/active-user';

const body = z.object({
    code: z.string().regex(SHARE_CODE_RE),
    kind: z.enum(SHARE_KINDS),
    channel: z.enum(SHARE_CHANNELS),
    gameSlug: z.string().min(1).max(64).regex(/^[a-z0-9][a-z0-9-]*$/).optional(),
    score: z.number().int().min(-1e12).max(1e12).optional(),
});

/** POST /api/share — store a share link made on the device (C1). Idempotent by code. */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const parsed = body.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return playerError(400, 'share.invalid', 'Invalid share link');
    const writer = await resolveWriter(request, null);
    if (writer instanceof NextResponse) return writer;
    try {
        const result = await createShareLink(writer.playerId, parsed.data);
        if (!result.ok) {
            const status = result.error === 'share.taken' ? 409 : result.error === 'share.too_many' ? 429 : 422;
            return playerError(status, result.error, 'Share link refused');
        }
        return NextResponse.json({ code: parsed.data.code, expiresAt: result.expiresAt }, { status: 201 });
    } catch (error) {
        console.error('share link write failed', error);
        return playerError(500, 'share.error', 'Internal Server Error');
    }
}
