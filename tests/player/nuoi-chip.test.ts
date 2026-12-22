import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
    AWAY_DAYS,
    FRIEND_DAYS,
    GIFTS,
    LONG_PLAY_MS,
    applyCare,
    careEvent,
    chipMood,
    emptyCareMeta,
    growthFor,
    isChipFriend,
    limitState,
    nextMorning,
    parseCareMeta,
    tricksKnown,
    visit,
    type MoodInput,
} from '../../src/lib/chip/care';

/** 14:00 in Vietnam on a given day (07:00 UTC). */
const vnAt = (day: string, hour = 14) => new Date(`${day}T${String((hour + 24 - 7) % 24).padStart(2, '0')}:00:00Z`);
const base = (over: Partial<MoodInput> = {}): MoodInput => ({
    now: vnAt('2027-01-10'),
    meta: emptyCareMeta(),
    playedMsToday: 0,
    limit: 'ok',
    highlight: false,
    newThing: false,
    onChipHome: false,
    ...over,
});

test('mood: rules in order, first one wins', () => {
    assert.equal(chipMood(base()), 'happy');
    assert.equal(chipMood(base({ onChipHome: true })), 'craving');
    assert.equal(chipMood(base({ newThing: true, onChipHome: true })), 'curious');
    assert.equal(chipMood(base({ highlight: true, newThing: true })), 'excited');
    assert.equal(chipMood(base({ highlight: true, playedMsToday: LONG_PLAY_MS })), 'sleepy');
    assert.equal(chipMood(base({ now: vnAt('2027-01-10', 22) })), 'sleepy');
    assert.equal(chipMood(base({ now: vnAt('2027-01-10', 5) })), 'sleepy');
    assert.equal(chipMood(base({ limit: 'warn' })), 'sleepy');
    assert.equal(chipMood(base({ limit: 'hit', highlight: true })), 'asleep');
});

test('craving only on /chip/home and never once fed: hunger does not grow', () => {
    const fed = applyCare(emptyCareMeta(), 'feed', vnAt('2027-01-10', 9), 'apple').meta;
    assert.equal(chipMood(base({ meta: fed, onChipHome: true })), 'full');
    // The next day: one gentle label again, never anything worse, however long ago.
    for (const day of ['2027-01-11', '2027-02-10', '2028-01-10']) {
        const m = chipMood(base({ meta: fed, now: vnAt(day), onChipHome: true }));
        assert.equal(m, 'craving');
        assert.equal(chipMood(base({ meta: fed, now: vnAt(day) })), 'happy', 'never craving on the home card');
    }
});

test('care counts once per Vietnam day; extra taps only react', () => {
    const at = vnAt('2027-01-10', 9);
    const a = applyCare(emptyCareMeta(), 'pet', at);
    assert.equal(a.counted, true);
    const b = applyCare(a.meta, 'pet', new Date(at.getTime() + 60_000));
    assert.equal(b.counted, false);
    assert.deepEqual(b.meta.careDays, ['2027-01-10']);
    // 23:30 UTC on the 10th is already the 11th in Vietnam.
    const c = applyCare(b.meta, 'pet', new Date('2027-01-10T23:30:00Z'));
    assert.equal(c.counted, true);
    assert.deepEqual(c.meta.careDays, ['2027-01-10', '2027-01-11']);
});

test('bed at night sleeps until 06:00; a day nap is one hour', () => {
    const night = vnAt('2027-01-10', 22);
    const slept = applyCare(emptyCareMeta(), 'sleep', night).meta;
    assert.equal(slept.wakeAt, nextMorning(night).toISOString());
    assert.equal(slept.wakeAt, '2027-01-10T23:00:00.000Z'); // 06:00 on the 11th in Vietnam
    assert.equal(chipMood(base({ meta: slept, now: new Date('2027-01-10T22:00:00Z') })), 'asleep');
    assert.equal(chipMood(base({ meta: slept, now: vnAt('2027-01-11', 8) })), 'happy');
    const nap = applyCare(emptyCareMeta(), 'sleep', vnAt('2027-01-10', 13)).meta;
    assert.equal(Date.parse(nap.wakeAt!) - vnAt('2027-01-10', 13).getTime(), 60 * 60_000);
});

test('away two days or more: one greeting, one gift in a fixed order, the same for 3 or 30 days', () => {
    let m = emptyCareMeta();
    const first = visit(m, vnAt('2027-01-01'));
    assert.equal(first.welcome, null, 'first visit ever: nothing was missed');
    m = first.meta;
    assert.equal(visit(m, vnAt('2027-01-02')).welcome, null, 'one day away is nothing');
    const three = visit(m, vnAt('2027-01-04'));
    const thirty = visit(m, vnAt('2027-01-31'));
    assert.equal(three.welcome?.gift, GIFTS[0]);
    assert.equal(thirty.welcome?.gift, GIFTS[0]);
    assert.equal(thirty.meta.gifts.length, 1);
    assert.ok(AWAY_DAYS === 2);
    // The list goes round in order, never by luck.
    let cur = three.meta;
    let at = vnAt('2027-01-04');
    const got: string[] = [three.welcome!.gift];
    for (let i = 1; i < GIFTS.length + 2; i++) {
        at = new Date(at.getTime() + 3 * 86_400_000);
        const v = visit(cur, at);
        assert.ok(v.welcome, `visit ${i} after 3 days greets`);
        got.push(v.welcome.gift);
        cur = v.meta;
    }
    got.forEach((g, i) => assert.equal(g, GIFTS[i % GIFTS.length]));
});

test('a long sleep ends with the greeting', () => {
    const slept = { ...emptyCareMeta(), lastSeenAt: vnAt('2027-01-01').toISOString(), wakeAt: vnAt('2027-01-09').toISOString() };
    const v = visit(slept, vnAt('2027-01-05'));
    assert.equal(v.meta.wakeAt, null);
});

test('Bạn thân của Chip: 7 different days, not in a row', () => {
    let m = emptyCareMeta();
    const days = ['2027-01-01', '2027-01-03', '2027-01-09', '2027-02-01', '2027-02-14', '2027-03-01', '2027-05-01'];
    days.forEach((d, i) => {
        m = applyCare(m, 'pet', vnAt(d)).meta;
        assert.equal(isChipFriend(m), i + 1 >= FRIEND_DAYS);
    });
});

test('under-18 limit: warn 10 minutes before, asleep at the limit; adults never', () => {
    const limit = 180 * 60_000;
    assert.equal(limitState(true, limit - 11 * 60_000, limit), 'ok');
    assert.equal(limitState(true, limit - 10 * 60_000, limit), 'warn');
    assert.equal(limitState(true, limit, limit), 'hit');
    assert.equal(limitState(false, limit * 2, limit), 'ok');
});

test('growth follows the Journey and never goes back; one trick per rank', () => {
    assert.deepEqual([1, 2, 3, 5, 6, 9, 10].map(growthFor), ['baby', 'baby', 'kid', 'kid', 'grown', 'grown', 'grown']);
    assert.equal(growthFor(null), 'navigator');
    assert.equal(tricksKnown(undefined), 1);
    assert.equal(tricksKnown(4), 4);
    assert.equal(tricksKnown(42), 9);
});

test('stored record is cleaned; the outbox event carries no XP and no free text', () => {
    const m = parseCareMeta({ lastSeenAt: 'nope', doneOn: { feed: '2027-01-01', hack: '2027-01-01', pet: 'x' }, lastFood: 'cake', giftIndex: -3, gifts: ['scarf', 'gold'], hidden: 'yes' });
    assert.deepEqual(m.doneOn, { feed: '2027-01-01' });
    assert.equal(m.lastFood, null);
    assert.equal(m.giftIndex, 0);
    assert.deepEqual(m.gifts, ['scarf']);
    assert.equal(m.hidden, false);
    assert.deepEqual(careEvent('feed', 'chestnut'), { kind: 'track', name: 'chip_care', props: { action: 'feed', food: 'chestnut' } });
    assert.deepEqual(careEvent('pet'), { kind: 'track', name: 'chip_care', props: { action: 'pet' } });
    assert.match(careEvent('pet').name, /^[a-z][a-z0-9_]{1,39}$/);
});

// ── Wording (mục 7: no guilt, no pressure, no money) ─────────────────────────────────────────
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { CHIP_HOME_EN, CHIP_HOME_VI, type ChipHomeCopy } from '../../src/app/[lang]/chip/home/copy';
import { longestSentence } from '../../src/lib/story/chapters';

const strings = (v: unknown): string[] =>
    typeof v === 'string' ? [v] : Array.isArray(v) ? v.flatMap(strings) : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : [];

/** Guilt, pressure and money, in the two languages the rules are written in. */
const BANNED_VI = /nhớ bạn|buồn vì|đói lắm|đói lả quá|bỏ (mình|chip)|đừng đi|chơi thêm|chỉ còn|sắp mất|mua |nạp |trả tiền/i;
const BANNED_EN = /miss(es)? you|sad (that|because)|starving|don'?t (go|leave)|one more (game|round)|play more|only \d|hurry|buy |pay /i;

test('Chip never guilts, presses or sells, in Vietnamese and English', () => {
    for (const s of strings(CHIP_HOME_VI)) assert.doesNotMatch(s, BANNED_VI, s);
    for (const s of strings(CHIP_HOME_EN)) assert.doesNotMatch(s, BANNED_EN, s);
    for (const s of strings(CHIP_HOME_VI)) assert.ok(longestSentence(s) <= 20, `too long: ${s}`);
});

test('every language has the whole page and the same placeholders', async () => {
    const dir = path.join(__dirname, '../../src/app/[lang]/chip/home/copy-locales');
    const langs = readdirSync(dir).map((f) => f.replace(/\.ts$/, ''));
    assert.deepEqual(langs.sort(), ['ar', 'es', 'fr', 'hi', 'it', 'ja', 'ko', 'pt', 'ru', 'zh']);
    const holes = (c: ChipHomeCopy) => strings(c).flatMap((s) => s.match(/\{\w+\}/g) ?? []).sort().join();
    for (const lang of langs) {
        const c = ((await import(`../../src/app/[lang]/chip/home/copy-locales/${lang}`)) as { default: ChipHomeCopy }).default;
        assert.equal(strings(c).length, strings(CHIP_HOME_EN).length, lang);
        assert.equal(holes(c), holes(CHIP_HOME_EN), lang);
        assert.equal(c.tricks.length, 9, lang);
    }
});

// ── Đợt 2: vườn chung, sổ tay, cầu g9kc_mood, huy hiệu Bạn thân ─────────────────────────────
import { DIARY_MAX, diaryStart, shapeGarden } from '../../src/lib/chip/garden';
import { MOOD_BRIDGE_KEY, isNight, moodBridgeValue } from '../../src/lib/chip/care';
import { computeDataBadges } from '../../src/lib/player/badges';

test('family diary: day only, one line per person/action/day, paused members left out, no ranking', () => {
    const members = [
        { playerId: 'me', nickname: 'Minh', sharePaused: false },
        { playerId: 'dad', nickname: 'Bố', sharePaused: false },
        { playerId: 'aunt', nickname: 'Cô Lan', sharePaused: true },
    ];
    const rows = [
        { playerId: 'dad', day: '2027-01-10', props: { action: 'feed', food: 'chestnut' } },
        { playerId: 'dad', day: '2027-01-10', props: { action: 'feed', food: 'apple' } },
        { playerId: 'me', day: '2027-01-10', props: { action: 'pet' } },
        { playerId: 'aunt', day: '2027-01-10', props: { action: 'pet' } },
        { playerId: 'dad', day: '2027-01-09', props: { action: 'sleep' } },
        { playerId: 'me', day: '2027-01-09', props: { action: 'hack' } },
        { playerId: 'stranger', day: '2027-01-09', props: { action: 'pet' } },
    ];
    const g = shapeGarden({ id: 'g1', name: 'Nhà mình' }, members, rows, 'me');
    assert.deepEqual(g.members, [{ nickname: 'Minh', me: true }, { nickname: 'Bố', me: false }]);
    assert.deepEqual(g.diary, [
        { day: '2027-01-10', who: 'Bố', me: false, action: 'feed', food: 'chestnut' },
        { day: '2027-01-10', who: 'Minh', me: true, action: 'pet' },
        { day: '2027-01-09', who: 'Bố', me: false, action: 'sleep' },
    ]);
    for (const l of g.diary) assert.deepEqual(Object.keys(l).filter((k) => /time|at|count|rank/i.test(k)), []);
    const many = Array.from({ length: 100 }, (_, i) => ({ playerId: 'dad', day: `2027-01-${String((i % 28) + 1).padStart(2, '0')}`, props: { action: ['feed', 'pet', 'sleep'][i % 3] } }));
    assert.ok(shapeGarden({ id: 'g', name: 'n' }, members, many, 'me').diary.length <= DIARY_MAX);
    assert.equal(diaryStart('2027-01-10'), '2027-01-04');
});

test('mood bridge for chip-kit carries the label and the time, nothing else', () => {
    assert.equal(MOOD_BRIDGE_KEY, 'g9kc_mood');
    const v = JSON.parse(moodBridgeValue('sleepy', new Date(1000)));
    assert.deepEqual(v, { m: 'sleepy', at: 1000 });
});

test('"Bạn thân của Chip" badge: 7 then 30 different days of care', () => {
    const base = { gamesPlayed: 0, longestStreak: 0, personalBests: 0, qualifiedReferrals: 0 };
    assert.equal(computeDataBadges(base).find((b) => b.id === 'chipFriend'), undefined, 'not listed without the number');
    const b6 = computeDataBadges({ ...base, chipCareDays: 6 }).find((b) => b.id === 'chipFriend')!;
    assert.equal(b6.tier, 0);
    assert.equal(b6.next, 7);
    const b7 = computeDataBadges({ ...base, chipCareDays: 7 }).find((b) => b.id === 'chipFriend')!;
    assert.equal(b7.tier, 1);
    assert.equal(b7.nameKey, 'badge.chipFriend.name');
});

test('the first frame never reads the clock, so a page built by day and opened at night hydrates (React #418)', () => {
    const src = readFileSync(path.join(process.cwd(), 'src/lib/chip/use-chip-care.ts'), 'utf8');
    assert.ok(!/useState\(\s*\(\)\s*=>\s*new Date\(\)\s*\)/.test(src), 'no clock in the initial state');
    assert.match(src, /useState<Date \| null>\(null\)/);
    // The stand-in clock is daytime in Vietnam, the same on server and client.
    const m = src.match(/const FIRST_FRAME = new Date\('([^']+)'\)/);
    assert.ok(m, 'FIRST_FRAME constant');
    assert.equal(isNight(new Date(m![1])), false);
});
