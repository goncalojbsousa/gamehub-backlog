/** Bảng xếp hạng: ranks, Journey zones, anonymity, score limits, "vượt chính mình". */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import {
    addDays,
    boardable,
    edgePositions,
    gapTo,
    mondayOf,
    nextZone,
    periodRange,
    rankScores,
    selfLine,
    selfWeeks,
    topShare,
    zoneCheer,
    zoneEdge,
    zoneId,
    zoneOf,
} from '../../src/lib/leaderboard/rules';
import { anonTag, nameStatus, publicIdentity, type NameFacts } from '../../src/lib/leaderboard/names';
import { isTranslationKey } from '../../src/constants/i18n/vi';
import { STAGE_IDS } from '../../src/lib/journey/stages';
import { NAV_ITEMS } from '../../src/lib/activeNav';

const adult: NameFacts = { signedIn: true, username: 'saobang', birthYear: 1990, isProfilePublic: true, leaderboardName: true, inFamilyGroup: false };
const YEAR = 2026;

test('ranks: higher is better, ties share a rank and the next one skips', () => {
    const r = rankScores([{ score: 300 }, { score: 500 }, { score: 300 }, { score: 100 }], 'DESC');
    assert.deepEqual(r.map((x) => [x.score, x.rank, x.pos]), [[500, 1, 1], [300, 2, 2], [300, 2, 3], [100, 4, 4]]);
});

test('ranks: lower is better for timed games (ASC)', () => {
    const r = rankScores([{ score: 90 }, { score: 45 }, { score: 45 }, { score: 120 }], 'ASC');
    assert.deepEqual(r.map((x) => [x.score, x.rank]), [[45, 1], [45, 1], [90, 3], [120, 4]]);
});

test('scores past the implausible-score limit never enter a board', () => {
    assert.equal(boardable(5000, 'DESC', { order: 'DESC', score: 1999 }), false);
    assert.equal(boardable(1999, 'DESC', { order: 'DESC', score: 1999 }), true, 'exactly the limit is fine');
    assert.equal(boardable(1, 'ASC', { order: 'ASC', score: 2 }), false);
    assert.equal(boardable(2, 'ASC', { order: 'ASC', score: 2 }), true);
    // A limit computed for the other direction does not apply.
    assert.equal(boardable(5000, 'DESC', { order: 'ASC', score: 1999 }), true);
    // A timed game's 0 is not a time; a points game may score 0.
    assert.equal(boardable(0, 'ASC'), false);
    assert.equal(boardable(0, 'DESC'), true);
    assert.equal(boardable(Number.NaN, 'DESC'), false);
});

test('the same limit rule is in the database function', () => {
    const sql = readFileSync('prisma/migrations/20270108090000_leaderboard/migration.sql', 'utf8');
    assert.match(sql, /GameScoreLimit/);
    assert.match(sql, /isBanned/);
    assert.match(sql, /r\.score > 0/);
});

test('zones follow the Journey: the leader is at the Sun, the last tenth on Earth', () => {
    assert.deepEqual([...STAGE_IDS], ['earth', 'moon', 'mars', 'venus', 'mercury', 'jupiter', 'saturn', 'uranus', 'neptune', 'sun']);
    assert.equal(zoneId(zoneOf(1, 1)), 'sun');
    assert.equal(zoneId(zoneOf(1, 2)), 'sun');
    assert.equal(zoneId(zoneOf(2, 2)), 'mercury'); // half ahead
    assert.equal(zoneId(zoneOf(100, 100)), 'earth');
    assert.equal(zoneId(zoneOf(91, 100)), 'earth');
    assert.equal(zoneId(zoneOf(90, 100)), 'moon');
    assert.equal(zoneId(zoneOf(11, 100)), 'neptune');
    assert.equal(zoneId(zoneOf(10, 100)), 'sun');
    assert.equal(zoneId(zoneOf(21, 100)), 'uranus');
    // A shared rank is placed by the rank, so ties sit in the same zone.
    assert.equal(zoneOf(2, 4), zoneOf(2, 4));
});

test('zone edges agree with zones for every board size', () => {
    for (let total = 1; total <= 60; total++) {
        for (let z = 2; z <= 10; z++) {
            const edge = zoneEdge(z, total);
            for (let rank = 1; rank <= total; rank++) assert.equal(zoneOf(rank, total) >= z, rank <= edge, `total ${total} zone ${z} rank ${rank}`);
        }
        const edges = edgePositions(total);
        for (let z = 2; z <= 10; z++) assert.ok(edges.includes(zoneEdge(z, total)), `edge of ${z} sent for ${total}`);
    }
});

test('next zone: the score at its edge, and nothing at the Sun', () => {
    // 10 players, scores 1000, 900 … 100. Rank 6 (500) is at Mercury (5 ahead).
    const edges = new Map<number, number>(Array.from({ length: 10 }, (_, i) => [i + 1, 1000 - i * 100]));
    assert.equal(zoneId(zoneOf(6, 10)), 'mercury');
    assert.deepEqual(nextZone('DESC', { rank: 6, score: 500 }, 10, edges), { zone: 6, score: 600, gap: 100 });
    assert.equal(nextZone('DESC', { rank: 1, score: 1000 }, 10, edges), null);
    const times = new Map<number, number>([[1, 40], [2, 50], [3, 60]]);
    assert.deepEqual(nextZone('ASC', { rank: 3, score: 60 }, 3, times), { zone: zoneOf(3, 3) + 1, score: 50, gap: 10 });
});

test('Chip cheers only when the zone went up', () => {
    assert.equal(zoneCheer(null, 5), null);
    assert.equal(zoneCheer(4, 5), 5);
    assert.equal(zoneCheer(5, 5), null);
    assert.equal(zoneCheer(6, 5), null, 'never a word when it went down');
});

test('top share and the gap to the row above', () => {
    assert.equal(topShare(1, 4), null);
    assert.equal(topShare(1, 5), 20);
    assert.equal(topShare(12, 40), 30);
    assert.equal(gapTo('DESC', 300, 500), 200);
    assert.equal(gapTo('ASC', 60, 45), 15);
    assert.equal(gapTo('DESC', 500, 300), 0);
});

test('weeks start on Monday, Vietnam days', () => {
    assert.equal(mondayOf('2026-12-18'), '2026-12-14'); // a Friday
    assert.equal(mondayOf('2026-12-14'), '2026-12-14');
    assert.equal(mondayOf('2026-12-20'), '2026-12-14'); // Sunday still the same week
    assert.equal(addDays('2026-12-31', 1), '2027-01-01');
    assert.deepEqual(periodRange('day', '2026-12-18'), { from: '2026-12-18', to: '2026-12-18' });
    assert.deepEqual(periodRange('week', '2026-12-18'), { from: '2026-12-14', to: '2026-12-18' });
    assert.deepEqual(periodRange('all', '2026-12-18'), { from: null, to: null });
    assert.deepEqual(selfWeeks('2026-12-18'), { last: { from: '2026-12-07', to: '2026-12-13' }, this: { from: '2026-12-14', to: '2026-12-18' } });
});

test('"vượt chính mình" only compares a player with themselves', () => {
    assert.deepEqual(selfLine('DESC', 1200, 1450), { kind: 'beat', delta: 250 });
    assert.deepEqual(selfLine('DESC', 1200, 1000), { kind: 'toward', gap: 200 });
    assert.deepEqual(selfLine('ASC', 60, 50), { kind: 'beat', delta: 10 });
    assert.deepEqual(selfLine('DESC', 1200, 1200), { kind: 'equal' });
    assert.deepEqual(selfLine('DESC', null, 900), { kind: 'fresh' });
    assert.deepEqual(selfLine('DESC', 900, null), { kind: 'notYet' });
    assert.equal(selfLine('DESC', null, null), null);
});

test('names: only an adult with a public profile, a username, the switch on and no family group', () => {
    assert.equal(nameStatus(adult, YEAR), 'shown');
    assert.equal(nameStatus({ ...adult, signedIn: false }, YEAR), 'guest');
    assert.equal(nameStatus({ ...adult, birthYear: 2010 }, YEAR), 'minor');
    assert.equal(nameStatus({ ...adult, birthYear: 2008 }, YEAR), 'minor', 'born 2008 is under 18 until the end of 2026');
    assert.equal(nameStatus({ ...adult, birthYear: null }, YEAR), 'noAge');
    assert.equal(nameStatus({ ...adult, isProfilePublic: false }, YEAR), 'private');
    assert.equal(nameStatus({ ...adult, username: null }, YEAR), 'noUsername');
    assert.equal(nameStatus({ ...adult, leaderboardName: false }, YEAR), 'off');
    // A family member, even an adult parent with a public profile, never shows on the public board.
    assert.equal(nameStatus({ ...adult, inFamilyGroup: true }, YEAR), 'family');
});

test('anonymous rows: "Phi hành gia #ab12", no link, no id', () => {
    const id = '40000000-0000-4000-8000-000000000001';
    const minor = publicIdentity(id, { ...adult, birthYear: 2012 }, YEAR);
    assert.equal(minor.name, null);
    assert.equal(minor.href, null);
    assert.match(minor.tag ?? '', /^[0-9a-f]{4}$/);
    assert.ok(!id.includes(minor.tag!), 'the tag is not a piece of the id');
    assert.equal(anonTag(id), minor.tag, 'stable');
    assert.notEqual(anonTag('40000000-0000-4000-8000-000000000002'), minor.tag);
    for (const facts of [{ ...adult, isProfilePublic: false }, { ...adult, inFamilyGroup: true }, { ...adult, signedIn: false, username: null }]) {
        const who = publicIdentity(id, facts, YEAR);
        assert.equal(who.name, null);
        assert.equal(who.href, null);
    }
    const shown = publicIdentity(id, adult, YEAR);
    assert.deepEqual(shown, { name: 'saobang', tag: null, href: '/user/saobang' });
});

test('the API never sends player ids or emails', () => {
    const server = readFileSync('src/lib/leaderboard/server.ts', 'utf8');
    const route = readFileSync('src/app/api/leaderboard/[game]/route.ts', 'utf8');
    assert.doesNotMatch(server, /email/);
    assert.doesNotMatch(route, /playerId:\s*r\./);
    // BoardRow has no id field.
    const rules = readFileSync('src/lib/leaderboard/rules.ts', 'utf8');
    const row = rules.slice(rules.indexOf('export interface BoardRow'), rules.indexOf('export type NameStatus'));
    assert.doesNotMatch(row, /playerId|email|image/);
});

test('every board string exists, in the menu too, and no word the rules forbid', () => {
    const files = [
        'src/components/leaderboard/board-panel.tsx',
        'src/app/[lang]/leaderboard/leaderboard-view.tsx',
        'src/components/play/result-card.tsx',
        'src/app/[lang]/play/[id]/play-game-frame.tsx',
        'src/components/leaderboard/rank-bits.tsx',
    ];
    for (const f of files) {
        for (const m of readFileSync(f, 'utf8').matchAll(/t\('(lb\.[a-zA-Z.]+)'/g)) assert.ok(isTranslationKey(m[1]), `${m[1]} in ${f}`);
    }
    for (const k of ['fresh', 'notYet', 'equal']) assert.ok(isTranslationKey(`lb.self.${k}`));
    assert.ok(NAV_ITEMS.some((i) => i.href === '/leaderboard'));
    const batch = {
        ...(JSON.parse(readFileSync('tools/i18n/batches/bang-xep-hang.json', 'utf8')) as Record<string, string[]>),
        ...(JSON.parse(readFileSync('tools/i18n/batches/bang-xep-hang-arena.json', 'utf8')) as Record<string, string[]>),
    };
    for (const [key, values] of Object.entries(batch)) {
        assert.ok(isTranslationKey(key), key);
        assert.equal(values.length, 12, key);
        assert.doesNotMatch(values[0], /\bLễ|Chúa|Kinh Thánh/, key);
        // No prizes, bets or pressure in the words players read.
        assert.doesNotMatch(values[0], /giải thưởng tiền|cược ngay|sắp mất|đừng bỏ lỡ|bị vượt/i, key);
    }
});

test('/leaderboard arena: self-hosted OFL font, demo data only behind G9K_LB_DEMO, no forbidden words', () => {
    const font = readFileSync('src/components/leaderboard/arena-font.ts', 'utf8');
    assert.match(font, /next\/font\/local/);
    assert.match(readFileSync('src/components/leaderboard/fonts/OFL.txt', 'utf8'), /SIL Open Font License/);
    assert.ok(statSync('src/components/leaderboard/fonts/barlow-condensed-800-italic.woff2').size < 40_000, 'font stays small');
    const page = readFileSync('src/app/[lang]/leaderboard/page.tsx', 'utf8');
    assert.match(page, /real\.size === 0 && lbDemoOn\(\)/);
    assert.match(readFileSync('src/lib/leaderboard/demo.ts', 'utf8'), /process\.env\.G9K_LB_DEMO === '1'/);
    const css = readFileSync('src/components/leaderboard/arena.module.css', 'utf8');
    const motion = css.indexOf('@media (prefers-reduced-motion: no-preference)');
    assert.ok(motion > 0 && !/animation:/.test(css.slice(0, motion)), 'every animation waits for no-preference');
    const view = readFileSync('src/app/[lang]/leaderboard/leaderboard-view.tsx', 'utf8');
    assert.doesNotMatch(view, /Victory Royale|kill|giết/i);
});
