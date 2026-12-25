import 'server-only';
/**
 * Doc 70 §7a · The judges of a jam. An invited judge is not an admin: they see the games of their own
 * jam, give their own two marks, record fact checks if that is their role, and stand aside from a game
 * they have ties with. They never see players' numbers or another judge's marks. The database checks
 * every write again (jam_score_guard, jam_entry_guard, jam_recusal_guard).
 */
import { prisma } from '@/src/lib/prisma';
import { FACT_CHECKS, findJam, type FactCheck, type JudgeRole, type JudgeScores, type JudgingMode } from './rules';
import { setJudgeScores } from './server';

export interface JudgeSeat {
    jamId: string;
    published: boolean;
    /** Doc 79: game by game, blind pairs, or both. */
    mode: JudgingMode;
    canScore: boolean;
    canFactCheck: boolean;
}

/** What this person may do in this jam, or null when they are neither an admin nor one of its judges. */
export async function judgeSeat(slug: string, userId: string, isAdmin: boolean): Promise<JudgeSeat | null> {
    if (!findJam(slug)) return null;
    const jam = await prisma.gameJam.findUnique({ where: { slug }, select: { id: true, publishedAt: true, judgingMode: true, judges: { where: { userId }, select: { role: true } } } });
    if (!jam) return null;
    const role = jam.judges[0]?.role;
    if (!isAdmin && !role) return null;
    return {
        jamId: jam.id,
        published: jam.publishedAt !== null,
        mode: jam.judgingMode as JudgingMode,
        canScore: isAdmin || role === 'SCORE' || role === 'BOTH',
        canFactCheck: isAdmin || role === 'FACT_CHECK' || role === 'BOTH',
    };
}

export interface JudgingEntry {
    id: string;
    title: string;
    studio: string;
    description: string;
    /** What a new edition adds (entries of games already on the shelf). */
    note: string;
    /** On Game9K once it passed QA; before that, the studio's own address. */
    href: string;
    accepted: boolean;
    mine: JudgeScores | null;
    factCheck: FactCheck;
    factCheckNote: string;
    /** Stood aside, or a member of this studio. */
    recused: boolean;
}

export async function judgingEntries(seat: JudgeSeat, userId: string): Promise<JudgingEntry[]> {
    const rows = await prisma.jamEntry.findMany({
        where: { jamId: seat.jamId, status: { in: ['ENTERED', 'ACCEPTED'] } },
        orderBy: { createdAt: 'asc' },
        select: {
            id: true,
            note: true,
            status: true,
            factCheck: true,
            factCheckNote: true,
            submission: { select: { title: true, description: true, playUrl: true, gameSlug: true } },
            studio: { select: { name: true, members: { where: { userId }, select: { userId: true } } } },
            scores: { where: { judgeId: userId }, select: { judgeScore: true, themeScore: true } },
            recusals: { where: { judgeId: userId }, select: { judgeId: true } },
        },
    });
    return rows.map((e) => ({
        id: e.id,
        title: e.submission.title,
        studio: e.studio.name,
        description: e.submission.description,
        note: e.note,
        href: e.submission.gameSlug ? `/play/${e.submission.gameSlug}` : e.submission.playUrl,
        accepted: e.status === 'ACCEPTED',
        mine: e.scores[0] ?? null,
        factCheck: (FACT_CHECKS as readonly string[]).includes(e.factCheck) ? (e.factCheck as FactCheck) : 'PENDING',
        factCheckNote: e.factCheckNote,
        recused: e.recusals.length > 0 || e.studio.members.length > 0,
    }));
}

/** Doc 79 · The studios of the jam with no game named, so a judge can declare ties without spoiling the blind pairs. */
export async function jamStudios(seat: JudgeSeat, userId: string): Promise<Array<{ entryId: string; name: string; recused: boolean }>> {
    const rows = await prisma.jamEntry.findMany({
        where: { jamId: seat.jamId, status: { in: ['ENTERED', 'ACCEPTED'] } },
        orderBy: { studio: { name: 'asc' } },
        select: { id: true, studio: { select: { name: true, members: { where: { userId }, select: { userId: true } } } }, recusals: { where: { judgeId: userId }, select: { judgeId: true } } },
    });
    return rows.map((e) => ({ entryId: e.id, name: e.studio.name, recused: e.recusals.length > 0 || e.studio.members.length > 0 }));
}

export type JudgingAction = { scores: JudgeScores } | { factCheck: FactCheck; note: string } | { recuse: string };

/** One write of one judge. False when the entry is not in this jam. */
export async function judgingWrite(seat: JudgeSeat, entryId: string, userId: string, action: JudgingAction): Promise<boolean> {
    const entry = await prisma.jamEntry.findFirst({ where: { id: entryId, jamId: seat.jamId }, select: { id: true } });
    if (!entry) return false;
    if ('scores' in action) await setJudgeScores(entryId, action.scores, userId);
    else if ('factCheck' in action) await prisma.jamEntry.update({ where: { id: entryId }, data: { factCheck: action.factCheck, factCheckNote: action.note, factCheckedById: userId }, select: { id: true } });
    else
        await prisma.jamRecusal.upsert({
            where: { entryId_judgeId: { entryId, judgeId: userId } },
            create: { jamId: seat.jamId, entryId, judgeId: userId, reason: action.recuse },
            update: {},
            select: { entryId: true },
        });
    return true;
}

// ── Admin: who sits on the panel ─────────────────────────────────────────────

export interface AdminJudge {
    userId: string;
    name: string;
    email: string | null;
    role: string;
    bio: string;
    scored: number;
    /** Blind pairs answered. */
    pairs: number;
}

export async function adminJudges(slug: string): Promise<AdminJudge[]> {
    const rows = await prisma.jamJudge.findMany({
        where: { jam: { slug } },
        orderBy: { createdAt: 'asc' },
        select: { userId: true, role: true, bio: true, user: { select: { name: true, username: true, email: true, jamScores: { where: { entry: { jam: { slug } } }, select: { entryId: true } }, _count: { select: { jamPairs: { where: { jam: { slug }, answeredAt: { not: null } } } } } } } },
    });
    return rows.map((r) => ({ userId: r.userId, name: r.user.name ?? r.user.username ?? '—', email: r.user.email, role: r.role, bio: r.bio, scored: r.user.jamScores.length, pairs: r.user._count.jamPairs }));
}

export async function saveJudge(slug: string, input: { email: string; role: JudgeRole; bio: string }, adminId: string): Promise<'ok' | 'no_jam' | 'no_user'> {
    const [jam, user] = await Promise.all([
        prisma.gameJam.findUnique({ where: { slug }, select: { id: true } }),
        prisma.user.findFirst({ where: { email: { equals: input.email, mode: 'insensitive' }, isBanned: false }, select: { id: true } }),
    ]);
    if (!jam) return 'no_jam';
    if (!user) return 'no_user';
    const seat = { role: input.role, bio: input.bio, addedById: adminId };
    await prisma.jamJudge.upsert({ where: { jamId_userId: { jamId: jam.id, userId: user.id } }, create: { jamId: jam.id, userId: user.id, ...seat }, update: seat, select: { userId: true } });
    return 'ok';
}

export async function removeJudge(slug: string, userId: string): Promise<number> {
    return (await prisma.jamJudge.deleteMany({ where: { userId, jam: { slug } } })).count;
}
