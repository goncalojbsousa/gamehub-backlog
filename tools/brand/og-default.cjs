/**
 * Draws public/og-default.jpg, the 1200x630 preview Facebook, Zalo and X show for
 * pages without their own image: logo A "Huy hiệu" (docs/brand/README.md) on the
 * night background, the tagline, and Chip the fox waving.
 *
 *   node tools/brand/og-default.cjs
 *
 * Needs Playwright's Chromium. Font: Be Vietnam Pro Black (SIL OFL), already in the repo.
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '../..');
const b64 = (p) => fs.readFileSync(path.join(root, p)).toString('base64');
const logo = `data:image/svg+xml;base64,${b64('public/press/game9k-logo-dark.svg')}`;
const chip = `data:image/svg+xml;base64,${b64('public/brand/chip-fox/chip-wave.svg')}`;
const font = `data:font/woff2;base64,${b64('src/components/family-hub/fonts/be-vietnam-pro-900.woff2')}`;

// A few fixed stars, so every run draws the same picture.
const stars = [[70, 80, 3], [180, 520, 2], [330, 60, 2], [520, 570, 3], [640, 40, 2], [760, 110, 2],
    [1110, 70, 3], [1160, 300, 2], [1020, 590, 2], [880, 560, 3], [40, 330, 2], [600, 300, 2]]
    .map(([x, y, r]) => `<i style="left:${x}px;top:${y}px;width:${r * 2}px;height:${r * 2}px"></i>`).join('');

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: BVP; src: url(${font}) format('woff2'); font-weight: 900; }
* { margin: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; overflow: hidden; font-family: BVP, sans-serif;
  background: radial-gradient(circle at 78% 55%, #2B2A7A 0%, rgba(43,42,122,0) 45%), linear-gradient(135deg, #0B1026 0%, #1E1B4B 100%); }
i { position: absolute; border-radius: 50%; background: #FBBF24; opacity: .55; }
.left { position: absolute; left: 80px; top: 0; bottom: 0; width: 640px; display: flex; flex-direction: column; justify-content: center; gap: 36px; }
.left img { width: 600px; }
h1 { color: #fff; font-size: 50px; line-height: 1.2; font-weight: 900; letter-spacing: -.5px; }
h1 b { color: #FBBF24; font-weight: 900; }
.url { display: inline-block; color: #BFDBFE; font-size: 28px; font-weight: 900; letter-spacing: 1px; }
.chip { position: absolute; right: 40px; bottom: 0; height: 560px; }
</style></head><body>${stars}
<div class="left"><img src="${logo}" alt=""><h1>Game hay chọn lọc,<br><b>cả nhà cùng chơi</b></h1><span class="url">game9k.com</span></div>
<img class="chip" src="${chip}" alt="">
</body></html>`;

(async () => {
    const browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
    await page.setContent(html);
    await page.evaluate(() => document.fonts.ready);
    const out = path.join(root, 'public/og-default.jpg');
    await page.screenshot({ path: out, type: 'jpeg', quality: 88 });
    await browser.close();
    console.log(`${out}: ${fs.statSync(out).size} bytes`);
})();
