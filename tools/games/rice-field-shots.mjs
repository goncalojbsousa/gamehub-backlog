// Ảnh Chip Chăm Ruộng Lúa ở điện thoại và máy tính, tiếng Việt và tiếng Anh.
//   node tools/games/rice-field-shots.mjs [thư mục]   (không cần chạy server Next)
import http from 'node:http';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { playCrop } from './rice-field-sim.mjs';

const R = createRequire(import.meta.url)('../../public/g/rice-field/core.js');
const OUT = process.argv[2] || 'docs/nghiep-vu/anh/rice-field';
mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => { const f = path.join('public', new URL(q.url, 'http://x').pathname); if (!existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); }).listen(0);
const base = `http://localhost:${server.address().port}/g/rice-field/index.html`;
const at = (sec, region = 'mekong', extra = {}) => { const s = R.fresh(); s.region = region; playCrop(s, sec); return Object.assign(s, extra); };
const mid = at(150), signs = at(110, 'red'), flower = at(330, 'terrace'), ripe = at(600, 'mekong');
signs.sign = 'N'; signs.min.N = 35; signs.level = 3; mid.sign = ''; flower.sign = ''; flower.level = 4; ripe.sign = ''; ripe.level = -4;
const browser = await chromium.launch(), errors = [];
const jobs = [['390x844', { width: 390, height: 844 }], ['1440x900', { width: 1440, height: 900 }]].flatMap((a) => [['vi', 'vi-VN'], ['en', 'en-US']].map((b) => [...a, ...b]));
const only = process.env.ONLY || ''; // e.g. ONLY=390x844-vi
await Promise.all(jobs.filter((j) => `${j[0]}-${j[2]}`.includes(only)).map(async ([size, viewport, lang, locale]) => {
    const phone = viewport.width < 900;
    const page = async (state) => {
        const ctx = await browser.newContext({ viewport, deviceScaleFactor: 2, isMobile: phone, hasTouch: phone, locale }), p = await ctx.newPage();
        p.setDefaultTimeout(8000); p.on('pageerror', (e) => errors.push(e.message));
        if (state) await p.addInitScript((s) => { const o = JSON.parse(s); o.at = Date.now(); localStorage.setItem('g9k_rice_field_v1', JSON.stringify(o)); }, JSON.stringify(state));
        await p.goto(base); await p.waitForTimeout(1600); return p;
    };
    const shot = async (p, n) => sharp(await p.screenshot()).webp({ quality: 78 }).toFile(`${OUT}/${n}-${lang}-${size}.webp`);
    let p = await page(); await shot(p, '1-start');
    const box = await p.locator('#field').boundingBox();
    for (let i = 0; i < 12; i++) await p.mouse.click(box.x + box.width / 2 + (i % 4) * 12 - 18, box.y + box.height * 0.5);
    await p.waitForTimeout(300); await shot(p, '1b-first-minute'); await p.context().close();
    p = await page(mid); await p.waitForTimeout(3500); await shot(p, '2-middle');
    if (lang === 'vi') {
        if (phone) { await p.click('.t-hormone'); await p.waitForTimeout(300); await shot(p, '2b-hormones'); } await p.click('.t-tools'); await p.waitForTimeout(300); await shot(p, '2c-tools'); await p.context().close();
        p = await page(signs); await shot(p, '3-leaf-sign'); await p.context().close();
        p = await page(flower); await p.waitForTimeout(3000); await shot(p, '4-flowering');
        for (const [i, id] of ['hair', 'stoma', 'vessel', 'flower'].entries()) { if (!i) await p.click('#bLens'); await p.locator('.segs button').nth(i).click(); if (id === 'flower') await p.click('.sheet .cta'); await p.waitForTimeout(1300); await shot(p, `5-lens-${id}`); }
        await p.context().close();
        p = await page(ripe); await p.waitForTimeout(3000); await shot(p, '6-ripe'); await p.click('#bPause'); await p.waitForTimeout(400); await shot(p, '7-pause'); await p.click('.sheet .plain'); await p.waitForTimeout(400); await shot(p, '7b-notebook'); await p.click('.k-history'); await p.waitForTimeout(400); await shot(p, '7c-history'); await p.click('.k-labs'); await p.waitForTimeout(400); await shot(p, '7d-try-it'); await p.keyboard.press('Escape');
        await p.click('.t-crop'); await p.click('#cropGo'); await p.waitForTimeout(2600); await shot(p, '8-harvest');
    }
    await p.context().close();
}));
await browser.close(); server.close();
if (errors.length) throw new Error([...new Set(errors)].join('\n'));
console.log('ảnh ở', OUT);
