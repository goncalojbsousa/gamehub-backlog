// Ảnh Chip Khám Phá Cơ Thể: màn đầu, sáu cơ quan, sáu đàn cuối, hai người, sổ tay, màn kết; điện thoại dọc, ngang và máy tính.
//   node tools/games/chip-runner-shots.mjs [thư mục] [bộ lọc tên]   (không cần chạy server Next)
import http from 'node:http';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';

const OUT = process.argv[2] || 'docs/nghiep-vu/anh/chip-runner', ONLY = process.argv[3] || '';
mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const server = http.createServer((q, r) => { const f = path.join('public', new URL(q.url, 'http://x').pathname); if (!existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); }).listen(0);
const base = `http://localhost:${server.address().port}/g/chip-runner/index.html`;
const browser = await chromium.launch(), errors = [];
/** Runs the rules ahead with the machine player until `x` (tiles) or, with x = 'boss', some seconds into the last fight. */
const ahead = (p, organ, x, sec = 0) => p.evaluate(([organ, x, sec]) => {
    const N = ChipRunnerNow, P = RunnerCore, mem = [{}, {}]; N.go(organ); const s = N.state(); let left = sec * 60;
    for (let i = 0; i < 60 * 200 && s.phase === 'play'; i++) { P.step(s, 1 / 60, s.runners.map((_, k) => P.bot(s, k, 0.8, mem[k]))); s.hearts = Math.max(4, s.hearts); if (x === 'boss' ? s.boss && s.boss.live && left-- <= 0 : s.runners[0].x >= x) break; }
    N.dress(); document.getElementById('toast').hidden = true;
}, [organ, x, sec]);
const ORGANS = ['lungs', 'stomach', 'kidneys', 'liver', 'heart', 'brain'], SPOT = [55, 44, 38, 52, 62, 70];

for (const [name, viewport, phone] of [['390x844', { width: 390, height: 844 }, true], ['844x390', { width: 844, height: 390 }, true], ['1440x900', { width: 1440, height: 900 }, false]]) {
    async function page(lang = 'vi', fresh = false) {
        const ctx = await browser.newContext({ viewport, deviceScaleFactor: phone ? 2 : 1.25, isMobile: phone, hasTouch: phone, locale: lang === 'vi' ? 'vi-VN' : 'en-US' }), p = await ctx.newPage(); p.on('pageerror', (e) => errors.push(e.message));
        if (!fresh) await p.addInitScript(() => localStorage.setItem('g9k_chip_runner_v1', JSON.stringify({ far: 5, best: 6400, plays: 9, met: { pneumo: 1, flu: 1, hpylori: 1, salmonella: 1, ecoli: 1, proteus: 1 } }))); await p.goto(base); await p.waitForTimeout(700); return p;
    }
    const shot = async (p, n) => sharp(await p.screenshot()).webp({ quality: 78 }).toFile(`${OUT}/${n}-${name}.webp`), want = (n) => !ONLY || n.includes(ONLY);
    if (want('start')) for (const lang of ['vi', 'en']) { const p = await page(lang); await shot(p, `1-start-${lang}`); await p.context().close(); }
    if (want('first')) { const p = await page('vi', true); await p.click('.cta'); await p.waitForTimeout(900); await shot(p, '2-first-minute'); await p.context().close(); }
    if (want('play') || want('boss')) { const p = await page(); await p.click('.cta'); for (let i = 0; i < 6; i++) { if (want('play')) { await ahead(p, i, SPOT[i]); await p.waitForTimeout(260); await shot(p, `3-play-${ORGANS[i]}`); } if (want('boss')) { await ahead(p, i, 'boss', 3 + i * 0.4); await p.waitForTimeout(1200); await shot(p, `4-boss-${ORGANS[i]}`); await p.evaluate(() => { ChipRunnerNow.state().phase = 'play'; }); } } await p.context().close(); }
    if (want('two') && !phone) { const p = await page(); await p.click('.pairB'); await p.waitForTimeout(300); await shot(p, '5a-two-how'); await p.click('.cta'); await ahead(p, 0, 40); await p.waitForTimeout(260); await shot(p, '5b-two-together'); await p.context().close(); }
    if (want('note')) { const p = await page(); await p.click('.bookB'); await p.waitForTimeout(400); await shot(p, '6-notebook'); await p.context().close(); }
    if (want('result')) { const p = await page(); await p.click('.cta'); await ahead(p, 0, 90); await p.click('#bPause'); await p.waitForTimeout(300); await p.click('.stopB'); await p.waitForTimeout(1600); await shot(p, '7-result'); await p.context().close(); }
}
await browser.close(); server.close();
if (errors.length) { console.error(errors); process.exit(1); }
console.log('shots done');
