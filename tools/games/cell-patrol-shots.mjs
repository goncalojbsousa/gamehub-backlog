// Ảnh Chip Tuần Tra Tế Bào: màn đầu, năm khối tế bào lạ, kháng thể, hai người, sổ tay, màn kết; điện thoại và máy tính.
//   node tools/games/cell-patrol-shots.mjs [thư mục]   (không cần chạy server Next)
import http from 'node:http';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';

const OUT = process.argv[2] || 'docs/nghiep-vu/anh/cell-patrol';
mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => { const f = path.join('public', new URL(q.url, 'http://x').pathname); if (!existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); }).listen(0);
const base = `http://localhost:${server.address().port}/g/cell-patrol/index.html`;
const browser = await chromium.launch(), errors = [];
/** Runs the rules ahead with the machine player, then lets the page draw what is there. */
const ahead = (p, sec, stage) => p.evaluate(([sec, stage]) => {
    const s = CellPatrolNow.state(), mem = [{}, {}]; if (stage) { s.core.hp = Math.floor(s.core.of * (1 - stage / 3)); s.stage = stage; PatrolCore.startStage(s, stage); }
    for (let i = 0; i < sec * 60 && s.phase === 'play'; i++) { s.awake = Math.max(s.awake, 4); PatrolCore.step(s, 1 / 60, s.heroes.map((_, k) => PatrolCore.bot(s, k, 0.7, mem[k]))); }
}, [sec, stage || 0]);

await Promise.all([['390x844', { width: 390, height: 844 }], ['1440x900', { width: 1440, height: 900 }]].map(async ([name, viewport]) => {
    const phone = viewport.width < 900;
    async function page(lang = 'vi', fresh = false) {
        const ctx = await browser.newContext({ viewport, deviceScaleFactor: phone ? 2 : 1.25, isMobile: phone, hasTouch: phone, locale: lang === 'vi' ? 'vi-VN' : 'en-US' }), p = await ctx.newPage();
        p.on('pageerror', (e) => errors.push(e.message));
        if (!fresh) await p.addInitScript(() => localStorage.setItem('g9k_cell_patrol_v1', JSON.stringify({ far: 4, best: 21400, plays: 9 })));
        await p.goto(base); await p.waitForTimeout(900); return p;
    }
    const shot = async (p, n) => sharp(await p.screenshot()).webp({ quality: 76 }).toFile(`${OUT}/${n}-${name}.webp`);
    const jobs = [
        async () => { const p = await page('vi', true); await p.click('.cta'); await p.waitForTimeout(1900); await shot(p, '2-chip-tip'); await p.context().close(); },
        async () => { for (const lang of ['vi', 'en']) { const p = await page(lang); await shot(p, `1-start-${lang}`); await p.context().close(); } },
        ...[['silly', 5, 0], ['masked', 4, 1], ['stopper', 3, 1], ['copycat', 7, 0], ['tricks', 4, 2]].map(([id, sec, stage], i) => async () => { const p = await page(); await p.locator('.body button').nth(i).click(); await p.click('.cta'); await p.waitForTimeout(1500); await ahead(p, sec, stage); await p.waitForTimeout(500); await shot(p, `3-boss-${i + 1}-${id}`); await p.context().close(); }),
        async () => { const p = await page(); await p.locator('.body button').nth(2).click(); await p.click('.cta'); await ahead(p, 3, 1); await p.evaluate(() => { const s = CellPatrolNow.state(); s.gauge = 24; s.energy = 30; if (s.heroes[0].type === 't') PatrolCore.swap(s); }); await p.keyboard.press('KeyE'); await p.waitForTimeout(650); await shot(p, '4-antibodies'); await p.context().close(); },
        async () => { const p = await page(); await p.locator('.two .plain').nth(0).click(); await p.waitForTimeout(400); await shot(p, '5a-team-how'); await p.click('.cta'); await p.waitForTimeout(1500); await ahead(p, 9); await p.waitForTimeout(400); await shot(p, '5b-team'); await p.context().close(); },
        async () => { const p = await page(); await p.click('.cta'); await ahead(p, 12, 2); await p.evaluate(() => { CellPatrolNow.state().core.hp = 1; }); for (let i = 0; i < 40 && await p.evaluate(() => CellPatrolNow.state().phase === 'play'); i++) await ahead(p, 0.2); await p.waitForTimeout(700); await shot(p, '6a-sweep'); await p.waitForSelector('.sheet .fact', { timeout: 9000 }); await p.waitForTimeout(500); await shot(p, '6b-cleared'); await p.click('.cta'); await p.waitForTimeout(300); await p.click('#bPause'); await p.locator('.plain').nth(1).click(); await p.waitForTimeout(1600); await shot(p, '7-result'); await p.context().close(); },
        async () => { const p = await page(); await p.locator('.two .plain').nth(1).click(); await p.waitForTimeout(500); await shot(p, '8-notebook'); await p.context().close(); },
    ];
    for (let i = 0; i < jobs.length; i += 3) await Promise.all(jobs.slice(i, i + 3).map((j) => j()));
}));
await browser.close(); server.close();
if (errors.length) { console.error(errors); process.exit(1); }
console.log('shots done');
