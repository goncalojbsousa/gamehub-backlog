// Ảnh "Chip tập gọi tên gia phả 18 đời": màn chờ, ôn trên cây, trước khi tắt đèn, treo tên, chọn tên, Chip gợi ý, leo cây, màn kết, sổ, tuỳ chọn; điện thoại và máy tính.
//   node tools/games/chip-family-tree-18-shots.mjs [thư mục]   (không cần chạy server Next)
import http from 'node:http';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';

const OUT = process.argv[2] || 'docs/nghiep-vu/anh/chip-family-tree-18';
mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const server = http.createServer((q, r) => { const f = path.join('public', new URL(q.url, 'http://x').pathname); if (!existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); }).listen(0);
const GAME = '/g/chip-family-tree-18/index.html', base = `http://localhost:${server.address().port}${GAME}`, browser = await chromium.launch(), errors = [];
const MET = [1, 2, 3, 4, 5, 6, -1, -2, -3, -4, -5];
/** Answers the question on the screen, right or wrong. */
export const reply = (p, right = true) => p.evaluate((right) => { const q = FamilyNow.state().q, all = [...document.querySelectorAll(q.kind === 'place' ? '.lamp:not(.lit):not(.miss)' : '.choices button:not(.off)')], is = (b) => Number(b.dataset.n) === q.at; all.find((b) => is(b) === right).click(); }, right);
async function ride(p, n, slips = []) { for (let i = 0; i < n; i++) { await reply(p, !slips.includes(i)); await p.waitForTimeout(420); await p.click('#bNext'); } }

await Promise.all([['390x844', { width: 390, height: 844 }], ['1440x900', { width: 1440, height: 900 }]].map(async ([name, viewport]) => {
    const phone = viewport.width < 900;
    const run = async (fn, locale = 'vi-VN') => {
        const ctx = await browser.newContext({ viewport, deviceScaleFactor: phone ? 2 : 1.25, isMobile: phone, hasTouch: phone, locale }), p = await ctx.newPage();
        p.on('pageerror', (e) => errors.push(e.message));
        await p.addInitScript(([key, met]) => localStorage.setItem(key, JSON.stringify({ v: 1, stars: [3, 2, 3], best: 4260, plays: 9, met })), ['g9k_save:' + GAME, MET]);
        await p.goto(base); await p.waitForSelector('#bGo'); await p.waitForTimeout(700); await fn(p); await ctx.close();
    };
    const shot = async (p, n) => { await p.waitForTimeout(600); await sharp(await p.screenshot()).webp({ quality: 78 }).toFile(`${OUT}/${n}-${name}.webp`); };
    await Promise.all([
        run((p) => shot(p, '1-home')), run((p) => shot(p, '1b-home-en'), 'en-US'), run((p) => shot(p, '1c-home-ar'), 'ar'),
        run(async (p) => { await p.click('#bStudy'); await shot(p, '2-study'); }),
        run(async (p) => { await p.evaluate(() => FamilyNow.look(2)); await shot(p, '3-before-lights-out'); await p.evaluate(() => FamilyNow.start({ mode: 'stage', n: 2 }, 11)); await ride(p, 3); await shot(p, '4-hang-a-name'); }),
        run(async (p) => { await p.evaluate(() => FamilyNow.start({ mode: 'stage', n: 0 }, 5)); await ride(p, 6); await shot(p, '5-choose'); await ride(p, 2); await p.waitForTimeout(1200); await shot(p, '7-result'); }),
        run(async (p) => { await p.evaluate(() => FamilyNow.start({ mode: 'stage', n: 3 }, 3)); for (let i = 0; i < 6 && !(await p.locator('.g9kh').count()); i++) { if (await p.locator('#bNext').count()) await p.click('#bNext'); await reply(p, false); await p.waitForTimeout(500); } await shot(p, '6-chip-helps'); }),
        run(async (p) => { await p.evaluate(() => FamilyNow.start({ mode: 'climb' }, 12)); await ride(p, 10, [7]); await reply(p); await p.waitForTimeout(500); await shot(p, '8-climb'); }),
        run(async (p) => { await p.evaluate(() => FamilyNow.book(false)); await shot(p, '9-notebook'); }),
    ]);
}));
await browser.close(); server.close();
if (errors.length) { console.error(errors); process.exit(1); }
console.log('shots done');
