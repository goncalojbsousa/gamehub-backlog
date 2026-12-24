// Ảnh Chip Phóng Tàu: màn đầu, đang ngắm, đang bay, đốt động cơ, bay hỏng, kết thúc, danh sách, sổ bay, hai người; điện thoại và máy tính.
//   node tools/games/orbit-launch-shots.mjs [thư mục] [390x844 | 1440x900]   (không cần chạy server Next)
import http from 'node:http';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';

const ONLY = process.argv[3], OUT = process.argv[2] || 'docs/nghiep-vu/anh/orbit-launch';
mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const server = http.createServer((q, r) => { const f = path.join('public', new URL(q.url, 'http://x').pathname); if (!existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); }).listen(0);
const base = `http://localhost:${server.address().port}/g/orbit-launch/index.html`, browser = await chromium.launch(), errors = [];
/** Flies Chip's own way until `until(state)` says stop. */
async function fly(p, until) {
    await p.evaluate(() => { const l = OrbitNow.state().level; OrbitNow.exact(l.sol[0], l.sol[1]); }); await p.locator('#bGo').click();
    await p.evaluate(() => { const l = OrbitNow.state().level, tick = () => { const s = OrbitNow.state(); if (!s || !s.s || s.mode !== 'fly') return OrbitNow.hold(false); OrbitNow.hold(l.sol.length > 2 && s.s.t >= l.sol[2] && s.s.t < l.sol[3]); requestAnimationFrame(tick); }; tick(); });
    await p.waitForFunction(until, null, { timeout: 25000, polling: 30 });
}
for (const [name, viewport] of [['390x844', { width: 390, height: 844 }], ['1440x900', { width: 1440, height: 900 }]].filter(([n]) => !ONLY || n === ONLY)) {
    const phone = viewport.width < 900;
    async function page(lang = 'vi', fresh = false) {
        const ctx = await browser.newContext({ viewport, deviceScaleFactor: phone ? 2 : 1.5, isMobile: phone, hasTouch: phone, locale: lang === 'vi' ? 'vi-VN' : 'en-US' }), p = await ctx.newPage(); p.on('pageerror', (e) => errors.push(e.message));
        if (!fresh) await p.addInitScript(() => { localStorage.setItem('g9kc_notes_orbit-launch', JSON.stringify({ behind: 3, closer: 2, escape: 1 })); localStorage.setItem('g9k_save:/g/orbit-launch/index.html', JSON.stringify({ v: 1, best: Object.fromEntries(['moon', 'mars', 'behind', 'home', 'mercury', 'bends', 'juno', 'pluto'].map((k, i) => [k, { used: 45, stars: [3, 3, 2, 3, 1, 2, 3, 2][i] }])), plays: 12, day: null })); });
        await p.goto(base); await p.waitForTimeout(900); return p;
    }
    const shot = async (p, n) => sharp(await p.screenshot()).webp({ quality: 78 }).toFile(`${OUT}/${n}-${name}.webp`), open = (p, n) => p.evaluate((n) => OrbitNow.open({ type: 'level', n }), n);
    const run = async (fn, ...a) => { const p = await page(...a); await fn(p); await p.context().close(); };
    await run((p) => shot(p, '1-start')); await run((p) => shot(p, '1-start-en'), 'en'); await run(async (p) => { await p.click('.cta'); await p.waitForTimeout(800); await shot(p, '2-first-minute'); }, 'vi', true);
    await run(async (p) => { await open(p, 11); await p.evaluate(() => { const l = OrbitNow.state().level; OrbitNow.exact(l.sol[0], l.sol[1]); }); await p.waitForTimeout(900); await shot(p, '3-aim'); await fly(p, () => OrbitNow.state().s?.news.length === 0 && OrbitNow.state().s?.t > 4.6); await shot(p, '3b-flight'); });
    await run(async (p) => { await open(p, 13); await fly(p, () => { const s = OrbitNow.state(), l = s.level; return s.s?.t >= l.sol[2] && s.s.burned > 0.4; }); await shot(p, '4-burn'); });
    await run(async (p) => { await open(p, 2); for (let i = 0; i < 2; i++) { await p.waitForFunction(() => OrbitNow.state().mode === 'aim', null, { timeout: 9000 }); await p.evaluate(() => OrbitNow.exact(90, 52)); await p.locator('#bGo').click(); await p.waitForFunction(() => OrbitNow.state().mode === 'bonk', null, { timeout: 15000 }); } await p.waitForTimeout(450); await shot(p, '5-chip-helps'); });
    await run(async (p) => { await open(p, 23); await fly(p, () => OrbitNow.state().s?.via.filter(Boolean).length >= 2); await p.waitForTimeout(260); await shot(p, '6-grand-tour'); await p.waitForSelector('.sheet .stats', { timeout: 25000 }); await p.waitForTimeout(900); await shot(p, '7-result'); });
    await run(async (p) => { await p.locator('.tile').nth(0).click(); await p.waitForTimeout(600); await shot(p, '8-missions'); await p.locator('.head .round').click(); await p.locator('.tile').nth(3).click(); await p.waitForTimeout(600); await shot(p, '9-logbook'); await p.locator('.tab').nth(1).click(); await p.waitForTimeout(500); await shot(p, '9b-chip-tips'); await p.locator('.tab').nth(2).click(); await p.waitForTimeout(500); await shot(p, '9c-simplified'); });
    await run(async (p) => { await p.locator('.tile').nth(2).click(); await p.locator('.cta').click(); await fly(p, () => OrbitNow.state().s?.t > 1.6); await p.waitForFunction(() => OrbitNow.state().duel.turn === 1 && OrbitNow.state().mode === 'aim', null, { timeout: 25000 }); await p.waitForTimeout(500); await shot(p, '10-two-players'); });
}
await browser.close(); server.close();
if (errors.length) { console.error(errors); process.exit(1); }
console.log('shots done');
