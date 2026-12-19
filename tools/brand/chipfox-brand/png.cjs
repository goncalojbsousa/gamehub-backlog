/**
 * Chụp PNG cho bộ nhận diện: cả trang brand book (2 ảnh), ảnh chia sẻ 1200 × 630, bảng cỡ nhỏ.
 * Offline; font Be Vietnam Pro / Baloo 2 cài trong máy thì chữ minh hoạ đúng font, nếu không
 * thì trình duyệt dùng font thay thế (logo không bị ảnh hưởng vì đã là nét).
 */
const path = require('path');

module.exports = async function png(OUT) {
    const { chromium } = require('playwright');
    const browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
    await page.goto('file://' + path.join(OUT, 'index.html'));
    await page.waitForTimeout(500);
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    const mid = await page.evaluate(() => document.querySelectorAll('section')[5].offsetTop);
    await page.screenshot({ path: path.join(OUT, 'bang-nhan-dien-1.png'), clip: { x: 0, y: 0, width: 1440, height: mid }, fullPage: true });
    await page.screenshot({ path: path.join(OUT, 'bang-nhan-dien-2.png'), clip: { x: 0, y: mid, width: 1440, height: h - mid }, fullPage: true });
    const sizes = await page.evaluate(() => {
        const s = document.querySelectorAll('section')[1];
        const r = s.getBoundingClientRect();
        return { x: r.x, y: r.y + window.scrollY, width: r.width, height: r.height };
    });
    await page.screenshot({ path: path.join(OUT, 'kiem-tra-co-nho.png'), clip: sizes, fullPage: true });
    const share = await browser.newPage({ viewport: { width: 1200, height: 630 } });
    await share.goto('file://' + path.join(OUT, 'ung-dung-chia-se-1200x630.svg'));
    await share.screenshot({ path: path.join(OUT, 'ung-dung-chia-se-1200x630.png') });
    await browser.close();
    console.log('wrote bang-nhan-dien-1.png, bang-nhan-dien-2.png, kiem-tra-co-nho.png, ung-dung-chia-se-1200x630.png');
};
