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

/**
 * kB gzip. Measured 2026-12-16: / 206, /play/[id] 212, /search 206.
 *
 * 19/12/2026 (giảm nặng trang chủ, docs/research/giam-nang-trang-chu.md): every
 * budget lowered. Pages no longer carry the whole Vietnamese catalogue (52 kB
 * gzip on every page), only the strings their own files use (tools/i18n/vi-split.cjs),
 * so a new string now weighs on its page alone and the raises made for "the
 * Vietnamese catalogue every page carries" are gone. Measured that day:
 * / 182.6 (was 228.3), /play/[id] 203.3 (239.1), /search 179.7 (219.4),
 * /friends/[id] 212.1 (241.6), /studio 196.7 (236.6). Each budget leaves 8-12 kB.
 *
 * 21/12/2026: / (190.2) and /leaderboard (165.4) were over, no budget raised. vi-split now
 * brings only the keys a file names, not their whole group (the navbar named one search.plan
 * key and every page carried the group): every page 4-12 kB lighter. /leaderboard draws its
 * boards on the server (leaderboard-view.tsx). Measured that day: / 183.6, /play/[id] 188.5,
 * /search 182.3, /leaderboard 154.4, /friends/[id] 207.2, /studio 198.5. CI runs this
 * after the build in .github/workflows/mobile.yml.
 *
 * 23/12/2026 (doc 114): the list of own games (own-games.ts) and their Vietnamese names left the
 * browser (play-path.ts, own-game-rules.ts): every page about 7 kB lighter (/ 191.5 → 184.7). A new own game adds
 * nothing to these numbers, so "every own game's title" below is no longer a reason to raise one.
 */
const BUDGETS = {
    // The home also loads its family gifts, group strip and daily card after the page.
    // Raised 190 → 192 (23/12/2026): the vi/en words include every own game's title (~0.1 kB each);
    // with Chip Và Xe Tăng Tí Hon it measured 189.7 on a local build, and CI can read up to 1 kB more.
    // 23/12/2026: at 194 for a few hours; back to 192 once play-path.ts kept our games' descriptions out of client code (186.5).
    '/page': 192,
    '/play/[id]/page': 210,
    // The arcade (20/12/2026: 168.7 → 171.0 with the Chip launch shell; its canvas game, ~4.5 kB, loads when the card is in view).
    '/play/page': 180,
    '/search/page': 190,
    '/events/page': 180,
    // A2 · one astronomy appointment: 2D Solar System (SVG) at once, three.js only after "Xem 3D".
    '/events/sky/[id]/page': 180,
    // "Mùa Giáng Sinh": SVG lamps and text, the share sheet only on "Chia sẻ".
    '/events/christmas-season/page': 175,
    '/daily/page': 175,
    // Điện thoại của Chip (18/12/2026): chat page, script in vi/en, the other ten languages load when chosen.
    // Raised 175 → 178 (22/12/2026): the vi/en words include every own game's title (~0.1 kB each);
    // with Chip Du Lịch Trong Bụng it measured 175.1, and four more own games are queued.
    '/chip/page': 178,
    // Nuôi Chip (doc 45): the garden, three care actions and the growth card; no extra library.
    '/chip/home/page': 175,
    // Garage của Chip (19/12/2026): item grid + layered SVG <img> (static files, no JS); words in vi/en, ten languages load when chosen.
    '/chip/garage/page': 175,
    // Trạm 9KShip (22/12/2026): stacked SVG <img> (static files), the Garage's catalogue and words, own words in vi/en.
    // Raised 175 → 177 (23/12/2026), same reason as the home: 174.0 on a local build.
    '/chip/station/page': 177,
    // Họ nhà Cún (19/12/2026): plain SVG tree and <img> portraits, copy in vi/en, the other ten languages load when chosen.
    '/chip/family/page': 165,
    // Gia đình & Kids (20/12/2026): two static SVG files for the hero, five game rails (GameRail, as on the home page),
    // the family groups and Hỏi Chip for parents as before; measured 181.6 (was 171 without the rails).
    '/family/page': 190,
    // Bảng xếp hạng: server-rendered cards, no board script on this page.
    '/leaderboard/page': 165,
    '/games/v/[list]/[sort]/[page]/page': 175,
    '/me/time/page': 165,
    // Hộ chiếu Game9K (doc 138): the book is text, small pictures and static SVG; the share sheet loads on the button.
    '/me/passport/[year]/page': 175,
    '/passport/[code]/page': 175,
    '/friends/[id]/passport/[post]/page': 175,
    // Sổ tay học tập (doc 101): each game's notes load after, only for games the player learnt from.
    '/me/notebook/page': 172,
    // The group page shows the planet picture; the 3D scene (three.js) loads only on "Xem 3D".
    '/friends/[id]/page': 220,
    '/friends/[id]/planet/page': 155,
    // S3 storyline: text chapters, no planet scene.
    '/friends/[id]/story/page': 170,
    '/friends/[id]/story/[chapter]/page': 170,
    // S1: the group list shows each planet's picture, level, place and weekly goal.
    '/friends/page': 170,
    // S2 · 9K map: plain SVG, no three.js; the visit page loads the 3D scene only on "Xem 3D".
    '/universe/page': 170,
    '/universe/[groupId]/page': 170,
    // J2 · H4/H5: 2D Solar System (SVG) and 2D globe (canvas) at once; three.js only after "Xem 3D".
    '/friends/[id]/journey/system/page': 180,
    '/friends/[id]/journey/[planet]/page': 180,
    '/journey/system/page': 180,
    '/journey/[planet]/page': 180,
    // Phòng thí nghiệm quỹ đạo: a 2D canvas (integrator in the page, no network); three.js only after "Xem 3D".
    '/journey/system/lab/page': 185,
    '/friends/[id]/journey/system/lab/page': 185,
    // Bầu trời hành tinh xa: 2D canvas + timeline in the page; the planet list (JSON, ~114 kB gzip) and three.js load after.
    '/journey/sky/page': 175,
    // S7: studio reads the expert track (text only); group badges load after the page on /gamification; /parents stays static.
    // Raised 205 → 207 (22/12/2026): the vi/en words include every own game's title (~0.1 kB each);
    // with Chip Và Đội Bạch Cầu it measured just over 205.0 on CI (204.3 on a local build).
    '/studio/page': 207,
    // Bộ mẫu khởi đầu (tài liệu 72): text and one SVG; the sample's frame is added only on "Chơi thử".
    '/studio/starter-kit/page': 170,
    '/gamification/page': 170,
    '/(legal)/parents/page': 165,
    // Ủng hộ Game9K (19/12/2026): static text and the shared studio-ui bands; no data, no share sheet (system share or copy link).
    '/support/page': 170,
    // Bộ tài liệu báo chí (20/12/2026): static text, lazy <img> screenshots, copy buttons; labels in vi/en, ten languages load when chosen.
    // Raised 170 → 171 (23/12/2026): the vi/en words include every own game's title (~0.1 kB each); with Chip Thám Tử Qua Sông
    // it measured 169.1 on a local build, and CI can read up to 1 kB more.
    '/press/page': 171,
    // Bài Viết từ Chip (doc 94): drawn on the server; an article's share buttons are its only page JavaScript, the sheet and QR load when pressed.
    // "Game giáo dục" (23/12/2026): drawn on the server; the game cards are its page JavaScript.
    '/games/education/page': 175,
    '/news/page': 163,
    '/news/[slug]/page': 165,
    // Wiki Game9K (doc 117): drawn on the server, Markdown included; the search box is the page JavaScript of /wiki.
    '/wiki/page': 165,
    '/wiki/[category]/page': 163,
    '/wiki/[category]/[slug]/page': 163,
    // Game Jam Tết 2027 (doc 70): drawn on the server, its words never reach the browser; only the genre chips are page JavaScript.
    '/jams/[slug]/page': 165,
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
    // 20/12/2026 (doc 52): every page lives under src/app/[lang]; the budgets keep their public names.
    const files = pages[`/[lang]${route}`] ?? pages[route];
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
