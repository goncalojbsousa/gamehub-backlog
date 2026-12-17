import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { PLANET_THEMES } from '../../src/lib/planet/themes';
import {
    FULL_XP,
    MAX_SPACE_PLANETS,
    TOOL_GROUPS,
    TOOL_IDS,
    THEME_IDS,
    UNLOCKS,
    freeThemes,
    isUnlocked,
    missingXp,
    nextUnlocks,
    openSlots,
    unlockProgress,
    unlockXp,
    COOP_PATH,
    COOP_XP,
} from '../../src/lib/planet/unlocks';
import { MAX_ACTIONS, MAX_WORLD_BYTES, checkWorld, emptyWorld, readWorld, type SavedWorld } from '../../src/lib/planet/workshop';

test('every tool of the 3D source has a price, and every group lists each tool once', () => {
    const source = readFileSync('src/features/pocket-world/types/world.ts', 'utf8');
    const ids = [...source.slice(source.indexOf('TOOL_DEFINITIONS')).matchAll(/\n    id: '([a-z]+)',/g)].map((m) => m[1]);
    assert.deepEqual([...ids].sort(), [...TOOL_IDS].sort());
    assert.equal(ids.length, 24);
    const grouped = TOOL_GROUPS.flatMap((g) => g.tools as readonly string[]);
    assert.deepEqual([...grouped].sort(), [...TOOL_IDS].sort());
    for (const t of TOOL_IDS) assert.ok(Number.isFinite(unlockXp(`tool:${t}`)), t);
});

test('all 35 themes have a price', () => {
    assert.deepEqual([...THEME_IDS].sort(), PLANET_THEMES.map((t) => t.id).sort());
    assert.equal(THEME_IDS.length, 35);
});

test('easy things open first, hard things last', () => {
    const xp = (id: string) => unlockXp(id);
    for (const easy of ['tool:tree', 'tool:flower', 'tool:raise', 'tool:lower', 'view:orb']) assert.ok(xp(easy) <= 300, easy);
    for (const hard of ['tool:lake', 'tool:lighthouse', 'tool:rainbow', 'tool:shootingstar', 'theme:saturn', 'slot:1']) assert.ok(xp(hard) >= 5000, hard);
    assert.ok(xp('tool:tree') < xp('tool:house'));
    assert.ok(xp('tool:rainbow') < xp('tool:shootingstar'));
    assert.ok(xp('slot:1') < xp(`slot:${MAX_SPACE_PLANETS}`));
    for (let i = 1; i < UNLOCKS.length; i++) assert.ok(UNLOCKS[i - 1].xp <= UNLOCKS[i].xp, 'sorted by XP');
});

test('a new group starts with everything locked; one rule opens it', () => {
    const p0 = unlockProgress(0);
    assert.equal(p0.done, 0);
    assert.ok(p0.total > 80);
    assert.equal(isUnlocked('tool:tree', 99), false);
    assert.equal(isUnlocked('tool:tree', 100), true);
    assert.equal(missingXp('tool:house', 250), 450);
    assert.equal(missingXp('tool:house', 9999), 0);
    assert.equal(unlockProgress(FULL_XP).done, unlockProgress(FULL_XP).total);
    assert.equal(isUnlocked('nope:x', 1e9), false);
});

test('S11 · the snow-plow group room opens at its XP and is not part of the planet progress', () => {
    assert.equal(isUnlocked('soon:multiplayer', COOP_XP - 1), false);
    assert.equal(isUnlocked('soon:multiplayer', COOP_XP), true);
    assert.equal(COOP_XP, 30000);
    assert.equal(COOP_PATH, '/play/g9k-xe-ui-tuyet?room=new');
    assert.ok(nextUnlocks(FULL_XP, 5).every((u) => u.kind !== 'soon'));
    assert.ok(FULL_XP < COOP_XP);
});

test('nextUnlocks lists the cheapest locked entries', () => {
    const next = nextUnlocks(120, 3);
    assert.equal(next.length, 3);
    assert.equal(next[0].id, 'tool:flower');
    assert.ok(next.every((u) => u.xp > 120));
    assert.deepEqual(nextUnlocks(FULL_XP, 3), []);
});

test('the group’s own theme is free', () => {
    const free = freeThemes('saturn');
    assert.equal(isUnlocked('theme:saturn', 0, free), true);
    assert.equal(isUnlocked('theme:neptune', 0, free), false);
    assert.equal(openSlots(0), 0);
    assert.equal(openSlots(8000), 2);
    assert.equal(openSlots(1e9), MAX_SPACE_PLANETS);
});

const world = (patch: Partial<SavedWorld> = {}): SavedWorld => ({ ...emptyWorld('meadow'), ...patch });

test('the server accepts only what the group has opened', () => {
    const free = freeThemes('meadow');
    assert.equal(checkWorld(world(), 0, free).ok, true);
    const tree = world({ actions: [{ t: 'tree', d: [0, 1, 0] }] });
    assert.deepEqual(checkWorld(tree, 50, free), { ok: false, code: 'locked', locked: 'tool:tree' });
    assert.equal(checkWorld(tree, 100, free).ok, true);
    assert.deepEqual(checkWorld(world({ actions: [{ t: 'rainbow', d: [1, 0, 0] }] }), 8000, free), { ok: false, code: 'locked', locked: 'tool:rainbow' });
    assert.deepEqual(checkWorld(world({ theme: 'neptune' }), 10000, free), { ok: false, code: 'locked', locked: 'theme:neptune' });
    assert.deepEqual(checkWorld(world({ time: 'night' }), 500, free), { ok: false, code: 'locked', locked: 'time:night' });
    assert.deepEqual(checkWorld(world({ name: 'Nhà ta' }), 500, free), { ok: false, code: 'locked', locked: 'menu:rename' });
    assert.deepEqual(checkWorld(world({ actions: [{ t: 'grow' }] }), 1000, free), { ok: false, code: 'locked', locked: 'action:grow' });
});

test('space planets need an open slot, theme and ring', () => {
    const free = freeThemes('meadow');
    const planet = { slot: 1, name: 'Kepler', x: 3, y: 1, z: -2, radius: 0.6, themeId: 'meadow', ring: 'auto' as const, seed: 4, spin: 0.3, orbit: false };
    assert.deepEqual(checkWorld(world({ planets: [planet] }), 4600, free), { ok: false, code: 'locked', locked: 'slot:1' });
    assert.equal(checkWorld(world({ planets: [planet] }), 5000, free).ok, true);
    assert.deepEqual(checkWorld(world({ planets: [{ ...planet, ring: 'zodiac' }] }), 5000, free), { ok: false, code: 'locked', locked: 'ring:zodiac' });
    assert.deepEqual(checkWorld(world({ planets: [{ ...planet, themeId: 'saturn' }] }), 5000, free), { ok: false, code: 'locked', locked: 'theme:saturn' });
    assert.deepEqual(checkWorld(world({ planets: [planet, { ...planet, slot: 2 }] }), 5000, free), { ok: false, code: 'locked', locked: 'slot:2' });
    assert.deepEqual(checkWorld(world({ planets: [planet, planet] }), 1e9, free), { ok: false, code: 'invalid' });
});

test('bad shapes, too many taps and big bodies are refused; names are cleaned', () => {
    assert.equal(checkWorld(null, 1e9).ok, false);
    assert.equal(checkWorld({ ...world(), extra: 1 }, 1e9).ok, false);
    assert.equal(checkWorld(world({ actions: [{ t: 'tree', d: [5, 0, 0] }] }), 1e9).ok, false);
    assert.equal(checkWorld({ ...world(), actions: [{ t: 'nuke', d: [0, 0, 1] }] }, 1e9).ok, false);
    const many = world({ actions: Array.from({ length: MAX_ACTIONS + 1 }, () => ({ t: 'tree' as const, d: [0, 0, 1] as [number, number, number] })) });
    assert.equal(checkWorld(many, 1e9).ok, false);
    const big = { ...world(), name: 'x'.repeat(MAX_WORLD_BYTES) };
    assert.deepEqual(checkWorld(big, 1e9), { ok: false, code: 'too_large' });
    const named = checkWorld(world({ name: '  Nhà\n ta  ' }), 1e9);
    assert.ok(named.ok && named.world.name === 'Nhà ta');
    assert.deepEqual(readWorld({ junk: true }, 'spring'), emptyWorld('spring'));
});

test('the workshop page never pulls three.js into its first load', () => {
    const client = readFileSync('src/app/friends/[id]/planet/planet-workshop.tsx', 'utf8');
    // Type-only imports are erased; a value import would put three.js in the page's first load.
    assert.ok(!/^import (?!type )[^\n]*['"]three['"]/m.test(client));
    assert.ok(!/^import (?!type )[^\n]*pocket-world\/three/m.test(client));
    assert.ok(client.includes("import('@/src/features/pocket-world/three/PocketWorldScene')"), 'the scene loads on demand');
    for (const f of ['tools-panel', 'view-panel', 'theme-panel', 'space-panel', 'world-panel', 'unlock-list', 'lock', 'labels', 'section']) {
        const ext = f === 'labels' ? 'ts' : 'tsx';
        assert.ok(!/^import (?!type )[^\n]*(['"]three['"]|\/three\/)/m.test(readFileSync(`src/features/pocket-world/ui/${f}.${ext}`, 'utf8')), f);
    }
    assert.ok(!/^import[^\n]*['"]three['"]/m.test(readFileSync('src/lib/planet/unlocks.ts', 'utf8')));
});
