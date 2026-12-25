/**
 * 9KShip ở góc (chủ dự án 20/12/2026, docs/nghiep-vu/58-9kship-goc-trai.md).
 *
 *  - the aim: pulling back aims forward; a longer pull flies farther, over
 *    the nearer tiles, a full pull reaches the farthest; a tap is not a
 *    launch, the keys walk the tiles in order and + / − change the distance;
 *  - where: on / and /play, never on a game page; the old card left /play;
 *  - a tap (owner 21/12/2026): one tile seen on the screen picked at random,
 *    one straight flight, then its game; the only Math.random is that pick;
 *  - the words: "phóng sao", never "bắn", no luck or prizes, all 12 languages;
 *  - light: only the button is in the first load, the game is import()ed;
 *  - reduced motion opens the picked game at once, no list; under 18 never
 *    aims at or picks a `data-tp` tile; the ship is always there (no tuck);
 *  - never at the same time as Chip's snow plow; out of the way of the
 *    bars and notes that hold the bottom-left corner (lifted above them).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { aimFromPull, angleTo, CORNER_GAIN, pullPoint, TAP_SLOP, byAngle, centre, exitPoint, maxReach, pickAimed, powerOf, PULL_MAX, PULL_MIN, rangeOf, rayHit, reachOf, type Point, type Rect } from '../../src/components/play/chip-ship/aim';
import { SHIP_BUSY_ATTR, SHIP_EVENT, SHIP_OUT, SHIP_REST_MS } from '../../src/components/play/chip-ship/gesture';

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
    // At rest in the corner; out, its centre stands more than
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
    // Thumb-sized: the ship 56px.
    assert.match(css, /\.chip-ship-btn \{[^}]*width: 56px;[^}]*height: 56px;/);
});

test('always there: no tuck button, no tucked state, nothing remembered (owner 21/12/2026)', () => {
    const css = read('src/app/globals.css');
    assert.doesNotMatch(css, /\.chip-ship-tuck/);
    for (const f of [...files, 'src/components/navbar/chip-menu.tsx']) {
        const src = read(f);
        assert.doesNotMatch(src, /chip-ship-(un)?tuck|CHIP_SHIP_KEY|localStorage|chipShip\.(un)?fold/, f);
    }
    assert.doesNotMatch(read(`${DIR}/chip-ship.tsx`), /✕|setOpen/);
    for (const code of ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it']) {
        assert.doesNotMatch(read(`src/constants/i18n/${code}.ts`), /"chipShip\.(fold|unfold|game\.list)"/, code);
    }
    // Chip's menu "⭐ Phóng sao" only focuses the ship now.
    assert.match(read('src/components/navbar/chip-menu.tsx'), /\[data-testid=chip-ship\]'\)\?\.focus/);
});

// ── Words ──────────────────────────────────────────────────────────────────

test('"phóng sao", never "bắn"; no luck, no prizes; every key in all 12 languages', () => {
    const dir = path.join(root, 'src/constants/i18n');
    const locales = ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it'];
    const keysOf = (code: string) => new Map([...read(`src/constants/i18n/${code}.ts`).matchAll(/"(chipShip\.[\w.]+)":\s*\n?\s*"((?:[^"\\]|\\.)*)"/g)].map((m) => [m[1], m[2]]));
    const vi = keysOf('vi');
    assert.ok(vi.size >= 10, `${vi.size} keys`);
    assert.match(vi.get('chipShip.game.again') ?? '', /^Phóng lại$/);
    assert.match(vi.get('chipShip.game.play') ?? '', /^Chơi game này$/);
    assert.match(vi.get('chipShip.game.dash') ?? '', /^Chip phóng sao tới \{title\}$/);
    // The label tells both ways: a tap goes to any game, a pull aims.
    assert.match(vi.get('chipShip.label') ?? '', /chạm để phóng sao tới một game bất kỳ.*kéo ngược rồi thả để tự nhắm/);
    for (const code of locales) {
        assert.ok(readdirSync(dir).includes(`${code}.ts`));
        const strings = keysOf(code);
        for (const key of vi.keys()) assert.ok(strings.get(key), `${code} lacks ${key}`);
        for (const [key, value] of strings) {
            assert.doesNotMatch(value, /bắn|may mắn|trúng thưởng|quay số|vòng quay|phần thưởng|\bluck|\bprize|\bshoot|\bjackpot|\bspin|\bwheel|\blottery|\bgamble/i, `${code} ${key}: ${value}`);
            assert.doesNotMatch(value, /Chíp/, `${code} ${key}`);
        }
    }
    for (const f of files) assert.doesNotMatch(read(f), /bắn|\bshoot|\bshot\b/i, f);
    // The new strings are translated, not left in English.
    const en = keysOf('en');
    for (const code of locales.filter((c) => c !== 'en')) {
        for (const key of ['chipShip.label', 'chipShip.game.dash']) assert.notEqual(keysOf(code).get(key), en.get(key), `${code} ${key}`);
    }
});

test('no flying saucer, no reward or sound; Math.random only where a tap picks a tile', () => {
    for (const f of files) {
        const src = read(f);
        assert.doesNotMatch(src, /ufo|saucer|đĩa bay|alien|ngoài hành tinh/i, f);
        assert.doesNotMatch(src, /\bxp\b|reward|badge|new Audio|AudioContext|jackpot|roulette|lottery|\bspin|wheel/i, f);
        assert.doesNotMatch(src, /may mắn|trúng thưởng|quay số|vòng quay|phần thưởng/i, f);
    }
    // Exactly one Math.random in the code (comments aside): the pick of one tile among those on the screen.
    const code = (f: string) => read(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    for (const f of files) if (!f.endsWith('ship-play.tsx')) assert.doesNotMatch(code(f), /Math\.random/, f);
    const uses = code(`${DIR}/ship-play.tsx`).match(/Math\.random/g) ?? [];
    assert.equal(uses.length, 1);
    assert.match(read(`${DIR}/ship-play.tsx`), /const tiles = tilesOnScreen\(\);\s*if \(!tiles\.length\) return empty\(\);\s*const tile = tiles\[Math\.floor\(Math\.random\(\) \* tiles\.length\)\];/);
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

test('a tap: one straight flight to the picked tile, a short glow, then its game in the page language; a pull still asks', () => {
    const play = read(`${DIR}/ship-play.tsx`);
    // The locale router keeps /en/play → /en/play/<id>; never next/navigation's own, never location.
    assert.match(play, /import \{ useRouter \} from '@\/src\/lib\/i18n\/locale-router';/);
    assert.doesNotMatch(play, /from 'next\/navigation'|location\.(assign|replace|href\s*=)/);
    assert.equal((play.match(/router\.push\(/g) ?? []).length, 1, 'one way into a game');
    // Only for the tile this star went to, and only once (a second push would cut the first short).
    assert.match(play, /const go = \(\) => \{\s*if \(!s\.dash \|\| s\.hit !== tile\) return;[\s\S]*?s\.dash = false;\s*router\.push\(tile\.href\);/);
    // A tap (no pull) dashes wherever the ship stands: from the corner, or from its aiming spot when out.
    assert.match(play, /if \(!dir\) return dash\(originNow\(g\.wasOut\)\);/);
    // One flight from the ship to the tile: no hopping across tiles, no turning wheel.
    assert.match(play, /s\.from = from;\s*s\.to = centre\(tile\.rect\);/);
    const ms = Number(play.match(/const DASH_GLOW_MS = (\d+);/)?.[1]);
    assert.ok(ms >= 600 && ms <= 700, `${ms}ms`);
    // Stopped by a touch elsewhere, Esc or blur: toIdle drops the dash and clears the timer that would open it.
    assert.match(play, /dash: false \}\);/);
    assert.match(play, /const toIdle = useCallback\(\(\) => \{[\s\S]*?window\.clearTimeout\(s\.timer\);/);
    assert.match(play, /document\.addEventListener\('pointerdown', stop, true\);/);
    assert.match(play, /document\.addEventListener\('keydown', stop, true\);/);
    assert.match(play, /window\.addEventListener\('blur', stop\);/);
    // A pull still lands and waits: "Chơi game này" and "Phóng lại", the player chooses.
    assert.match(play, /chipShip\.game\.play/);
    assert.match(play, /chipShip\.game\.again/);
    assert.match(play, /chipShip\.game\.dash/);
});

test('reduced motion: no canvas, no flight, no list: a tap or Enter opens the picked game at once', () => {
    const play = read(`${DIR}/ship-play.tsx`);
    assert.match(play, /prefers-reduced-motion: reduce/);
    assert.match(play, /\{reduced \? null : <canvas/);
    assert.match(play, /if \(reduced\) \{\s*if \(g\.up\) \{\s*g\.id = null;\s*if \(!g\.cancelled\) dash\(originNow\(false\)\);/);
    assert.match(play, /if \(reduced\) \{\s*if \(key === 'Enter' \|\| key === ' '\) dash\(originNow\(false\)\);/);
    assert.match(play, /if \(reduced\) \{\s*s\.mode = 'idle';\s*return go\(\);/);
    assert.doesNotMatch(play, /chip-ship-link|openList|LIST_MAX|kind: 'list'|chipShip\.game\.list/);
});

test('EMB-1: a tile hidden from an under-18 can never be aimed at or picked', () => {
    const play = read(`${DIR}/ship-play.tsx`);
    assert.match(play, /KID_ATTR/);
    // The tap picks from tilesOnScreen() only, the same list the aim uses.
    assert.equal((play.match(/tilesOnScreen\(\)/g) ?? []).length, 4, 'defined once; used to aim, on scroll, by a tap');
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
