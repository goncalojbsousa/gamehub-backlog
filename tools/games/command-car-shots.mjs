// Ảnh Chip Ra Lệnh: màn chờ, lượt đầu, đang chạy, đụng đá, hàm, việc của ngày, kết thúc, sổ; điện thoại và máy tính.
//   node tools/games/command-car-shots.mjs [thư mục]   (không cần chạy server Next)
import http from 'node:http';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';

const OUT = process.argv[2] || 'docs/nghiep-vu/anh/command-car'; mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => { const f = path.join('public', new URL(q.url, 'http://x').pathname); if (!existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); }).listen(0);
const base = `http://localhost:${server.address().port}/g/command-car/index.html`, browser = await chromium.launch(), errors = [];

await Promise.all([['390x844', { width: 390, height: 844 }], ['1440x900', { width: 1440, height: 900 }]].flatMap(([size, viewport]) => {
    const phone = viewport.width < 900;
    async function page(lang = 'vi', fresh = false) {
        const ctx = await browser.newContext({ viewport, deviceScaleFactor: phone ? 2 : 1.25, isMobile: phone, hasTouch: phone, locale: lang === 'vi' ? 'vi-VN' : 'en-US' }), p = await ctx.newPage(); p.on('pageerror', (e) => errors.push(e.message));
        if (!fresh) await p.addInitScript(() => localStorage.setItem('g9k_command_car_v1', JSON.stringify({ v: 1, s: Object.fromEntries(['0.0', '0.1', '0.2', '0.3', '0.4', '0.5', '0.6', '1.0', '1.1', '1.2'].map((k, i) => [k, [i % 4 === 2 ? 2 : 3, 5]])), p: 14 })));
        await p.goto(base); await p.waitForTimeout(700); return p;
    }
    const shot = async (p, n) => sharp(await p.screenshot()).webp({ quality: 78 }).toFile(`${OUT}/${n}-${size}.webp`), open = (p, r, t) => p.evaluate(([r, t]) => CarNow.open(r, t), [r, t]);
    const run = async (fn, ...a) => { const p = await page(...a); await fn(p); await p.context().close(); };
    return [
        run(async (p) => { await p.waitForTimeout(500); await shot(p, '1-start'); await p.locator('.place').nth(1).click(); await p.waitForTimeout(400); await shot(p, '1b-levels'); }), run((p) => shot(p, '1c-start-en'), 'en'),
        run(async (p) => { await p.click('.cta'); await p.waitForTimeout(1600); await shot(p, '2-first-minute'); }, 'vi', true),
        run(async (p) => { await open(p, { c: 1, i: 6 }, '3(2(LFL)FF)'); await p.waitForTimeout(400); await p.click('#bRun'); await p.waitForTimeout(6600); await shot(p, '3-loops-running'); }),
        run(async (p) => { await open(p, { c: 1, i: 1 }, '3(FFRL)'); await p.waitForTimeout(400); await p.click('#bRun'); await p.waitForTimeout(1900); await shot(p, '4-bump'); }),
        run(async (p) => { await open(p, { c: 2, i: 1 }, 'u(Fi.o(R))'); await p.waitForTimeout(400); await p.click('#bRun'); await p.waitForTimeout(5200); await shot(p, '5-conditions'); }),
        run(async (p) => { await open(p, { c: 3, i: 6 }, '3(FLAR)A|L3(F)'); await p.waitForTimeout(400); await p.click('#bRun'); await p.waitForTimeout(4300); await shot(p, '6-functions'); }),
        run(async (p) => { await open(p, { day: 20810 }, ''); await p.waitForTimeout(500); await shot(p, '7-job-of-the-day'); }),
        run(async (p) => { await open(p, { c: 1, i: 2 }, '3(FFR)'); await p.waitForTimeout(400); await p.click('#bRun'); await p.waitForSelector('.stars', { timeout: 15000 }); await p.locator('summary').click(); await p.waitForTimeout(700); await shot(p, '8-result'); }),
        run(async (p) => { await p.locator('.two .plain').nth(1).click(); await p.waitForTimeout(400); await shot(p, '9-notebook'); }),
        run(async (p) => { await open(p, { c: 1, i: 1 }, '3(FFRL)'); for (let i = 0; i < 2; i++) { await p.click('#bRun'); await p.waitForFunction(() => !CarNow.running()); } await p.waitForTimeout(700); await shot(p, '10-chip-helps'); await p.click('.g9kh-say'); await p.waitForTimeout(400); await shot(p, '11-tips'); }),
        run(async (p) => { await p.click('#bHome'); await p.waitForTimeout(400); await shot(p, '12-options'); }),
    ];
}));
await browser.close(); server.close(); if (errors.length) { console.error(errors); process.exit(1); } console.log('shots done');
