import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CHIP_COPY_EN, CHIP_COPY_VI, type ChipCopy } from '../../src/app/[lang]/chip/copy';
import { CHIP_DAYS, CHIP_DAY_COUNT, sameShare } from '../../src/lib/chip/days';
import { answer, chipToday, emptyChipState, hasNewChipMessage, markPlayed, missionPlayed, parseChipState } from '../../src/lib/chip/state';
import { ownGames, RETIRED_OWN_GAMES } from '../../src/data/own-games';
import { longestSentence } from '../../src/lib/story/chapters';

const allLines = (c: ChipCopy) =>
    c.days.flatMap((d) => [...d.intro, ...d.mission, ...d.outro, ...d.choices.flatMap((ch) => [ch.label, ...ch.reply, ch.link ?? ''])]).filter(Boolean);

test('Chip has one script per day, two answers each, Vietnamese and English alike', () => {
    for (const c of [CHIP_COPY_VI, CHIP_COPY_EN]) {
        assert.equal(c.days.length, CHIP_DAY_COUNT);
        c.days.forEach((d, i) => {
            assert.ok(d.intro.length >= 3, `day ${i + 1}: intro too short`);
            assert.equal(d.choices.length, 2, `day ${i + 1}: two answers`);
            assert.ok(d.mission.length >= 1 && d.outro.length >= 1, `day ${i + 1}: mission and outro`);
            assert.equal(Boolean(CHIP_DAYS[i].links), d.choices.every((ch) => Boolean(ch.link)), `day ${i + 1}: links match`);
        });
    }
    // English mirrors Vietnamese message by message.
    CHIP_COPY_VI.days.forEach((d, i) => {
        const e = CHIP_COPY_EN.days[i];
        assert.equal(e.intro.length, d.intro.length, `day ${i + 1} intro`);
        assert.equal(e.mission.length, d.mission.length, `day ${i + 1} mission`);
        assert.equal(e.outro.length, d.outro.length, `day ${i + 1} outro`);
        d.choices.forEach((ch, j) => assert.equal(e.choices[j].reply.length, ch.reply.length, `day ${i + 1} reply ${j}`));
    });
});

test('Chip speaks in short sentences (at most 20 words), 5 to 8 messages before the question', () => {
    for (const line of allLines(CHIP_COPY_VI)) assert.ok(longestSentence(line) <= 20, `too long: ${line}`);
    for (const d of CHIP_COPY_VI.days) assert.ok(d.intro.length <= 8);
});

test('every mission is an own game still on the shelves', () => {
    const ids = new Set(ownGames.map((g) => g.id));
    for (const d of CHIP_DAYS) {
        assert.ok(ids.has(d.game), `${d.game} is not an own game`);
        assert.ok(!RETIRED_OWN_GAMES.has(d.game), `${d.game} is retired`);
    }
    assert.deepEqual(CHIP_DAYS.map((d) => d.n), [1, 2, 3, 4, 5, 6, 7]);
});

test('nothing forbidden in what Chip says (A1–A8, P10 wording)', () => {
    const forbidden = /người ngoài hành tinh|UFO|đĩa bay|ma quỷ|bí ẩn|siêu nhiên|cờ bạc|đặt cược|trúng thưởng|xổ số|crypto|Chúa|Kinh Thánh|\bLễ\b|nạp tiền|mua ngay/i;
    for (const line of allLines(CHIP_COPY_VI)) assert.doesNotMatch(line, forbidden, line);
    const forbiddenEn = /alien|UFO|mystery|supernatural|gambl|\bbet\b|lottery|jackpot|crypto|bible|\bGod\b|buy now/i;
    for (const line of allLines(CHIP_COPY_EN)) assert.doesNotMatch(line, forbiddenEn, line);
});

test('days open one by one: day 1 at once, the next on a later Vietnam day', () => {
    let s = emptyChipState();
    assert.deepEqual(chipToday(s, '2026-12-19'), { kind: 'open', n: 1 });
    assert.equal(hasNewChipMessage(s, '2026-12-19'), true);

    s = answer(s, 1, 'a', '2026-12-19', -1);
    assert.deepEqual(chipToday(s, '2026-12-19'), { kind: 'wait', n: 1 });
    assert.equal(hasNewChipMessage(s, '2026-12-19'), false);

    // A second answer the same day, a skipped day or a changed answer change nothing.
    assert.equal(answer(s, 2, 'b', '2026-12-19', -1), s);
    assert.equal(answer(s, 3, 'b', '2026-12-25', -1), s);
    assert.equal(answer(s, 1, 'b', '2026-12-25', -1), s);

    // Away for a week: nothing lost, day 2 is simply next.
    assert.deepEqual(chipToday(s, '2026-12-26'), { kind: 'open', n: 2 });
    for (let n = 2; n <= CHIP_DAY_COUNT; n += 1) s = answer(s, n, 'b', `2027-01-0${n}`, -1);
    assert.deepEqual(chipToday(s, '2027-02-01'), { kind: 'done' });
    assert.equal(hasNewChipMessage(s, '2027-02-01'), false);
});

test('stored state is read defensively', () => {
    assert.deepEqual(parseChipState(null), emptyChipState());
    assert.deepEqual(parseChipState('not json'), emptyChipState());
    const raw = JSON.stringify({
        days: {
            1: { choice: 'a', on: '2026-12-19', base: -1 },
            2: { choice: 'z', on: '2026-12-20', base: 0 },
            3: { choice: 'b', on: '2026-12-21', base: 2, played: true },
            9: { choice: 'a', on: '2026-12-22', base: 0 },
        },
    });
    // Day 2 is broken, so day 3 (out of order) is dropped too; day 9 does not exist.
    assert.deepEqual(parseChipState(raw), { days: { 1: { choice: 'a', on: '2026-12-19', base: -1 } } });
});

test('a mission counts as played when the game appears or moves to the front of recently played', () => {
    const day = { choice: 'a' as const, on: '2026-12-19', base: -1 };
    assert.equal(missionPlayed(day, 'g9k-sudoku', []), false);
    assert.equal(missionPlayed(day, 'g9k-sudoku', ['x', 'g9k-sudoku']), true);
    assert.equal(missionPlayed({ ...day, base: 3 }, 'g9k-sudoku', ['x', 'g9k-sudoku']), false);
    assert.equal(missionPlayed({ ...day, base: 3 }, 'g9k-sudoku', ['g9k-sudoku', 'x']), true);
    assert.equal(missionPlayed({ ...day, base: 0 }, 'g9k-sudoku', ['g9k-sudoku']), false);

    const s = { days: { 1: day } };
    const marked = markPlayed(s, (n) => CHIP_DAYS[n - 1]?.game, [CHIP_DAYS[0].game]);
    assert.equal(marked.days[1].played, true);
    assert.equal(markPlayed(marked, (n) => CHIP_DAYS[n - 1]?.game, []), marked);
});

test('"x% chose like you" only once enough players answered', () => {
    assert.equal(sameShare({ a: 3, b: 1 }, 'a'), null);
    assert.equal(sameShare({ a: 31, b: 19 }, 'a'), 62);
    assert.equal(sameShare({ a: 31, b: 19 }, 'b'), 38);
    assert.equal(sameShare({ a: 20 }, 'b'), 0);
});
