// Ảnh Chip chinh phục tháp cao nhất Thế Giới: màn đầu, sáu chặng, thẻ sau chặng, tháp xong, sổ kỹ sư; điện thoại và máy tính.
//   node tools/games/chip-tallest-tower-shots.mjs [thư mục]   (không cần chạy server Next)
import http from 'node:http';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';

const OUT = process.argv[2] || 'docs/nghiep-vu/anh/chip-tallest-tower';
mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const server = http.createServer((q, r) => { const f = path.join('public', new URL(q.url, 'http://x').pathname); if (!existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); }).listen(0);
const base = `http://localhost:${server.address().port}/g/chip-tallest-tower/index.html`, browser = await chromium.launch(), errors = [], PTS = [960, 910, 880, 870, 930];
const slide = (p, n) => p.evaluate((n) => { const i = document.querySelector('.slide'); i.value = n; i.dispatchEvent(new Event('input')); }, n);

await Promise.all([['390x844', { width: 390, height: 844 }], ['1440x900', { width: 1440, height: 900 }]].map(async ([name, viewport]) => {
    const phone = viewport.width < 900;
    const run = async (file, lang, stage, act, wait = 500) => {
        const ctx = await browser.newContext({ viewport, deviceScaleFactor: phone ? 2 : 1.25, isMobile: phone, hasTouch: phone, locale: lang }), p = await ctx.newPage(); p.on('pageerror', (e) => errors.push(e.message)); await p.goto(base); await p.waitForFunction(() => window.TowerNow);
        if (stage >= 0) await p.evaluate(([i, pts]) => TowerNow.go(i, pts.slice(0, i)), [stage, PTS]); if (act) await act(p); await p.waitForTimeout(wait);
        await sharp(await p.screenshot()).webp({ quality: 78 }).toFile(`${OUT}/${file}-${name}.webp`); await ctx.close();
    };
    const press = async (p, q, ms) => { const b = await p.locator(q).first().boundingBox(); await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await p.mouse.down(); await p.waitForTimeout(ms); };
    const last = (p) => p.evaluate(() => { const s = TowerNow.state(); s.live = true; s.t = 16; s.good = 14; s.h = 199.9; TowerNow.run().sway = 1.2; });
    const jobs = [
        () => run('1-home', 'vi-VN', -1, null, 900), () => run('2-piles', 'vi-VN', 0, async (p) => { await p.evaluate(() => { const s = TowerNow.state(); [0, 1].forEach((i) => { s.piles[i].d = TowerCore.depthFor(s.piles[i], 101); s.piles[i].done = true; s.piles[i].pts = 160; }); s.at = 2; }); await press(p, '.hold', 2200); }, 0),
        () => run('3-rust', 'vi-VN', 0, async (p) => { await p.evaluate(() => { const s = TowerNow.state(); s.piles.forEach((x) => { x.d = TowerCore.depthFor(x, 101); x.done = true; x.pts = 160; }); s.at = 4; s.piles[4].done = false; s.piles[4].d -= 1; }); await press(p, '.hold', 120); await p.mouse.up(); }, 4200),
        () => run('4-core', 'vi-VN', 1, async (p) => { for (const i of [0, 1, 2, 1, 2, 0, 0]) await p.locator('.wingBtn').nth(i).click(); }, 900),
        () => run('5-wind', 'vi-VN', 2, async (p) => { await p.locator('.pick button').nth(1).click(); await p.evaluate(() => { const s = TowerNow.state(); s.w = [7, 6, 5, 4, 2]; }); await slide(p, 180); }, 700),
        () => run('6-pump', 'vi-VN', 3, async (p) => { await press(p, '.hold', 200); await p.evaluate(() => { const s = TowerNow.state(); s.h = 330; s.p = TowerCore.band(s).mid; s.v = 0.1; }); }, 180),
        () => run('7-heat', 'vi-VN', 4, async (p) => { await p.locator('.pick button').nth(1).click(); await slide(p, 24); await p.locator('.run').click(); }, 1500),
        () => run('8-spire', 'vi-VN', 5, async (p) => { await press(p, '#pushl', 150); await p.mouse.up(); await p.evaluate(() => { const s = TowerNow.state(); s.h = 128; s.t = 9; s.a = 0.12; s.v = 0; }); }, 250),
        () => run('9-after-stage', 'vi-VN', 3, (p) => p.evaluate(() => { const s = TowerNow.state(); s.all = 20; s.good = 17.4; TowerNow.end(); }), 2200),
        () => run('10-finished', 'vi-VN', 5, last, 2600), () => run('11-notebook', 'vi-VN', 5, async (p) => { await p.evaluate(() => TowerNotes.PAGES.forEach((n) => { TowerNow.kept().met[n.id] = 1; })); await last(p); await p.waitForTimeout(700); await p.locator('.two .plain').first().click(); }, 700),
        () => run('12-home-en', 'en-US', -1, null, 900), () => run('13-wind-ar', 'ar', 2, null, 700), () => run('14-finished-ja', 'ja', 5, last, 2600),
    ];
    for (let i = 0; i < jobs.length; i += 4) await Promise.all(jobs.slice(i, i + 4).map((j) => j()));
}));
await browser.close(); server.close(); if (errors.length) throw new Error(errors.join('\n')); console.log('shots done');
