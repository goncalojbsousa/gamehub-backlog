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
/** Ngày giả của trình duyệt: ngoài mọi mùa sự kiện (Giáng Sinh 18–31/12, Tết 30/1–12/2) để giao diện không có đồ trang trí mùa. */
const CAP_DATE = process.env.CAP_DATE || '2027-03-16T09:00:00+07:00';
const ROOT = path.join(__dirname, '..', '..', '..');
let FX = null;
/** Dữ liệu nhóm giả của tools/screens/group-fixtures.ts, tính ở ngày CAP_DATE. */
function fixtures() {
    if (!FX) FX = JSON.parse(execFileSync(process.execPath, ['--import', path.join(__dirname, 'fake-date.mjs'), '--import', 'tsx', path.join(ROOT, 'tools/screens/group-fixtures.ts')], { cwd: ROOT, encoding: 'utf8', env: { ...process.env, CAP_DATE } }));
    return FX;
}
/** Trả lời các API của trang nhóm gia đình bằng dữ liệu giả, phiên "đã đăng nhập" (như group-shots.cjs). */
async function mockFamily(ctx) {
    const fx = fixtures(), G = fx.GROUP, K = 'FAMILY';
    await ctx.route('**/api/**', (r) => {
        const p = new URL(r.request().url()).pathname;
        const json = (body) => r.fulfill({ json: body });
        if (p === '/api/auth/session') return json({ user: { name: 'Minh', email: 'demo@example.com' }, expires: new Date(Date.parse(CAP_DATE) + 86_400_000).toISOString() });
        if (p === `/api/friends/${G}`) return json(fx[K].board);
        if (p === `/api/friends/${G}/planet/world`) return json({ ...fx.world, group: { id: G, name: fx[K].board.name } });
        if (p === `/api/friends/${G}/planet/log`) return json(fx.log);
        if (p === `/api/friends/${G}/family`) return json(fx.family);
        if (p === `/api/journey/group/${G}`) return json(fx[K].journey);
        if (p === `/api/astro/group/${G}`) return json(fx.astro);
        if (p === `/api/story/${G}`) return json(fx[K].story);
        if (p === '/api/friends') return json(fx[K].groups);
        return r.fulfill({ status: 404, json: {} });
    });
    return G;
}
const OUT = path.join(__dirname, '.cache/cap');
const FFMPEG = process.env.FFMPEG || '/usr/bin/ffmpeg';
const W = 390, H = 844;
const TILE = (c) => `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient></defs><rect width="320" height="200" fill="url(#g)"/></svg>`;
const COLS = [['#93C5FD', '#2563EB'], ['#FDE68A', '#F59E0B'], ['#86EFAC', '#16A34A'], ['#FCA5A5', '#EF4444'], ['#C4B5FD', '#7C3AED'], ['#FDBA74', '#EA580C']];

async function clip(browser, name, fn, seconds, { family = false } = {}) {
    const tmp = fs.mkdtempSync(path.join(OUT, '.rec-'));
    const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'vi-VN', recordVideo: { dir: tmp, size: { width: W, height: H } } });
    let k = 0;
    await ctx.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (r) => {
        const type = r.request().resourceType();
        if (type === 'image') return r.fulfill({ contentType: 'image/svg+xml', body: TILE(COLS[k++ % COLS.length]) });
        return r.abort();
    });
    await ctx.clock.install({ time: new Date(CAP_DATE) });
    await ctx.addInitScript(() => {
        Object.defineProperty(navigator, 'deviceMemory', { get: () => 8 });
        Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 });
    });
    if (family) await mockFamily(ctx);
    else await ctx.route('**/api/auth/session', (r) => r.fulfill({ contentType: 'application/json', body: 'null' })); // signed out: NextAuth reads {} as a session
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
    const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
    const want = process.argv.slice(2);
    const on = (n) => !want.length || want.includes(n);
    if (on('catalog')) await clip(b, 'catalog', async (p) => {
        await p.goto(BASE + '/play', { waitUntil: 'load' });
        await p.evaluate(() => window.scrollTo(0, 560));
        await p.waitForTimeout(700);
        const s = Date.now();
        // cuộn mượt xuống qua các kệ
        void p.evaluate(async () => { for (let i = 0; i < 200; i++) { window.scrollBy(0, 4); await new Promise((r) => setTimeout(r, 30)); } });
        return null && s;
    }, 7);
    if (on('merge')) await clip(b, 'merge', async (p) => {
        await p.goto(BASE + '/g/merge-2048.html', { waitUntil: 'load' });
        await p.waitForTimeout(500);
        await p.getByRole('button', { name: /start|bắt đầu/i }).first().click().catch(() => {});
        void (async () => { for (const k of ['ArrowLeft', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp']) { await p.waitForTimeout(450); await p.keyboard.press(k).catch(() => {}); } })().catch(() => {});
        return null;
    }, 6);
    if (on('family')) await clip(b, 'family', async (p) => {
        await p.goto(BASE + '/family', { waitUntil: 'load' });
        await p.waitForTimeout(400);
        const box = p.getByPlaceholder(/ABCD/).first();
        await box.scrollIntoViewIfNeeded().catch(() => {});
        void (async () => { await p.waitForTimeout(600); await box.click().catch(() => {}); for (const ch of 'CHIP2026') { await p.keyboard.type(ch); await p.waitForTimeout(220); } })().catch(() => {});
        return null;
    }, 5);
    if (on('snow')) await clip(b, 'snow', async (p) => {
        await p.goto(BASE + '/g/snow-duel.html', { waitUntil: 'load' });
        await p.waitForTimeout(500);
        await p.getByRole('button', { name: /start|bắt đầu/i }).first().click().catch(() => {});
        void (async () => { for (let i = 0; i < 3; i++) { await p.waitForTimeout(500); await p.mouse.move(150, 500); await p.mouse.down(); await p.mouse.move(120 - i * 15, 600, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(300); await p.getByRole('button', { name: /ném|throw/i }).first().click().catch(() => {}); await p.waitForTimeout(900); } })().catch(() => {});
        return null;
    }, 6);
    if (on('familyqr')) await clip(b, 'familyqr', async (p) => {
        await p.goto(`${BASE}/family/${fixtures().GROUP}`, { waitUntil: 'load' });
        const qr = p.locator('div[role="img"]:has(svg)').first();
        await qr.waitFor({ timeout: 30000 });
        await p.waitForTimeout(800);
        await qr.evaluate((el) => el.scrollIntoView({ block: 'center' })).catch(() => {});
        await p.evaluate(() => window.scrollBy(0, -120));
        await p.waitForTimeout(600);
        void (async () => { for (let i = 0; i < 40; i++) { await p.evaluate(() => window.scrollBy(0, 3)); await p.waitForTimeout(60); } })().catch(() => {});
        return null;
    }, 5, { family: true });
    if (on('earth3d')) await clip(b, 'earth3d', async (p) => {
        await p.goto(`${BASE}/family/${fixtures().GROUP}`, { waitUntil: 'load' });
        await p.getByRole('button', { name: /3D/ }).first().click({ timeout: 30000 });
        await p.waitForTimeout(9000);
        return null;
    }, 8, { family: true });
    await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
