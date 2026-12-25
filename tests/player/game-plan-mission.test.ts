/**
 * Game Plan and the mission (docs/quy-tac/01-san-pham.md, 17/12/2026):
 * "Chung tay chăm sóc thế giới con người được trao tặng, và thương yêu nhau".
 * No quotation, reference or religious word in the copy players see; care and
 * together axes pick the right games; banned games never get picked; progress
 * counts deeds.
 */
import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { translations } from '../../src/constants/translations';
import { buildGamePlan, looksLikeIntent, parseIntent } from '../../src/lib/gamePlan';
import { playComboGames, allPlayComboGames } from '../../src/data/playcombo-games';
import { isRemovedGame } from '../../src/data/playcombo';
import { minAge } from '../../src/data/age-ratings';
import { TOGETHER_IDS } from '../../src/lib/shelves/lobby';
import { mergeProgress, validate } from '../../src/lib/gamePlanProgress';
import { plansFromEvents } from '../../src/lib/player/planEvents';

const PLAN_KEY = /^(search\.plan\.|play\.planBar\.|passport\.|badges\.plans)/;
/** Words the owner ruled out of player-facing copy, in the 12 languages. */
const FORBIDDEN = [
    /Chúa/, /Kinh Thánh/i, /\bLễ /, /Thẻ Ánh Sáng/,
    /\bBible\b/i, /\bGod\b/, /\bLord\b/, /Biblia/i, /Bibbia/i, /Bíblia/i, /Библи/i, /\bБог/, /\bDieu\b/, /\bDios\b/, /\bDeus\b/,
    /圣经/, /上帝/, /聖書/, /성경/, /하나님/, /बाइबिल/, /الكتاب المقدس/, /\bالله\b/,
];
/** A chapter-and-verse reference: "Ga 15,12", "Lc 11,28", "1 Cr 13,4", "Mt 22:37". */
const VERSE_REF = /(^|[^\p{L}\d])(\d\s?)?\p{Lu}\p{Ll}{0,2}\.?\s?\d{1,3}[,:]\d{1,3}/u;

const WISHES = [
    'bé 7 tuổi hay sợ bảng cửu chương',
    'dạy con chăm sóc môi trường và trái đất',
    'cuối tuần chơi cùng gia đình thương yêu nhau',
    'rèn sự tập trung và kiên nhẫn',
    'học tiếng anh mỗi ngày',
    'tìm hiểu vũ trụ và khoa học',
    'St 1,27',
    'Ga 15,12 yêu thương nhau',
    'game bắn súng kịch tính cho bạn bè',
    'đánh bài poker casino với bạn bè cuối tuần',
    'something random that matches nothing at all here',
];

test('Game Plan copy shows no quotation, reference or religious word, in all 12 languages', () => {
    const codes = Object.keys(translations);
    assert.equal(codes.length, 12);
    for (const [code, table] of Object.entries(translations)) {
        for (const [key, value] of Object.entries(table as Record<string, string>)) {
            if (!PLAN_KEY.test(key)) continue;
            for (const word of FORBIDDEN) assert.ok(!word.test(value), `${code} ${key}: "${value}" has ${word}`);
            assert.ok(!VERSE_REF.test(value), `${code} ${key}: "${value}" looks like a chapter-verse reference`);
        }
    }
});

test('every new Game Plan string exists in all 12 languages', () => {
    const keys = Object.keys(translations.vi).filter((k) => PLAN_KEY.test(k));
    for (const [code, table] of Object.entries(translations)) {
        for (const key of keys) assert.ok((table as Record<string, string>)[key], `${code} misses ${key}`);
    }
});

test('the panel and the play bar never render a typed reference', () => {
    for (const file of ['src/components/search/game-plan-panel.tsx', 'src/components/play/plan-stage-bar.tsx']) {
        const src = readFileSync(file, 'utf8');
        assert.ok(!/intent\.verse/.test(src), `${file} renders intent.verse`);
        assert.ok(!/verseCard/.test(src), `${file} uses the old verse card`);
    }
});

test('a typed reference still reaches an axis, only on the understanding side', () => {
    const care = parseIntent('St 2,15');
    assert.ok(care.virtues.includes('care'));
    assert.ok(looksLikeIntent('Ga 15,12'));
    assert.ok(parseIntent('Ga 15,12').virtues.includes('friendship'));
});

test('caring for the world: the care axis, the folding game and real citizen science', () => {
    const wish = 'dạy con chăm sóc môi trường và trái đất';
    assert.ok(looksLikeIntent(wish));
    assert.ok(parseIntent(wish).virtues.includes('care'));
    const plan = buildGamePlan(wish);
    assert.deepEqual(plan.scienceLinks.map((l) => l.name), ['Foldit', 'Eterna', 'Phylo']);
    for (const link of plan.scienceLinks) assert.match(link.url, /^https:\/\//);
    // A plan about something else does not claim science.
    assert.deepEqual(buildGamePlan('bé 7 tuổi hay sợ bảng cửu chương').scienceLinks, []);
    // Science and space too, led by the folding learning game.
    const science = buildGamePlan('tìm hiểu vũ trụ và khoa học');
    assert.equal(science.scienceLinks.length, 3);
    assert.equal(science.stages[1].picks[0].game.id, 'g9k-gap-chuoi');
});

test('loving one another: a plan about family or friends closes on a game for two', () => {
    for (const wish of ['cuối tuần chơi cùng gia đình thương yêu nhau', 'giúp bạn và chia sẻ với bạn bè', 'Ga 15,12']) {
        const plan = buildGamePlan(wish);
        assert.equal(plan.together, true, wish);
        const closer = plan.stages[2].picks[0];
        assert.ok(TOGETHER_IDS.includes(closer.game.id), `${wish}: ${closer.game.id}`);
        assert.equal(closer.reasonKey, 'search.plan.pick3Together');
    }
    assert.equal(buildGamePlan('rèn sự tập trung và kiên nhẫn').together, false);
});

test('a plan never picks a removed, gambling, hidden, out-of-selection or 16+ game', () => {
    const selected = new Set(playComboGames.map((g) => g.id));
    const byId = new Map(allPlayComboGames.map((g) => [g.id, g]));
    for (const wish of WISHES) {
        const ids = buildGamePlan(wish).stages.flatMap((s) => s.picks.map((p) => p.game.id));
        assert.equal(ids.length, 4, wish);
        assert.equal(new Set(ids).size, ids.length, `${wish}: duplicate pick`);
        for (const id of ids) {
            const game = byId.get(id)!;
            assert.ok(selected.has(id), `${wish}: ${id} is not in the selection`);
            assert.ok(!isRemovedGame(game), `${wish}: ${id} is removed`);
            assert.ok(!['cards', 'mahjong'].includes(game.category), `${wish}: ${id} is a card/mahjong game`);
            assert.ok(minAge(game) < 16, `${wish}: ${id} is 16+`);
        }
        // Hidden by the admin, or rated 16+ by the admin: never picked.
        const hidden = ids.slice(0, 2);
        const ratings = Object.fromEntries(ids.slice(2).map((id) => [id, '16+']));
        const again = buildGamePlan(wish, hidden, ratings).stages.flatMap((s) => s.picks.map((p) => p.game.id));
        for (const id of ids) assert.ok(!again.includes(id), `${wish}: ${id} came back`);
    }
});

test('the same goal always gives the same plan (shared links reproduce it)', () => {
    for (const wish of WISHES) {
        const a = JSON.stringify(buildGamePlan(wish));
        assert.equal(JSON.stringify(buildGamePlan(wish)), a, wish);
    }
});

test('progress counts deeds: stages played together survive merge and sync', () => {
    const a = validate({ v: 1, term: 'gia đình', done: [1], together: [1], current: 2, updated: 10 });
    const b = validate({ v: 1, term: '', done: [2], together: [2, 7], current: 1, updated: 20 });
    assert.deepEqual(b?.together, [2]);
    assert.deepEqual(mergeProgress(a, b)?.together, [1, 2]);
    // Old records without the field keep their exact shape.
    assert.equal('together' in (validate({ v: 1, term: 'x', done: [1], current: 2, updated: 1 }) ?? {}), false);
    assert.equal(validate({ v: 1, term: 'x', done: [1], together: 'yes' as unknown as number[], current: 2, updated: 1 }), null);
    const rebuilt = plansFromEvents([
        { props: { termKey: 'abc', term: 'gia đình', stage: 1 }, at: 1 },
        { props: { termKey: 'abc', stage: 3, together: true }, at: 2 },
    ]);
    assert.deepEqual(rebuilt[0].progress.done, [1, 3]);
    assert.deepEqual(rebuilt[0].progress.together, [3]);
});
