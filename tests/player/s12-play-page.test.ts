/** S12 · play page and home fixes from the tester report of 17/12/2026. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
    OWN_GAME_PLAY,
    aboutKey,
    idsFromPlayParam,
    looksVietnamese,
    manualRoundReady,
    playHref,
    readableSlug,
    resultLine,
    topPercent,
} from '../../src/components/play/play-extras';
import { bySimilarity, words } from '../../src/app/[lang]/play/[id]/similar';
import { scoredRow } from '../../src/components/home/own-games-row-model';
import { ownGames, RETIRED_OWN_GAMES, OWN_GAMES_LOWER_IS_BETTER } from '../../src/data/own-games';
import { upcomingLabel } from '../../src/app/[lang]/events/upcoming';
import { mondayOf, thisWeek, weekDays } from '../../src/app/[lang]/me/recap/this-week';
import { getPlayComboGame } from '../../src/data/playcombo-games';
import { isTranslationKey } from '../../src/constants/i18n/vi';
// The server's catalogue: aboutKey() checks the Vietnamese strings a page has (webpack adds them per file).
import '../../src/constants/translations';
import type { LocalDay, LocalGameStat } from '../../src/lib/player/types';

test('an English blurb is told apart from a Vietnamese one', () => {
    assert.equal(looksVietnamese('Race through dynamic terrains in Run & Jump Jumbo Runner, where precision and timing are your allies.'), false);
    assert.equal(looksVietnamese('Help Pokémon friends in a café.'), false);
    assert.equal(looksVietnamese('Vuốt để dồn ô, hai ô giống nhau ghép thành một. Classic number merging.'), true);
    assert.equal(looksVietnamese(''), false);
    for (const g of ownGames) assert.equal(looksVietnamese(g.description), true, g.id);
});

test('every category has its short line, and an unknown one falls back', () => {
    for (const c of ['puzzle', 'arcade', 'match3', 'memory', 'mahjong', 'cards', 'quiz', '2048', 'adventure', 'platform', 'shooter', 'racing', 'sports', 'stickman', 'girls']) {
        assert.equal(aboutKey(c), `s12.about.${c}`);
        assert.ok(isTranslationKey(aboutKey(c)));
    }
    assert.equal(aboutKey('something-new'), 's12.about.other');
});

test('opaque ids get a readable address that leads back to them', () => {
    assert.equal(readableSlug('Run & Jump Jumbo Runner'), 'run-jump-jumbo-runner');
    assert.equal(readableSlug('Xe ủi tuyết Đà Lạt'), 'xe-ui-tuyet-da-lat');
    assert.equal(playHref('6z0zgn4rj', 'Run & Jump Jumbo Runner'), '/play/run-jump-jumbo-runner-6z0zgn4rj');
    // Already readable, our own and unknown titles keep the plain address.
    assert.equal(playHref('slope-racing-3d', 'Slope Racing 3D'), '/play/slope-racing-3d');
    assert.equal(playHref('kraken', 'Kraken'), '/play/kraken');
    assert.equal(playHref('g9k-lat-the', 'Lật thẻ trí nhớ'), '/play/g9k-memory-match');
    assert.equal(playHref('6z0zgn4rj'), '/play/6z0zgn4rj');
    assert.deepEqual(idsFromPlayParam('run-jump-jumbo-runner-6z0zgn4rj'), ['run-jump-jumbo-runner-6z0zgn4rj', '6z0zgn4rj']);
    assert.deepEqual(idsFromPlayParam('6z0zgn4rj'), ['6z0zgn4rj']);
    const game = getPlayComboGame('6z0zgn4rj');
    assert.ok(game);
    const tail = idsFromPlayParam(playHref(game.id, game.title).slice('/play/'.length)).at(-1)!;
    assert.equal(getPlayComboGame(tail)?.id, '6z0zgn4rj');
});

test('"Xong lượt?" waits for a loaded frame the player has reached into', () => {
    const base = { available: true, loaded: true, touched: true, resultOpen: false, stopped: false };
    assert.equal(manualRoundReady(base), true);
    assert.equal(manualRoundReady({ ...base, touched: false }), false);
    assert.equal(manualRoundReady({ ...base, loaded: false }), false);
    assert.equal(manualRoundReady({ ...base, resultOpen: true }), false);
    assert.equal(manualRoundReady({ ...base, available: false }), false);
});

test('top X% today only with enough players', () => {
    assert.equal(topPercent(0, 4), null);
    assert.equal(topPercent(0, 5), 20);
    assert.equal(topPercent(0, 200), 1);
    assert.equal(topPercent(9, 100), 10);
    assert.equal(topPercent(99, 100), 100);
    assert.equal(topPercent(150, 100), 100);
});

test('the result line: record, gap to the record, and no praise for zero', () => {
    assert.deepEqual(resultLine({ score: 0, best: 0, previousBest: null, personalBest: false }), { kind: 'zero' });
    // Even if a caller marked it a record, a zero is not cheered.
    assert.deepEqual(resultLine({ score: 0, best: 0, previousBest: null, personalBest: true }), { kind: 'zero' });
    assert.deepEqual(resultLine({ score: 420, best: 420, previousBest: null, personalBest: true }), { kind: 'firstBest' });
    assert.deepEqual(resultLine({ score: 500, best: 500, previousBest: 420, personalBest: true }), { kind: 'overBest', delta: 80 });
    assert.deepEqual(resultLine({ score: 4115, best: 4145, previousBest: 4145, personalBest: false }), { kind: 'toBest', gap: 30 });
    // Timed games: fewer seconds is better.
    assert.deepEqual(resultLine({ score: 95, best: 83, previousBest: 83, personalBest: false }, true), { kind: 'toBest', gap: 12 });
    assert.equal(resultLine({ score: null, best: 10, previousBest: 10, personalBest: false }), null);
});

test('own games list their controls', () => {
    for (const g of ownGames) assert.ok(OWN_GAME_PLAY[g.id]?.controls.length, `${g.id} has controls`);
    assert.ok(OWN_GAME_PLAY['g9k-2048'].controls.includes('arrows'));
    assert.ok(OWN_GAME_PLAY['g9k-xe-ui-tuyet'].controls.includes('wasd'));
});

test('"Chơi tiếp" follows the kind of game, not only its shelf', () => {
    const rope = { id: 'cut-the-rope-2', title: 'Cut the Rope 2', description: 'Help Om Nom retrieve his candy, a physics puzzle with ropes and levels.' };
    const nails = { id: 'princess-nail-art', title: 'Princess Nail Art', description: 'Customize elegant nail designs on hands and feet.' };
    const physics = { id: 'rope-rescue', title: 'Rope Rescue', description: 'Cut the rope at the right moment, a physics puzzle.' };
    assert.deepEqual(bySimilarity(rope, [nails, physics]).map((g) => g.id), ['rope-rescue', 'princess-nail-art']);
    // Our own scored game leads after another of ours.
    const tap = ownGames.find((g) => g.id === 'g9k-cham-nhanh')!;
    const tower = ownGames.find((g) => g.id === 'g9k-xay-thap')!;
    const ant = { id: 'ant-colony', title: 'Ant Colony', description: 'Command a thriving ant empire, a strategy game.' };
    assert.equal(bySimilarity(tap, [ant, tower])[0].id, 'g9k-xay-thap');
    assert.ok(!words('The best game with your friends').has('game'));
});

test('the home page opens on our scored games, retired ones left out', () => {
    const row = scoredRow();
    assert.ok(row.length >= 8);
    assert.equal(row[0].id, 'g9k-xe-ui-tuyet');
    assert.ok(row.every((g) => !RETIRED_OWN_GAMES.has(g.id)));
    assert.ok(!scoredRow(new Set(['g9k-xe-ui-tuyet'])).some((g) => g.id === 'g9k-xe-ui-tuyet'));
});

test('an event about to open names its day, never "1 day" next to "10 hours"', () => {
    const t = (key: string, p?: Record<string, string | number>) => `${key}${p ? JSON.stringify(p) : ''}`;
    assert.equal(upcomingLabel('2026-12-17', '2026-12-18', t, 'vi'), 's12.event.opensTomorrow');
    assert.match(upcomingLabel('2026-12-17', '2026-12-24', t, 'vi'), /^s12\.event\.opensOn\{"date":"24\/12"\}$/);
    assert.equal(upcomingLabel('2026-12-18', '2026-12-18', t, 'vi'), 'event.phase.live');
});

test('this week on the recap counts a first record, as the result card does', () => {
    assert.equal(mondayOf('2026-12-17'), '2026-12-14');
    assert.equal(mondayOf('2026-12-14'), '2026-12-14');
    assert.equal(mondayOf('2026-12-20'), '2026-12-14');
    assert.deepEqual(weekDays('2026-12-16'), ['2026-12-14', '2026-12-15', '2026-12-16']);
    const day = (d: string, rounds: number) => ({ playerId: 'p', day: d, rounds, playMs: 0, gameMs: {} }) as LocalDay;
    const stat = (slug: string, best: number | null, at: string | null, last: string) =>
        ({ playerId: 'p', gameSlug: slug, rounds: 1, playMs: 0, bestScore: best, bestScoreAt: at, firstPlayedAt: last, lastPlayedAt: last }) as LocalGameStat;
    const week = thisWeek('2026-12-17', [day('2026-12-14', 2), null, day('2026-12-17', 3), day('2026-12-13', 9)], [
        stat('g9k-lat-the', 4145, '2026-12-17T03:00:00Z', '2026-12-17T03:00:00Z'),
        stat('old', 10, '2026-12-01T03:00:00Z', '2026-12-15T03:00:00Z'),
        stat('none', null, null, '2026-12-16T03:00:00Z'),
        // 23:30 on Sunday in Vietnam is still last week.
        stat('sunday', 5, '2026-12-13T16:30:00Z', '2026-12-13T16:30:00Z'),
    ]);
    assert.deepEqual(week, { rounds: 5, games: 3, records: 1 });
});

test('2048 never scrolls the page on a swipe', () => {
    const html = readFileSync('public/g/merge-2048.html', 'utf8');
    assert.match(html, /html, body \{ touch-action: none; overscroll-behavior: none; \}/);
});

test('every S12 key is in all twelve languages, under the S12 mark', () => {
    const batch = JSON.parse(readFileSync('tools/i18n/batches/s12-trang-choi.json', 'utf8')) as Record<string, string[]>;
    for (const code of ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it']) {
        const text = readFileSync(`src/constants/i18n/${code}.ts`, 'utf8');
        const s12 = text.indexOf('── S12');
        const s13 = text.indexOf('── S13');
        for (const key of Object.keys(batch)) {
            const at = text.indexOf(`"${key}":`);
            assert.ok(at > s12 && at < s13, `${code}: ${key}`);
        }
    }
    assert.ok(OWN_GAMES_LOWER_IS_BETTER.size > 0);
});

test('17/12: no PC/console (IGDB) search or /pc pages; the home keeps "Game đáng chờ"', async () => {
    const { existsSync } = await import('node:fs');
    for (const f of ['src/app/[lang]/search/page.tsx', 'src/app/[lang]/search/search.tsx', 'src/components/navbar/search/navbar-search.tsx']) {
        assert.doesNotMatch(readFileSync(f, 'utf8'), /igdbServices|IgdbResults|Filters\b/, f);
    }
    assert.equal(existsSync('src/app/pc'), false);
    const config = readFileSync('next.config.mjs', 'utf8');
    assert.match(config, /source: '\/pc', destination: '\/', permanent: true/);
    assert.match(config, /source: '\/pc\/:list\*', destination: '\/', permanent: true/);
    const { NAV_ITEMS } = await import('../../src/lib/activeNav');
    assert.ok(!NAV_ITEMS.some((i) => (i.href as string) === '/pc'));
    // 18/12/2026: the home page's PC/console shelf went too; only games to play.
    assert.doesNotMatch(readFileSync('src/app/[lang]/page.tsx', 'utf8'), /IgdbShelf|igdb/i);
});
