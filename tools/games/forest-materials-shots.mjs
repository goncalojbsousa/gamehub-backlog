#!/usr/bin/env node
/**
 * Screenshots of the materials chapter of Chip Tô Rừng (docs/nghiep-vu/68-phu-chat-lieu.md), at 390x844
 * (touch) and 1440x900: the chapter picker, covering with materials, the finished picture, the fact card,
 * the result, and one sheet with every picture of the chapter as it appears (textures on, and off).
 * Serves public/ itself on a local port; no network.
 *
 *   node tools/games/forest-materials-shots.mjs
 */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';

const ROOT = new URL('../../public/', import.meta.url).pathname;
const OUT = 'docs/screenshots/forest-reveal-materials/';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const server = createServer(async (req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
    try {
        const body = await readFile(join(ROOT, path));
        res.writeHead(200, { 'content-type': TYPES[extname(path)] || 'application/octet-stream' });
        res.end(body);
    } catch {
        res.writeHead(404); res.end();
    }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${server.address().port}`;

// Some progress, so the picker shows solved pictures in both the old chapters and the new one.
const COOKIE = ['chip:420:3:2', 'rabbit:380:2:1', 'squirrel:350:2:2', 'mat-chip:410:3:2', 'mat-squirrel:395:2:1'].join('|');

const SIZES = [
    { name: 'phone', viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
    { name: 'desktop', viewport: { width: 1440, height: 900 }, hasTouch: false, isMobile: false },
];

async function save(page, name, el) {
    const png = await (el ? page.locator(el).screenshot() : page.screenshot());
    await sharp(png).webp({ quality: 80 }).toFile(OUT + name + '.webp');
    console.log(OUT + name + '.webp');
}

/** Dots of the current picture, in page coordinates, grouped by material. */
const DOTS = () => {
    const lv = ForestCore.MAT_LEVELS[+new URLSearchParams(location.search).get('materials')];
    const p = ForestMat.build(lv), r = document.getElementById('board').getBoundingClientRect();
    return p.regions.filter((g) => g.need).map((g) => ({ m: ForestMat.MATS[p.mats[g.id]].id, x: r.left + g.dot[0] / p.w * r.width, y: r.top + g.dot[1] / p.h * r.height }));
};

const browser = await chromium.launch();
for (const size of SIZES) {
    const ctx = await browser.newContext({ viewport: size.viewport, hasTouch: size.hasTouch, isMobile: size.isMobile, deviceScaleFactor: 2, locale: 'vi-VN' });
    await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
    await ctx.addCookies([{ name: 'g9k_forest', value: encodeURIComponent(COOKIE), url: BASE + '/g/' }]);
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));

    // 1. The picker: the new chapter at the top next to the picture of the day, and its own section.
    await page.goto(BASE + '/g/forest-reveal.html?level=2');
    await page.waitForTimeout(600);
    await page.click(size.name === 'phone' ? '#bPick' : '#sPick');
    await page.waitForTimeout(900);
    await save(page, `${size.name}-1-chapters`);
    if (size.name === 'phone') {
        await page.evaluate(() => { const box = document.getElementById('sheetBox'); box.scrollTop = box.scrollHeight; });
        await page.waitForTimeout(300);
        await save(page, `${size.name}-1b-chapter-pictures`);
    }

    // 2. Covering with materials: Chip, half the dots done.
    await page.goto(BASE + '/g/forest-reveal.html?materials=0');
    await page.waitForFunction(() => window.G9KTex && G9KTex.stats().made >= 3 && G9KTex.stats().queued === 0, null, { timeout: 15000 });
    await page.waitForTimeout(400);
    let dots = await page.evaluate(DOTS);
    const order = ['wood', 'snow', 'stone'];
    let n = 0;
    for (const m of order) {
        const mine = dots.filter((d) => d.m === m);
        if (!mine.length) continue;
        await page.click('#orb-' + m);
        await page.waitForTimeout(100);
        dots = await page.evaluate(DOTS); // the board never moves, but read it again to be sure
        for (const d of dots.filter((q) => q.m === m)) {
            const before = await page.textContent('#dotsLeft');
            await page.mouse.click(d.x, d.y);
            if (before === (await page.textContent('#dotsLeft'))) console.warn('not covered', size.name, d, await page.textContent('#coach'));
            await page.waitForTimeout(60);
            if (++n === Math.round(dots.length * 0.55)) {
                await page.waitForTimeout(700);
                await save(page, `${size.name}-2-covering`);
            }
        }
    }
    // 3. The finished picture, 4. the fact card.
    await page.waitForTimeout(1300);
    await save(page, `${size.name}-3-finished`);
    await page.waitForSelector('.fact .go', { timeout: 6000 });
    await page.waitForTimeout(700);
    await save(page, `${size.name}-4-fact`);
    // 5. Result after the hearts.
    await page.click('.fact .go');
    const hearts = await page.evaluate(() => {
        const p = ForestMat.build(ForestCore.MAT_LEVELS[0]), r = document.getElementById('board').getBoundingClientRect();
        return p.hearts.map((h) => [r.left + h.x * 5 / p.w * r.width, r.top + h.y * 5 / p.h * r.height]);
    });
    for (const [x, y] of hearts) { await page.mouse.click(x, y); await page.waitForTimeout(200); }
    await page.waitForSelector('.cover .go', { timeout: 6000 });
    await page.waitForTimeout(900);
    await save(page, `${size.name}-5-result`);
    if (errors.length) throw new Error(errors.join('\n'));
    await ctx.close();
}

// 6. One sheet: every picture of the chapter as it appears, with textures and with ?tex=off.
for (const [name, query] of [['all-pictures', ''], ['all-pictures-tex-off', '&tex=off']]) {
    const page = await browser.newPage({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 1 });
    await page.goto(BASE + '/g/forest-reveal.html?materials=0' + query);
    await page.waitForTimeout(600);
    if (!query) {
        await page.evaluate(() => ForestCore.MAT_LEVELS.forEach((lv) => ForestMat.loadTextures(lv, [0, 1, 2, 3, 4, 5], () => {})));
        await page.waitForFunction(() => window.G9KTex && G9KTex.stats().made >= 10 && G9KTex.stats().queued === 0, null, { timeout: 30000 });
    }
    await page.evaluate(() => {
        const L = ForestCore.MAT_LEVELS, S = 300, pad = 16, lab = 64, cols = 3;
        const c = document.createElement('canvas');
        c.id = 'sheet-out'; c.width = cols * (S + pad) + pad; c.height = Math.ceil(L.length / cols) * (S + pad + lab) + pad;
        c.style.cssText = 'position:fixed;left:0;top:0;z-index:99';
        const x = c.getContext('2d');
        x.fillStyle = '#efe5cc'; x.fillRect(0, 0, c.width, c.height);
        L.forEach((lv, i) => {
            const ox = pad + (i % cols) * (S + pad), oy = pad + Math.floor(i / cols) * (S + pad + lab), ch = ForestCore.chapter(lv.chapter);
            const t = document.createElement('canvas'); t.width = t.height = S; const tc = t.getContext('2d');
            tc.fillStyle = ch.paper; tc.fillRect(0, 0, S, S);
            ForestMat.drawAnimal(tc, lv, S, { fill: ForestMat.fillFor(tc, lv) });
            x.drawImage(t, ox, oy);
            const a = ForestCore.animal(lv.animal), art = ForestMat.art(lv);
            const mats = [...new Set(ForestMat.partMats(lv))].map((m) => ForestMat.MATS[m].vi).join(', ');
            x.fillStyle = '#20352b'; x.font = '700 17px system-ui, sans-serif';
            x.fillText((i + 1) + '. ' + a.vi, ox + 2, oy + S + 22);
            x.font = '500 14px system-ui, sans-serif'; x.fillStyle = '#5f6f62';
            x.fillText(mats + ' · câu: ' + ForestMat.MATS[ForestMat.matIndex(art.mat)].vi, ox + 2, oy + S + 44);
        });
        document.body.appendChild(c);
    });
    await save(page, name, '#sheet-out');
    await page.close();
}
await browser.close();
server.close();
