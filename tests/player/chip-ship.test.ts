/**
 * 9KShip ở góc (chủ dự án 20/12/2026, docs/nghiep-vu/58-9kship-goc-trai.md).
 *
 *  - the aim: pulling back aims forward, the lit tile is the one on the line,
 *    a tap is not a launch, the keys walk the tiles in order;
 *  - where: on / and /play, never on a game page; the old card left /play;
 *  - the words: "phóng sao", never "bắn", no luck or prizes, all 12 languages;
 *  - light: only the button is in the first load, the game is import()ed;
 *  - reduced motion gives links; under 18 never aims at a `data-tp` tile;
 *  - never at the same time as Chip's snow plow; out of the way of the
 *    bars and notes that hold the bottom-left corner (lifted above them).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { aimFromPull, angleTo, byAngle, centre, exitPoint, pickAimed, PULL_MIN, rayHit, type Rect } from '../../src/components/play/chip-ship/aim';
import { CHIP_SHIP_KEY, SHIP_BUSY_ATTR, SHIP_EVENT } from '../../src/components/play/chip-ship/gesture';

const root = path.resolve(__dirname, '../..');
const read = (f: string) => readFileSync(path.join(root, f), 'utf8');
const DIR = 'src/components/play/chip-ship';
const files = readdirSync(path.join(root, DIR)).map((f) => `${DIR}/${f}`);

const box = (left: number, top: number, w = 100, h = 100): Rect => ({ left, top, right: left + w, bottom: top + h });

// ── Aim ────────────────────────────────────────────────────────────────────

test('slingshot: pulling down-left aims up-right; a tiny pull is a tap', () => {
    const o = { x: 40, y: 800 };
    const dir = aimFromPull(o, { x: 20, y: 820 });
    assert.ok(dir && dir.x > 0 && dir.y < 0, 'flies up and to the right');
    assert.ok(Math.abs(Math.hypot(dir.x, dir.y) - 1) < 1e-9, 'a unit vector');
    assert.equal(aimFromPull(o, { x: o.x - PULL_MIN / 2, y: o.y + 2 }), null);
});

test('the lit tile is the first one the aim line crosses', () => {
    const o = { x: 0, y: 1000 };
    const near = box(200, 700);
    const far = box(500, 400);
    const dir = { x: Math.SQRT1_2, y: -Math.SQRT1_2 };
    assert.equal(pickAimed(o, dir, [far, near]), 1);
    assert.ok((rayHit(o, dir, near) ?? Infinity) < (rayHit(o, dir, far) ?? Infinity));
});

test('a line just past a tile still lights it; a line far from every tile lights none', () => {
    const o = { x: 0, y: 1000 };
    const tile = box(400, 400, 40, 40);
    const a = (angleTo(o, centre(tile)) + 4) * (Math.PI / 180);
    assert.equal(pickAimed(o, { x: Math.cos(a), y: -Math.sin(a) }, [tile]), 0);
    assert.equal(pickAimed(o, { x: 1, y: 0 }, [tile]), -1, 'flat along the bottom: nothing');
});

test('keys walk the tiles from the right round to straight up', () => {
    const o = { x: 0, y: 1000 };
    const right = box(800, 900, 50, 50);
    const up = box(0, 100, 50, 50);
    const middle = box(500, 500, 50, 50);
    assert.deepEqual(byAngle(o, [up, middle, right]), [2, 1, 0]);
});

test('a star that crosses no tile leaves the screen and falls; it never ends past the edge', () => {
    const view = { left: 0, top: 80, right: 390, bottom: 844 };
    const p = exitPoint({ x: 40, y: 800 }, { x: 0.6, y: -0.8 }, view);
    assert.ok(p.x <= 390.001 && p.y >= 79.999, JSON.stringify(p));
});

// ── Where ──────────────────────────────────────────────────────────────────

test('on the home page and /play, never on a game page; the old card left /play', () => {
    assert.match(read('src/app/[lang]/home.tsx'), /<ChipShipCorner \/>/);
    assert.match(read('src/app/[lang]/play/play-arcade.tsx'), /<ChipShipCorner \/>/);
    assert.doesNotMatch(read('src/app/[lang]/play/play-arcade.tsx'), /<ChipLaunch\b/);
    for (const f of readdirSync(path.join(root, 'src/app/[lang]/play/[id]'))) {
        if (/\.tsx?$/.test(f)) assert.doesNotMatch(read(`src/app/[lang]/play/[id]/${f}`), /chip-ship/, f);
    }
    // The "Chip bay tìm Game9K" entries stay: the navbar button, the dialog, Nhà của Chip.
    assert.match(read('src/components/navbar/search/nav-chip-fly.tsx'), /fly-button/);
    assert.match(read('src/components/play/chip-launch/fly-dialog.tsx'), /<ChipLaunch/);
    assert.match(read('src/app/[lang]/chip/home/chip-home.tsx'), /<ChipLaunch/);
});

test('bottom-left, clear of the safe areas; lifted above the bars and notes in that corner, never hidden', () => {
    const css = read('src/app/globals.css');
    assert.match(css, /\.chip-ship-dock \{[^}]*left: max\(12px, env\(safe-area-inset-left\)\);[^}]*bottom: max\(16px, env\(safe-area-inset-bottom\)\);/);
    assert.doesNotMatch(css, /\[data-corner-busy\][^{]*\.chip-ship-dock \{\s*display: none;/);
    assert.match(css, /html\[data-ship-lifted\] \.chip-ship-dock \{\s*bottom: var\(--ship-lift\);/);
    assert.match(read('src/components/play/chip-ship/chip-ship.tsx'), /querySelectorAll\('\[data-corner-busy\]'\)/);
    for (const f of ['src/components/daily/daily-reminder.tsx', 'src/components/language-auto-note-bar.tsx', 'src/components/clarity/consent-prompt.tsx']) {
        assert.match(read(f), /data-corner-busy=""/, f);
    }
    // Thumb-sized: the ship 56px, the tuck button a 44px target.
    assert.match(css, /\.chip-ship-btn \{[^}]*width: 56px;[^}]*height: 56px;/);
    assert.match(css, /\.chip-ship-tuck \{[^}]*width: 44px;[^}]*height: 44px;/);
    // A tab level with the ship, not a ✕ above it (it sat on the text of the buttons there).
    assert.match(css, /\.chip-ship-tuck \{[^}]*top: 6px;/);
    assert.doesNotMatch(read(`${DIR}/chip-ship.tsx`), /✕/);
    assert.match(read(`${DIR}/chip-ship.tsx`), new RegExp(`CHIP_SHIP_KEY`));
    assert.equal(CHIP_SHIP_KEY, 'g9k:chip-ship');
});

// ── Words ──────────────────────────────────────────────────────────────────

test('"phóng sao", never "bắn"; no luck, no prizes; every key in all 12 languages', () => {
    const dir = path.join(root, 'src/constants/i18n');
    const locales = ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it'];
    const keysOf = (code: string) => new Map([...read(`src/constants/i18n/${code}.ts`).matchAll(/"(chipShip\.[\w.]+)":\s*\n?\s*"((?:[^"\\]|\\.)*)"/g)].map((m) => [m[1], m[2]]));
    const vi = keysOf('vi');
    assert.ok(vi.size >= 12, `${vi.size} keys`);
    assert.match(vi.get('chipShip.game.again') ?? '', /^Phóng lại$/);
    assert.match(vi.get('chipShip.game.play') ?? '', /^Chơi game này$/);
    for (const code of locales) {
        assert.ok(readdirSync(dir).includes(`${code}.ts`));
        const strings = keysOf(code);
        for (const key of vi.keys()) assert.ok(strings.get(key), `${code} lacks ${key}`);
        for (const [key, value] of strings) {
            assert.doesNotMatch(value, /bắn|may mắn|trúng thưởng|quay số|phần thưởng|\bluck|\bprize|\bshoot|\bjackpot/i, `${code} ${key}: ${value}`);
            assert.doesNotMatch(value, /Chíp/, `${code} ${key}`);
        }
    }
    for (const f of files) assert.doesNotMatch(read(f), /bắn|\bshoot|\bshot\b/i, f);
});

test('no flying saucer, nothing random, no reward or sound', () => {
    for (const f of files) {
        const src = read(f);
        assert.doesNotMatch(src, /ufo|saucer|đĩa bay|alien|ngoài hành tinh/i, f);
        assert.doesNotMatch(src, /Math\.random|\bxp\b|reward|badge|new Audio|AudioContext/i, f);
    }
    assert.match(read(`${DIR}/chip-ship.tsx`), /chip-in-ship\.svg/);
    assert.match(read(`${DIR}/ship-play.tsx`), /chip-wave\.svg/);
});

// ── Light ──────────────────────────────────────────────────────────────────

test('only the button is in the first load: the game comes with the first touch', () => {
    const shell = read(`${DIR}/chip-ship.tsx`);
    assert.match(shell, /import\('\.\/ship-play'\)/);
    assert.doesNotMatch(shell, /^import (?!type)[^;]*'\.\/(ship-play|aim)'/m, 'no static import of the game');
    assert.doesNotMatch(shell, /<canvas|getContext/);
    // The page carries no canvas until then; the canvas never takes a tap.
    assert.match(read(`${DIR}/ship-play.tsx`), /<canvas[^>]*className="pointer-events-none fixed inset-0/);
});

test('never moves on by itself: the result has "Chơi game này" and "Phóng lại", no router push', () => {
    const play = read(`${DIR}/ship-play.tsx`);
    assert.doesNotMatch(play, /router|location\.(assign|href\s*=)|setTimeout\([^)]*push/);
    assert.match(play, /chipShip\.game\.play/);
    assert.match(play, /chipShip\.game\.again/);
});

test('reduced motion: no canvas, no flight, the tiles on the screen as links', () => {
    const play = read(`${DIR}/ship-play.tsx`);
    assert.match(play, /prefers-reduced-motion: reduce/);
    assert.match(play, /\{reduced \? null : <canvas/);
    assert.match(play, /if \(reduced\) \{\s*if \(g\.up\)/);
    assert.match(play, /data-testid="chip-ship-link"/);
});

test('EMB-1: a tile hidden from an under-18 can never be aimed at', () => {
    const play = read(`${DIR}/ship-play.tsx`);
    assert.match(play, /KID_ATTR/);
    assert.match(play, /if \(kid && \(el\.closest\('\[data-tp\]'\) \|\| el\.querySelector\('\[data-tp\]'\)\)\) continue;/);
});

test('never with the snow plow: the ship is busy from the first touch and the plow waits', () => {
    assert.equal(SHIP_BUSY_ATTR, 'data-chip-ship');
    assert.equal(SHIP_EVENT, 'g9k:chip-ship');
    const show = read('src/components/home/snow-plow/show.ts');
    assert.match(show, /hasAttribute\('data-chip-ship'\)\) return later\(REST_MS\)/);
    assert.match(show, /addEventListener\('g9k:chip-ship', onShip\)/);
    assert.match(show, /removeEventListener\('g9k:chip-ship', onShip\)/);
    const shell = read(`${DIR}/chip-ship.tsx`);
    assert.match(shell, /setAttribute\(SHIP_BUSY_ATTR, 'on'\);\s*window\.dispatchEvent\(new Event\(SHIP_EVENT\)\)/);
});
