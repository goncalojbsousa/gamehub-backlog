// Ảnh Chip Thăm Tế Bào Lá: lúc mới vào, giữa game, ban đêm, chia tế bào, màn kết; điện thoại và máy tính, tiếng Việt và tiếng Anh.
//   node tools/games/leaf-cell-shots.mjs [thư mục]   (không cần chạy server Next)
import http from 'node:http';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { playCell } from './leaf-cell-sim.mjs';

const P = createRequire(import.meta.url)('../../public/g/leaf-cell/core.js');
const OUT = process.argv[2] || 'docs/nghiep-vu/anh/leaf-cell';
mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => { const f = path.join('public', new URL(q.url, 'http://x').pathname); if (!existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); }).listen(0);
const base = `http://localhost:${server.address().port}/g/leaf-cell/index.html`;
const mid = P.fresh(); playCell(mid, 235);
while (P.hour(mid) < 5 || P.hour(mid) > 9) playCell(mid, 1);
const night = structuredClone(mid); while (!P.isNight(night) || P.hour(night) < 14) playCell(night, 1);
const ready = P.fresh(); ready.cells = 14; ready.rounds = 2; ready.best = 30; P.start(ready, 'long'); playCell(ready, 3600, () => {}, 30);

const browser = await chromium.launch(), errors = [];
await Promise.all(['vi', 'en'].flatMap((lang) => [['390x844', { width: 390, height: 844 }], ['1440x900', { width: 1440, height: 900 }]].map(async ([name, viewport]) => {
    const phone = viewport.width < 900;
    async function page(state) {
        const ctx = await browser.newContext({ viewport, deviceScaleFactor: 2, isMobile: phone, hasTouch: phone, locale: lang === 'vi' ? 'vi-VN' : 'en-US' }), p = await ctx.newPage();
        p.on('pageerror', (e) => errors.push(e.message));
        if (state) await p.addInitScript(([s]) => { const o = JSON.parse(s); o.at = Date.now(); if (!localStorage.getItem('g9k_leaf_cell_v1')) localStorage.setItem('g9k_leaf_cell_v1', JSON.stringify(o)); }, [JSON.stringify(state)]);
        await p.goto(base); await p.waitForTimeout(1600); return p;
    }
    const shot = async (p, n) => { const png = await p.screenshot(); await sharp(png).webp({ quality: 80 }).toFile(`${OUT}/${n}-${lang}-${name}.webp`); };
    let p = await page(); await shot(p, '1-start');
    p = await page(mid); await p.waitForTimeout(2500); await shot(p, '2-middle');
    if (lang === 'vi') {
        await p.click('.t-enzyme'); await p.waitForTimeout(300); await shot(p, '3-enzymes'); await p.click('.t-energy'); await p.waitForTimeout(300); await shot(p, '4-energy');
        await p.click('#bScale'); await p.waitForTimeout(500); await shot(p, '5-scale-cell'); await p.click('.k-1'); await p.waitForTimeout(500); await shot(p, '5b-scale-middle'); await p.click('.k-2'); await p.waitForTimeout(500); await shot(p, '5c-scale-near'); await p.click('.sheet .cta');
        await p.click('#bPause'); await p.waitForTimeout(500); await p.click('.toBook'); await p.waitForTimeout(500); await shot(p, '6-notebook');
        p = await page(night); await p.waitForTimeout(3000); await shot(p, '7-night');
    }
    p = await page(ready); await p.click('.t-divide'); await p.waitForTimeout(500); await shot(p, '8-divide');
    await p.click('.divide .cta'); await p.waitForTimeout(500); await p.keyboard.press('Escape');
    const box = await p.locator('.mito canvas').boundingBox(), tap = (x, y) => p.mouse.click(box.x + x, box.y + y);
    for (let i = 0; i < 3; i++) await tap(box.width / 2, box.height / 2);
    await p.waitForFunction(() => CellMitosisNow.step() === 'meta'); await p.waitForTimeout(600);
    for (let i = 0; i < 6; i++) { const s = await p.evaluate(() => CellMitosisNow.spots()[0]); await tap(s.x, s.y); }
    await p.waitForTimeout(700); await shot(p, '9-metaphase');
    for (let i = 0; i < 4; i++) { const s = await p.evaluate(() => CellMitosisNow.spots()[0]); await tap(s.x, s.y); }
    await p.waitForFunction(() => CellMitosisNow.step() === 'ana'); await tap(50, 50); await p.waitForTimeout(1100); await shot(p, '9b-anaphase');
    await p.waitForFunction(() => CellMitosisNow.step() === 'telo'); for (let i = 0; i < 4; i++) await tap(60, 60); await p.waitForTimeout(500); await shot(p, '9c-telophase'); await tap(60, 60);
    await p.waitForFunction(() => CellMitosisNow.step() === 'done'); await p.waitForTimeout(1200); await shot(p, '9d-daughters');
    await p.click('.mito .cta'); await p.waitForTimeout(1500); await shot(p, '10-result'); await p.click('.sheet .cta'); await p.waitForTimeout(500); await shot(p, '11-next-cell');
})));
await browser.close(); server.close();
if (errors.length) { console.error(errors); process.exit(1); }
console.log('shots done');
