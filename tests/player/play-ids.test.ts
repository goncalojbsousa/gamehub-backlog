import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { allPlayComboGames } from '../../src/data/playcombo-games';
import { publicPlaySlugs } from '../../src/data/own-games';
import { playHref } from '../../src/components/play/play-extras';
import { playParamKnown } from '../../src/lib/catalog/play-known';

const ids: string[] = JSON.parse(readFileSync(new URL('../../src/data/play-ids.json', import.meta.url), 'utf8'));
const known = new Set(ids);

test('play-ids.json lists every catalogue id and own-game address (run tools/catalog/write-play-ids.mjs)', () => {
    const want = [...new Set([...allPlayComboGames.map((g) => g.id), ...publicPlaySlugs()])].sort();
    assert.deepEqual(ids, want);
});

test('every game address the site links to passes the middleware check', () => {
    for (const g of allPlayComboGames) {
        const segment = playHref(g.id, g.title).slice('/play/'.length);
        assert.equal(playParamKnown(segment, known), true, segment);
        assert.equal(playParamKnown(encodeURIComponent(g.id), known), true, g.id);
    }
    for (const slug of publicPlaySlugs()) assert.equal(playParamKnown(slug, known), true, slug);
});

test('unknown addresses get a real 404; studio slugs are left to the page', () => {
    assert.equal(playParamKnown('khong-co-game-nay', known), false);
    assert.equal(playParamKnown('%E0%A4%A', known), false, 'malformed escape');
    assert.equal(playParamKnown('st-1a2b3c4d', known), true);
    assert.equal(playParamKnown('my-studio-game-st-1a2b3c4d', known), false, 'a studio slug is the whole segment, never a tail');
    // Removed games keep their page (it says why they are gone).
    assert.equal(playParamKnown('ninja-hero-cats', known), true);
});

test('the middleware rewrites unknown /play/<id> to a path that renders not-found', () => {
    const src = readFileSync(new URL('../../src/middleware.ts', import.meta.url), 'utf8');
    assert.match(src, /playParamKnown\(play\[1\], KNOWN_PLAY_IDS\)/);
    // Doc 52: inside the page's language, where [lang]/[...rest] renders not-found.tsx.
    assert.match(src, /NextResponse\.rewrite\(new URL\(`\/\$\{locale \?\? 'vi'\}\/\$\{NOT_FOUND_SEGMENT\}`/);
    // Nothing under [lang] may catch it, or the answer would be a 200 (doc 52): global-not-found.tsx answers.
    assert.ok(!readdirSync(new URL('../../src/app/[lang]/', import.meta.url)).some((d) => d.startsWith('[')), 'no dynamic folder right under [lang]');
    assert.ok(readFileSync(new URL('../../src/app/global-not-found.tsx', import.meta.url), 'utf8').includes('NotFoundView'));
});
