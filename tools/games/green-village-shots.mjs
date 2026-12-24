// Ảnh chụp Chip Xây Làng Xanh ở hai cỡ màn hình, xây theo một kế hoạch của máy (green-village-sim.mjs).
//   BASE=http://localhost:3005 node tools/games/green-village-shots.mjs [thư mục]
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { plan } from './green-village-sim.mjs';
const C = createRequire(import.meta.url)('../../public/g/green-village/core.js'), BASE = process.env.BASE ?? 'http://localhost:3005', OUT = process.argv[2] ?? 'docs/nghiep-vu/anh/green-village', KEY = 'v4', steps = plan(KEY, C.rng(4), 6000); mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
async function run(name, viewport, lang) {
    const ctx = await browser.newContext({ viewport, deviceScaleFactor: 2, hasTouch: viewport.width < 900, locale: lang }), page = await ctx.newPage(); page.on('pageerror', (e) => console.log('LỖI', name, e.message)); await ctx.addCookies([{ name: 'language', value: lang, url: BASE }]);
    const shot = async (step) => { await page.waitForTimeout(800); await sharp(await page.screenshot()).webp({ quality: 62 }).toFile(`${OUT}/${step}-${name}${lang === 'vi' ? '' : '-' + lang}.webp`); };
    /** Làm theo kế hoạch tới một ngày, đủ gạch mới đặt. */
    const until = (day) => page.evaluate(([steps, day]) => { const C = VillageCore, g = VillageNow.game(); window.at = window.at || 0; while (g.day < day) { while (at < steps.length) { const no = C.why(g, ...steps[at]); if (no === 'bricks') break; if (!no) C.put(g, ...steps[at]); at++; } C.step(g); } VillageNow.refresh(); }, [steps, day]);
    await page.goto(`${BASE}/g/green-village/index.html`); await page.waitForFunction(() => window.VillageNow); await shot('1-home'); await page.click(`[data-key=${KEY}]`); await shot('2-day-1'); if (lang !== 'vi') return ctx.close();
    await until(9); await page.click('[data-item=tree]'); await shot('3-day-10'); await until(22); await page.click('#bRun'); await shot('4-day-23'); await page.click('#bRun'); await page.click('#bView'); await shot('5-air'); await page.click('#bView'); await shot('6-shade'); await page.click('#bView'); await shot('7-traffic'); await page.click('#bView');
    await page.evaluate(() => { const g = VillageNow.game(); VillageNow.tap(+Object.keys(g.cells).filter((k) => g.cells[k].is === 'house').sort((a, b) => g.cells[b].n - g.cells[a].n)[2]); }); await shot('8-one-home'); await until(29); await page.evaluate(() => VillageNow.pass(1)); await page.waitForTimeout(1600); await shot('9-result'); await page.evaluate(() => VillageNow.home()); await page.click('#book'); await shot('10-notebook'); await ctx.close();
}
await Promise.all([['390x844', { width: 390, height: 844 }, 'vi'], ['1440x900', { width: 1440, height: 900 }, 'vi'], ['390x844', { width: 390, height: 844 }, 'ar'], ['1440x900', { width: 1440, height: 900 }, 'ja']].map((j) => run(...j))); await browser.close(); console.log('xong');
