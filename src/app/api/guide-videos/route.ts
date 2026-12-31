import { NextResponse } from 'next/server';
import { ERROR_KEYS } from '@/src/constants/errorCodes';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { findGame } from '@/src/lib/catalog/studio';
import { enforceRateLimit, jsonError, readJson, requireApiUser } from '@/src/lib/gamification/http';
import { addGuide } from '@/src/lib/guide-videos/db';
import { parseGuide } from '@/src/lib/guide-videos/rules';
import { notifyGuideVideo } from '@/src/lib/guide-videos/team-mail';
import { askYouTube, youTubeReady } from '@/src/lib/guide-videos/youtube';

const REFUSED = { age: 403, rate: 429, duplicate: 409, gone: 422, blocked: 422, kids: 422, adult: 422, long: 422 } as const;

/**
 * POST /api/guide-videos { game, url, topic } — a YouTube link that shows how to play one game (doc 159). Signed-in
 * accounts known to be 18 or older. Nothing is public before an admin approves it.
 */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const user = await requireApiUser();
    if (user instanceof NextResponse) return user;
    if (!youTubeReady()) return NextResponse.json({ error: 'off' }, { status: 503 });
    const limited = await enforceRateLimit();
    if (limited) return limited;
    const input = parseGuide(await readJson(request));
    if (input === 'link') return NextResponse.json({ error: 'link' }, { status: 422 });
    if (!input) return jsonError(400, 'Invalid video', ERROR_KEYS.VALIDATION);
    try {
        if (!(await findGame(input.slug))) return jsonError(404, 'Unknown game', ERROR_KEYS.VALIDATION);
        const result = await addGuide(user.userId, input, askYouTube);
        if (!result.ok) return NextResponse.json({ error: result.error }, { status: REFUSED[result.error] });
        // The team's mailbox gets its bell (doc 159); the queue holds the record either way.
        await notifyGuideVideo(input);
        return NextResponse.json({ ok: true }, { status: 201 });
    } catch (error) {
        const note = error instanceof Error ? error.message.slice(0, 80) : 'unknown';
        console.error('guide video failed', note);
        // YouTube itself could not be asked (the key, its quota or the network): say so plainly, not as a generic failure.
        if (note.startsWith('youtube_')) return NextResponse.json({ error: 'youtube' }, { status: 503 });
        return jsonError(500, 'Internal Server Error', ERROR_KEYS.GENERIC);
    }
}
