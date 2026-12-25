/**
 * Hộ chiếu Game9K, server side (docs/nghiep-vu/136-ho-chieu-game9k.md).
 *
 * No auth imports: routes resolve the player and pass it in. Every number is worked out again from
 * the synced tables and stops at the end of the passport's year (Vietnam time), so an old passport
 * reads the same in later years. Nothing is written except a post into a group, which only the
 * holder's own tap makes.
 *
 * Who sees one:
 *  - the holder, always;
 *  - members of a group it was posted in. Under 18: family groups only (N10, tài liệu 48 Q2);
 *  - anyone with a link the holder made: only an adult who gave a birth year can make one, and the
 *    age is checked again each time it is opened.
 */

import { prisma } from '@/src/lib/prisma';
import { chosenUsername } from '@/src/lib/auth/public-username';
import { gameLookup } from '@/src/lib/catalog/studio';
import { cardImageUrl } from '@/src/data/playcombo';
import { minAge } from '@/src/data/age-ratings';
import { HOME_EXCLUDED } from '@/src/lib/shelves/home-excluded';
import { SNOW_PLOW_GAME, ITEMS } from '@/src/lib/chip-items/catalog';
import { EMPTY_FACTS, LOADOUT_EVENT, chipLayers, cleanLoadout, ownedIds, type ItemFacts } from '@/src/lib/chip-items/unlock';
import { asksDone } from '@/src/lib/chip/asks';
import { SEASONAL_EVENTS } from '@/src/lib/events/seasonal';
import { FriendsError } from '@/src/lib/friends/server';
import { levelForXp } from '@/src/lib/gamification/rules';
import { plan, viewJourney } from '@/src/lib/journey/stages';
import { SEASON_START, doneCount } from '@/src/lib/love-season/campaign';
import { chaptersOfPlayer } from '@/src/lib/love-season/server';
import { DAILY_CAP } from '@/src/lib/planet/progress';
import { isMinor, safeAge } from '@/src/lib/player/age';
import { vnDay } from '@/src/lib/player/ids';
import { longestRun, passportOpen, type GroupPassportPost, type PassportGroup, type PublicBlock, type YearPassport } from './window';

const TOP_GAMES = 3;
const asDate = (day: string) => new Date(`${day}T00:00:00.000Z`);
const dayOf = (d: Date) => d.toISOString().slice(0, 10);

const fail = (code: string, status: number): never => {
    throw new FriendsError(code, status);
};

/** The player and every guest merged into the same account. */
async function idsOf(playerId: string): Promise<string[]> {
    const p = await prisma.player.findUnique({ where: { id: playerId }, select: { userId: true } });
    if (!p?.userId) return [playerId];
    const rows = await prisma.player.findMany({ where: { userId: p.userId }, select: { id: true } });
    return [...new Set([playerId, ...rows.map((r) => r.id)])];
}

/** Stages done by the end of the year on the player's own ship and on the ships of their groups (since they joined). */
async function journeyAt(playerId: string, end: Date) {
    const [xpRows, own, memberships] = await Promise.all([
        prisma.$queryRaw<{ xp: bigint | number | null }[]>`
            SELECT COALESCE(SUM(LEAST(${DAILY_CAP}::int, d.xp)), 0) AS xp
              FROM (SELECT SUM("xp") AS xp FROM "XpLedgerEntry"
                     WHERE "playerId" = ${playerId}::uuid AND "xp" > 0 AND "createdAt" < ${end}
                     GROUP BY (("createdAt" AT TIME ZONE 'UTC') + INTERVAL '7 hours')::date) d`,
        prisma.journeyStage.findMany({
            where: { playerId, startedAt: { lt: end } },
            orderBy: { stage: 'asc' },
            select: { stage: true, xpAtStart: true, startedAt: true, completedAt: true, target: true, memberCount: true },
        }),
        prisma.friendGroupMember.findMany({ where: { playerId }, select: { groupId: true, joinedAt: true } }),
    ]);
    const xp = Number(xpRows[0]?.xp ?? 0);
    const rows = own.map((r) => (r.completedAt && r.completedAt >= end ? { ...r, completedAt: null, target: null, memberCount: null } : r));
    // The stage rows are written when the Journey page opens: count what the XP had already reached by then.
    const planets = new Set(rows.filter((r) => r.completedAt).map((r) => r.stage));
    for (const step of plan('PLAYER', xp, 1, rows)) if (step.kind === 'complete') planets.add(step.stage);
    const percent = planets.size ? 0 : viewJourney('PLAYER', xp, 1, rows).percent;
    if (memberships.length) {
        const joined = new Map(memberships.map((m) => [m.groupId, m.joinedAt]));
        const group = await prisma.journeyStage.findMany({
            where: { groupId: { in: [...joined.keys()] }, completedAt: { lt: end } },
            select: { stage: true, groupId: true, completedAt: true },
        });
        for (const r of group) if (r.completedAt && r.completedAt >= joined.get(r.groupId!)!) planets.add(r.stage);
    }
    return { planets: [...planets].sort((a, b) => a - b), percent };
}

/** The passport of one year. `viewerAge`: the reader's age when it is not the holder; games above it are left out. */
export async function yearPassport(playerId: string, year: number, viewerAge: number | null = null, now: Date = new Date()): Promise<YearPassport> {
    const ids = await idsOf(playerId);
    const mine = { playerId: { in: ids } };
    const from = `${year}-01-01`;
    const to = `${year}-12-31`;
    const end = new Date(`${year + 1}-01-01T00:00:00+07:00`);
    const start = new Date(`${from}T00:00:00+07:00`);

    const [perGame, days, progress, xp, records, gamesEver, bestsEver, plowRounds, journey, chapters, worn, games, curation] = await Promise.all([
        prisma.playerGameDay.groupBy({
            by: ['gameSlug'],
            where: { ...mine, day: { gte: asDate(from), lte: asDate(to) } },
            _sum: { rounds: true, playMs: true },
            _max: { bestScore: true },
            _min: { bestScore: true },
        }),
        prisma.playerDay.findMany({ where: mine, select: { day: true, rounds: true, challengeDoneAt: true } }),
        prisma.playerProgress.findMany({ where: mine, select: { longestStreak: true } }),
        prisma.xpLedgerEntry.aggregate({ where: { ...mine, createdAt: { lt: end } }, _sum: { xp: true } }),
        prisma.xpLedgerEntry.count({ where: { ...mine, eventType: 'PERSONAL_BEST', createdAt: { gte: start, lt: end } } }),
        prisma.playerGameStat.findMany({ where: { ...mine, firstPlayedAt: { lt: end } }, distinct: ['gameSlug'], select: { gameSlug: true } }),
        prisma.xpLedgerEntry.count({ where: { ...mine, eventType: 'PERSONAL_BEST', createdAt: { lt: end } } }),
        prisma.playerGameDay.aggregate({ where: { ...mine, gameSlug: SNOW_PLOW_GAME, day: { lte: asDate(to) } }, _sum: { rounds: true } }),
        journeyAt(playerId, end),
        SEASON_START <= to ? chaptersOfPlayer(playerId).then(doneCount) : Promise.resolve(0),
        prisma.trackEvent.findFirst({ where: { ...mine, name: LOADOUT_EVENT }, orderBy: { occurredAt: 'desc' }, select: { props: true } }),
        gameLookup(),
        prisma.gameCuration.findMany({ select: { gameSlug: true, scoreOrder: true, shelf: true, ageRating: true } }),
    ]);

    const active = days.filter((d) => d.rounds > 0 || d.challengeDoneAt).map((d) => dayOf(d.day));
    const inYear = (day: string) => day >= from && day <= to;
    const challenge = new Set(days.filter((d) => d.challengeDoneAt).map((d) => dayOf(d.day)).filter((d) => d <= to));
    // A streak kept from before the day table existed (December 2026) is longer than any run of days in it.
    const kept = Math.max(0, ...progress.map((p) => p.longestStreak));
    const longestStreak = Math.max(longestRun(active.filter(inYear)), year === 2026 && kept > longestRun(active) ? kept : 0);

    const rules = new Map(curation.map((c) => [c.gameSlug, c]));
    const topGames = [...perGame]
        .sort((a, b) => Number(b._sum.playMs ?? 0) - Number(a._sum.playMs ?? 0) || (b._sum.rounds ?? 0) - (a._sum.rounds ?? 0) || a.gameSlug.localeCompare(b.gameSlug))
        .flatMap((g) => {
            const game = games.get(g.gameSlug);
            const rule = rules.get(g.gameSlug);
            // Only games that can be played today and may be promoted (luật A2: no dice games on show).
            if (!game || !(g._sum.rounds ?? 0) || HOME_EXCLUDED.has(g.gameSlug) || rule?.shelf === 'HIDDEN' || rule?.shelf === 'REMOVED') return [];
            if (viewerAge !== null && minAge(game, rule?.ageRating) > viewerAge) return [];
            const best = rule?.scoreOrder === 'ASC' ? g._min.bestScore : g._max.bestScore;
            return [{ slug: g.gameSlug, title: game.title, image: cardImageUrl(game.image, 400), rounds: g._sum.rounds ?? 0, best: best === null ? null : Number(best) }];
        })
        .slice(0, TOP_GAMES);

    const level = levelForXp(xp._sum.xp ?? 0);
    const seasons: Record<string, number> = { loveSeasonChapters: chapters };
    for (const e of SEASONAL_EVENTS) seasons[`${e.badge}Days`] = [...challenge].filter((d) => d >= e.start && d <= e.end).length;
    const today = vnDay(now);
    const facts: ItemFacts = {
        ...EMPTY_FACTS,
        level,
        stagesDone: Math.max(0, ...journey.planets),
        stagePercent: journey.percent,
        longestStreak: Math.max(kept && today <= to ? kept : 0, longestStreak, longestRun(active.filter((d) => d <= to))),
        gamesPlayed: gamesEver.length,
        personalBests: bestsEver,
        asksDone: asksDone(challenge.size, journey.planets.length, journey.percent),
        gameRounds: { [SNOW_PLOW_GAME]: plowRounds._sum.rounds ?? 0 },
        seasons,
        today: today < to ? today : to,
    };
    const owned = ownedIds(facts);
    const wearing = cleanLoadout(worn?.props, owned);
    const have = ITEMS.filter((i) => owned.has(i.id));

    return {
        year,
        level,
        rounds: perGame.reduce((n, g) => n + (g._sum.rounds ?? 0), 0),
        gamesPlayed: perGame.filter((g) => (g._sum.rounds ?? 0) > 0).length,
        daysPlayed: new Set(active.filter(inYear)).size,
        records,
        topGames,
        planets: journey.planets,
        challengeDays: [...challenge].filter(inYear).length,
        longestStreak,
        postcards: [],
        garage: {
            chip: chipLayers(wearing),
            vehicle: wearing.vehicle ?? '9kship',
            paint: wearing.paint,
            decal: wearing.decal,
            parts: have.filter((i) => i.kind === 'shipPart' && (i.stage ?? 1) >= 2).map((i) => i.id),
            hullBuilt: have.filter((i) => i.kind === 'shipPart' && i.stage === 1).length,
            shelf: have.filter((i) => i.kind === 'display').map((i) => i.id),
            owned: have.length,
            total: ITEMS.length,
        },
    };
}

interface Holder {
    username: string | null;
    name: string | null;
    birthYear: number | null;
    isBanned: boolean;
    isProfilePublic: boolean;
}

async function holderOf(playerId: string): Promise<Holder | null> {
    const p = await prisma.player.findUnique({
        where: { id: playerId },
        select: { user: { select: { username: true, name: true, birthYear: true, isBanned: true, isProfilePublic: true } } },
    });
    return p?.user ?? null;
}

/** Why this person's passport may not leave their groups, or null when it may. Unknown age counts as a child's. */
export function publicBlockOf(user: Pick<Holder, 'birthYear'> | null, year?: number): PublicBlock | null {
    if (!user) return 'sign_in';
    if (user.birthYear === null) return 'birth_year';
    return isMinor(user.birthYear, year) ? 'minor' : null;
}

/** The name strangers may read: self-chosen, and only once the person made their profile public. Hidden by default. */
export function passportName(user: Holder | null): string | null {
    return user && user.isProfilePublic && publicBlockOf(user) === null ? chosenUsername(user) : null;
}

export async function passportAccess(playerId: string): Promise<{ name: string | null; publicBlock: PublicBlock | null }> {
    const user = await holderOf(playerId);
    return { name: passportName(user), publicBlock: publicBlockOf(user) };
}

/** May this player make a public link for that year? (createShareLink, kind PASSPORT) */
export async function shareablePassport(playerId: string, year: number, now: Date = new Date()): Promise<boolean> {
    return passportOpen(year, now) && (await passportAccess(playerId)).publicBlock === null;
}

/** The passport behind a public link, or null when the link is unknown or its maker may no longer share. */
export async function passportForShare(code: string): Promise<{ passport: YearPassport; name: string | null } | null> {
    const link = await prisma.shareLink.findUnique({ where: { code }, select: { kind: true, score: true, creatorPlayerId: true } });
    if (!link || link.kind !== 'PASSPORT' || link.score === null) return null;
    const user = await holderOf(link.creatorPlayerId);
    if (!user || user.isBanned || publicBlockOf(user) !== null) return null;
    // A reader whose age is unknown: nothing rated 16 or 18.
    return { passport: await yearPassport(link.creatorPlayerId, Number(link.score), 12), name: passportName(user) };
}

// ─── Groups ─────────────────────────────────────────────────────────────────────

const mayPost = (user: Holder | null, kind: string) => {
    const block = publicBlockOf(user);
    return block === null || (block === 'minor' && kind === 'FAMILY');
};

/** The holder's groups, whether they may post there, and what they already posted. */
export async function passportGroups(playerId: string, year: number): Promise<{ groups: PassportGroup[]; publicBlock: PublicBlock | null }> {
    const [user, rows] = await Promise.all([
        holderOf(playerId),
        prisma.friendGroupMember.findMany({
            where: { playerId },
            orderBy: { joinedAt: 'asc' },
            select: { passports: { where: { year }, select: { id: true } }, group: { select: { id: true, name: true, kind: true, _count: { select: { members: true } } } } },
        }),
    ]);
    return {
        publicBlock: publicBlockOf(user),
        groups: rows.map(({ group, passports }) => ({
            id: group.id,
            name: group.name,
            kind: group.kind === 'FAMILY' ? 'FAMILY' : 'FRIENDS',
            members: group._count.members,
            canPost: mayPost(user, group.kind),
            postId: passports[0]?.id ?? null,
        })),
    };
}

/** Post the passport into one group. Only ever called from the holder's own tap; twice is once. */
export async function postPassport(playerId: string, groupId: string, year: number, now: Date = new Date()): Promise<{ id: string }> {
    if (!passportOpen(year, now)) fail('passport.closed', 404);
    const [user, member] = await Promise.all([
        holderOf(playerId),
        prisma.friendGroupMember.findUnique({ where: { groupId_playerId: { groupId, playerId } }, select: { group: { select: { kind: true } } } }),
    ]);
    if (!member) fail('friends.not_member', 404);
    if (publicBlockOf(user) === 'birth_year') fail('passport.birth_year', 403);
    if (!mayPost(user, member!.group.kind)) fail('passport.family_only', 403);
    return prisma.groupPassport.upsert({
        where: { groupId_playerId_year: { groupId, playerId, year } },
        create: { groupId, playerId, year },
        update: {},
        select: { id: true },
    });
}

async function reader(groupId: string, playerId: string) {
    const m = await prisma.friendGroupMember.findUnique({
        where: { groupId_playerId: { groupId, playerId } },
        select: { role: true, group: { select: { kind: true, name: true } }, player: { select: { user: { select: { birthYear: true } } } } },
    });
    if (!m) fail('friends.not_member', 404);
    const birthYear = m!.player.user?.birthYear ?? null;
    return { editor: m!.role === 'OWNER' || m!.role === 'DEPUTY', group: m!.group, age: birthYear === null ? 12 : Math.max(0, safeAge(birthYear)) };
}

const POST = {
    id: true,
    year: true,
    playerId: true,
    member: { select: { nickname: true, player: { select: { user: { select: { username: true, name: true, birthYear: true, isBanned: true, isProfilePublic: true } } } } } },
} as const;

/** Passports posted in a group, for its members only. */
export async function groupPassports(playerId: string, groupId: string): Promise<GroupPassportPost[]> {
    const me = await reader(groupId, playerId);
    const rows = await prisma.groupPassport.findMany({ where: { groupId }, orderBy: [{ year: 'desc' }, { createdAt: 'desc' }], take: 60, select: POST });
    return rows
        .filter((r) => mayPost(r.member.player.user, me.group.kind))
        .map((r) => ({ id: r.id, year: r.year, nickname: r.member.nickname, mine: r.playerId === playerId, canRemove: r.playerId === playerId || me.editor }));
}

/** One posted passport, with the holder's nickname in that group. A stranger gets the same answer as for no post. */
export async function openGroupPassport(playerId: string, groupId: string, id: string): Promise<{ passport: YearPassport; name: string; group: string; kind: 'FRIENDS' | 'FAMILY' }> {
    const me = await reader(groupId, playerId);
    const row = await prisma.groupPassport.findFirst({ where: { id, groupId }, select: POST });
    if (!row || !mayPost(row.member.player.user, me.group.kind)) fail('passport.missing', 404);
    const own = row!.playerId === playerId;
    return {
        passport: await yearPassport(row!.playerId, row!.year, own ? null : me.age),
        name: row!.member.nickname,
        group: me.group.name,
        kind: me.group.kind === 'FAMILY' ? 'FAMILY' : 'FRIENDS',
    };
}

/** Take a passport out of a group: its holder, or the group's owner or a deputy. */
export async function removeGroupPassport(playerId: string, groupId: string, id: string): Promise<void> {
    const me = await reader(groupId, playerId);
    const row = await prisma.groupPassport.findFirst({ where: { id, groupId }, select: { playerId: true } });
    if (!row) return;
    if (row.playerId !== playerId && !me.editor) fail('passport.forbidden', 403);
    await prisma.groupPassport.deleteMany({ where: { id, groupId } });
}
