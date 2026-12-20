import { NextResponse } from 'next/server';
import { getUserId } from '@/src/lib/auth/getUserIdServerAction';
import { prisma } from '@/src/lib/prisma';
import { aiAllowedFor } from '@/src/lib/search/ai-gate';
import { aiEnabled } from '@/src/lib/search/ai-reader';
import { allowAi } from '@/src/lib/ai/limit';
import { playComboGames } from '@/src/data/playcombo-games';
import { idFromSlug } from '@/src/data/own-games';
import { ageRatings, hiddenSlugs } from '@/src/lib/shelves/hidden';
import { canTypeFor, talkMode, TALK_MAX_CHARS, type TalkFacts, type TalkGame } from '@/src/lib/chip/talk';
import { talkFacts } from '@/src/lib/chip/talk-facts';
import { answerTyped, type TypedResult } from '@/src/lib/chip/talk-core';
import { talkWithModel } from '@/src/lib/chip/talk-ai';
import { refuseBanned } from '@/src/lib/auth/active-user';

/**
 * "Hỏi Chip về game" (docs/nghiep-vu/39-hoi-chip-ve-game.md).
 *
 * GET  /api/chip/talk?game=<catalogue id>  or  ?genres=Puzzle,Racing&seed=<slug>
 *      The facts the ready-made answers are built from, and whether this
 *      visitor may type (only a signed-in adult with a birth year, checked
 *      here on the server, and only with CHIP_TALK=ai and a model key).
 * POST /api/chip/talk  { text, game?, name?, genres?, locale }
 *      A typed question (adults only). Filtered both ways; anything wrong is a
 *      fallback reason and the panel answers with a ready-made line.
 *
 * Nothing is kept: no question, no reply, no log of either. The answers
 * depend on who asks, so nothing here is cached.
 */
export const dynamic = 'force-dynamic';
const NO_STORE = { 'Cache-Control': 'private, no-store' };

/** Signed-in adult with a birth year. Guests, no birth year, under 18 and any failure: no. */
async function adultAsker(): Promise<boolean> {
    try {
        const userId = await getUserId();
        if (!userId) return false;
        const user = await prisma.user.findUnique({ where: { id: userId }, select: { birthYear: true } });
        return aiAllowedFor(user);
    } catch {
        return false;
    }
}

const cleanList = (raw: unknown): string[] =>
    (Array.isArray(raw) ? raw : typeof raw === 'string' ? raw.split(',') : [])
        .filter((g): g is string => typeof g === 'string')
        .map((g) => g.trim().slice(0, 40))
        .filter(Boolean)
        .slice(0, 8);
const cleanId = (raw: unknown): string | null => (typeof raw === 'string' && /^[\w-]{1,80}$/.test(raw) ? idFromSlug(raw) : null);

async function facts(target: { id: string | null; genres: string[]; seed: string } | null, minor: boolean) {
    const [hidden, ratings] = await Promise.all([hiddenSlugs(), ageRatings()]);
    return talkFacts(target, { catalogue: playComboGames, hidden, ratings, minor });
}

export async function GET(request: Request) {
    const mode = talkMode(process.env.CHIP_TALK);
    if (mode === 'off') return NextResponse.json({ mode, canType: false, minor: true, game: null } satisfies TalkFacts, { headers: NO_STORE });
    const params = new URL(request.url).searchParams;
    const id = cleanId(params.get('game'));
    const genres = cleanList(params.get('genres'));
    const seed = (params.get('seed') ?? '').slice(0, 80);
    const adult = await adultAsker();
    const aiOn = aiEnabled();
    const base = await facts(id || genres.length || seed ? { id, genres, seed } : null, !adult);
    const body: TalkFacts = { mode, canType: canTypeFor(mode, adult, aiOn), ...base };
    return NextResponse.json(body, { headers: NO_STORE });
}

export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const mode = talkMode(process.env.CHIP_TALK);
    let input: Record<string, unknown> = {};
    try {
        const parsed: unknown = await request.json();
        if (parsed && typeof parsed === 'object') input = parsed as Record<string, unknown>;
    } catch {
        /* an empty body is a question nobody may answer */
    }
    const text = typeof input.text === 'string' ? input.text.slice(0, TALK_MAX_CHARS + 1) : '';
    const locale = typeof input.locale === 'string' && /^[a-z]{2}$/.test(input.locale) ? input.locale : 'vi';
    const id = cleanId(input.game);
    const genres = cleanList(input.genres);
    const name = typeof input.name === 'string' ? input.name.replace(/[^\p{L}\p{N} :'&!.,-]+/gu, ' ').trim().slice(0, 80) : '';

    let allowed: TalkGame[] = [];
    const result: TypedResult = await answerTyped(text, {
        mode,
        aiOn: aiEnabled(),
        isAdult: adultAsker,
        allow: () => allowAi(request),
        games: () => allowed,
        ask: async (question) => {
            const game = (await facts(id || genres.length ? { id, genres, seed: name } : null, false)).game;
            allowed = game?.similar ?? [];
            const title = game?.title || name;
            return talkWithModel(question, { locale, title, kind: game?.kind ?? 'other', games: game?.similar ?? [] });
        },
    });
    return NextResponse.json(result, { headers: NO_STORE });
}
