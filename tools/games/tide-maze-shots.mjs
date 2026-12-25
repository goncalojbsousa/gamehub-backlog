// Ảnh Chip Và Con Nước: màn đầu, phút đầu, giữa lượt, nước lên cao, nước đuổi kịp, kết thúc, sổ tay; điện thoại và máy tính.
//   node tools/games/tide-maze-shots.mjs [thư mục]   (không cần chạy server Next)
import http from 'node:http';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';

const OUT = process.argv[2] || 'docs/nghiep-vu/anh/tide-maze'; mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const server = http.createServer((q, r) => { const f = path.join('public', new URL(q.url, 'http://x').pathname); if (!existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); }).listen(0);
const base = `http://localhost:${server.address().port}/g/tide-maze/index.html`, browser = await chromium.launch(), errors = [];
await Promise.all([['390x844', { width: 390, height: 844 }], ['1440x900', { width: 1440, height: 900 }]].map(async ([name, viewport]) => {
    const phone = viewport.width < 900, ctx = await browser.newContext({ viewport, deviceScaleFactor: phone ? 2 : 1.25, isMobile: phone, hasTouch: phone, locale: 'vi-VN' }), p = await ctx.newPage(); p.on('pageerror', (e) => errors.push(e.message));
    const shot = async (n) => sharp(await p.screenshot()).webp({ quality: 80 }).toFile(`${OUT}/${n}-${name}.webp`);
    const ahead = (to) => p.evaluate((to) => { const g = TideGame.trip(); let i = 0; while (g.t < to) { if (!g.path.length && g.next < 0 && !g.raft && i++ % 20 === 0) { const go = g.bag.length > 3 ? g.map.huts : g.items.filter((t) => t.state === 'lie').map((t) => t.cell), r = Tide.route(g, (c) => go.includes(c), undefined, undefined, 1); if (r) g.path = r.steps; } Tide.step(g); } }, to);
    await p.goto(base); await p.waitForTimeout(900); await shot('1-home'); await p.locator('.cta').click(); await p.waitForTimeout(700); await shot('2-first-minute');
    await ahead(59); await p.evaluate(() => { document.getElementById('toast').hidden = true; document.getElementById('bLook').click(); }); await p.waitForTimeout(350); await shot('3-where-will-it-flood'); await ahead(128); await p.waitForTimeout(350); await shot('4-high-tide');
    await p.evaluate(() => { const g = TideGame.trip(); g.raft = 0; g.path = []; g.next = -1; g.p = 0; g.cell = g.map.h.indexOf(3); }); await p.waitForTimeout(1900); await shot('5-caught'); await ahead(149.8); await p.waitForSelector('.result'); await p.waitForTimeout(4200); await shot('6-result');
    await p.locator('.two .plain').first().click(); await p.waitForTimeout(500); await shot('7-notebook');
}));
await browser.close(); server.close(); if (errors.length) { console.error(errors); process.exit(1); } console.log('shots done');
