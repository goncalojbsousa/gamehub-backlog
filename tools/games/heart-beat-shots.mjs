// Ảnh Chip Hoà Cùng Nhịp Đập: mới vào, giữa game, chuyến đi, sổ tay, màn kết; hai cỡ màn hình, hai ngôn ngữ.
//   node tools/games/heart-beat-shots.mjs [thư mục]   (không cần chạy server Next)
import http from 'node:http';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { playDay } from './heart-beat-sim.mjs';

const P = createRequire(import.meta.url)('../../public/g/heart-beat/core.js');
const OUT = process.argv[2] || 'docs/nghiep-vu/anh/heart-beat';
mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => { const f = path.join('public', new URL(q.url, 'http://x').pathname); if (!existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); });
await new Promise((ok) => server.listen(0, ok));
const base = `http://localhost:${server.address().port}/g/heart-beat/index.html`;

const mid = P.fresh(); playDay(mid, 200); P.setAct(mid, 0); P.setHr(mid, 80); P.setBr(mid, 16);
const late = P.fresh(); late.stamina = 14; P.start(late, 'bike'); playDay(late, 420); P.setAct(late, 2); P.setHr(late, 176); P.setBr(late, 50); late.tired = 0.3; late.old = 1;
const browser = await chromium.launch(), errors = [];
const jobs = [];
for (const [size, viewport] of [['390x844', { width: 390, height: 844 }], ['1440x900', { width: 1440, height: 900 }]]) for (const lang of ['vi', 'en']) jobs.push((async () => {
    const phone = viewport.width < 900;
    async function page(state) {
        const ctx = await browser.newContext({ viewport, deviceScaleFactor: 2, isMobile: phone, hasTouch: phone, locale: lang === 'vi' ? 'vi-VN' : 'en-US' }), p = await ctx.newPage();
        p.on('pageerror', (e) => errors.push(e.message));
        if (state) await p.addInitScript((s) => { const o = JSON.parse(s); o.at = Date.now(); localStorage.setItem('g9k_heart_beat_v1', JSON.stringify(o)); }, JSON.stringify(state));
        await p.goto(base); await p.waitForTimeout(1500); return p;
    }
    const shot = async (p, n) => sharp(await p.screenshot()).webp({ quality: 80 }).toFile(`${OUT}/${n}-${size}-${lang}.webp`);
    await Promise.all([
        (async () => { const p = await page(null); await shot(p, '1-start'); })(),
        (async () => { const p = await page(mid); await shot(p, '2-middle'); await p.click('.t-up'); await p.waitForTimeout(300); await shot(p, '3-upgrades'); await p.click('#bBook'); await p.waitForTimeout(500); await shot(p, '4-notebook'); })(),
        (async () => { const p = await page(late); await shot(p, '5-football'); await p.click('.t-day'); await p.click('.goTrip'); await p.waitForTimeout(500); for (const k of ['la', 'lv', 'organ']) { await p.click(`.p-${k}`); await p.waitForTimeout(1100); } await shot(p, '6-trip'); await p.click('.sheet .plain'); await p.click('.t-day'); await p.click('.page:not([hidden]) .cta'); await p.waitForTimeout(700); await shot(p, '7-day-end'); })(),
    ]);
})());
await Promise.all(jobs); await browser.close(); server.close();
if (errors.length) { console.error([...new Set(errors)].join('\n')); process.exit(1); }
console.log('shots done');
