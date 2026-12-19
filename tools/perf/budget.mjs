#!/usr/bin/env node
/**
 * First-load JavaScript budget for the pages players open most.
 *
 *   npx next build && npm run perf:budget
 *
 * Reads .next/app-build-manifest.json (every chunk a route loads, layout and
 * shared chunks included), gzips each chunk and adds them up, the same way
 * "First Load JS" is counted in the build log, give or take a few kB. Fails
 * when a page is over its budget, so a client import that pulls the catalogue
 * or a heavy library into a page is caught before it ships. Raise a budget only
 * with a reason in the commit message; see .claude/skills/game9k-fast-load.
 */
import { readFileSync, existsSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const next = path.join(root, '.next');

/** kB gzip. Measured 2026-12-16: / 206, /play/[id] 212, /search 206. */
const BUDGETS = {
    '/page': 230,
    // 236 (18/12/2026): the layout's tab title in the player's language (SEO) and the
    // frame's placeholder box that ends the play page's layout shift add 0.1–0.6.
    // +1 kB (2026-12-18, rà soát design): main was already over here after the SEO merge (/play/[id] 236.0, planet 187.7, /studio 233.3); per-page translation loaders add 0.1-0.4 kB.
    // 238 (18/12/2026): the game covers the screen by itself when a phone turns sideways (+0.2).
    // 239 (19/12/2026): the footer's "Ủng hộ Game9K" link and seo.support.* strings in the Vietnamese catalogue every page carries (238.1).
    // 240 (19/12/2026): main measured 239.0-239.4 after the Clarity privacy strings and the finder's "Hỏi lại cho rõ" strings (doc 38) joined the Vietnamese catalogue every page carries; Clarity code itself is left out of the build without NEXT_PUBLIC_CLARITY_ID.
    '/play/[id]/page': 240,
    '/search/page': 230,
    '/events/page': 240,
    // A2 · one astronomy appointment: 2D Solar System (SVG) at once, three.js only after "Xem 3D".
    '/events/sky/[id]/page': 230,
    // "Mùa Giáng Sinh": SVG lamps and text, the share sheet only on "Chia sẻ".
    '/events/mua-giang-sinh/page': 220,
    '/daily/page': 250,
    // Điện thoại của Chíp (18/12/2026): chat page, script in vi/en, the other ten languages load when chosen.
    '/chip/page': 215,
    // Bảng xếp hạng: server-rendered cards, no board script on this page.
    '/leaderboard/page': 230,
    '/games/v/[list]/[sort]/[page]/page': 240,
    '/me/time/page': 240,
    // The group page shows the planet picture; the 3D scene (three.js) loads only on "Xem 3D".
    // 241 (19/12/2026): main measured 240.4 after the parents' corner on family groups (798d4cc); the footer's "Ủng hộ Game9K" link and its seo.support.* strings add 0.1.
    // 242 (19/12/2026): main measured 241.3-241.5 after the Clarity masking marks and the Vietnamese catalogue's doc 37/38 strings.
    '/friends/[id]/page': 242,
    // 187 (18/12/2026): no new imports; the Vietnamese catalogue every page carries gained the level titles, Game Plan and design-review strings (185.5).
    // 188 (18/12/2026): the browser-language note (P11) and the clearer lb.rules line in the Vietnamese catalogue every page carries (+0.3).
    // 189 (18/12/2026): the 16 own-game names (owngame.*.title) in the Vietnamese catalogue every page carries (+0.3).
    // 190 (19/12/2026): the footer's "Ủng hộ Game9K" link and the event-sponsor strings in the shared catalogue (189.3); the Mê cung Giáng Sinh name adds under 0.1.
    '/friends/[id]/planet/page': 190,
    // S3 storyline: text chapters, no planet scene.
    '/friends/[id]/story/page': 230,
    '/friends/[id]/story/[chapter]/page': 230,
    // S1: the group list shows each planet's picture, level, place and weekly goal.
    '/friends/page': 230,
    // S2 · 9K map: plain SVG, no three.js; the visit page loads the 3D scene only on "Xem 3D".
    '/universe/page': 210,
    '/universe/[groupId]/page': 210,
    // J2 · H4/H5: 2D Solar System (SVG) and 2D globe (canvas) at once; three.js only after "Xem 3D".
    '/friends/[id]/journey/system/page': 230,
    '/friends/[id]/journey/[planet]/page': 230,
    '/journey/system/page': 230,
    '/journey/[planet]/page': 230,
    // Phòng thí nghiệm quỹ đạo: a 2D canvas (integrator in the page, no network); three.js only after "Xem 3D".
    '/journey/system/lab/page': 230,
    '/friends/[id]/journey/system/lab/page': 230,
    // S7: studio reads the expert track (text only); group badges load after the page on /gamification; /parents stays static.
    // +2 kB (2026-12-18): the Vietnamese catalogue every page carries gained the 35 planet theme names (planet.theme.*).
    // 232 (18/12/2026): main was already 230.4; the shared menu's "Bảng xếp hạng" entry and its strings add 0.4.
    // 233 (18/12/2026): the shared tab-title component (SEO) and the seo.* titles in the Vietnamese catalogue, +0.8 from REMOVED_GAME_IDS in src/data/playcombo.ts (PR #141).
    // 234 (18/12/2026): the same browser-language note (P11) and lb.rules strings (+0.3).
    // 235 (18/12/2026): the design review's per-page translation loaders landed on top of that (+0.1-0.4); together 234.0.
    // 236 (18/12/2026): the Cờ vua 3D name (owngame.g9k-co-vua-3d.title) in the Vietnamese catalogue every page carries; main was at 234.9-235.0.
    // 237 (19/12/2026): the "Số liệu thị trường" card (/studio/insights), the support footer link and sponsor strings (236.1).
    '/studio/page': 237,
    '/gamification/page': 210,
    '/(legal)/parents/page': 210,
    // Ủng hộ Game9K (19/12/2026): static text and the shared studio-ui bands; no data, no share sheet (system share or copy link).
    '/support/page': 215,
};

const manifestPath = path.join(next, 'app-build-manifest.json');
if (!existsSync(manifestPath)) {
    console.error('No build found: run `npx next build` first.');
    process.exit(2);
}
const pages = JSON.parse(readFileSync(manifestPath, 'utf8')).pages;
const sizes = new Map();
const gz = (file) => {
    if (!sizes.has(file)) sizes.set(file, gzipSync(readFileSync(path.join(next, file))).length / 1024);
    return sizes.get(file);
};

let failed = 0;
for (const [route, budget] of Object.entries(BUDGETS)) {
    const files = pages[route];
    if (!files) {
        console.log(`?  ${route}: not in this build`);
        continue;
    }
    const kb = files.filter((f) => f.endsWith('.js')).reduce((sum, f) => sum + gz(f), 0);
    const over = kb > budget;
    if (over) failed++;
    console.log(`${over ? '✗' : '✓'}  ${route.replace(/\/page$/, '') || '/'}: ${kb.toFixed(1)} kB / ${budget} kB`);
}
if (failed) {
    console.error(`\n${failed} page(s) over budget. Check the new 'use client' imports of that route; tests/player/client-bundle.test.ts lists the data that must never reach the browser.`);
    process.exit(1);
}
