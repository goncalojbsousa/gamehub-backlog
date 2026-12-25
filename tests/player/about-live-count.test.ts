/**
 * Owner, 25/12/2026: /about and /parents count the games on the shelves instead of a typed
 * "about 300". The count is `playableGames()`, the list /play shows, written "over N".
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { playComboGames } from '@/src/data/playcombo-games';
import { playableGames } from '@/src/lib/catalog/studio';
import { figure, overFigure } from '@/src/lib/shelves/shelf-figure';

const LANGS = ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it'];
const load = async (l: string): Promise<Record<string, string>> => (await import(`../../src/constants/i18n/${l}`)).default;
const read = (p: string) => readFileSync(`src/app/[lang]/(legal)/${p}`, 'utf8');

test('"over N" is the shelf count rounded down to ten, and always true', () => {
    for (const [count, n] of [[371, 370], [370, 360], [379, 370], [381, 380], [1001, 1000], [0, 0]]) assert.equal(overFigure(count), n, String(count));
    for (let c = 1; c <= 2000; c += 1) assert.ok(overFigure(c) < c && c - overFigure(c) <= 10, String(c));
});

test('without a database the count is the selection in the repo, never a typed number', async () => {
    assert.equal((await playableGames()).length, playComboGames.length);
});

test('both pages count the same list as /play, on the server, refreshed every 10 minutes', () => {
    for (const f of ['about/page.tsx', 'parents/page.tsx']) {
        const page = read(f);
        assert.match(page, /playableGames\(\)/, f);
        assert.match(page, /export const revalidate = 600/, f);
        assert.match(page, /library=\{libraryFloor\(\)\}/, f);
    }
    for (const f of ['about/about.tsx', 'parents/parents-view.tsx']) {
        const view = read(f);
        assert.match(view, /overFigure\(games\)/, f);
        // The catalogue stays out of the browser.
        assert.doesNotMatch(view, /playcombo-games|own-games'|game-count|catalog\/studio/, f);
    }
});

test('/about in 12 languages: the shelf count is filled in, no typed 300 or 1,970', async () => {
    const shelf = overFigure((await playableGames()).length);
    for (const l of LANGS) {
        const text = (await load(l))['about.reason9Text'];
        assert.equal(text.split('{shelf}').length, 2, `${l}: {shelf} once`);
        assert.equal(text.split('{games}').length, 2, `${l}: {games} once`);
        assert.doesNotMatch(text, /(?<!\d)300(?!\d)|1[.,\s]?970/, l);
        const shown = text.replace('{shelf}', figure(shelf, l));
        assert.ok(shown.includes(String(shelf)), `${l}: ${shown}`);
    }
});

test('/parents: placeholders in both languages, no typed 300 or 1,970', () => {
    const view = read('parents/parents-view.tsx');
    assert.equal(view.match(/\{shelf\} (game được bày|make the shelves)/g)?.length, 2);
    assert.doesNotMatch(view, /[Kk]hoảng 300|[Aa]bout 300|1[.,]970/);
});

test('figures follow the language, always in 0-9 digits', () => {
    assert.equal(figure(1970, 'vi'), '1.970');
    assert.equal(figure(1970, 'en'), '1,970');
    for (const l of LANGS) assert.match(figure(1970, l), /^1\D?970$/, l);
});
