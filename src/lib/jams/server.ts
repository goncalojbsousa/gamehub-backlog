import { safeUsername } from '@/src/lib/auth/public-username';
import 'server-only';
/**
 * Hội làm game (docs 70, 73) on the server: the jam row, the public grid, a studio's entry state, entering,
 * and the admin side (judges, compute, publish). Every read tolerates a missing table or database
 * (build machines, before the migration is applied): the page then shows its rules and no grid.
 */
import { Prisma } from '@prisma/client';
import { prisma } from '@/src/lib/prisma';
import { playableGames } from '@/src/lib/catalog/studio';
import { entryRefusal, findJam, scoresVisible, type EntryRefusal, type JamRules, type JudgeScores, type JudgingMode } from './rules';

const ACTIVE = ['ENTERED', 'ACCEPTED'];

/** A jam game on the public grid. No score unless the results are out. */
export interface JamCard {
    id: string;
    gameSlug: string;
    title: string;
    studio: string;
    /** Usernames of the studio's members (§5: never real names). */
    team: string[];
    image: string;
    category: string;
    players: number;
    avgPlayMs: number;
    /** Results day only. */
    finalScore: number | null;
    ranked: boolean;
}

export interface JamPublic {
    jam: JamRules;
    published: boolean;
    /** Entries waiting or accepted: the page says when the jam is full. */
    active: number;
    cards: JamCard[];
    showScores: boolean;
    /** The panel, once an admin has named it (§7a). Empty: the page says "Ban giám khảo Game9K". */
    judges: Array<{ name: string; bio: string }>;
}

async function publicJudges(jamId: string): Promise<JamPublic['judges']> {
    const rows = await prisma.jamJudge.findMany({ where: { jamId }, orderBy: { createdAt: 'asc' }, select: { bio: true, user: { select: { name: true, username: true } } } });
    return rows.flatMap((r) => {
        const name = r.user.name ?? r.user.username;
        return name ? [{ name, bio: r.bio }] : [];
    });
}

async function jamRow(slug: string) {
    return prisma.gameJam.findUnique({ where: { slug }, select: { id: true, publishedAt: true, scoredAt: true } });
}

/** The public view of a jam: accepted games still playable on Game9K, with players and average time. */
export async function jamPublic(slug: string, now: Date = new Date()): Promise<JamPublic | null> {
    const jam = findJam(slug);
    if (!jam) return null;
    try {
        const row = await jamRow(slug);
        if (!row) return { jam, published: false, active: 0, cards: [], showScores: false, judges: [] };
        const published = row.publishedAt !== null;
        const showScores = scoresVisible(now, jam, published);
        const [active, entries, metrics, games, judges] = await Promise.all([
            prisma.jamEntry.count({ where: { jamId: row.id, status: { in: ACTIVE } } }),
            prisma.jamEntry.findMany({
                where: { jamId: row.id, status: 'ACCEPTED', factCheck: { not: 'FAIL' }, submission: { gameSlug: { not: null } } },
                select: { id: true, finalScore: true, ranked: true, submission: { select: { gameSlug: true, title: true, imageUrl: true, category: true } }, studio: { select: { name: true, members: { orderBy: { joinedAt: 'asc' }, select: { user: { select: { username: true } } } } } } },
            }),
            prisma.$queryRaw<Array<{ entryId: string; players: number; avgPlayMs: number }>>`
                SELECT "entryId", "players", "avgPlayMs" FROM app_private.jam_metrics(${row.id}::uuid)`,
            playableGames(),
            publicJudges(row.id),
        ]);
        const byId = new Map(metrics.map((m) => [m.entryId, m]));
        // An admin can hide any game: a hidden jam game leaves the grid too.
        const playable = new Map(games.map((g) => [g.id, g]));
        const cards: JamCard[] = [];
        for (const e of entries) {
            const slugOf = e.submission.gameSlug;
            const game = slugOf ? playable.get(slugOf) : undefined;
            if (!slugOf || !game) continue;
            const m = byId.get(e.id);
            cards.push({
                id: e.id,
                gameSlug: slugOf,
                title: e.submission.title,
                studio: e.studio.name,
                team: e.studio.members.flatMap((m) => safeUsername(m.user.username) ?? []),
                image: e.submission.imageUrl || game.image,
                category: e.submission.category,
                players: Number(m?.players ?? 0),
                avgPlayMs: Number(m?.avgPlayMs ?? 0),
                finalScore: showScores && e.finalScore !== null ? Number(e.finalScore) : null,
                ranked: showScores && e.ranked,
            });
        }
        return { jam, published, active, cards, showScores, judges };
    } catch (error) {
        console.error('jam public failed:', error);
        return { jam, published: false, active: 0, cards: [], showScores: false, judges: [] };
    }
}

/** What the home card and the shelves need of a jam: published or not, and whether it is full. */
export async function jamState(slug: string): Promise<{ published: boolean; full: boolean }> {
    const jam = findJam(slug);
    try {
        const row = await jamRow(slug);
        if (!jam || !row) return { published: false, full: false };
        const active = await prisma.jamEntry.count({ where: { jamId: row.id, status: { in: ACTIVE } } });
        return { published: row.publishedAt !== null, full: active >= jam.maxEntries };
    } catch {
        return { published: false, full: false };
    }
}

export interface StudioJamState {
    slug: string;
    /** Why entering is refused now, or null. */
    refusal: EntryRefusal | null;
    closesAt: string;
    active: number;
    max: number;
    /** The studio's entry, if it has one. */
    entry: { submissionId: string; kind: string; status: string } | null;
}

/** Whether a studio may enter now, and its entry if any. Null when the jam is unknown or unreachable. */
export async function studioJamState(slug: string, studioId: string | null, now: Date = new Date()): Promise<StudioJamState | null> {
    const jam = findJam(slug);
    if (!jam) return null;
    try {
        const row = await jamRow(slug);
        if (!row) return null;
        const [active, entry] = await Promise.all([
            prisma.jamEntry.count({ where: { jamId: row.id, status: { in: ACTIVE } } }),
            studioId ? prisma.jamEntry.findUnique({ where: { jamId_studioId: { jamId: row.id, studioId } }, select: { submissionId: true, kind: true, status: true } }) : null,
        ]);
        return { slug, refusal: entryRefusal(now, jam, active), closesAt: jam.closesAt, active, max: jam.maxEntries, entry };
    } catch (error) {
        console.error('jam state failed:', error);
        return null;
    }
}

/** Database refusals of the jam ("jam.full" …) as short codes for the API. */
export function jamError(error: unknown): string | null {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') return 'already';
    const text = error instanceof Error ? error.message : String(error);
    // Prisma quotes the calling source before the database's answer, and that source may name a code: take the last.
    const m = [...text.matchAll(/jam\.(not_open|closed|full|wrong_studio|studio_suspended|bad_submission|bad_state|admin_only|published|too_early|not_scored|frozen|not_found|other_jam|judge_only|recused|pairs_off|marks_off|pair_done|vote_closed|vote_entry|vote_new_account|vote_own|vote_not_played|vote_banned)\b/g)].at(-1);
    if (m) return m[1];
    return null;
}

export const JAM_ERROR_STATUS: Record<string, number> = {
    not_open: 409,
    closed: 409,
    full: 409,
    already: 409,
    other_jam: 409,
    published: 409,
    too_early: 409,
    not_scored: 409,
    bad_state: 409,
    wrong_studio: 403,
    studio_suspended: 403,
    admin_only: 403,
    judge_only: 403,
    recused: 403,
    pairs_off: 409,
    marks_off: 409,
    pair_done: 409,
    vote_closed: 409,
    vote_entry: 404,
    vote_new_account: 403,
    vote_own: 403,
    vote_not_played: 403,
    vote_banned: 403,
    bad_submission: 400,
    frozen: 400,
    not_found: 404,
};

/** Enter a game the studio already has on the shelf, as an edition for the jam (kind UPDATE). */
export async function enterUpdate(slug: string, input: { submissionId: string; studioId: string; note: string }) {
    const row = await jamRow(slug);
    if (!row) throw new Error('jam.not_found');
    return prisma.jamEntry.create({
        data: { jamId: row.id, submissionId: input.submissionId, studioId: input.studioId, kind: 'UPDATE', note: input.note },
        select: { id: true, status: true },
    });
}

/** The jam id of a slug, for entering inside the submission's transaction. */
export async function jamIdOf(slug: string): Promise<string | null> {
    return (await jamRow(slug).catch(() => null))?.id ?? null;
}

// ── Admin ───────────────────────────────────────────────────────────────────

export interface AdminJamEntry {
    id: string;
    kind: string;
    status: string;
    note: string;
    submissionId: string;
    submissionStatus: string;
    title: string;
    studio: string;
    gameSlug: string | null;
    category: string;
    /** The marks of the admin who is looking, if they gave any. */
    mine: JudgeScores | null;
    /** The judges' averages, as of the last "Tính điểm". */
    judgeScore: number | null;
    themeScore: number | null;
    judgeCount: number;
    players: number | null;
    avgPlayMs: number | null;
    d1: number | null;
    d7: number | null;
    playRate: number | null;
    ranked: boolean;
    metricsScore: number | null;
    finalScore: number | null;
}

export async function adminJam(slug: string, adminId: string) {
    const jam = findJam(slug);
    if (!jam) return null;
    const row = await prisma.gameJam.findUnique({ where: { slug }, select: { id: true, scoredAt: true, publishedAt: true, judgingMode: true, pairRounds: true } });
    if (!row) return null;
    const entries = await prisma.jamEntry.findMany({
        where: { jamId: row.id },
        orderBy: { createdAt: 'asc' },
        include: { scores: { where: { judgeId: adminId }, select: { judgeScore: true, themeScore: true } }, submission: { select: { title: true, status: true, gameSlug: true, category: true } }, studio: { select: { name: true } } },
    });
    const num = (v: Prisma.Decimal | null) => (v === null ? null : Number(v));
    return {
        jam,
        scoredAt: row.scoredAt?.toISOString() ?? null,
        publishedAt: row.publishedAt?.toISOString() ?? null,
        judgingMode: row.judgingMode as JudgingMode,
        pairRounds: row.pairRounds,
        entries: entries.map(
            (e): AdminJamEntry => ({
                id: e.id,
                kind: e.kind,
                status: e.status,
                note: e.note,
                submissionId: e.submissionId,
                submissionStatus: e.submission.status,
                title: e.submission.title,
                studio: e.studio.name,
                gameSlug: e.submission.gameSlug,
                category: e.submission.category,
                mine: e.scores[0] ?? null,
                judgeScore: num(e.judgeScore),
                themeScore: num(e.themeScore),
                judgeCount: e.judgeCount,
                players: e.players,
                avgPlayMs: e.avgPlayMs,
                d1: num(e.d1),
                d7: num(e.d7),
                playRate: num(e.playRate),
                ranked: e.ranked,
                metricsScore: num(e.metricsScore),
                finalScore: num(e.finalScore),
            }),
        ),
    };
}

/** Jam entries of some submissions, for the "Jam" column of the QA queue. */
export async function jamOfSubmissions(ids: string[]): Promise<Map<string, { slug: string; kind: string; status: string }>> {
    if (!ids.length) return new Map();
    try {
        const rows = await prisma.jamEntry.findMany({ where: { submissionId: { in: ids } }, select: { submissionId: true, kind: true, status: true, jam: { select: { slug: true } } } });
        return new Map(rows.map((r) => [r.submissionId, { slug: r.jam.slug, kind: r.kind, status: r.status }]));
    } catch {
        return new Map();
    }
}

/** One judge's marks. The database checks that `judgeId` is an admin or a judge of this jam, and not recused. */
export async function setJudgeScores(entryId: string, scores: JudgeScores, judgeId: string) {
    const marks = { judgeScore: scores.judgeScore, themeScore: scores.themeScore };
    return prisma.jamScore.upsert({
        where: { entryId_judgeId: { entryId, judgeId } },
        create: { entryId, judgeId, ...marks },
        update: marks,
        select: { entryId: true },
    });
}

/** Doc 79: how the jam is judged. False when there is no such jam. The database checks the admin and the lock. */
export async function setJudging(slug: string, judging: { judgingMode: JudgingMode; pairRounds: number }, adminId: string): Promise<boolean> {
    return (await prisma.gameJam.updateMany({ where: { slug }, data: { ...judging, judgingSetById: adminId } })).count > 0;
}

export async function setEntryStatus(entryId: string, status: 'ACCEPTED' | 'RETURNED', adminId: string) {
    return prisma.jamEntry.update({ where: { id: entryId }, data: { status, reviewedById: adminId }, select: { id: true, status: true } });
}

export async function computeJam(slug: string, adminId: string): Promise<number> {
    const r = await prisma.$queryRaw<Array<{ n: number }>>`SELECT app_private.jam_compute(${slug}, ${adminId}::uuid) AS n`;
    return Number(r[0]?.n ?? 0);
}

export async function publishJam(slug: string, adminId: string): Promise<string> {
    const r = await prisma.$queryRaw<Array<{ at: Date }>>`SELECT app_private.jam_publish(${slug}, ${adminId}::uuid) AS at`;
    return r[0]?.at.toISOString() ?? new Date().toISOString();
}
