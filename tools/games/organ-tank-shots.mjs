// Ảnh Chip Và Xe Tăng Tí Hon: màn đầu, sáu cơ quan, cả đàn, tự vệ, hai người, sổ tay, màn kết; điện thoại và máy tính.
//   node tools/games/organ-tank-shots.mjs [thư mục]   (không cần chạy server Next)
import http from 'node:http';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { captain } from './organ-tank-sim.mjs';

const OUT = process.argv[2] || 'docs/nghiep-vu/anh/organ-tank';
mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const server = http.createServer((q, r) => { const f = path.join('public', new URL(q.url, 'http://x').pathname); if (!existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); }).listen(0);
const base = `http://localhost:${server.address().port}/g/organ-tank/index.html`;
const browser = await chromium.launch(), errors = [];
/** Runs the rules ahead with the machine player, then lets the page draw what is there. */
const ahead = (p, sec, organ, wave) => p.evaluate(([sec, organ, wave, code]) => {
    const s = OrganTankNow.state(), mem = [{}, {}], P = TankCore, captain = (0, eval)(`(${code})`);
    if (organ !== undefined) { while (s.organ < organ) { s.phase = 'clear'; P.next(s); s.cleared++; s.score += 1500; } OrganTankNow.dress(); } if (wave !== undefined) { s.wave = wave; s.rest = 0; }
    for (let i = 0; i < sec * 60 && s.phase === 'play'; i++) { const list = s.tanks.map((_, k) => P.bot(s, k, 0.6, mem[k])); if (s.rival) list.rival = captain(s, 0); P.step(s, 1 / 60, list); }
}, [sec, organ, wave, captain.toString()]);

await Promise.all([['390x844', { width: 390, height: 844 }], ['1440x900', { width: 1440, height: 900 }]].map(async ([name, viewport]) => {
    const phone = viewport.width < 900;
    async function page(lang = 'vi', fresh = false) {
        const ctx = await browser.newContext({ viewport, deviceScaleFactor: phone ? 2 : 1.25, isMobile: phone, hasTouch: phone, locale: lang === 'vi' ? 'vi-VN' : 'en-US' }), p = await ctx.newPage();
        p.on('pageerror', (e) => errors.push(e.message));
        if (!fresh) await p.addInitScript(() => localStorage.setItem('g9k_organ_tank_v1', JSON.stringify({ far: 5, best: 6400, plays: 9, met: { pneumo: 1, flu: 1, hpylori: 1, ecoli: 1 } })));
        await p.goto(base); await p.evaluate(() => { window.P = TankCore; }); await p.waitForTimeout(900); return p;
    }
    const shot = async (p, n) => sharp(await p.screenshot()).webp({ quality: 78 }).toFile(`${OUT}/${n}-${name}.webp`);
    await Promise.all([
        (async () => { const p = await page('vi', true); await p.click('.cta'); await p.waitForTimeout(1300); await shot(p, '2-first-minute'); await p.context().close(); })(),
        (async () => { for (const lang of ['vi', 'en']) { const p = await page(lang); await shot(p, `1-start-${lang}`); await p.context().close(); } })(),
        (async () => { const p = await page(); await p.click('.cta'); for (const [i, sec] of [13, 12, 12, 12, 13, 12].entries()) { await ahead(p, sec, i, 1); await p.waitForTimeout(1300); await shot(p, `3-play-${['lungs', 'stomach', 'kidneys', 'liver', 'heart', 'brain'][i]}`); } await p.context().close(); })(),
        (async () => { const p = await page(); await p.click('.cta'); await ahead(p, 13, 0, 3); await p.waitForTimeout(300); await shot(p, '4-crowd'); await p.evaluate(() => { OrganTankNow.state().charge = 14; }); await p.keyboard.press('q'); await p.waitForTimeout(450); await shot(p, '4b-organ-defends'); await p.click('#bPause'); await p.waitForTimeout(300); await p.locator('.plain').nth(1).click(); await p.waitForTimeout(1500); await shot(p, '7-result'); await p.context().close(); })(),
        (async () => { const p = await page(); await p.locator('.plain').nth(0).click(); await p.click('.cta'); await ahead(p, 16, undefined, 1); await p.waitForTimeout(400); await shot(p, '5-two-together'); await p.context().close(); })(),
        (async () => { const p = await page(); await p.locator('.plain').nth(1).click(); await p.waitForTimeout(400); await shot(p, '6a-duel-how'); await p.click('.cta'); await ahead(p, 3.4); await p.waitForTimeout(200); await shot(p, '6b-duel'); await p.context().close(); })(),
        (async () => { const p = await page(); await p.locator('.plain').nth(2).click(); await p.waitForTimeout(500); await shot(p, '8-notebook'); await p.context().close(); })(),
    ]);
}));
await browser.close(); server.close();
if (errors.length) { console.error(errors); process.exit(1); }
console.log('shots done');
