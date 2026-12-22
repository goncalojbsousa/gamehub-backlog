/**
 * Hội làm game (docs/nghiep-vu/70, 73; Christmas 2026 and Tết 2027): phases and deadline, one game per studio
 * and the 40-game limit (in SQL, mirrored here), the day's shuffle, the §7 score, the English address,
 * the sitemap, the badge, and wording rules (no money, "Chip" never "Chíp").
 */
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { JAMS, JAM_CHRISTMAS_2026, JAM_TET_2027, awardOrder, jamAwards, winnersOnHome, dailyOrder, entryRefusal, findJam, gridVisible, homeJam, jamPath, jamPhase, jamScores, jamsShown, openJam, judgeAverage, percentRanks, scoresVisible, validJudgeScores, vnDayOf } from '../../src/lib/jams/rules';
import { dayAfter, daysCounted, jamDate, jamMoment, jamRange } from '../../src/lib/jams/dates';
import { TET_2027, findSeasonalEvent } from '../../src/lib/events/seasonal';
import { computeDataBadges } from '../../src/lib/player/badges';
import { JAM_COPY_EN, JAM_COPY_VI } from '../../src/app/[lang]/jams/[slug]/copy';

const root = path.resolve(import.meta.dirname, '../..');
const vn = (s: string) => new Date(`${s}+07:00`);

test('jam: dates match §3 and sit inside the Tết event', () => {
    const j = JAM_TET_2027;
    assert.equal(j.slug, 'lunar-new-year-2027');
    assert.equal(j.eventSlug, TET_2027.slug);
    assert.equal(j.playStartsOn, TET_2027.start);
    assert.equal(j.playEndsOn, TET_2027.end);
    assert.equal(new Date(j.closesAt).toISOString(), '2027-01-24T16:59:59.000Z');
    assert.equal(j.resultsOn, '2027-02-20');
    assert.equal(j.maxEntries, 40);
    assert.equal(j.minPlayers, 100);
    assert.equal(j.playCapMinutes, 60);
    assert.equal(findJam('lunar-new-year-2027'), j);
    assert.equal(findJam('tet'), null);
});

test('jam: Christmas 2026 follows doc 73 §2, by slug like any other', () => {
    const j = JAM_CHRISTMAS_2026;
    assert.equal(findJam('christmas-2026'), j);
    assert.equal(jamPath(j), '/jams/christmas-2026');
    assert.equal(new Date(j.opensAt).toISOString(), '2026-12-23T01:00:00.000Z');
    assert.equal(jamPhase(vn('2026-12-23T07:59:59'), j, false), 'soon');
    assert.equal(jamPhase(vn('2026-12-23T08:00:00'), j, false), 'open');
    assert.equal(jamPhase(vn('2027-01-04T23:59:59'), j, false), 'open');
    assert.equal(jamPhase(vn('2027-01-05T00:00:00'), j, false), 'review');
    assert.equal(jamPhase(vn('2027-01-08T00:00:00'), j, false), 'play');
    assert.equal(jamPhase(vn('2027-01-19T00:00:00'), j, false), 'judging');
    assert.equal(jamPhase(vn('2027-01-23T00:00:00'), j, true), 'results');
    for (const jam of JAMS) {
        assert.ok(findSeasonalEvent(jam.eventSlug), jam.slug);
        assert.ok(jam.slug in JAM_COPY_VI.jams, `${jam.slug}: wording`);
    }
});

test('jam: the home card turns itself on and off by date', () => {
    const at = (s: string, published: string[] = []) => {
        const hit = homeJam(vn(s), new Set(published));
        return hit ? `${hit.jam.slug}:${hit.phase}` : null;
    };
    assert.equal(at('2026-12-23T07:59:00'), null);
    assert.equal(at('2026-12-23T08:00:00'), 'christmas-2026:open');
    assert.equal(at('2027-01-05T09:00:00'), 'lunar-new-year-2027:open');
    // Christmas is being played while Tết takes games: the one to play wins.
    assert.equal(at('2027-01-10T09:00:00'), 'christmas-2026:play');
    assert.equal(at('2027-01-23T09:00:00'), 'lunar-new-year-2027:open', 'no results card before they are published');
    assert.equal(at('2027-01-23T09:00:00', ['christmas-2026']), 'christmas-2026:results');
    assert.equal(at('2027-01-30T09:00:00', ['christmas-2026']), 'lunar-new-year-2027:play');
    assert.equal(at('2027-03-06T09:00:00', ['lunar-new-year-2027']), 'lunar-new-year-2027:results');
    assert.equal(at('2027-03-07T00:00:00', ['lunar-new-year-2027']), null);
    assert.equal(openJam(vn('2026-12-24T09:00:00'))?.slug, 'christmas-2026');
    assert.equal(openJam(vn('2027-01-26T09:00:00')), null);
    assert.deepEqual(jamsShown(vn('2026-12-23T07:00:00')), []);
    assert.deepEqual(jamsShown(vn('2027-01-06T07:00:00')).map((j) => j.slug), ['christmas-2026', 'lunar-new-year-2027']);
});

test('jam: dates on the page are Vietnam days, in the reader\'s language', () => {
    const j = JAM_CHRISTMAS_2026;
    assert.equal(jamMoment(j.opensAt, 'vi', true), '23/12/2026, 08:00');
    assert.equal(jamMoment(j.closesAt, 'vi'), '04/01, 23:59');
    assert.equal(jamMoment(JAM_TET_2027.opensAt, 'vi', true), '05/01/2027');
    assert.equal(jamRange(j.opensAt, j.closesAt, 'vi'), '23/12 – 04/01/2027');
    assert.equal(jamDate(j.playStartsOn, 'en'), '8 Jan');
    assert.equal(dayAfter(j.closesAt, 1), '2027-01-05');
    assert.equal(daysCounted(j.opensAt, j.closesAt), 13);
    assert.equal(daysCounted(JAM_TET_2027.opensAt, JAM_TET_2027.closesAt), 20);
});

test('jam: the migration seeds the same dates and limits as the rules', () => {
    const dir = readdirSync(path.join(root, 'prisma/migrations')).find((d) => d.endsWith('_game_jam'));
    assert.ok(dir, 'one migration for the whole feature');
    const sql = readFileSync(path.join(root, 'prisma/migrations', dir, 'migration.sql'), 'utf8');
    const seed = sql.slice(sql.lastIndexOf('INSERT INTO "GameJam"'));
    for (const v of ["'lunar-new-year-2027'", "'2027-01-05 00:00:00+07'", "'2027-01-24 23:59:59+07'", "'2027-01-28 23:59:59+07'", "'2027-01-30'", "'2027-02-12'", "'2027-02-05'", "'2027-02-20', 40, 100, 60",
        "'christmas-2026'", "'Món quà trao tay'", "'2026-12-23 08:00:00+07'", "'2027-01-04 23:59:59+07'", "'2027-01-06 23:59:59+07'", "'2027-01-08', '2027-01-18', '2027-01-11', '2027-01-23', 40, 100, 60"]) {
        assert.ok(seed.includes(v), `seed has ${v}`);
    }
    const all = readdirSync(path.join(root, 'prisma/migrations')).filter((d) => d.includes('jam')).sort();
    assert.deepEqual(all, ['20261222120000_game_jam', '20270122130000_jam_pairwise_judging'], 'one migration per feature: the jams, then blind judging (doc 79)');
});

test('jam: phases follow Vietnam time', () => {
    const j = JAM_TET_2027;
    assert.equal(jamPhase(vn('2026-12-22T10:00:00'), j, false), 'soon');
    assert.equal(jamPhase(vn('2027-01-05T00:00:00'), j, false), 'open');
    assert.equal(jamPhase(vn('2027-01-24T23:59:59'), j, false), 'open');
    assert.equal(jamPhase(vn('2027-01-25T00:00:00'), j, false), 'review');
    assert.equal(jamPhase(vn('2027-01-30T00:00:00'), j, false), 'play');
    assert.equal(jamPhase(vn('2027-02-12T23:59:00'), j, false), 'play');
    assert.equal(jamPhase(vn('2027-02-13T08:00:00'), j, false), 'judging');
    // Published early (after the play window): still no results before the results day.
    assert.equal(jamPhase(vn('2027-02-19T08:00:00'), j, true), 'judging');
    assert.equal(jamPhase(vn('2027-02-20T00:00:00'), j, true), 'results');
    assert.equal(jamPhase(vn('2027-02-20T00:00:00'), j, false), 'judging');
    assert.equal(gridVisible('review'), false);
    assert.equal(gridVisible('play'), true);
    assert.equal(vnDayOf(new Date('2027-01-29T17:00:00Z')), '2027-01-30');
});

test('jam: scores never show before the results day', () => {
    const j = JAM_TET_2027;
    assert.equal(scoresVisible(vn('2027-02-05T12:00:00'), j, false), false);
    assert.equal(scoresVisible(vn('2027-02-19T23:59:00'), j, true), false);
    assert.equal(scoresVisible(vn('2027-02-20T00:00:00'), j, true), true);
});

test('jam: entries refused before opening, after the deadline and at 40', () => {
    const j = JAM_TET_2027;
    assert.equal(entryRefusal(vn('2027-01-04T23:59:59'), j, 0), 'not_open');
    assert.equal(entryRefusal(vn('2027-01-10T12:00:00'), j, 39), null);
    assert.equal(entryRefusal(vn('2027-01-10T12:00:00'), j, 40), 'full');
    assert.equal(entryRefusal(vn('2027-01-25T00:00:00'), j, 3), 'closed');
});

test('jam: the grid order is random by day, the same all day, every game kept', () => {
    const items = Array.from({ length: 12 }, (_, i) => ({ id: `e${i}` }));
    const a = dailyOrder(items, '2027-02-01');
    assert.deepEqual(dailyOrder(items, '2027-02-01'), a);
    assert.deepEqual([...a].map((x) => x.id).sort(), items.map((x) => x.id).sort());
    const firsts = new Set(['2027-01-30', '2027-01-31', '2027-02-01', '2027-02-02', '2027-02-03', '2027-02-04', '2027-02-05'].map((d) => dailyOrder(items, d)[0].id));
    assert.ok(firsts.size >= 3, 'the top changes from day to day');
});

test('jam: §7 score, as app_private.jam_compute (same case as game_jam.test.sql)', () => {
    assert.deepEqual(percentRanks([5]), [0.5]);
    assert.deepEqual(percentRanks([1, 3, 3, 9]), [0, 1 / 3, 1 / 3, 1]);
    assert.equal(judgeAverage([]), null);
    assert.deepEqual(judgeAverage([{ judgeScore: 80, themeScore: 100 }, { judgeScore: 40, themeScore: 50 }]), { judgeScore: 60, themeScore: 75 });
    const scores = jamScores(
        [
            { id: 'a', players: 4, avgPlayMs: 1_800_000, d1: 0.25, d7: 1 / 3, playRate: 1, judges: [{ judgeScore: 80, themeScore: 100 }, { judgeScore: 70, themeScore: 80 }, { judgeScore: 40, themeScore: 90 }] },
            { id: 'b', players: 3, avgPlayMs: 250_000, d1: 0, d7: 0, playRate: 2 / 3, judges: [{ judgeScore: 40, themeScore: 40 }] },
            { id: 'c', players: 2, avgPlayMs: 3_600_000, d1: 1, d7: 1, playRate: 1, judges: [] },
        ],
        3,
    );
    assert.deepEqual(scores, [
        { id: 'a', ranked: true, metricsScore: 100, finalScore: 89.33 },
        { id: 'b', ranked: true, metricsScore: 0, finalScore: 16 },
        // Under the threshold: no data rank, whatever its numbers.
        { id: 'c', ranked: false, metricsScore: null, finalScore: null },
    ]);
    // Ranked but not judged yet: data score, no jam score.
    assert.equal(jamScores([{ id: 'x', players: 200, avgPlayMs: 1, d1: 0, d7: 0, playRate: 0, judges: [] }], 100)[0].finalScore, null);
});

test('jam: a judge gives two marks from 0 to 100', () => {
    assert.ok(validJudgeScores({ judgeScore: 0, themeScore: 100 }));
    assert.ok(!validJudgeScores({ judgeScore: 101, themeScore: 50 }));
    assert.ok(!validJudgeScores({ judgeScore: 10 }));
    assert.ok(!validJudgeScores({ judgeScore: 10.5, themeScore: 10 }));
    assert.ok(!validJudgeScores({ judgeScore: 10, themeScore: 10, extra: 1 }));
});

test('jam: English address, in the sitemap, page and APIs on disk', () => {
    assert.equal(jamPath(JAM_TET_2027), '/jams/lunar-new-year-2027');
    assert.match(jamPath(JAM_TET_2027), /^\/[a-z0-9/-]+$/);
    // Listed in the pages sitemap with the event pages (src/lib/seo/sitemap-data.ts), in 12 languages.
    assert.match(readFileSync(path.join(root, 'src/lib/seo/sitemap-data.ts'), 'utf8'), /JAMS\.map\(jamPath\)/);
    for (const f of ['src/app/[lang]/jams/[slug]/page.tsx', 'src/app/api/jams/[slug]/status/route.ts', 'src/app/api/studio/jam-entries/route.ts', 'src/app/api/admin/jams/[slug]/compute/route.ts', 'src/app/api/admin/jams/[slug]/publish/route.ts']) {
        assert.ok(readFileSync(path.join(root, f), 'utf8').length > 0, f);
    }
});

test('jam: badge "Đi chợ Jam9K Tết" at 5 games, listed only once the server sends its number', () => {
    const before = computeDataBadges({ gamesPlayed: 0, longestStreak: 0, personalBests: 0, qualifiedReferrals: 0 });
    assert.ok(!before.some((b) => b.id === 'jamMarket'));
    const four = computeDataBadges({ gamesPlayed: 0, longestStreak: 0, personalBests: 0, qualifiedReferrals: 0, jamTet2027Games: 4 }).find((b) => b.id === 'jamMarket');
    assert.equal(four?.tier, 0);
    assert.equal(four?.next, JAM_TET_2027.marketGames);
    const five = computeDataBadges({ gamesPlayed: 0, longestStreak: 0, personalBests: 0, qualifiedReferrals: 0, jamTet2027Games: 5 }).find((b) => b.id === 'jamMarket');
    assert.equal(five?.tier, 1);
    // Each jam has its own badge, and its page names it from the catalogue.
    const xmas = computeDataBadges({ gamesPlayed: 0, longestStreak: 0, personalBests: 0, qualifiedReferrals: 0, jamChristmas2026Games: 5 });
    assert.deepEqual(xmas.filter((b) => b.id.startsWith('jamMarket')).map((b) => [b.id, b.tier]), [['jamMarketXmas', 1]]);
    assert.equal(new Set(JAMS.map((j) => j.copy.badge)).size, JAMS.length);
    assert.ok(JAM_COPY_VI.badge.includes('{badge}'));
    // The owner's names (22/12/2026): "Jam9K" is written the same in all 12 languages.
    const batch = JSON.parse(readFileSync(path.join(root, 'tools/i18n/batches/game-jam.json'), 'utf8')) as Record<string, string[]>;
    assert.equal(batch['badge.jamMarketXmas.name'][0], 'Đi chợ Jam9K Giáng Sinh');
    assert.equal(batch['badge.jamMarket.name'][0], 'Đi chợ Jam9K Tết');
    for (const j of JAMS) assert.ok(batch[j.copy.badge].every((n) => n.includes('Jam9K')), j.slug);
});

test('jam: wording has no prize money, no countdown, and writes "Chip" right', () => {
    const files = [
        'src/app/[lang]/jams/[slug]/copy.ts',
        ...readdirSync(path.join(root, 'src/app/[lang]/jams/[slug]/copy-locales')).map((f) => `src/app/[lang]/jams/[slug]/copy-locales/${f}`),
        'tools/i18n/batches/game-jam.json',
    ];
    for (const f of files) {
        const text = readFileSync(path.join(root, f), 'utf8');
        assert.ok(!/Chíp/.test(text), `${f}: "Chíp"`);
    }
    const all = JSON.stringify([JAM_COPY_VI, JAM_COPY_EN]);
    const tet = JAM_COPY_VI.jams['lunar-new-year-2027'].banned.concat(JAM_COPY_VI.banned).join(' ');
    const xmas = JAM_COPY_VI.jams['christmas-2026'].banned.concat(JAM_COPY_VI.banned).join(' ');
    assert.ok(/Không có giải tiền/.test(JAM_COPY_VI.prizesLead) && /No prize money/.test(JAM_COPY_EN.prizesLead));
    assert.ok(!/nạp tiền|top up|coin|xu ảo|vòng quay|countdown|đếm ngược/i.test(all));
    // §4: the Tết don'ts are on the page.
    for (const word of ['Bầu cua', 'lô tô', 'xóc đĩa', 'Lì xì ngẫu nhiên', 'ngoài hành tinh']) assert.ok(tet.includes(word), word);
    // Doc 73 §3: no gambling, no random gifts, nothing that asks or scores faith.
    for (const word of ['Cờ bạc', 'Quà ngẫu nhiên', 'đức tin', 'Kinh Thánh', 'Ma quỷ', 'ngoài hành tinh']) assert.ok(xmas.includes(word), word);
});

test('jam: the awards of §6 and §6a, the same for everyone', () => {
    const e = (id: string, o: Partial<Parameters<typeof jamAwards>[0][number]> = {}) => ({ id, ranked: true, finalScore: null, metricsScore: null, judgeScore: null, themeScore: null, votes: 0, ...o });
    const won = jamAwards([
        e('a', { finalScore: 90, metricsScore: 70, judgeScore: 99, votes: 3 }),
        e('b', { finalScore: 80, metricsScore: 95, judgeScore: 60 }),
        // Under 100 players: no data rank, still the judges' to pick, with or without another award.
        e('c', { ranked: false, judgeScore: 88, votes: 9 }),
        e('d', { ranked: false, judgeScore: 85 }),
        e('f', { finalScore: 50, metricsScore: 50, judgeScore: 80 }),
        e('g', { finalScore: 40, metricsScore: 40, judgeScore: 79 }),
    ]);
    assert.deepEqual(Object.fromEntries(won), { a: ['first', 'judges'], b: ['data'], c: ['votes', 'judges'] });
    // One game may hold several; nobody wins with nothing; ties go to the higher jam score, then the id.
    assert.deepEqual(jamAwards([e('x', { finalScore: 1, metricsScore: 1, votes: 1 })]).get('x'), ['first', 'data', 'votes']);
    assert.equal(jamAwards([e('x'), e('y', { ranked: false })]).size, 0);
    assert.deepEqual([...jamAwards([e('z', { votes: 5 }), e('y', { votes: 5 }), e('x', { votes: 5, finalScore: 10 })])].filter(([, a]) => a.includes('votes')).map(([id]) => id), ['x']);
    assert.deepEqual(awardOrder(['n', 'c', 'a'], (id) => won.get(id) ?? []), ['a', 'c', 'n']);
});

test('jam: winners stay on the home page 14 days (first) and 7 days (players), from the day the results are out', () => {
    const j = JAM_CHRISTMAS_2026;
    const winners = [{ id: 'j', awards: ['judges'] as const }, { id: 'v', awards: ['votes'] as const }, { id: 'f', awards: ['first'] as const }];
    const on = (day: string, published = '2027-01-20') => winnersOnHome(vn(`${day}T12:00:00`), j, published, winners).map((w) => w.id);
    assert.deepEqual(on('2027-01-22'), [], 'published early: still nothing before the results day');
    assert.deepEqual(on('2027-01-23'), ['f', 'v']);
    assert.deepEqual(on('2027-01-29'), ['f', 'v']);
    assert.deepEqual(on('2027-01-30'), ['f']);
    assert.deepEqual(on('2027-02-05'), ['f']);
    assert.deepEqual(on('2027-02-06'), []);
    assert.deepEqual(on('2027-02-06', '2027-01-25'), ['f'], 'published late: the days run from then');
});
