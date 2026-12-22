#!/usr/bin/env node
/**
 * Review sheets for the two reveal games (docs/nghiep-vu/65-game-to-hien-hinh.md):
 *   docs/screenshots/forest-reveal/all-silhouettes.webp  every animal of Chip Tô Rừng at 120 px, as it appears
 *   docs/screenshots/grid-reveal/all-solutions.webp       every solution of Chip Tranh Ô Số, in colour
 * An animal that is hard to name at this size is redrawn or dropped.
 *
 *   node tools/games/reveal-sheets.mjs
 */
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';

const read = (f) => readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8');
const scripts = ['public/g/animal-shapes.js', 'public/g/forest-reveal-core.js', 'public/g/grid-reveal-core.js'].map(read).join('\n;\n');

const forest = `
const L = ForestCore.LEVELS, S = 120, cols = 7, pad = 10, lab = 22;
c.width = cols * (S + pad) + pad; c.height = Math.ceil(L.length / cols) * (S + pad + lab) + pad;
x.fillStyle = '#efe5cc'; x.fillRect(0, 0, c.width, c.height);
L.forEach((lv, i) => {
    const ox = pad + (i % cols) * (S + pad), oy = pad + Math.floor(i / cols) * (S + pad + lab), ch = ForestCore.chapter(lv.chapter);
    const t = document.createElement('canvas'); t.width = t.height = S; const tc = t.getContext('2d');
    tc.fillStyle = ch.paper; tc.fillRect(0, 0, S, S);
    ForestCore.drawAnimal(tc, lv, S);
    x.drawImage(t, ox, oy);
    x.fillStyle = '#20352b'; x.font = '600 13px system-ui, sans-serif'; x.fillText((lv.no || '·') + ' ' + ForestCore.animal(lv.animal).vi, ox + 2, oy + S + 16);
});`;
const grid = `
const L = GridCore.LEVELS, S = 120, cols = 9, pad = 10, lab = 22;
c.width = cols * (S + pad) + pad; c.height = Math.ceil(L.length / cols) * (S + pad + lab) + pad;
x.fillStyle = '#ece5d0'; x.fillRect(0, 0, c.width, c.height);
L.forEach((l, i) => {
    const ox = pad + (i % cols) * (S + pad), oy = pad + Math.floor(i / cols) * (S + pad + lab);
    const a = AnimalShapes.ANIMALS.find((q) => q.id === l.a), p = GridCore.parse(l), cs = (S - 12) / p.n;
    x.fillStyle = a.bg; x.fillRect(ox, oy, S, S);
    for (let k = 0; k < p.n * p.n; k++) if (p.cells[k]) {
        x.fillStyle = a.pal[+(l.c || '').charAt(k) || 0];
        x.fillRect(ox + 6 + (k % p.n) * cs, oy + 6 + Math.floor(k / p.n) * cs, cs + 0.3, cs + 0.3);
    }
    x.fillStyle = '#1f3640'; x.font = '600 13px system-ui, sans-serif'; x.fillText((i + 1) + ' ' + a.vi + ' ' + p.n + '×' + p.n, ox + 2, oy + S + 16);
});`;

const browser = await chromium.launch();
for (const [out, draw] of [['docs/screenshots/forest-reveal/all-silhouettes.webp', forest], ['docs/screenshots/grid-reveal/all-solutions.webp', grid]]) {
    const tab = await browser.newPage({ viewport: { width: 1200, height: 900 } });
    const errors = [];
    tab.on('pageerror', (e) => errors.push(e.message));
    await tab.setContent(`<!doctype html><body style="margin:0"><canvas id="c"></canvas><script>${scripts}</script><script>const c = document.getElementById('c'), x = c.getContext('2d');${draw}</script></body>`);
    if (errors.length) throw new Error(errors.join('\n'));
    const png = await tab.locator('#c').screenshot();
    await sharp(png).webp({ quality: 82 }).toFile(out);
    await tab.close();
    console.log(out);
}
await browser.close();
