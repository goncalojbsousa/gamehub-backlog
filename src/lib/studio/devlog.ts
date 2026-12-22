/**
 * G7 · Devlog: a studio's short notes to its players, reviewed before they show
 * (docs/nghiep-vu/55-bao-tin-studio-va-devlog.md). Server only; callers check
 * who asks (studio member through studioRole, or admin).
 */
import { prisma } from '@/src/lib/prisma';
import { cachedRead } from '@/src/lib/cachedRead';
import { CATALOG_TAG, isStudioSlug } from '@/src/lib/catalog/shared';
import { FIRST_BUILD_NOTE } from './builds';
import { DEVLOG_NEXT, DEVLOG_PER_30_DAYS, DEVLOG_SHOWN, cleanDevlog, devlogProblems, type DevlogAction, type DevlogEntry, type DevlogProblem, type DevlogStatus, type PublicDevlog } from './devlog-rules';

/** Revalidated when a note is published or hidden. */
export const DEVLOG_TAG = 'game-devlog';
const MONTH_MS = 30 * 86_400_000;

/** The game's studio, if the game is a studio game on the catalogue. */
export async function devlogGame(slug: string): Promise<{ slug: string; studioId: string; title: string; active: boolean } | null> {
    if (!isStudioSlug(slug)) return null;
    const g = await prisma.catalogGame.findUnique({ where: { slug }, select: { slug: true, studioId: true, title: true, active: true } });
    return g?.studioId ? { slug: g.slug, studioId: g.studioId, title: g.title, active: g.active } : null;
}

/** Every note of the game, for its studio: newest first. */
export async function studioDevlogs(slug: string, studioId: string, now: Date = new Date()): Promise<{ entries: DevlogEntry[]; left: number; pending: boolean }> {
    const rows = await prisma.gameDevlog.findMany({ where: { gameSlug: slug, studioId }, orderBy: { createdAt: 'desc' }, take: 50 });
    const recent = rows.filter((r) => now.getTime() - r.createdAt.getTime() < MONTH_MS).length;
    return {
        entries: rows.map((r) => ({
            id: r.id,
            body: r.body,
            status: r.status as DevlogStatus,
            reviewNote: r.status === 'REJECTED' ? r.reviewNote : null,
            createdAt: r.createdAt.toISOString(),
            publishedAt: r.publishedAt?.toISOString() ?? null,
        })),
        left: Math.max(0, DEVLOG_PER_30_DAYS - recent),
        pending: rows.some((r) => r.status === 'PENDING'),
    };
}

export type CreateResult = { ok: true; id: string } | { ok: false; error: 'problems'; problems: DevlogProblem[] } | { ok: false; error: 'pending' | 'limit' };

/** A studio member sends a note for review. */
export async function createDevlog(game: { slug: string; studioId: string }, authorId: string, raw: string, now: Date = new Date()): Promise<CreateResult> {
    const problems = devlogProblems(raw);
    if (problems.length) return { ok: false, error: 'problems', problems };
    const body = cleanDevlog(raw);
    return prisma.$transaction(async (tx) => {
        // One lock per game: the 30-day count and the write cannot race.
        await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${'game-devlog:' + game.slug}, 0))`;
        if (await tx.gameDevlog.count({ where: { gameSlug: game.slug, status: 'PENDING' } })) return { ok: false, error: 'pending' } as const;
        const recent = await tx.gameDevlog.count({ where: { gameSlug: game.slug, createdAt: { gte: new Date(now.getTime() - MONTH_MS) } } });
        if (recent >= DEVLOG_PER_30_DAYS) return { ok: false, error: 'limit' } as const;
        const row = await tx.gameDevlog.create({ data: { gameSlug: game.slug, studioId: game.studioId, authorId, body }, select: { id: true } });
        return { ok: true, id: row.id } as const;
    });
}

/** The studio takes a note back (waiting, refused or published). True when one was removed. */
export async function deleteDevlog(id: string, slug: string, studioId: string): Promise<{ removed: boolean; wasLive: boolean }> {
    const row = await prisma.gameDevlog.findFirst({ where: { id, gameSlug: slug, studioId }, select: { status: true } });
    if (!row) return { removed: false, wasLive: false };
    const r = await prisma.gameDevlog.deleteMany({ where: { id, gameSlug: slug, studioId } });
    return { removed: r.count === 1, wasLive: row.status === 'PUBLISHED' };
}

export interface AdminDevlogRow {
    id: string;
    gameSlug: string;
    gameTitle: string;
    studioName: string;
    body: string;
    status: DevlogStatus;
    createdAt: string;
    publishedAt: string | null;
    /** The automatic check again, in case the rules tightened since it was sent. */
    problems: DevlogProblem[];
}

/** The review queue (oldest first), or the published notes (newest first) to hide one. */
export async function adminDevlogs(status: 'PENDING' | 'PUBLISHED'): Promise<AdminDevlogRow[]> {
    const rows = await prisma.gameDevlog.findMany({
        where: { status },
        orderBy: status === 'PENDING' ? { createdAt: 'asc' } : { publishedAt: 'desc' },
        take: 100,
        select: { id: true, gameSlug: true, body: true, status: true, createdAt: true, publishedAt: true, game: { select: { title: true } }, studio: { select: { name: true } } },
    });
    return rows.map((r) => ({
        id: r.id,
        gameSlug: r.gameSlug,
        gameTitle: r.game.title,
        studioName: r.studio.name,
        body: r.body,
        status: r.status as DevlogStatus,
        createdAt: r.createdAt.toISOString(),
        publishedAt: r.publishedAt?.toISOString() ?? null,
        problems: devlogProblems(r.body),
    }));
}

export type ReviewResult = { ok: true; to: DevlogStatus; gameSlug: string } | { ok: false; error: 'not_found' | 'bad_state' | 'note_required' };

/** Publish or refuse a waiting note, or hide a published one. Refusing needs a reason the studio reads. */
export async function reviewDevlog(id: string, action: DevlogAction, adminId: string, note: string | undefined, now: Date = new Date()): Promise<ReviewResult> {
    const row = await prisma.gameDevlog.findUnique({ where: { id }, select: { status: true, gameSlug: true } });
    if (!row) return { ok: false, error: 'not_found' };
    const step = DEVLOG_NEXT[action];
    if (row.status !== step.from) return { ok: false, error: 'bad_state' };
    if (action === 'reject' && (note ?? '').trim().length < 3) return { ok: false, error: 'note_required' };
    const r = await prisma.gameDevlog.updateMany({
        where: { id, status: step.from },
        data: {
            status: step.to,
            reviewedById: adminId,
            reviewedAt: now,
            ...(action === 'publish' ? { publishedAt: now } : {}),
            ...(action === 'reject' || action === 'hide' ? { reviewNote: note?.trim() || null } : {}),
        },
    });
    if (r.count !== 1) return { ok: false, error: 'bad_state' };
    return { ok: true, to: step.to, gameSlug: row.gameSlug };
}

/** What players see on the game page: the latest published notes. Cached like the page; a failed read shows none. */
const readPublic = cachedRead(
    'game-devlog',
    async (slug: string): Promise<PublicDevlog[]> => {
        const rows = await prisma.gameDevlog.findMany({
            where: { gameSlug: slug, status: 'PUBLISHED', game: { active: true } },
            orderBy: { publishedAt: 'desc' },
            take: DEVLOG_SHOWN,
            select: { id: true, body: true, publishedAt: true, studioId: true, game: { select: { studioId: true } } },
        });
        // A note stays with the studio that wrote it: if the game moves to another studio, the old notes go.
        return rows.filter((r) => r.studioId === r.game.studioId && r.publishedAt).map((r) => ({ id: r.id, body: r.body, publishedAt: r.publishedAt!.toISOString() }));
    },
    () => [],
    ['game-devlog-v1'],
    { revalidate: 600, tags: [DEVLOG_TAG], timeoutMs: 2500 },
);

export async function publicDevlogs(slug: string): Promise<PublicDevlog[]> {
    return isStudioSlug(slug) ? readPublic(slug) : [];
}

/** Doc 71 · "Có gì mới": the note of the build players get now, when it is an update (not build #1, not put back by a rollback). */
export interface ReleaseNote {
    version: string;
    note: string;
    liveAt: string;
}

const readRelease = cachedRead(
    'game-release-note',
    async (slug: string): Promise<ReleaseNote | null> => {
        const game = await prisma.catalogGame.findUnique({ where: { slug }, select: { active: true, submissionId: true } });
        if (!game?.active || !game.submissionId) return null;
        const builds = await prisma.gameBuild.findMany({
            where: { submissionId: game.submissionId, status: { in: ['LIVE', 'ROLLED_BACK'] } },
            select: { number: true, status: true, version: true, changeNote: true, liveAt: true },
        });
        const live = builds.find((b) => b.status === 'LIVE');
        if (!live?.liveAt || live.number <= 1 || live.changeNote === FIRST_BUILD_NOTE) return null;
        if (builds.some((b) => b.status === 'ROLLED_BACK' && b.number > live.number)) return null;
        return { version: live.version, note: live.changeNote, liveAt: live.liveAt.toISOString() };
    },
    () => null,
    ['game-release-note-v1'],
    // A build going live or being rolled back revalidates the catalogue tag.
    { revalidate: 600, tags: [CATALOG_TAG], timeoutMs: 2500 },
);

export async function publicReleaseNote(slug: string): Promise<ReleaseNote | null> {
    return isStudioSlug(slug) ? readRelease(slug) : null;
}
