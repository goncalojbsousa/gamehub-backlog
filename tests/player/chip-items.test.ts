/**
 * Vật phẩm của Chip (docs/nghiep-vu/44-he-vat-pham-chip.md): the catalogue is valid, nothing
 * in it is random or for sale, and every unlock condition gives what it says.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { ITEMS, ITEM_BY_ID, SLOTS, SNOW_PLOW_GAME, TABS, tabOf, type ItemDef } from '../../src/lib/chip-items/catalog';
import {
    activeUnlock,
    cleanLoadout,
    DEFAULT_LOADOUT,
    EMPTY_FACTS,
    fittedParts,
    isOwned,
    loadoutProps,
    ownedIds,
    progressOf,
    toggleItem,
    type ItemFacts,
} from '../../src/lib/chip-items/unlock';
import { factsFrom } from '../../src/lib/chip-items/facts';
import { GARAGE_COPY_EN, GARAGE_COPY_VI } from '../../src/app/[lang]/chip/garage/copy';
import { ownGames } from '../../src/data/own-games';

const ROOT = path.join(__dirname, '..', '..');
const ART = path.join(ROOT, 'public/brand/chip-items');
const facts = (over: Partial<ItemFacts> = {}): ItemFacts => ({ ...EMPTY_FACTS, today: '2026-12-20', ...over });

// ── The catalogue is valid ─────────────────────────────────────────────────────────

test('ids are unique, kebab-case, and every kind sits in its tab and slot', () => {
    assert.equal(ITEM_BY_ID.size, ITEMS.length, 'duplicate id');
    for (const i of ITEMS) {
        assert.match(i.id, /^[a-z0-9]+(-[a-z0-9]+)*$/, i.id);
        assert.ok(TABS.includes(tabOf(i)), i.id);
        if (i.kind === 'shipPart' || i.kind === 'display' || i.kind === 'pal') assert.equal(i.slot, undefined, `${i.id}: always fitted/shown, no slot`);
        else assert.ok(i.slot && SLOTS.includes(i.slot), `${i.id}: needs a slot`);
        if (i.kind === 'accessory') assert.ok(i.layer && ['head', 'face', 'neck', 'back'].includes(i.slot!), i.id);
        if (i.kind === 'vehicle') assert.equal(i.slot, 'vehicle');
        if (i.kind === 'paint') assert.ok(i.colors?.every((h) => /^#[0-9A-F]{6}$/i.test(h)), `${i.id}: two colours`);
    }
});

test('the minimum set is there: 3 vehicles, ≥ 6 ship parts, ≥ 6 accessories, ≥ 3 paints or decals', () => {
    const n = (k: ItemDef['kind']) => ITEMS.filter((i) => i.kind === k).length;
    assert.deepEqual(
        ITEMS.filter((i) => i.kind === 'vehicle').map((i) => i.id),
        ['9kship', '9kcar', 'plow']
    );
    assert.ok(n('shipPart') >= 6);
    assert.ok(n('accessory') - 1 >= 6, 'six besides the blue scarf');
    assert.ok(n('paint') + n('decal') >= 3);
});

test('the ship is built in stage 1 at 25/50/75/100% and gets exactly one part per later stage', () => {
    const parts = ITEMS.filter((i) => i.kind === 'shipPart');
    const s1 = parts.filter((p) => p.stage === 1).map((p) => p.unlock);
    assert.deepEqual(s1, [
        { kind: 'stagePercent', stage: 1, percent: 25 },
        { kind: 'stagePercent', stage: 1, percent: 50 },
        { kind: 'stagePercent', stage: 1, percent: 75 },
        { kind: 'stageDone', stage: 1 },
    ]);
    for (let s = 2; s <= 10; s++) {
        const at = parts.filter((p) => p.stage === s);
        assert.equal(at.length, 1, `stage ${s}`);
        assert.deepEqual(at[0].unlock, { kind: 'stageDone', stage: s });
    }
});

test('conditions are in range and point at things that exist', () => {
    const own = new Set(ownGames.map((g) => g.id));
    const check = (u: ItemDef['unlock'], id: string) => {
        if (u.kind === 'level') assert.ok(u.level >= 2 && u.level <= 9, id);
        if (u.kind === 'stageDone') assert.ok(u.stage >= 1 && u.stage <= 10, id);
        if (u.kind === 'gameRounds') assert.ok(own.has(u.game), `${id}: ${u.game} is not an own game`);
        if (u.kind === 'season') {
            assert.match(u.until, /^\d{4}-\d{2}-\d{2}$/);
            assert.notEqual(u.later.kind, 'start', `${id}: the later way must still be earned`);
            check(u.later, id);
        }
    };
    for (const i of ITEMS) check(i.unlock, i.id);
    assert.ok(own.has(SNOW_PLOW_GAME));
});

test('every item has a name and a line in Vietnamese and English, and a picture', () => {
    for (const i of ITEMS) {
        for (const c of [GARAGE_COPY_VI, GARAGE_COPY_EN]) {
            assert.ok(c.items[i.id]?.name?.trim(), `${i.id}: name`);
            assert.ok(c.items[i.id]?.desc?.trim(), `${i.id}: desc`);
        }
        assert.ok(existsSync(path.join(ART, `${i.id}-icon.svg`)), `${i.id}-icon.svg`);
        // Layers: accessories (the blue scarf is part of Chip's own drawing), ship parts after stage 1.
        if (i.kind === 'accessory' && i.id !== 'scarf-blue') assert.ok(existsSync(path.join(ART, `${i.id}.svg`)), `${i.id}.svg`);
        // Ship parts after stage 1: a layer in front of the hull, behind it, or both (tools/brand/9kship/ships.cjs).
        if (i.kind === 'shipPart' && (i.stage ?? 1) >= 2) {
            assert.ok(existsSync(path.join(ART, `${i.id}.svg`)) || existsSync(path.join(ART, `${i.id}-back.svg`)), `${i.id}.svg or ${i.id}-back.svg`);
        }
        if (i.strap) assert.ok(existsSync(path.join(ART, `${i.id}-strap.svg`)), `${i.id}-strap.svg`);
    }
    assert.equal(Object.keys(GARAGE_COPY_VI.items).length, ITEMS.length, 'no wording for removed items');
    assert.equal(GARAGE_COPY_VI.planets.length, 10);
});

test('pictures are plain SVG: no script, no link out, no image from elsewhere', () => {
    for (const f of readdirSync(ART)) {
        const s = readFileSync(path.join(ART, f), 'utf8');
        assert.ok(s.startsWith('<svg xmlns="http://www.w3.org/2000/svg"'), f);
        assert.doesNotMatch(s, /<script|<foreignObject|href="http|xlink:href|@import|url\(http/i, f);
    }
});

// ── Nothing is random, nothing is sold ─────────────────────────────────────────────

test('no randomness and no money anywhere in the item system', () => {
    const files = ['src/lib/chip-items/catalog.ts', 'src/lib/chip-items/unlock.ts', 'src/lib/chip-items/facts.ts', 'src/app/[lang]/chip/garage/garage-view.tsx'];
    for (const f of files) {
        const code = readFileSync(path.join(ROOT, f), 'utf8')
            .replace(/\/\*[\s\S]*?\*\//g, '')
            .replace(/\/\/.*$/gm, '');
        assert.doesNotMatch(code, /Math\.random|getRandomValues|randomUUID|shuffle|weighted|\bodds\b|dropRate|drop_rate/i, `${f}: random`);
        assert.doesNotMatch(code, /\bprice\b|\bcost\b|currency|coins?\b|gems?\b|purchase|checkout|\btrade\b|rarity|\brare\b|legendary|loot|gacha|\bcrate\b|\bchest\b/i, `${f}: shop or rarity`);
    }
    // The data itself: only the fields of ItemDef, nothing like a price or a weight.
    const allowed = new Set(['id', 'kind', 'slot', 'layer', 'strap', 'fits', 'unlock', 'stage', 'colors', 'artPending', 'signature']);
    for (const i of ITEMS) for (const k of Object.keys(i)) assert.ok(allowed.has(k), `${i.id}.${k}`);
});

test('the same numbers always give the same items (no chance), and more never takes one away', () => {
    const a = facts({ level: 3, stagesDone: 1, stagePercent: 40, longestStreak: 7, gamesPlayed: 12, personalBests: 5 });
    const first = [...ownedIds(a)].sort();
    for (let k = 0; k < 20; k++) assert.deepEqual([...ownedIds(a)].sort(), first);
    // Raising any number keeps every item (items never lock again, docs/quy-tac/03).
    const more: Array<Partial<ItemFacts>> = [{ level: 9 }, { stagesDone: 10 }, { longestStreak: 100 }, { gamesPlayed: 500 }, { personalBests: 99 }, { gameRounds: { [SNOW_PLOW_GAME]: 50 } }];
    for (const m of more) {
        const after = ownedIds({ ...a, ...m });
        for (const id of first) assert.ok(after.has(id), `${id} lost with ${JSON.stringify(m)}`);
    }
});

test('the copy never talks luck, rarity, money or hurry', () => {
    const text = JSON.stringify([GARAGE_COPY_VI, GARAGE_COPY_EN]);
    assert.doesNotMatch(text, /hiếm|may mắn|ngẫu nhiên|chỉ còn|sắp hết|đừng bỏ lỡ|(?<!\p{L})(giá|mua)(?!\p{L})|quay thưởng|rare|lucky|random|only \d+ (left|days?|hours?)|hurry|don't miss|price|\bbuy\b/iu);
    assert.match(GARAGE_COPY_VI.fair, /không bán bằng tiền/);
});

// ── Unlock conditions give what they say ─────────────────────────────────────────────

test('a new player has exactly the four signature items, and the loadout is Chip as drawn', () => {
    const o = ownedIds(facts());
    assert.deepEqual([...o].sort(), ['9kship', 'decal-star', 'paint-classic', 'scarf-blue']);
    assert.deepEqual(cleanLoadout(undefined, o), DEFAULT_LOADOUT);
});

test('stage 1 builds the ship at 25/50/75% and finishes it at 100%', () => {
    const at = (stagePercent: number, stagesDone = 0) => fittedParts(facts({ stagePercent, stagesDone }));
    assert.deepEqual(at(24), []);
    assert.deepEqual(at(25), ['part-frame']);
    assert.deepEqual(at(74), ['part-frame', 'part-hull']);
    assert.deepEqual(at(75), ['part-frame', 'part-hull', 'part-engines']);
    assert.deepEqual(at(0, 1), ['part-frame', 'part-hull', 'part-engines', 'part-nose']);
    // On stage 2 at 30%, stage 1's percent no longer matters: all four parts stay.
    assert.equal(at(30, 1).length, 4);
    assert.equal(fittedParts(facts({ stagesDone: 10 })).length, 13);
    assert.ok(isOwned(ITEM_BY_ID.get('hat-builder')!, facts({ stagePercent: 25 })));
    assert.ok(!isOwned(ITEM_BY_ID.get('helmet')!, facts({ stagePercent: 99 })));
    assert.ok(isOwned(ITEM_BY_ID.get('helmet')!, facts({ stagesDone: 1 })));
});

test('each condition opens at its number and not one below', () => {
    const cases: Array<[string, Partial<ItemFacts>, Partial<ItemFacts>]> = [
        ['goggles', { level: 2 }, { level: 3 }],
        ['beanie', { longestStreak: 6 }, { longestStreak: 7 }],
        ['backpack', { gamesPlayed: 9 }, { gamesPlayed: 10 }],
        ['headband', { personalBests: 4 }, { personalBests: 5 }],
        ['9kcar', { stagesDone: 1 }, { stagesDone: 2 }],
        ['plow', { gameRounds: { [SNOW_PLOW_GAME]: 2 } }, { gameRounds: { [SNOW_PLOW_GAME]: 3 } }],
        ['paint-snow', { gameRounds: { [SNOW_PLOW_GAME]: 9 } }, { gameRounds: { [SNOW_PLOW_GAME]: 10 } }],
        ['sunglasses', { stagesDone: 9 }, { stagesDone: 10 }],
        ['shelf-trophy', { personalBests: 19 }, { personalBests: 20 }],
    ];
    for (const [id, below, at] of cases) {
        const item = ITEM_BY_ID.get(id)!;
        assert.equal(isOwned(item, facts(below)), false, `${id} too early`);
        assert.equal(isOwned(item, facts(at)), true, `${id} at its number`);
        const p = progressOf(item, facts(below));
        assert.ok(p.have < p.need && p.have >= 0, `${id}: progress shown`);
    }
});

test('a season item: by the season while it runs, and always by its later way, even after', () => {
    const scarf = ITEM_BY_ID.get('scarf-winter')!;
    const inSeason = facts({ today: '2026-12-24', seasons: { loveSeasonChapters: 1 } });
    assert.ok(isOwned(scarf, inSeason));
    assert.equal(activeUnlock(scarf, facts({ today: '2026-12-24' })).kind, 'season');
    // Missed it: nothing lost, the later way (level 4) is shown and works at any time.
    const after = facts({ today: '2027-03-01', seasons: { loveSeasonChapters: 0 } });
    assert.ok(!isOwned(scarf, after));
    assert.deepEqual(activeUnlock(scarf, after), { kind: 'level', level: 4 });
    assert.ok(isOwned(scarf, { ...after, level: 4 }));
    // The later way also works during the season.
    assert.ok(isOwned(scarf, facts({ today: '2026-12-20', level: 4 })));
    // Earned in the season, kept after it.
    assert.ok(isOwned(scarf, { ...after, seasons: { loveSeasonChapters: 2 } }));
});

// ── Loadout: nothing the numbers do not support ──────────────────────────────────────

test('cleanLoadout drops unknown, unowned and misplaced items; required slots fall back', () => {
    const o = ownedIds(facts({ level: 3 }));
    const l = cleanLoadout({ head: 'helmet', face: 'goggles', neck: 'goggles', vehicle: '9kcar', paint: null, decal: 'nope', back: 42, extra: 'x' }, o);
    assert.equal(l.head, null, 'helmet not owned');
    assert.equal(l.face, 'goggles');
    assert.equal(l.neck, 'scarf-blue', 'goggles are not a scarf');
    assert.equal(l.vehicle, '9kship', 'car not owned');
    assert.equal(l.paint, 'paint-classic', 'paint cannot be empty');
    assert.equal(l.decal, 'decal-star');
    assert.equal(l.back, null);
    assert.deepEqual(Object.keys(l).sort(), [...SLOTS].sort());
    assert.deepEqual(cleanLoadout('garbage', o), DEFAULT_LOADOUT);
});

test('toggleItem: wears an owned item, takes it off, never wears a locked one, never empties a required slot', () => {
    const o = ownedIds(facts({ level: 3 }));
    const on = toggleItem(DEFAULT_LOADOUT, 'goggles', o);
    assert.equal(on.face, 'goggles');
    assert.equal(toggleItem(on, 'goggles', o).face, null);
    assert.equal(toggleItem(DEFAULT_LOADOUT, 'helmet', o), DEFAULT_LOADOUT);
    assert.equal(toggleItem(DEFAULT_LOADOUT, '9kship', o), DEFAULT_LOADOUT);
    assert.equal(toggleItem(DEFAULT_LOADOUT, 'scarf-blue', o), DEFAULT_LOADOUT);
    assert.equal(toggleItem(DEFAULT_LOADOUT, 'part-frame', ownedIds(facts({ stagesDone: 1 }))), DEFAULT_LOADOUT, 'parts have no slot');
    const props = loadoutProps(on);
    assert.ok(JSON.stringify(props).length < 1500, 'fits an outbox event');
    assert.ok(Object.values(props).every((v) => v === null || ITEM_BY_ID.has(v)));
});

test('factsFrom reads the numbers the app already has', () => {
    const f = factsFrom(
        { totalXp: 400, longestStreak: 7, stats: { gamesPlayed: 10, personalBests: 5, qualifiedReferrals: 0, loveSeasonChapters: 1 } },
        { done: 1, percent: 12 },
        { [SNOW_PLOW_GAME]: 3 },
        '2026-12-20'
    );
    assert.equal(f.level, 3);
    assert.equal(f.stagesDone, 1);
    assert.equal(f.seasons.loveSeasonChapters, 1);
    assert.equal(f.seasons.tet2027Days, undefined);
    const o = ownedIds(f);
    for (const id of ['goggles', 'beanie', 'backpack', 'headband', 'helmet', 'plow', 'scarf-winter', 'decal-earth', 'part-nose']) assert.ok(o.has(id), id);
    assert.deepEqual(factsFrom(null, null, {}, '2026-12-20').stagesDone, 0);
});
