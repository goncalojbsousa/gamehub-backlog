import { readChapter } from '@/src/lib/story/server';
import { parseChapterNumber } from '@/src/lib/story/chapters';
import { badRequest, isUuid, storyRoute } from '@/src/lib/story/http';

type Ctx = { params: Promise<{ groupId: string; chapter: string }> };

/** GET /api/story/[groupId]/chapters/[n] — one chapter; its text only once opened, and then it counts as read. Members only. */
export async function GET(_request: Request, { params }: Ctx) {
    const { groupId, chapter } = await params;
    const n = parseChapterNumber(chapter);
    if (!isUuid(groupId) || n === null) return badRequest();
    return storyRoute((playerId) => readChapter(groupId, playerId, n));
}
