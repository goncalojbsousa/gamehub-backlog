// Ảnh Chip Lai Giống Lúa: màn chờ, phút đầu, chọn bố mẹ, tám cây con, mùa ngập, mùa mặn và hạn, thu hoạch, Chip gợi ý, kết quả, sổ; điện thoại và máy tính.
//   node tools/games/rice-breeder-shots.mjs [thư mục]   (không cần chạy server Next)
import http from 'node:http';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';

const OUT = process.argv[2] || 'docs/nghiep-vu/anh/rice-breeder'; mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const server = http.createServer((q, r) => { const f = path.join('public', new URL(q.url, 'http://x').pathname); if (!existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); }).listen(0);
const base = `http://localhost:${server.address().port}/g/rice-breeder/index.html`, browser = await chromium.launch(), errors = [];
await Promise.all([['390x844', { width: 390, height: 844 }], ['1440x900', { width: 1440, height: 900 }]].map(async ([name, viewport]) => {
    const phone = viewport.width < 900;
    async function page(lang = 'vi') { const ctx = await browser.newContext({ viewport, deviceScaleFactor: phone ? 2 : 1.25, isMobile: phone, hasTouch: phone, locale: lang === 'vi' ? 'vi-VN' : 'en-US' }), p = await ctx.newPage(); p.setDefaultTimeout(12000); p.on('pageerror', (e) => errors.push(e.message)); await p.goto(base); await p.waitForTimeout(800); return p; }
    const shot = async (p, n) => sharp(await p.screenshot()).webp({ quality: 78 }).toFile(`${OUT}/${n}-${name}.webp`), done = (p) => p.waitForFunction(() => BreederNow.mode() === 'done');
    const best = (p) => p.evaluate(() => { const C = RiceBreeder; return BreederNow.state().pair.kids.map((d, i) => [C.base(d) + 14 * C.TRAIT.filter((t) => C.has(d, t)).length, i]).sort((a, b) => b[0] - a[0])[0][1]; });
    async function cross(p, a, b, n) { await p.locator('#bCross').click(); while (await p.locator('.slot .sack').count()) await p.locator('.slot .sack').first().click(); await p.locator(`.choose [data-line="${a}"]`).click(); await p.locator(`.choose [data-line="${b}"]`).click(); if (n === 1) { await p.waitForTimeout(400); await shot(p, '3-parents'); } await p.locator('#bMix').click(); if (await p.locator('#bRead').isEnabled()) await p.locator('#bRead').click(); await p.locator('.kid').nth(await best(p)).click(); if (n) { await p.waitForTimeout(400); await shot(p, n === 1 ? '4-young-plants' : '4b-two-traits'); } await p.locator('#bKeep').click(); }
    const best3 = (p) => p.evaluate(() => { const C = RiceBreeder, g = BreederNow.state(), w = C.now(g), used = new Set(); w.forEach((x, i) => { let m = [C.REST, -1, false]; for (const l of g.lines) if (l.many || !used.has(l.id)) for (const e of [false, true]) if (C.crop(l.dna, x, e) > m[0]) m = [C.crop(l.dna, x, e), l.id, e]; used.add(m[1]); C.put(g, i, m[1], m[2]); }); document.querySelector('.pick').click(); });
    await Promise.all([(async () => {
        const p = await page(); await shot(p, '1-home'); await p.locator('.menu .cta').click(); await p.waitForTimeout(500); await shot(p, '2-first-minute'); await p.locator('#bGo').click(); await done(p); await p.locator('#bGo').click();
        await cross(p, 0, 2, 1); await p.waitForTimeout(600); await p.locator('#bGo').click(); await p.waitForTimeout(1500); await shot(p, '5-under-water'); await done(p); await p.waitForTimeout(1000); await shot(p, '6-harvest'); await p.locator('#bGo').click();
        await cross(p, 0, 3); await best3(p); await p.locator('#bGo').click(); await p.waitForTimeout(1250); await shot(p, '7-flood-drought-salt'); await done(p); await p.locator('#bGo').click(); await cross(p, 5, 6, 2); await best3(p); await p.waitForTimeout(400); await shot(p, '8-middle');
        for (let s = 3; s < 8; s++) { await p.locator('#bGo').click(); await done(p); await p.locator('#bGo').click(); if (s < 7) { if (s < 6) await cross(p, s === 3 ? 7 : s + 4, s === 3 ? 0 : 1); await best3(p); } } await p.waitForSelector('.veil.end .sheet'); await p.waitForTimeout(3000); await shot(p, '9-result'); await p.locator('.sheet .two .plain').first().click(); await p.waitForTimeout(400); await shot(p, '10-notebook'); await p.context().close();
    })(), (async () => {
        const p = await page('en'); await p.locator('.menu .cta').click(); await p.waitForTimeout(400); await shot(p, '2b-first-minute-en'); for (let i = 0; i < 7 && !(await p.locator('.g9kh').count()); i++) { if (i) await p.locator('#bGo').click(); await p.locator('#bGo').click(); await done(p); await p.waitForTimeout(300); } await p.waitForTimeout(1200); await shot(p, '11-chip-helps-en'); await p.context().close();
    })()]);
}));
await browser.close(); server.close(); if (errors.length) { console.error(errors); process.exit(1); } console.log('shots done');
