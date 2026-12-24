// Ảnh Chip Tìm Đồ Bằng Tiếng Anh: màn chờ, sáu tranh, chạm sai, tìm thấy, gợi ý, kết thúc, sổ từ; điện thoại và máy tính.
//   node tools/games/english-hunt-shots.mjs [thư mục]   (không cần chạy server Next)
import http from 'node:http';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';

const OUT = process.argv[2] || 'docs/nghiep-vu/anh/english-hunt';
mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg' };
const server = http.createServer((q, r) => { const f = path.join('public', new URL(q.url, 'http://x').pathname); if (!existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); }).listen(0);
const base = `http://localhost:${server.address().port}/g/english-hunt/index.html`, browser = await chromium.launch(), errors = [];
const MET = ['cup', 'bowl', 'plate', 'spoon', 'chopsticks', 'apple', 'egg', 'bread', 'milk', 'cat', 'clock', 'fridge', 'book', 'pencil', 'bag', 'kite', 'dog', 'duck'];
const SAVED = { v: 1, stars: { kitchen: [3, 2, 0], classroom: [2, 0, 0], park: [3, 0, 0] }, met: Object.fromEntries(MET.map((w) => [w, 1])), tips: { 'word-before': 1, 'on-in-under': 1 } };
const tapOn = async (p, id) => { const s = await p.evaluate((i) => HuntNow.where(i), id); await p.mouse.click(s.x, s.y); };
const target = (p) => p.evaluate(() => HuntNow.game().tasks[HuntNow.game().i].ok[0]);

await Promise.all([['390x844', { width: 390, height: 844 }], ['1440x900', { width: 1440, height: 900 }]].map(async ([name, viewport]) => {
    const phone = viewport.width < 900;
    async function page(lang = 'vi', saved = SAVED) {
        const ctx = await browser.newContext({ viewport, deviceScaleFactor: phone ? 2 : 1.25, isMobile: phone, hasTouch: phone, locale: lang === 'vi' ? 'vi-VN' : 'en-US' }), p = await ctx.newPage();
        p.on('pageerror', (e) => errors.push(e.message));
        if (saved) await p.addInitScript((s) => localStorage.setItem('g9k_english_hunt_v1', JSON.stringify(s)), saved);
        await p.goto(base); await p.waitForTimeout(500); return p;
    }
    const shot = async (p, n) => sharp(await p.screenshot()).webp({ quality: 78 }).toFile(`${OUT}/${n}-${name}.webp`), go = async (p, o) => { await p.evaluate((o) => HuntNow.play(o), o); await p.waitForTimeout(450); };
    const run = async (fn, ...a) => { const p = await page(...a); await fn(p); await p.context().close(); };
    await run((p) => shot(p, '1-start'));
    await run((p) => shot(p, '1-start-en'), 'en', null);
    await run(async (p) => {
        for (const [i, [id, stage]] of [['kitchen', 0], ['classroom', 1], ['park', 2], ['market', 2], ['bedroom', 1], ['beach', 2]].entries()) { await go(p, { id, stage, seed: 5 }); await shot(p, `2${'abcdef'[i]}-${id}`); }
        await go(p, { id: 'kitchen', stage: 1, seed: 7 }); const want = await target(p); await tapOn(p, want === 'catB' ? 'catW' : 'catB'); await p.waitForTimeout(350); await shot(p, '3-not-that-one');
        await tapOn(p, want); await p.waitForTimeout(260); await shot(p, '4-found');
        await go(p, { id: 'market', stage: 2, seed: 5 }); await tapOn(p, 'tomato'); await p.waitForTimeout(150); await tapOn(p, 'banana'); await p.waitForTimeout(900); await shot(p, '3b-chip-helps');
        await go(p, { id: 'bedroom', stage: 2, seed: 7 }); await p.click('#bHint'); await p.waitForTimeout(450); await shot(p, '5-hint');
    });
    await run(async (p) => {
        await go(p, { id: 'market', stage: 0, seed: 3 }); for (let i = 0; i < 8; i++) { await tapOn(p, await target(p)); await p.waitForTimeout(1330); }
        await p.waitForTimeout(1900); await shot(p, '6-result'); await p.evaluate(() => HuntNow.book('kitchen')); await p.waitForTimeout(500); await shot(p, '7-word-book'); await p.evaluate(() => HuntNow.book('tips')); await p.waitForTimeout(400); await shot(p, '8-tips');
    });
}));
await browser.close(); server.close();
if (errors.length) { console.error(errors); process.exit(1); }
console.log('shots done');
