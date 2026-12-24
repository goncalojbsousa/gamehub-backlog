// Ảnh Chip Thắp Sáng Thành Phố: màn đầu, màn dạy, lúc đặt, đêm sáng đèn, kết thúc, sổ học tập, thành phố lớn dần; điện thoại và máy tính.
//   node tools/games/light-city-shots.mjs [thư mục]   (không cần chạy server Next)
import http from 'node:http';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';

const OUT = process.argv[2] || 'docs/nghiep-vu/anh/light-city';
mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const server = http.createServer((q, r) => { const f = path.join('public', new URL(q.url, 'http://x').pathname); if (!existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); }).listen(0);
const base = `http://localhost:${server.address().port}/g/light-city/index.html`, browser = await chromium.launch(), errors = [];
/** Builds the answer of a city, without its last `less` lines. */
const build = (p, n, less = 0) => p.evaluate(([n, less]) => { LightNow.city(n); const s = LightNow.state(), l = LightCore.LEVELS[n]; for (const k in l.sol.put) LightCore.put(s, l.sol.put[k], k); l.sol.lines.slice(0, l.sol.lines.length - less).forEach((w) => LightCore.link(s, w[0], w[1])); LightNow.change(); }, [n, less]);

await Promise.all([['390x844', { width: 390, height: 844 }], ['1440x900', { width: 1440, height: 900 }]].map(async ([name, viewport]) => {
    const phone = viewport.width < 900;
    async function page(lang = 'vi', fresh = false) {
        const ctx = await browser.newContext({ viewport, deviceScaleFactor: phone ? 2 : 1.25, isMobile: phone, hasTouch: phone, locale: lang === 'vi' ? 'vi-VN' : 'en-US' }), p = await ctx.newPage(); p.on('pageerror', (e) => errors.push(e.message));
        if (!fresh) await p.addInitScript(() => localStorage.setItem('g9k_light_city_v1', JSON.stringify({ v: 1, stars: [3, 3, 2, 3, 3, 2, 3], best: [], town: { best: 9120, days: 8 }, met: { 'power-sun': 1, 'power-wind': 1, 'power-hydro': 1, 'power-battery': 1, 'evening-peak': 1, 'power-line': 1 }, plays: 14 })));
        await p.goto(base); await p.waitForTimeout(1200); return p;
    }
    const shot = async (p, n) => sharp(await p.screenshot()).webp({ quality: 78 }).toFile(`${OUT}/${n}-${name}.webp`), run = async (fn, ...a) => { const p = await page(...a); await fn(p); await p.context().close(); };
    await run(async (p) => { await shot(p, '1-start-vi'); await p.locator('.two .plain').first().click(); await p.waitForTimeout(500); await shot(p, '1b-cities'); });
    await run((p) => shot(p, '1-start-en'), 'en');
    await run(async (p) => { await p.locator('.cta').click(); await p.waitForTimeout(700); await p.evaluate(() => { LightCore.put(LightNow.state(), 'sun', 'p'); LightNow.change(); }); await p.waitForTimeout(1500); await shot(p, '2-first-minute'); }, 'vi', true);
    await run(async (p) => { await build(p, 8, 3); await p.evaluate(() => LightNow.peek(60)); await p.waitForTimeout(3600); await shot(p, '3-planning'); });
    await run(async (p) => { await build(p, 10); await p.waitForTimeout(3200); await shot(p, '4-day'); await p.locator('#bRun').click(); await p.evaluate(() => LightNow.skip(60)); await p.waitForTimeout(1400); await shot(p, '5-night'); await p.evaluate(() => LightNow.skip(96)); await p.waitForTimeout(3800); await shot(p, '6-result'); });
    await run(async (p) => { // Chip gợi ý ở lần kéo quá xa thứ hai, tab "Chip mách", màn tạm dừng
        await p.evaluate(() => { LightNow.city(3); LightCore.put(LightNow.state(), 'hydro', 'r'); LightNow.change(); }); await p.waitForTimeout(700); const [a, b] = await p.evaluate(() => ['r', 'b'].map((i) => LightNow.spot(i)));
        for (let i = 0; i < 2; i++) { await p.mouse.move(a.x, a.y); await p.mouse.down(); await p.mouse.move(b.x, b.y, { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(150); } await p.waitForTimeout(900); await shot(p, '10-chip-helps'); await p.locator('.g9kh-say').click(); await p.waitForTimeout(600); await shot(p, '11-tips'); await p.locator('.head .round').click(); await p.waitForTimeout(600); await shot(p, '12-paused');
    });
    await run(async (p) => { await p.evaluate(() => LightNow.book()); await p.waitForTimeout(700); await shot(p, '7-notebook'); });
    await run(async (p) => { await p.evaluate(() => { LightNow.town(); const s = LightNow.state(), use = s.places.find((q) => LightCore.isUse(q)); for (const q of s.places) for (const k of ['wind', 'sun', 'bat']) if (Math.hypot(q.x - use.x, q.y - use.y) < LightCore.REACH && LightCore.put(s, k, q.id)) LightCore.link(s, q.id, use.id); LightNow.change(); }); await p.waitForTimeout(3200); await shot(p, '8-growing-city'); await p.locator('#bRun').click(); await p.evaluate(() => LightNow.skip(96)); await p.waitForTimeout(900); await shot(p, '9-evening'); });
}));
await browser.close(); server.close();
if (errors.length) { console.error(errors); process.exit(1); }
console.log('shots done');
