import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { minAge } from '../../src/data/age-ratings';
import type { PlayComboGame } from '../../src/data/playcombo';
import { playComboGames } from '../../src/data/playcombo-games';
import { blockedForMinors } from '../../src/lib/catalog/minor-blocked';
import { seasonFeature } from '../../src/lib/events/seasonal';
import { buildLobby, isSignedStudioGame } from '../../src/lib/shelves/lobby';

/**
 * Step 1 of the owner's plan of 30/12/2026 (docs/nghiep-vu/158-trang-chu-khong-gamepix.md): the home page's
 * big tile, small tiles and row of ten take only Game9K's own games and signed studios' games.
 */
const read = (f: string) => readFileSync(join(process.cwd(), f), 'utf8');
/** 31/12/2026 to 31/03/2027. */
const DAYS = Array.from({ length: 91 }, (_, i) => new Date(Date.UTC(2026, 11, 31 + i)).toISOString().slice(0, 10));
const areas = (l: ReturnType<typeof buildLobby>) => [l.pick!, ...l.featured, ...l.top];
const ids = (games: PlayComboGame[]) => games.map((g) => g.id);

test('no GamePix game in the big tile, the small tiles or the row of ten, 31/12/2026 to 31/03/2027', () => {
    assert.equal(DAYS.at(-1), '2027-03-31');
    for (const day of DAYS) {
        const lobby = buildLobby(day);
        // the season's game takes the big tile while its event is on
        const season = seasonFeature(day);
        if (season) assert.match(playComboGames.find((g) => g.id === season.feature.id)!.url, /^\/g\//, day);
        assert.deepEqual(ids(areas(lobby).filter((g) => blockedForMinors(g.url))), [], day);
        // nor any other publisher's embed: only our own, without studio games from the database
        assert.deepEqual(ids(areas(lobby).filter((g) => !g.url.startsWith('/g/'))), [], day);
    }
});

test('the areas stay full, share no game on a day, and are for everyone', () => {
    for (const day of DAYS) {
        const lobby = buildLobby(day);
        assert.ok(lobby.pick, day);
        assert.equal(lobby.featured.length, 15, day);
        assert.equal(lobby.top.length, 10, day);
        assert.equal(new Set(ids(areas(lobby))).size, 26, `${day}: no repeats`);
        assert.ok(areas(lobby).every((g) => minAge(g) === 0), day);
    }
});

test('they turn with the day, and the same day always gives the same games', () => {
    const lobbies = DAYS.map((d) => buildLobby(d));
    for (let i = 1; i < DAYS.length; i++) {
        const [a, b] = [lobbies[i - 1], lobbies[i]];
        assert.notEqual(a.pick!.id, b.pick!.id, DAYS[i]);
        for (const area of ['featured', 'top'] as const) {
            const before = new Set(ids(a[area]));
            assert.ok(b[area].some((g) => !before.has(g.id)), `${DAYS[i]}: new games in ${area}`);
        }
    }
    const own = playComboGames.filter((g) => g.url.startsWith('/g/')).length;
    assert.ok(new Set(lobbies.map((l) => l.pick!.id)).size >= Math.min(50, own), 'the billboard goes through our shelf before one comes back');
    assert.deepEqual(buildLobby(DAYS[0]), lobbies[0]);
});

test('a signed studio game takes part; an embed, a game without a studio or a hidden one does not', () => {
    const st = (id: string, over: Partial<PlayComboGame> = {}): PlayComboGame => ({ id, title: id, url: 'https://studio.example/game/', image: '/g/covers/gomoku.png', description: '', category: 'memory', studio: 'Studio A', ...over });
    const good = st('st-aaaaaaa1');
    const bad = [
        st('st-aaaaaaa2', { url: 'https://play.gamepix.com/x/embed' }),
        st('st-aaaaaaa3', { studio: undefined }),
        st('st-aaaaaaa4', { image: '' }),
        st('some-embed'),
    ];
    assert.ok(isSignedStudioGame(good));
    for (const g of bad) assert.equal(isSignedStudioGame(g), false, g.id);
    const adult = st('st-aaaaaaa5');
    const seen = new Set<string>();
    // The whole playable list goes in, as on the page: GamePix games in it change nothing.
    for (const day of DAYS) for (const g of areas(buildLobby(day, new Set(), { [adult.id]: '12+' }, [good, adult, ...bad, ...playComboGames]))) {
        assert.ok(g.id === good.id || g.url.startsWith('/g/'), g.id);
        seen.add(g.id);
    }
    assert.ok(seen.has(good.id));
    for (const day of DAYS) assert.ok(!ids(areas(buildLobby(day, new Set([good.id]), {}, [good]))).includes(good.id), day);
});

test('the list of games may shrink to any size without a hang or a gap', () => {
    const own = playComboGames.filter((g) => g.url.startsWith('/g/')).map((g) => g.id);
    for (let left = 0; left <= own.length; left++) {
        const lobby = buildLobby('2027-01-05', new Set(own.slice(left)));
        const shown = lobby.pick ? areas(lobby) : [];
        assert.equal(shown.length, Math.min(26, left));
        assert.equal(new Set(ids(shown)).size, shown.length);
    }
});

test('the row of ten claims no ranking', () => {
    const rail = /<GameRail[^>]*id="top10"[^>]*\/>/.exec(read('src/components/home/home-shelves.tsx'))?.[0] ?? '';
    assert.match(rail, /games=\{lobby\.top\}/);
    assert.match(rail, /onOpen=\{track\("top10"\)\}/, 'the tracked name stays, to compare before and after');
    assert.doesNotMatch(rail, /ranked/, 'no numbers on the tiles');
    assert.doesNotMatch(rail, /gridOnLaptop/, 'the title says ten: a two-row grid shows nine at 1024 and 1536px (tile-grid.ts)');
    assert.match(read('src/constants/i18n/vi.ts'), /"home\.top10Sub":\s*"[^"]*không phải bảng xếp hạng\."/);
    assert.match(read('src/constants/i18n/en.ts'), /"home\.top10Sub":\s*"[^"]*not a ranking\."/);
});

test('the big tile names our own games in the visitor\'s language', () => {
    assert.match(read('src/components/home/featured-mosaic.tsx'), /const title = gameTitle\(game, t\);/);
});
