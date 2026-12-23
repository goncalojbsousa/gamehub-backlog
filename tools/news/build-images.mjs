#!/usr/bin/env node
/**
 * Pictures of Tin của Chip (docs/nghiep-vu/94-tin-cua-chip.md):
 *
 *   node --import tsx tools/news/build-images.mjs [slug ...]
 *
 * - public/news/<game>-play.webp: 720×720, cut from a screenshot of the game kept in docs/ (SHOTS below).
 * - public/news/share/<slug>-vi.jpg and -en.jpg: 1200×630, cover + title + Chip, for Facebook and Zalo.
 * - public/news/<slug>.webp and -320.webp: the cover of an article without a game.
 */
import { mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import sharp from 'sharp';
import articles from '../../src/lib/news/articles.ts';
import vi from '../../src/lib/news/content/vi.ts';
import en from '../../src/lib/news/content/en.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const at = (p) => path.join(root, p);
const data = (p, type) => `data:${type};base64,${readFileSync(at(p)).toString('base64')}`;
const { NEWS } = articles;
const only = process.argv.slice(2);
const list = NEWS.filter((n) => !only.length || only.includes(n.slug));
mkdirSync(at('public/news/share'), { recursive: true });

const A = 'docs/nghiep-vu/anh/';
/** Screenshot, and the square to keep: [x, y, side] on a 1440×900 page. */
const SHOTS = {
    'leaf-cell': [`${A}leaf-cell/2-middle-vi-1440x900.webp`, 325, 105, 690],
    'molecule-lab': [`${A}molecule-lab/3b-after-1440x900-vi.webp`, 285, 110, 720],
    'nerve-path': [`${A}nerve-path/desktop-vi-5-mid-game.webp`, 800, 62, 636],
    'heart-beat': [`${A}heart-beat/2-middle-1440x900-vi.webp`, 90, 70, 760],
    'rice-field': [`${A}rice-field/4-flowering-vi-1440x900.webp`, 315, 80, 700],
    'pea-garden': [`${A}pea-garden/6-middle-1440x900-vi.webp`, 60, 110, 790],
    'meal-journey': [`${A}meal-journey/2-mid-game-vi-1440x900.webp`, 310, 0, 665],
    'carbon-chain': [`${A}carbon-chain/8-mid-game-1440x900-vi.webp`, 345, 90, 660],
    'immune-team': [`${A}immune-team/3-colony-1440x900.webp`, 170, 20, 860],
    'organ-tank': [`${A}organ-tank/3-play-stomach-1440x900.webp`, 270, 0, 900],
    'cell-patrol': [`${A}cell-patrol/3-boss-3-stopper-1440x900.webp`, 340, 0, 900],
    'pond-drop': ['docs/screenshots/pond-drop/2-five-minutes-1440x900.webp', 312, 80, 700],
};

for (const n of list.filter((x) => x.game)) {
    const name = n.game.replace(/^g9k-/, '');
    const [file, x, y, side] = SHOTS[name];
    const { width } = await sharp(at(file)).metadata();
    const k = width / 1440;
    await sharp(at(file)).extract({ left: Math.round(x * k), top: Math.round(y * k), width: Math.round(side * k), height: Math.round(side * k) }).resize(720, 720).webp({ quality: 78 }).toFile(at(`public/news/${name}-play.webp`));
}

const font = data('src/components/family-hub/fonts/be-vietnam-pro-900.woff2', 'font/woff2');
const logo = data('public/press/game9k-logo-dark.svg', 'image/svg+xml');
const chip = (pose) => data(`public/brand/chip-fox/chip-${pose}.svg`, 'image/svg+xml');
const cover = (id) => data(`public/g/covers/${id}.png`, 'image/png');
const css = `@font-face{font-family:BVP;src:url(${font}) format('woff2');font-weight:900}*{margin:0;box-sizing:border-box}
body{overflow:hidden;font-family:BVP,sans-serif;font-weight:900;color:#fff;position:relative;background:linear-gradient(135deg,#0B1026,#1E1B4B 60%,#1E3A8A)}`;
const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
/** The covers on the launch picture: a wall of the first twelve games. */
const wall = NEWS.filter((n) => n.game).slice(0, 12).map((n) => `<img src="${cover(n.game.replace(/^g9k-/, ''))}">`).join('');

/** Covers that already show Chip where the share picture keeps him, and those with him on the left edge, cut away. */
const CHIP_ON_COVER = new Set(['g9k-heart-beat', 'g9k-organ-tank']);
const CHIP_LEFT = new Set(['g9k-immune-team', 'g9k-cell-patrol']);

const browser = await chromium.launch();
async function draw(width, height, html) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
    await page.setContent(`<!doctype html><meta charset="utf-8"><style>${css} body{width:${width}px;height:${height}px}</style>${html}`);
    await page.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode())]));
    const png = await page.screenshot();
    await page.close();
    return png;
}

for (const n of list) {
    for (const [lang, words, label] of [['vi', vi.NEWS_VI, 'Tin của Chip'], ['en', en.NEWS_EN, 'Chip’s News']]) {
        const { title } = words[n.slug];
        const art = n.game
            ? `<img src="${cover(n.game.replace(/^g9k-/, ''))}" style="position:absolute;right:0;top:0;width:700px;height:630px;object-fit:cover;object-position:${CHIP_LEFT.has(n.game) ? 100 : 50}% 50%;-webkit-mask-image:linear-gradient(90deg,transparent 8%,#000 34%)">`
            : `<div class="w" style="position:absolute;right:-30px;top:-20px;width:720px;display:grid;grid-template-columns:repeat(3,1fr);gap:12px;transform:rotate(4deg);-webkit-mask-image:linear-gradient(90deg,transparent 6%,#000 34%)"><style>.w>img{width:100%;border-radius:14px}</style>${wall}</div>`;
        const fox = CHIP_ON_COVER.has(n.game) ? '' : `<img src="${chip(n.game ? 'point' : 'wave')}" style="position:absolute;right:16px;bottom:-14px;height:${n.game ? 270 : 420}px;filter:drop-shadow(0 6px 14px #0009)">`;
        const html = `${art}${fox}
<div style="position:absolute;left:52px;top:46px;bottom:46px;width:520px;display:flex;flex-direction:column;justify-content:space-between">
<div style="display:flex;align-items:center;gap:20px"><img src="${logo}" style="height:58px"><span style="font-size:26px;color:#FDE68A">${label}</span></div>
<div style="font-size:${title.length > 62 ? 43 : 49}px;line-height:1.16;text-shadow:0 2px 14px #0B1026,0 0 3px #0B1026">${escape(title)}</div>
<div style="font-size:26px;color:#BFDBFE">game9k.com</div></div>`;
        await sharp(await draw(1200, 630, html)).jpeg({ quality: 82, mozjpeg: true }).toFile(at(`public/news/share/${n.slug}-${lang}.jpg`));
    }
    if (!n.game) {
        const png = await draw(1200, 900, `<style>div>img{width:100%;border-radius:20px}</style><div style="position:absolute;inset:-30px;display:grid;grid-template-columns:repeat(4,1fr);gap:18px;transform:rotate(-3deg)">${wall}</div><i style="position:absolute;inset:0;background:radial-gradient(circle at 50% 70%,#1E1B4Bee,#1E1B4B22 60%)"></i><img src="${chip('wave')}" style="position:absolute;left:50%;bottom:-10px;height:660px;transform:translateX(-50%)">`);
        await sharp(png).resize(800, 600).webp({ quality: 80 }).toFile(at(`public/news/${n.slug}.webp`));
        await sharp(png).resize(320, 240).webp({ quality: 78 }).toFile(at(`public/news/${n.slug}-320.webp`));
    }
}
await browser.close();
console.log(`${list.length} articles`);
