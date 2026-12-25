import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { DECOR_ITEMS, FESTIVALS, TET_DAYS, TRUNG_THU_DAYS, decorWindows, nextDecor, seasonalDecorOn, vnDayOf } from '../../src/lib/friends/seasonal-decor';
import { STOP_COLOUR, shipStop, stageStops } from '../../src/lib/universe/rules';
import { STORY_CHAPTERS } from '../../src/data/story/chapters';
import { MAX_SENTENCE_WORDS, longestSentence, sentences } from '../../src/lib/story/chapters';
import { CHIP_LINES, chipLinesFor } from '../../src/lib/story/chip-lines';
import { RELEASED_UP_TO, STAGE_COUNT, viewJourney } from '../../src/lib/journey/stages';

/** Source without comments, so a word in a comment does not count as code. */
const code = (file: string) => readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

// ── Seasonal decorations (theme lễ hội → đồ trang trí theo mùa) ──

test('Noel decorations go up on 15/12 and come down after 01/01', () => {
    assert.equal(seasonalDecorOn('2026-12-14'), null);
    assert.equal(seasonalDecorOn('2026-12-15')?.festival, 'noel');
    assert.equal(seasonalDecorOn('2026-12-25')?.until, '2027-01-01');
    assert.equal(seasonalDecorOn('2027-01-01')?.festival, 'noel');
    assert.equal(seasonalDecorOn('2027-01-02'), null);
});

test('Tết decorations: a week before mùng 1 to Rằm tháng Giêng', () => {
    assert.equal(TET_DAYS[2027], '2027-02-06');
    assert.equal(seasonalDecorOn('2027-01-29'), null);
    assert.equal(seasonalDecorOn('2027-01-30')?.festival, 'tet');
    assert.equal(seasonalDecorOn('2027-02-20')?.festival, 'tet');
    assert.equal(seasonalDecorOn('2027-02-21'), null);
});

test('Trung Thu decorations: a week before Rằm tháng Tám to the day after', () => {
    assert.equal(TRUNG_THU_DAYS[2027], '2027-09-15');
    assert.equal(seasonalDecorOn('2027-09-07'), null);
    assert.equal(seasonalDecorOn('2027-09-08')?.festival, 'trungthu');
    assert.equal(seasonalDecorOn('2027-09-16')?.festival, 'trungthu');
    assert.equal(seasonalDecorOn('2027-09-17'), null);
});

test('windows never overlap, every festival has items, and nothing is random', () => {
    for (let year = 2027; year <= 2031; year++) {
        const w = decorWindows(year).sort((a, b) => a.from.localeCompare(b.from));
        assert.equal(w.length, 4, `${year}: Noel, Tết, Trung Thu, Noel`);
        for (let i = 1; i < w.length; i++) assert.ok(w[i].from > w[i - 1].until, `${year}: ${w[i - 1].festival} overlaps ${w[i].festival}`);
    }
    for (const f of FESTIVALS) assert.ok(DECOR_ITEMS.filter((i) => i.festival === f).length >= 2, f);
    assert.equal(new Set(DECOR_ITEMS.map((i) => i.id)).size, DECOR_ITEMS.length);
    // Past the lunar table only Noel remains (add the years before 2031 ends).
    assert.equal(seasonalDecorOn('2040-02-01'), null);
    assert.equal(seasonalDecorOn('2040-12-20')?.festival, 'noel');
    assert.doesNotMatch(code('src/lib/friends/seasonal-decor.ts'), /Math\.random|randomInt|price|coin/i);
});

test('the next window and the Vietnam day', () => {
    assert.deepEqual(nextDecor('2027-01-05'), { festival: 'tet', from: '2027-01-30', until: '2027-02-20' });
    assert.equal(nextDecor('2027-12-20')?.festival, 'tet');
    // 17:00 UTC is midnight in Vietnam.
    assert.equal(vnDayOf(new Date('2026-12-14T16:59:00Z')), '2026-12-14');
    assert.equal(vnDayOf(new Date('2026-12-14T17:00:00Z')), '2026-12-15');
});

// ── Coordinates and themes are gone ──

test('a group gets no coordinates and no theme any more', () => {
    const planet = code('src/lib/friends/planet.ts');
    assert.doesNotMatch(planet, /posX|posY|posZ|planetTheme|randomInt|withFreshPos|birthTheme/);
    assert.match(planet, /theme: GROUP_PLANET/);
    const settings = code('src/components/group/planet-settings.tsx');
    assert.doesNotMatch(settings, /s1\.setTheme|planetImage|onMove\(\)|s1\.move/);
    // Greeting, the map switch and deputies stay.
    assert.match(settings, /s1\.setGreeting/);
    assert.match(settings, /s1\.setMap/);
    assert.match(settings, /s1\.setDeputies/);
    const create = code('src/app/api/friends/route.ts');
    assert.doesNotMatch(create, /ensurePos/);
});

test('the two groups that exist keep their XP and start at stage 1', () => {
    // No JourneyStage row yet: the journey counts all of planetXp towards Trái Đất.
    const v = viewJourney('GROUP', 89, 2, []);
    assert.equal(v.done, 0);
    assert.equal(v.current, 1);
    assert.equal(v.have, 89);
    assert.equal(v.target, 3000);
    // And the 9K map counts such a group on stage 1.
    assert.match(code('src/lib/universe/server.ts'), /NOT EXISTS \(SELECT 1 FROM "JourneyStage" j WHERE j\."groupId" = g\."id"\)/);
});

// ── 9K map: which stage each ship is on ──

test('the road has 10 stages and a finish, totals only', () => {
    const stops = stageStops({ groups: [3, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0], players: [10, 2, 0, 0, 0, 0, 0, 0, 0, 0, 1] });
    assert.equal(stops.length, STAGE_COUNT + 1);
    assert.deepEqual(stops.map((s) => s.total).slice(0, 3), [13, 3, 0]);
    assert.equal(stops[10].id, 'finished');
    assert.equal(stops[10].total, 1);
    assert.equal(stops.filter((s) => s.n <= STAGE_COUNT && s.released).length, RELEASED_UP_TO);
    for (const s of stops) assert.match(STOP_COLOUR[s.id], /^#[0-9a-f]{6}$/);
    for (const s of stops) assert.deepEqual(Object.keys(s).sort(), ['expected', 'groups', 'id', 'n', 'players', 'released', 'total']);
    assert.equal(shipStop(0), 1);
    assert.equal(shipStop(3), 4);
    assert.equal(shipStop(10), 11);
    assert.equal(shipStop(99), 11);
});

test('the public stages route sends totals only and the map never shows a family group', () => {
    const route = code('src/app/api/universe/stages/route.ts');
    assert.match(route, /universeStops/);
    assert.doesNotMatch(route, /getUserId|name|nickname/);
    const server = code('src/lib/universe/server.ts');
    assert.match(server, /g\."kind" = 'FRIENDS' AND g\."onMap"/);
    for (const f of ['src/app/[lang]/universe/universe-view.tsx', 'src/app/[lang]/universe/[groupId]/visit-view.tsx', 'src/components/universe/stage-road.tsx']) {
        assert.doesNotMatch(code(f), /Coords|\.x\b|posX|planetTheme\(/, f);
    }
});

// ── Chip ──

const allChipText = () => [...STORY_CHAPTERS.flatMap((c) => [...c.lines, c.closing]), ...Object.values(CHIP_LINES).flatMap((l) => [...(l ?? [])])];

test('every sentence Chip says is at most 20 words', () => {
    assert.deepEqual(sentences('Một hai. Ba bốn! Năm?'), ['Một hai.', 'Ba bốn!', 'Năm?']);
    for (const line of allChipText()) assert.ok(longestSentence(line) <= MAX_SENTENCE_WORDS, `too long: ${line}`);
});

test('no more "9 mảnh ký ức" or "Màn Sương Quên"', () => {
    const files = ['src/data/story/chapters.ts', 'src/lib/story/chapters.ts', 'src/lib/story/chip-lines.ts', 'src/lib/story/server.ts'];
    for (const f of files) assert.doesNotMatch(code(f), /ký ức|Sương|mảnh|memor|fog/i, f);
    for (const t of allChipText()) assert.doesNotMatch(t, /ký ức|Sương Quên/i);
});

test('Chip only talks about stages the ship has opened and that are out', () => {
    assert.deepEqual(chipLinesFor(0).map((x) => x.stage), ['earth']);
    assert.deepEqual(chipLinesFor(1).map((x) => x.stage), ['earth', 'moon']);
    // A fast ship waiting at an unreleased stage hears nothing about it.
    assert.deepEqual(chipLinesFor(9).map((x) => x.stage), ['earth', 'moon']);
    for (const c of STORY_CHAPTERS) assert.ok(c.stage <= RELEASED_UP_TO, `chapter ${c.n} is for a stage that is not out`);
});

// ── Strings ──

test('every J4 key exists in all 12 languages, right under the J4 marker', () => {
    const marker = '// ── J4 Bản đồ 9K, cài đặt, Chip';
    const vi = readFileSync('src/constants/i18n/vi.ts', 'utf8');
    const keys = [...vi.matchAll(/^\s+"(j4\.[^"]+)":/gm)].map((m) => m[1]);
    assert.ok(keys.length >= 40);
    for (const lang of ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it']) {
        const src = readFileSync(`src/constants/i18n/${lang}.ts`, 'utf8');
        const at = src.indexOf(marker);
        assert.ok(at > 0, `${lang}: no marker`);
        const after = src.slice(at, at + 40_000);
        for (const k of keys) assert.ok(after.includes(`"${k}":`), `${lang}: ${k}`);
    }
    for (const id of ['earth', 'moon', 'mars', 'venus', 'mercury', 'jupiter', 'saturn', 'uranus', 'neptune', 'sun', 'finished']) assert.ok(keys.includes(`j4.stage.${id}`), id);
    for (const f of FESTIVALS) assert.ok(keys.includes(`j4.decor.${f}`), f);
    for (const i of DECOR_ITEMS) assert.ok(keys.includes(`j4.decor.item.${i.id}`), i.id);
});
