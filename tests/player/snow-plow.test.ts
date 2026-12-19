/**
 * Chip's snow plow on the home page: light (the show never rides in the first load), polite
 * (less motion and less data stop it; once a day; taps go through to the games) and translated.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(__dirname, '../..');
const read = (f: string) => readFileSync(path.join(ROOT, f), 'utf8');

test('the home page carries only the starter; the show loads through import()', () => {
    const home = read('src/app/home.tsx');
    assert.match(home, /import \{ SnowPlowLoader \} from "@\/src\/components\/home\/snow-plow\/loader"/);
    assert.doesNotMatch(home, /snow-plow\/show/);
    const loader = read('src/components/home/snow-plow/loader.tsx');
    assert.match(loader, /import\('\.\/show'\)/);
    assert.doesNotMatch(loader, /^import .*\.\/show/m);
    assert.ok(loader.length < 4000, 'the starter stays tiny');
});

test('it waits, and it gives way: less motion, less data, weak devices, once a day, snowy months', () => {
    const loader = read('src/components/home/snow-plow/loader.tsx');
    for (const re of [/prefers-reduced-motion: reduce/, /saveData/, /2g/, /deviceMemory/, /hardwareConcurrency/, /requestIdleCallback/, /readyState === 'complete'/, /vnToday\(\)/, /month !== 12 && month > 2/]) {
        assert.match(loader, re);
    }
    // Reduced motion is checked before the test switch, so nothing forces motion on someone who asked for less.
    assert.ok(loader.indexOf('prefers-reduced-motion') < loader.indexOf("=== 'force'"));
});

test('taps go through to the games; the show stops on skip, Esc, scroll, resize and tab switch', () => {
    const show = read('src/components/home/snow-plow/show.ts');
    assert.match(show, /\.g9k-snow \*\{pointer-events:none\}/);
    assert.match(show, /\.bubble\{[^}]*pointer-events:auto/);
    assert.match(show, /\.skip\{[^}]*min-height:44px/);
    for (const ev of ["'scroll'", "'resize'", "'keydown'", "'visibilitychange'"]) assert.ok(show.includes(`addEventListener(${ev}`), ev);
    assert.doesNotMatch(show, /from ['"]/, 'no imports: no library rides along');
    for (const f of ['chip-snow-plow.svg', 'chip-in-ship.svg']) assert.ok(existsSync(path.join(ROOT, 'public/brand/chip-fox', f)), f);
});

test('the tiles it can visit are marked, and its words exist in all 12 languages', async () => {
    assert.match(read('src/components/home/featured-mosaic.tsx'), /data-snow-tile=""/);
    for (const code of ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it']) {
        const mod = (await import(`../../src/constants/i18n/${code}`)) as { default: Record<string, unknown> };
        const c = (typeof mod.default.default === 'object' ? mod.default.default : mod.default) as Record<string, string>;
        for (const k of ['snowShow.cta', 'snowShow.skip', 'snowShow.label']) assert.ok(c[k]?.trim(), `${code} ${k}`);
        if (code === 'vi') assert.equal(c['snowShow.cta'], 'Chơi game này nha!');
    }
});

test('tapping a game: a wiggle and a light buzz, never a wait, none with less motion', () => {
    const tap = read('src/components/home/snow-plow/tap-feel.tsx');
    assert.match(read('src/app/home.tsx'), /<TapFeel \/>/);
    assert.match(tap, /closest\?\.\('a\[href\^="\/play\/"\]'\)/);
    assert.match(tap, /prefers-reduced-motion: reduce/);
    assert.match(tap, /navigator\.vibrate\?\.\(25\)/);
    assert.match(tap, /passive: true/);
    assert.doesNotMatch(tap, /preventDefault/, 'the link is never held back');
    assert.match(read('src/app/globals.css'), /@keyframes g9k-wiggle/);
});
