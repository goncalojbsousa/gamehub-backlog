import 'server-only';
/**
 * Doc 70 §6a · "Người chơi chọn": one vote per account per Vietnam day for the whole jam, only for a
 * game the player finished a round of. The database keeps every rule (trigger "jam_vote_guard"); this
 * only says ahead of time what the panel may offer. Vote counts are for admins, never for the page.
 */
import { prisma } from '@/src/lib/prisma';
import { findJam, vnDayOf } from './rules';

export interface VoteState {
    signedIn: boolean;
    /** The account is under 7 days old: it may vote later. */
    tooNew: boolean;
    /** Today's vote, if cast. */
    votedFor: string | null;
    /** Entries this player may vote for now (one round finished, not their own studio's). */
    choices: string[];
}

export async function voteState(slug: string, userId: string | null, now: Date = new Date()): Promise<VoteState> {
    if (!userId) return { signedIn: false, tooNew: false, votedFor: null, choices: [] };
    const today = vnDayOf(now);
    const [me, vote, rows] = await Promise.all([
        prisma.user.findUnique({ where: { id: userId }, select: { createdAt: true } }),
        prisma.jamVote.findFirst({ where: { voterId: userId, day: new Date(`${today}T00:00:00Z`), jam: { slug } }, select: { entryId: true } }),
        prisma.$queryRaw<Array<{ id: string }>>`
            SELECT en."id"
              FROM "GameJam" j
              JOIN "JamEntry" en ON en."jamId" = j."id" AND en."status" = 'ACCEPTED' AND en."factCheck" <> 'FAIL'
              JOIN "GameSubmission" g ON g."id" = en."submissionId"
              JOIN "Player" p ON p."userId" = ${userId}::uuid
              JOIN "PlayEvent" pe ON pe."playerId" = p."id" AND pe."gameSlug" = g."gameSlug" AND pe."flags" = 0
                                 AND pe."day" BETWEEN j."playStartsOn" AND j."playEndsOn"
             WHERE j."slug" = ${slug} AND ${today}::date BETWEEN j."playStartsOn" AND j."playEndsOn"
               AND NOT EXISTS (SELECT 1 FROM "StudioMember" m WHERE m."studioId" = en."studioId" AND m."userId" = ${userId}::uuid)
             GROUP BY en."id"
            HAVING bool_or(pe."type" = 'ROUND_END') OR sum(pe."durationMs") FILTER (WHERE pe."type" = 'PLAY_TIME') >= 180000`,
    ]);
    return {
        signedIn: true,
        tooNew: me !== null && now.getTime() - me.createdAt.getTime() < 7 * 86_400_000,
        votedFor: vote?.entryId ?? null,
        choices: rows.map((r) => r.id),
    };
}

/** Casts today's vote; the trigger sets the day and refuses ("jam.vote_…") what the rules forbid. */
export async function castVote(slug: string, entryId: string, voterId: string): Promise<void> {
    if (!findJam(slug)) throw new Error('jam.not_found');
    const jam = await prisma.gameJam.findUnique({ where: { slug }, select: { id: true } });
    if (!jam) throw new Error('jam.not_found');
    await prisma.jamVote.create({ data: { jamId: jam.id, entryId, voterId, day: new Date(`${vnDayOf(new Date())}T00:00:00Z`) }, select: { id: true } });
}

export interface AdminVote {
    id: string;
    entryId: string;
    day: string;
    at: string;
    voided: boolean;
    /** What helps tell a real player from an account made to vote: its age and how many games it has played. */
    voter: { name: string; createdAt: string; games: number; votes: number };
}

/** Every vote, for the check before the results (accounts made the same day, that only ever played one game…). */
export async function adminVotes(slug: string): Promise<AdminVote[]> {
    const rows = await prisma.$queryRaw<Array<{ id: string; entryId: string; day: Date; createdAt: Date; voidedAt: Date | null; name: string | null; since: Date; games: number; votes: number }>>`
        SELECT v."id", v."entryId", v."day", v."createdAt", v."voidedAt", coalesce(u."username", u."name") AS name, u."createdAt" AS since,
               (SELECT count(DISTINCT s."gameSlug") FROM "Player" p JOIN "PlayerGameStat" s ON s."playerId" = p."id" WHERE p."userId" = u."id")::int AS games,
               (count(*) OVER (PARTITION BY v."voterId"))::int AS votes
          FROM "JamVote" v JOIN "GameJam" j ON j."id" = v."jamId" JOIN "User" u ON u."id" = v."voterId"
         WHERE j."slug" = ${slug}
         ORDER BY u."createdAt" DESC, v."createdAt" DESC`;
    return rows.map((r) => ({
        id: r.id,
        entryId: r.entryId,
        day: r.day.toISOString().slice(0, 10),
        at: r.createdAt.toISOString(),
        voided: r.voidedAt !== null,
        voter: { name: r.name ?? '—', createdAt: r.since.toISOString(), games: Number(r.games), votes: Number(r.votes) },
    }));
}

export async function setVoteVoided(slug: string, id: string, voided: boolean, adminId: string): Promise<boolean> {
    const vote = await prisma.jamVote.findFirst({ where: { id, jam: { slug } }, select: { id: true } });
    if (!vote) return false;
    await prisma.jamVote.update({ where: { id }, data: { voidedAt: voided ? new Date() : null, voidedById: adminId }, select: { id: true } });
    return true;
}
