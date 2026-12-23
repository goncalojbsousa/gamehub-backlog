/** Chip as a study guide (docs/nghiep-vu/100-chip-huong-dan-hoc.md): subjects, the learning plan, the review schedule. */
import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { translations } from '../../src/constants/translations';
import { EDUCATION_GAMES } from '../../src/data/education';
import { playComboGames } from '../../src/data/playcombo-games';
import { buildGamePlan } from '../../src/lib/gamePlan';
import { afterReview, dueAt, GAPS, isDue, mergeReviews, planDays, schedule } from '../../src/lib/learn/review';
import { COMING_GAMES, SUBJECTS, nearGames, soonFor, subjectGames, subjectOf, type Subject } from '../../src/lib/learn/subjects';
import { ASK_SUBJECTS } from '../../src/lib/search/ask';
import { clarify } from '../../src/lib/search/clarify';
import { answerQuestion, readQuestion } from '../../src/lib/search/finder';
import { searchArcadeGames } from '../../src/lib/searchArcade';
import { sanitizeInput } from '../../src/utils/sanitizeInput';

const subject = (q: string) => subjectOf(readQuestion(q));

test('"học anh văn", with or without a space after it, is learning English', () => {
    for (const q of ['học anh văn', 'học anh văn ', '  Học   Anh Văn', 'hoc anh van', 'HỌC ANH VĂN']) {
        assert.equal(subject(q), 'english', q);
        assert.equal(readQuestion(q).rest, '', q);
        const a = answerQuestion(q);
        assert.ok(a.study?.ready && a.picks.length >= 4, q);
        assert.ok(a.picks.every((p) => subjectGames('english').includes(p.game.id)), q);
        assert.ok(searchArcadeGames(q).length > 0, q);
    }
});

test('"game học anh" is understood: nothing asked back, no title found by the word "game"', () => {
    const read = readQuestion('game học anh');
    assert.equal(subjectOf(read), 'english');
    assert.deepEqual(clarify(read).cards, []);
    assert.ok(answerQuestion('game học anh').values.length > 0);
    assert.ok(searchArcadeGames('game học anh').every((g) => subjectGames('english').includes(g.id)));
});

test('the everyday names of every subject', () => {
    const words: Record<Subject, string[]> = {
        english: ['anh văn', 'tiếng Anh', 'English', 'anh ngữ', 'ngoại ngữ'],
        math: ['toán', 'tính nhẩm', 'phân số', 'math'],
        physics: ['lý', 'vật lý', 'vật lí', 'hoc ly'],
        chemistry: ['hoá học', 'hóa học', 'môn hoá'],
        biology: ['sinh', 'con vật', 'sinh học', 'mon sinh'],
        health: ['cơ thể người'],
        geography: ['địa', 'bản đồ', 'dia ly', 'địa lí'],
        history: ['sử', 'lịch sử', 'LICH SU'],
        coding: ['lập trình', 'code', 'tin học', 'thuật toán'],
        music: ['nhạc', 'âm nhạc', 'hoc nhac'],
        astronomy: ['thiên văn', 'hệ mặt trời'],
        energy: ['năng lượng', 'điện gió'],
    };
    for (const [want, list] of Object.entries(words)) for (const q of list) assert.equal(subject(q), want, q);
});

test('everyday words that only contain a subject stay what they are', () => {
    for (const q of ['game cho học sinh', 'game Giáng Sinh', 'quà sinh nhật', 'sinh tồn', 'sử dụng chuột', 'an toàn giao thông', 'quản lý cửa hàng', 'khoa học', 'học sinh tiểu học']) assert.equal(subject(q), null, q);
    assert.equal(readQuestion('game cho học sinh').study, false);
    assert.equal(readQuestion('khoa học').study, false);
});

test('"game học" says learning and no subject: one question, which subject', () => {
    assert.deepEqual(clarify(readQuestion('game học')).cards.map((c) => c.facet), ['subject']);
    assert.deepEqual(clarify(readQuestion('game học'), { skip: true }).cards, []);
});

test('a subject chip and an age chip read back in all 12 languages', () => {
    for (const [code, table] of Object.entries(translations)) {
        const say = table as Record<string, string>;
        for (const s of ASK_SUBJECTS) assert.equal(subject(`x, ${say[`finder.say.subject.${s}`]}`), s, `${code} ${s}`);
    }
    for (const age of ['6–8 tuổi', '6–8 yrs', '6–8 岁', '6–8 años', '6–8 साल', '6–8 سنوات', '6–8 ans', '6–8 anos', '6–8 лет', '6–8 歳', '6–8 살', '6–8 anni']) assert.equal(readQuestion(`toán, ${age}`).age, 6, age);
    assert.equal(readQuestion('toán lớp 3').age, 8);
});

test('a subject without a game says so, with the nearest games and what is being made', () => {
    for (const s of SUBJECTS) {
        const shelf = (id: string) => playComboGames.some((g) => g.id === id);
        assert.ok(subjectGames(s).some(shelf) || nearGames(s).some(shelf), `${s} has something to show`);
    }
    // Every teaching game hidden: the same answer whatever has reached the shelf since.
    const a = answerQuestion('học vật lý', { hidden: subjectGames('physics') });
    assert.equal(a.study?.ready, false);
    assert.ok(a.picks.length > 0 && a.picks.every((p) => p.why[0] === 'near'));
});

test('a game listed on the learning-games page is known to Chip under the same subject', () => {
    const same: Record<string, Subject> = { language: 'english', computing: 'coding' };
    for (const [name, ids] of Object.entries(EDUCATION_GAMES)) {
        const s = same[name] ?? (name as Subject);
        assert.ok((SUBJECTS as readonly string[]).includes(s), `${name}: a new subject on the page, unknown to Chip`);
        for (const id of ids) assert.ok(subjectGames(s).includes(id), `${name}: ${id}`);
    }
    assert.equal(answerQuestion('học vật lý').study?.ready, true);
});

/** What a player types for each subject with a game being made. */
const ASKED: Record<keyof typeof COMING_GAMES, string> = {
    english: 'học anh văn', math: 'học phân số', biology: 'học con vật', geography: 'học địa lý', history: 'học lịch sử',
    coding: 'học lập trình', music: 'học nhạc', astronomy: 'học thiên văn', physics: 'học vật lý', energy: 'học năng lượng',
};

test('a subject whose game is on the shelf: no "sắp có", the game comes first, and a plan uses it', () => {
    let landed = 0;
    for (const [s, id] of Object.entries(COMING_GAMES) as [keyof typeof COMING_GAMES, string][]) {
        const a = answerQuestion(ASKED[s]);
        assert.equal(a.study?.subject, s);
        if (!playComboGames.some((g) => g.id === id)) {
            assert.equal(a.study?.soon, id, `${s}: still being made`);
            continue;
        }
        landed++;
        assert.equal(a.study?.soon, null, `${s}: on the shelf, yet still "sắp có"`);
        assert.equal(a.study?.ready, true, s);
        assert.equal(a.picks[0].game.id, id, s);
        const plan = buildGamePlan(ASKED[s]);
        assert.equal(plan.subject, s);
        assert.equal(plan.stages[0].picks[0].game.id, id, s);
    }
    // Chip Chia Phần and Chip Đoán Con Gì are in since #369.
    assert.ok(landed >= 2);
    for (const [s, id] of Object.entries(COMING_GAMES)) {
        assert.equal(soonFor(s as Subject, (g) => g === id), null);
        assert.equal(soonFor(s as Subject, () => false), id);
        assert.equal(subjectGames(s as Subject)[0], id);
    }
});

test('the navbar field keeps every letter typed, accents typed apart included', () => {
    for (const q of ['học anh văn', 'học anh văn'.normalize('NFD'), 'अंग्रेज़ी शब्द', 'l\'anglais 6-8', 'العربية']) assert.equal(sanitizeInput(q), q);
    assert.equal(sanitizeInput('<b>toán</b>&"'), 'btoánb');
    assert.equal(subject(sanitizeInput('học anh văn'.normalize('NFD'))), 'english');
});

test('an age hides games above it', () => {
    const all = answerQuestion('học anh văn').picks.length;
    assert.ok(answerQuestion('học anh văn cho bé 6 tuổi').picks.length <= all);
    assert.deepEqual(answerQuestion('học anh văn', { hidden: ['my-100-first-words'] }).picks.filter((p) => p.game.id === 'my-100-first-words'), []);
});

test('a plan for a subject: a goal to check, three stages of 5 to 15 minutes, only games that teach it', () => {
    for (const q of ['học anh văn mỗi ngày', 'ôn toán', 'học sinh học', 'học hoá học', 'học địa lý']) {
        const plan = buildGamePlan(q);
        assert.ok(plan.subject && plan.goal, q);
        assert.equal(plan.stages.length, 3);
        for (const s of plan.stages) {
            assert.ok(s.minutes >= 5 && s.minutes <= 15 && s.picks.length > 0, q);
            for (const p of s.picks) assert.ok(subjectGames(plan.subject!).includes(p.game.id), `${q}: ${p.game.id}`);
        }
    }
    // Nothing left that teaches physics: never called a physics plan.
    assert.equal(buildGamePlan('học vật lý', subjectGames('physics')).subject, null);
    assert.equal(buildGamePlan('luyện ghi nhớ mỗi ngày').goal, 'memory');
});

const T0 = Date.parse('2026-12-23T03:00:00Z');
const DAY = 86_400_000;

test('the review schedule: 1, 3, 7, 16, 35 days; "need more" goes back to the start', () => {
    let s = { step: 0, at: new Date(T0).toISOString() };
    assert.equal(isDue(s, T0), false);
    assert.equal(isDue(s, T0 + DAY), true);
    let now = T0;
    for (const gap of GAPS.slice(1)) {
        now = dueAt(s);
        s = afterReview(s, true, now);
        assert.equal(Math.round((dueAt(s) - now) / DAY), gap);
    }
    assert.equal(afterReview(s, true, now).step, GAPS.length - 1);
    assert.equal(afterReview(s, false, now).step, 0);
    assert.deepEqual(planDays(T0).map((d) => Math.round((d - planDays(T0)[0]) / DAY)), [0, 3, 10, 26]);
});

test('a day turns at midnight in Vietnam', () => {
    const met = { step: 0, at: '2026-12-23T16:50:00.000Z' }; // 23:50 in Vietnam
    assert.equal(isDue(met, Date.parse('2026-12-23T16:55:00Z')), false);
    assert.equal(isDue(met, Date.parse('2026-12-23T17:05:00Z')), true);
});

test('notes of the notebook join the schedule, the plan’s games first; two devices keep the later look', () => {
    const iso = (d: number) => new Date(T0 + d * DAY).toISOString();
    const notes = { 'g9k-a/x': iso(-5), 'g9k-b/y': iso(-2), 'g9k-b/z': iso(0), 'broken key': iso(-9) };
    assert.deepEqual(schedule(notes, {}, T0), { due: ['g9k-a/x', 'g9k-b/y'], next: dueAt({ step: 0, at: iso(0) }) });
    assert.deepEqual(schedule(notes, {}, T0, (g) => g === 'g9k-b').due, ['g9k-b/y', 'g9k-a/x']);
    assert.deepEqual(schedule(notes, { 'g9k-a/x': { step: 2, at: iso(-1) } }, T0).due, ['g9k-b/y']);
    assert.deepEqual(mergeReviews({ 'g9k-a/x': { step: 3, at: iso(-3) } }, { 'g9k-a/x': { step: 0, at: iso(-1) }, bad: { step: 1, at: iso(0) }, 'g9k-a/w': { step: 99, at: iso(0) } }), { 'g9k-a/x': { step: 0, at: iso(-1) }, 'g9k-a/w': { step: 4, at: iso(0) } });
});
