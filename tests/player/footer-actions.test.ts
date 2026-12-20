import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { pickRandomGame } from '../../src/lib/randomGame';
import { translations } from '../../src/constants/translations';
import type { PlayComboGame } from '../../src/data/playcombo';

const game = (id: string, category = 'puzzle') => ({ id, category, title: id, description: '' }) as unknown as PlayComboGame;

test('the random game is never the one being played, never above 12+, and covers the pool', () => {
    const games = [game('a'), game('b'), game('c'), game('d')];
    const ratings = { c: '16+', d: '18+' };
    assert.equal(pickRandomGame(games, ratings, 'a', () => 0)?.id, 'b');
    assert.equal(pickRandomGame(games, ratings, 'a', () => 0.999)?.id, 'b');
    assert.equal(pickRandomGame(games, ratings, null, () => 0.999)?.id, 'b');
    assert.equal(pickRandomGame(games, ratings, null, () => 0)?.id, 'a');
    assert.equal(pickRandomGame([game('a')], {}, 'a'), null);
});

test('/random redirects on the server, never cached, and the footer links to it', () => {
    const route = readFileSync('src/app/[lang]/random/route.ts', 'utf8');
    assert.match(route, /export const dynamic = 'force-dynamic'/);
    assert.match(route, /no-store/);
    assert.match(route, /playableGames\(\)/);
    const actions = readFileSync('src/components/footer-actions.tsx', 'utf8');
    assert.match(actions, /href=\{href\}/);
    assert.match(actions, /\/random\?from=/);
    assert.match(actions, /prefers-reduced-motion/);
    // The catalogue stays on the server.
    assert.doesNotMatch(actions, /playcombo-games|catalog\/studio/);
    assert.match(readFileSync('src/components/footer.tsx', 'utf8'), /<FooterActions \/>/);
});

test('no word "IGDB" left in any of the 12 catalogues or in the footer', () => {
    for (const [code, cat] of Object.entries(translations)) {
        for (const [k, v] of Object.entries(cat)) assert.doesNotMatch(`${k} ${v}`, /igdb/i, `${code} ${k}`);
        assert.ok(cat['footer.randomGame'] && cat['footer.backToTop'], code);
    }
    assert.doesNotMatch(readFileSync('src/components/footer.tsx', 'utf8'), /igdb/i);
});
