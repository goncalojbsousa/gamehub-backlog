// Ảnh Chip Nối Mạch Carbon ở điện thoại và máy tính: phút đầu, bàn nối, giữa game, sổ, màn kết.
//   node tools/games/carbon-chain-shots.mjs [thư mục]   (LOCALE=en-US cho tiếng Anh; không cần chạy server Next)
import http from 'node:http';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { playBatch } from './carbon-chain-sim.mjs';

const P = createRequire(import.meta.url)('../../public/g/carbon-chain/core.js');
const OUT = process.argv[2] || 'docs/nghiep-vu/anh/carbon-chain', LOCALE = process.env.LOCALE || 'vi-VN', LANG = LOCALE.slice(0, 2);
mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => { const f = path.join('public', new URL(q.url, 'http://x').pathname); if (!existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); }).listen(0);
const base = `http://localhost:${server.address().port}/g/carbon-chain/index.html`;

const five = P.fresh(); playBatch(five, 200); five.mol = P.mol(P.substance('acetic').build.b, P.substance('acetic').build.g);
const late = P.fresh(); late.pellets = 40; late.batches = 6; late.best = 27; late.bestBy = { kitchen: 30, yard: 27, grove: 24 }; for (const s of P.SUBSTANCES.slice(0, 27)) late.book[s.id] = 1; for (const t of P.THING_IDS.slice(0, 11)) late.seenThing[t] = 1; P.start(late, 'village'); playBatch(late, 1500, () => {}, 30); late.mol = P.mol(P.substance('glucose').build.b, P.substance('glucose').build.g);
const browser = await chromium.launch(), errors = [];
await Promise.all([['390x844', { width: 390, height: 844 }], ['1440x900', { width: 1440, height: 900 }]].map(async ([name, viewport]) => {
    const phone = viewport.width < 900;
    async function page(state) {
        const ctx = await browser.newContext({ viewport, deviceScaleFactor: 2, isMobile: phone, hasTouch: phone, locale: LOCALE }), p = await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', (e) => errors.push(e.message));
        if (state) await p.addInitScript(([s]) => { const o = JSON.parse(s); o.at = Date.now(); if (!localStorage.getItem('g9k_carbon_chain_v1')) localStorage.setItem('g9k_carbon_chain_v1', JSON.stringify(o)); }, [JSON.stringify(state)]);
        await p.goto(base); await p.waitForTimeout(700); return p;
    }
    const shot = async (p, n) => { await sharp(await p.screenshot()).webp({ quality: 76 }).toFile(`${OUT}/${n}-${name}-${LANG}.webp`); };
    await Promise.all([(async () => {
        const p = await page(), box = await p.locator('#view').boundingBox(); await shot(p, '1-start');
        for (let i = 0; i < 9; i++) { await p.mouse.click(box.x + box.width * 0.4 + (i % 4) * 20, box.y + box.height * 0.45); await p.waitForTimeout(90); } await p.waitForTimeout(150); await shot(p, '2-first-taps');
        await p.click('.t-bench'); await p.waitForTimeout(400); await shot(p, '3-bench-empty'); await p.click('.do-plus'); await p.click('.do-plus'); await p.waitForTimeout(200);
        await p.waitForTimeout(500); await shot(p, '3b-propane');
        await p.evaluate(() => 0); await p.click('.do-again'); await p.click('.do-plus'); await p.click('.do-bond'); await p.click('.do-plus'); await p.waitForTimeout(450); await shot(p, '4-propylene');
    })(), (async () => {
        const p = await page(five); await p.waitForTimeout(3500); await shot(p, '5-three-minutes'); await p.click('.t-bench'); await p.waitForTimeout(500); await shot(p, '6-acetic-acid'); await p.click('.t-things'); await p.waitForTimeout(500); await shot(p, '7-things');
    })(), (async () => {
        const p = await page(late); await p.waitForTimeout(3500); await shot(p, '8-mid-game'); await p.click('.t-bench'); await p.waitForTimeout(600); await shot(p, '9-glucose'); await p.click('.t-things'); await p.waitForTimeout(500); await shot(p, '10-things-village');
        await p.click('#bPause'); await p.waitForTimeout(400); await shot(p, '11-pause'); await p.click('.toBook'); await p.waitForTimeout(500); await shot(p, '12-notebook'); for (const [k, n] of [['poly', '12b-polymers'], ['history', '12c-history'], ['mass', '12d-count']]) { await p.click('.k-' + k); await p.waitForTimeout(450); await shot(p, n); }
        await p.click('.sheet .cta'); await p.click('.t-next'); await p.waitForTimeout(300); await shot(p, '13-new-batch'); await p.click('#gGo'); await p.waitForTimeout(700); await shot(p, '14-result'); await p.click('.sheet .cta'); await p.waitForTimeout(800); await shot(p, '15-next-batch');
    })()]);
}));
await browser.close(); server.close();
if (errors.length) throw new Error([...new Set(errors)].join('\n'));
console.log('ảnh ở', OUT);
