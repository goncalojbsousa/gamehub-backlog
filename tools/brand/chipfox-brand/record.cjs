/**
 * Quay animatic (docs/video/chip-animatic/animatic.html) thành video bằng Playwright recordVideo,
 * rồi cắt phần trắng đầu và nén H.264 bằng ffmpeg.
 *
 *   node tools/brand/chipfox-brand/film.cjs      # tạo animatic.html trước
 *   node tools/brand/chipfox-brand/record.cjs    # → docs/video/chip-animatic/chip-30s-16x9.mp4, chip-30s-9x16.mp4
 *
 * Không tiếng (bản nháp). Không cần mạng. Cần ffmpeg (biến FFMPEG nếu không ở /usr/bin/ffmpeg).
 */
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..', '..', '..');
const DIR = path.join(ROOT, 'docs/video/chip-animatic');
const FFMPEG = process.env.FFMPEG || '/usr/bin/ffmpeg';

async function shoot(browser, name, w, h, query) {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'chip-anim-'));
    const t0 = Date.now();
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, recordVideo: { dir: tmp, size: { width: w, height: h } } });
    const page = await ctx.newPage();
    await page.goto('file://' + path.join(DIR, 'animatic.html') + query);
    await page.waitForFunction(() => window.__start !== undefined);
    const offset = (Date.now() - t0) / 1000;
    await page.waitForFunction(() => window.__done === true, null, { timeout: 60000 });
    await page.waitForTimeout(500);
    const video = page.video();
    await ctx.close();
    const raw = await video.path();
    const out = path.join(DIR, name);
    // Cắt phần trước khi phim bắt đầu (đo xấp xỉ), giữ đúng 30,5 giây.
    execFileSync(FFMPEG, ['-y', '-loglevel', 'error', '-ss', Math.max(0, offset - 0.1).toFixed(2), '-i', raw, '-t', '30.5', '-c:v', 'libx264', '-preset', 'slow', '-crf', '30', '-pix_fmt', 'yuv420p', '-r', '25', '-movflags', '+faststart', '-an', out]);
    fs.rmSync(tmp, { recursive: true, force: true });
    console.log(name, (fs.statSync(out).size / 1e6).toFixed(2), 'MB');
}

(async () => {
    const browser = await chromium.launch();
    // Ảnh tổng storyboard: 10 khung, lưới 2 cột.
    const frames = fs.readdirSync(DIR).filter((f) => /^khung-\d+\.svg$/.test(f)).sort();
    const sheet = await browser.newPage({ viewport: { width: 1640, height: 900 } });
    await sheet.goto('file://' + path.join(DIR, 'animatic.html') + '?auto=0');
    await sheet.setContent(`<body style="margin:0;background:#1E1B4B;display:grid;grid-template-columns:1fr 1fr;gap:16px;padding:16px">${frames.map((f) => `<img src="file://${path.join(DIR, f)}" style="width:100%">`).join('')}</body>`);
    await sheet.waitForTimeout(500);
    await sheet.screenshot({ path: path.join(DIR, 'storyboard-30s.png'), fullPage: true });
    await sheet.close();
    await shoot(browser, 'chip-30s-16x9.mp4', 1280, 720, '');
    await shoot(browser, 'chip-30s-9x16.mp4', 720, 1280, '?r=916');
    await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
