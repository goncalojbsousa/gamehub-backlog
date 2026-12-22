// Ảnh Giọt Nước Ao lúc mới vào, sau 5 phút, lưới thức ăn và màn kết, ở điện thoại và máy tính.
//   node tools/games/pond-drop-shots.mjs [thư mục]   (không cần chạy server Next)
import http from 'node:http';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { playDrop } from './pond-drop-sim.mjs';

const P = createRequire(import.meta.url)('../../public/g/pond-drop/core.js');
const OUT = process.argv[2] || 'docs/screenshots/pond-drop';
mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => { const f = path.join('public', new URL(q.url, 'http://x').pathname); if (!existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); }).listen(0);
const base = `http://localhost:${server.address().port}/g/pond-drop/index.html`;

const five = P.fresh(); playDrop(five, 300);
const late = P.fresh(); late.cysts = 56; late.drops = 7; late.best = 27; late.bestBy = { pond: 30, paddy: 27, puddle: 24 }; P.start(late, 'moss'); playDrop(late, 560); late.leaf = 1;
late.lab.scope = 3; five.lab.scope = 1;
const browser = await chromium.launch(), errors = [];
await Promise.all([['390x844', { width: 390, height: 844 }], ['1440x900', { width: 1440, height: 900 }]].map(async ([name, viewport]) => {
    const phone = viewport.width < 900;
    async function page(state) {
        const ctx = await browser.newContext({ viewport, deviceScaleFactor: 2, isMobile: phone, hasTouch: phone, locale: process.env.LOCALE || 'vi-VN' }), p = await ctx.newPage();
        p.on('pageerror', (e) => errors.push(e.message));
        if (state) await p.addInitScript(([s]) => { const o = JSON.parse(s); o.at = Date.now(); if (!localStorage.getItem('g9k_pond_drop_v2')) localStorage.setItem('g9k_pond_drop_v2', JSON.stringify(o)); }, [JSON.stringify(state)]);
        await p.goto(base); await p.waitForTimeout(700); return p;
    }
    const shot = async (p, n) => { const png = await p.screenshot(); await sharp(png).webp({ quality: 80 }).toFile(`${OUT}/${n}-${name}.webp`); };
    const breeding = (async () => {
    const p = await page(late); await p.click('.t-trait');
    await p.locator('.row:visible .buy', { hasText: 'phòng lai' }).click(); await p.locator('.genLine').nth(0).click(); await p.locator('.genLine').nth(1).click(); await p.waitForTimeout(500); await shot(p, '11-breed-choose');
    await p.click('.sheet .cta'); await p.waitForTimeout(4500); await shot(p, '11b-breed-joining');
    for (let round = 0; round < 3; round++) {
        await p.waitForFunction(() => document.querySelectorAll('.genLine.best').length > 0, null, { timeout: 20000 }); if (!round) await shot(p, '11c-breed-young');
        await p.locator('.genLine.best').first().click(); if (round === 2) break;
        const n = await p.locator('.genLine').count(); await p.locator('.genLine').nth(n - 1).click(); await p.locator('.genLine').nth(round + 2).click(); await p.click('.sheet .cta');
    }
    await p.waitForTimeout(400); await shot(p, '11d-breed-generations');
    await p.click('.b-paramecium'); await p.click('.sheet .cta'); await p.waitForTimeout(6500); await shot(p, '11e-conjugation');
    await p.click('.b-others'); await p.waitForTimeout(700); await shot(p, '11f-breed-others'); await p.click('.sheet .round');
    })();
    const papers = (async () => { // a paper: list, review with a hint, the first letter, a cover story
    const s = JSON.parse(JSON.stringify(late)); for (const id of ['amoeba', 'rotifer']) s.spotted[id] = { day: '2026-12-22', power: 40 }; for (const id of P.SPECIES.map((x) => x.id)) { s.seen[id] = 1; s.seenTraits[id] = 1; s.seenMany[id] = 1; }
    const p = await page(s); await p.click('#bPause'); await p.click('.sheet .plain'); await p.click('.k-papers'); await p.waitForTimeout(500); await shot(p, '12-papers');
    const X = createRequire(import.meta.url)('../../public/g/pond-drop/text.js'), pick = (t) => p.locator('.choice', { hasText: t[0] }).click();
    const write = (id) => p.locator('.paper', { hasText: X.PAPERS[id].ask[0] }).locator('.go').click();
    await write('hunt'); await pick(X.NOTES['didinium.seen']); await pick(X.NOTES['didinium.trait']); await p.waitForTimeout(300); await shot(p, '12b-paper-evidence');
    await pick(X.PAPERS.hunt.ends.wrong); await p.click('.sheet .cta'); await p.waitForTimeout(700); await shot(p, '12c-paper-review');
    await pick(X.PAPERS.hunt.ends.full); await p.click('.sheet .cta'); await p.waitForTimeout(700); await shot(p, '12d-first-letter'); await p.click('.sheet .cta');
    await write('size'); await pick(X.NOTES['rotifer.size']); await pick(X.NOTES['amoeba.size']); await pick(X.PAPERS.size.ends.full); await p.click('.sheet .cta'); await p.waitForTimeout(700); await shot(p, '12e-cover-story');
    })();
    const bench = (async () => { // the lab bench: each tool open and in use
    const s = JSON.parse(JSON.stringify(late)); Object.assign(s.lab, { scope: 2, heat: 0, uv: 1, spin: 0 }); s.bio = Math.max(s.bio, 1e11);
    const p = await page(s); await p.click('.t-trait'); await p.waitForTimeout(500); await shot(p, '13-bench');
    await p.click('.tool-heat'); await p.click('.toolCard .buy'); await p.waitForTimeout(400); await shot(p, '13a-experiment'); await p.locator('.heatLine input').fill('27'); await p.waitForTimeout(500); await shot(p, '13b-incubator'); await p.locator('.heatLine input').fill('38'); await p.waitForTimeout(500); await shot(p, '13c-too-hot'); await p.locator('.heatLine .plain').click();
    await p.click('.tool-uv'); await p.click('.toolCard .buy'); await p.click('.dose.high'); await p.waitForTimeout(500); await shot(p, '13d-uv'); await p.click('.ask'); await p.waitForTimeout(500); await shot(p, '13e-uv-facts'); await p.click('.sheet .cta');
    await p.click('.tool-spin'); await p.click('.toolCard .buy'); await p.click('.control .go'); await p.waitForTimeout(1900); await shot(p, '13f-centrifuge'); await p.click('.tool-drip'); await p.waitForTimeout(400); await shot(p, '13g-pipette');
    })();
    let p = await page(); await shot(p, '1-start');
    const box = await p.locator('#drop').boundingBox();
    for (let i = 0; i < 12; i++) await p.mouse.click(box.x + box.width / 2 + (i % 4) * 14 - 20, box.y + box.height * 0.42);
    await p.waitForTimeout(500); await shot(p, '1b-first-task');
    for (let i = 0; i < 3; i++) await p.mouse.click(box.x + box.width / 2, box.y + box.height * 0.42);
    await p.waitForTimeout(620); await shot(p, '1c-task-done');
    p = await page(five); await p.waitForTimeout(5000); await shot(p, '2-five-minutes');
    await p.click('#taskGo'); await p.waitForTimeout(1250); await shot(p, '2b-go-to'); await p.click('.t-trait'); await p.waitForTimeout(4200); await shot(p, '5-evolve');
    await p.click('#bPause'); await p.click('.sheet .plain'); await p.waitForTimeout(450);
    await p.evaluate(() => { const b = document.querySelector('.sheet'); b.scrollTop = document.querySelector('.unmet').offsetTop - 420; }); await p.waitForTimeout(200); await shot(p, '6e-not-met-yet');
    p = await page(late); await p.waitForTimeout(3600); await shot(p, '3-full-web');
    for (const power of [40, 100, 400]) { await p.click('#bScope'); await p.waitForTimeout(power === 40 ? 3600 : 2700); await shot(p, `10-scope-${power}`); }
    await p.click('#bScope'); await p.waitForTimeout(300);
    if (phone) { await p.click('.t-web'); await p.waitForTimeout(300); await shot(p, '4-food-web'); }
    await p.click('.t-trait'); await p.waitForTimeout(300);
    await p.click('#bPause'); await p.waitForTimeout(500); await shot(p, '6-pause'); await p.click('.sheet .plain'); await p.waitForTimeout(500); await shot(p, '6b-notebook'); await p.click('.k-history'); await p.waitForTimeout(500); await shot(p, '6c-science-history'); await p.click('.k-odds'); await p.waitForTimeout(500); await shot(p, '6d-why-one-in-x'); await p.click('.sheet .cta');
    await p.click('.t-next'); await p.waitForTimeout(400); await shot(p, '7-new-drop');
    await p.click('#gGo'); await p.waitForTimeout(2600); await shot(p, '8-result');
    await p.click('.sheet .cta'); await p.waitForTimeout(750); await shot(p, '8b-next-drop');
    await breeding; await papers; await bench;
}));
await browser.close(); server.close();
if (errors.length) throw new Error(errors.join('\n'));
console.log('ảnh ở', OUT);
