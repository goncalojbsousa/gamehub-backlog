/**
 * "Chip nhờ", the 9KShip starter kit and the level-up screen (docs/nghiep-vu/75-sua-tram-9kship.md
 * §7–9): no goal of their own, counted again from the server's numbers, free and the same for
 * everyone, nothing by chance, no clock, and never in the way of a game or of the first load.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { asksDone, journeyMarks, KIT_ASKS, tripAsk } from '../../src/lib/chip/asks';
import { KIT_ITEMS, openedByLevels, PIECES } from '../../src/lib/chip/station';
import { ITEM_BY_ID } from '../../src/lib/chip-items/catalog';
import { cleanLoadout, isOwned, ownedIds } from '../../src/lib/chip-items/unlock';
import { factsFrom } from '../../src/lib/chip-items/facts';
import { MAX_LEVEL } from '../../src/lib/gamification/rules';
import { SKILL_ROTATION } from '../../src/lib/daily/server';
import { firstsOf, isFirstOfCategory } from '../../src/lib/chip/firsts';
import { CHIP_ASK_COPY_EN, CHIP_ASK_COPY_VI } from '../../src/components/chip-ask/copy';
import { GARAGE_COPY_VI } from '../../src/app/[lang]/chip/garage/copy';

const ROOT = path.join(__dirname, '..', '..');
const read = (f: string) => readFileSync(path.join(ROOT, f), 'utf8');
const bare = (f: string) => read(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '');
const DIR = 'src/components/chip-ask';
const CODE = readdirSync(path.join(ROOT, DIR)).filter((f) => f.endsWith('.tsx')).map((f) => `${DIR}/${f}`);
const ship = (done: number, have: number, target: number, waiting = false) => ({ done, current: done >= 10 ? null : done + 1, have, target, waiting });

test('the Journey card asks for the next mark of the stage the ship is on, with the true distance', () => {
    assert.deepEqual(tripAsk(ship(0, 0, 1500)), { step: 'frame', have: 0, need: 375, left: 375 });
    assert.deepEqual(tripAsk(ship(0, 374, 1500)), { step: 'frame', have: 374, need: 375, left: 1 });
    assert.deepEqual(tripAsk(ship(0, 375, 1500)), { step: 'hull', have: 375, need: 750, left: 375 });
    assert.equal(tripAsk(ship(0, 800, 1500))?.step, 'engines');
    assert.deepEqual(tripAsk(ship(0, 1499, 1500)), { step: 'nose', have: 1499, need: 1500, left: 1 });
    assert.deepEqual(tripAsk(ship(1, 100, 600)), { step: 'car', have: 100, need: 600, left: 500 });
    // No goal is made up while a stage waits to open, or after the last one.
    assert.equal(tripAsk(ship(2, 50, 1200, true)), null);
    assert.equal(tripAsk(ship(10, 0, 0)), null);
    assert.equal(tripAsk(null), null);
});

test('things done for Chip are counted from the numbers, and the count never goes down', () => {
    assert.equal(journeyMarks(0, 0), 0);
    assert.equal(journeyMarks(0, 24), 0);
    assert.equal(journeyMarks(0, 25), 1);
    assert.equal(journeyMarks(0, 99), 3);
    assert.equal(journeyMarks(1, 0), 4);
    assert.equal(journeyMarks(2, 0), 5);
    let last = 0;
    for (let stage = 0; stage <= 10; stage++)
        for (let p = 0; p < 100; p++) {
            const n = asksDone(2, stage, p);
            assert.ok(n >= last, `stage ${stage} at ${p}%`);
            last = n;
        }
    assert.equal(asksDone(3, 0, 0), KIT_ASKS, 'three challenge days alone are enough');
});

test('the starter kit: the same Garage items for everyone at three asks, owned without opening it', () => {
    assert.deepEqual([...KIT_ITEMS].sort(), ['decal-ship', 'scarf-voyage', 'shelf-logbook']);
    const at = (challengeDays: number, percent: number) =>
        factsFrom({ totalXp: 0, longestStreak: 0, stats: { gamesPlayed: 1, personalBests: 0, qualifiedReferrals: 0, challengeDays } }, { done: 0, percent }, {}, '2026-12-22');
    for (const id of KIT_ITEMS) {
        const item = ITEM_BY_ID.get(id)!;
        assert.equal(isOwned(item, at(1, 25)), false, `${id}: two asks`);
        assert.equal(isOwned(item, at(2, 25)), true, `${id}: three asks`);
        assert.equal(isOwned(item, at(0, 75)), true, `${id}: three marks, no challenge`);
        assert.ok(GARAGE_COPY_VI.items[id]?.desc, id);
    }
    assert.equal(cleanLoadout({ neck: 'scarf-voyage' }, ownedIds(at(2, 25))).neck, 'scarf-voyage');
    assert.ok(PIECES.find((p) => p.id === 'telescope')?.also, 'the fourth thing mends the telescope');
    for (const f of ['kit-lid', 'kit-inside', 'kit-base']) assert.ok(existsSync(path.join(ROOT, `public/brand/chip-station/${f}.svg`)));
});

test('challenge days come from the server, with no new table', () => {
    assert.match(read('src/lib/player/store.ts'), /playerDay\.count\(\{ where: \{ playerId, challengeDoneAt: \{ not: null \} \} \}\)/);
});

test('the level-up screen lists only what the levels really open, and something at every level', () => {
    assert.deepEqual(openedByLevels(1, 2), { pieces: ['radio'], items: ['paint-sunset', 'shelf-globe'] });
    assert.deepEqual(openedByLevels(2, 3), { pieces: ['window'], items: ['goggles'] });
    assert.deepEqual(openedByLevels(1, 3).pieces, ['radio', 'window'], 'two levels at once: both');
    assert.deepEqual(openedByLevels(3, 3), { pieces: [], items: [] });
    // Chip learns one trick a level (doc 45), so no level opens nothing.
    assert.match(read(`${DIR}/level-up.tsx`), /h\.tricks\.slice\(from, to\)/);
    assert.equal(read('src/app/[lang]/chip/home/copy.ts').match(/tricks: \[([^\]]+)\]/)![1].split(',').length, MAX_LEVEL);
});

test('no money, no chance, no clock, no "accept", no sound', () => {
    for (const f of [...CODE, 'src/lib/chip/asks.ts']) {
        const code = bare(f);
        assert.doesNotMatch(code, /Math\.random|getRandomValues|shuffle|\bodds\b|loot|gacha|crate\b|\bchest\b/i, `${f}: chance`);
        assert.doesNotMatch(code, /\bprice\b|\bcost\b|currency|coins?\b|gems?\b|purchase|checkout|rarity/i, `${f}: money`);
        assert.doesNotMatch(code, /Countdown|setInterval|new Audio|AudioContext|expires|deadline/i, `${f}: clock or sound`);
    }
    const locales = readdirSync(path.join(ROOT, DIR, 'copy-locales'));
    assert.equal(locales.length, 10);
    const words = JSON.stringify([CHIP_ASK_COPY_VI, CHIP_ASK_COPY_EN]);
    assert.doesNotMatch(words, /hộp quà|rương|may mắn|ngẫu nhiên|chỉ còn|kẻo|mai quay lại|đừng bỏ lỡ|giá trị|\$|chest|loot|claim|accept|hurry|tomorrow|don't miss|value/iu);
    assert.doesNotMatch(words, /"Nhận/, 'no "Nhận" button');
});

test('every skill of the daily challenge has its "why", at most 20 words', () => {
    for (const c of [CHIP_ASK_COPY_VI, CHIP_ASK_COPY_EN]) {
        for (const s of SKILL_ROTATION) assert.ok(c.ask.why[s], s);
        for (const line of [...Object.values(c.ask.why), ...Object.values(c.ask.tripWhy)]) assert.ok(line.split(/\s+/).length <= 20, line);
    }
});

test('the logbook: one line per new category and skill, from the play history, oldest first', () => {
    const g = (gameSlug: string, at: string, category: string | null, skill: string | null) => ({ gameSlug, title: gameSlug, at, category, skill });
    const lines = firstsOf([g('b', '2026-12-21T00:00:00Z', 'puzzle', 'MATH'), g('a', '2026-12-20T00:00:00Z', 'puzzle', 'LOGIC'), g('c', '2026-12-22T00:00:00Z', 'racing', 'LOGIC'), g('d', '2026-12-22T01:00:00Z', 'cards', null)]);
    assert.deepEqual(lines.map((l) => `${l.kind}:${l.id}:${l.gameSlug}`), ['game:puzzle:a', 'skill:LOGIC:a', 'skill:MATH:b', 'game:racing:c'], 'no line for card games (A1)');
    // The result card's line holds whether or not this round has reached the server.
    assert.ok(isFirstOfCategory(lines, 'sports', 'x'));
    assert.ok(isFirstOfCategory(lines, 'puzzle', 'a'));
    assert.ok(!isFirstOfCategory(lines, 'puzzle', 'b'));
    assert.ok(!isFirstOfCategory([], 'cards', 'd'));
    // Only finished rounds count, and only the player reads their own.
    assert.match(read('src/lib/chip/firsts-server.ts'), /rounds: \{ gt: 0 \}/);
    assert.match(read('src/app/api/chip/firsts/route.ts'), /resolveWriter\(request, null\)/);
});

test('light and out of the way: loaded after the page, never while a round is played', () => {
    assert.match(read('src/app/[lang]/home.tsx'), /dynamic\(\(\) => optional\(import\("@\/src\/components\/chip-ask\/home-asks"\)/);
    assert.match(read('src/components/chip/chip-tabs.tsx'), /dynamic\(\(\) => optional\(import\('@\/src\/components\/chip-ask\/level-up-host'\)/);
    assert.match(read(`${DIR}/level-up-host.tsx`), /dynamic\(\(\) => optional\(import\('\.\/level-up'\)/);
    // On a game page only the result card carries the level-up check; the cards are not there at all.
    const dir = path.join(ROOT, 'src/app/[lang]/play/[id]');
    for (const f of readdirSync(dir, { recursive: true }) as string[]) if (/\.tsx?$/.test(f)) assert.doesNotMatch(readFileSync(path.join(dir, f), 'utf8'), /chip-ask/, f);
    const result = read('src/components/play/result-card.tsx');
    assert.match(result, /chip-ask\/level-up-host/);
    assert.doesNotMatch(result, /ask-cards|starter-kit/);
    // Reduced motion: no rays, no flying things.
    assert.match(read(`${DIR}/level-up.tsx`), /prefers-reduced-motion: reduce\) \{ \.lv-rays \{ display: none \}/);
    assert.match(read(`${DIR}/starter-kit.tsx`), /prefers-reduced-motion: reduce\) \{ \.kit-case \{ display: none \}/);
});

test('Chip’s torch: battery only, the wall-socket line is always there, nothing to win, not on the home page', () => {
    const code = read(`${DIR}/lamp-ask.tsx`);
    // Outside every condition: the line before it closes the last one.
    assert.match(code, /: null\}\n\s*<p data-testid="lamp-safety"/);
    assert.doesNotMatch(bare(`${DIR}/lamp-ask.tsx`), /fetch\(|record\(|xp\b|setTimeout/i);
    assert.match(read(`${DIR}/ask-cards.tsx`), /where === 'home' \? null : <LampAsk/);
    assert.match(CHIP_ASK_COPY_VI.lamp.safety, /không chạm, không chọc.*ổ điện 220 V.*người lớn.*chỉ dùng pin AA loại thường, không dùng pin sạc.*hai cực pin/);
    assert.match(CHIP_ASK_COPY_EN.lamp.safety, /never touch a wall socket.*adult.*ordinary AA battery, not a rechargeable/);
    for (const f of readdirSync(path.join(ROOT, DIR, 'copy-locales'))) {
        const lamp = read(`${DIR}/copy-locales/${f}`).match(/lamp: \{[\s\S]*?\n    \},/)![0];
        assert.match(lamp, /safety: '[^']*100–240/, f);
        assert.match(lamp, /safety: '[^']*(AA|単3)/, f);
        assert.match(lamp, /title: '[^']*Chip/, f);
    }
});
