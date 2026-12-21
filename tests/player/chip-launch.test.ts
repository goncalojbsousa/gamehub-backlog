/**
 * Phóng Chip chọn game (chủ dự án 20/12/2026): the launch card, now in the
 * "Chip bay tìm Game9K" dialog and in Nhà của Chip. /play has the 9KShip in
 * the corner instead (tests/player/chip-ship.test.ts).
 *
 *  - /api/random-picks offers exactly the games /play/random may land on
 *    (one shared rule, src/lib/catalog/random-pool.ts);
 *  - the flight: every cover can be reached, planets bend the path, a miss
 *    simply comes back;
 *  - no reward, no XP, no sound, no luck words in any of the 12 languages.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { pickSome, randomPool } from '../../src/lib/catalog/random-pool';
import { minAge } from '../../src/data/age-ratings';
import { playComboGames } from '../../src/data/playcombo-games';
import type { PlayComboGame } from '../../src/data/playcombo';
import { aimFromPull, arena, fly, launch, outcome, POWER_MIN, predict, ANGLE_MAX, ANGLE_MIN } from '../../src/components/play/chip-launch/physics';
import { CHIP_LAUNCH_BOOT, CHIP_LAUNCH_KEY } from '../../src/components/play/chip-launch/shared';

const root = path.resolve(__dirname, '../..');
const read = (f: string) => readFileSync(path.join(root, f), 'utf8');

const game = (id: string, category = 'puzzle'): PlayComboGame => ({ id, title: id, url: `https://example.com/${id}`, image: '', description: '', category }) as PlayComboGame;

// ── The pool ───────────────────────────────────────────────────────────────

test('the pool keeps only games for everyone, not hidden, not the current one, in the category', () => {
    const games = [game('a'), game('b', 'racing'), game('hidden'), game('admin16'), game('iuslvwfp8', 'action'), game('shooty', 'shooter'), game('here')];
    const pool = randomPool({ games, hidden: ['hidden'], ratings: { admin16: '16+' }, not: 'here' });
    // shooter is 12+ (allowed: ≤ 12+), the 16+ floor and the admin's 16+ are not.
    assert.deepEqual(pool.map((g) => g.id), ['a', 'b', 'shooty']);
    assert.deepEqual(randomPool({ games, hidden: [], ratings: {}, category: 'racing' }).map((g) => g.id), ['b']);
    assert.deepEqual(randomPool({ games, hidden: [], ratings: {}, category: null, keep: (g) => g.id !== 'a' }).map((g) => g.id).includes('a'), false);
});

test('on the real catalogue, no game in the pool asks for more than 12+', () => {
    const pool = randomPool({ games: playComboGames, hidden: [], ratings: {} });
    assert.ok(pool.length > 100);
    assert.deepEqual(pool.filter((g) => minAge(g) > 12).map((g) => g.id), []);
});

test('/play/random and /api/random-picks read the same pool', () => {
    for (const f of ['src/app/[lang]/play/random/route.ts', 'src/app/api/random-picks/route.ts']) {
        const src = read(f);
        assert.match(src, /loadRandomPool\(\{ category, not \}\)/, f);
        assert.doesNotMatch(src, /minAge|hiddenSlugs|PROMOTED_AGE/, `${f}: the filter lives in src/lib/catalog/random-pool.ts only`);
    }
    assert.match(read('src/lib/catalog/random-source.ts'), /randomPool\(\{ games, hidden, ratings, \.\.\.opts \}\)/);
});

test('/api/random-picks: English lower-case path, at most 6 games, the fields the card needs, never cached', () => {
    const src = read('src/app/api/random-picks/route.ts');
    assert.match(src, /'Cache-Control': 'no-store'/);
    assert.match(src, /const MAX = 6;/);
    assert.match(src, /id: g\.id,\s*title: g\.title,\s*image: cardImageUrl\(g\.image, 260\),\s*href: playPath\(g\.id\)/);
    assert.match(src, /NextResponse\.json\(\{ games, forMinors \}/);
    assert.match(src, /export const dynamic = 'force-dynamic'/);
});

test('pickSome gives different games, never more than asked or available', () => {
    const pool = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
    let seed = 7;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const six = pickSome(pool, 6, rand);
    assert.equal(six.length, 6);
    assert.equal(new Set(six).size, 6);
    assert.equal(pickSome(pool.slice(0, 3), 6).length, 3);
    assert.deepEqual(pickSome([], 6), []);
    assert.deepEqual(pool, ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'], 'the pool itself is not shuffled');
});

// ── The flight ─────────────────────────────────────────────────────────────

const SIZES = [
    { name: 'phone 390', w: 334, h: 210, n: 4 },
    { name: 'laptop 1440', w: 880, h: 220, n: 6 },
    { name: 'laptop 1920', w: 1500, h: 220, n: 6 },
    { name: 'Nhà của Chip column', w: 440, h: 210, n: 4 },
    { name: 'dialog 1440', w: 630, h: 260, n: 4 },
    { name: 'narrowest six', w: 720, h: 270, n: 6 },
];

for (const s of SIZES) {
    test(`${s.name}: every cover can be reached by some aim`, () => {
        const a = arena(s.w, s.h, s.n);
        const reached = new Set<number>();
        for (let ang = ANGLE_MIN; ang <= ANGLE_MAX; ang += 1) {
            for (const power of [0.35, 0.6, 0.85, 1]) {
                const o = fly(a, { angle: ang, power }).outcome;
                if (o.kind === 'hit') reached.add(o.index);
            }
        }
        assert.deepEqual([...reached].sort(), Array.from({ length: s.n }, (_, i) => i));
    });

    test(`${s.name}: covers and planets stay inside the stage`, () => {
        const a = arena(s.w, s.h, s.n);
        for (const t of a.targets) {
            assert.ok(t.x >= 0 && t.x + t.w <= s.w && t.y >= 0 && t.y + t.h <= s.h, JSON.stringify(t));
            assert.ok(t.w >= 44, 'a cover is a thumb-sized target');
        }
        for (const w of a.wells) assert.ok(w.x > 0 && w.x < s.w && w.y > 0 && w.y < a.pad.y);
        assert.ok(a.wells.length >= 1 && a.wells.length <= 2);
    });
}

test('the planets bend the path', () => {
    const a = arena(366, 230, 4);
    const aim = { angle: -80, power: 0.6 };
    const curved = fly(a, aim).path;
    const straight = fly({ ...a, wells: [] }, aim).path;
    const n = Math.min(curved.length, straight.length) - 1;
    assert.ok(Math.abs(curved[n].x - straight[n].x) > 4, 'the well moved Chip sideways');
});

test('the guide line is short: only the first moments of the flight', () => {
    const a = arena(366, 230, 4);
    const pts = predict(a, { angle: -90, power: 1 });
    assert.ok(pts.length >= 3 && pts.length <= 15);
    const full = fly(a, { angle: -90, power: 1 }).path;
    assert.ok(pts.length < full.length / 3);
});

test('a shot that finds nothing ends and Chip can launch again', () => {
    const a = arena(366, 230, 4);
    const away = { ...a, targets: [] };
    const o = fly(away, { angle: -175, power: 1 }).outcome;
    assert.notEqual(o.kind, 'hit');
    // Nothing is counted: a new launch starts from the pad like the first.
    assert.deepEqual(launch(a, { angle: -90, power: 0.5 }).p, a.pad);
    assert.equal(outcome(a, launch(a, { angle: -90, power: 0.5 })), null);
});

test('pulling back aims forward and up, a tiny pull is not a shot', () => {
    const down = aimFromPull(0, 80, 100);
    assert.equal(Math.round(down.angle), -90);
    assert.ok(down.power > 0.75);
    const leftDown = aimFromPull(-50, 50, 100);
    assert.ok(leftDown.angle > -90, 'pulled to the lower left, Chip flies to the upper right');
    const up = aimFromPull(0, -80, 100);
    assert.ok(up.angle < 0, 'even a pull upwards launches upwards');
    assert.ok(aimFromPull(2, 3, 100).power < POWER_MIN);
});

// ── Rules: no reward, no sound, no luck words, remembered fold ──────────────

const LAUNCH_DIR = 'src/components/play/chip-launch';
const launchFiles = readdirSync(path.join(root, LAUNCH_DIR)).map((f) => `${LAUNCH_DIR}/${f}`);

test('no reward, no XP, no sound, no randomness in the game itself', () => {
    for (const f of launchFiles) {
        const src = read(f);
        assert.doesNotMatch(src, /gamification|\bxp\b|reward|badge|chest|spin|new Audio|AudioContext|\.play\(\)/i, f);
        // The covers are drawn by the server; the flight is pure physics.
        assert.doesNotMatch(src, /Math\.random|getRandomValues/, f);
    }
});

test('the copy never speaks of luck or prizes, in any language', () => {
    const banned = /may mắn|trúng thưởng|quay thưởng|giải thưởng|\bluck|lucky|prize|jackpot|\bwin\b|幸运|运气|中奖|suerte|premio|भाग्य|इनाम|حظ|جائزة|chance|sorte|prêmio|удач|приз(?!емл)|運|当たり|賞|행운|당첨|fortuna/i;
    for (const code of ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it']) {
        const src = read(`src/constants/i18n/${code}.ts`);
        const entries = [...src.matchAll(/"(play\.launch\.[\w.]+)":\s*\n?\s*"((?:[^"\\]|\\.)*)"/g)];
        assert.equal(entries.length, 14, `${code}: every string`);
        for (const [, key, value] of entries) {
            assert.doesNotMatch(value, banned, `${code} ${key}: ${value}`);
            if (/Chip/.test(value)) assert.doesNotMatch(value, /Chíp/, `${code} ${key}`);
        }
    }
});

test('the card can be folded and remembers it; Nhà của Chip folds it before the first paint', () => {
    const shell = read(`${LAUNCH_DIR}/chip-launch.tsx`);
    assert.match(shell, /localStorage\.setItem\(CHIP_LAUNCH_KEY/);
    assert.match(CHIP_LAUNCH_BOOT, new RegExp(CHIP_LAUNCH_KEY));
    assert.match(read('src/app/[lang]/chip/home/page.tsx'), /CHIP_LAUNCH_BOOT/);
    // Owner 20/12/2026: the card left /play for the 9KShip in the corner.
    assert.doesNotMatch(read('src/app/[lang]/play/page.tsx'), /CHIP_LAUNCH_BOOT/);
    assert.doesNotMatch(read('src/app/[lang]/play/play-arcade.tsx'), /<ChipLaunch/);
});

test('loaded lazily, still with reduced motion, a skip link always there', () => {
    const shell = read(`${LAUNCH_DIR}/chip-launch.tsx`);
    assert.match(shell, /dynamic\(\(\) => import\('\.\/stage'\), \{ ssr: false \}\)/);
    assert.match(shell, /IntersectionObserver/);
    assert.match(shell, /prefers-reduced-motion: reduce/);
    assert.match(shell, /reduced \?\s*\(\s*<StillCovers/);
    assert.match(shell, /play\.launch\.skip/);
    assert.match(shell, /name: 'random_game', props: \{ where: 'launch'/);
    // The game page itself is untouched (its budget is nearly full).
    assert.doesNotMatch(read('src/app/[lang]/play/[id]/play-game-frame.tsx'), /chip-launch/);
    const stage = read(`${LAUNCH_DIR}/stage.tsx`);
    assert.match(stage, /devicePixelRatio/);
    assert.match(stage, /visibilitychange/);
    assert.match(stage, /touch-none/);
});

test('no flying saucer: Chip rides the 9KShip rocket', () => {
    for (const f of launchFiles) assert.doesNotMatch(read(f), /ufo|saucer|đĩa bay|alien|ngoài hành tinh/i, f);
    assert.match(read(`${LAUNCH_DIR}/stage.tsx`), /chip-in-ship\.svg/);
});

// ── "Chip bay tìm Game9K" after every search box ──────────────────────────

test('the 🚀 button sits right after each search box, hidden while playing', () => {
    const nav = read('src/components/navbar/search/navbar-search.tsx');
    assert.match(nav, /<\/form>\s*<NavChipFly \/>/);
    const navFly = read('src/components/navbar/search/nav-chip-fly.tsx');
    // Not in the first load of any page through the navbar, never on a game page, no layout shift.
    assert.match(navFly, /import\('@\/src\/components\/play\/chip-launch\/fly-button'\)/);
    assert.doesNotMatch(navFly, /^import .*fly-button/m);
    assert.match(navFly, /if \(playing\) return null;/);
    assert.match(navFly, /h-11 w-11 shrink-0/);
    assert.match(read('src/components/search/finder-box.tsx'), /\{t\('search\.button'\)\}\s*<\/button>\s*<ChipFlyButton/);
    // /play has no search box of its own any more (#220): its 🚀 is the navbar's.
    assert.doesNotMatch(read('src/app/[lang]/play/play-arcade.tsx'), /ChipFlyButton/);
    assert.match(read('src/components/not-found-view.tsx'), /<\/form>\s*<ChipFlyButton/);
    const button = read(`${LAUNCH_DIR}/fly-button.tsx`);
    assert.match(button, /const PLAYING = /);
    assert.ok(/^\/play\/(?!random(?:\/|$))[^/]+/.test('/play/g9k-2048'));
    assert.ok(!/^\/play\/(?!random(?:\/|$))[^/]+/.test('/play/random'));
    assert.ok(!/^\/play\/(?!random(?:\/|$))[^/]+/.test('/play'));
    assert.match(button, /aria-label=\{label\}/);
    assert.match(button, /title=\{label\}/);
    assert.match(button, /min-h-11 min-w-11/);
});

test('the button is only a button: the dialog, card and canvas load on the first press', () => {
    const button = read(`${LAUNCH_DIR}/fly-button.tsx`);
    assert.match(button, /import\('\.\/fly-dialog'\)/);
    assert.doesNotMatch(button, /from '\.\/chip-launch'|from '\.\/stage'|from '\.\/physics'/);
    const dialog = read(`${LAUNCH_DIR}/fly-dialog.tsx`);
    assert.match(dialog, /'Escape'/);
    assert.match(dialog, /role="dialog"/);
    assert.match(dialog, /aria-modal="true"/);
    assert.match(dialog, /useVisibleBox\(open\)/);
    assert.match(dialog, /useScrollLock\(open\)/);
    // From a search box: the whole allowed catalogue, no category.
    assert.match(dialog, /<ChipLaunch variant="dialog" onClose=\{onClose\} \/>/);
});

test('covers never overlap, titles included, at any stage size the card uses', () => {
    for (const [w, h, n] of [[334, 210, 4], [440, 210, 4], [630, 260, 4], [719, 270, 4], [720, 220, 6], [880, 220, 6], [1050, 220, 6], [1500, 220, 6]] as const) {
        const t = arena(w, h, n).targets;
        for (let i = 0; i < t.length; i += 1)
            for (let j = i + 1; j < t.length; j += 1) {
                const a = t[i];
                const b = t[j];
                // Each cover plus its 14px title line below.
                const apart = a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h + 14 <= b.y || b.y + b.h + 14 <= a.y;
                assert.ok(apart, `${w}×${h}: covers ${i} and ${j} overlap`);
            }
    }
});

test('EMB-1: GamePix covers are marked by the server and left out in the browser for an under-18', () => {
    const api = read('src/app/api/random-picks/route.ts');
    assert.match(api, /blockedForMinors\(g\.url\) \? \{ tp: true as const \}/);
    // A second draw without them, so a player under 18 still sees a full stage (4 in 5 games are GamePix).
    assert.match(api, /const forMinors = pickSome\(pool\.filter\(\(g\) => !blockedForMinors\(g\.url\)\), count\)/);
    // The age band never reaches the server: no age or kid parameter.
    assert.doesNotMatch(api, /searchParams\.get\('(kid|age|band|minor)'\)|params\.get\('(kid|age|band|minor)'\)/);
    const shell = read(`${LAUNCH_DIR}/chip-launch.tsx`);
    assert.match(shell, /KID_ATTR/);
    assert.match(shell, /\(kid \? drawn\.forMinors : drawn\.games\)\.filter\(\(g\) => !\(kid && g\.tp\)\)/);
    assert.doesNotMatch(shell, /params\.set\('(kid|age|band)'/);
});

test('the list handed to the stage is stable between renders (a landing must not be cut short)', () => {
    const shell = read(`${LAUNCH_DIR}/chip-launch.tsx`);
    assert.match(shell, /const games = useMemo\(/);
    assert.match(read(`${LAUNCH_DIR}/stage.tsx`), /\}, \[layout, games\]\);/);
});

test('EMB-1: enough games without GamePix for a full stage, in the whole pool and in most categories', () => {
    const { blockedForMinors } = require('../../src/lib/catalog/minor-blocked');
    const pool = randomPool({ games: playComboGames, hidden: [], ratings: {} });
    assert.ok(pool.filter((g) => !blockedForMinors(g.url)).length >= 6);
});
