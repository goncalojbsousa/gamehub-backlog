// Link previews (Facebook, Zalo). On 22/12/2026 every /s/ link of an own game had a picture that answered 500:
// the cards moved to WebP covers and next/og cannot read WebP.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { drawable, loadImage } from '../../src/lib/og/assets';
import { shareCover } from '../../src/lib/og/cover';
import { localeAction } from '../../src/lib/i18n/locale-route';
import { ownGames } from '../../src/data/own-games';

const file = (url: string) => readFileSync(path.resolve(__dirname, '../../public', url.slice(1)));

test('every own game has a preview picture next/og can draw, with its real size', () => {
    for (const g of ownGames) {
        const cover = shareCover(g.image);
        assert.ok(cover, g.id);
        const bytes = file(cover.url);
        assert.equal(drawable(bytes), 'image/png', g.id);
        // The size said to Facebook is a hint for the shape; PNG keeps the real one at bytes 16–23.
        assert.ok(Math.abs(bytes.readUInt32BE(16) / bytes.readUInt32BE(20) - cover.width! / cover.height!) < 0.01, g.id);
    }
});

test('a publisher’s cover is asked for as JPEG in the preview shape', () => {
    const url = new URL(shareCover('https://img.gamepix.com/games/hook/icon/hook.png?w=105')!.url);
    assert.equal(url.pathname, '/games/hook/cover/hook.png');
    assert.deepEqual(Object.fromEntries(url.searchParams), { w: '1200', h: '630', fit: 'crop', fm: 'jpg', q: '70' });
    assert.equal(shareCover(''), null);
});

test('a WebP never reaches next/og, whatever the server calls it', async () => {
    const real = globalThis.fetch;
    const serve = (name: string) => (globalThis.fetch = (async () => new Response(file(name), { headers: { 'content-type': 'image/png' } })) as typeof fetch);
    try {
        serve('/g/covers/pond-drop.webp');
        assert.equal(await loadImage('https://x.example/a'), null);
        serve('/g/covers/pond-drop.png');
        assert.match((await loadImage('https://x.example/a'))!, /^data:image\/png;base64,/);
    } finally {
        globalThis.fetch = real;
    }
});

test('the Vietnamese share picture is served at the address Next writes, not redirected', () => {
    assert.equal(localeAction({ pathname: '/vi/s/0X5nRyD2fV/opengraph-image', search: '?5e96' }).type, 'next');
    assert.equal(localeAction({ pathname: '/vi/s/0X5nRyD2fV', search: '' }).type, 'redirect');
});
