import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { REMOVED_CATEGORIES, cardImageUrl } from '../../src/data/playcombo';
import { minAge } from '../../src/data/age-ratings';
import selection from '../../src/data/selection.json';
import { ACTION_RACING } from '../../tools/catalog/editorial.mjs';
import { addedOrder, allPlayComboGames, getPlayComboGame, isSelectedGame, playComboGames } from '../../src/data/playcombo-games';
import { HOME_EXCLUDED, OWN_TOGETHER_IDS, buildLobby, isNewGame } from '../../src/lib/shelves/lobby';
import { assembleShelves, catalogueLists } from '../../src/lib/shelves/home';
import { searchArcadeGames } from '../../src/lib/searchArcade';

const noSignals = { q: new Map(), rounds: new Map(), medianRoundMs: new Map() };

test('the selection is small, real and shown whole', () => {
    const known = new Set(allPlayComboGames.map((g) => g.id));
    assert.deepEqual((selection as string[]).filter((id) => !known.has(id)), []);
    assert.equal(new Set(selection).size, selection.length);
    // /about and /parents count the shelves themselves (about-live-count.test.ts). 360: room for own games such as Gấp chuỗi (351 on 17/12/2026).
    // 370 (23/12/2026): the owner adds ten learning games of our own; Đoàn Tàu Thời Gian is number 361.
    // 380 (24/12/2026): own games the owner approved one by one since then; Chip tập gọi tên gia phả 18 đời is number 371.
    // 390 (27/12/2026): the owner chose Ngọc Lục Giác (Hexa Clear), number 381.
    assert.ok(playComboGames.length >= 250 && playComboGames.length <= 390, String(playComboGames.length));
    for (const id of selection as string[]) assert.ok(isSelectedGame(id), id);
});

test('what the selection keeps out stays out', () => {
    // Shooters only from the hand-read list of S14 (no gun aimed at a person, no blood).
    const action = new Set(ACTION_RACING.map(([id]: string[]) => id));
    for (const g of playComboGames) {
        assert.ok(!REMOVED_CATEGORIES.has(g.category) && (g.category !== 'shooter' || action.has(g.id)), g.title);
        assert.ok(minAge(g) < 16, g.title);
        assert.ok(g.description.length >= 40 || g.id.startsWith('studio-'), g.title);
        assert.doesNotMatch(g.url, /gamemonetize/, g.title); // that publisher gives no numbers to judge by
    }
});

test('an older game is not listed or searched, but its link still opens', () => {
    const old = allPlayComboGames.find((g) => g.url.includes('gamemonetize') && getPlayComboGame(g.id))!;
    assert.equal(isSelectedGame(old.id), false);
    assert.equal(getPlayComboGame(old.id)?.url, old.url);
    assert.equal(searchArcadeGames(old.title, 1000).some((g) => g.id === old.id), false);
});

test('a selected game without a curation row is on the shelves; one the admin hid is not', () => {
    const row = (gameSlug: string, shelf: string) => ({ gameSlug, shelf, ageRating: 'ALL', primarySkill: 'LOGIC', secondarySkill: null, hasResultSdk: false, updatedAt: new Date(0) });
    const [hidden, fresh] = playComboGames.filter((g) => g.category === 'puzzle').map((g) => g.id);
    const brain = assembleShelves([row(hidden, 'HIDDEN')], noSignals, new Date(), '12+', [], true).find((s) => s.id === 'brain')!.games.map((g) => g.slug);
    assert.ok(brain.includes(fresh));
    assert.ok(!brain.includes(hidden));
});

test('the billboard changes every day and is for everyone; the top ten is varied', () => {
    const days = Array.from({ length: 30 }, (_, i) => new Date(Date.UTC(2026, 11, 1 + i)).toISOString().slice(0, 10));
    const picks = days.map((d) => buildLobby(d).pick!);
    assert.equal(new Set(picks.map((g) => g.id)).size, 30);
    for (const g of picks) {
        assert.equal(minAge(g), 0, g.title);
        // our own games' covers since 30/12/2026 (doc 158)
        assert.match(cardImageUrl(g.image, 800), /^\/g\/covers\/[a-z0-9-]+\.webp$/);
    }
    const { top } = buildLobby(days[0]);
    assert.equal(top.length, 10);
    const per = new Map<string, number>();
    for (const g of top) per.set(g.category, (per.get(g.category) ?? 0) + 1);
    // 3, not 2: our own games fill six categories, three of them with a single game (doc 158).
    assert.ok(Math.max(...per.values()) <= 3);
    assert.ok(!buildLobby(days[0], new Set([top[0].id])).top.some((g) => g.id === top[0].id));
});

test('the tiles beside the billboard fill the first screen without repeats', () => {
    for (let d = 1; d <= 31; d++) {
        const day = `2026-12-${String(d).padStart(2, '0')}`;
        const { pick, top, featured } = buildLobby(day);
        assert.equal(featured.length, 15, day);
        const shown = [pick!.id, ...top.map((g) => g.id)];
        assert.equal(new Set(featured.map((g) => g.id)).size, 15, day);
        assert.ok(featured.every((g) => !shown.includes(g.id) && minAge(g) === 0), day);
    }
    assert.notDeepEqual(buildLobby('2026-12-01').featured, buildLobby('2026-12-02').featured);
});

test('a game added after the selection opened is marked new for 30 days', () => {
    assert.ok(isNewGame({ added: '2026-12-20' }, '2026-12-22'));
    assert.ok(!isNewGame({ added: '2026-12-20' }, '2027-01-25'));
    // The opening batch of the selection is the catalogue, not news.
    assert.ok(!isNewGame({ added: '2026-12-16' }, '2026-12-22'));
    assert.ok(!isNewGame({}, '2026-12-22'));
});

test('a game added later counts as newer', () => {
    assert.ok(addedOrder('st-12345678') > addedOrder(allPlayComboGames.at(-1)!.id));
});

test('"new on the shelf" holds games added in the last 30 days, then empties', () => {
    const at = (day: string) => catalogueLists('12+', new Date(`${day}T12:00:00Z`)).fresh ?? [];
    const added = new Set(allPlayComboGames.filter((g) => g.added).map((g) => g.id));
    assert.ok(at('2026-12-20').length >= 100);
    assert.ok(at('2026-12-20').every((id) => added.has(id)));
    assert.equal(at('2027-03-01').length, 0);
});

test('the migration of 18/12/2026 gives every selected game its row', () => {
    const sql = readFileSync('prisma/migrations/20261218090000_selected_games/migration.sql', 'utf8');
    const listed = new Set([...sql.matchAll(/^ {4}\(?'([a-z0-9-]+)'/gm)].map((m) => m[1]));
    const added = new Map(allPlayComboGames.map((g) => [g.id, g.added ?? '']));
    // Games selected later need a migration of their own.
    assert.deepEqual((selection as string[]).filter((id) => added.get(id)! <= '2026-12-16' && !listed.has(id)), []);
});

test('the two-player row holds every one of our own games for two and no publisher’s game (doc 158)', () => {
    const { together } = buildLobby('2026-12-16');
    assert.deepEqual(together.map((g) => g.id), OWN_TOGETHER_IDS);
    assert.ok(together.every((g) => g.url.startsWith('/g/')));
    // An admin who hides a game still takes it off this row.
    assert.ok(!buildLobby('2026-12-16', new Set([OWN_TOGETHER_IDS[0]])).together.some((g) => g.id === OWN_TOGETHER_IDS[0]));
});

test('dice games stay off every home row (owner, 18/12/2026)', () => {
    const lobby = buildLobby('2026-12-16');
    const ids = [lobby.pick, ...lobby.featured, ...lobby.top, ...lobby.together, ...lobby.rows.flatMap((r) => r.games)].map((g) => g?.id);
    for (const id of HOME_EXCLUDED) assert.ok(!ids.includes(id), id);
});
