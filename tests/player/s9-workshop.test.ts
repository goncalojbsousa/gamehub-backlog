import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { stageTarget } from '../../src/lib/journey/stages';
import { FACTS } from '../../src/lib/journey/ephemeris';
import { AXIAL_TILT, dayLengthMinutes, nextEvent, seasonOf, subsolar, sunElevation, terrariumSky, vietnamClock } from '../../src/lib/planet/workshop-earth';
import vi from '../../src/constants/i18n/vi';
import {
    EARTH_SYSTEMS,
    STAGE1_PER_PERSON,
    TOOL_IDS,
    UNLOCKS,
    COOP_PATH,
    COOP_XP,
    isUnlocked,
    missingXp,
    needXp,
    nextUnlocks,
    share,
    stage1Target,
    systemOf,
    systemProgress,
    unlockOf,
    unlockProgress,
    type EarthProgress,
} from '../../src/lib/planet/unlocks';
import { MAX_ACTIONS, MAX_WORLD_BYTES, checkWorld, emptyWorld, readWorld, type SavedWorld } from '../../src/lib/planet/workshop';

/** A group of `members` with `xp` group XP and nothing else. */
const at = (xp: number, members = 2, extra: Partial<EarthProgress> = {}): EarthProgress => ({ xp, target: stage1Target(members), peak: 0, done: false, ...extra });

test('every tool of the 3D source sits in exactly one of the Earth’s five systems', () => {
    const source = readFileSync('src/features/pocket-world/types/world.ts', 'utf8');
    const ids = [...source.slice(source.indexOf('TOOL_DEFINITIONS')).matchAll(/\n    id: '([a-z]+)',/g)].map((m) => m[1]);
    assert.deepEqual([...ids].sort(), [...TOOL_IDS].sort());
    assert.equal(ids.length, 24);
    assert.deepEqual(EARTH_SYSTEMS.map((s) => s.id), ['wind', 'water', 'life', 'daynight', 'people']);
    const grouped = EARTH_SYSTEMS.flatMap((s) => s.tools as readonly string[]);
    assert.deepEqual([...grouped].sort(), [...TOOL_IDS].sort());
    assert.equal(new Set(grouped).size, 24);
    // Tài liệu 23 mục 7: the tools the document names are in their system.
    assert.equal(systemOf('windmill'), 'wind');
    assert.equal(systemOf('balloon'), 'wind');
    assert.equal(systemOf('sailboat'), 'wind');
    for (const t of ['cloud', 'snowcloud', 'lake', 'rainbow'] as const) assert.equal(systemOf(t), 'water');
    for (const t of ['tree', 'flower', 'beehive', 'sheep'] as const) assert.equal(systemOf(t), 'life');
    for (const t of ['lighthouse', 'shootingstar'] as const) assert.equal(systemOf(t), 'daynight');
    for (const t of ['house', 'villager', 'campfire', 'lantern', 'dock', 'watchtower'] as const) assert.equal(systemOf(t), 'people');
});

test('themes, rings, space slots and the X·Y·Z menu are gone', () => {
    for (const id of ['theme:earth', 'theme:saturn', 'ring:gold', 'slot:1', 'menu:coords', 'menu:themes', 'action:sample']) {
        assert.equal(unlockOf(id), undefined, id);
        assert.equal(isUnlocked(id, at(1e9, 6, { done: true })), false, id);
    }
    assert.ok(UNLOCKS.every((u) => ['menu', 'tool', 'view', 'time', 'action', 'soon'].includes(u.kind)));
});

test('entries open by share of the stage 1 target, easy first, the whole Earth at 100 %', () => {
    assert.equal(STAGE1_PER_PERSON, 1500);
    assert.equal(stage1Target(1), stageTarget(1, 'GROUP', 1));
    assert.equal(stage1Target(1), 3000);
    assert.equal(stage1Target(9), 9000);
    const earth = UNLOCKS.filter((u) => u.kind !== 'soon');
    for (let i = 1; i < earth.length; i++) assert.ok(earth[i - 1].pct <= earth[i].pct, 'sorted by share');
    assert.ok(earth.every((u) => u.pct >= 1 && u.pct <= 100));
    assert.equal(Math.max(...earth.map((u) => u.pct)), 100);
    for (const easy of ['tool:tree', 'tool:flower', 'tool:raise', 'view:orb']) assert.ok(unlockOf(easy)!.pct <= 6, easy);
    for (const hard of ['tool:lake', 'tool:lighthouse', 'tool:rainbow', 'tool:shootingstar']) assert.ok(unlockOf(hard)!.pct >= 80, hard);

    assert.equal(unlockProgress(at(0)).done, 0);
    assert.equal(isUnlocked('tool:tree', at(59)), false); // 1 % of 3 000
    assert.equal(isUnlocked('tool:tree', at(60)), true); // 2 %
    assert.equal(share(at(1500)), 50);
    assert.equal(isUnlocked('view:village', at(1500)), true);
    assert.equal(isUnlocked('tool:windmill', at(1500)), false);
    const full = unlockProgress(at(3000));
    assert.equal(full.done, full.total);
    assert.equal(isUnlocked('nope:x', at(1e9)), false);
});

test('nothing ever locks again: the peak stays, the old XP rule stays, stage 1 done opens all', () => {
    // Two players reached 50 %, then four more joined: the target doubled, the share halved.
    const grown = at(1500, 6, { peak: 50 });
    assert.equal(share(grown), 50);
    assert.equal(isUnlocked('view:village', grown), true);
    // A big group where the old absolute rule is kinder: 6 500 XP opened the lake before H1.
    const big = at(6500, 6);
    assert.equal(share(big), 72);
    assert.equal(isUnlocked('tool:lake', big), true);
    assert.equal(needXp('tool:lake', big), 6500);
    // Two players: the share is kinder (83 % of 3 000 = 2 490 < 6 500).
    assert.equal(needXp('tool:lake', at(0)), 2490);
    assert.equal(missingXp('tool:lake', at(2000)), 490);
    assert.equal(missingXp('tool:lake', at(9000)), 0);
    // Stage 1 completed with a smaller team: everything stays open.
    const done = at(100, 6, { done: true });
    assert.equal(unlockProgress(done).done, unlockProgress(done).total);
});

test('the five systems fill up as the group plays', () => {
    assert.deepEqual(systemProgress('life', at(0)), { done: 0, total: 5 });
    assert.deepEqual(systemProgress('life', at(3000)), { done: 5, total: 5 });
    assert.deepEqual(systemProgress('daynight', at(2640)), { done: 1, total: 2 }); // lighthouse 88 %
});

test('S11 · the snow-plow group room keeps its XP rule and is not part of the Earth progress', () => {
    assert.equal(isUnlocked('soon:multiplayer', at(COOP_XP - 1, 2, { done: true })), false);
    assert.equal(isUnlocked('soon:multiplayer', at(COOP_XP)), true);
    assert.equal(COOP_XP, 30000);
    assert.equal(COOP_PATH, '/play/g9k-snow-plow?room=new');
    assert.ok(nextUnlocks(at(0), 50).every((u) => u.kind !== 'soon'));
    assert.deepEqual(nextUnlocks(at(3000), 3), []);
    assert.equal(nextUnlocks(at(70), 1)[0].id, 'tool:flower');
});

const world = (patch: Partial<SavedWorld> = {}): SavedWorld => ({ ...emptyWorld(), ...patch });

test('the server accepts only what the group has opened, and keeps its own peak', () => {
    assert.equal(checkWorld(world(), at(0)).ok, true);
    const tree = world({ actions: [{ t: 'tree', d: [0, 1, 0] }] });
    assert.deepEqual(checkWorld(tree, at(30)), { ok: false, code: 'locked', locked: 'tool:tree' });
    assert.equal(checkWorld(tree, at(60)).ok, true);
    assert.deepEqual(checkWorld(world({ actions: [{ t: 'rainbow', d: [1, 0, 0] }] }), at(2700)), { ok: false, code: 'locked', locked: 'tool:rainbow' });
    assert.deepEqual(checkWorld(world({ time: 'night' }), at(500)), { ok: false, code: 'locked', locked: 'time:night' });
    assert.deepEqual(checkWorld(world({ name: 'Nhà ta' }), at(500)), { ok: false, code: 'locked', locked: 'menu:rename' });
    assert.deepEqual(checkWorld(world({ actions: [{ t: 'grow' }] }), at(900)), { ok: false, code: 'locked', locked: 'action:grow' });
    const saved = checkWorld({ ...world(), peak: 100 }, at(0, 2, { peak: 12 }));
    assert.ok(saved.ok && saved.world.peak === 12, 'the page cannot raise the peak');
    assert.ok(saved.ok && saved.world.theme === 'earth');
});

test('the planet is always the Earth: other themes and space planets are refused or dropped', () => {
    assert.deepEqual(checkWorld({ ...world(), theme: 'neptune' }, at(1e9)), { ok: false, code: 'invalid' });
    assert.deepEqual(checkWorld({ ...world(), planets: [{ slot: 1 }] }, at(1e9)), { ok: false, code: 'invalid' });
    assert.equal(checkWorld({ ...world(), planets: [] }, at(0)).ok, true);
    // A world saved before H1 reads back as the Earth with its taps.
    const old = { v: 1, name: 'Nhà ta', theme: 'saturn', time: 'day', actions: [{ t: 'tree', d: [0, 1, 0] }], planets: [{ slot: 1 }] };
    assert.deepEqual(readWorld(old), { v: 1, name: 'Nhà ta', theme: 'earth', time: 'day', actions: [{ t: 'tree', d: [0, 1, 0] }], peak: 0 });
});

test('bad shapes, too many taps and big bodies are refused; names are cleaned', () => {
    const all = at(1e9, 2, { done: true });
    assert.equal(checkWorld(null, all).ok, false);
    assert.equal(checkWorld({ ...world(), extra: 1 }, all).ok, false);
    assert.equal(checkWorld(world({ actions: [{ t: 'tree', d: [5, 0, 0] }] }), all).ok, false);
    assert.equal(checkWorld({ ...world(), actions: [{ t: 'nuke', d: [0, 0, 1] }] }, all).ok, false);
    const many = world({ actions: Array.from({ length: MAX_ACTIONS + 1 }, () => ({ t: 'tree' as const, d: [0, 0, 1] as [number, number, number] })) });
    assert.equal(checkWorld(many, all).ok, false);
    const big = { ...world(), name: 'x'.repeat(MAX_WORLD_BYTES) };
    assert.deepEqual(checkWorld(big, all), { ok: false, code: 'too_large' });
    const named = checkWorld(world({ name: '  Nhà\n ta  ' }), all);
    assert.ok(named.ok && named.world.name === 'Nhà ta');
    assert.deepEqual(readWorld({ junk: true }), emptyWorld());
    assert.deepEqual(readWorld(null), emptyWorld());
});

test('the workshop page never pulls three.js into its first load: 2D first, 3D on tap', () => {
    const client = readFileSync('src/app/[lang]/friends/[id]/planet/planet-workshop.tsx', 'utf8');
    // Type-only imports are erased; a value import would put three.js in the page's first load.
    assert.ok(!/^import (?!type )[^\n]*['"]three['"]/m.test(client));
    assert.ok(!/^import (?!type )[^\n]*pocket-world\/three/m.test(client));
    assert.ok(client.includes("import('@/src/features/pocket-world/three/PocketWorldScene')"), 'the scene loads on demand');
    assert.match(client, /useState<'2d' \| '3d'>\('2d'\)/, '2D is the default');
    for (const f of ['tools-panel', 'view-panel', 'world-panel', 'unlock-list', 'lock', 'labels', 'section']) {
        const ext = f === 'labels' ? 'ts' : 'tsx';
        assert.ok(!/^import (?!type )[^\n]*(['"]three['"]|\/three\/)/m.test(readFileSync(`src/features/pocket-world/ui/${f}.${ext}`, 'utf8')), f);
    }
    for (const f of ['src/lib/planet/unlocks.ts', 'src/lib/planet/workshop-earth.ts', 'src/components/planet/earth-globe-2d.tsx', 'src/components/planet/earth-seasons.tsx']) {
        assert.ok(!/^import[^\n]*(['"]three['"]|pocket-world\/three)/m.test(readFileSync(f, 'utf8')), f);
    }
});

// ── H2 · Trái Đất: the real sky and Chip's lines ──


const minutesApart = (a: Date, iso: string) => Math.abs(a.getTime() - new Date(iso).getTime()) / 60_000;

test('the axis tilt comes from the ephemeris: 23.44°', () => {
    assert.equal(AXIAL_TILT, FACTS.earth.tiltDeg);
    assert.equal(AXIAL_TILT, 23.44);
});

test('equinoxes and solstices of 2026–2027 fall within 30 minutes of the published times', () => {
    // USNO: 2026-03-20 14:46, 2026-06-21 08:24, 2026-09-23 00:05, 2026-12-21 20:50, 2027-03-20 20:25 UTC.
    const cases: [string, number, string][] = [
        ['2026-03-01T00:00:00Z', 0, '2026-03-20T14:46:00Z'],
        ['2026-06-01T00:00:00Z', 1, '2026-06-21T08:24:00Z'],
        ['2026-09-01T00:00:00Z', 2, '2026-09-23T00:05:00Z'],
        ['2026-12-17T00:00:00Z', 3, '2026-12-21T20:50:00Z'],
        ['2027-01-15T00:00:00Z', 0, '2027-03-20T20:25:00Z'],
    ];
    for (const [from, event, when] of cases) {
        const next = nextEvent(new Date(from));
        assert.equal(next.event, event, from);
        assert.ok(minutesApart(next.at, when) < 30, `${from}: ${next.at.toISOString()} vs ${when}`);
    }
});

test('the Sun is overhead at the tropics at the solstices, and the seasons follow', () => {
    const june = subsolar(new Date('2026-06-21T08:24:00Z'));
    const dec = subsolar(new Date('2026-12-21T20:50:00Z'));
    assert.ok(Math.abs(june.lat - 23.44) < 0.02, String(june.lat));
    assert.ok(Math.abs(dec.lat + 23.44) < 0.02, String(dec.lat));
    assert.equal(seasonOf(new Date('2026-12-17T05:00:00Z')), 'autumn');
    assert.equal(seasonOf(new Date('2027-01-10T05:00:00Z')), 'winter');
    assert.equal(seasonOf(new Date('2026-07-10T05:00:00Z')), 'summer');
    // Noon in Vietnam (UTC+7): the Sun is over about 105–108°E.
    const noon = subsolar(new Date('2026-06-21T05:00:00Z'));
    assert.ok(noon.lon > 103 && noon.lon < 109, String(noon.lon));
});

test('day and night in Vietnam follow the real clock', () => {
    assert.equal(vietnamClock(new Date('2026-12-17T05:00:00Z')), '12:00');
    assert.equal(vietnamClock(new Date('2026-12-17T17:30:00Z')), '00:30');
    assert.ok(sunElevation(new Date('2026-12-17T05:00:00Z')) > 40, 'noon is day');
    assert.ok(sunElevation(new Date('2026-12-17T17:00:00Z')) < -40, 'midnight is night');
    // Huế: about 13 h of daylight at the June solstice, 11 h at the December one.
    assert.ok(Math.abs(dayLengthMinutes(16.46, 23.44) - 13 * 60) < 20);
    assert.ok(Math.abs(dayLengthMinutes(16.46, -23.44) - 11 * 60) < 20);
    assert.equal(dayLengthMinutes(0, 10), 720);
    // The terrarium: at noon the Sun faces the village (+Z), at midnight it is behind (−Z); +Y north in June.
    const n = terrariumSky(new Date('2026-06-21T05:00:00Z'));
    assert.ok(n.sun[2] > 0.85 && n.sun[1] > 0.35, JSON.stringify(n.sun));
    assert.ok(Math.abs(n.timeOfDay - 0.22) < 0.02);
    const m = terrariumSky(new Date('2026-12-17T17:00:00Z'));
    assert.ok(m.sun[2] < -0.85 && m.sun[1] < -0.35, JSON.stringify(m.sun));
    for (const v of [n.sun, n.moon, m.sun, m.moon]) assert.ok(Math.abs(Math.hypot(...v) - 1) < 1e-9);
});

const words = (s: string) => s.split(/\s+/).filter(Boolean).length;
const sentences = (s: string) => s.split(/(?<=[.!?])\s+/).filter(Boolean);
const catalog = vi as Record<string, string>;

test('Chip says one or two short lines for every Earth tool, each sentence at most 20 words', () => {
    for (const tool of TOOL_IDS) {
        const line = catalog[`earth.chip.${tool}`];
        assert.ok(line, tool);
        const parts = sentences(line);
        assert.ok(parts.length >= 1 && parts.length <= 2, `${tool}: ${parts.length} sentences`);
        for (const p of parts) assert.ok(words(p) <= 20, `${tool}: "${p}" has ${words(p)} words`);
    }
    for (const key of ['earth.season.chip', ...EARTH_SYSTEMS.map((s) => `earth.learn.${s.id}`)]) {
        for (const p of sentences(catalog[key])) assert.ok(words(p) <= 20, key);
    }
});

test('every Earth key is in all 12 languages, under the J1 line, with the same placeholders', () => {
    const langs = ['vi', 'en', 'es', 'fr', 'pt', 'it', 'ru', 'ja', 'ko', 'zh', 'hi', 'ar'];
    const viKeys = Object.keys(catalog).filter((k) => k.startsWith('earth.'));
    assert.ok(viKeys.length >= 80);
    for (const lang of langs) {
        const text = readFileSync(`src/constants/i18n/${lang}.ts`, 'utf8');
        const start = text.indexOf('── J1 Trái Đất và xưởng');
        const end = text.indexOf('── J2 ');
        assert.ok(start > 0 && end > start, lang);
        const block = text.slice(start, end);
        for (const k of viKeys) {
            const m = block.match(new RegExp(`"${k.replace(/\./g, '\\.')}":\\s*\\n\\s*"((?:[^"\\\\]|\\\\.)*)"`));
            assert.ok(m, `${lang}: ${k}`);
            const ph = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();
            assert.equal(ph(m[1]), ph(catalog[k]), `${lang}: ${k}`);
        }
    }
});

test('every seasonal decoration of J4 is drawn on the 3D Earth and on the 2D globe, and goes away after', async () => {
    const { DECOR_ITEMS, seasonalDecorOn } = await import('../../src/lib/friends/seasonal-decor');
    const scene = readFileSync('src/features/pocket-world/three/PocketWorldScene.ts', 'utf8');
    for (const item of DECOR_ITEMS) assert.ok(scene.includes(`case '${item.id}':`), item.id);
    const page = readFileSync('src/app/[lang]/friends/[id]/planet/planet-workshop.tsx', 'utf8');
    assert.match(page, /setSeasonalDecor\(/);
    assert.match(page, /decor=\{decorIcons\}/);
    assert.equal(seasonalDecorOn('2026-12-17')?.festival, 'noel');
    assert.equal(seasonalDecorOn('2027-01-05'), null);
});
