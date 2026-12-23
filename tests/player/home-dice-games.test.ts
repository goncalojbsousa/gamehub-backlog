/** Rule A2 (docs/quy-tac/02): games won mostly by a throw of dice are playable but never offered on the home page. */
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { EDUCATION_GAMES } from '../../src/data/education';
import { getPlayComboGame, openPlayComboGames } from '../../src/data/playcombo-games';
import { SEASONAL_EVENTS } from '../../src/lib/events/seasonal';
import { assembleShelves, withGames } from '../../src/lib/shelves/home';
import { HOME_EXCLUDED, buildLobby, homeOnly, onHome } from '../../src/lib/shelves/lobby';
import { verifiedRow } from '../../src/lib/shelves/verified';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');
const dice = [...HOME_EXCLUDED];
const none = (ids: string[], where: string) => assert.deepEqual(ids.filter((id) => HOME_EXCLUDED.has(id)), [], where);

test('every id on the list is a real game that still opens from its own link', () => {
    for (const id of dice) assert.ok(getPlayComboGame(id), id);
});

test('every race game of the catalogue moved by dice is on the list', () => {
    const race = /\b(ludo|senet|backgammon|tavla|nardi|pachisi|parcheesi|parch[ií]s|mensch|monopoly|yahtzee|yatzy|snakes? (and|&) ladders?)\b/i;
    // Boxes of 8 and 27 games where Ludo is one of many (chess, checkers, connect 4…).
    const boxes = new Set(['mindgamesfor', 'mind-games-for-2-3-4-player']);
    const missing = openPlayComboGames.filter((g) => race.test(`${g.title} ${g.description}`) && !boxes.has(g.id) && !HOME_EXCLUDED.has(g.id));
    assert.deepEqual(missing.map((g) => g.id), []);
});

test('billboard, tiles, top 10, "together" and the category rows, on every day of two months', () => {
    for (let i = 0; i < 61; i++) {
        const day = new Date(Date.UTC(2026, 11, 1 + i)).toISOString().slice(0, 10);
        const lobby = buildLobby(day);
        none([lobby.pick, ...lobby.featured, ...lobby.top, ...lobby.together, ...lobby.rows.flatMap((r) => r.games)].flatMap((g) => g?.id ?? []), day);
    }
});

test('need shelves, and "because you played": even when an admin features every dice game', () => {
    const now = new Date('2026-12-23T12:00:00Z');
    const rows = dice.map((gameSlug) => ({ gameSlug, shelf: 'FEATURED', ageRating: 'ALL', primarySkill: 'LOGIC', secondarySkill: null, hasResultSdk: true, updatedAt: now }));
    const signals = { q: new Map(), rounds: new Map(), medianRoundMs: new Map(dice.map((id) => [id, 60_000])) };
    const all = withGames({ generatedAt: now.toISOString(), source: 'db', shelves: assembleShelves(rows, signals, now, '12+') });
    // They do come in, so the filter below has something to take out.
    for (const id of dice) assert.ok(all.games.some((g) => g.id === id), id);
    const home = homeOnly(all);
    none(home.shelves.flatMap((s) => s.games.map((g) => g.slug)), 'need shelves');
    none(home.games.map((g) => g.id), 'pool of "because you played"');
    assert.equal(home.games.length, all.games.length - dice.length);
});

test('verified, education and season rows', () => {
    const games = onHome(openPlayComboGames);
    none(verifiedRow(dice, games).map((g) => g.id), 'verified');
    none(Object.values(EDUCATION_GAMES).flat(), 'education');
    none(onHome(SEASONAL_EVENTS.flatMap((e) => e.picks.map((id) => ({ id })))).map((g) => g.id), 'season');
});

test('the home page and the lists it loads later all go through the filter', () => {
    const page = read('src/app/[lang]/page.tsx');
    assert.match(page, /homeOnly\(allShelves\)/);
    assert.doesNotMatch(page, /allShelves\.(games|shelves)/);
    assert.match(page, /onHome\(e\.picks/);
    assert.match(page, /verifiedRow\(verified, onHome\(games\)/);
    assert.match(page, /education=\{onHome\(education\)\}/);
    for (const file of ['src/lib/daily/server.ts', 'src/lib/friends/top-games.ts', 'src/lib/shelves/updated-for-you.ts']) assert.match(read(file), /HOME_EXCLUDED\.has\(/, file);
});
