/**
 * Sự kiện "Mùa Giáng Sinh" (docs/nghiep-vu/28-mua-giang-sinh.md): the calendar, the caps, one
 * counted relative, the real sky moments, the 3-tin-1-sai bank, and luật A6 (everyone invited, no
 * quotation of scripture, nothing about faith scored) plus the words that must never appear.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import path from 'node:path';
import {
    CHAPTERS,
    QUIZ_DAYS,
    SEASON_END,
    SEASON_START,
    SPARKS_PER_DAY,
    allDone,
    bannerVisible,
    chapterPhase,
    chapterStartMs,
    chaptersOf,
    currentChapter,
    daysTakenPart,
    doneCloseMs,
    fireTarget,
    loveNeed,
    loveSteps,
    quizDays,
    seasonPhase,
    sparks,
    sparksOn,
    tetTeaser,
} from '../../src/lib/love-season/campaign';
import { skyMoments } from '../../src/lib/love-season/sky';
import { ORBIT_BADGE_ID, ORBIT_BADGE_READY, hasOrbitBadge } from '../../src/lib/love-season/orbit-badge';
import { seasonCopy } from '../../src/lib/love-season/copy';
import { computeDataBadges } from '../../src/lib/player/badges';

const root = path.resolve(__dirname, '../..');
const vn = (s: string) => Date.parse(`${s}+07:00`);

test('three chapters back to back, 23/12/2026 → 10/01/2027', () => {
    assert.deepEqual(
        CHAPTERS.map((c) => [c.key, c.start, c.end]),
        [
            ['light', '2026-12-23', '2026-12-27'],
            ['love', '2026-12-28', '2027-01-02'],
            ['star', '2027-01-03', '2027-01-10'],
        ]
    );
    assert.equal(CHAPTERS[0].start, SEASON_START);
    assert.equal(CHAPTERS[2].end, SEASON_END);
    for (const c of CHAPTERS) assert.equal(chapterStartMs(c.n + 1), Date.parse(`${c.end}T17:00:00Z`), `chapter ${c.n} ends at Vietnam midnight`);
    assert.equal(new Date(chapterStartMs(1)).toISOString(), '2026-12-22T17:00:00.000Z');
    assert.equal(new Date(chapterStartMs(4)).toISOString(), '2027-01-10T17:00:00.000Z');
    assert.equal(new Date(doneCloseMs()).toISOString(), '2027-01-31T17:00:00.000Z');
});

test('the SQL calendar is the same as the code', () => {
    // The last migration that defines the calendar (23/12 since dem_giang_sinh_23_12).
    const dir = readdirSync(path.join(root, 'prisma/migrations'))
        .sort()
        .filter((d) => !d.includes('.'))
        .filter((d) => /love_season_start\(p_n smallint\)/.test(readFileSync(path.join(root, 'prisma/migrations', d, 'migration.sql'), 'utf8')))
        .pop();
    assert.ok(dir, 'a migration defines love_season_start');
    const sql = readFileSync(path.join(root, 'prisma/migrations', dir!, 'migration.sql'), 'utf8');
    const times = [...sql.matchAll(/timestamptz '(\d{4}-\d{2}-\d{2}) 00:00:00\+07'/g)].map((m) => m[1]);
    assert.deepEqual(times, [...CHAPTERS.map((c) => c.start), '2027-01-11', '2027-02-01']);
});

test('phases follow Vietnam midnight', () => {
    assert.equal(seasonPhase(vn('2026-12-22T23:59:59')), 'before');
    assert.equal(seasonPhase(vn('2026-12-23T00:00:00')), 'live');
    assert.equal(seasonPhase(vn('2027-01-10T23:59:59')), 'live');
    assert.equal(seasonPhase(vn('2027-01-11T00:00:00')), 'ended');
    assert.equal(chapterPhase(3, vn('2027-01-02T23:59:00')), 'locked');
    assert.equal(chapterPhase(3, vn('2027-01-03T00:00:00')), 'live');
    assert.equal(currentChapter(vn('2026-12-31T12:00:00'))?.key, 'love');
    assert.equal(currentChapter(vn('2027-01-12T12:00:00')), null);
});

test('the banners show from the announcement (18/12) to the last day', () => {
    assert.equal(bannerVisible('2026-12-17'), false);
    assert.equal(bannerVisible('2026-12-18'), true);
    assert.equal(bannerVisible('2027-01-10'), true);
    assert.equal(bannerVisible('2027-01-11'), false);
});

test('Ánh sáng: at most 3 sparks a person a day, only 23–27/12', () => {
    assert.equal(SPARKS_PER_DAY, 3);
    const rows = [
        { playerId: 'a', day: '2026-12-23', rounds: 40 },
        { playerId: 'a', day: '2026-12-24', rounds: 2 },
        { playerId: 'b', day: '2026-12-23', rounds: 3 },
        { playerId: 'b', day: '2026-12-22', rounds: 9 },
        { playerId: 'b', day: '2026-12-28', rounds: 9 },
    ];
    assert.equal(sparks(rows), 3 + 2 + 3);
    assert.equal(sparksOn(rows, 'a', '2026-12-23'), 3);
    assert.equal(fireTarget('PLAYER', 1), 10);
    assert.equal(fireTarget('GROUP', 1), 20);
    assert.equal(fireTarget('GROUP', 30), 60);
    assert.ok(2 * 4 * SPARKS_PER_DAY >= fireTarget('GROUP', 2), 'two people, 3 rounds on 4 of 5 days');
});

test('Thương nhau: a relative who joined counts once, however many join', () => {
    const base = { membersTriedNew: 0, playedTogether: 0 };
    assert.equal(loveSteps({ ...base, newMembers: 1 }), 1);
    assert.equal(loveSteps({ ...base, newMembers: 25 }), 1);
    assert.equal(loveSteps({ membersTriedNew: 2, playedTogether: 4, newMembers: 3 }), 2 + 1 + 1);
    assert.equal(loveNeed('PLAYER', 1), 1);
    assert.equal(loveNeed('GROUP', 2), 2);
    assert.equal(loveNeed('GROUP', 12), 3);
    // Inviting alone never completes a group of 3: someone has to do something too.
    assert.ok(loveSteps({ ...base, newMembers: 10 }) < loveNeed('GROUP', 3));
});

test('Theo ngôi sao: 8 days 03–10/01, pooled in a group', () => {
    assert.equal(QUIZ_DAYS, 8);
    assert.deepEqual(quizDays(), ['2027-01-03', '2027-01-04', '2027-01-05', '2027-01-06', '2027-01-07', '2027-01-08', '2027-01-09', '2027-01-10']);
    assert.equal(daysTakenPart(['2027-01-03', '2027-01-03', '2027-01-10', '2027-01-02', '2027-01-11']), 2);
});

test('done: any ship of the player completes a chapter; the badge needs all three', () => {
    assert.deepEqual(chaptersOf([[true, false, false], [false, false, true]]), [true, false, true]);
    assert.equal(allDone([true, true, true]), true);
    assert.equal(tetTeaser(vn('2027-01-08T00:00:00'), [true, true, true]), true);
    assert.equal(tetTeaser(vn('2027-01-08T00:00:00'), [true, true, false]), false);
    assert.equal(tetTeaser(vn('2027-01-11T00:00:00'), []), true);
    const stats = { gamesPlayed: 0, longestStreak: 0, personalBests: 0, qualifiedReferrals: 0 };
    assert.equal(computeDataBadges({ ...stats, loveSeasonChapters: 2 }).find((x) => x.id === 'loveSeason')?.tier, 0);
    assert.equal(computeDataBadges({ ...stats, loveSeasonChapters: 3 }).find((x) => x.id === 'loveSeason')?.tier, 1);
    assert.equal(computeDataBadges(stats).some((x) => x.id === 'loveSeason'), false);
});

test('sky moments come from src/lib/astro, never invented', () => {
    const all = skyMoments();
    const at = (id: string) => {
        const m = all.find((x) => x.id === id);
        assert.ok(m?.at, id);
        return new Date(Date.parse(m!.at!) + 7 * 3_600_000).toISOString().slice(0, 16);
    };
    // The solstice (22/12, 03:51) falls before the event since it moved to 23/12.
    assert.equal(all.some((x) => x.id === 'solstice'), false);
    assert.equal(at('perihelion'), '2027-01-03T06:36');
    assert.equal(at('tet-eclipse'), '2027-02-06T22:59');
    assert.equal(all.find((x) => x.id === 'perihelion')?.chapter, 3);
    const q = all.find((x) => x.id === 'quadrantids');
    assert.equal(q?.at, null, 'Quadrantids: days only');
    for (const m of all) assert.ok(m.source.length > 3, `${m.id} names its source`);
});

test('the orbit lab badge is read through one named hook, and is only an extra', async () => {
    assert.equal(ORBIT_BADGE_ID, 'orbitKeeper');
    assert.equal(ORBIT_BADGE_READY, true);
    // No database here: the lab answers false before its migration, never throws.
    assert.equal(await hasOrbitBadge('00000000-0000-4000-8000-000000000000'), false);
    const src = readFileSync(path.join(root, 'src/lib/love-season/server.ts'), 'utf8');
    assert.ok(!/met\s*=\s*\[[^\]]*orbit/i.test(src), 'the badge is not a condition of any chapter');
});

test('share card text: the chapter and its message, never a real name', () => {
    assert.equal(seasonCopy(1, null)?.headline, 'Bạn của bạn đã hoàn thành “Ánh sáng”');
    assert.equal(seasonCopy(4, null), null);
});

// ── Chapter 3 · the question bank ────────────────────────────────────────────

test('bank: 8 days × 3 sets, 3 statements each, exactly one wrong, each with a source', async () => {
    const { BANK } = await import('../../src/lib/love-season/quiz-bank');
    assert.equal(BANK.length, 8);
    const ids = new Set<string>();
    for (const day of BANK) {
        assert.equal(day.length, 3);
        for (const set of day) {
            assert.ok(!ids.has(set.id), `id ${set.id} once`);
            ids.add(set.id);
            assert.ok([0, 1, 2].includes(set.wrong), set.id);
            for (const s of [...set.statements, set.why, ...(set.check ? [set.check] : [])]) assert.ok(s.vi.trim().length > 10 && s.en.trim().length > 10, `${set.id}: vi and en`);
            for (const s of set.statements) assert.ok(s.vi.length <= 130, `${set.id}: "${s.vi}" is short`);
            assert.match(set.source.url, /^https:\/\//, `${set.id}: source link`);
        }
    }
    assert.equal(ids.size, 24);
    assert.equal(new Set(BANK.flat().map((s) => s.wrong)).size, 3);
});

test('bank: about the real sky only — nothing about life beyond the Earth, no "star of Bethlehem"', async () => {
    const { BANK } = await import('../../src/lib/love-season/quiz-bank');
    const text = JSON.stringify(BANK).toLowerCase();
    for (const w of ['ngoài hành tinh', 'ngoài trái đất', 'người ngoài', 'alien', 'seti', 'extraterrestr', 'beyond the earth', 'sinh vật', 'bêlem', 'bethlehem']) assert.equal(text.includes(w), false, w);
});

test('bank: the set of a day is fixed by the date, the same for everyone', async () => {
    const { BANK, setFor, setOf } = await import('../../src/lib/love-season/quiz-bank');
    assert.equal(setFor('2027-01-03')?.set.id, BANK[0][0].id);
    assert.equal(setFor('2027-01-10')?.set.id, BANK[7][0].id);
    assert.equal(setFor('2027-01-02'), null);
    assert.equal(setFor('2027-01-11'), null);
    assert.equal(setOf('2027-01-04', 2)?.id, BANK[1][2].id);
    assert.equal(setOf('2027-01-04', 3), null);
});

test('quiz: statements go out without the answer; days open one by one', async () => {
    const { quizView, openDays } = await import('../../src/lib/love-season/quiz-server');
    assert.deepEqual(openDays(new Date(vn('2027-01-05T08:00:00'))), ['2027-01-05', '2027-01-04', '2027-01-03']);
    assert.equal((await quizView(null, new Date(vn('2027-01-02T23:00:00')))).days.length, 0);
    const view = await quizView(null, new Date(vn('2027-01-05T08:00:00')));
    assert.equal(view.open, true);
    assert.equal(view.days.length, 3);
    const json = JSON.stringify(view);
    for (const leak of ['"wrong"', '"why"', '"source"', '"check"']) assert.equal(json.includes(leak), false, `${leak} sent before a pick`);
    assert.equal((await quizView(null, new Date(vn('2027-01-11T08:00:00')))).open, false);
});

test('quiz: picks are refused before their day and after the chapter', async () => {
    const { answerQuiz } = await import('../../src/lib/love-season/quiz-server');
    const p = '00000000-0000-4000-8000-000000000000';
    await assert.rejects(answerQuiz(p, '2027-01-07', 0, new Date(vn('2027-01-06T08:00:00')), false), /not_open/);
    await assert.rejects(answerQuiz(p, '2027-01-07', 0, new Date(vn('2027-01-11T08:00:00')), false), /closed/);
    await assert.rejects(answerQuiz(p, '2027-01-07', 3, new Date(vn('2027-01-08T08:00:00')), false), /invalid/);
    const r = await answerQuiz(p, '2027-01-03', 1, new Date(vn('2027-01-08T08:00:00')), false);
    assert.equal(typeof r.right, 'boolean');
});

// ── Words that must never appear ─────────────────────────────────────────────

/** The dropped story (and anything from the novel or series it alluded to), in every language. */
const FORBIDDEN = [
    'tín hiệu', 'four signals', 'khối lạnh', 'khối lặng', 'cold ball', 'fermi', 'sinh tồn', 'chuỗi nghi ngờ', 'bùng nổ công nghệ', 'ba vật thể',
    'tam thể', '3 body', 'three-body', 'three body', 'netflix', 'rừng đen tối', 'dark forest', 'sophon', 'giọt nước', 'droplet', 'trisolar', 'wallfacer',
    'diện bích', 'la tập', 'ngày tận thế', 'lưu từ hân', 'liu cixin', '三体', '三體', '삼체', '黑暗森林', '智子', '面壁', '刘慈欣', '猜疑链', '科技爆炸',
];
/** Luật A6, file 01 (displayed names) and file 02: no prize/draw/stake; no feast name, Chúa or scripture; no faith task or score; no threat. */
const NOT_ALLOWED = [
    /giải thưởng/i, /rút thăm/i, /cược/i, /\bprize/i, /lotter/i, /raffle/i, /\bbet\b/i, /wager/i, /gambl/i,
    /cầu nguyện/i, /đi lễ/i, /(^|[^\p{L}])lễ\s/iu, /hiển linh/i, /mùa chay/i, /phục sinh/i, /ngũ tuần/i, /chúa/i, /\bgod\b/i, /\blord\b/i, /scripture/i,
    /epiphan/i, /épiphan/i, /epifan/i, /主显/, /公現/, /공현/, /богоявлен/i, /الغطاس/, /एपिफ़नी/, /mùa yêu thương/i, /season of kindness/i, /\bpray/i, /\bchurch\b/i, /nhà thờ/i, /kinh thánh/i, /\bbible\b/i, /đức tin/i, /\bfaith\b/i,
    /tiêu diệt/i, /kẻ thù/i, /\benem/i, /destroy/i, /diệt vong/i, /tận thế/i, /apocalyp/i, /\bdoom/i, /invasion/i,
];
/** A chapter-and-verse reference: "Ga 13,34", "(Mt 2:2)", "John 13:34". */
const VERSE = /\b(?:[1-3]\s?)?[A-ZĐ][a-zà-ỹ]{0,6}\.?\s\d{1,3}\s?[,:]\s?\d{1,3}\b/;

function walk(dir: string): string[] {
    if (!existsSync(dir)) return [];
    if (statSync(dir).isFile()) return [dir];
    return readdirSync(dir).flatMap((f) => walk(path.join(dir, f)));
}

/** What players read: the event's code and its strings in the 12 languages (docs are checked for names only). */
function playerTexts(): { where: string; text: string }[] {
    const files = ['src/lib/love-season', 'src/components/love-season', 'src/app/[lang]/events/christmas-season', 'src/app/api/love-season', 'src/app/[lang]/s/[code]/season-image.tsx', 'tools/i18n/batches/love-season.json']
        .flatMap((p) => walk(path.join(root, p)))
        .filter((f) => /\.(ts|tsx|json)$/.test(f));
    // Import lines are module paths (another feature's file names), not text anyone reads.
    const out = files.map((f) => ({ where: path.relative(root, f), text: readFileSync(f, 'utf8').replace(/^import .*$/gm, '') }));
    for (const f of readdirSync(path.join(root, 'src/constants/i18n')).filter((x) => /^[a-z]{2}\.ts$/.test(x))) {
        const lines = readFileSync(path.join(root, 'src/constants/i18n', f), 'utf8').split('\n');
        const picked: string[] = [];
        for (let i = 0; i < lines.length; i++) if (/^\s+"(love\.|badge\.loveSeason\.)/.test(lines[i])) picked.push(lines[i], lines[i + 1] ?? '');
        out.push({ where: `i18n/${f}`, text: picked.join('\n') });
    }
    return out;
}

test('nothing of the dropped story, the novel or the series, anywhere in the event', () => {
    const docs = ['docs/nghiep-vu/28-mua-giang-sinh.md', 'docs/design/screens/mua-giang-sinh'].flatMap((p) => walk(path.join(root, p))).filter((f) => f.endsWith('.md'));
    const mig = readdirSync(path.join(root, 'prisma/migrations')).find((d) => d.endsWith('_mua_giang_sinh'))!;
    const all = [...playerTexts(), ...docs.map((f) => ({ where: path.relative(root, f), text: readFileSync(f, 'utf8') })), { where: mig, text: readFileSync(path.join(root, 'prisma/migrations', mig, 'migration.sql'), 'utf8') }];
    assert.ok(all.length > 20);
    for (const { where, text } of all) {
        const low = text.toLowerCase();
        for (const w of FORBIDDEN) assert.equal(low.includes(w), false, `"${w}" in ${where}`);
    }
});

test('luật A6: no prize or stake, no feast name or scripture, no faith task, question or score, no threat, in anything players read', () => {
    for (const { where, text } of playerTexts()) for (const re of NOT_ALLOWED) assert.equal(re.test(text), false, `${re} in ${where}`);
});

test('luật A6: no verbatim scripture — no chapter-and-verse reference in any language', () => {
    for (const { where, text } of playerTexts()) {
        const strings = [...text.matchAll(/"([^"\n]{6,})"/g)].map((m) => m[1]);
        for (const s of strings) assert.equal(VERSE.test(s), false, `verse-like reference in ${where}: ${s}`);
    }
    assert.equal(VERSE.test('Ga 13,34'), true);
    assert.equal(VERSE.test('(Mt 2:2)'), true);
    assert.equal(VERSE.test('22/12 03:51'), false);
});

test('luật A6: everyone is invited, in every language', () => {
    for (const f of readdirSync(path.join(root, 'src/constants/i18n')).filter((x) => /^[a-z]{2}\.ts$/.test(x))) {
        const text = readFileSync(path.join(root, 'src/constants/i18n', f), 'utf8');
        for (const key of ['love.title', 'love.welcome', 'love.daily', 'love.ch1.message', 'love.ch3.goal', 'badge.loveSeason.name']) assert.ok(text.includes(`"${key}":`), `${key} in ${f}`);
    }
});

test('the event code draws nothing at random', () => {
    for (const f of walk(path.join(root, 'src/lib/love-season'))) {
        assert.equal(/Math\.random|crypto\.random|randomUUID|randomInt/.test(readFileSync(f, 'utf8')), false, path.relative(root, f));
    }
});
