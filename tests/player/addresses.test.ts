import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import config, { MOVED, OWN_GAME_SLUGS } from '../../next.config.mjs';
import { idFromSlug, ownGames, playPath } from '../../src/data/own-games';
import { SEASONAL_EVENTS } from '../../src/lib/events/seasonal';

test('old Vietnamese addresses lead to a page that exists', async () => {
    for (const [, to] of MOVED as [string, string][]) {
        const there = to.startsWith('/g/')
            ? existsSync(`public${to}`)
            : to.startsWith('/api/')
              ? existsSync(`src/app${to}/route.ts`)
              : existsSync(`src/app/[lang]${to}/page.tsx`) || (to.startsWith('/events/') && SEASONAL_EVENTS.some((e) => `/events/${e.slug}` === to));
        assert.ok(there, to);
    }
    const sources = (await config.redirects!()).map((r: { source: string }) => r.source);
    assert.equal(new Set(sources).size, sources.length);
});

test('own games keep their stored id and get an English address', () => {
    for (const [id, slug] of OWN_GAME_SLUGS as [string, string][]) {
        assert.equal(playPath(id), `/play/${slug}`);
        assert.equal(idFromSlug(slug), id);
    }
    const vietnamese = /lat-the|tinh-nham|cham-nhanh|so-2048/;
    for (const g of ownGames) {
        assert.equal(vietnamese.test(`${playPath(g.id)} ${g.url} ${g.image}`), false, g.id);
        assert.ok(existsSync(`public${g.url}`) && existsSync(`public${g.image}`), g.id);
    }
    assert.equal(playPath('memory-emoji'), '/play/memory-emoji');
});
