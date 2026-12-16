import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import {
    COORD_TRIES,
    ELEMENTS,
    SEASONS,
    ZODIAC,
    birthTheme,
    canMove,
    isValidPos,
    parsePos,
    planetSign,
    posText,
    randomPos,
    withFreshPos,
} from '../../src/lib/planet/coords';
import {
    DAILY_CAP,
    addDays,
    daysLeft,
    groupStreak,
    nextLevel,
    reachDay,
    streakNeed,
    tallyWeek,
    vnDayKey,
    vnDayStart,
    weekOf,
    weeklyGoal,
} from '../../src/lib/planet/progress';
import { DECORATIONS, decorationFor, decorationsUpTo, unlockedThemes } from '../../src/lib/friends/planet-rewards';
import { GROUP_THEMES, PLANET_THEMES } from '../../src/lib/planet/themes';
import { cleanGreeting } from '../../src/lib/friends/planet-text';

// ── Coordinates (N3) ──────────────────────────────────────────────────────

test('random coordinates stay in the cube and out of the centre', () => {
    let seed = 7;
    const rand = (n: number) => {
        seed = (seed * 1103515245 + 12345) % 2 ** 31;
        return seed % n;
    };
    for (let i = 0; i < 2000; i++) {
        const p = randomPos(rand);
        assert.ok(isValidPos(p), JSON.stringify(p));
    }
    // A generator that keeps landing in the centre is asked again, never accepted.
    const draws = [99, 99, 99, 0, 0, 0]; // (0, 0, 0) first, then (-99, -99, -99)
    let k = 0;
    assert.deepEqual(randomPos(() => draws[k++]), { x: -99, y: -99, z: -99 });
});

test('the centre, the edges and fractions are refused', () => {
    assert.equal(isValidPos({ x: 0, y: 0, z: 8 }), false);
    assert.equal(isValidPos({ x: 9, y: 0, z: 0 }), true);
    assert.equal(isValidPos({ x: 100, y: 0, z: 0 }), false);
    assert.equal(isValidPos({ x: 10.5, y: 0, z: 0 }), false);
    assert.equal(parsePos('12,-40,7')?.y, -40);
    assert.equal(parsePos('0,0,1'), null);
    assert.equal(parsePos('12,-40'), null);
    assert.equal(posText({ x: 12, y: -40, z: 7 }), '12,-40,7');
});

test('a taken point is drawn again, up to a limit; other errors go through', async () => {
    let calls = 0;
    const taken = Object.assign(new Error('unique'), { code: 'P2002' });
    const pos = await withFreshPos(
        (n) => n - 1,
        async () => {
            calls++;
            if (calls < 3) throw taken;
        },
    );
    assert.deepEqual(pos, { x: 99, y: 99, z: 99 });
    assert.equal(calls, 3);

    calls = 0;
    const none = await withFreshPos(
        (n) => n - 1,
        async () => {
            calls++;
            throw taken;
        },
    );
    assert.equal(none, null);
    assert.equal(calls, COORD_TRIES);

    await assert.rejects(withFreshPos((n) => n - 1, async () => Promise.reject(new Error('boom'))), /boom/);
});

test('the compass gives the zodiac sign: Tý North, Mão East, Ngọ South, Dậu West', () => {
    assert.equal(planetSign({ x: 0, y: 50, z: 0 }).zodiac, 'ty');
    assert.equal(planetSign({ x: 50, y: 0, z: 0 }).zodiac, 'mao');
    assert.equal(planetSign({ x: 0, y: -50, z: 0 }).zodiac, 'ngo');
    assert.equal(planetSign({ x: -50, y: 0, z: 0 }).zodiac, 'dau');
    assert.equal(planetSign({ x: 50, y: 50, z: 0 }).zodiac, 'dan'); // 45° rounds up to Dần
    assert.equal(planetSign({ x: 0, y: 0, z: 40 }).zodiac, 'ty');
});

test('height gives the element, distance the season, each about a quarter of the cube', () => {
    assert.equal(planetSign({ x: 0, y: 10, z: -99 }).element, 'thuy');
    assert.equal(planetSign({ x: 0, y: 10, z: 0 }).element, 'hoa');
    assert.equal(planetSign({ x: 0, y: 10, z: 99 }).element, 'kim');
    assert.equal(planetSign({ x: 0, y: 10, z: 0 }).season, 'summer');
    assert.equal(planetSign({ x: 99, y: 99, z: 99 }).season, 'winter');
    const seasons = new Map<string, number>();
    let n = 0;
    for (let x = -99; x <= 99; x += 3)
        for (let y = -99; y <= 99; y += 3)
            for (let z = -99; z <= 99; z += 3) {
                if (!isValidPos({ x, y, z })) continue;
                n++;
                const s = planetSign({ x, y, z }).season;
                seasons.set(s, (seasons.get(s) ?? 0) + 1);
            }
    for (const s of SEASONS) {
        const share = (seasons.get(s) ?? 0) / n;
        assert.ok(share > 0.2 && share < 0.3, `${s}: ${share}`);
    }
});

test('every sign, element and season is a planet theme with a picture', () => {
    const ids = new Set(PLANET_THEMES.map((t) => t.id));
    for (const id of [...ZODIAC, ...ELEMENTS, ...SEASONS]) assert.ok(ids.has(id), id);
    assert.equal(birthTheme({ x: 50, y: 0, z: 0 }), 'mao');
});

test('a planet moves once, within 24 hours of its birth', () => {
    const born = new Date('2026-12-20T10:00:00Z');
    assert.equal(canMove(born, null, new Date('2026-12-21T09:59:00Z')), true);
    assert.equal(canMove(born, null, new Date('2026-12-21T10:00:00Z')), false);
    assert.equal(canMove(born, new Date('2026-12-20T11:00:00Z'), new Date('2026-12-20T12:00:00Z')), false);
    assert.equal(canMove(null, null), false);
});

// ── Weeks, goal and level (N4, N6) ──────────────────────────────────────────

test('days and weeks are Vietnam time, weeks start on Monday', () => {
    assert.equal(vnDayKey(new Date('2026-12-20T16:59:00Z')), '2026-12-20');
    assert.equal(vnDayKey(new Date('2026-12-20T17:00:00Z')), '2026-12-21');
    assert.equal(vnDayStart('2026-12-21').toISOString(), '2026-12-20T17:00:00.000Z');
    assert.equal(weekOf('2026-12-20'), '2026-12-14'); // Sunday
    assert.equal(weekOf('2026-12-21'), '2026-12-21'); // Monday
    assert.equal(addDays('2026-12-31', 1), '2027-01-01');
    assert.equal(daysLeft('2026-12-21'), 7);
    assert.equal(daysLeft('2026-12-27'), 1);
});

test('the weekly goal is 250 XP a player of last week, at least 500', () => {
    assert.equal(weeklyGoal(0), 500);
    assert.equal(weeklyGoal(2), 500);
    assert.equal(weeklyGoal(3), 750);
    assert.equal(weeklyGoal(8), 2000);
});

test('a member gives at most 60 XP a day to the planet', () => {
    const t = tallyWeek([
        { playerId: 'a', day: '2026-12-21', xp: 50 },
        { playerId: 'a', day: '2026-12-21', xp: 40 }, // same day: capped together
        { playerId: 'a', day: '2026-12-22', xp: 20 },
        { playerId: 'b', day: '2026-12-21', xp: 200 },
        { playerId: 'b', day: '2026-12-22', xp: -5 },
    ]);
    assert.equal(DAILY_CAP, 60);
    assert.equal(t.byPlayer.get('a'), 80);
    assert.equal(t.byPlayer.get('b'), 60);
    assert.equal(t.xp, 140);
    assert.equal(t.byDay.get('2026-12-21'), 120);
    assert.equal(reachDay(t.byDay, '2026-12-21', 120), 1);
    assert.equal(reachDay(t.byDay, '2026-12-21', 140), 2);
    assert.equal(reachDay(t.byDay, '2026-12-21', 500), null);
});

test('a level a week at most, up to 99', () => {
    assert.equal(nextLevel(1), 2);
    assert.equal(nextLevel(99), 99);
});

// ── Group streak (N8) ───────────────────────────────────────────────────────

const days = (entries: Record<string, string[]>) => new Map(Object.entries(entries).map(([d, p]) => [d, new Set(p)]));

test('half of last week’s players keep the day; a group of two needs one', () => {
    assert.equal(streakNeed(0), 1);
    assert.equal(streakNeed(2), 1);
    assert.equal(streakNeed(3), 2);
    assert.equal(streakNeed(8), 4);
});

test('the streak counts kept days, today only once it is kept', () => {
    // Last week (14–20 Dec): a, b, c played, so this week needs 2 a day.
    const played = days({
        '2026-12-14': ['a', 'b', 'c'],
        '2026-12-21': ['a', 'b'],
        '2026-12-22': ['a', 'c'],
        '2026-12-23': ['b'], // today, not enough yet
    });
    const s = groupStreak('2026-12-23', played);
    assert.equal(s.need, 2);
    assert.equal(s.playedToday, 1);
    assert.equal(s.keptToday, false);
    assert.equal(s.days, 2);
    const kept = groupStreak('2026-12-23', days({ ...Object.fromEntries([...played].map(([d, p]) => [d, [...p]])), '2026-12-23': ['a', 'b'] }));
    assert.equal(kept.days, 3);
    assert.equal(kept.keptToday, true);
});

test('one day off a week; the second missed day of a week ends the streak', () => {
    // Need 1 every day (one player the week before).
    const base: Record<string, string[]> = { '2026-12-07': ['a'] };
    for (const d of ['2026-12-14', '2026-12-15', '2026-12-17', '2026-12-18', '2026-12-19', '2026-12-20', '2026-12-21', '2026-12-22']) base[d] = ['a'];
    // 16 Dec missed: the week's day off.
    const s = groupStreak('2026-12-22', days(base));
    assert.equal(s.days, 8);
    assert.equal(s.restUsed, false); // this week (from 21 Dec) still has its day off

    delete base['2026-12-18']; // a second missed day in the week of 14 Dec
    const broken = groupStreak('2026-12-22', days(base));
    assert.equal(broken.days, 5); // 22, 21, 20, 19, 17; 18 is the week's day off, 16 ends it
});

test('a group that never played has no streak and no day off used', () => {
    const s = groupStreak('2026-12-22', new Map());
    assert.deepEqual([s.days, s.restUsed, s.keptToday, s.need], [0, false, false, 1]);
});

// ── Rewards and settings (N7, N11) ──────────────────────────────────────────

test('each level brings one fixed decoration, never a random one', () => {
    assert.equal(decorationFor(1), null);
    assert.equal(decorationFor(2)?.id, 'banyan');
    assert.equal(decorationFor(2 + DECORATIONS.length)?.id, 'banyan');
    assert.equal(decorationFor(2 + DECORATIONS.length)?.sparkling, true);
    assert.equal(decorationsUpTo(5).length, 4);
    const source = readFileSync('src/lib/friends/planet-rewards.ts', 'utf8');
    assert.doesNotMatch(source, /Math\.random|randomInt/);
});

test('themes open with the place and two more each level, all of them by level 11', () => {
    const sign = planetSign({ x: 50, y: 0, z: 0 });
    const first = unlockedThemes(1, sign, 'meadow');
    assert.deepEqual(new Set(first), new Set([sign.zodiac, sign.element, sign.season, 'meadow']));
    assert.equal(unlockedThemes(2, sign, 'meadow').length, first.length + 2);
    assert.equal(unlockedThemes(11, sign, 'meadow').length, GROUP_THEMES.length);
    // An older group with no place yet keeps the theme it shows.
    assert.deepEqual(unlockedThemes(1, null, 'kim'), ['kim']);
});

test('a greeting is one short line with no links', () => {
    assert.equal(cleanGreeting('  Chào mừng\n tới   Lớp 10A!  '), 'Chào mừng tới Lớp 10A!');
    assert.equal(cleanGreeting('vào https://lua.dao/x đi'), 'vào đi');
    assert.equal(cleanGreeting('xem www.abc.com nhé'), 'xem nhé');
    assert.equal(cleanGreeting('ghé game9k.vn/abc chơi'), 'ghé chơi');
    assert.equal(cleanGreeting('   '), null);
    assert.equal(cleanGreeting('a'.repeat(300))?.length, 120);
});

// ── Wiring and privacy ──────────────────────────────────────────────────────

test('players cannot type coordinates, and the map flag never reaches a family group', () => {
    const move = readFileSync('src/app/api/friends/[id]/planet/move/route.ts', 'utf8');
    assert.doesNotMatch(move, /request\.json|searchParams/);
    const patch = readFileSync('src/app/api/friends/[id]/planet/route.ts', 'utf8');
    assert.doesNotMatch(patch, /pos[XYZ]|\bx:|\by:|\bz:/);
    const planet = readFileSync('src/lib/friends/planet.ts', 'utf8');
    assert.match(planet, /if \(family\) throw new FriendsError\('friends\.family_no_map'/);
});

test('the planet views show nicknames, never an email', () => {
    const planet = readFileSync('src/lib/friends/planet.ts', 'utf8');
    assert.doesNotMatch(planet, /email/);
});

test('the planet code the pages load never pulls in node: modules', () => {
    for (const f of ['src/lib/planet/coords.ts', 'src/lib/planet/progress.ts', 'src/lib/friends/planet-rewards.ts', 'src/lib/friends/planet-text.ts']) {
        const source = readFileSync(f, 'utf8');
        assert.doesNotMatch(source, /from '(node:|\.\/rules|\.\/server|\.\/planet'|@\/src\/lib\/prisma)/, f);
    }
    for (const f of ['src/components/group/planet-settings.tsx', 'src/components/group/level-up.tsx', 'src/components/group/group-contribution.tsx', 'src/components/group/group-streaks.tsx', 'src/components/group/planet-log.tsx']) {
        assert.doesNotMatch(readFileSync(f, 'utf8'), /^import \{[^}]*\} from '@\/src\/lib\/friends\/(planet|server)';/m, f);
    }
});
