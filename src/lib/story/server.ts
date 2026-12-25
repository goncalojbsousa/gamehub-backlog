/**
 * T1/T2 · Storyline reads and writes (server). Only members of a group see
 * its chapters, its name and its festival progress. After J4 a chapter opens
 * with the group's journey: the stamps (completed stages) are read from
 * "JourneyStage" (written by src/lib/journey), never written here.
 *
 * The festival goal is refreshed when a member opens a screen that shows it:
 * only days not met yet are counted again (at most 14 days × members), each
 * written with INSERT … ON CONFLICT, so members opening at once agree. The
 * reward and badges are inserted once (ON CONFLICT DO NOTHING) and never taken
 * back. Spec: docs/nghiep-vu/16-mach-truyen.md.
 */

import { prisma } from '@/src/lib/prisma';
import { gameLookup } from '@/src/lib/catalog/studio';
import { vnDay } from '@/src/lib/player/ids';
import { STORY_CHAPTERS } from '@/src/data/story/chapters';
import { fillGroup, findChapter, isUnlocked, latestChapter, nextLockedChapter, type StoryChapter } from './chapters';
import { TET_2027_GROUP, countDay, daysToCount, festivalShown, festivalView, type GroupFestival, type TetGoalView } from './festival';

export class StoryError extends Error {
    constructor(public code: string, public status: number) {
        super(code);
    }
}

export type GroupKind = 'FRIENDS' | 'FAMILY';

interface MemberGroup {
    id: string;
    name: string;
    kind: GroupKind;
    /** Journey stages the group's ship has completed, 0..10. */
    done: number;
}

const date = (day: string) => new Date(`${day}T00:00:00.000Z`);
const iso = (d: Date) => d.toISOString().slice(0, 10);

/** The group, if the player is one of its members; otherwise 404 (no hint whether it exists). */
async function memberGroup(groupId: string, playerId: string): Promise<MemberGroup> {
    const row = await prisma.friendGroupMember.findUnique({
        where: { groupId_playerId: { groupId, playerId } },
        select: { group: { select: { id: true, name: true, kind: true } } },
    });
    if (!row) throw new StoryError('story.not_member', 404);
    const g = row.group;
    const done = await prisma.journeyStage.count({ where: { groupId, completedAt: { not: null } } });
    return { id: g.id, name: g.name, kind: g.kind === 'FAMILY' ? 'FAMILY' : 'FRIENDS', done };
}

// ── T2 · festival goal ───────────────────────────────────────────────────

/** Bring the group's festival days up to date and hand out the reward once reached. */
export async function refreshFestival(groupId: string, festival: GroupFestival = TET_2027_GROUP, today: string = vnDay()): Promise<TetGoalView> {
    const slug = festival.event.slug;
    if (today < festival.event.start) return festivalView(festival, today, new Set(), false);

    const [stored, reward] = await Promise.all([
        prisma.storyFestivalDay.findMany({ where: { groupId, festival: slug, met: true }, select: { day: true } }),
        prisma.storyFestivalReward.findUnique({ where: { groupId_festival: { groupId, festival: slug } }, select: { groupId: true } }),
    ]);
    const met = new Set(stored.map((r) => iso(r.day)));
    if (reward) return festivalView(festival, today, met, true);

    const todo = daysToCount(festival, today).filter((d) => !met.has(d));
    if (todo.length) {
        const dates = todo.map(date);
        const members = await prisma.friendGroupMember.findMany({ where: { groupId }, select: { playerId: true, joinedAt: true } });
        const ids = members.map((m) => m.playerId);
        const [challenges, gameDays, doneDays] = await Promise.all([
            prisma.dailyChallenge.findMany({ where: { day: { in: dates } }, select: { day: true, gameSlug: true } }),
            ids.length
                ? prisma.playerGameDay.findMany({
                      where: { playerId: { in: ids }, day: { in: dates }, OR: [{ rounds: { gt: 0 } }, { playMs: { gt: 0 } }] },
                      select: { playerId: true, day: true, gameSlug: true },
                  })
                : Promise.resolve([]),
            ids.length
                ? prisma.playerDay.findMany({ where: { playerId: { in: ids }, day: { in: dates }, challengeDoneAt: { not: null } }, select: { playerId: true, day: true } })
                : Promise.resolve([]),
        ]);
        const gameOf = new Map(challenges.map((c) => [iso(c.day), c.gameSlug]));
        const played = new Map<string, Set<string>>(todo.map((d) => [d, new Set<string>()]));
        for (const r of gameDays) {
            const day = iso(r.day);
            if (gameOf.get(day) === r.gameSlug) played.get(day)?.add(r.playerId);
        }
        for (const r of doneDays) played.get(iso(r.day))?.add(r.playerId);

        const writes = todo.map((day) => {
            const c = countDay(day, members, played.get(day) ?? new Set());
            if (c.met) met.add(day);
            // The trigger keeps a met day met if two members refresh at once.
            return prisma.$executeRaw`
                INSERT INTO "StoryFestivalDay" ("groupId", "festival", "day", "players", "members", "met", "updatedAt")
                VALUES (${groupId}::uuid, ${slug}, ${date(day)}::date, ${c.players}, ${c.members}, ${c.met}, now())
                ON CONFLICT ("groupId", "festival", "day") DO UPDATE
                SET "players" = EXCLUDED."players", "members" = EXCLUDED."members", "met" = EXCLUDED."met", "updatedAt" = now()`;
        });
        await prisma.$transaction(writes);
    }

    let rewarded = false;
    if (met.size >= festival.goalDays) {
        await prisma.$transaction([
            prisma.$executeRaw`
                INSERT INTO "StoryFestivalReward" ("groupId", "festival", "metDays", "lanternUntil")
                VALUES (${groupId}::uuid, ${slug}, ${met.size}, ${date(festival.lanternUntil)}::date)
                ON CONFLICT ("groupId", "festival") DO NOTHING`,
            prisma.$executeRaw`
                INSERT INTO "StoryBadge" ("playerId", "badge", "groupId")
                SELECT "playerId", ${festival.badge}, "groupId" FROM "FriendGroupMember" WHERE "groupId" = ${groupId}::uuid
                ON CONFLICT ("playerId", "badge") DO NOTHING`,
        ]);
        rewarded = true;
    }
    return festivalView(festival, today, met, rewarded);
}

export interface TetGroupGoal {
    groupId: string;
    name: string;
    kind: GroupKind;
    view: TetGoalView;
}

/** The Tết goal of every group of the player (groups are at most a handful). */
export async function myTetGoals(playerId: string, today: string = vnDay()): Promise<{ event: { slug: string; start: string; end: string }; groups: TetGroupGoal[] }> {
    const festival = TET_2027_GROUP;
    const memberships = await prisma.friendGroupMember.findMany({
        where: { playerId },
        orderBy: { joinedAt: 'asc' },
        select: { group: { select: { id: true, name: true, kind: true } } },
    });
    const groups: TetGroupGoal[] = [];
    for (const { group } of memberships) {
        groups.push({ groupId: group.id, name: group.name, kind: group.kind === 'FAMILY' ? 'FAMILY' : 'FRIENDS', view: await refreshFestival(group.id, festival, today) });
    }
    return { event: { slug: festival.event.slug, start: festival.event.start, end: festival.event.end }, groups };
}

/** Group badges the player keeps (e.g. tet2027_group), newest first. */
export async function storyBadges(playerId: string): Promise<Array<{ badge: string; earnedAt: string }>> {
    const rows = await prisma.storyBadge.findMany({ where: { playerId }, orderBy: { earnedAt: 'desc' }, select: { badge: true, earnedAt: true } });
    return rows.map((r) => ({ badge: r.badge, earnedAt: r.earnedAt.toISOString() }));
}

// ── T1 · chapters ────────────────────────────────────────────────────────

export interface ChapterListItem {
    n: number;
    /** Journey stage that opens it. */
    stage: number;
    unlocked: boolean;
    read: boolean;
    title: string;
    titleEn: string;
    arc: string;
    arcEn: string;
}

export interface StorySummary {
    groupId: string;
    name: string;
    kind: GroupKind;
    /** Stages the ship has completed (0..10); it is on stage done + 1. */
    done: number;
    chapters: ChapterListItem[];
    /** Newest opened chapter. */
    latest: ChapterListItem | null;
    /** The newest opened chapter has not been read yet. */
    unread: boolean;
    /** Stage that opens the next chapter, null when every written chapter is open. */
    nextStage: number | null;
    /** The festival goal while it is announced or live; null otherwise. */
    tet: TetGoalView | null;
    /** Lanterns hang on the planet today. */
    lanterns: boolean;
}

export async function storySummary(groupId: string, playerId: string, today: string = vnDay()): Promise<StorySummary> {
    const group = await memberGroup(groupId, playerId);
    const [reads, tet] = await Promise.all([
        prisma.storyChapterRead.findMany({ where: { groupId, playerId }, select: { chapter: true } }),
        refreshFestival(groupId, TET_2027_GROUP, today),
    ]);
    const read = new Set(reads.map((r) => r.chapter));
    const chapters = STORY_CHAPTERS.map(
        (c): ChapterListItem => ({
            n: c.n,
            stage: c.stage,
            unlocked: isUnlocked(c, group.done),
            read: read.has(c.n),
            title: c.title,
            titleEn: c.titleEn,
            arc: c.arc,
            arcEn: c.arcEn,
        })
    );
    const latestN = latestChapter(group.done)?.n;
    const latest = chapters.find((c) => c.n === latestN) ?? null;
    return {
        groupId: group.id,
        name: group.name,
        kind: group.kind,
        done: group.done,
        chapters,
        latest,
        unread: Boolean(latest && !latest.read),
        nextStage: nextLockedChapter(group.done)?.stage ?? null,
        tet: festivalShown(TET_2027_GROUP, today) || tet.lanterns ? tet : null,
        lanterns: tet.lanterns,
    };
}

export interface ChapterRead {
    groupId: string;
    name: string;
    kind: GroupKind;
    /** Stages the ship has completed. */
    done: number;
    unlocked: boolean;
    n: number;
    /** Stage that opens this chapter. */
    unlockStage: number;
    arc: string;
    arcEn: string;
    title: string;
    titleEn: string;
    /** Null while the chapter is closed: its text is not sent. */
    summaryEn: string | null;
    lines: string[] | null;
    closing: string | null;
    prev: number | null;
    next: number | null;
    /** Today's challenge game; null sends the player to /daily. */
    todayGame: { id: string; title: string } | null;
}

/** One chapter for a member; marks it read when it is open. */
export async function readChapter(groupId: string, playerId: string, n: number, today: string = vnDay()): Promise<ChapterRead> {
    const group = await memberGroup(groupId, playerId);
    const chapter: StoryChapter | null = findChapter(n);
    if (!chapter) throw new StoryError('story.no_chapter', 404);
    const unlocked = isUnlocked(chapter, group.done);

    let todayGame: ChapterRead['todayGame'] = null;
    if (unlocked) {
        const [challenge] = await Promise.all([
            prisma.dailyChallenge.findUnique({ where: { day: date(today) }, select: { gameSlug: true } }),
            prisma.$executeRaw`
                INSERT INTO "StoryChapterRead" ("playerId", "groupId", "chapter") VALUES (${playerId}::uuid, ${groupId}::uuid, ${n})
                ON CONFLICT DO NOTHING`,
        ]);
        if (challenge) {
            const game = (await gameLookup()).get(challenge.gameSlug);
            if (game) todayGame = { id: game.id, title: game.title };
        }
    }
    const idx = STORY_CHAPTERS.findIndex((c) => c.n === n);
    const fill = (text: string) => fillGroup(text, group.name);
    return {
        groupId: group.id,
        name: group.name,
        kind: group.kind,
        done: group.done,
        unlocked,
        n,
        unlockStage: chapter.stage,
        arc: chapter.arc,
        arcEn: chapter.arcEn,
        title: chapter.title,
        titleEn: chapter.titleEn,
        summaryEn: unlocked ? fill(chapter.summaryEn) : null,
        lines: unlocked ? chapter.lines.map(fill) : null,
        closing: unlocked ? fill(chapter.closing) : null,
        prev: idx > 0 ? STORY_CHAPTERS[idx - 1].n : null,
        next: idx >= 0 && idx < STORY_CHAPTERS.length - 1 ? STORY_CHAPTERS[idx + 1].n : null,
        todayGame,
    };
}
