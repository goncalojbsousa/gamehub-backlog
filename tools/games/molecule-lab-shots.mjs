// Ảnh Chip Ghép Phân Tử ở điện thoại và máy tính, tiếng Việt và tiếng Anh.
//   node tools/games/molecule-lab-shots.mjs [thư mục]   (không cần chạy server Next)
import http from 'node:http';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { playSession } from './molecule-lab-sim.mjs';

const L = createRequire(import.meta.url)('../../public/g/molecule-lab/core.js');
const OUT = process.argv[2] || 'docs/nghiep-vu/anh/molecule-lab';
mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => { const f = path.join('public', new URL(q.url, 'http://x').pathname); if (!existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' }); r.end(readFileSync(f)); });
await new Promise((ok) => server.listen(0, ok));
const base = `http://localhost:${server.address().port}/g/molecule-lab/index.html`;

const mid = L.fresh(); playSession(mid, 330);
const late = L.fresh(); late.pages = 24; late.sessions = 6; late.best = 28; late.bestBy = { class: 28, stone: 26 }; L.start(late, 'copper'); playSession(late, 2400);
const only = process.env.ONLY, browser = await chromium.launch(), errors = [];
const sizes = [['390x844', { width: 390, height: 844 }], ['1440x900', { width: 1440, height: 900 }]];
for (const lang of (process.env.LANGS || 'vi,en').split(',')) await Promise.all(sizes.map(async ([name, viewport]) => {
    const phone = viewport.width < 900;
    async function open(state) {
        const ctx = await browser.newContext({ viewport, deviceScaleFactor: 2, isMobile: phone, hasTouch: phone, locale: lang === 'vi' ? 'vi-VN' : 'en-US' }), p = await ctx.newPage(); p.setDefaultTimeout(5000);
        p.on('pageerror', (e) => errors.push(e.message));
        if (state) await p.addInitScript((s) => { const o = JSON.parse(s); o.at = Date.now(); localStorage.setItem('g9k_molecule_lab_v1', JSON.stringify(o)); }, JSON.stringify(state));
        await p.goto(base); await p.waitForTimeout(700); return p;
    }
    const shot = async (p, n) => { if (only && !n.startsWith(only)) return; await sharp(await p.screenshot()).webp({ quality: 80 }).toFile(`${OUT}/${n}-${name}-${lang}.webp`); };
    const drag = async (p, a, b) => { const [f, t] = await p.evaluate(([i, j]) => [LabGame.stage.atomAt(i), LabGame.stage.atomAt(j)], [a, b]); await p.mouse.move(f.x, f.y); await p.mouse.down(); await p.mouse.move((f.x + t.x) / 2, (f.y + t.y) / 2, { steps: 4 }); await p.mouse.move(t.x, t.y, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(350); };
    let p = await open(); await shot(p, '1-start');
    for (const a of ['O', 'H', 'H']) { await p.click(`.a-${a}`); await p.waitForTimeout(250); }
    await p.waitForTimeout(500); await shot(p, '1b-atoms'); await drag(p, 1, 0); await shot(p, '1c-one-hand'); await drag(p, 2, 0); await p.waitForTimeout(350); await shot(p, '1d-water');
    await p.waitForTimeout(1800); await p.click('#taskGo'); await p.waitForTimeout(400); await p.locator('.r-fes .buy').click(); await p.waitForTimeout(300); await p.locator('.term button:first-child').nth(0).click(); await p.locator('.term button:first-child').nth(2).click(); await p.waitForTimeout(900); await shot(p, '2-balance'); await p.locator('.term button:first-child').nth(1).click(); await p.waitForTimeout(2200); await shot(p, '2b-solved');
    p = await open(mid); await p.evaluate(() => LabGame.stage.clockTo(0.1)); await p.waitForTimeout(500); await shot(p, '3-middle'); await p.evaluate(() => LabGame.stage.clockTo(0.78)); await p.waitForTimeout(300); await shot(p, '3b-after');
    for (const id of ['electro', 'copper', 'zinc', 'copperacid', 'fes']) { if (await p.locator(`.r-${id}`).isVisible()) { await p.locator(`.r-${id} .who`).click(); await p.evaluate(() => LabGame.stage.clockTo(0.7)); await p.waitForTimeout(400); await shot(p, `4-${id}`); } }
    await p.click('.t-lab'); await p.waitForTimeout(400); for (let i = 0; i < 8; i++) await p.locator('.pour button').nth(0).click(); await p.waitForTimeout(600); await shot(p, '5-ph'); await p.locator('.liquids button').nth(7).click(); await p.waitForTimeout(700); await shot(p, '5b-limewater'); await p.click('.x-metals'); await p.waitForTimeout(900); await shot(p, '5c-metals');
    p = await open(late); await p.waitForTimeout(400); await shot(p, '6-late');
    for (const id of ['lime', 'alu', 'photo', 'ironcopper', 'slake', 'cuoh', 'limewater', 'feoh']) { if (await p.locator(`.r-${id}`).isVisible()) { await p.locator(`.r-${id} .who`).click(); await p.evaluate(() => LabGame.stage.clockTo(0.7)); await p.waitForTimeout(400); await shot(p, `6-${id}`); } }
    await p.click('.t-build'); await p.waitForTimeout(400); await shot(p, '7-build'); await p.click('#bPause'); await p.waitForTimeout(500); await shot(p, '8-pause'); await p.locator('.sheet .plain').click(); await p.waitForTimeout(500); await shot(p, '8b-notebook'); await p.click('.k-rea'); await p.waitForTimeout(500); await shot(p, '8c-reactions'); await p.click('.sheet .round');
    await p.click('.t-next'); await p.waitForTimeout(400); await shot(p, '9-new-day'); await p.click('#gGo'); await p.waitForTimeout(2600); await shot(p, '9b-result'); await p.click('.sheet .cta'); await p.waitForTimeout(700); await shot(p, '9c-next');
}));
await browser.close(); server.close(); if (errors.length) { console.error([...new Set(errors)].join('\n')); process.exit(1); } console.log('xong');
