/**
 * "Top 10 nhà mình" (docs/nghiep-vu/79-the-chip-va-top-10-nha-minh.md): the games one of the player's
 * groups played most in the last seven Vietnam days. Only a member gets it, and membership is read
 * again on every request.
 *
 * What it says about people: nothing by name, no time, no count. A member who paused sharing is left
 * out; in a family group so is a member under 18 who has not turned "guided" on, because until then
 * nobody there may see what they play (family.ts). At least two members must have played, or the list
 * would simply be one person's.
 *
 * No table of its own: "PlayerGameDay" is read through its primary key (playerId, day, gameSlug).
 */
import { RETIRED_OWN_GAMES } from '@/src/data/own-games';
import { minAge } from '@/src/data/age-ratings';
import { isRemovedGame, type PlayComboGame } from '@/src/data/playcombo';
import { gameLookup, type GameLookup } from '@/src/lib/catalog/studio';
import { blockedForMinors } from '@/src/lib/catalog/minor-blocked';
import { isMinor } from '@/src/lib/player/age';
import { vnDay } from '@/src/lib/player/ids';
import { prisma } from '@/src/lib/prisma';
import { ageRatings, hiddenSlugs } from '@/src/lib/shelves/hidden';
import { HOME_EXCLUDED, trim } from '@/src/lib/shelves/lobby';
import { shelfAge } from '@/src/lib/shelves/updated-for-you';

export const TOP_SIZE = 10;
/** Owner 22/12/2026: a group with fewer games than this has no shelf. */
export const TOP_MIN_GAMES = 3;
export const TOP_MIN_PLAYERS = 2;
const DAYS = 7;
const CACHE_MS = 60_000;

/** One member's play of one game in the window. */
export interface MemberPlay {
    playerId: string;
    gameSlug: string;
    playMs: number;
    rounds: number;
    kind: string;
    guided: boolean;
    birthYear: number | null;
}

/** Slugs, most played first; empty when fewer than two members may be counted. */
export function rankGroupGames(plays: readonly MemberPlay[]): string[] {
    const counted = plays.filter((p) => p.playMs > 0 || p.rounds > 0).filter((p) => p.kind !== 'FAMILY' || p.guided || !isMinor(p.birthYear));
    if (new Set(counted.map((p) => p.playerId)).size < TOP_MIN_PLAYERS) return [];
    const sum = new Map<string, { ms: number; rounds: number }>();
    for (const p of counted) {
        const s = sum.get(p.gameSlug) ?? { ms: 0, rounds: 0 };
        sum.set(p.gameSlug, { ms: s.ms + p.playMs, rounds: s.rounds + p.rounds });
    }
    return [...sum].sort((a, b) => b[1].ms - a[1].ms || b[1].rounds - a[1].rounds || a[0].localeCompare(b[0])).map(([slug]) => slug);
}

/** Luck machines never reach the shelf, whatever the catalogue still holds (rule A1). */
const LUCK = /chinko|roulette|coin ?(toss|flip)|casino|slot machine|jackpot|plinko/i;

/** The games of the list this viewer may see: on the site, right for their age, no gambling, no dice. */
export function visibleTop(slugs: readonly string[], birthYear: number | null, at: { games: Pick<GameLookup, 'get'>; hidden: readonly string[]; ratings: Record<string, string> }): PlayComboGame[] {
    const hidden = new Set(at.hidden);
    const allowed = shelfAge(birthYear);
    const minor = isMinor(birthYear);
    const out: PlayComboGame[] = [];
    for (const slug of slugs) {
        const g = at.games.get(slug);
        if (!g || hidden.has(slug) || HOME_EXCLUDED.has(slug) || RETIRED_OWN_GAMES.has(slug) || isRemovedGame(g) || LUCK.test(g.title)) continue;
        if (minAge(g, at.ratings[slug]) > allowed || (minor && blockedForMinors(g.url))) continue;
        out.push(trim({ id: g.id, title: g.title, url: g.url, image: g.image, category: g.category, description: '', ...(g.studio ? { studio: g.studio } : {}) }));
        if (out.length === TOP_SIZE) break;
    }
    return out;
}

/** The plays of a group's sharing members since a day, over every player of each member's account. */
export const GROUP_PLAYS_SQL = `
    SELECT m."playerId"::text AS "playerId", d."gameSlug", sum(d."playMs")::float8 AS "playMs", sum(d."rounds")::float8 AS "rounds",
           g."kind", m."guided", u."birthYear"
    FROM "FriendGroupMember" m
    JOIN "FriendGroup" g ON g."id" = m."groupId"
    JOIN "Player" mp ON mp."id" = m."playerId"
    LEFT JOIN "User" u ON u."id" = mp."userId"
    JOIN "Player" p ON p."id" = mp."id" OR p."userId" = mp."userId"
    JOIN "PlayerGameDay" d ON d."playerId" = p."id" AND d."day" >= $2::date
    WHERE m."groupId" = $1::uuid AND NOT m."sharePaused"
    GROUP BY m."playerId", d."gameSlug", g."kind", m."guided", u."birthYear"`;

// One minute in this server instance's memory, per group: a pause of sharing is felt at once, near enough.
const cache = new Map<string, { at: number; slugs: Promise<string[]> }>();

export function groupTopSlugs(groupId: string, now: Date = new Date()): Promise<string[]> {
    const hit = cache.get(groupId);
    if (hit && now.getTime() - hit.at < CACHE_MS) return hit.slugs;
    const since = vnDay(new Date(now.getTime() - (DAYS - 1) * 86_400_000));
    const slugs = prisma.$queryRawUnsafe<MemberPlay[]>(GROUP_PLAYS_SQL, groupId, since).then(rankGroupGames);
    if (cache.size >= 2_000) cache.delete(cache.keys().next().value as string);
    cache.set(groupId, { at: now.getTime(), slugs });
    slugs.catch(() => cache.delete(groupId));
    return slugs;
}

export interface GroupTop {
    group: { name: string; family: boolean };
    games: PlayComboGame[];
}

/** The shelf of one member: their family group first, then the others by joining date; null when none has enough. */
export async function topGamesFor(playerId: string, now: Date = new Date()): Promise<GroupTop | null> {
    const mine = await prisma.friendGroupMember.findMany({
        where: { playerId },
        orderBy: { joinedAt: 'asc' },
        select: { group: { select: { id: true, name: true, kind: true } }, player: { select: { user: { select: { birthYear: true } } } } },
    });
    if (!mine.length) return null;
    const birthYear = mine[0].player.user?.birthYear ?? null;
    const groups = mine.map((m) => m.group).sort((a, b) => Number(b.kind === 'FAMILY') - Number(a.kind === 'FAMILY'));
    const [games, hidden, ratings] = await Promise.all([gameLookup(), hiddenSlugs(), ageRatings()]);
    for (const g of groups) {
        const top = visibleTop(await groupTopSlugs(g.id, now), birthYear, { games, hidden, ratings });
        if (top.length >= TOP_MIN_GAMES) return { group: { name: g.name, family: g.kind === 'FAMILY' }, games: top };
    }
    return null;
}
