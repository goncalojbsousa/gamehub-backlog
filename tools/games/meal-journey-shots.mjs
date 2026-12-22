// Ảnh Chip Du Lịch Trong Bụng: phút đầu, giữa game và các màn đứng yên, ở điện thoại và máy tính.
//   node tools/games/meal-journey-shots.mjs [thư mục]   (không cần chạy server Next; LOCALE=en-US cho bản tiếng Anh)
import http from 'node:http';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { playMeal } from './meal-journey-sim.mjs';

const P = createRequire(import.meta.url)('../../public/g/meal-journey/core.js');
const OUT = process.argv[2] || 'docs/nghiep-vu/anh/meal-journey', LOCALE = process.env.LOCALE || 'vi-VN', LANG = LOCALE.slice(0, 2);
mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png' };
const server = http.createServer((q, r) => { const f = path.join('public', new URL(q.url, 'http://x').pathname); if (!existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); }).listen(0);
const base = `http://localhost:${server.address().port}/g/meal-journey/index.html`;
const mid = P.fresh(); playMeal(mid, 520);
const late = P.fresh(); Object.assign(late, { recipes: 22, meals: 6, best: 30, bestBy: { home: 30, pho: 30, bread: 27, sticky: 30 } }); P.start(late, 'tet'); playMeal(late, 420);
const browser = await chromium.launch(), errors = [];
await Promise.all([['390x844', { width: 390, height: 844 }], ['1440x900', { width: 1440, height: 900 }]].map(async ([name, viewport]) => {
    const phone = viewport.width < 900;
    const page = async (state) => {
        const ctx = await browser.newContext({ viewport, deviceScaleFactor: phone ? 2 : 1.5, isMobile: phone, hasTouch: phone, locale: LOCALE }), p = await ctx.newPage(); p.on('pageerror', (e) => errors.push(e.message));
        if (state) await p.addInitScript((s) => { if (!localStorage.getItem('g9k_meal_journey_v1')) { const o = JSON.parse(s); o.at = Date.now(); localStorage.setItem('g9k_meal_journey_v1', JSON.stringify(o)); } }, P.save(state, 0));
        await p.goto(base); await p.waitForTimeout(500); return p;
    };
    const shot = async (p, n) => sharp(await p.screenshot()).webp({ quality: 80 }).toFile(`${OUT}/${n}-${LANG}-${name}.webp`);
    let p = await page(); await p.locator('.dish').first().click(); await p.waitForTimeout(1500); await p.locator('.dish').nth(2).click(); await p.waitForTimeout(3600); await shot(p, '1-first-minute');
    p = await page(mid); await p.locator('.dish').nth(1).click(); await p.waitForTimeout(1500); for (const d of await p.locator('.dose.lit').all()) await d.click({ timeout: 500 }).catch(() => {}); await p.waitForTimeout(250); await shot(p, '2-mid-game');
    await p.click('.t-lab'); await p.locator('.slide input').first().fill('2'); await p.waitForTimeout(300); await shot(p, '3-experiments');
    await p.click('#bRuler'); await p.waitForTimeout(500); await shot(p, '4-stretched'); await p.click('.sheet .cta');
    p = await page(late); await p.waitForTimeout(1200); await shot(p, '5-late-game'); await p.click('#bPause'); await p.waitForTimeout(400); await shot(p, '6-pause'); await p.click('.sheet .plain'); await p.waitForTimeout(400); await shot(p, '7-notebook'); await p.click('.k-past'); await p.waitForTimeout(400); await shot(p, '8-history'); await p.click('.sheet .cta');
    await p.click('.t-next'); await p.waitForTimeout(300); await shot(p, '9-next-meal'); await p.click('#gGo'); await p.waitForTimeout(1600); await shot(p, '10-result');
}));
await browser.close(); server.close(); if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
