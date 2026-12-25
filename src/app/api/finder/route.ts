import { NextResponse } from 'next/server';
import { answerQuestion, answerRead } from '@/src/lib/search/finder';
import { aiEnabled, aiRead } from '@/src/lib/search/ai-reader';
import { aiAllowedFor } from '@/src/lib/search/ai-gate';
import { allowAi } from '@/src/lib/ai/limit';
import { getUserId } from '@/src/lib/auth/getUserIdServerAction';
import { prisma } from '@/src/lib/prisma';
import { searchArcadeGames } from '@/src/lib/searchArcade';
import { ageRatings, hiddenSlugs } from '@/src/lib/shelves/hidden';
import type { FinderStudy, FinderWhy } from '@/src/lib/search/finder';
import type { AskValue } from '@/src/lib/search/ask';

/**
 * GET /api/finder?q=… — the game finder for the chat panel: the same reading
 * and the same picks as `/search`, in a small shape. Nothing about the visitor
 * is kept: the question is in the address.
 *
 * A language model reads the question only for a signed-in adult (declared
 * birth year, 18 or over; ai-gate.ts). Guests, accounts without a birth year
 * and minors get the word reader, so their text never leaves our server. Only
 * answers that cannot depend on who asks are cached publicly.
 */
export interface FinderReply {
    values: AskValue[];
    age: number | null;
    rest: string;
    /** Claude's line about what it understood, when the model read the message. */
    reply: string | null;
    /** A school subject was asked for: whether the picks teach it, and what is being made. */
    study?: FinderStudy | null;
    /** True when the model read the message (the panel says so). */
    ai: boolean;
    /** Picks with their reasons; for a plain title, the title hits (no reasons). */
    picks: Array<{ id: string; title: string; image: string; category: string; why: FinderWhy[] }>;
}

const PICKS = 6;

/** True only for a signed-in account whose birth year says adult. Any failure counts as no. */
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

export async function GET(request: Request) {
    const q = (new URL(request.url).searchParams.get('q') ?? '').trim().slice(0, 200);
    const publicCache = { 'Cache-Control': 'public, s-maxage=600, stale-while-revalidate=86400' };
    if (q.length < 2) return NextResponse.json({ values: [], age: null, rest: '', reply: null, ai: false, picks: [] } satisfies FinderReply, { headers: publicCache });

    // The model reads sentences; a title or a single word goes to the word reader.
    const sentence = q.split(/\s+/).length >= 3;
    // Whether the model may read depends on who asks: such answers are never shared from a cache.
    const perVisitor = sentence && aiEnabled();
    const mayUseAi = perVisitor && (await adultAsker()) && allowAi(request);
    const headers = perVisitor ? { 'Cache-Control': 'private, no-store' } : publicCache;
    const [hidden, ratings, ai] = await Promise.all([hiddenSlugs(), ageRatings(), mayUseAi ? aiRead(q) : null]);
    const answer = ai ? answerRead(ai.read, { hidden, ratings }) : answerQuestion(q, { hidden, ratings });
    const games = answer.values.length
        ? answer.picks.map((p) => ({ game: p.game, why: p.why }))
        : searchArcadeGames(q, 40)
              .filter((g) => !hidden.includes(g.id))
              .map((game) => ({ game, why: [] as FinderWhy[] }));

    const reply: FinderReply = {
        values: answer.values,
        age: answer.age,
        rest: answer.rest,
        reply: ai?.reply ?? null,
        study: answer.study,
        ai: Boolean(ai),
        picks: games.slice(0, PICKS).map(({ game, why }) => ({ id: game.id, title: game.title, image: game.image, category: game.category, why })),
    };
    return NextResponse.json(reply, { headers });
}
