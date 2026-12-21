/**
 * 9KShip ở góc (chủ dự án 20/12/2026, docs/nghiep-vu/58-9kship-goc-trai.md).
 *
 *  - the aim: pulling back aims forward; a longer pull flies farther, over
 *    the nearer tiles, a full pull reaches the farthest; a tap is not a
 *    launch, the keys walk the tiles in order and + / − change the distance;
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
import { aimFromPull, angleTo, CORNER_GAIN, pullPoint, TAP_SLOP, byAngle, centre, exitPoint, maxReach, pickAimed, powerOf, PULL_MAX, PULL_MIN, rangeOf, rayHit, reachOf, type Point, type Rect } from '../../src/components/play/chip-ship/aim';
import { CHIP_SHIP_KEY, SHIP_BUSY_ATTR, SHIP_EVENT, SHIP_OUT, SHIP_REST_MS } from '../../src/components/play/chip-ship/gesture';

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

test('power grows steadily with the pull: nothing at a tap, full at PULL_MAX and beyond', () => {
    const o = { x: 108, y: 736 };
    const at = (len: number): Point => ({ x: o.x - len * Math.SQRT1_2, y: o.y + len * Math.SQRT1_2 });
    assert.equal(powerOf(o, at(PULL_MIN)), 0);
    assert.ok(Math.abs(powerOf(o, at(PULL_MAX)) - 1) < 1e-9, 'full at PULL_MAX');
    assert.equal(powerOf(o, at(PULL_MAX * 3)), 1, 'no more than full');
    let last = -1;
    for (let len = PULL_MIN; len <= PULL_MAX; len += 4) {
        const p = powerOf(o, at(len));
        assert.ok(p > last, `${len}px: ${p} > ${last}`);
        last = p;
    }
    assert.ok(Math.abs(powerOf(o, at((PULL_MIN + PULL_MAX) / 2)) - 0.5) < 1e-9, 'in proportion');
    // A thumb pulls this far on a phone, and the ship leaves the room for it (globals.css).
    assert.ok(PULL_MAX >= 80 && PULL_MAX <= 120, `${PULL_MAX}px`);
    const reach = maxReach(o, { left: 0, top: 64, right: 390, bottom: 844 });
    assert.equal(rangeOf(0, reach), 0);
    assert.equal(rangeOf(1, reach), reach);
    assert.equal(rangeOf(0.5, reach), reach / 2);
});

test('the pull is how far the finger moved, not where it is: a finger resting where it landed never launches', () => {
    // The ship slides out from under the finger (corner centre 60,800 → aiming spot 108,736 on 390×844).
    const corner = { x: 60, y: 800 };
    const spot = { x: corner.x + SHIP_OUT.x, y: corner.y - SHIP_OUT.y };
    // The finger has not moved: no pull, though it is down-left of the aiming spot.
    assert.equal(pullPoint(spot, corner, corner, CORNER_GAIN), null);
    // A shaky tap (under TAP_SLOP of real movement) is still a tap, whatever the gain.
    assert.equal(pullPoint(spot, corner, { x: corner.x - 6, y: corner.y + 6 }, CORNER_GAIN), null);
    assert.ok(TAP_SLOP >= 8, `${TAP_SLOP}px`);
    // Measuring from the aiming spot instead would have been almost full power at once: the bug this avoids.
    assert.ok(powerOf(spot, corner) > 0.8);
});

test('kéo ngay from the corner: a little room reaches full power; chạm rồi kéo from the aiming spot counts once', () => {
    const corner = { x: 60, y: 800 };
    const spot = { x: corner.x + SHIP_OUT.x, y: corner.y - SHIP_OUT.y };
    const down = (len: number, from: Point): Point => ({ x: from.x - len * Math.SQRT1_2, y: from.y + len * Math.SQRT1_2 });
    // From the corner: PULL_MAX / CORNER_GAIN of real movement is full power, and it fits on a 390×844 screen.
    const full = PULL_MAX / CORNER_GAIN;
    const p = pullPoint(spot, corner, down(full, corner), CORNER_GAIN);
    assert.ok(p && Math.abs(powerOf(spot, p) - 1) < 1e-9, 'full power');
    assert.ok(corner.x - full >= 4 && corner.y + full <= 844 - 4, `straight left or down: ${full}px from the corner centre`);
    // Weaker in proportion, and the aim is the way the finger moved.
    const half = pullPoint(spot, corner, down(full / 2 + 2, corner), CORNER_GAIN);
    assert.ok(half && powerOf(spot, half) > 0.3 && powerOf(spot, half) < 0.7);
    const dir = half && aimFromPull(spot, half);
    assert.ok(dir && dir.x > 0 && dir.y < 0, 'pulled down-left: flies up-right');
    // From the aiming spot: one for one, as before; full power fits there too.
    const q = pullPoint(spot, spot, down(PULL_MAX, spot), 1);
    assert.ok(q && Math.abs(powerOf(spot, q) - 1) < 1e-9);
    assert.ok(spot.x - PULL_MAX >= 8 && 844 - spot.y >= PULL_MAX + 8);
    assert.equal(SHIP_REST_MS, 4000);
});

// Three tiles one behind the other on the same line up and to the right of the ship.
const lane = () => {
    const o = { x: 0, y: 1000 };
    const near = box(200, 700);
    const middle = box(450, 450);
    const far = box(700, 200);
    const dir = { x: Math.SQRT1_2, y: -Math.SQRT1_2 };
    const reach = maxReach(o, { left: 0, top: 0, right: 1000, bottom: 1000 });
    return { o, dir, reach, rects: [far, near, middle], FAR: 0, NEAR: 1, MIDDLE: 2 };
};

test('a short pull lands on the near tile', () => {
    const { o, dir, reach, rects, NEAR } = lane();
    assert.equal(pickAimed(o, dir, rects, rangeOf(0, reach)), NEAR, 'the weakest pull');
    assert.equal(pickAimed(o, dir, rects, rangeOf(0.2, reach)), NEAR);
    assert.ok((rayHit(o, dir, rects[NEAR]) ?? Infinity) < (rayHit(o, dir, rects[0]) ?? Infinity));
});

test('a longer pull flies over the near tile to the one behind it (the near one no longer blocks)', () => {
    const { o, dir, reach, rects, MIDDLE, FAR } = lane();
    const toCentre = (r: Rect) => Math.hypot(centre(r).x - o.x, centre(r).y - o.y);
    assert.equal(pickAimed(o, dir, rects, toCentre(rects[MIDDLE])), MIDDLE);
    assert.equal(pickAimed(o, dir, rects, rangeOf(0.5, reach)), MIDDLE);
    assert.equal(pickAimed(o, dir, rects, toCentre(rects[FAR])), FAR);
    // Each step of power lands as far as or farther than the one before.
    let last = 0;
    for (let p = 0; p <= 1.0001; p += 0.05) {
        const i = pickAimed(o, dir, rects, rangeOf(p, reach));
        const d = toCentre(rects[i]);
        assert.ok(d >= last, `power ${p.toFixed(2)}: ${d} >= ${last}`);
        last = d;
    }
});

test('a full pull reaches the farthest tile on the screen', () => {
    const { o, dir, reach, rects, FAR } = lane();
    assert.equal(pickAimed(o, dir, rects, rangeOf(1, reach)), FAR);
    // From the real ship on a phone, at full power, along any line: the farthest tile on that line.
    const ship = { x: 108, y: 736 };
    const view = { left: 0, top: 64, right: 390, bottom: 844 };
    const tiles = [box(150, 600, 80, 80), box(220, 420, 80, 80), box(300, 120, 80, 80)];
    const c = centre(tiles[2]);
    const len = Math.hypot(c.x - ship.x, c.y - ship.y);
    const d = { x: (c.x - ship.x) / len, y: (c.y - ship.y) / len };
    assert.equal(pickAimed(ship, d, tiles, rangeOf(powerOf(ship, { x: ship.x - d.x * PULL_MAX, y: ship.y - d.y * PULL_MAX }), maxReach(ship, view))), 2);
    // The full range is the farthest tile on the screen (the corner when there is none), and it still lands there.
    const full = reachOf(ship, tiles, view);
    assert.equal(full, len);
    assert.equal(reachOf(ship, [], view), maxReach(ship, view));
    assert.equal(pickAimed(ship, d, tiles, rangeOf(1, full)), 2);
    // Along a line whose farthest tile is nearer than that, a full pull still lands on that line's farthest tile.
    const c1 = centre(tiles[1]);
    const l1 = Math.hypot(c1.x - ship.x, c1.y - ship.y);
    assert.equal(pickAimed(ship, { x: (c1.x - ship.x) / l1, y: (c1.y - ship.y) / l1 }, tiles.slice(0, 2), rangeOf(1, full)), 1);
});

test('a line just past a tile still lights it; a line far from every tile lights none', () => {
    const o = { x: 0, y: 1000 };
    const tile = box(400, 400, 40, 40);
    const a = (angleTo(o, centre(tile)) + 4) * (Math.PI / 180);
    assert.equal(pickAimed(o, { x: Math.cos(a), y: -Math.sin(a) }, [tile], 0), 0);
    assert.equal(pickAimed(o, { x: Math.cos(a), y: -Math.sin(a) }, [tile], 5000), 0, 'at any power');
    assert.equal(pickAimed(o, { x: 1, y: 0 }, [tile], 300), -1, 'flat along the bottom: nothing');
    assert.equal(pickAimed(o, { x: -Math.SQRT1_2, y: Math.SQRT1_2 }, [tile], 600), -1, 'never a tile behind the ship');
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

test('bottom-left, off the edge with room to pull, clear of the safe areas; lifted above the bars and notes there, never hidden', () => {
    const css = read('src/app/globals.css');
    // At rest in the corner (its tab on the left still on the screen); out, its centre stands more than
    // PULL_MAX from the left and the bottom edge. The CSS and SHIP_OUT agree.
    const left = css.match(/--ship-left: calc\(max\(12px, env\(safe-area-inset-left\)\) \+ (\d+)px\);/);
    assert.match(css, /--ship-bottom: max\(16px, env\(safe-area-inset-bottom\)\);/);
    assert.ok(left && Number(left[1]) <= 24, 'resting near the corner');
    assert.match(css, new RegExp(`--ship-out-x: ${SHIP_OUT.x}px;`));
    assert.match(css, new RegExp(`--ship-out-y: ${SHIP_OUT.y}px;`));
    assert.ok(12 + Number(left[1]) + 28 + SHIP_OUT.x >= PULL_MAX + 8, `room to the left when out: ${12 + Number(left![1]) + 28 + SHIP_OUT.x}px`);
    assert.ok(16 + 28 + SHIP_OUT.y >= PULL_MAX + 8, `room below when out: ${16 + 28 + SHIP_OUT.y}px`);
    assert.match(css, /\.chip-ship-dock\[data-out\] \.chip-ship-arm \{\s*transform: translate\(var\(--ship-out-x\), calc\(-1 \* var\(--ship-out-y\)\)\);/);
    assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{\s*\.chip-ship-arm \{ transition: none; \}/);
    assert.match(css, /\.chip-ship-dock\[data-out\] \.chip-ship-bubble \{\s*bottom: calc\(var\(--ship-bottom\) \+ var\(--ship-out-y\) \+ 68px\);/);
    assert.match(css, /\.chip-ship-dock \{[^}]*left: var\(--ship-left\);[^}]*bottom: var\(--ship-bottom\);/);
    assert.doesNotMatch(css, /\[data-corner-busy\][^{]*\.chip-ship-dock \{\s*display: none;/);
    assert.match(css, /html\[data-ship-lifted\] \.chip-ship-dock \{\s*bottom: max\(var\(--ship-bottom\), var\(--ship-lift\)\);/);
    assert.match(css, /\.chip-ship-bubble \{[^}]*bottom: calc\(var\(--ship-bottom\) \+ 68px\);/);
    const shell = read('src/components/play/chip-ship/chip-ship.tsx');
    assert.match(shell, /querySelectorAll\('\[data-corner-busy\]'\)/);
    // The lift reads where the ship really is, not a number for the old corner.
    assert.doesNotMatch(shell, /r\.left > 110/);
    assert.match(shell, /r\.left > reach/);
    for (const f of ['src/components/daily/daily-reminder.tsx', 'src/components/language-auto-note-bar.tsx', 'src/components/clarity/consent-prompt.tsx']) {
        assert.match(read(f), /data-corner-busy=""/, f);
    }
    // Thumb-sized: the ship 56px, the tuck button a 44px target.
    assert.match(css, /\.chip-ship-btn \{[^}]*width: 56px;[^}]*height: 56px;/);
    assert.match(css, /\.chip-ship-tuck \{[^}]*width: 44px;[^}]*height: 44px;/);
    // A tab level with the ship, not a ✕ above it (it sat on the text of the buttons there); on its left (owner 20/12/2026).
    assert.match(css, /\.chip-ship-tuck \{[^}]*top: 6px;[^}]*right: 42px;/);
    assert.doesNotMatch(css, /\.chip-ship-tuck \{[^}]*left: 42px;/);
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
