import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { STORY_CHAPTERS } from '../../src/data/story/chapters';
import {
    MAX_CHAPTER_WORDS,
    chapterWords,
    fillGroup,
    findChapter,
    latestChapter,
    nextLockedChapter,
    parseChapterNumber,
    unlockedChapters,
} from '../../src/lib/story/chapters';
import { TET_2027_GROUP, countDay, dayMet, daysToCount, festivalShown, festivalView, vnDayEnd } from '../../src/lib/story/festival';
import { TET_2027 } from '../../src/lib/events/seasonal';

// ── T1 · chapters (Mùa 1 · Hệ Mặt Trời since J4) ──

test('one short chapter per released stage, in stage order, with new codes', () => {
    for (const stage of [1, 2]) assert.ok(STORY_CHAPTERS.some((c) => c.stage === stage), `no chapter for stage ${stage}`);
    STORY_CHAPTERS.forEach((c, i) => {
        assert.equal(c.n, 10 + c.stage, 'chapter code is 10 + stage');
        if (i) assert.ok(c.stage > STORY_CHAPTERS[i - 1].stage, 'stages go up with chapters');
        assert.ok(c.lines.length >= 2 && c.lines.length <= 4, `chapter ${c.n}: 2–4 lines`);
        assert.ok(chapterWords(c) <= MAX_CHAPTER_WORDS, `chapter ${c.n} reads over a minute (${chapterWords(c)} words)`);
        for (const f of [c.title, c.titleEn, c.summaryEn, c.arc, c.arcEn, c.closing]) assert.ok(f.trim().length > 0);
    });
});

test('chapters stay neutral and clean: no religion, no money, no gambling, nobody dies', () => {
    const banned = [
        /tôn giáo/i, /\bchùa\b/i, /nhà thờ/i, /\bphật\b/i, /\bchúa\b/i, /thần linh/i, /\bcúng\b/i, /thờ cúng/i, /đạo giáo/i, /ông táo/i,
        /lì xì/i, /tiền/i, /xổ số/i, /cá cược/i, /\bcược\b/i, /đỏ đen/i, /quay thưởng/i, /hộp quà/i, /\bnft\b/i,
        /\bchết\b/i, /giết/i, /máu/i,
        /religio/i, /\bgod\b/i, /temple/i, /church/i, /money/i, /gambl/i, /\bbet\b/i, /lottery/i, /\bdie[sd]?\b/i, /kill/i,
    ];
    for (const c of STORY_CHAPTERS) {
        const text = [c.title, c.titleEn, c.summaryEn, c.arc, c.arcEn, ...c.lines, c.closing].join('\n');
        for (const re of banned) assert.ok(!re.test(text), `chapter ${c.n} matches ${re}`);
    }
});

test('a chapter opens when the ship reaches its stage', () => {
    // done = stages completed; the ship is on stage done + 1.
    assert.deepEqual(unlockedChapters(0).map((c) => c.stage), [1]);
    assert.deepEqual(unlockedChapters(1).map((c) => c.stage), [1, 2]);
    assert.equal(latestChapter(0)?.stage, 1);
    assert.equal(nextLockedChapter(0)?.stage, 2);
    assert.equal(latestChapter(9)?.n, STORY_CHAPTERS[STORY_CHAPTERS.length - 1].n);
    assert.equal(nextLockedChapter(9), null);
});

test('chapter numbers from the address are whole numbers 1–99 only', () => {
    assert.equal(parseChapterNumber('3'), 3);
    assert.equal(parseChapterNumber('42'), 42);
    for (const bad of ['0', '03', '100', '-1', '1.5', 'abc', '', '3 ']) assert.equal(parseChapterNumber(bad), null, bad);
    assert.equal(findChapter(99), null);
    // Old Vòng 1 codes are gone: their read marks never count for the new chapters.
    for (let n = 1; n <= 10; n++) assert.equal(findChapter(n), null, String(n));
    assert.equal(findChapter(12)?.title, 'Người bạn đồng hành');
});

test("the group's name goes into every {group}", () => {
    assert.equal(fillGroup('{group} ơi, chào {group}!', 'Lớp 10A'), 'Lớp 10A ơi, chào Lớp 10A!');
    for (const c of STORY_CHAPTERS) assert.ok(c.lines.some((l) => l.includes('{group}')), `chapter ${c.n} never names the group`);
});

// ── T2 · Tết group goal ──

const join = (playerId: string, iso: string) => ({ playerId, joinedAt: new Date(iso) });

test('a day is met with at least half of the group', () => {
    assert.equal(dayMet(1, 1), true);
    assert.equal(dayMet(1, 2), true);
    assert.equal(dayMet(1, 3), false);
    assert.equal(dayMet(2, 3), true);
    assert.equal(dayMet(2, 4), true);
    assert.equal(dayMet(0, 0), false);
});

test('a member who joins later does not pull past days down', () => {
    const members = [join('a', '2027-01-01T00:00:00Z'), join('b', '2027-01-01T00:00:00Z'), join('c', '2027-02-02T03:00:00Z')];
    // Day 1 (30/01): c had not joined; a alone is half of {a, b}.
    assert.deepEqual(countDay('2027-01-30', members, new Set(['a'])), { players: 1, members: 2, met: true });
    // 02/02 Vietnam time ends at 2027-02-02T17:00Z: c joined at 10:00 that day, so counts.
    assert.deepEqual(countDay('2027-02-02', members, new Set(['a'])), { players: 1, members: 3, met: false });
    assert.equal(vnDayEnd('2027-02-02').toISOString(), '2027-02-02T17:00:00.000Z');
    // A player outside the group never counts.
    assert.equal(countDay('2027-01-30', members, new Set(['z'])).players, 0);
});

test('the goal uses the Tết 2027 event window: 14 days, 9 needed, lanterns through tháng Giêng', () => {
    assert.equal(TET_2027_GROUP.event, TET_2027);
    assert.equal(TET_2027_GROUP.goalDays, 9);
    assert.deepEqual(daysToCount(TET_2027_GROUP, '2027-02-01'), ['2027-01-30', '2027-01-31', '2027-02-01']);
    assert.equal(daysToCount(TET_2027_GROUP, '2027-03-01').length, 14);
    assert.equal(daysToCount(TET_2027_GROUP, '2027-01-01').length, 0);
    assert.ok(TET_2027_GROUP.lanternUntil > TET_2027.end);
});

test('the 14-day grid: met, missed, today and future', () => {
    const met = new Set(['2027-01-30', '2027-01-31', '2027-02-01', '2027-02-02', '2027-02-03']);
    const v = festivalView(TET_2027_GROUP, '2027-02-04', met, false);
    assert.equal(v.days.length, 14);
    assert.equal(v.phase, 'live');
    assert.equal(v.metDays, 5);
    assert.deepEqual(v.days.slice(0, 7).map((d) => d.state), ['met', 'met', 'met', 'met', 'met', 'today', 'future']);
    assert.equal(v.todayMet, false);
    assert.equal(v.reached, false);
    assert.equal(v.lanterns, false);

    const later = festivalView(TET_2027_GROUP, '2027-02-06', met, false);
    assert.equal(later.days[5].state, 'missed');
    assert.equal(later.days[7].state, 'today');
});

test('nine met days light the lanterns until the end of tháng Giêng, then they come down', () => {
    const nine = new Set(Array.from({ length: 9 }, (_, i) => `2027-02-0${i + 1}`));
    const v = festivalView(TET_2027_GROUP, '2027-02-10', nine, false);
    assert.equal(v.reached, true);
    assert.equal(v.lanterns, true);
    assert.equal(festivalView(TET_2027_GROUP, '2027-03-07', nine, true).lanterns, true);
    assert.equal(festivalView(TET_2027_GROUP, '2027-03-08', nine, true).lanterns, false);
    // A stored reward stands even if the grid is read before it is complete.
    assert.equal(festivalView(TET_2027_GROUP, '2027-02-20', new Set(), true).reached, true);
});

test('the story card mentions Tết from the announcement until the last day', () => {
    assert.equal(festivalShown(TET_2027_GROUP, '2027-01-22'), false);
    assert.equal(festivalShown(TET_2027_GROUP, '2027-01-23'), true);
    assert.equal(festivalShown(TET_2027_GROUP, '2027-02-12'), true);
    assert.equal(festivalShown(TET_2027_GROUP, '2027-02-13'), false);
});

test('every story key exists in all 12 languages, right under the S3 marker', () => {
    const vi = readFileSync('src/constants/i18n/vi.ts', 'utf8');
    const keys = [...vi.matchAll(/^\s+"(story\.[^"]+)":/gm)].map((m) => m[1]);
    assert.ok(keys.length >= 30);
    for (const lang of ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it']) {
        const src = readFileSync(`src/constants/i18n/${lang}.ts`, 'utf8');
        const after = src.slice(src.indexOf('// ── S3 Mạch truyện'), src.indexOf('// ── S4 '));
        for (const k of keys) assert.ok(after.includes(`"${k}":`), `${lang}: ${k}`);
    }
});

test('the group page links never prefetch a chapter (opening one marks it read)', () => {
    for (const f of ['src/components/story/story-entry.tsx', 'src/app/[lang]/friends/[id]/story/story-list-view.tsx']) {
        const src = readFileSync(f, 'utf8');
        for (const m of src.matchAll(/<Link\s[^>]*href=\{storyHref\(groupId, c\.n\)\}[^>]*>/g)) assert.match(m[0], /prefetch=\{false\}/, f);
    }
});
