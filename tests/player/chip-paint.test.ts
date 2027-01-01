/**
 * Tô màu vật phẩm của Chip (docs/nghiep-vu/139-to-mau-vat-pham-chip.md): the zones match the pictures,
 * only palette colours are ever kept or drawn, and a player's colours are kept on the device, come
 * back, follow them into the account and to another machine.
 */
import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { IDBFactory } from 'fake-indexeddb';
import { ownGames } from '../../src/data/own-games';
import { ITEMS } from '../../src/lib/chip-items/catalog';
import {
    canPaint, cleanPaint, COLOR_IDS, LEVELS, hasGloss, setLevel, shade, contrast, inkOn, NO_PAINT, originalColor, PAINT_SAVE, PAINT_ZONES, PALETTE, paintKey, paintOfState, paintState,
    paintSvg, resetItem, setZone, zonesOf, zoneWord, type PaintBook,
} from '../../src/lib/chip-items/paint';
import { keepPaint, openPaint, readPaint, sendPaint } from '../../src/lib/chip-items/paint-store';
import { setIndexedDBFactory } from '../../src/lib/player/db';
import { commitLink, getOrCreateGuest, signOutDevice } from '../../src/lib/player/identity';
import type { ActiveIdentity } from '../../src/lib/player/types';
import { unfinishedGames } from '../../src/lib/saves/device';
import { mergeSave, type GameSave } from '../../src/lib/saves/rules';
import { PAINT_COPY_EN, PAINT_COPY_VI } from '../../src/components/chip-paint/copy';

const ROOT = path.join(__dirname, '..', '..');
const ART = path.join(ROOT, 'public/brand/chip-items');
const read = (f: string) => readFileSync(path.join(ROOT, f), 'utf8');

// ── Zones and pictures ──────────────────────────────────────────────────────────────

/** Zone → its colours in one picture, read from the classes: z- is a fill, s- a stroke. */
function zonesIn(svg: string): Map<string, Set<string>> {
    const out = new Map<string, Set<string>>();
    for (const [tag, classes] of svg.matchAll(/<\w+[^>]*\sclass="([^"]+)"[^>]*>/g)) {
        for (const cls of classes.split(' ')) {
            if (cls === 'shine') continue; // the light strip, not a zone
            const [, kind, zone] = /^([zsi])-([a-z]+)$/.exec(cls) ?? assert.fail(`odd class ${cls}`);
            if (kind === 'i') continue; // lettering takes its colour from inkOn
            const colour = new RegExp(`\\s${kind === 's' ? 'stroke' : 'fill'}="([^"]+)"`).exec(tag)?.[1] ?? assert.fail(`${cls} without a colour: ${tag}`);
            out.set(zone, (out.get(zone) ?? new Set()).add(colour));
        }
    }
    return out;
}
const filesOf = (id: string) => ['', '-back', '-strap', '-icon'].map((s) => `${id}${s}.svg`).filter((f) => existsSync(path.join(ART, f)));

test('every item can be painted in 2 to 4 zones; the paints are paint, the hull steps are the ship', () => {
    for (const i of ITEMS) {
        if (i.kind === 'paint' || i.id === 'scarf-blue') assert.ok(!canPaint(i.id), i.id);
        else if (i.kind === 'shipPart' && i.stage === 1) assert.equal(paintKey(i.id), '9kship');
        else assert.ok(zonesOf(i.id).length >= 2 && zonesOf(i.id).length <= 4, `${i.id}: ${zonesOf(i.id)}`);
    }
    const ids = new Set(ITEMS.map((i) => i.id));
    for (const id of Object.keys(PAINT_ZONES)) assert.ok(ids.has(id), id);
});

test('the pictures have exactly the zones of the list, in the original colours', () => {
    for (const id of Object.keys(PAINT_ZONES)) {
        const seen = new Map<string, Set<string>>();
        for (const f of filesOf(id)) {
            for (const [z, colours] of zonesIn(readFileSync(path.join(ART, f), 'utf8'))) seen.set(z, new Set([...(seen.get(z) ?? []), ...colours]));
        }
        assert.deepEqual([...seen.keys()].sort(), zonesOf(id).sort(), id);
        for (const [z, colours] of seen) assert.deepEqual([...colours], [originalColor(id, z, null)], `${id}.${z}`);
    }
});

test('a vehicle not painted follows the paint in use, as its pictures do', () => {
    for (const id of ['9kship', '9kcar', 'plow']) {
        for (const paint of ['sunset', 'night', 'snow']) {
            for (const [z, colours] of zonesIn(readFileSync(path.join(ART, `${id}-${paint}.svg`), 'utf8'))) assert.deepEqual([...colours], [originalColor(id, z, `paint-${paint}`)], `${id} ${paint} ${z}`);
        }
    }
});

test('a painted picture gets one style with palette colours; not painted, it is the very same text', () => {
    const svg = readFileSync(path.join(ART, '9kship.svg'), 'utf8');
    assert.equal(paintSvg(svg, { zones: {} }), svg);
    const out = paintSvg(svg, { zones: { body: 'mint', stripe: 'gold' } });
    assert.match(out, /^<svg [^>]*><style>\.z-body\{fill:#6EE7B7\}.*\.z-stripe\{fill:#FBBF24\}\.s-stripe\{stroke:#FBBF24\}\.i-stripe\{fill:#1E1B4B\}<\/style>/);
    assert.equal(out.replace(/<style>.*?<\/style>/, ''), svg);
    const bad = { zones: { body: '</style><script>', 'x}y{': 'red' }, depth: '</style>', gloss: 9 } as unknown as PaintBook[string];
    assert.equal(paintSvg(svg, bad), svg);
});

// ── The palette ─────────────────────────────────────────────────────────────────────

test('16 colours, neutrals among them, none the same, and "9K" is readable on every one', () => {
    assert.equal(COLOR_IDS.length, 16);
    assert.equal(new Set(Object.values(PALETTE)).size, 16);
    for (const id of COLOR_IDS) {
        assert.match(PALETTE[id], /^#[0-9A-F]{6}$/);
        assert.ok(contrast(PALETTE[id], inkOn(PALETTE[id])) >= 4.5, id);
    }
});

test('depth moves lightness step by step and never the kind of colour; "9K" stays readable as large lettering', () => {
    const light = (hex: string) => contrast(hex, '#000000');
    for (const id of COLOR_IDS) {
        const row = LEVELS.map((d) => shade(id, d));
        assert.equal(row[2], PALETTE[id], id);
        row.forEach((hex, i) => {
            assert.match(hex, /^#[0-9A-F]{6}$/, `${id} ${hex}`);
            assert.ok(contrast(hex, inkOn(hex)) >= 3.9, `${id} ${hex}`);
            if (i) assert.ok(light(hex) <= light(row[i - 1]), `${id}: deeper is darker`);
        });
        assert.ok(light(row[4]) < light(row[2]), id);
    }
    assert.ok(parseInt(shade('red', 2).slice(1, 3), 16) > 100, 'a deep red is still red');
});

test('depth needs a painted zone, gloss a vehicle; gloss changes only the light strip', () => {
    assert.equal(setLevel(NO_PAINT, 'beanie', 'depth', 1), NO_PAINT);
    const cap = setZone(NO_PAINT, 'beanie', 'cap', 'blue');
    assert.equal(setLevel(cap, 'beanie', 'gloss', 1), cap);
    const deep = setLevel(cap, 'beanie', 'depth', 2);
    assert.deepEqual(deep, { beanie: { zones: { cap: 'blue' }, depth: 2 } });
    assert.deepEqual(setLevel(deep, 'beanie', 'depth', 0), cap);
    assert.deepEqual(setZone(deep, 'beanie', 'cap', null), {});
    const shiny = setLevel(NO_PAINT, 'plow', 'gloss', 2);
    assert.deepEqual(shiny, { plow: { zones: {}, gloss: 2 } });
    for (const id of Object.keys(PAINT_ZONES)) {
        const drawn = filesOf(id).some((f) => /class="shine"/.test(readFileSync(path.join(ART, f), 'utf8')));
        assert.equal(drawn, hasGloss(id), id);
    }
    assert.deepEqual(setLevel(shiny, 'plow', 'gloss', 0), {});
    assert.match(paintSvg(readFileSync(path.join(ART, 'plow.svg'), 'utf8'), { zones: {}, gloss: 2 }), /<style>\.shine\{opacity:\.88\}<\/style>/);
});

test('every zone and colour has a name of its own to read out', () => {
    const zones = new Set(Object.keys(PAINT_ZONES).flatMap(zonesOf));
    for (const c of [PAINT_COPY_VI, PAINT_COPY_EN]) {
        assert.deepEqual(Object.keys(c.zones).sort(), [...zones].sort());
        assert.deepEqual(Object.keys(c.colors).sort(), [...COLOR_IDS].sort());
        assert.equal(new Set(Object.values(c.colors)).size, 16);
        // Two zones of one item never read the same.
        for (const id of Object.keys(PAINT_ZONES)) assert.equal(new Set(zonesOf(id).map((z) => c.zones[zoneWord(id, z)])).size, zonesOf(id).length, id);
    }
});

test('free, nothing random, nothing to unlock', () => {
    const dir = 'src/components/chip-paint';
    const files = ['src/lib/chip-items/paint.ts', 'src/lib/chip-items/paint-store.ts', ...readdirSync(path.join(ROOT, dir)).filter((f) => /\.tsx?$/.test(f)).map((f) => `${dir}/${f}`)];
    for (const f of files) {
        const code = read(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
        assert.doesNotMatch(code, /Math\.random|getRandomValues|shuffle|\bodds\b|\bprice\b|\bcost\b|coins?\b|purchase|\bbuy\b|loot|gacha|\brare\b|unlock|locked/i, f);
    }
});

// ── What is kept ────────────────────────────────────────────────────────────────────

test('nothing painted: no colours, for anything that is not a paint book', () => {
    for (const raw of [undefined, null, 0, 'red', [], {}, { '9kcar': null }, { '9kcar': {} }, { '9kcar': 'red' }]) assert.deepEqual(cleanPaint(raw), {});
    for (const state of [null, undefined, '', 'nope', '1', 'null', '[]', '{"paint":3}']) assert.deepEqual(paintOfState(state), {});
});

test('unknown items, zones and colours are dropped; the rest stays', () => {
    const raw = {
        '9kcar': { zones: { body: 'red', wheels: '#FF0000', wing: 'blue', accent: 'toString', window: 7 }, depth: 1.5, gloss: 2, name: 'x' },
        plow: { zones: { blade: 'chartreuse' }, depth: 1 },
        'paint-sunset': { zones: { body: 'red' } },
        spaceship: { zones: { body: 'red' } },
        constructor: { zones: { body: 'red' } },
        beanie: { zones: JSON.parse('{"__proto__":"red","cap":"mint"}'), depth: -2, gloss: 1 },
    };
    assert.deepEqual(cleanPaint(raw), { '9kcar': { zones: { body: 'red' }, gloss: 2 }, beanie: { zones: { cap: 'mint' }, depth: -2 } });
    assert.deepEqual(cleanPaint(JSON.parse('{"__proto__":{"9kcar":{"zones":{"body":"red"}}}}')), {});
});

test('one zone, back to its original, the whole item back; no change gives the same book', () => {
    const a = setZone(NO_PAINT, '9kcar', 'body', 'red');
    const b = setZone(a, '9kcar', 'wheels', 'gold');
    assert.deepEqual(b, { '9kcar': { zones: { body: 'red', wheels: 'gold' } } });
    assert.deepEqual(a, { '9kcar': { zones: { body: 'red' } } }, 'the book before stays as it was, for undo');
    assert.equal(setZone(b, '9kcar', 'body', 'red'), b);
    assert.equal(setZone(b, '9kcar', 'blade', 'red'), b);
    assert.equal(setZone(b, 'nope', 'body', 'red'), b);
    assert.equal(setZone(b, '9kcar', 'body', '#FF0000' as never), b);
    assert.deepEqual(setZone(a, '9kcar', 'body', null), {});
    assert.deepEqual(resetItem(setZone(b, 'plow', 'blade', 'sky'), '9kcar'), { plow: { zones: { blade: 'sky' } } });
    assert.equal(resetItem(b, 'plow'), b);
});

test("Chip's blue scarf stays blue: no zones, no saved colour, no class in Chip's own pictures", () => {
    const red = { zones: { scarf: 'red', star: 'mint' } } as const;
    assert.deepEqual(zonesOf('scarf-blue'), []);
    assert.equal(setZone(NO_PAINT, 'scarf-blue', 'scarf', 'red'), NO_PAINT);
    assert.deepEqual(cleanPaint({ 'scarf-blue': red, 'scarf-winter': { zones: { scarf: 'blue' } } }), { 'scarf-winter': { zones: { scarf: 'blue' } } });
    assert.deepEqual(paintOfState(paintState({ 'scarf-blue': red })), {});
    for (const f of ['chip-base.svg', 'scarf-blue-icon.svg']) assert.doesNotMatch(readFileSync(path.join(ART, f), 'utf8'), /class=/, f);
});

test('all 32 items in all zones fit a save many times over', () => {
    let full: PaintBook = NO_PAINT;
    for (const id of Object.keys(PAINT_ZONES)) for (const z of zonesOf(id)) full = setZone(full, id, z, 'graphite');
    assert.ok(paintState(full).length < 4000, String(paintState(full).length));
    assert.deepEqual(paintOfState(paintState(full)), full);
});

// ── On the device and in the account ────────────────────────────────────────────────

const ME = '98000000-0000-4000-8000-000000000131';
const ACCOUNT: ActiveIdentity = { kind: 'account', playerId: ME, userId: ME, ephemeral: false };
const RED: PaintBook = { '9kcar': { zones: { body: 'red' }, depth: 1, gloss: -1 } };
const BLUE: PaintBook = { '9kship': { zones: { stripe: 'gold' } }, beanie: { zones: { cap: 'blue' } } };

/** /api/player/saves of one account, by the rule the database holds to (tools/db-test/player_game_saves.test.sql). */
function server() {
    const kept = new Map<string, GameSave>();
    const s = { kept, posts: 0, online: true, fetch: (async (url: string, init?: RequestInit) => {
        if (!s.online) throw new Error('offline');
        if (init?.method !== 'POST') return Response.json({ save: kept.get(new URL(url, 'http://x').searchParams.get('game')!) ?? null });
        const b = JSON.parse(String(init.body));
        s.posts++;
        const { save } = mergeSave(kept.get(b.gameSlug) ?? null, b, b.base, b.keep);
        kept.set(b.gameSlug, save);
        return Response.json({ save });
    }) as unknown as typeof fetch };
    return s;
}
const machine = () => new IDBFactory();
beforeEach(() => setIndexedDBFactory(machine()));

test('kept on the device and read back, per player; a guest sends nothing', async () => {
    const guest = await getOrCreateGuest();
    const who: ActiveIdentity = { kind: 'guest', playerId: guest.playerId, secret: guest.secret, registered: true, ephemeral: false };
    const s = server();
    assert.deepEqual(await readPaint(who.playerId), {});
    await keepPaint(who.playerId, RED);
    await sendPaint(who, { fetchImpl: s.fetch });
    assert.deepEqual(await readPaint(who.playerId), RED);
    assert.deepEqual(await openPaint(who, { fetchImpl: s.fetch }), RED);
    assert.deepEqual(await readPaint(ME), {});
    assert.equal(s.posts, 0);
});

test('another machine sees the colours, changes them, and the first one follows; back to original travels too', async () => {
    const s = server(), one = machine(), two = machine(), o = { fetchImpl: s.fetch };
    setIndexedDBFactory(one);
    await keepPaint(ME, RED);
    await sendPaint(ACCOUNT, o);
    setIndexedDBFactory(two);
    assert.deepEqual(await openPaint(ACCOUNT, o), RED);
    await keepPaint(ME, BLUE);
    await sendPaint(ACCOUNT, o);
    setIndexedDBFactory(one);
    assert.deepEqual(await openPaint(ACCOUNT, o), BLUE);
    await keepPaint(ME, NO_PAINT);
    await sendPaint(ACCOUNT, o);
    setIndexedDBFactory(two);
    assert.deepEqual(await openPaint(ACCOUNT, o), {});
});

test('painted offline: kept, and sent on the next visit; two machines apart: the last painting stays', async () => {
    const s = server(), one = machine(), two = machine(), o = { fetchImpl: s.fetch };
    s.online = false;
    setIndexedDBFactory(one);
    await keepPaint(ME, RED, new Date('2026-12-24T08:00:00Z'));
    await sendPaint(ACCOUNT, o);
    assert.deepEqual(await openPaint(ACCOUNT, o), RED);
    setIndexedDBFactory(two);
    await keepPaint(ME, BLUE, new Date('2026-12-24T09:00:00Z'));
    s.online = true;
    assert.deepEqual(await openPaint(ACCOUNT, o), BLUE);
    setIndexedDBFactory(one);
    assert.deepEqual(await openPaint(ACCOUNT, o), BLUE, 'the older painting gives way');
    assert.deepEqual(paintOfState(s.kept.get(PAINT_SAVE)!.previous!.state), RED, 'and stays behind the kept one');
});

test('a guest signs in: the colours go along, reach the account, and leave the device at sign-out', async () => {
    const s = server(), guest = await getOrCreateGuest();
    await keepPaint(guest.playerId, RED);
    await commitLink(guest.playerId, { playerId: ME, userId: ME, linkedAt: '2026-12-24T00:00:00Z' });
    assert.deepEqual(await readPaint(guest.playerId), {});
    assert.deepEqual(await openPaint(ACCOUNT, { fetchImpl: s.fetch }), RED);
    assert.deepEqual(paintOfState(s.kept.get(PAINT_SAVE)?.state), RED);
    await signOutDevice(ACCOUNT, s.fetch);
    assert.deepEqual(await readPaint(ME), {});
});

test('the colours are never a game: not under "Đang chơi dở", no game has the name, and the server checks them', async () => {
    await keepPaint(ME, RED);
    assert.deepEqual(await unfinishedGames(ACCOUNT, { fetchImpl: (async () => Response.json({ saves: [] })) as unknown as typeof fetch }), []);
    assert.ok(!ownGames.some((g) => g.id === PAINT_SAVE));
    assert.ok(!read('src/data/playcombo-games.json').includes(`"${PAINT_SAVE}"`));
    assert.match(read('src/lib/saves/server.ts'), /gameSlug: \{ not: PAINT_SAVE \}/);
    assert.match(read('src/app/api/player/saves/route.ts'), /gameSlug === PAINT_SAVE\) \{\s+copy\.state = paintState\(paintOfState\(copy\.state\)\)/);
});
