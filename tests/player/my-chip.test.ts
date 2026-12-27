/** Chip of the player on the result card (docs/nghiep-vu/134 B), and rule 44 §2: no item or colour of Chip enters a game, a score or XP. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { wornLayers } from '../../src/lib/chip-items/worn';
import { parseSdkMessage } from '../../src/lib/player/playSession';

const ROOT = path.join(import.meta.dirname ?? __dirname, '..', '..');
const read = (f: string) => readFileSync(path.join(ROOT, f), 'utf8');

test('nothing chosen, or nonsense: the usual Chip', () => {
    for (const saved of [null, undefined, 7, 'x', {}, { neck: 'scarf-blue' }, { head: '../../etc', face: 5 }, { head: 'scarf-winter' }]) assert.equal(wornLayers(saved), null);
});

test('what is worn, back to front, as picture files only', () => {
    assert.deepEqual(wornLayers({ head: 'beanie', face: 'goggles', neck: 'parka', back: 'backpack', name: 'Tên Thật' }), ['backpack.svg', 'chip-base.svg', 'backpack-strap.svg', 'parka.svg', 'goggles.svg', 'beanie.svg']);
});

test('no game file asks for or draws the Garage items, and the page has no answer for one', () => {
    for (const f of readdirSync(path.join(ROOT, 'public/g'), { recursive: true }) as string[]) {
        if (!/\.(js|html|css)$/.test(f) || f.startsWith('vendor')) continue;
        let text = read(`public/g/${f}`);
        // One exception (owner, 28/12/2026): "Xa là bao xa?" is a journey to look at, not a game; its aiming mark is the plain 9KShip.
        if (/^how-far[\\/]/.test(f)) text = text.replaceAll('"/brand/chip-items/9kship.svg"', '""');
        assert.doesNotMatch(text, /['"`(]\/brand\/chip-items|chipLoadout|chip_look|G9K\.chip\b/, f);
    }
    assert.equal(parseSdkMessage({ type: 'g9k:chip' }, 'https://game9k.com', ['https://game9k.com']), null);
    for (const f of ['src/components/play/use-play-session.ts', 'src/lib/player/playSession.ts', 'src/app/[lang]/play/[id]/play-game-frame.tsx']) assert.doesNotMatch(read(f), /chip-items|chipLoadout|loadout/i, f);
});
