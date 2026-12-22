/**
 * Trạm 9KShip (docs/nghiep-vu/75-sua-tram-9kship.md): the station shows what the player has earned
 * and nothing else. Marks can be reached today, nothing is spent or random, a mended piece stays
 * mended, "how much is left" is the true number, and it joins the systems already there.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { cleanSeen, garageItemsAt, isMended, leftOf, mendedIds, nextPiece, PIECE_IDS, PIECES, ROOM, shareOf, type StationFacts } from '../../src/lib/chip/station';
import { EMPTY_FACTS } from '../../src/lib/chip-items/unlock';
import { factsFrom } from '../../src/lib/chip-items/facts';
import { LEVEL_FLOORS, levelForXp } from '../../src/lib/gamification/rules';
import { RELEASED_UP_TO, STAGES, viewJourney } from '../../src/lib/journey/stages';
import { ownGames, playPath } from '../../src/data/own-games';
import { STATION_COPY_EN, STATION_COPY_VI } from '../../src/app/[lang]/chip/station/copy';

const ROOT = path.join(__dirname, '..', '..');
const ART = path.join(ROOT, 'public/brand/chip-station');
const read = (f: string) => readFileSync(path.join(ROOT, f), 'utf8');
const PAGE = 'src/app/[lang]/chip/station';

/** A player as the page sees one: XP gives the level, journey XP gives the stage. */
function player(o: { xp?: number; journeyXp?: number; games?: number; bests?: number } = {}): StationFacts {
    let start = 0;
    let done = 0;
    while (done < RELEASED_UP_TO && (o.journeyXp ?? 0) - start >= STAGES[done].perPerson) start += STAGES[done++].perPerson;
    const stageXp = (o.journeyXp ?? 0) - start;
    const percent = Math.min(99, Math.floor((stageXp * 100) / STAGES[done].perPerson));
    const f = factsFrom({ totalXp: o.xp ?? 0, longestStreak: 0, stats: { gamesPlayed: o.games ?? 0, personalBests: o.bests ?? 0, qualifiedReferrals: 0 } }, { done, percent }, {}, '2026-12-22');
    return { ...f, totalXp: o.xp ?? 0, stageXp };
}
const ALL = { xp: 2500, journeyXp: 2100, games: 5, bests: 5 };

test('ten pieces, one per id, each on an existing page with an English address', () => {
    assert.deepEqual(PIECES.map((p) => p.id), [...PIECE_IDS]);
    assert.ok(PIECES.length >= 6 && PIECES.length <= 10);
    for (const p of PIECES) {
        if (p.id === 'microscope') assert.equal(p.href, playPath('g9k-pond-drop'), 'Giọt Nước Ao, at its public address');
        else assert.ok(existsSync(path.join(ROOT, 'src/app/[lang]', p.href, 'page.tsx')), `${p.id}: ${p.href}`);
    }
    assert.ok(existsSync(path.join(ROOT, 'src/app/[lang]/events/sky/[id]/page.tsx')));
});

test('every mark can be reached with the stages open today, and none asks for a day streak', () => {
    for (const { id, mark } of PIECES) {
        assert.ok(['level', 'stagePercent', 'stageDone', 'games', 'bests'].includes(mark.kind), `${id}: ${mark.kind}`);
        if (mark.kind === 'stageDone' || mark.kind === 'stagePercent') assert.ok(mark.stage <= RELEASED_UP_TO, `${id}: stage ${mark.stage} is not open yet`);
        if (mark.kind === 'level') assert.ok(mark.level >= 2 && mark.level <= LEVEL_FLOORS.length, id);
    }
});

test('a new player has nothing mended and starts with the lights; one game mends them', () => {
    assert.deepEqual(mendedIds(player()), []);
    assert.equal(nextPiece(player())?.id, 'lights');
    assert.deepEqual(mendedIds(player({ games: 1 })), ['lights']);
    assert.deepEqual(mendedIds({ ...EMPTY_FACTS, totalXp: 0, stageXp: 0 } as StationFacts), []);
});

test('each piece is mended exactly at its mark, and "left" is the true distance', () => {
    const cases: Array<[string, Parameters<typeof player>[0], number, string, Parameters<typeof player>[0]]> = [
        ['radio', { xp: 60 }, 40, 'xp', { xp: 100 }],
        ['telescope', { games: 3 }, 2, 'games', { games: 5 }],
        ['workbench', { journeyXp: 374 }, 1, 'journeyXp', { journeyXp: 375 }],
        ['window', { xp: 399 }, 1, 'xp', { xp: 400 }],
        ['orrery', { journeyXp: 700 }, 50, 'journeyXp', { journeyXp: 750 }],
        ['records', { bests: 4 }, 1, 'bests', { bests: 5 }],
        ['star-map', { journeyXp: 1499 }, 1, 'journeyXp', { journeyXp: 1500 }],
        ['car-bay', { journeyXp: 1000 }, 1100, 'journeyXp', { journeyXp: 2100 }],
        ['car-bay', { journeyXp: 1600 }, 500, 'journeyXp', { journeyXp: 2100 }],
    ];
    for (const [id, before, n, unit, at] of cases) {
        const p = PIECES.find((x) => x.id === id)!;
        assert.equal(isMended(p, player(before)), false, `${id} too early`);
        assert.deepEqual(leftOf(p, player(before)), { n, unit }, id);
        assert.ok(shareOf(p, player(before)) < 1, id);
        assert.equal(isMended(p, player(at)), true, `${id} at its mark`);
        assert.equal(shareOf(p, player(at)), 1, id);
    }
});

test('a mended piece never breaks again: every number only adds pieces, all the way to ten', () => {
    let before: string[] = [];
    for (let k = 0; k <= 60; k++) {
        const f = player({ xp: k * 45, journeyXp: k * 40, games: Math.floor(k / 4), bests: Math.floor(k / 6) });
        const now = mendedIds(f);
        for (const id of before) assert.ok(now.includes(id as never), `${id} lost at step ${k}`);
        const next = nextPiece(f);
        assert.equal(next === null, now.length === PIECES.length);
        if (next) assert.ok(leftOf(next, f).n > 0, `${next.id}: something left at step ${k}`);
        assert.deepEqual(nextPiece(f)?.id, next?.id, 'same numbers, same piece');
        before = now;
    }
    assert.equal(before.length, PIECES.length);
    assert.equal(nextPiece(player(ALL)), null);
});

test('the microscope and the telescope: a drop of water and the sky, and the kit’s small telescope mends the second', () => {
    assert.ok(ownGames.some((g) => g.id === 'g9k-pond-drop'));
    assert.deepEqual(mendedIds(player({ games: 3 })), ['lights', 'microscope']);
    const scope = PIECES.find((p) => p.id === 'telescope')!;
    const three = { ...player({ games: 1 }), asksDone: 3 };
    assert.ok(!isMended(scope, { ...three, asksDone: 2 }));
    assert.ok(isMended(scope, three));
    assert.equal(leftOf(scope, three).n, 0);
    for (const c of [STATION_COPY_VI, STATION_COPY_EN]) assert.match(c.pair, /giọt nước|drop of water/);
});

test('a pinned piece comes first on the card until it is mended, and changes nothing else', () => {
    const f = player({ xp: 60, games: 1 });
    assert.notEqual(nextPiece(f)?.id, 'car-bay');
    assert.equal(nextPiece(f, 'car-bay')?.id, 'car-bay');
    assert.equal(nextPiece(f, 'lights')?.id, nextPiece(f)?.id, 'already mended: the closest one again');
    assert.equal(nextPiece(player(ALL), 'car-bay'), null);
});

test('the station reads the player’s own ship, whose percent cannot fall when a group grows', () => {
    // Why not the family ship: the same XP is a smaller share of a bigger group's target.
    assert.ok(viewJourney('GROUP', 900, 3, []).percent < viewJourney('GROUP', 900, 2, []).percent);
    const view = read(`${PAGE}/station-view.tsx`);
    assert.match(view, /useJourney\(\{ kind: 'me' \}\)/);
    assert.doesNotMatch(view, /kind: 'group'/);
});

test('joined to the Garage: "opens for real" is true by the catalogue’s and the Journey’s own rule', () => {
    const at = (id: string) => garageItemsAt(PIECES.find((p) => p.id === id)!.mark);
    assert.ok(at('workbench').includes('part-frame') && at('workbench').includes('hat-builder'));
    assert.ok(at('car-bay').includes('9kcar'));
    assert.ok(at('star-map').includes('part-nose'));
    for (const p of PIECES.filter((x) => x.href === '/chip/garage')) assert.ok(at(p.id).length, `${p.id}: the Garage has something at this mark`);
    assert.deepEqual(PIECES.filter((p) => p.opens === 'real').map((p) => p.id), ['workbench', 'star-map', 'car-bay']);
    // The levels are the nine there already.
    assert.equal(levelForXp(100), 2);
    assert.equal(levelForXp(400), 3);
});

test('no money, nothing to spend, no chance, no countdown and no skip in the code', () => {
    for (const f of ['src/lib/chip/station.ts', `${PAGE}/station-view.tsx`, `${PAGE}/page.tsx`]) {
        const code = read(f)
            .replace(/\/\*[\s\S]*?\*\//g, '')
            .replace(/\/\/.*$/gm, '');
        assert.doesNotMatch(code, /Math\.random|getRandomValues|shuffle|\bodds\b|loot|gacha|crate\b|\bchest\b/i, `${f}: chance`);
        assert.doesNotMatch(code, /\bprice\b|\bcost\b|currency|coins?\b|gems?\b|purchase|checkout|\bspend\b|\bwallet\b|\bbalance\b|rarity/i, `${f}: money`);
        assert.doesNotMatch(code, /<Countdown|splitMs|skipWait|speedUp/, `${f}: countdown`);
        // What is mended is worked out, never sent: no write to the server.
        assert.doesNotMatch(code, /fetch\(|\.record\(/, `${f}: no request of its own`);
    }
});

test('the wording: no hurry, no loss, no shop, no sky tales; open pages are said to be open', () => {
    const files = readdirSync(path.join(ROOT, PAGE, 'copy-locales'));
    assert.equal(files.length, 10);
    const text = JSON.stringify([STATION_COPY_VI, STATION_COPY_EN]);
    assert.doesNotMatch(text, /may mắn|ngẫu nhiên|sắp hết|đừng bỏ lỡ|nhanh lên|mở khoá|đĩa bay|ngoài hành tinh|lucky|random|hurry|don't miss|unlock|alien|ufo/iu);
    for (const f of [...files.map((x) => `${PAGE}/copy-locales/${x}`), `${PAGE}/copy.ts`]) assert.doesNotMatch(read(f), /nobel|chíp|\bufo\b/iu, f);
    assert.match(STATION_COPY_VI.shortcutNote, /ai cũng vào được/);
    assert.match(STATION_COPY_EN.shortcutNote, /Everyone can open/);
    for (const c of [STATION_COPY_VI, STATION_COPY_EN]) assert.deepEqual(Object.keys(c.pieces), [...PIECE_IDS]);
});

test('every piece says what the thing is for in real life; the made-up car is said to be made up', () => {
    for (const c of [STATION_COPY_VI, STATION_COPY_EN]) for (const id of PIECE_IDS) assert.ok(c.pieces[id].life.length > 20, id);
    assert.match(STATION_COPY_VI.pieces['car-bay'].life, /xe trong trò chơi/);
    assert.match(STATION_COPY_EN.pieces['car-bay'].life, /made up for the game/);
    assert.match(STATION_COPY_VI.pieces.orrery.life, /không theo tỉ lệ thật/);
    // Safety: the telescope's line always warns about the Sun.
    assert.match(STATION_COPY_VI.pieces.telescope.life, /Đừng bao giờ nhìn Mặt Trời/);
    assert.match(STATION_COPY_EN.pieces.telescope.life, /Never look at the Sun/);
});

test('every piece has a mended and a broken drawing the size of its place, big enough for a thumb', () => {
    const svg = (n: string) => readFileSync(path.join(ART, `${n}.svg`), 'utf8');
    for (const { id, box: [x, y, w, h] } of PIECES) {
        for (const n of [id, `${id}-broken`]) assert.ok(svg(n).includes(`viewBox="0 0 ${w} ${h}"`), `${n}: ${w} × ${h}`);
        assert.ok(x >= 0 && y >= 0 && x + w <= ROOM.w && y + h <= ROOM.h, `${id}: inside the room`);
        // The room is 358 px wide on a 390 px phone.
        assert.ok(Math.min(w, h) * (358 / ROOM.w) >= 44, `${id}: 44 px on a phone`);
    }
    for (const n of ['room', 'beam', 'clutter-1', 'clutter-2', 'pennants']) assert.ok(svg(n).includes(`viewBox="0 0 ${ROOM.w} ${ROOM.h}"`), n);
    for (const f of readdirSync(ART)) assert.doesNotMatch(svg(f.replace('.svg', '')), /<script|<foreignObject|href="http|xlink:href|@import|url\(http|<image/i, f);
});

test('the orrery is right: planets outwards in their true order', () => {
    const src = read('tools/brand/chip-station/make.cjs');
    const block = src.slice(src.indexOf('── 6 · Orrery'), src.indexOf('── 7 · Record'));
    assert.match(block, /\[16, 26, 37, 48, 63, 80\]/, 'six orbits: Mercury, Venus, Earth, Mars, Jupiter, Saturn');
    assert.match(block, /ball\(16, .*ball\(26, /, 'Mercury, then Venus');
    assert.match(block, /at\(37, 60\)/, 'Earth third');
    assert.match(block, /ball\(48, 120, 4, '#E4572E'\)/, 'red Mars fourth');
    assert.match(block, /ball\(63, /, 'Jupiter fifth');
    assert.match(block, /at\(80, 168\)/, 'Saturn sixth');
});

test('what the device remembers is cleaned on every read', () => {
    assert.deepEqual(cleanSeen(null), []);
    assert.deepEqual(cleanSeen('x'), []);
    assert.deepEqual(cleanSeen(['radio', 'nope', 'lights', 'radio', 4]), ['lights', 'radio']);
});

test('nothing of the station on a page where a game is being played', () => {
    const dir = path.join(ROOT, 'src/app/[lang]/play/[id]');
    for (const f of readdirSync(dir, { recursive: true }) as string[]) {
        if (/\.tsx?$/.test(f)) assert.doesNotMatch(readFileSync(path.join(dir, f), 'utf8'), /chip\/station/, f);
    }
});
