// Ảnh Chip Và Đội Bạch Cầu: màn đầu, sáu cơ quan, cả đàn, hai người, sổ tay, màn kết; điện thoại và máy tính.
//   node tools/games/immune-team-shots.mjs [thư mục]   (không cần chạy server Next)
import http from 'node:http';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';

const OUT = process.argv[2] || 'docs/nghiep-vu/anh/immune-team';
mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => { const f = path.join('public', new URL(q.url, 'http://x').pathname); if (!existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); }).listen(0);
const base = `http://localhost:${server.address().port}/g/immune-team/index.html`;
const browser = await chromium.launch(), errors = [];
/** Runs the rules ahead with the machine player, then lets the page draw what is there. */
const ahead = (p, sec, organ) => p.evaluate(([sec, organ]) => {
    const s = ImmuneTeamNow.state(), mem = [{}, {}];
    if (organ !== undefined) { while (s.organ < organ) { s.phase = 'clear'; TeamCore.next(s); s.cleared++; s.score += 2200; } if (s.waves) s.wave = 1; s.rest = 0; document.getElementById('where').textContent = TeamText.ORGANS[TeamCore.ORGANS[s.organ].id].name[0]; dispatchEvent(new Event('resize')); }
    for (let i = 0; i < sec * 60 && s.phase === 'play'; i++) { const list = s.heroes.map((_, k) => TeamCore.bot(s, k, 0.6, mem[k])); if (s.duel) list.rival = { x: Math.sin(s.t * 1.3), send: i % 40 === 0 }; TeamCore.step(s, 1 / 60, list); }
}, [sec, organ]);

await Promise.all([['390x844', { width: 390, height: 844 }], ['1440x900', { width: 1440, height: 900 }]].map(async ([name, viewport]) => {
    const phone = viewport.width < 900;
    async function page(lang = 'vi', fresh = false) {
        const ctx = await browser.newContext({ viewport, deviceScaleFactor: phone ? 2 : 1.25, isMobile: phone, hasTouch: phone, locale: lang === 'vi' ? 'vi-VN' : 'en-US' }), p = await ctx.newPage();
        p.on('pageerror', (e) => errors.push(e.message));
        if (!fresh) await p.addInitScript(() => localStorage.setItem('g9k_immune_team_v1', JSON.stringify({ far: 5, best: 9400, plays: 9, met: { pneumo: 1, flu: 1, hpylori: 1, ecoli: 1, hbv: 1 } })));
        await p.goto(base); await p.waitForTimeout(900); return p;
    }
    const shot = async (p, n) => sharp(await p.screenshot()).webp({ quality: 76 }).toFile(`${OUT}/${n}-${name}.webp`);
    await Promise.all([
        (async () => { const p = await page('vi', true); await p.click('.cta'); await p.waitForTimeout(1200); await shot(p, '2-chip-tip'); await p.context().close(); })(),
        (async () => { for (const lang of ['vi', 'en']) { const p = await page(lang); await shot(p, `1-start-${lang}`); await p.context().close(); } })(),
        (async () => { const p = await page(); await p.click('.cta'); for (const [i, sec] of [8, 9, 9, 7, 9, 8].entries()) { await ahead(p, sec, i); await p.waitForTimeout(1500); await shot(p, `2-play-${['lungs', 'gut', 'kidneys', 'liver', 'heart', 'brain'][i]}`); } await p.context().close(); })(),
        (async () => { const p = await page(); await p.click('.cta'); await p.evaluate(() => { const s = ImmuneTeamNow.state(); s.organ = 4; s.wave = 3; s.germs = []; document.getElementById('where').textContent = TeamText.ORGANS.heart.name[0]; }); await ahead(p, 7.5); await p.evaluate(() => TeamCore.castNet(ImmuneTeamNow.state(), 0)); await p.waitForTimeout(700); await shot(p, '3-colony'); await p.click('#bPause'); await p.waitForTimeout(400); await p.locator('.plain').nth(1).click(); await p.waitForTimeout(1500); await shot(p, '6-result'); await p.context().close(); })(),
        (async () => { const p = await page(); await p.locator('.plain').nth(0).click(); await p.click('.cta'); await ahead(p, 24); await p.waitForTimeout(1500); await shot(p, '4-two-together'); await p.context().close(); })(),
        (async () => { const p = await page(); await p.locator('.plain').nth(1).click(); await p.waitForTimeout(400); await shot(p, '5a-duel-how'); await p.click('.cta'); await ahead(p, 16); await p.waitForTimeout(300); await shot(p, '5b-duel'); await p.context().close(); })(),
        (async () => { const p = await page(); await p.locator('.plain').nth(2).click(); await p.waitForTimeout(500); await shot(p, '7-notebook'); await p.context().close(); })(),
    ]);
}));
await browser.close(); server.close();
if (errors.length) { console.error(errors); process.exit(1); }
console.log('shots done');
