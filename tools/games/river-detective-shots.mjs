// Ảnh Chip Thám Tử Qua Sông: màn đầu, ba chương, đò của ngày, quá tải, màn kết, thách bạn, sổ tay; điện thoại và máy tính.
//   node tools/games/river-detective-shots.mjs [thư mục]   (không cần chạy server Next)
import http from 'node:http';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';

const OUT = process.argv[2] || 'docs/nghiep-vu/anh/river-detective';
mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const server = http.createServer((q, r) => { const f = path.join('public', new URL(q.url, 'http://x').pathname); if (!existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); }).listen(0);
const base = `http://localhost:${server.address().port}/g/river-detective/index.html`, browser = await chromium.launch(), errors = [];
/** Taps the next group of the shortest way aboard; rows it across unless told to stay. */
async function trips(p, n, stay) { for (let k = 0; k < n; k++) { const m = await p.evaluate(() => { const s = RiverNow.state(); return RiverCore.solve(s.p, s.far, s.side).path[0]; }); for (let i = 0; i < 6; i++) if (m >> i & 1) await p.locator(`[data-n="${i + 1}"]`).click(); if (!stay || k < n - 1) { await p.locator('#hull').click(); await p.waitForTimeout(1250); } } }

await Promise.all([['390x844', { width: 390, height: 844 }], ['1440x900', { width: 1440, height: 900 }]].flatMap(([name, viewport]) => {
    const phone = viewport.width < 900;
    async function page(lang = 'vi', fresh = false) {
        const ctx = await browser.newContext({ viewport, deviceScaleFactor: phone ? 2 : 1.25, isMobile: phone, hasTouch: phone, locale: lang === 'vi' ? 'vi-VN' : 'en-US' }), p = await ctx.newPage();
        p.on('pageerror', (e) => errors.push(e.message));
        if (!fresh) await p.addInitScript(() => localStorage.setItem('g9k_river_detective_v1', JSON.stringify({ stars: { kg: [3, 3, 2, 3, 3, 1], guard: [3, 3, 2], lamp: [3, 2] }, plays: 14 })));
        await p.goto(base); await p.waitForTimeout(700); return p;
    }
    const shot = async (p, n) => sharp(await p.screenshot()).webp({ quality: 76 }).toFile(`${OUT}/${n}-${name}.webp`), go = (p, type, n) => p.evaluate(([type, n]) => RiverNow.play({ type, n }), [type, n]);
    const run = async (fn, ...a) => { const p = await page(...a); await fn(p); await p.context().close(); };
    return [
        run(async (p) => { await shot(p, '1-start-vi'); await p.locator('.chap').first().click(); await p.waitForTimeout(500); await shot(p, '1b-levels'); }), run((p) => shot(p, '1-start-en'), 'en'),
        run(async (p) => { await p.click('.cta'); await p.waitForTimeout(700); await shot(p, '2-first-minute'); }, 'vi', true),
        run(async (p) => { await go(p, 'kg', 7); await trips(p, 4, true); await p.waitForTimeout(500); await shot(p, '3-weight-8'); await go(p, 'kg', 11); await p.locator('[data-n="1"]').click(); await p.locator('[data-n="2"]').click(); await p.waitForTimeout(500); await shot(p, '3b-too-heavy'); }),
        run(async (p) => { await go(p, 'guard', 1); await p.waitForTimeout(500); await shot(p, '4a-goat-is-scared'); await trips(p, 2, true); await p.waitForTimeout(500); await shot(p, '4-wolf-goat-cabbage'); await go(p, 'guard', 6); await trips(p, 3, true); await p.waitForTimeout(500); await shot(p, '4b-guard-7'); }),
        run(async (p) => { await go(p, 'lamp', 4); await trips(p, 3, true); await p.waitForTimeout(500); await shot(p, '5-night-bridge'); }),
        run(async (p) => { await p.evaluate(() => RiverNow.play({ type: 'day', n: 20810 })); await trips(p, 2, true); await p.waitForTimeout(500); await shot(p, '6-ferry-of-the-day'); }),
        run(async (p) => { await go(p, 'kg', 3); await trips(p, 9); await p.waitForTimeout(1500); await shot(p, '7-result'); await p.locator('.two .plain').nth(0).click(); await p.waitForTimeout(500); await shot(p, '8-challenge'); await p.locator('.head .round').click(); await p.locator('.two .plain').nth(1).click(); await p.waitForTimeout(500); await shot(p, '9-notebook'); }),
    ];
}));
await browser.close(); server.close();
if (errors.length) { console.error(errors); process.exit(1); }
console.log('shots done');
