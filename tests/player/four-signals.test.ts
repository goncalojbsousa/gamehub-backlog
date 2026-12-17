/**
 * Chiến dịch "Bốn tín hiệu" (docs/nghiep-vu/28-chien-dich-bon-tin-hieu.md): the calendar, the caps,
 * one counted invite, the sky moments from src/lib/astro, and the words that must never appear.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import path from 'node:path';
import {
    CAMPAIGN_END,
    CAMPAIGN_START,
    CHAPTERS,
    SPARKS_PER_DAY,
    allFour,
    bannerVisible,
    campaignPhase,
    chapterPhase,
    chapterStartMs,
    currentChapter,
    daysTakenPart,
    decodeCloseMs,
    expansionNeed,
    expansionSteps,
    fermiOpen,
    fireTarget,
    lettersOf,
    quizDays,
    sparks,
    sparksOn,
    tetTeaser,
} from '../../src/lib/four-signals/campaign';
import { skyMoments } from '../../src/lib/four-signals/sky';
import { ORBIT_BADGE_ID, ORBIT_BADGE_READY, hasOrbitBadge } from '../../src/lib/four-signals/orbit-badge';
import { signalCopy } from '../../src/lib/four-signals/copy';
import { computeDataBadges } from '../../src/lib/player/badges';

const root = path.resolve(__dirname, '../..');
const vn = (s: string) => Date.parse(`${s}+07:00`);

test('four chapters of 7 days, back to back, 21/12/2026 → 17/01/2027', () => {
    assert.equal(CHAPTERS.length, 4);
    assert.deepEqual(
        CHAPTERS.map((c) => c.word),
        ['Sinh tồn', 'Mở rộng', 'Chuỗi nghi ngờ', 'Bùng nổ công nghệ']
    );
    assert.equal(CHAPTERS[0].start, CAMPAIGN_START);
    assert.equal(CHAPTERS[3].end, CAMPAIGN_END);
    for (let i = 0; i < 4; i++) {
        const c = CHAPTERS[i];
        assert.equal(chapterStartMs(c.n + 1) - chapterStartMs(c.n), 7 * 86_400_000, `chapter ${c.n} is 7 days`);
    }
    assert.equal(new Date(chapterStartMs(1)).toISOString(), '2026-12-20T17:00:00.000Z');
    assert.equal(new Date(chapterStartMs(5)).toISOString(), '2027-01-17T17:00:00.000Z');
    assert.equal(new Date(decodeCloseMs()).toISOString(), '2027-01-31T17:00:00.000Z');
});

test('the SQL calendar is the same as the code', () => {
    const dir = readdirSync(path.join(root, 'prisma/migrations')).find((d) => d.endsWith('_four_signals'));
    assert.ok(dir, 'migration four_signals');
    const sql = readFileSync(path.join(root, 'prisma/migrations', dir!, 'migration.sql'), 'utf8');
    const times = [...sql.matchAll(/timestamptz '(\d{4}-\d{2}-\d{2}) 00:00:00\+07'/g)].map((m) => m[1]);
    assert.deepEqual(times, [...CHAPTERS.map((c) => c.start), '2027-01-18', '2027-02-01']);
});

test('phases follow Vietnam midnight', () => {
    assert.equal(campaignPhase(vn('2026-12-20T23:59:59')), 'before');
    assert.equal(campaignPhase(vn('2026-12-21T00:00:00')), 'live');
    assert.equal(campaignPhase(vn('2027-01-17T23:59:59')), 'live');
    assert.equal(campaignPhase(vn('2027-01-18T00:00:00')), 'ended');
    assert.equal(chapterPhase(2, vn('2026-12-27T23:59:00')), 'locked');
    assert.equal(chapterPhase(2, vn('2026-12-28T00:00:00')), 'live');
    assert.equal(chapterPhase(1, vn('2026-12-28T00:00:00')), 'past');
    assert.equal(currentChapter(vn('2027-01-05T12:00:00'))?.n, 3);
    assert.equal(currentChapter(vn('2027-01-20T12:00:00')), null);
    assert.equal(fermiOpen(vn('2027-01-13T23:59:00')), false);
    assert.equal(fermiOpen(vn('2027-01-14T00:00:00')), true);
});

test('the banners show from the announcement (18/12) to the last day', () => {
    assert.equal(bannerVisible('2026-12-17'), false);
    assert.equal(bannerVisible('2026-12-18'), true);
    assert.equal(bannerVisible('2027-01-17'), true);
    assert.equal(bannerVisible('2027-01-18'), false);
});

test('chapter 1: at most 3 sparks a person a day, only 21–27/12', () => {
    assert.equal(SPARKS_PER_DAY, 3);
    const rows = [
        { playerId: 'a', day: '2026-12-21', rounds: 40 },
        { playerId: 'a', day: '2026-12-22', rounds: 2 },
        { playerId: 'b', day: '2026-12-21', rounds: 3 },
        { playerId: 'b', day: '2026-12-20', rounds: 9 },
        { playerId: 'b', day: '2026-12-28', rounds: 9 },
        { playerId: 'c', day: '2026-12-27', rounds: -4 },
    ];
    assert.equal(sparks(rows), 3 + 2 + 3);
    assert.equal(sparksOn(rows, 'a', '2026-12-21'), 3);
    assert.equal(sparksOn(rows, 'b', '2026-12-20'), 0);
    // 10 per counted member: a group counts 2..6, a player alone 1.
    assert.equal(fireTarget('PLAYER', 1), 10);
    assert.equal(fireTarget('GROUP', 1), 20);
    assert.equal(fireTarget('GROUP', 4), 40);
    assert.equal(fireTarget('GROUP', 30), 60);
    // Reachable without grinding: two people playing 3 rounds on 4 of the 7 days.
    assert.ok(2 * 4 * SPARKS_PER_DAY >= fireTarget('GROUP', 2));
});

test('chapter 2: a new member counts once, however many join', () => {
    const base = { membersExpanded: 0, earthOpened: 0, groupStages: 0 };
    assert.equal(expansionSteps({ ...base, newMembers: 1 }), 1);
    assert.equal(expansionSteps({ ...base, newMembers: 25 }), 1);
    assert.equal(expansionSteps({ membersExpanded: 2, earthOpened: 5, groupStages: 1, newMembers: 3 }), 2 + 1 + 1 + 1);
    // Need: 1 alone, 2 or 3 for a group; never more than the people it counts.
    assert.equal(expansionNeed('PLAYER', 1), 1);
    assert.equal(expansionNeed('GROUP', 1), 2);
    assert.equal(expansionNeed('GROUP', 2), 2);
    assert.equal(expansionNeed('GROUP', 12), 3);
    // Inviting alone never decodes a group of 3: someone has to open something too.
    assert.ok(expansionSteps({ ...base, newMembers: 10 }) < expansionNeed('GROUP', 3));
});

test('chapter 3: days taken part, pooled in a group, only 04–10/01', () => {
    assert.deepEqual(quizDays(), ['2027-01-04', '2027-01-05', '2027-01-06', '2027-01-07', '2027-01-08', '2027-01-09', '2027-01-10']);
    assert.equal(daysTakenPart(['2027-01-04', '2027-01-04', '2027-01-05', '2027-01-03', '2027-01-11']), 2);
});

test('letters: any ship of the player decodes a word; the fourth also from the own badge', () => {
    assert.deepEqual(lettersOf([[true, false, false, false], [false, true, false, false]], false), [true, true, false, false]);
    assert.deepEqual(lettersOf([], true), [false, false, false, true]);
    assert.equal(allFour([true, true, true, true]), true);
    assert.equal(tetTeaser(vn('2027-01-10T00:00:00'), [true, true, true, true]), true);
    assert.equal(tetTeaser(vn('2027-01-10T00:00:00'), [true, true, true, false]), false);
    assert.equal(tetTeaser(vn('2027-01-18T00:00:00'), []), true);
});

test('the final badge needs the four words', () => {
    const [b] = computeDataBadges({ gamesPlayed: 0, longestStreak: 0, personalBests: 0, qualifiedReferrals: 0, fourSignalsLetters: 3 }).filter((x) => x.id === 'fourSignals');
    assert.equal(b.tier, 0);
    const [c] = computeDataBadges({ gamesPlayed: 0, longestStreak: 0, personalBests: 0, qualifiedReferrals: 0, fourSignalsLetters: 4 }).filter((x) => x.id === 'fourSignals');
    assert.equal(c.tier, 1);
    assert.equal(computeDataBadges({ gamesPlayed: 0, longestStreak: 0, personalBests: 0, qualifiedReferrals: 0 }).some((x) => x.id === 'fourSignals'), false);
});

test('sky moments come from src/lib/astro, never invented', () => {
    const all = skyMoments();
    const at = (id: string) => {
        const m = all.find((x) => x.id === id);
        assert.ok(m?.at, id);
        return new Date(Date.parse(m!.at!) + 7 * 3_600_000).toISOString().slice(0, 16);
    };
    assert.equal(at('solstice'), '2026-12-22T03:51');
    assert.equal(at('perihelion'), '2027-01-03T06:36');
    assert.equal(at('tet-eclipse'), '2027-02-06T22:59');
    const q = all.find((x) => x.id === 'quadrantids');
    assert.equal(q?.at, null, 'Quadrantids: days only');
    assert.deepEqual(q?.days, { from: '2027-01-03', to: '2027-01-04' });
    for (const m of all) assert.ok(m.source.length > 3, `${m.id} names its source`);
});

test('chapter 4 reads the "Nhà quỹ đạo" badge through one named hook', { skip: ORBIT_BADGE_READY ? false : 'TODO(three-body-week): hasOrbitBadge is not plugged in yet (src/lib/four-signals/orbit-badge.ts)' }, async () => {
    assert.equal(ORBIT_BADGE_ID, 'orbitKeeper');
    assert.equal(typeof (await hasOrbitBadge('00000000-0000-4000-8000-000000000000')), 'boolean');
});

test('until the week plugs in, chapter 4 decodes nothing', async () => {
    if (ORBIT_BADGE_READY) return;
    assert.equal(await hasOrbitBadge('00000000-0000-4000-8000-000000000000'), null);
});

test('share card text: the word, never a real name', () => {
    assert.equal(signalCopy(1, null)?.headline, 'Bạn của bạn đã giải mã chữ “Sinh tồn”');
    assert.equal(signalCopy(5, null), null);
});

// ── Words that must never appear anywhere in the campaign ────────────────────

/** Names and terms of the novel and the series, in every language the site has. */
const FORBIDDEN = [
    'tam thể', 'tam the', '3 body', '3-body', 'three-body problem', 'three body problem', 'problème à trois corps', 'problema de los tres cuerpos',
    'problema dos três corpos', 'problema dei tre corpi', 'задача трёх тел', 'задача трех тел', '三体', '三體', '삼체', 'netflix', 'khu rừng đen tối',
    'rừng đen tối', 'dark forest', 'forêt sombre', 'bosque oscuro', 'floresta sombria', 'foresta oscura', 'тёмный лес', 'темный лес', '黑暗森林', '暗黒森林',
    '어두운 숲', 'الغابة المظلمة', 'sophon', 'trí tử', '智子', 'giọt nước', 'droplet', '水滴', 'trisolar', 'wallfacer', 'diện bích', '面壁', 'lưu từ hân',
    'liu cixin', '刘慈欣', '劉慈欣', 'la tập', 'luo ji', '罗辑', 'ngày tận thế', 'khối lặng', 'teardrop', 'mirror droplet', 'diệp văn khiết', 'ye wenjie', 'uông miễu', 'wang miao', 'hồng ngạn', 'red coast', '猜疑链', '猜疑鏈', '科技爆炸', '技术爆炸',
];
/** No prize, no draw, no stake (vi) and the same ideas in English; tone: nobody against anybody. */
const NO_GAMBLING = [/giải thưởng/i, /rút thăm/i, /cược/i, /\bprize/i, /lotter/i, /raffle/i, /\bbet\b/i, /wager/i, /gambl/i, /tiêu diệt/i, /kẻ thù/i, /\benem/i, /destroy/i, /diệt vong/i, /tận thế/i, /apocalyp/i, /\bdoom/i, /invasion/i, /hạm đội/i, /\bfleet/i, /explosion/i];

function walk(dir: string): string[] {
    if (!existsSync(dir)) return [];
    if (statSync(dir).isFile()) return [dir];
    return readdirSync(dir).flatMap((f) => walk(path.join(dir, f)));
}

const CAMPAIGN_FILES = [
    'src/lib/four-signals',
    'src/components/four-signals',
    'src/app/events/bon-tin-hieu',
    'src/app/api/four-signals',
    'src/app/s/[code]/signal-image.tsx',
    'tools/i18n/batches/four-signals.py',
    'tools/i18n/batches/four-signals.json',
    'docs/nghiep-vu/28-chien-dich-bon-tin-hieu.md',
    'docs/design/screens/four-signals',
].flatMap((p) => walk(path.join(root, p))).filter((f) => /\.(ts|tsx|py|json|md|sql)$/.test(f));

function campaignStrings(): { where: string; text: string }[] {
    const out: { where: string; text: string }[] = CAMPAIGN_FILES.map((f) => ({ where: path.relative(root, f), text: readFileSync(f, 'utf8') }));
    const mig = readdirSync(path.join(root, 'prisma/migrations')).find((d) => d.endsWith('_four_signals'))!;
    out.push({ where: mig, text: readFileSync(path.join(root, 'prisma/migrations', mig, 'migration.sql'), 'utf8') });
    for (const f of readdirSync(path.join(root, 'src/constants/i18n')).filter((x) => /^[a-z]{2}\.ts$/.test(x))) {
        const lines = readFileSync(path.join(root, 'src/constants/i18n', f), 'utf8').split('\n');
        const picked: string[] = [];
        for (let i = 0; i < lines.length; i++) if (/^\s+"(signals\.|badge\.fourSignals\.)/.test(lines[i])) picked.push(lines[i], lines[i + 1] ?? '');
        out.push({ where: `i18n/${f}`, text: picked.join('\n') });
    }
    return out;
}

test('the campaign never names the novel, the series, its author or its own terms', () => {
    const strings = campaignStrings();
    assert.ok(strings.length > 20, 'files and translations scanned');
    for (const { where, text } of strings) {
        const low = text.toLowerCase();
        for (const word of FORBIDDEN) assert.equal(low.includes(word.toLowerCase()), false, `"${word}" in ${where}`);
    }
});

test('only badges and decorations: no prize, draw or stake words, and no "enemy" tone, in any campaign text', () => {
    for (const { where, text } of campaignStrings()) {
        for (const re of NO_GAMBLING) assert.equal(re.test(text), false, `${re} in ${where}`);
    }
});

test('the campaign code draws nothing at random', () => {
    for (const f of walk(path.join(root, 'src/lib/four-signals'))) {
        assert.equal(/Math\.random|crypto\.random|randomUUID|randomInt/.test(readFileSync(f, 'utf8')), false, path.relative(root, f));
    }
});

test('the four words and the question are in every language file', () => {
    for (const f of readdirSync(path.join(root, 'src/constants/i18n')).filter((x) => /^[a-z]{2}\.ts$/.test(x))) {
        const text = readFileSync(path.join(root, 'src/constants/i18n', f), 'utf8');
        for (const key of ['signals.title', 'signals.fermi.question', 'signals.ch1.goal', 'badge.fourSignals.name']) assert.ok(text.includes(`"${key}":`), `${key} in ${f}`);
    }
});

// ── Chapter 3 · the question bank ────────────────────────────────────────────

test('bank: 7 days × 3 sets, 3 statements each, exactly one wrong, each with a source', async () => {
    const { BANK } = await import('../../src/lib/four-signals/quiz-bank');
    assert.equal(BANK.length, 7);
    const ids = new Set<string>();
    for (const day of BANK) {
        assert.equal(day.length, 3);
        for (const set of day) {
            assert.ok(!ids.has(set.id), `id ${set.id} once`);
            ids.add(set.id);
            assert.equal(set.statements.length, 3);
            assert.ok([0, 1, 2].includes(set.wrong), set.id);
            for (const s of [...set.statements, set.why, ...(set.check ? [set.check] : [])]) {
                assert.ok(s.vi.trim().length > 10 && s.en.trim().length > 10, `${set.id}: text in vi and en`);
            }
            // Short enough for a child to read on a phone.
            for (const s of set.statements) assert.ok(s.vi.length <= 130, `${set.id}: "${s.vi}" is short`);
            assert.match(set.source.url, /^https:\/\//, `${set.id}: source link`);
            assert.ok(set.source.name.length > 3);
        }
    }
    assert.equal(ids.size, 21);
    // The wrong one is not always in the same place.
    assert.ok(new Set(BANK.flat().map((s) => s.wrong)).size === 3);
});

test('bank: the set of a day is fixed by the date, the same for everyone', async () => {
    const { BANK, setFor, setOf } = await import('../../src/lib/four-signals/quiz-bank');
    assert.equal(setFor('2027-01-04')?.set.id, BANK[0][0].id);
    assert.equal(setFor('2027-01-10')?.set.id, BANK[6][0].id);
    assert.equal(setFor('2027-01-10')?.set.id, setFor('2027-01-10')?.set.id);
    assert.equal(setFor('2027-01-03'), null);
    assert.equal(setFor('2027-01-11'), null);
    assert.equal(setOf('2027-01-05', 2)?.id, BANK[1][2].id);
    assert.equal(setOf('2027-01-05', 3), null);
});

test('quiz: statements go out without the answer; days open one by one', async () => {
    const { quizView, openDays } = await import('../../src/lib/four-signals/quiz-server');
    assert.deepEqual(openDays(new Date(vn('2027-01-06T08:00:00'))), ['2027-01-06', '2027-01-05', '2027-01-04']);
    const before = await quizView(null, new Date(vn('2027-01-03T23:00:00')));
    assert.equal(before.days.length, 0);
    const view = await quizView(null, new Date(vn('2027-01-06T08:00:00')));
    assert.equal(view.open, true);
    assert.equal(view.days.length, 3);
    const json = JSON.stringify(view);
    for (const leak of ['"wrong"', '"why"', '"source"', '"check"']) assert.equal(json.includes(leak), false, `${leak} sent before a pick`);
    const after = await quizView(null, new Date(vn('2027-01-12T08:00:00')));
    assert.equal(after.open, false);
});

test('quiz: picks are refused before their day and after the chapter', async () => {
    const { answerQuiz } = await import('../../src/lib/four-signals/quiz-server');
    const p = '00000000-0000-4000-8000-000000000000';
    await assert.rejects(answerQuiz(p, '2027-01-07', 0, new Date(vn('2027-01-06T08:00:00')), false), /not_open/);
    await assert.rejects(answerQuiz(p, '2027-01-07', 0, new Date(vn('2027-01-11T08:00:00')), false), /closed/);
    await assert.rejects(answerQuiz(p, '2027-01-07', 3, new Date(vn('2027-01-08T08:00:00')), false), /invalid/);
    const r = await answerQuiz(p, '2027-01-04', 1, new Date(vn('2027-01-08T08:00:00')), false);
    assert.equal(typeof r.right, 'boolean');
    assert.ok(r.source.url.startsWith('https://'));
});

// ── Khối Lạnh (fiction) ─────────────────────────────────────────────────────

test('Khối Lạnh drifts in over the four weeks and always ends as a comet', async () => {
    const { storyState, storyEndsWell } = await import('../../src/lib/four-signals/story');
    assert.equal(storyState(vn('2026-12-20T12:00:00')).stage, 'before');
    const rim = storyState(vn('2026-12-22T04:00:00'));
    assert.equal(rim.stage, 'rim');
    const lab = storyState(vn('2027-01-15T12:00:00'));
    assert.equal(lab.stage, 'lab');
    assert.ok(lab.distance < rim.distance, 'it drifts inward');
    assert.ok(lab.size >= rim.size, 'it grows as it rolls');
    const end = storyState(vn('2027-01-18T00:00:00'));
    assert.deepEqual([end.stage, end.tail], ['comet', true]);
    for (const day of ['2027-01-18', '2027-02-01', '2030-01-01']) assert.equal(storyEndsWell(vn(`${day}T08:00:00`)), true);
});

test('every language marks Khối Lạnh as fiction and keeps the comet science', () => {
    const fiction: Record<string, RegExp> = { vi: /hư cấu/, en: /fiction/i, fr: /fiction/i, es: /ficción/i, it: /finzione|inventata/i, pt: /ficção/i, ru: /вымысел|выдуманная/i };
    for (const [code, re] of Object.entries(fiction)) {
        const text = readFileSync(path.join(root, `src/constants/i18n/${code}.ts`), 'utf8');
        const label = text.split('\n').findIndex((l) => l.includes('"signals.story.label":'));
        assert.ok(label > 0, `${code}: story label`);
        assert.match(text.split('\n')[label + 1], re, `${code}: label says fiction`);
    }
    const vi = readFileSync(path.join(root, 'src/constants/i18n/vi.ts'), 'utf8');
    assert.ok(vi.includes('Whipple, 1950'), 'the real science is named');
});
