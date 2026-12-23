/**
 * Vẽ public/assets/og-<mã>.jpg (1200x630) cho các ngôn ngữ có trong OG_OWN của build.mjs, ảnh Facebook, Zalo, LinkedIn hiện khi chia sẻ.
 *   node sites/9kholdings/og.cjs
 * Cần Chromium của Playwright.
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const A = path.join(__dirname, 'public/assets');
const uri = (f, type) => `data:${type};base64,${fs.readFileSync(path.join(A, f)).toString('base64')}`;
const html = (l, h1) => `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:B;font-weight:700;src:url(${uri('fonts/be-vietnam-pro-latin-700.woff2', 'font/woff2')})}
@font-face{font-family:B;font-weight:700;unicode-range:U+0102-0103,U+0110-0111,U+01A0-01B0,U+0300-0323,U+1EA0-1EF9;src:url(${uri('fonts/be-vietnam-pro-vietnamese-700.woff2', 'font/woff2')})}
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;overflow:hidden;background:#1d4ed8;color:#fff;font:700 30px/1.2 B}
h1{position:absolute;left:64px;top:190px;width:530px;font-size:${h1.length > 32 ? 50 : 62}px;line-height:1.12;letter-spacing:-1.5px}
b{position:absolute;left:64px;top:64px;font-size:36px}p{position:absolute;left:64px;bottom:60px;font-size:28px}
.g{position:absolute;left:640px;top:84px;height:560px;border:10px solid #fff;border-radius:24px}.c{position:absolute;left:520px;bottom:-8px;width:250px}</style>
<b>9K Holdings</b><h1>${h1}</h1><p>9kholdings.com</p><img class="g" src="${uri(`hero-${l === 'vi' ? 'vi' : 'en'}.webp`, 'image/webp')}"><img class="c" src="${uri('chip-wave.svg', 'image/svg+xml')}">`;
(async () => {
    const b = await chromium.launch();
    for (const l of ['vi', 'en', 'es', 'fr', 'pt', 'it']) {
        const h1 = fs.readFileSync(path.join(__dirname, 'public', l === 'vi' ? '' : l, 'index.html'), 'utf8').match(/<h1>(.*?)<\/h1>/)[1];
        const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
        await p.setContent(html(l, h1));
        await p.evaluate(() => document.fonts.ready);
        await p.screenshot({ path: path.join(A, `og-${l}.jpg`), type: 'jpeg', quality: 84 });
    }
    await b.close();
})();
