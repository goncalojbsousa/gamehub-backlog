// Ảnh Chip tìm hiểu Thoát Vị: màn đầu, ôn trước, chọn tư thế, bê đồ, buổi ngồi dài, đêm, kết quả, sổ tay; điện thoại và máy tính.
//   node tools/games/chip-spine-disc-shots.mjs [thư mục]   (không cần chạy server Next)
import http from 'node:http';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';

const OUT = process.argv[2] || 'docs/nghiep-vu/anh/chip-spine-disc';
mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => { const f = path.join('public', new URL(q.url, 'http://x').pathname); if (!existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); }).listen(0);
const base = `http://localhost:${server.address().port}/g/chip-spine-disc/index.html`, browser = await chromium.launch(), errors = [];

await Promise.all([['390x844', { width: 390, height: 844 }], ['1440x900', { width: 1440, height: 900 }]].map(async ([name, viewport]) => {
    const phone = viewport.width < 900;
    async function page(locale = 'vi-VN') { const ctx = await browser.newContext({ viewport, deviceScaleFactor: 2, isMobile: phone, hasTouch: phone, locale }), p = await ctx.newPage(); p.on('pageerror', (e) => errors.push(e.message)); await p.goto(base); await p.waitForFunction(() => window.SpineNow); await p.waitForTimeout(900); return p; }
    const shot = async (p, n) => sharp(await p.screenshot()).resize({ width: phone ? 780 : 1440 }).webp({ quality: 80 }).toFile(`${OUT}/${n}-${name}.webp`), done = async (p) => { await p.waitForFunction(() => SpineNow.phase() === 'told'); await p.waitForTimeout(900); }, pick = async (p, pose) => { await p.click(`[data-pose=${pose}]`); await done(p); };
    await Promise.all([
        (async () => { const p = await page(); await shot(p, '1-start'); await p.click('.b-review'); await p.waitForTimeout(600); await shot(p, '2-learn-first'); await p.click('.b-begin'); await p.waitForTimeout(900); await shot(p, '3-choose'); await pick(p, 'hunch'); await p.click('#bGo'); await pick(p, 'sit'); await shot(p, '4-told'); await p.click('#bGo'); await pick(p, 'lean'); await p.click('#bGo'); await p.locator('.cells button').nth(2).click(); await p.waitForTimeout(700); await shot(p, '6-breaks'); await p.locator('.cells button').nth(5).click(); await p.click('#bGo'); await done(p); await p.click('#bGo'); await pick(p, 'walk'); await p.click('#bGo'); await pick(p, 'lie'); await shot(p, '7-night'); await p.click('#bGo'); await p.waitForTimeout(1600); await shot(p, '8-result'); await p.context().close(); })(),
        (async () => { const p = await page(); await p.evaluate(() => SpineNow.begin(3)); await p.fill('#r-knees', '100'); await p.waitForTimeout(900); await shot(p, '5-lift'); await p.evaluate(() => { SpineNow.book(SpineNow.home); document.querySelector('[data-note=herniation]').scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(700); await shot(p, '9-notebook'); await p.context().close(); })(),
        (async () => { const p = await page('ar-EG'); await p.evaluate(() => SpineNow.begin(2)); await p.waitForTimeout(900); await shot(p, '10-arabic'); await p.context().close(); })(),
    ]);
}));
await browser.close(); server.close();
if (errors.length) { console.error(errors); process.exit(1); }
console.log('shots done');
