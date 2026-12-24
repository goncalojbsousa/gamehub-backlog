// Ảnh "Chip soi chỗ sai": màn chờ, lúc chơi, thẻ, gợi ý, kết quả, sổ, mô hình đúng, tiếng Anh, tiếng Ả Rập, bản 2D; điện thoại và máy tính.
//   node tools/games/chip-spot-the-mistake-shots.mjs [thư mục]   (không cần chạy server Next)
import http from 'node:http';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';

const OUT = process.argv[2] || 'docs/nghiep-vu/anh/chip-spot-the-mistake'; mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const server = http.createServer((q, r) => { const f = path.join('public', new URL(q.url, 'http://x').pathname); if (!existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); }).listen(0);
const GAME = '/g/chip-spot-the-mistake/index.html', base = `http://localhost:${server.address().port}${GAME}`, browser = await chromium.launch(), errors = [];
const MET = Object.fromEntries(['spider-wings', 'spider-legs6', 'bee-legs8', 'junglefowl-ears', 'junglefowl-teeth', 'whale-gills', 'whale-tailup', 'whale-teeth', 'saola-hump', 'turtle-toes', 'frog-tail', 'frog-ears', 'sunflower-cones', 'mushroom-bloom'].map((c) => [c, 1]));
const deal = (list, i = 0) => ({ mode: 'five', seed: 1, list, i, found: [], slip: 0, slips: i > 2 ? 1 : 0, dirty: 0, hint: 0, score: [0, 150, 400, 650, 825][i], log: [2, 2, 1, 2].slice(0, i) });
const LIST = [['junglefowl', ['ears']], ['whale', ['gills', 'tailup']], ['saola', ['hump', 'antlers']], ['frog', ['tail', 'ears']], ['spider', ['wings', 'legs6', 'antennae']]];

for (const [name, viewport] of [['390x844', { width: 390, height: 844 }], ['1440x900', { width: 1440, height: 900 }]]) await Promise.all((() => {
    const phone = viewport.width < 900;
    const run = async (fn, { locale = 'vi-VN', now = null, q = '' } = {}) => {
        const ctx = await browser.newContext({ viewport, deviceScaleFactor: phone ? 2 : 1.25, isMobile: phone, hasTouch: phone, locale }), p = await ctx.newPage(); p.on('pageerror', (e) => errors.push(e.message));
        await p.addInitScript(([key, met, now]) => localStorage.setItem(key, JSON.stringify({ v: 1, met, plays: 6, best: { five: 1225, daily: 1100, all: 0 }, now })), ['g9k_save:' + GAME, MET, now]);
        await p.goto(base + q); await p.waitForSelector('.start'); if (!q) await p.waitForFunction(() => SpotNow.view.mode === '3d'); await p.waitForTimeout(900); await fn(p); await ctx.close();
    };
    const shot = async (p, n) => { await p.waitForTimeout(900); await sharp(await p.screenshot()).webp({ quality: 80 }).toFile(`${OUT}/${n}-${name}.webp`); };
    const go = async (p) => { await p.click('.start'); await p.waitForTimeout(1600); };
    const tap = async (p, w) => { let at = null; for (let i = 0; i < 10 && !at; i++) { at = await p.evaluate((w) => SpotNow.view.spot(w), w); if (!at) { await p.evaluate(() => SpotNow.view.turn(0.6, 0)); await p.waitForTimeout(900); } } await p.mouse.click(at.x, at.y); await p.waitForSelector('#card:not([hidden])'); await p.waitForTimeout(1200); };
    return [
        run((p) => shot(p, '1-home')), run((p) => shot(p, '1b-home-en'), { locale: 'en-US' }), run((p) => shot(p, '1c-home-ar'), { locale: 'ar' }),
        run(async (p) => { await go(p); await shot(p, '2-saola'); await p.click('#bHint'); await shot(p, '4-hint'); }, { now: deal(LIST, 2) }),
        run(async (p) => { await go(p); await tap(p, 'gills'); await shot(p, '3-card'); }, { now: deal(LIST, 1) }),
        run(async (p) => { await go(p); await shot(p, '5-spider-three'); for (const w of ['legs6', 'antennae', 'wings']) { await tap(p, w); await p.click('#bNext'); await p.waitForTimeout(900); } await p.waitForTimeout(1500); await shot(p, '6-result'); }, { now: deal(LIST, 4) }),
        run(async (p) => { await p.evaluate(() => SpotNow.book(SpotNow.home)); await shot(p, '7-book'); await p.click('.kind[data-id=whale]'); await shot(p, '8-right-model'); }),
        run(async (p) => { await go(p); await shot(p, '9-flat-2d'); }, { now: deal(LIST, 1), q: '?view=2d' }),
    ];
})());
await browser.close(); server.close(); if (errors.length) { console.error(errors); process.exit(1); } console.log('shots done');
