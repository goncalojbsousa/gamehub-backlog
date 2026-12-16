import { NextResponse } from 'next/server';
import { answerQuestion, answerRead } from '@/src/lib/search/finder';
import { aiEnabled, aiRead } from '@/src/lib/search/ai-reader';
import { searchArcadeGames } from '@/src/lib/searchArcade';
import { ageRatings, hiddenSlugs } from '@/src/lib/shelves/hidden';
import type { FinderWhy } from '@/src/lib/search/finder';
import type { AskValue } from '@/src/lib/search/ask';

/**
 * GET /api/finder?q=… — the game finder for the chat panel: the same reading
 * and the same picks as `/search`, in a small shape. Public and cacheable,
 * nothing about the visitor is read or kept: the question is in the address.
 */
export interface FinderReply {
    values: AskValue[];
    age: number | null;
    rest: string;
    /** Claude's line about what it understood, when the model read the message. */
    reply: string | null;
    /** True when the model read the message (the panel says so). */
    ai: boolean;
    /** Picks with their reasons; for a plain title, the title hits (no reasons). */
    picks: Array<{ id: string; title: string; image: string; category: string; why: FinderWhy[] }>;
}

const PICKS = 6;

/**
 * The model costs money per message: each address gets a few model readings
 * per ten minutes, then the word reader answers alone. Per server instance,
 * which is enough to stop one tab from looping.
 */
const AI_PER_WINDOW = 20;
const WINDOW_MS = 10 * 60 * 1000;
const seen = new Map<string, { n: number; since: number }>();
function allowAi(request: Request): boolean {
    const ip = (request.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'local';
    const now = Date.now();
    const entry = seen.get(ip);
    if (!entry || now - entry.since > WINDOW_MS) {
        if (seen.size > 5000) seen.clear();
        seen.set(ip, { n: 1, since: now });
        return true;
    }
    entry.n += 1;
    return entry.n <= AI_PER_WINDOW;
}

export async function GET(request: Request) {
    const q = (new URL(request.url).searchParams.get('q') ?? '').trim().slice(0, 200);
    const headers = { 'Cache-Control': 'public, s-maxage=600, stale-while-revalidate=86400' };
    if (q.length < 2) return NextResponse.json({ values: [], age: null, rest: '', reply: null, ai: false, picks: [] } satisfies FinderReply, { headers });

    // The model reads sentences; a title or a single word goes to the word reader.
    const sentence = q.split(/\s+/).length >= 3;
    const [hidden, ratings, ai] = await Promise.all([
        hiddenSlugs(),
        ageRatings(),
        sentence && aiEnabled() && allowAi(request) ? aiRead(q) : null,
    ]);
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
        ai: Boolean(ai),
        picks: games.slice(0, PICKS).map(({ game, why }) => ({ id: game.id, title: game.title, image: game.image, category: game.category, why })),
    };
    return NextResponse.json(reply, { headers });
}
