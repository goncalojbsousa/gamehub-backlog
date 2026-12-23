// Ảnh Chip Trồng Vườn Đậu lúc mới vào, giữa vụ và các màn chính, ở điện thoại và máy tính, tiếng Việt và tiếng Anh.
//   node tools/games/pea-garden-shots.mjs [thư mục]   (không cần chạy server Next; SCALE=1 để xem nhanh)
import http from 'node:http';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { playSeason, dice } from './pea-garden-sim.mjs';

const P = createRequire(import.meta.url)('../../public/g/pea-garden/core.js');
const OUT = process.argv[2] || 'docs/nghiep-vu/anh/pea-garden';
mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => { const f = path.join('public', new URL(q.url, 'http://x').pathname); if (!existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); }).listen(0);
const base = `http://localhost:${server.address().port}/g/pea-garden/index.html`;

/** A garden in the middle of season i, with several kinds of plants in its beds. */
function middle(i, task, plots) {
    const s = P.fresh(); s.best = { first: 30, seeds: 27, mystery: 24, linked: 21 }; P.start(s, i); const full = P.SEASONS[i].tasks; P.SEASONS[i].tasks = full.slice(0, task); playSeason(s, 1500, dice(5)); P.SEASONS[i].tasks = full;
    while (s.plots.length < plots) s.plots.push(null); s.plots = s.plots.map((_, k) => s.lines[k % s.lines.length].id); s.seeds = 940; return s;
}
const states = { first: middle(0, 10, 7), seeds: middle(1, 7, 7), mystery: middle(2, 6, 6), linked: middle(3, 3, 5), field: middle(4, 4, 6) };
const browser = await chromium.launch(), errors = [];
await Promise.all([['390x844', { width: 390, height: 844 }], ['1440x900', { width: 1440, height: 900 }]].flatMap((v) => [['vi', 'vi-VN'], ['en', 'en-US']].map((l) => [...v, ...l])).map(async ([name, viewport, lang, locale]) => {
    const phone = viewport.width < 900;
    async function page(state) {
        const ctx = await browser.newContext({ viewport, deviceScaleFactor: Number(process.env.SCALE || 2), isMobile: phone, hasTouch: phone, locale }), p = await ctx.newPage(); p.on('pageerror', (e) => errors.push(e.message));
        if (state) await p.addInitScript((s) => { const o = JSON.parse(s); o.at = Date.now(); if (!localStorage.getItem('g9k_pea_garden_v1')) localStorage.setItem('g9k_pea_garden_v1', JSON.stringify(o)); }, JSON.stringify(state));
        await p.goto(base); await p.waitForTimeout(1500); return p;
    }
    const shot = async (p, n) => sharp(await p.screenshot()).webp({ quality: 78 }).toFile(`${OUT}/${n}-${name}-${lang}.webp`);
    const spot = (p, i) => p.locator('.spot').nth(i).click();
    const start = (async () => {
        const p = await page(); await shot(p, '1-start'); for (let i = 0; i < 6; i++) await spot(p, i % 2); await p.waitForTimeout(250); await shot(p, '2-water');
        await p.click('.t-cross'); await spot(p, 0); await spot(p, 1); await p.waitForTimeout(300); await shot(p, '3-pick-parents'); await p.click('.page:visible .cta'); await p.waitForTimeout(400); await shot(p, '4-predict'); await p.locator('.opt').first().click(); await p.waitForSelector('.group'); await p.waitForTimeout(300); await shot(p, '5-first-young');
    })();
    const mid = (async () => {
        const p = await page(states.first); await shot(p, '6-middle'); if (lang === 'en') return;
        await p.click('#bBook'); await p.waitForTimeout(400); await shot(p, '12-notebook'); await p.click('.k-mendel'); await p.waitForTimeout(300); await shot(p, '12b-mendel');
    })();
    const more = lang === 'en' ? null : (async () => {
        let p = await page(states.seeds); await shot(p, '7-two-traits'); await p.click('.t-cross'); const k = states.seeds.plots.findIndex((id) => P.geno(P.lineOf(states.seeds, id).g) === '11'); await spot(p, k); await spot(p, k); await p.click('.page:visible .cta'); await p.waitForTimeout(300);
        if (await p.locator('.opt').count()) await p.locator('.opt').nth(1).click(); await p.waitForTimeout(1500); await shot(p, '8-sowing'); await p.waitForSelector('.group'); await p.waitForTimeout(200); await shot(p, '8b-count'); await p.click('.why'); await p.waitForTimeout(300); await shot(p, '9-punnett');
        await p.click('.sheet .cta'); await p.locator('.group .buy').nth(1).click(); await p.click('.test'); await p.locator('.few').scrollIntoViewIfNeeded(); await p.waitForTimeout(200); await shot(p, '10-test-young');
        p = await page(states.linked); await p.click('.t-cross'); const h = states.linked.plots.findIndex((id) => P.geno(P.lineOf(states.linked, id).g) === '11'), r = states.linked.plots.findIndex((id) => P.geno(P.lineOf(states.linked, id).g) === '00'); await spot(p, h); await spot(p, r); await p.waitForTimeout(200); await shot(p, '11-linked'); await p.click('.page:visible .cta'); await p.waitForTimeout(200); if (await p.locator('.opt').count()) await p.locator('.opt').first().click(); await p.waitForSelector('.why'); await p.click('.why'); await p.waitForTimeout(300); await shot(p, '11b-why-linked');
    })();
    const rest = lang === 'en' ? null : (async () => {
        let p = await page(states.field); await shot(p, '13-field-season'); await p.click('.r-field .buy'); await p.waitForTimeout(300); await shot(p, '13b-field');
        p = await page(states.mystery); await p.click('#taskGo'); await p.waitForTimeout(400); await shot(p, '14-translate'); await p.click('.sheet .round'); await p.click('.t-end'); await p.waitForTimeout(300); await p.click('.page:visible .cta'); await p.waitForTimeout(1500); await shot(p, '15-result');
    })();
    await Promise.all([start, mid, more, rest]);
}));
await browser.close(); server.close();
if (errors.length) throw new Error(errors.join('\n'));
console.log('ảnh ở', OUT);
