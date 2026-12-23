// Ảnh chụp Chip Rung Chuông Đêm Đông cho tài liệu 105.
//   node tools/games/winter-bells-shots.mjs [thư mục]   (không cần chạy server Next)
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';

const OUT = process.argv[2] || 'docs/nghiep-vu/anh/winter-bells', TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = createServer((q, r) => { const f = join('public', normalize(decodeURIComponent(q.url.split('?')[0]))); if (!existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPE[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); });
await new Promise((ok) => server.listen(0, ok)); mkdirSync(OUT, { recursive: true });
const base = `http://localhost:${server.address().port}/g/winter-bells/index.html`, browser = await chromium.launch();
const SIZES = [[390, 844, true], [844, 390, true], [1440, 900, false]];
await Promise.all(SIZES.map(async ([width, height, phone]) => {
    const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: phone ? 2 : 1, hasTouch: phone, isMobile: phone, locale: 'vi-VN' }), p = await ctx.newPage(); p.on('pageerror', (e) => { throw e; });
    await p.addInitScript(() => { if (!localStorage.getItem('g9k_winter_bells_v1')) localStorage.setItem('g9k_winter_bells_v1', JSON.stringify({ stars: { star: 3, joy: 2, fir: 1 }, seen: 9, song: 'sleigh', level: 'medium' })); });
    const shot = async (name) => sharp(await p.screenshot()).webp({ quality: 80 }).toFile(`${OUT}/${name}-${width}x${height}.webp`);
    /** Plays on by itself to a share of the song, then stops just before a note so the picture shows one coming. */
    const to = async (part, pair) => { await p.evaluate((part) => { const s = () => WinterBellsNow.state(); while (s().playing && s().now < s().chart.end * part) WinterBellsNow.auto(200); }, part); await p.waitForTimeout(700); await p.waitForFunction((pair) => { const s = WinterBellsNow.state(), n = s.round.due.find((x) => !x.got && x.t > s.now && (!pair || x.pair)); return n && n.t - s.now < 420; }, pair, { timeout: 12000 }).catch(() => {}); };
    await p.goto(base); await p.waitForTimeout(700); await shot('1-songs'); await p.locator('.cta').click(); await to(0.5); await shot('2-one-player');
    await p.evaluate(() => WinterBellsNow.auto(120000)); await p.waitForTimeout(3600); await shot('3-result'); await p.locator('.homeB').click(); await p.locator('.twoB').click(); await p.locator('.songs button').nth(0).click(); await p.locator('.cta').click(); await to(0.72, true); await shot('4-two-players');
    await p.locator('#bPause').click(); await p.locator('.stopB').click(); await p.locator('.homeB').click(); await p.locator('.bookB').click(); await p.waitForTimeout(400); await shot('5-notebook'); await ctx.close();
}));
await browser.close(); server.close(); console.log('shots done');
