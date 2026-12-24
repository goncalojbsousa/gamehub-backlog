/**
 * "Chip của bạn trong game" (docs/nghiep-vu/138 B): an own game gets what Chip wears, as item ids and
 * two colours. Nothing that says who plays, nothing to write with, and no answer for anyone else.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { mayAskChip, parseSdkMessage } from '../../src/lib/player/playSession';
import { chipLook } from '../../src/lib/chip-items/for-game';
import { ITEM_BY_ID, ITEMS, SLOTS } from '../../src/lib/chip-items/catalog';
import { DEFAULT_LOADOUT } from '../../src/lib/chip-items/unlock';

const ROOT = path.join(import.meta.dirname ?? __dirname, '..', '..');
const read = (f: string) => readFileSync(path.join(ROOT, f), 'utf8');
const ME = 'https://game9k.com';
const PLAIN = { items: DEFAULT_LOADOUT, colors: { hull: '#FFF7ED', trim: '#F97316' } };
const plain = (x: unknown) => JSON.parse(JSON.stringify(x));

type Listener = (e: { origin: string; source: unknown; data: unknown }) => void;
/** g9k.js and chip-look.js in a frame of `here`, under a page of `outside` (null: the browser refuses to say). */
function sdk(here: string, outside: string | null) {
    const sent: Array<{ data: { type: string }; to: string }> = [], timers: Array<() => void> = [];
    let hear: Listener[] = [];
    const parent = {
        postMessage: (data: { type: string }, to: string) => sent.push({ data: plain(data), to }),
        get location() { if (outside === null) throw new Error('SecurityError'); return { origin: outside }; },
    };
    const location = { origin: here, pathname: '/g/x/' };
    const window: Record<string, unknown> = {
        parent, location,
        addEventListener: (type: string, f: Listener) => { if (type === 'message') hear.push(f); },
        removeEventListener: (_: string, f: Listener) => { hear = hear.filter((g) => g !== f); },
    };
    const context = vm.createContext({ window, location, document: { currentScript: null, referrer: '' }, Promise, setTimeout: (f: () => void) => timers.push(f), clearTimeout() {} });
    for (const f of ['g9k.js', 'chip-look.js']) vm.runInContext(read(`public/g/${f}`), context);
    return { G9K: window.G9K as { chip(): Promise<unknown> }, parent, asked: () => sent.filter((m) => m.data.type === 'g9k:chip'), late: () => timers.forEach((f) => f()), say: (origin: string, source: unknown, data: unknown) => [...hear].forEach((f) => f({ origin, source, data })) };
}

test('nothing saved, or nonsense: the default Chip', () => {
    for (const saved of [null, undefined, 'x', 7, [], {}, { head: 5, neck: null }, { head: 'crown-of-gold', paint: '../../etc' }]) assert.deepEqual(chipLook(saved), PLAIN);
    assert.deepEqual(chipLook({ head: 'scarf-winter' }), PLAIN, 'a scarf is not a hat');
});

test('what is worn comes back as ids and the colours of the paint', () => {
    const look = chipLook({ ...DEFAULT_LOADOUT, head: 'beanie', face: 'goggles', neck: 'scarf-winter', back: 'backpack', paint: 'paint-night' });
    assert.deepEqual(look, { items: { ...DEFAULT_LOADOUT, head: 'beanie', face: 'goggles', neck: 'scarf-winter', back: 'backpack', paint: 'paint-night' }, colors: { hull: '#1E1B4B', trim: '#FBBF24' } });
});

test('nothing that says who plays can come through, whatever sits in the saved data', () => {
    const secret = { playerId: 'p-123', name: 'Tên Thật', email: 'a@b.c', birthYear: 2015, level: 9, totalXp: 99 };
    const look = chipLook({ ...secret, ...DEFAULT_LOADOUT, head: 'a@b.c', vehicle: secret });
    assert.deepEqual(Object.keys(look).sort(), ['colors', 'items']);
    assert.deepEqual(Object.keys(look.items).sort(), [...SLOTS].sort());
    assert.deepEqual(Object.keys(look.colors).sort(), ['hull', 'trim']);
    for (const id of Object.values(look.items)) assert.ok(id === null || ITEM_BY_ID.has(id), String(id));
    for (const hex of Object.values(look.colors)) assert.match(hex, /^#[0-9A-F]{6}$/i);
    // The reply is built from those two fields by name.
    assert.match(read('src/components/play/use-play-session.ts'), /postMessage\(\{ type: 'g9k:chip_look', items: look\.items, colors: look\.colors \}, pageOrigin\)/);
});

test('only an own game, on this origin, from /g/, is answered', () => {
    const ok = { own: true, opaque: false, gameUrl: '/g/chip-runner/index.html', eventOrigin: ME, pageOrigin: ME };
    assert.equal(mayAskChip(ok), true);
    assert.equal(mayAskChip({ ...ok, gameUrl: `${ME}/g/snake.html` }), true);
    for (const no of [{ own: false }, { opaque: true }, { eventOrigin: 'null' }, { eventOrigin: 'https://games.gamepix.com' }, { gameUrl: 'https://games.gamepix.com/g/x' }, { gameUrl: '/play/x' }, { gameUrl: '/g/../api/player/me' }, { gameUrl: 'http://[' }]) {
        assert.equal(mayAskChip({ ...ok, ...no }), false, JSON.stringify(no));
    }
});

test('the question carries nothing and there is no way to write', () => {
    assert.deepEqual(parseSdkMessage({ type: 'g9k:chip', items: { head: 'helmet' } }, ME, [ME]), { type: 'chip' });
    assert.equal(parseSdkMessage({ type: 'g9k:chip' }, 'https://other.example', [ME]), null);
    assert.equal(parseSdkMessage({ type: 'g9k:chip_look', items: {} }, ME, [ME]), null);
    assert.doesNotMatch(read('src/lib/chip-items/for-game.ts'), /setMeta|fetch\(|record\(/);
});

test('SDK: under a page of another site the question never leaves the game', async () => {
    for (const outside of ['https://poki.com', null]) {
        const s = sdk(ME, outside);
        assert.deepEqual(plain(await s.G9K.chip()), PLAIN);
        assert.deepEqual(s.asked(), []);
    }
});

test('SDK: asks once, to its own origin, and takes the answer of the page around it alone', async () => {
    const s = sdk(ME, ME), first = s.G9K.chip(), look = chipLook({ ...DEFAULT_LOADOUT, head: 'helmet' }), reply = { type: 'g9k:chip_look', ...look };
    assert.equal(s.G9K.chip(), first);
    assert.deepEqual(s.asked(), [{ data: { type: 'g9k:chip' }, to: ME }]);
    s.say('https://evil.example', s.parent, { ...reply, items: {} });
    s.say(ME, {}, { ...reply, items: {} });
    s.say(ME, s.parent, reply);
    assert.deepEqual(plain(await first), look);
    void s.G9K.chip();
    assert.equal(s.asked().length, 1, 'no second question during play');
});

test('the file studios load knows nothing of it', () => {
    assert.doesNotMatch(read('public/g/g9k.js'), /chip/i);
});

test('SDK: nobody answers → the default Chip, the same one as the Garage', async () => {
    const s = sdk(ME, ME), asked = s.G9K.chip();
    s.late();
    assert.deepEqual(plain(await asked), PLAIN);
});

test('Chip Khám Phá Cơ Thể: every accessory can be drawn, and it is asked for once, outside a round', () => {
    const art = read('public/g/chip-runner/art.js'), game = read('public/g/chip-runner/game.js');
    for (const i of ITEMS.filter((x) => x.kind === 'accessory' && !x.signature)) {
        if (i.slot === 'neck') assert.match(art, new RegExp(`'?${i.id}'?: \\{ scarf:`), i.id);
        else assert.ok(existsSync(path.join(ROOT, `public/brand/chip-items/${i.id}.svg`)), i.id);
        assert.equal(i.strap === true, i.id === 'backpack', `${i.id}: art.js knows only the backpack's straps`);
    }
    assert.equal(game.match(/G9K\.chip\(/g)!.length, 1);
    // Older browsers draw an SVG on a canvas only when it says its size.
    for (const f of ['beanie', 'hat-builder', 'helmet', 'headband', 'goggles', 'sunglasses', 'backpack', 'backpack-strap']) assert.match(read(`public/brand/chip-items/${f}.svg`), /^<svg [^>]*width="196" height="206"/, f);
    assert.match(game, /G9K\.ready\(\);\n[^\n]*\n\s+if \(G9K\.chip\) G9K\.chip\(\)/);
});
