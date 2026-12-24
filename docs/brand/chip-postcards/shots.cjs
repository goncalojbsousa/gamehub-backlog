// Chụp ba trang phác ở 390x844 và 1440x900. Chạy: node docs/brand/chip-postcards/shots.cjs
// Ảnh PNG đổi sang WebP trong tài liệu: python3 (PIL), chất lượng 86.
// Không gọi mạng: chỉ mở các tệp HTML tĩnh trong thư mục này.
const path = require('path');
const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch();
    let bad = 0;
    for (const name of ['1-postcard-open', '2-postcard-locked', '3-collection']) {
        for (const [width, height] of [[390, 844], [1440, 900]]) {
            const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2 });
            page.on('pageerror', (e) => { bad++; console.error(name, e.message); });
            await page.route(/^https?:/, (route) => route.abort());
            await page.goto('file://' + path.join(__dirname, name + '.html'));
            await page.screenshot({ path: path.join(__dirname, `${name}-${width}.png`) });
            const m = await page.evaluate(() => ({
                over: document.documentElement.scrollWidth - innerWidth,
                broken: [...document.images].filter((i) => !i.naturalWidth).length,
                main: Math.round(document.querySelector('.btn.main').getBoundingClientRect().bottom),
                full: document.documentElement.scrollHeight,
            }));
            if (m.over > 0 || m.broken || m.main > height) bad++;
            console.log(name, width, m);
            if (width === 390 && m.full > height) await page.screenshot({ path: path.join(__dirname, `${name}-390-full.png`), fullPage: true });
            await page.close();
        }
    }
    await browser.close();
    process.exit(bad ? 1 : 0);
})();
