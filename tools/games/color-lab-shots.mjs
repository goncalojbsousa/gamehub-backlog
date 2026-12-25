// Ảnh Phòng màu của Chip: màn đầu, phòng đèn, đọc màu bằng chữ, đúng màu, cầu nối, lăng kính, phòng mực, kết quả, mã thách, sổ; điện thoại và máy tính.
//   node tools/games/color-lab-shots.mjs [thư mục]   (không cần chạy server Next)
import http from 'node:http';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';

const OUT = process.argv[2] || 'docs/nghiep-vu/anh/color-lab'; mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const server = http.createServer((q, r) => { const f = path.join('public', new URL(q.url, 'http://x').pathname); if (!existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); }).listen(0);
const base = `http://localhost:${server.address().port}/g/color-lab/index.html`, browser = await chromium.launch(), errors = [];
await Promise.all([['390x844', { width: 390, height: 844 }], ['1440x900', { width: 1440, height: 900 }]].map(async ([name, viewport]) => {
    const phone = viewport.width < 900;
    async function page(locale = 'vi-VN') { const ctx = await browser.newContext({ viewport, deviceScaleFactor: phone ? 2 : 1.25, isMobile: phone, hasTouch: phone, locale }), p = await ctx.newPage(); p.setDefaultTimeout(12000); p.on('pageerror', (e) => errors.push(`${name} ${e.message}`)); await p.goto(base); await p.waitForFunction(() => window.ColorNow); await p.waitForTimeout(500); return p; }
    const shot = async (p, n) => sharp(await p.screenshot()).webp({ quality: 80 }).toFile(`${OUT}/${n}-${name}.webp`);
    const pour = async (p, mix) => { for (const [i, n] of mix.entries()) await p.locator('.row').nth(i).locator('.seg').nth(n).click(); await p.locator('#bPour').click(); await p.waitForTimeout(1500); };
    const goal = (p) => p.evaluate(() => ColorCore.target(ColorNow.state()).mix), off = (m, d) => m.map((n, i) => Math.max(0, Math.min(5, n + d[i])));
    // Đề cố định để ảnh lần nào chụp cũng giống nhau.
    const fixed = async (p) => { await p.locator('.b-code').click(); await p.locator('input.code').fill(await p.evaluate(() => ColorCore.code(2027, 640))); await p.locator('.b-play').click(); await p.waitForTimeout(500); };
    await Promise.all([(async () => {
        const p = await page(); await shot(p, '1-home'); await fixed(p); await shot(p, '2-lamps');
        await pour(p, await goal(p)); await shot(p, '3-right'); await p.locator('#bNext').click(); await pour(p, await goal(p)); await p.locator('#bNext').click();
        let m = await goal(p); await pour(p, off(m, [m[0] > 2 ? -2 : 2, 1, -1])); await shot(p, '4-close'); await pour(p, m); await p.locator('#bNext').click(); await pour(p, await goal(p)); await p.locator('#bNext').click(); await p.waitForTimeout(500); await shot(p, '5-two-results'); await p.locator('.b-bridge').click(); await p.waitForTimeout(500); await shot(p, '6-prism'); await p.locator('.b-bridge').click();
        await pour(p, await goal(p)); await p.locator('#bNext').click(); m = await goal(p); await pour(p, off(m, [2, 0, -2])); await shot(p, '7-inks'); await pour(p, m); await p.locator('#bNext').click(); m = await goal(p); await pour(p, off(m, [1, 1, 0])); await pour(p, m); await p.locator('#bNext').click(); await pour(p, await goal(p)); await p.locator('#bNext').click();
        await p.waitForTimeout(2800); await shot(p, '9-result'); await p.locator('.b-share').click(); await p.waitForTimeout(400); await shot(p, '10-challenge'); await p.locator('.head .round').click(); await p.locator('.b-book').click(); await p.waitForTimeout(500); await shot(p, '11-notebook'); await p.context().close();
    })(), (async () => {
        const p = await page('en-US'); await p.locator('#bWords').click(); await fixed(p); for (let i = 0; i < 2; i++) { await pour(p, await goal(p)); await p.locator('#bNext').click(); } const m = await goal(p); await pour(p, off(m, [m[0] > 2 ? -3 : 3, 0, m[2] > 2 ? -2 : 2])); await shot(p, '8-in-words-en'); await pour(p, off(m, [m[0] > 2 ? -3 : 3, 1, 0])); await p.waitForTimeout(500); await shot(p, '12-chip-helps-en'); await p.context().close();
    })()]);
}));
await browser.close(); server.close(); if (errors.length) { console.error(errors); process.exit(1); } console.log('shots done');
