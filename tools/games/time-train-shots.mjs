// Ảnh Đoàn Tàu Thời Gian: màn chờ, phút đầu, đang chơi, lệch toa, đường dài, hai người, màn kết, các ga, sổ, Chip gợi ý, chạy tiếp, chơi lại từ đầu; điện thoại và máy tính.
//   node tools/games/time-train-shots.mjs [thư mục]   (không cần chạy server Next)
import http from 'node:http';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';

const OUT = process.argv[2] || 'docs/nghiep-vu/anh/time-train';
mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const server = http.createServer((q, r) => { const f = path.join('public', new URL(q.url, 'http://x').pathname); if (!existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); }).listen(0);
const base = `http://localhost:${server.address().port}/g/time-train/index.html`, browser = await chromium.launch(), errors = [];
/** Puts the waiting wagon in: in its place, or in a wrong one. */
async function put(p, right = true) { await p.waitForSelector('.gap'); const i = await p.evaluate((right) => { const g = TrainNow.state(), ok = TrainCore.placesOf(g.train, g.cur); return right ? ok[0] : [...Array(g.train.length + 1).keys()].find((k) => !ok.includes(k)); }, right); await p.locator('.gap').nth(i).click(); await p.waitForSelector('#bNext'); }
async function ride(p, n, slips = []) { for (let i = 0; i < n; i++) { await put(p, !slips.includes(i)); await p.click('#bNext'); } }

await Promise.all([['390x844', { width: 390, height: 844 }], ['1440x900', { width: 1440, height: 900 }]].map(async ([name, viewport]) => {
    const phone = viewport.width < 900;
    const page = async (lang = 'vi', fresh = false) => {
        const ctx = await browser.newContext({ viewport, deviceScaleFactor: phone ? 2 : 1.25, isMobile: phone, hasTouch: phone, locale: lang === 'vi' ? 'vi-VN' : 'en-US' }), p = await ctx.newPage();
        p.on('pageerror', (e) => errors.push(e.message));
        if (!fresh) await p.addInitScript(() => localStorage.getItem('g9k_time_train_v1') || localStorage.setItem('g9k_time_train_v1', JSON.stringify({ v: 1, stars: { sci: [3, 3, 2], world: [3, 2], vn: [3] }, long: 3480, plays: 12, met: ['paper', 'printing', 'jupiter-moons', 'balloon', 'battery', 'first-railway', 'x-ray', 'airplane', 'dna', 'moon-landing', 'thang-long', 'ho-citadel', 'long-bien-bridge', 'eiffel-tower'] })));
        await p.goto(base); await p.waitForTimeout(1900); return p;
    };
    const shot = async (p, n) => sharp(await p.screenshot()).webp({ quality: 78 }).toFile(`${OUT}/${n}-${name}.webp`), play = (p, ref, seed) => p.evaluate(([ref, seed]) => TrainNow.play(ref, seed), [ref, seed]);
    const run = async (fn, ...a) => { const p = await page(...a); await fn(p); await p.context().close(); };
    await Promise.all([
        run((p) => shot(p, '1-start-vi')), run((p) => shot(p, '1-start-en'), 'en'),
        run(async (p) => { await p.click('.cta'); await p.waitForSelector('.gap'); await p.waitForTimeout(1500); await shot(p, '2-first-minute'); }, 'vi', true),
        run(async (p) => { await play(p, { mode: 'level', route: 'vn', n: 5 }); await ride(p, 6); await p.waitForSelector('.gap'); await p.waitForTimeout(700); await shot(p, '3-playing'); await put(p, false); await p.waitForTimeout(500); await shot(p, '4-slipped'); await p.click('#bNext'); await p.waitForSelector('.sheet.end'); await p.waitForTimeout(1500); await shot(p, '5-result'); }),
        run(async (p) => { await play(p, { mode: 'long' }, 12); await ride(p, 9, [2]); await put(p); await p.waitForTimeout(500); await shot(p, '6-long-haul'); }),
        run(async (p) => { await play(p, { mode: 'two' }, 9); await ride(p, 4, [1]); await p.waitForSelector('.gap'); await p.waitForTimeout(500); await shot(p, '7-two-players'); }),
        run(async (p) => { await play(p, { mode: 'day', n: 20810 }); await ride(p, 7, [4]); await p.waitForSelector('.sheet.end'); await p.waitForTimeout(3600); await shot(p, '8-trip-of-the-day'); }),
        run(async (p) => { await p.evaluate(() => TrainNow.stations('sci')); await p.waitForTimeout(500); await shot(p, '9-stations'); await p.evaluate(() => TrainNow.book('sci')); await p.waitForTimeout(500); await shot(p, '10-notebook'); }),
        run(async (p) => { await play(p, { mode: 'level', route: 'vn', n: 5 }); await put(p); await p.click('#bNext'); for (let i = 0; i < 4 && !(await p.locator('.g9kh').count()); i++) { if (i) await p.click('#bNext'); await put(p, false); await p.waitForTimeout(900); } await shot(p, '11-chip-helps'); await p.click('.g9kh-say'); await p.waitForTimeout(500); await shot(p, '12-chip-tips'); }),
        run(async (p) => { await play(p, { mode: 'long' }, 12); await ride(p, 4); await p.waitForSelector('.gap'); await p.reload(); await p.waitForSelector('.gap'); await p.waitForTimeout(700); await shot(p, '13-back-on-the-trip'); await p.click('#bHome'); await p.waitForTimeout(1900); await shot(p, '14-keep-going'); await p.click('#bOptions'); await p.waitForTimeout(500); await shot(p, '15-options'); await p.click('.b-restart'); await p.waitForTimeout(500); await shot(p, '16-start-over'); }),
    ]);
}));
await browser.close(); server.close();
if (errors.length) { console.error(errors); process.exit(1); }
console.log('shots done');
