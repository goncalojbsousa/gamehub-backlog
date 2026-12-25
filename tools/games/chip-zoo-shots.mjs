// Ảnh Tìm Chip trong vườn thú: màn đầu, năm khu, chạm nhầm, gợi ý, thấy Chip, kết quả, thách bạn, sổ loài; điện thoại và máy tính.
//   node tools/games/chip-zoo-shots.mjs [thư mục]   (không cần chạy server Next)
import http from 'node:http';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';

const OUT = process.argv[2] || 'docs/nghiep-vu/anh/chip-zoo';
mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => { const f = path.join('public', new URL(q.url, 'http://x').pathname); if (!existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); }).listen(0);
const base = `http://localhost:${server.address().port}/g/chip-zoo/index.html`, browser = await chromium.launch(), errors = [];
await Promise.all([['390x844', { width: 390, height: 844 }], ['1440x900', { width: 1440, height: 900 }]].map(async ([name, viewport]) => {
    const phone = viewport.width < 900;
    async function open(locale = 'vi-VN') { const ctx = await browser.newContext({ viewport, deviceScaleFactor: 2, isMobile: phone, hasTouch: phone, locale }), p = await ctx.newPage(); p.on('pageerror', (e) => errors.push(e.message)); await p.goto(base); await p.waitForFunction(() => window.ZooNow); await p.waitForTimeout(700); return p; }
    const shot = async (p, n) => sharp(await p.screenshot()).resize({ width: phone ? 780 : 1440 }).webp({ quality: 80 }).toFile(`${OUT}/${n}-${name}.webp`);
    const chip = (p) => p.evaluate(() => { const m = ZooNow.view.scene(), q = ZooNow.view.screen(m.chip.x, m.chip.y - 54); return q; });
    const found = async (p) => { const q = await chip(p); await p.mouse.click(q.x, q.y); await p.waitForSelector('#bNext'); await p.waitForTimeout(700); };
    await Promise.all([
        (async () => {
            const p = await open(); await shot(p, '1-home'); await p.evaluate(() => ZooNow.begin('tour', 21));
            for (let i = 0; i < 5; i++) { await p.waitForTimeout(500); await shot(p, `2-area-${i + 1}`); if (!i) { const v = p.viewportSize(); await p.mouse.click(v.width / 2, v.height / 2); await p.waitForTimeout(350); await shot(p, '3-wrong-tap'); await p.click('#bHint'); await p.waitForTimeout(500); await shot(p, '4-hint'); } await found(p); if (i < 2) await shot(p, `5-found-${i + 1}`); await p.click('#bNext'); }
            await p.waitForSelector('.b-dare'); await p.waitForTimeout(1200); await shot(p, '6-result'); await p.click('.b-dare'); await p.waitForTimeout(500); await shot(p, '7-challenge'); await p.click('.head .round'); await p.click('.b-book'); await p.waitForTimeout(500); await shot(p, '8-book'); await p.click('.kind:not(:disabled)'); await p.waitForTimeout(500); await shot(p, '9-animal'); await p.context().close();
        })(),
        (async () => { const p = await open('en-US'); await shot(p, '1b-home-en'); await p.evaluate(() => ZooNow.begin('tour', 5)); await p.waitForTimeout(400); await found(p); await shot(p, '5b-found-en'); await p.context().close(); })(),
    ]);
}));
await browser.close(); server.close();
if (errors.length) { console.error(errors); process.exit(1); }
console.log('shots done');
