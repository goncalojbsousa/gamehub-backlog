// Chụp ảnh Chip Nối Đường Thần Kinh ở điện thoại và máy tính, tiếng Việt và tiếng Anh.
//   node tools/games/nerve-path-shots.mjs [thư mục]
import { createServer } from 'node:http';
import { mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';
const N = createRequire(import.meta.url)('../../public/g/nerve-path/core.js');
const out = process.argv[2] || 'docs/nghiep-vu/anh/nerve-path'; mkdirSync(out, { recursive: true });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const server = createServer((q, r) => { try { const f = path.join('public', path.normalize(new URL(q.url, 'http://x').pathname)); r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); } catch { r.writeHead(404); r.end(); } }).listen(0);
const base = `http://localhost:${server.address().port}/g/nerve-path/index.html`;
const browser = await chromium.launch(), errors = [];
const mid = { ...N.fresh(), day: 1, got: [3, 3, 2, 3, 0, 0, 0, 0, 0, 0], best: [30, 0, 0], turns: [1, 0, 0], learned: Object.fromEntries(['pupil', 'hot', 'knee', 'blink', 'music', 'ouch', 'touch', 'gaze', 'call', 'redlight', 'step'].map((k) => [k, '2026-12-22'])) };

async function solve(page, wrap = true, upTo = 99) { // draws the known answer with the mouse, like a player
    const s = await page.evaluate(() => JSON.parse(localStorage.getItem('g9k_nerve_path_v1') || 'null')), day = s?.day ?? 0, i = Number((await page.textContent('#heading')).split('.')[0]) - 1, b = N.board(day, i, (s?.turn ?? 0) % 2 === 1);
    const box = await page.locator('#board').boundingBox(), size = (box.width - 12) / N.W, at = (c) => { const [x, y] = N.xy(c); return [box.x + 6 + (x + .5) * size, box.y + 6 + (y + .5) * size]; };
    for (const [k, l] of b.legs.entries()) { if (k >= upTo) return; await page.mouse.move(...at(b.at[l.from])); await page.mouse.down(); for (const c of [...b.answer[k], b.at[l.to]]) await page.mouse.move(...at(c)); await page.mouse.up(); }
    if (wrap && b.sheaths) { await page.locator('.tool').nth(1).click(); for (const c of b.goodWrap) await page.mouse.click(...at(c)); }
}
async function snap(page, name) { const png = await page.screenshot(); await sharp(png).webp({ quality: 82 }).toFile(`${out}/${name}.webp`); }
const sizes = { phone: { width: 390, height: 844 }, desktop: { width: 1440, height: 900 } };
await Promise.all(Object.entries(sizes).flatMap(([size, viewport]) => ['vi', 'en'].map(async (lang) => {
    const open = async (save) => {
        const ctx = await browser.newContext({ viewport, deviceScaleFactor: size === 'phone' ? 2 : 1, locale: lang, hasTouch: size === 'phone' });
        if (save) await ctx.addInitScript((v) => localStorage.setItem('g9k_nerve_path_v1', v), JSON.stringify(save));
        const page = await ctx.newPage(); page.on('pageerror', (e) => errors.push(`${size}-${lang}: ${e.message}`)); await page.goto(base); await page.waitForTimeout(1500); return page;
    };
    const p = await open(), n = `${size}-${lang}`; await snap(p, `${n}-1-first-minute`);
    await solve(p); await p.click('#bSend'); await p.waitForSelector('#result:not([hidden])'); await p.waitForTimeout(900); await snap(p, `${n}-2-result`);
    await p.click('#result .main'); await p.waitForTimeout(500); await solve(p); await p.click('#bSend'); await p.waitForTimeout(1500); await snap(p, `${n}-3-signal`); await p.context().close();
    const q = await open(mid); await snap(q, `${n}-4-home`); await q.click('#bMain'); await q.waitForTimeout(4200); await solve(q, true); await q.waitForTimeout(400); await snap(q, `${n}-5-mid-game`); await q.click('#bHome');
    await q.click('#bLab'); await q.waitForTimeout(400); await snap(q, `${n}-6-lab`); await q.locator('.room').nth(4).click(); await q.waitForTimeout(500); await snap(q, `${n}-7-cochlea`); await q.context().close();
})));
await browser.close(); server.close(); console.log(errors.length ? errors.join('\n') : 'no page errors');
