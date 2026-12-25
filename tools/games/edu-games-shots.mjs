// Ảnh Chip Chia Phần và Chip Đoán Con Gì, điện thoại và máy tính.
//   node tools/games/edu-games-shots.mjs [thư mục]   (không cần chạy server Next)
import http from 'node:http';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';

const OUT = process.argv[2] || 'docs/nghiep-vu/anh/edu-games-batch1'; mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const server = http.createServer((q, r) => { const f = path.join('public', new URL(q.url, 'http://x').pathname); if (!existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); }).listen(0);
const base = `http://localhost:${server.address().port}/g/`, browser = await chromium.launch(), errors = [];
/** Swipes a line through the middle of the plate, turned by a and moved by off. */
async function cut(p, a, off = 0, drop = true) { const g = await p.evaluate(() => SliceNow.geo()), x = g.x - Math.sin(a) * off * g.size, y = g.y + Math.cos(a) * off * g.size, l = g.r * 0.85; await p.mouse.move(x - Math.cos(a) * l, y - Math.sin(a) * l); await p.mouse.down(); await p.mouse.move(x, y, { steps: 3 }); await p.mouse.move(x + Math.cos(a) * l * 0.6, y + Math.sin(a) * l * 0.6, { steps: 3 }); if (drop) await p.mouse.up(); }
await Promise.all([['390x844', 390, 844], ['1440x900', 1440, 900]].flatMap(([name, width, height]) => {
    const phone = width < 900, shot = async (p, n) => sharp(await p.screenshot()).webp({ quality: 76 }).toFile(`${OUT}/${n}-${name}.webp`);
    const run = async (dir, fn) => { const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: phone ? 2 : 1.25, isMobile: phone, hasTouch: phone, locale: 'vi-VN' }), p = await ctx.newPage(); p.on('pageerror', (e) => errors.push(e.message)); await p.goto(`${base}${dir}/index.html`); await p.waitForTimeout(700); await fn(p); await ctx.close(); };
    return [
        run('fair-slice', async (p) => { await shot(p, 'slice-1-home'); await p.evaluate(() => SliceNow.play('free', 11)); await p.waitForTimeout(500); await cut(p, 1.2, 0, false); await shot(p, 'slice-2-swipe'); await p.mouse.up(); await p.waitForTimeout(2600); await shot(p, 'slice-3-half'); for (let i = 0; i < 9; i++) { await p.click('#bNext'); await p.waitForTimeout(320); const n = await p.evaluate(() => { const t = SliceNow.state().t; return t.n || 0; }); if (n === 3) { await cut(p, 1.45, 0.34); await cut(p, 1.45, -0.34); } else if (n) for (let k = 0; k < n / 2; k++) await cut(p, 0.25 + k * Math.PI / (n / 2)); else await cut(p, 1.3, 0.24); await p.waitForTimeout(i === 2 || i === 6 ? 2400 : 700); if (i === 2) await shot(p, 'slice-4-share'); if (i === 6) await shot(p, 'slice-5-odd-shape'); } await p.click('#bNext'); await p.waitForTimeout(2600); await shot(p, 'slice-6-result'); }),
        run('fair-slice', async (p) => { await p.locator('.plain').nth(2).click(); await p.waitForTimeout(500); await shot(p, 'slice-7-tips'); await p.evaluate(() => SliceNow.play('duel', 11)); await p.waitForTimeout(400); await cut(p, 1.2); await p.waitForTimeout(900); await cut(p, 0.6, 0.1); await p.waitForTimeout(900); await shot(p, 'slice-8-two-players'); }),
        run('animal-guess', async (p) => { await shot(p, 'guess-1-home'); await p.evaluate(() => GuessNow.play(false, 7)); await p.waitForTimeout(500); await shot(p, 'guess-2-first-question'); for (let i = 0; i < 2; i++) { await p.locator('.ask').nth(i).click(); if (i) { await p.waitForTimeout(700); await shot(p, 'guess-3-answer'); } await p.waitForFunction(() => !GuessNow.busy()); } await p.locator('[data-a=octopus]').click(); await p.waitForTimeout(500); await shot(p, 'guess-4-why-out'); await p.locator('.plain').click(); const k = await p.evaluate(() => GuessCore.ANIMALS[GuessNow.state().secret].id); await p.locator(`[data-a=${k}]`).click(); await p.locator('.cta').click(); await p.waitForTimeout(2600); await shot(p, 'guess-5-found'); }),
        run('animal-guess', async (p) => { await p.locator('.plain').nth(1).click(); await p.waitForTimeout(500); await shot(p, 'guess-6-notebook'); await p.evaluate(() => GuessNow.play(true, 9)); await p.waitForTimeout(300); await p.locator('.ask').first().click(); await p.waitForFunction(() => !GuessNow.busy()); await p.waitForTimeout(400); await shot(p, 'guess-7-two-players'); }),
    ];
}));
await browser.close(); server.close(); if (errors.length) { console.error(errors); process.exit(1); } console.log('shots done');
