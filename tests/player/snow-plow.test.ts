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
    const home = read('src/app/[lang]/home.tsx');
    assert.match(home, /import \{ SnowPlowLoader \} from "@\/src\/components\/home\/snow-plow\/loader"/);
    assert.doesNotMatch(home, /snow-plow\/show/);
    const loader = read('src/components/home/snow-plow/loader.tsx');
    assert.match(loader, /import\('\.\/show'\)/);
    assert.doesNotMatch(loader, /^import .*\.\/show/m);
    assert.ok(loader.length < 4000, 'the starter stays tiny');
});

test('it waits, and it gives way: less motion, less data, weak devices, snowy months', () => {
    const loader = read('src/components/home/snow-plow/loader.tsx');
    for (const re of [/prefers-reduced-motion: reduce/, /readDevice\(\)/, /if \(lowData\) return false/, /memory < 2 \|\| cores < 4/, /requestIdleCallback/, /readyState === 'complete'/, /vnToday\(\)/, /month !== 12 && month > 2/]) {
        assert.match(loader, re);
    }
    // Reduced motion is checked before the test switch, so nothing forces motion on someone who asked for less.
    assert.ok(loader.indexOf('prefers-reduced-motion') < loader.indexOf("=== 'force'"));
});

test('taps go through to the games; the show stops on Esc, scroll, resize and tab switch', () => {
    const show = read('src/components/home/snow-plow/show.ts');
    assert.match(show, /\.g9k-snow \*\{pointer-events:none\}/);
    assert.match(show, /\.bubble\{[^}]*pointer-events:auto/);
    // No "Bỏ qua" button any more (owner 20/12/2026): the bottom corners are the 9KShip's and the chat's.
    assert.doesNotMatch(show, /\.skip\{|createElement\('button'\)|text\.skip/);
    for (const ev of ["'scroll'", "'resize'", "'keydown'", "'visibilitychange'"]) assert.ok(show.includes(`addEventListener(${ev}`), ev);
    assert.doesNotMatch(show, /from ['"]/, 'no imports: no library rides along');
    for (const f of ['chip-snow-plow.svg', 'snow-plow-empty.svg', 'chip-cheer.svg', 'ship-9kship.svg', 'chip-in-ship.svg']) assert.ok(existsSync(path.join(ROOT, 'public/brand/chip-fox', f)), f);
});

test('the tiles it can visit are marked, and its words exist in all 12 languages', async () => {
    assert.match(read('src/components/home/featured-mosaic.tsx'), /data-snow-tile=""/);
    for (const code of ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it']) {
        const mod = (await import(`../../src/constants/i18n/${code}`)) as { default: Record<string, unknown> };
        const c = (typeof mod.default.default === 'object' ? mod.default.default : mod.default) as Record<string, string>;
        for (const k of ['snowShow.cta', 'snowShow.label']) assert.ok(c[k]?.trim(), `${code} ${k}`);
        assert.equal(c['snowShow.skip'], undefined, `${code}: the skip button and its words are gone`);
        if (code === 'vi') assert.equal(c['snowShow.cta'], 'Chơi game này nha!');
    }
});

test('tapping a game: a wiggle and a light buzz, never a wait, none with less motion', () => {
    const tap = read('src/components/home/snow-plow/tap-feel.tsx');
    assert.match(read('src/app/[lang]/home.tsx'), /<TapFeel \/>/);
    assert.match(tap, /closest\?\.\('a\[href\^="\/play\/"\]'\)/);
    assert.match(tap, /prefers-reduced-motion: reduce/);
    assert.match(tap, /navigator\.vibrate\?\.\(25\)/);
    assert.match(tap, /passive: true/);
    assert.doesNotMatch(tap, /preventDefault/, 'the link is never held back');
    assert.match(read('src/app/globals.css'), /@keyframes g9k-wiggle/);
});

// ── "Chip ủi tuyết trên Game9K" (owner 20/12/2026): every tile on the screen, a snake route, slowing down evenly.

test('its official name is "Chip ủi tuyết trên Game9K", with Chip and Game9K kept as they are in all 12 languages', async () => {
    for (const code of ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it']) {
        const mod = (await import(`../../src/constants/i18n/${code}`)) as { default: Record<string, unknown> };
        const c = (typeof mod.default.default === 'object' ? mod.default.default : mod.default) as Record<string, string>;
        assert.match(c['snowShow.label'], /Chip/, code);
        assert.match(c['snowShow.label'], /Game9K/, code);
    }
    const vi = (await import('../../src/constants/i18n/vi')) as { default: Record<string, unknown> };
    const c = (typeof vi.default.default === 'object' ? vi.default.default : vi.default) as Record<string, string>;
    assert.equal(c['snowShow.label'], 'Chip ủi tuyết trên Game9K');
});

test('every game card on the home page can be plowed, and the start is marked on the search field', () => {
    for (const f of ['src/components/home/featured-mosaic.tsx', 'src/components/play/playcombo-card.tsx', 'src/components/home/own-games-row.tsx', 'src/components/season/season-rail.tsx', 'src/components/season/season-feature.tsx']) {
        assert.match(read(f), /data-snow-tile=""/, f);
        assert.match(read(f), /data-snow-title=/, f);
    }
    assert.match(read('src/components/navbar/search/navbar-search.tsx'), /data-snow-start=""/);
    assert.match(read('src/components/navbar/navbar.tsx'), /data-snow-start=""/);
});

const grid = (cols: number, rows: number, w = 200, h = 125, gap = 12, x0 = 40, y0 = 200) =>
    Array.from({ length: cols * rows }, (_, i) => ({ left: x0 + (i % cols) * (w + gap), top: y0 + Math.floor(i / cols) * (h + gap), width: w, height: h }));

test('the route is a snake: row by row, alternating, never diagonal, every tile plowed once', async () => {
    const { planRoute } = await import('../../src/components/home/snow-plow/show');
    const boxes = grid(4, 3);
    const plan = planRoute(boxes, { x: 700, y: 90 }, { plowW: 76, plowH: 54, view: { left: 0, top: 70, width: 1440, height: 830 } });
    assert.deepEqual([...plan.order].sort((a, b) => a - b), boxes.map((_, i) => i));
    assert.deepEqual(plan.order, [0, 1, 2, 3, 7, 6, 5, 4, 8, 9, 10, 11]);
    for (let i = 1; i < plan.frames.length; i++) {
        const a = plan.frames[i - 1];
        const b = plan.frames[i];
        assert.ok(Math.abs(a.x - b.x) < 0.01 || Math.abs(a.y - b.y) < 0.01, `step ${i} goes straight`);
        assert.ok(b.t >= a.t, 'time only goes forward');
    }
    // Facing follows the direction of each row.
    assert.deepEqual(plan.crossings.map((c) => c.dir), [1, 1, 1, 1, -1, -1, -1, -1, 1, 1, 1, 1]);
});

test('a phone: the 2-column grid and a rail fit the route, the plow hangs off the edge at most 40%', async () => {
    const { planRoute } = await import('../../src/components/home/snow-plow/show');
    const boxes = [{ left: 16, top: 150, width: 358, height: 224 }, ...grid(2, 2, 175, 109, 8, 16, 382), { left: 16, top: 640, width: 152, height: 95 }, { left: 180, top: 640, width: 152, height: 95 }];
    const plan = planRoute(boxes, { x: 340, y: 80 }, { plowW: 60, plowH: 43, view: { left: 0, top: 60, width: 390, height: 784 } });
    assert.equal(plan.order.length, boxes.length);
    for (const f of plan.frames) assert.ok(f.x >= 30 - 24 - 0.01 && f.x <= 390 - 30 + 24 + 0.01, `x ${f.x}`);
});

test('the plow slows down evenly: v(s) falls linearly, and two equal stretches take longer later on', async () => {
    const { speedAt, timeAt, planRoute, V_START, V_END } = await import('../../src/components/home/snow-plow/show');
    const L = 3000;
    assert.equal(speedAt(0, L), V_START);
    assert.ok(Math.abs(speedAt(L, L) - V_END) < 1e-9);
    assert.ok(Math.abs(speedAt(L / 2, L) - (V_START + V_END) / 2) < 1e-9, 'linear in the distance');
    let last = 0;
    for (let s = 0; s < L; s += 300) {
        const dt = timeAt(s + 300, L) - timeAt(s, L);
        assert.ok(dt > last, `stretch at ${s}px takes ${dt} ms`);
        last = dt;
    }
    // Same in a real plan: each tile of the same width takes longer to clear than the one before.
    const plan = planRoute(grid(4, 3), { x: 700, y: 90 }, { plowW: 76, plowH: 54, view: { left: 0, top: 70, width: 1440, height: 830 } });
    const spans = plan.crossings.map((c) => c.t1 - c.t0);
    for (let i = 1; i < spans.length; i++) assert.ok(spans[i] > spans[i - 1], `tile ${i}: ${spans[i]} > ${spans[i - 1]}`);
});

test('the show stays light with more tiles: one timer for all of them, no setInterval per tile, no filter animation', () => {
    const show = read('src/components/home/snow-plow/show.ts');
    assert.equal((show.match(/setInterval\(/g) ?? []).length, 1);
    assert.doesNotMatch(show, /filter:/, 'no filter animations');
    assert.match(show, /maxTiles = \(viewportWidth: number\): number => \(viewportWidth < 640 \? 8 : 12\)/);
});

test('it repeats: a 5-second rest between rounds, every reload plays it again (no once-a-day stamp), and leaving the page disposes it', () => {
    const loader = read('src/components/home/snow-plow/loader.tsx');
    const show = read('src/components/home/snow-plow/show.ts');
    assert.doesNotMatch(loader, /setItem\(/, 'no day stamp any more');
    assert.match(loader, /startSnowPlow\(/);
    assert.match(loader, /show\?\.dispose\(\)/);
    assert.match(show, /export const REST_MS = 5000;/);
    // Esc ends the loop for the page view; scroll, resize and the tab end only the round.
    assert.doesNotMatch(read('src/components/home/snow-plow/loader.tsx'), /snowShow\.skip/);
    assert.match(show, /e\.key === 'Escape'\) dispose\(\)/);
    assert.match(show, /root\.getAnimations\(\{ subtree: true \}\)/, 'every animation of a round is cancelled');
});

// ── Owner 20/12/2026 (second round): half the speed, and a new end: Chip jumps out, boards the 9KShip, it tilts −45° and flies.

test('the plow runs at half its first speed (0.9 → 0.3 px/ms at 1440px), on laptops and phones alike', async () => {
    const { V_START, V_END, speedScale, planRoute } = await import('../../src/components/home/snow-plow/show');
    assert.equal(V_START, 0.45);
    assert.equal(V_END, 0.15);
    // Phones keep their own scale on top of it, so they are halved too.
    assert.equal(speedScale(390), 0.35);
    // The same route takes exactly twice as long as at the first speed.
    const opts = { plowW: 76, plowH: 54, view: { left: 0, top: 70, width: 1440, height: 830 } };
    const now = planRoute(grid(4, 3), { x: 700, y: 90 }, opts);
    const first = planRoute(grid(4, 3), { x: 700, y: 90 }, { ...opts, v0: 0.9, v1: 0.3 });
    assert.ok(Math.abs(now.total - 2 * first.total) < 1e-6, `${now.total} vs ${first.total}`);
});

test('a hop follows a curve: it starts and ends where asked and rises above both ends in between', async () => {
    const { hop } = await import('../../src/components/home/snow-plow/show');
    const frames = hop({ x: 100, y: 300 }, { x: 40, y: 260 }, 30, 20, 40);
    const at = (f: Keyframe) => (f.transform as string).match(/translate\(([-\d.]+)px,([-\d.]+)px\)/)!.slice(1).map(Number);
    assert.deepEqual(at(frames[0]), [90, 260]);
    assert.deepEqual(at(frames[frames.length - 1]), [30, 220]);
    const tops = frames.map((f) => at(f)[1] + 40);
    assert.ok(Math.min(...tops) < 260 - 25, 'the top of the arc is above the higher end');
    assert.equal(frames[0].offset, 0);
    assert.equal(frames[frames.length - 1].offset, 1);
});

test('the end: the plow stops, Chip jumps out and climbs into the 9KShip, which tilts −45° and flies off along its nose', () => {
    const show = read('src/components/home/snow-plow/show.ts');
    for (const scene of ['ship', 'jump', 'climb', 'boarded', 'fly']) assert.ok(show.includes(`root.dataset.scene = '${scene}'`), scene);
    assert.match(show, /plow\.src = EMPTY_PLOW_SRC/);
    // Along the nose: sideways and up by the same distance, tilted ±45° the same way.
    assert.match(show, /const tilt = `rotate\(\$\{k \* 45\}deg\)`/);
    assert.match(show, /translate\(\$\{shipX \+ k \* f\}px,\$\{up - f\}px\) \$\{tilt\}/);
    // The old end is gone: no fade of the plow, no flight to the top right.
    assert.doesNotMatch(show, /rotate\(18deg\)/);
    // Still only transform and opacity (and the ice's clip-path), and the 9KShip button keeps priority.
    assert.doesNotMatch(show, /\b(left|top|width|height): \[?\{/);
    assert.match(show, /hasAttribute\('data-chip-ship'\)/);
    assert.match(show, /'g9k:chip-ship', onShip/);
});

test('the ship flies left or right, 50/50 each round, and can be fixed for tests; either way it leaves the screen along its nose', async () => {
    const { flySign, flyDistance } = await import('../../src/components/home/snow-plow/show');
    const show = read('src/components/home/snow-plow/show.ts');
    assert.match(show, /options\.direction \?\? \(Math\.random\(\) < 0\.5 \? 'left' : 'right'\)/);
    assert.match(read('src/components/home/snow-plow/loader.tsx'), /\{ direction \}/);
    assert.equal(flySign('left'), -1, 'left: rotate(−45deg), x falls');
    assert.equal(flySign('right'), 1, 'right: rotate(+45deg), x grows');
    const view = { left: 0, top: 0, width: 390, height: 844 };
    for (const direction of ['left', 'right'] as const) {
        for (const box of [{ left: 300, top: 600, width: 60, height: 69 }, { left: 20, top: 120, width: 60, height: 69 }, { left: 1200, top: 700, width: 92, height: 105 }]) {
            const v = box.left > 400 ? { ...view, width: 1440, height: 900 } : view;
            const d = flyDistance(direction, box, v);
            const k = flySign(direction);
            // Moved d along x (that way) and d up: past the top, or past that side.
            const moved = { left: box.left + k * d, top: box.top - d };
            const outTop = moved.top + box.height < v.top;
            const outSide = direction === 'left' ? moved.left + box.width < v.left : moved.left > v.left + v.width;
            assert.ok(outTop || outSide, `${direction} from ${box.left},${box.top}: leaves the screen`);
        }
    }
});
