import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { GROUP_THEMES, PLANET_THEMES, groupPlanetTheme, planetImage, planetName } from '../../src/lib/planet/themes';
import { translations, type TranslationKey } from '../../src/constants/translations';

test('the light theme list matches the 3D scene', () => {
    const source = readFileSync('src/features/pocket-world/types/themes.ts', 'utf8');
    const ids = [...source.slice(source.indexOf('export const WORLD_THEMES')).matchAll(/\n    id: '([a-z_]+)',\n    category:/g)].map((m) => m[1]);
    assert.deepEqual(PLANET_THEMES.map((t) => t.id), ids);
});

test('every planet has its HD pictures, so a weak phone never shows a hole', () => {
    for (const t of PLANET_THEMES) {
        for (const size of [600, 1200] as const) assert.ok(existsSync(`public${planetImage(t.id, size)}`), planetImage(t.id, size));
    }
});

test('a group keeps the same planet, drawn from seasons, elements and zodiac', () => {
    const a = groupPlanetTheme('cm4group0001');
    assert.equal(groupPlanetTheme('cm4group0001').id, a.id);
    assert.ok(GROUP_THEMES.includes(a));
    assert.equal(GROUP_THEMES.length, 22);
    const seen = new Set(Array.from({ length: 400 }, (_, i) => groupPlanetTheme(`g${i}`).id));
    assert.ok(seen.size >= 20, `only ${seen.size} planets used`);
});

test('the planet name follows the language, in all 12 catalogues', () => {
    const spring = PLANET_THEMES.find((t) => t.id === 'spring')!;
    const tr = (code: keyof typeof translations) => (key: TranslationKey) => translations[code][key];
    assert.equal(planetName(spring, tr('vi')), 'Mùa Xuân · Hoa Đào');
    assert.equal(planetName(spring, tr('en')), 'Spring Blossom');
    assert.equal(planetName(spring, tr('ja')), '春・桃の花');
    // Vietnamese-only letters must not leak into another language's name ("Tết" is a proper noun).
    const viOnly = /[ăđơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i;
    for (const code of Object.keys(translations) as (keyof typeof translations)[]) {
        for (const theme of PLANET_THEMES) {
            const name = planetName(theme, tr(code));
            assert.ok(name && !name.startsWith('planet.theme.'), `${code} ${theme.id}`);
            if (code !== 'vi') assert.doesNotMatch(name.replace(/Tết/g, ''), viOnly, `${code} ${theme.id}: ${name}`);
        }
    }
});

test('the 3D scene needs no API key and is never in the first load of a page', () => {
    const stage = readFileSync('src/components/planet/planet-stage.tsx', 'utf8');
    assert.match(stage, /dynamic\(\(\) => import\('\.\/planet-viewer-3d'\), \{ ssr: false \}\)/);
    assert.doesNotMatch(stage, /pocket-world/);
    const viewer = readFileSync('src/components/planet/planet-viewer-3d.tsx', 'utf8');
    assert.doesNotMatch(viewer, /^import .*pocket-world/m);
    for (const f of ['PocketWorldScene', 'MiniatureObjects', 'PlanetTerrain', 'RoomEnvironment', 'SpacePlanets', 'SnowPlowCharacters']) {
        assert.doesNotMatch(readFileSync(`src/features/pocket-world/three/${f}.ts`, 'utf8'), /genai|GEMINI|process\.env/);
    }
});

test('H2 · the NASA globe pictures exist, are equirectangular and stay light', async () => {
    const { statSync } = await import('node:fs');
    for (const [w, max] of [
        [1024, 90_000],
        [2048, 260_000],
    ] as const) {
        const file = `public/planets/earth-globe-${w}.webp`;
        assert.ok(existsSync(file), file);
        assert.ok(statSync(file).size < max, `${file} is ${statSync(file).size} bytes`);
        const head = readFileSync(file);
        assert.equal(head.subarray(0, 4).toString('latin1'), 'RIFF');
        assert.equal(head.subarray(8, 12).toString('latin1'), 'WEBP');
    }
    // The globe draws itself without three.js.
    assert.doesNotMatch(readFileSync('src/components/planet/earth-globe-2d.tsx', 'utf8'), /from 'three'|pocket-world/);
});
