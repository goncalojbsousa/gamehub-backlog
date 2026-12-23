/**
 * Sample answers of the group APIs, for screenshots of /friends/[id], /family/[id] and the
 * workshop without a database (tools/screens/group-shots.cjs). Built from the same pure
 * functions the server uses, so the shapes stay true:
 *   node --import tsx tools/screens/group-fixtures.ts > /tmp/fixtures.json
 * Every name and number here is made up.
 */

import { STORY_CHAPTERS } from '@/src/data/story/chapters';
import { isUnlocked, latestChapter, nextLockedChapter } from '@/src/lib/story/chapters';
import { shipPlace } from '@/src/lib/journey/ship-position';
import { publicEvents } from '@/src/lib/astro/challenge';
import { announced, eventsAround } from '@/src/lib/astro/events';
import { seasonalDecorOn, vnDayOf } from '@/src/lib/friends/seasonal-decor';
import { decorationsUpTo } from '@/src/lib/friends/planet-rewards';
import { stageOf } from '@/src/lib/journey/stages';
import { emptyWorld } from '@/src/lib/planet/workshop';

export const GROUP = '11111111-2222-4333-8444-555555555555';
const now = new Date();
const today = vnDayOf(now);
const done = 1;
const members = 4;

function board(kind: 'FRIENDS' | 'FAMILY') {
    const names = kind === 'FAMILY' ? ['Bố Minh', 'Mẹ Lan', 'Bé Na', 'Bé Bin'] : ['Khánh', 'Linh', 'Tuấn Anh', 'Mai'];
    const given = [320, 260, 140, 60];
    const rows = names.map((nickname, i) => ({
        nickname,
        email: kind === 'FAMILY' ? `${['minh', 'lan', 'na', 'bin'][i]}@example.com` : null,
        me: i === 0,
        role: i === 0 ? 'OWNER' : i === 1 ? 'DEPUTY' : 'MEMBER',
        paused: false,
        weekXp: given[i] + 40,
        given: given[i],
        streak: [6, 4, 2, 0][i] || null,
        pinned: i === 1 ? { gameSlug: 'snow-duel', title: 'Đấu pháo tuyết', score: 1840 } : null,
    }));
    const week = { start: today, xp: 780, goal: 1200, reached: false, daysLeft: 3 };
    return {
        id: GROUP,
        name: kind === 'FAMILY' ? 'Nhà mình' : 'Biệt đội Sao Băng',
        kind,
        weekStart: today,
        rows,
        invite: { id: 'inv1', code: 'K7M2QX', uses: 2, maxUses: 10, expiresAt: new Date(now.getTime() + 5 * 86_400_000).toISOString(), canRevoke: true },
        planet: {
            level: 3,
            pos: null,
            sign: null,
            theme: 'earth',
            week,
            place: shipPlace(done + 1, now),
            xp: 2380,
            themeChosen: false,
            unlocked: [],
            decorations: decorationsUpTo(3),
            seasonal: seasonalDecorOn(today),
            onMap: kind === 'FRIENDS',
            greeting: null,
            born: today,
            canMove: false,
            moveUntil: null,
            contributors: rows.map((r) => ({ nickname: r.nickname, me: r.me, xp: r.given })),
            streak: {
                days: 5,
                keptToday: false,
                need: 2,
                playedToday: 1,
                restUsed: false,
                whoPlayed: rows.map((r, i) => ({ nickname: r.nickname, me: r.me, played: i === 0 })),
            },
            lastLevelUp: null,
            members: rows.map((r, i) => ({ playerId: `p${i}`, nickname: r.nickname, role: r.role, me: r.me })),
        },
    };
}

const target = stageOf(done + 1).perPerson * members;
const journey = (kind: 'FRIENDS' | 'FAMILY') => ({
    ship: { kind: 'GROUP', groupId: GROUP, name: board(kind).name, family: kind === 'FAMILY', members },
    xp: 2380,
    done,
    current: done + 1,
    have: Math.round(target * 0.42),
    target,
    percent: 42,
    waiting: false,
    expected: null,
    stamps: [{ id: 1, stage: 1, completedAt: new Date(now.getTime() - 9 * 86_400_000).toISOString() }],
    moments: [],
});

const world = {
    group: { id: GROUP, name: 'Biệt đội Sao Băng' },
    role: 'member',
    progress: { xp: 2380, target: stageOf(1).perPerson * members, peak: 100, done: true },
    members,
    world: { ...emptyWorld(), peak: 100 },
    rev: 3,
};

const chapters = STORY_CHAPTERS.map((c) => ({
    n: c.n,
    stage: c.stage,
    unlocked: isUnlocked(c, done),
    read: false,
    title: c.title,
    titleEn: c.titleEn,
    arc: c.arc,
    arcEn: c.arcEn,
}));
const latestN = latestChapter(done)?.n;
const latest = chapters.find((c) => c.n === latestN) ?? null;
const story = (kind: 'FRIENDS' | 'FAMILY') => ({
    groupId: GROUP,
    name: board(kind).name,
    kind,
    done,
    chapters,
    latest,
    unread: Boolean(latest),
    nextStage: nextLockedChapter(done)?.stage ?? null,
    tet: null,
    lanterns: false,
});

const log = {
    lines: [
        { at: new Date(now.getTime() - 3_600_000).toISOString(), nickname: 'Linh', action: 'GREETING', detail: 'Chào cả nhà!' },
        { at: new Date(now.getTime() - 86_400_000).toISOString(), nickname: 'Khánh', action: 'MAP_ON', detail: '' },
    ],
};

const family = {
    owner: true,
    guardian: true,
    members: [
        { playerId: 'p0', nickname: 'Bố Minh', email: 'minh@example.com', me: true, guardian: true, child: false, guided: false, dailyMinutes: null, canBeGuardian: false, time: null },
        { playerId: 'p1', nickname: 'Mẹ Lan', email: 'lan@example.com', me: false, guardian: true, child: false, guided: false, dailyMinutes: null, canBeGuardian: false, time: null },
        {
            playerId: 'p2',
            nickname: 'Bé Na',
            email: null,
            me: false,
            guardian: false,
            child: true,
            guided: true,
            dailyMinutes: 60,
            canBeGuardian: false,
            time: {
                todayMs: 34 * 60_000,
                games: [
                    { gameSlug: 'snow-duel', title: 'Đấu pháo tuyết', ms: 21 * 60_000 },
                    { gameSlug: 'block-garden', title: 'Vườn khối', ms: 13 * 60_000 },
                ],
                week: Array.from({ length: 7 }, (_, i) => ({ day: new Date(now.getTime() - (6 - i) * 86_400_000).toISOString().slice(0, 10), ms: [20, 45, 0, 30, 55, 40, 34][i] * 60_000 })),
            },
        },
        { playerId: 'p3', nickname: 'Bé Bin', email: null, me: false, guardian: false, child: true, guided: false, dailyMinutes: null, canBeGuardian: false, time: null },
    ],
    gifts: [],
};

const groups = (kind: 'FRIENDS' | 'FAMILY') => {
    const b = board(kind);
    return { groups: [{ id: GROUP, name: b.name, kind, members, role: 'OWNER', planet: { level: 3, pos: null, sign: null, theme: 'earth', week: b.planet.week, place: b.planet.place } }] };
};

const astro = { events: publicEvents(announced(eventsAround(now), now), now).slice(0, 6), boostToday: null, moments: 2, rightGuesses: 1, serverNow: now.toISOString() };

process.stdout.write(
    JSON.stringify({
        GROUP,
        FRIENDS: { board: board('FRIENDS'), journey: journey('FRIENDS'), story: story('FRIENDS'), groups: groups('FRIENDS') },
        FAMILY: { board: board('FAMILY'), journey: journey('FAMILY'), story: story('FAMILY'), groups: groups('FAMILY') },
        world,
        log,
        family,
        astro,
    }),
);
