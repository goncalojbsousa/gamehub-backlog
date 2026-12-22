import 'server-only';
/**
 * Doc 79 · "So hai bài": a judge compares two jam games without knowing whose they are. The database
 * picks the pair (app_private.jam_next_pair) and never one with a game of the judge's own studio. Until
 * the pair is answered nothing here says a title, studio, address or entry id: a pair has an id, a side A
 * and a side B. The answer locks, then the names are told.
 */
import { prisma } from '@/src/lib/prisma';
import { frameSandbox } from '@/src/lib/player/sandbox';
import type { JudgeSeat } from './judging';
import type { PairPick, PairPicks } from './rules';

export const PAIR_SIDES = ['A', 'B'] as const;
export type PairSide = (typeof PAIR_SIDES)[number];

export interface BlindPair {
    id: string;
    /** The sandbox of each side's frame (src/lib/player/sandbox.ts): worked out here because the page must not see the address. */
    sandbox: Record<PairSide, string>;
}
export interface PairState {
    /** Null when this judge has compared every game often enough. */
    pair: BlindPair | null;
    done: number;
    /** About how many pairs are left, this one included. */
    left: number;
}
export type PairReveal = Record<PairSide, { title: string; studio: string; href: string }>;

const side = { select: { id: true, studio: { select: { name: true } }, submission: { select: { title: true, playUrl: true, gameSlug: true } } } } as const;

/** One pair of this judge in this jam with its two games, A and B as shown to them. */
async function ownPair(seat: JudgeSeat, pairId: string, judgeId: string) {
    const p = await prisma.jamPair.findFirst({ where: { id: pairId, jamId: seat.jamId, judgeId }, select: { id: true, flipped: true, answeredAt: true, entry1: side, entry2: side } });
    return p && { id: p.id, flipped: p.flipped, answered: p.answeredAt !== null, A: p.flipped ? p.entry2 : p.entry1, B: p.flipped ? p.entry1 : p.entry2 };
}
type Entry = NonNullable<Awaited<ReturnType<typeof ownPair>>>[PairSide];

/** Where a game runs: its address in the arcade (a new build changes it there), else the one the studio sent. */
async function playUrl(e: Entry): Promise<string> {
    const live = e.submission.gameSlug ? await prisma.catalogGame.findUnique({ where: { slug: e.submission.gameSlug }, select: { url: true } }) : null;
    return live?.url ?? e.submission.playUrl;
}

/** The pair waiting for this judge, or a new one. Asking again gives the same pair until it is answered. */
export async function nextPair(seat: JudgeSeat, slug: string, judgeId: string, origin: string): Promise<PairState> {
    const [row] = await prisma.$queryRaw<Array<{ id: string | null }>>`SELECT app_private.jam_next_pair(${slug}, ${judgeId}::uuid) AS id`;
    const [progress] = await prisma.$queryRaw<Array<{ done: number; left: number }>>`SELECT "done", "left" FROM app_private.jam_pair_progress(${seat.jamId}::uuid, ${judgeId}::uuid)`;
    const p = row?.id ? await ownPair(seat, row.id, judgeId) : null;
    const box = async (e: Entry) => frameSandbox(await playUrl(e), origin, false).sandbox;
    return {
        pair: p && { id: p.id, sandbox: { A: await box(p.A), B: await box(p.B) } },
        done: progress?.done ?? 0,
        left: p ? Math.max(1, progress?.left ?? 1) : 0,
    };
}

/** The address behind a side, for the redirect its frame opens. */
export async function pairPlayUrl(seat: JudgeSeat, pairId: string, judgeId: string, which: PairSide): Promise<string | null> {
    const p = await ownPair(seat, pairId, judgeId);
    return p && playUrl(p[which]);
}

const stored = (pick: PairPick, flipped: boolean): number => (pick === 'TIE' ? 0 : (pick === 'A') === flipped ? 2 : 1);

export type PairAction = { picks: PairPicks } | { skip: true } | { recuse: PairSide };

/** One answer. `reveal` is set only by an answer that was saved; null when the pair is not this judge's. */
export async function writePair(seat: JudgeSeat, pairId: string, judgeId: string, action: PairAction): Promise<{ reveal: PairReveal | null } | null> {
    const p = await ownPair(seat, pairId, judgeId);
    if (!p) return null;
    if ('recuse' in action) {
        // An answered pair has its names out: standing aside from there goes through the studio list.
        if (p.answered) throw new Error('jam.pair_done');
        const entryId = p[action.recuse].id;
        await prisma.jamRecusal.upsert({ where: { entryId_judgeId: { entryId, judgeId } }, create: { jamId: seat.jamId, entryId, judgeId, reason: '' }, update: {}, select: { entryId: true } });
        return { reveal: null };
    }
    const now = new Date();
    const data = 'skip' in action ? { skippedAt: now } : { judgePick: stored(action.picks.judgeScore, p.flipped), themePick: stored(action.picks.themeScore, p.flipped), answeredAt: now };
    await prisma.jamPair.update({ where: { id: p.id }, data, select: { id: true } });
    if ('skip' in action) return { reveal: null };
    const tell = (e: Entry) => ({ title: e.submission.title, studio: e.studio.name, href: e.submission.gameSlug ? `/play/${e.submission.gameSlug}` : e.submission.playUrl });
    return { reveal: { A: tell(p.A), B: tell(p.B) } };
}
