// Chụp bản phác "Nuôi Chip" ở 390x844 và 1440x900. Chạy: node docs/brand/nuoi-chip/chup.cjs
// Không gọi mạng: chỉ mở các tệp HTML tĩnh trong thư mục này.
const path = require('path');
const { chromium } = require('playwright');

const dir = __dirname;
const pages = ['1-goc-chip-trang-chu', '2-nha-cua-chip', '3-cho-an-vuot-ve', '4-cham-chip'];
const sizes = [
    { w: 390, h: 844 },
    { w: 1440, h: 900 },
];

(async () => {
    const browser = await chromium.launch();
    for (const name of pages) {
        for (const { w, h } of sizes) {
            const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
            await page.route(/^https?:/, (route) => route.abort());
            await page.goto('file://' + path.join(dir, name + '.html'));
            await page.waitForLoadState('load');
            await page.screenshot({ path: path.join(dir, `${name}-${w}.png`) });
            if (w === 390) {
                const query = name.startsWith('3-') ? '?all' : '';
                await page.goto('file://' + path.join(dir, name + '.html') + query);
                await page.waitForLoadState('load');
                await page.screenshot({ path: path.join(dir, `${name}-${w}-ca-trang.png`), fullPage: true });
            }
            const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
            if (overflow > 0) console.warn(`${name} @${w}: tràn ngang ${overflow}px`);
            await page.close();
        }
    }
    await browser.close();
    console.log('xong');
})();
