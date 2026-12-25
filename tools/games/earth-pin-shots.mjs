// Ảnh Chip Thả Ghim Trái Đất: màn chờ, đang chơi, đáp án, đề hôm nay, kết thúc, sổ học tập, hai người; điện thoại và máy tính.
//   node tools/games/earth-pin-shots.mjs [thư mục]   (không cần chạy server Next)
import http from 'node:http';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';

const OUT = process.argv[2] || 'docs/nghiep-vu/anh/earth-pin'; mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.webp': 'image/webp' };
const server = http.createServer((q, r) => { const f = path.join('public', new URL(q.url, 'http://x').pathname); if (!existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); }).listen(0);
const url = `http://localhost:${server.address().port}/g/earth-pin/index.html`, browser = await chromium.launch(), errors = [];
const KEPT = { v: 1, plays: 9, best: { 'viet-nam': 4310, asia: 3120, africa: 4480, europe: 2950, 'north-america': 1700 }, seen: Object.fromEntries(['ha-long', 'tram-chim', 'fansipan', 'everest', 'fuji', 'gobi', 'sahara', 'madagascar', 'serengeti', 'alps', 'lapland', 'grand-canyon'].map((i) => [i, 800])), day: { n: 0, first: 0, best: 0, marks: [] } };
await Promise.all([['390x844', 390, 844], ['1440x900', 1440, 900]].flatMap(([name, width, height]) => {
    const run = async (fresh, fn, locale = 'vi-VN') => {
        const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: width < 900 ? 2 : 1.25, hasTouch: width < 900, locale }), p = await ctx.newPage(); p.on('pageerror', (e) => errors.push(e.message));
        if (!fresh) await p.addInitScript((k) => localStorage.setItem('g9k_earth_pin_v1', JSON.stringify(k)), KEPT); await p.goto(url); await p.waitForTimeout(1200);
        await fn(p, async (n, ms = 700) => { await p.waitForTimeout(ms); await sharp(await p.screenshot()).webp({ quality: 78 }).toFile(`${OUT}/${n}-${name}.webp`); }); await ctx.close();
    };
    const near = (p, dy, dx) => p.evaluate(([dy, dx]) => { const s = EarthNow.state(), a = EarthPlaces.PLACES[s.deck[s.i]].at; EarthNow.drop([a[0] + dy, a[1] + dx]); }, [dy, dx]);
    return [
        run(false, async (p, shot) => { await shot('1-start'); await p.locator('.trio .plain').nth(2).click(); await shot('7-notebook'); }), run(false, (p, shot) => shot('1b-start-en'), 'en-US'),
        run(true, async (p, shot) => { await p.click('.cta'); await shot('2-first-place'); await p.click('#bClue'); await near(p, -1.6, -0.8); await shot('2b-second-clue'); await p.click('#bGo'); await shot('3-answer', 2100); }),
        run(false, async (p, shot) => { await p.evaluate(() => EarthNow.play('journey', 'africa')); await shot('4-world'); await p.click('#bNext', { timeout: 1 }).catch(() => {}); for (const [i, [a, b]] of [[-3, 14], [6, -9], [1, 3], [-9, 12], [2, -1]].entries()) { await near(p, a, b); await p.click('#bGo'); if (i === 1) await shot('5-answer-far', 2100); else await p.waitForTimeout(500); await p.click('#bNext'); await p.waitForTimeout(200); } await shot('6-result', 1500); }),
        run(false, async (p, shot) => { await p.evaluate(() => EarthNow.play('journey', 'south-america')); for (let i = 0; i < 3; i++) { await near(p, 3, 4); await p.click('#bGo'); await p.click('#bNext'); } await p.evaluate(() => EarthNow.coach.step(31)); await shot('10-chip-helps', 1200); await p.click('.g9kh-say'); await shot('11-tips'); await p.click('.head .round'); await p.click('#bHome'); await shot('12-play-on'); await p.click('.b-restart'); await shot('13-start-over'); }),
        run(false, async (p, shot) => { await p.evaluate(() => EarthNow.play('two')); await near(p, 5, 9); await p.waitForTimeout(500); await p.click('#bGo'); await near(p, -7, -13); await shot('8-two-players'); await p.click('#bGo'); await shot('8b-two-players-answer', 2100); }),
    ];
}));
await browser.close(); server.close(); if (errors.length) { console.error(errors); process.exit(1); } console.log('shots done');
