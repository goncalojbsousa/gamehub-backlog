// Ảnh Chip Bắc Cầu: màn chờ, phút đầu, đang xây, đang chạy, gãy, kết thúc, sổ học tập; điện thoại và máy tính.
//   node tools/games/bridge-builder-shots.mjs [thư mục]   (không cần chạy server Next)
import http from 'node:http';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';

const L = createRequire(import.meta.url)('../../public/g/bridge-builder/levels.js');
const OUT = process.argv[2] || 'docs/nghiep-vu/anh/bridge-builder';
mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const server = http.createServer((q, r) => { const f = path.join('public', new URL(q.url, 'http://x').pathname); if (!existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); }).listen(0);
const base = `http://localhost:${server.address().port}/g/bridge-builder/index.html`, browser = await chromium.launch(), errors = [];
/** Progress as a player would have it: the first `done` levels crossed, one level holding a drawing. */
const progress = (done, id, draft) => JSON.stringify({ v: 1, at: 0, tips: { 'square-leans': 2, 'long-bends': 1 }, lv: Object.fromEntries(L.map((l, i) => [l.id, { s: i < done ? 3 - (i % 3 === 1) : 0, p: i < done ? 700 + 90 * i : 0, c: 0, d: l.id === id ? draft : '' }])) });

await Promise.all([['390x844', { width: 390, height: 844 }], ['1440x900', { width: 1440, height: 900 }]].map(async ([name, viewport]) => {
    const phone = viewport.width < 900;
    async function page(data, lang = 'vi') {
        const ctx = await browser.newContext({ viewport, deviceScaleFactor: phone ? 2 : 1.25, isMobile: phone, hasTouch: phone, locale: lang === 'vi' ? 'vi-VN' : 'en-US' }), p = await ctx.newPage();
        p.on('pageerror', (e) => errors.push(e.message)); if (data) await p.addInitScript((d) => localStorage.setItem('g9k_bridge_builder', d), data);
        await p.goto(base); await p.waitForTimeout(700); return p;
    }
    const shot = async (p, n) => sharp(await p.screenshot()).webp({ quality: 78 }).toFile(`${OUT}/${n}-${name}.webp`), level = async (p, n) => { await p.locator('.cell').nth(n - 1).click(); await p.waitForTimeout(700); };
    const run = async (fn, ...a) => { const p = await page(...a); await fn(p); await p.context().close(); };
    const plan = (n) => progress(n - 1, L[n - 1].id, L[n - 1].plan);
    await run(async (p) => { await p.waitForTimeout(1600); await shot(p, '1-home'); await p.locator('#bBook').click(); await p.waitForTimeout(400); await shot(p, '7-notebook'); await p.locator('.tabs button').nth(1).click(); await p.waitForTimeout(400); await shot(p, '7b-real-bridges'); }, progress(15));
    await run(async (p) => { await p.locator('.menu .cta').click(); await p.waitForTimeout(1500); await shot(p, '2-first-minute'); });
    await run(async (p) => { await level(p, 6); const at = (x, y) => p.evaluate(([x, y]) => BridgeGame.point(x, y), [x, y]), a = await at(2, 0), b = await at(3, 2); await p.mouse.move(...a); await p.mouse.down(); await p.mouse.move(b[0] - 20, b[1] + 20, { steps: 4 }); await p.mouse.move(...b, { steps: 3 }); await p.waitForTimeout(300); await shot(p, '3-building'); }, progress(5, 'steel', 'r0,0,2,0;r2,0,4,0;r4,0,6,0;w0,0,1,1;w5,1,6,0'));
    await run(async (p) => { await level(p, 13); await p.locator('#bRun').click(); await p.waitForTimeout(phone ? 4600 : 4600); await shot(p, '4-crossing'); }, plan(13));
    await run(async (p) => { await level(p, 2); await p.locator('#bRun').click(); await p.waitForSelector('#card .row'); await p.waitForTimeout(700); await shot(p, '5-fell'); }, progress(1));
    await run(async (p) => { await level(p, 2); for (let i = 0; i < 2; i++) { await p.locator('#bRun').click(); await p.waitForSelector('#card .row'); await p.waitForTimeout(700); if (!i) await p.locator('#card .cta').click(); } await p.locator('#card .cta').click(); await p.waitForTimeout(500); await shot(p, '5b-chip-helps'); await p.evaluate(() => { document.getElementById('bHome').click(); document.getElementById('bBook').click(); document.querySelectorAll('.tabs button')[2].click(); }); await p.waitForTimeout(400); await shot(p, '7c-chip-tips'); }, progress(1));
    await run(async (p) => { await level(p, 8); await p.locator('#bRun').click(); await p.waitForSelector('#card .stars', { timeout: 30000 }); await p.waitForTimeout(2400); await shot(p, '6-result'); }, plan(8));
    await run(async (p) => { await level(p, 4); await p.locator('#bRun').click(); await p.waitForTimeout(2900); await shot(p, '4b-crossing-en'); }, plan(4), 'en');
}));
await browser.close(); server.close();
if (errors.length) { console.error(errors); process.exit(1); }
console.log('shots done');
