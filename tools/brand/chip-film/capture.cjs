/**
 * Quay màn hình thật của Game9K cho phim 90 giây (cảnh 3, 4, 5, 8), từ bản build chạy trên máy:
 *   npm run build && NEXT_TELEMETRY_DISABLED=1 npx next start -p 3095   (tắt server sau khi quay)
 *   node tools/brand/chip-film/capture.cjs          → .cache/cap/<đoạn>/f0000.jpg … (30 khung/giây)
 *
 * Người chơi giả: phiên đăng nhập trả "chưa đăng nhập", không gọi mạng ra ngoài (mọi địa chỉ
 * ngoài localhost bị chặn; ảnh ngoài thành ô màu trơn, nên ảnh bìa game bên thứ ba không lộ ra).
 * Khung điện thoại 390 × 844. Đoạn quay:
 *   catalog : /play, cuộn qua các kệ game
 *   merge   : /g/merge-2048.html, bấm Bắt đầu rồi vuốt bằng phím mũi tên
 *   family  : /family, gõ mã mời vào ô "Vào nhóm bằng mã mời"
 *   snow    : /g/snow-duel.html, chọn đấu máy rồi Bắt đầu
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');

const BASE = process.env.CAP_BASE || 'http://localhost:3095';
const OUT = path.join(__dirname, '.cache/cap');
const FFMPEG = process.env.FFMPEG || '/usr/bin/ffmpeg';
const W = 390, H = 844;
const TILE = (c) => `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient></defs><rect width="320" height="200" fill="url(#g)"/></svg>`;
const COLS = [['#93C5FD', '#2563EB'], ['#FDE68A', '#F59E0B'], ['#86EFAC', '#16A34A'], ['#FCA5A5', '#EF4444'], ['#C4B5FD', '#7C3AED'], ['#FDBA74', '#EA580C']];

async function clip(browser, name, fn, seconds) {
    const tmp = fs.mkdtempSync(path.join(OUT, '.rec-'));
    const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'vi-VN', recordVideo: { dir: tmp, size: { width: W, height: H } } });
    let k = 0;
    await ctx.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (r) => {
        const type = r.request().resourceType();
        if (type === 'image') return r.fulfill({ contentType: 'image/svg+xml', body: TILE(COLS[k++ % COLS.length]) });
        return r.abort();
    });
    await ctx.route('**/api/auth/session', (r) => r.fulfill({ contentType: 'application/json', body: 'null' })); // signed out: NextAuth reads {} as a session
    const page = await ctx.newPage();
    const t0 = Date.now();
    const start = await fn(page); // trả về số giây (tính từ lúc mở trang) bắt đầu lấy
    const startAt = start ?? (Date.now() - t0) / 1000;
    await page.waitForTimeout(seconds * 1000);
    const video = page.video();
    await ctx.close();
    const raw = await video.path();
    const dir = path.join(OUT, name);
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
    execFileSync(FFMPEG, ['-loglevel', 'error', '-y', '-ss', startAt.toFixed(2), '-i', raw, '-t', String(seconds), '-vf', 'fps=30', '-q:v', '3', path.join(dir, 'f%04d.jpg')]);
    fs.rmSync(tmp, { recursive: true, force: true });
    const frames = fs.readdirSync(dir).filter((f) => f.endsWith('.jpg')).length;
    fs.writeFileSync(path.join(dir, 'meta.json'), JSON.stringify({ fps: 30, frames, w: W, h: H, base: BASE }));
    console.log(name, frames, 'khung');
}

(async () => {
    fs.mkdirSync(OUT, { recursive: true });
    const b = await chromium.launch();
    const want = process.argv.slice(2);
    const on = (n) => !want.length || want.includes(n);
    if (on('catalog')) await clip(b, 'catalog', async (p) => {
        await p.goto(BASE + '/play', { waitUntil: 'networkidle' });
        await p.evaluate(() => window.scrollTo(0, 560));
        await p.waitForTimeout(700);
        const s = Date.now();
        // cuộn mượt xuống qua các kệ
        void p.evaluate(async () => { for (let i = 0; i < 200; i++) { window.scrollBy(0, 4); await new Promise((r) => setTimeout(r, 30)); } });
        return null && s;
    }, 7);
    if (on('merge')) await clip(b, 'merge', async (p) => {
        await p.goto(BASE + '/g/merge-2048.html', { waitUntil: 'networkidle' });
        await p.waitForTimeout(500);
        await p.getByRole('button', { name: /start|bắt đầu/i }).first().click().catch(() => {});
        void (async () => { for (const k of ['ArrowLeft', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp']) { await p.waitForTimeout(450); await p.keyboard.press(k).catch(() => {}); } }).catch(() => {});
        return null;
    }, 6);
    if (on('family')) await clip(b, 'family', async (p) => {
        await p.goto(BASE + '/family', { waitUntil: 'networkidle' });
        await p.waitForTimeout(400);
        const box = p.getByPlaceholder(/ABCD/).first();
        await box.scrollIntoViewIfNeeded().catch(() => {});
        void (async () => { await p.waitForTimeout(600); await box.click().catch(() => {}); for (const ch of 'CHIP2026') { await p.keyboard.type(ch); await p.waitForTimeout(220); } }).catch(() => {});
        return null;
    }, 5);
    if (on('snow')) await clip(b, 'snow', async (p) => {
        await p.goto(BASE + '/g/snow-duel.html', { waitUntil: 'networkidle' });
        await p.waitForTimeout(500);
        await p.getByRole('button', { name: /start|bắt đầu/i }).first().click().catch(() => {});
        void (async () => { for (let i = 0; i < 3; i++) { await p.waitForTimeout(500); await p.mouse.move(150, 500); await p.mouse.down(); await p.mouse.move(120 - i * 15, 600, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(300); await p.getByRole('button', { name: /ném|throw/i }).first().click().catch(() => {}); await p.waitForTimeout(900); } }).catch(() => {});
        return null;
    }, 6);
    await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
