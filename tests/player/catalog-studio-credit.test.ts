// The line under a game's name (who made it) and the event pinned in the main menu (owner 22/12/2026).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { cardCredit } from '../../src/lib/catalog/card-credit';
import { pinnedEvent } from '../../src/lib/events/pinned';
import { openPlayComboGames } from '../../src/data/playcombo-games';

const vn = (local: string) => new Date(`${local}+07:00`);

test('a studio game names its studio, without saying "Studio" twice', () => {
    assert.deepEqual(cardCredit({ url: 'https://x.example/g', studio: 'Mầm Xanh' }), { kind: 'studio', name: 'Mầm Xanh' });
    assert.deepEqual(cardCredit({ url: 'https://x.example/g', studio: 'Lá Dong Studio' }), { kind: 'maker', name: 'Lá Dong Studio' });
    // The studio wins even when the game runs on a publisher's server.
    assert.equal(cardCredit({ url: 'https://play.gamepix.com/a/embed', studio: 'Bút Lông' })?.name, 'Bút Lông');
});

test('own games say Game9K, imported ones their publisher, and nothing is made up', () => {
    assert.equal(cardCredit({ url: '/g/merge-2048.html' })?.name, 'Game9K');
    assert.equal(cardCredit({ url: 'https://play.gamepix.com/a/embed?sid=1' })?.name, 'GamePix');
    assert.equal(cardCredit({ url: 'https://html5.gamemonetize.co/a/' })?.name, 'GameMonetize');
    assert.equal(cardCredit({ url: 'https://cdn.htmlgames.com/A/index.html' })?.name, 'HTMLGames');
    assert.equal(cardCredit({ url: 'https://notgamepix.com/a' }), null);
    assert.equal(cardCredit({ url: '' }), null);
    const without = openPlayComboGames.filter((g) => !cardCredit(g)).map((g) => g.title);
    assert.deepEqual(without, ['campus 3D 4.0.0'], 'only the game whose maker is not in the data has no line');
});

test('the menu pins what is on, the latest to start first, and only while it is on', () => {
    const at = (local: string) => {
        const p = pinnedEvent(vn(local));
        return p && `${p.href} ${p.status}`;
    };
    assert.equal(at('2026-12-17T12:00:00'), null, 'announced is not on');
    assert.equal(at('2026-12-23T07:59:59'), '/events/christmas-2026 nav.pin.live');
    assert.equal(at('2026-12-23T08:00:00'), '/jams/christmas-2026 nav.pin.open');
    assert.equal(at('2027-01-04T23:59:59'), '/jams/christmas-2026 nav.pin.open');
    assert.equal(at('2027-01-05T00:00:00'), '/jams/lunar-new-year-2027 nav.pin.open');
    assert.equal(at('2027-01-10T12:00:00'), '/jams/christmas-2026 nav.pin.play');
    assert.equal(at('2027-01-20T12:00:00'), '/jams/lunar-new-year-2027 nav.pin.open');
    assert.equal(at('2027-01-27T12:00:00'), null, 'between the deadline and Tết nothing is on');
    assert.equal(at('2027-01-30T00:00:00'), '/events/lunar-new-year-2027 nav.pin.live', 'the season goes before its jam');
    assert.equal(at('2027-02-12T23:59:59'), '/events/lunar-new-year-2027 nav.pin.live');
    assert.equal(at('2027-02-13T00:00:00'), null);
});

test('no red dot and no countdown in the menu', () => {
    for (const f of ['navbar-links', 'navbar-menu', 'navbar-pin']) {
        const source = readFileSync(path.resolve(__dirname, `../../src/components/navbar/${f}.tsx`), 'utf8');
        assert.ok(!/bg-red|animate-pulse|setInterval|useNow/.test(source), f);
    }
});
