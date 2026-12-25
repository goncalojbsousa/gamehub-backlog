// Screens of Chip Tô Màu Giữ Bóng at the two sizes. node tools/games/chip-gloss-paint-shots.mjs <folder> [base address]
// Serves public/ by itself when no address is given.
import { createServer } from 'node:http';
import { mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const OUT = process.argv[2] ?? 'shots', TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
mkdirSync(OUT, { recursive: true });
const server = createServer((q, r) => { const f = path.join('public', path.normalize(new URL(q.url, 'http://x').pathname)); try { r.setHeader('content-type', TYPES[path.extname(f)] ?? 'application/octet-stream'); r.end(readFileSync(f)); } catch { r.statusCode = 404; r.end(); } });
let base = process.argv[3]; if (!base) { await new Promise((ok) => server.listen(0, '127.0.0.1', ok)); base = `http://127.0.0.1:${server.address().port}`; }
const browser = await chromium.launch();
await Promise.all([[390, 844], [1440, 900]].map(async ([width, height]) => {
    const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, locale: 'vi-VN', hasTouch: width < 600 }), page = await ctx.newPage(); page.on('pageerror', (e) => console.error(width, e.message));
    const shot = async (n) => { await page.waitForFunction(() => GlossNow.view.resting()); await page.waitForTimeout(900); await page.screenshot({ path: `${OUT}/${n}-${width}x${height}.png` }); };
    // Paints with the right tones, `wrong` of them two off.
    const fill = (wrong, upTo = 99) => page.evaluate(async ([wrong, upTo]) => { const s = GlossNow.state(), k = s.tones.length === 3 ? 'crate' : 'turtle', c = GlossCore.lights(k, s.sun); for (let i = 0; i < Math.min(c.length, upTo); i++) { let t = Math.round(c[i]); if (i < wrong) t = t > 1 ? t - 2 : t + 2; document.querySelectorAll('.tone')[t].click(); const p = GlossNow.view.spot(i), v = document.getElementById('view'); for (const type of ['pointerdown', 'pointerup']) v.dispatchEvent(new PointerEvent(type, { pointerId: 1, clientX: p.x, clientY: p.y, bubbles: true })); } }, [wrong, upTo]);
    await page.goto(`${base}/g/chip-gloss-paint/index.html`); await page.waitForSelector('#bStart'); await shot('1-home');
    await page.click('#bStart'); await shot('2-crate'); await fill(1); await page.click('#bSun'); await shot('3-crate-mend'); await fill(0); await page.click('#bSun'); await shot('4-crate-done');
    await page.evaluate(() => { Math.random = () => 0.72; }); await page.click('#bTurtle'); await shot('5-turtle'); await page.evaluate(() => document.querySelectorAll('.hue')[5].click()); await fill(0, 7);
    const p = await page.evaluate(() => GlossNow.view.spot(5)); await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.waitForTimeout(500); await page.waitForTimeout(500); await page.screenshot({ path: `${OUT}/6-peg-${width}x${height}.png` }); await page.mouse.up();
    await fill(3); await page.click('#bSun'); await page.waitForTimeout(2600); await shot('7-result');
    await page.click('#bMend'); await fill(0); await page.click('#bSun'); await page.evaluate(() => document.querySelectorAll('.hue')[6].click()); await page.waitForTimeout(2600); await shot('8-recolour');
}));
await browser.close(); server.close();
