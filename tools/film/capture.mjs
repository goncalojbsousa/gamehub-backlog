#!/usr/bin/env node
/**
 * Quay màn hình giao diện thật của Game9K cho phim 08 (cảnh 4a, 4b, 4c, 6, 9).
 *
 *   node tools/film/capture.mjs            # quay mọi cảnh còn thiếu
 *   node tools/film/capture.mjs --force    # quay lại hết
 *   node tools/film/capture.mjs home mm    # chỉ vài cảnh
 *
 * Ghi vào tools/film/.cache/captures/<tên>/: f0000.jpg, f0001.jpg ... và meta.json
 * ({ fps, frames, w, h, ... }). Khung điện thoại 390×844, deviceScaleFactor 2.
 *
 * - home  : trang chủ thật (FILM_SITE, mặc định https://game9khub.vercel.app), chụp cả
 *           trang để phim tự cuộn mượt; ảnh bìa game bên thứ ba bị làm mờ (docs/video/README).
 *           Rồi chạm thẻ "Ghép số 2048" và quay trang mở ra.
 * - mm    : Tính nhẩm 60 giây (/g/mental-math.html), bấm đúng đáp án, đồng hồ ảo 30 fps.
 * - sys   : /journey/system, bấm "Xem 3D", quay hệ Mặt Trời 3D.
 * - earth : Trái Đất 3D của repo (src/features/pocket-world, bản build local như
 *           tools/planets/shoot.mjs): cối xay gió, mây.
 * - lab   : /journey/system/lab (Phòng thí nghiệm quỹ đạo) cho màn hình điện thoại cảnh 9.
 */
import { mkdirSync, writeFileSync, existsSync, rmSync, mkdtempSync, createReadStream } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join, resolve, extname } from 'node:path';
import { chromium } from 'playwright';

const root = resolve(new URL('../..', import.meta.url).pathname);
const cache = join(root, 'tools/film/.cache/captures');
const SITE = process.env.FILM_SITE || 'https://game9khub.vercel.app';
const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'vi-VN' };
const args = process.argv.slice(2);
const force = args.includes('--force');
const wanted = args.filter((a) => !a.startsWith('--'));
const FPS = 30;

/** Làm mờ ảnh bìa không phải game tự làm (ảnh tự làm nằm ở /g/covers/). */
const BLUR_CSS = `img:not([src*="covers"]):not([src*="logo"]):not([src^="data:"]):not([src*="icon"]):not([src*="planets"]){filter:blur(12px) saturate(1.15)!important}
nextjs-portal{display:none!important}
.fixed.bottom-4.right-4{display:none!important}`;

function out(name) {
    const dir = join(cache, name);
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });
    return dir;
}
const pad = (i) => String(i).padStart(4, '0');

async function shootLoop(page, dir, frames, step) {
    for (let i = 0; i < frames; i++) {
        if (step) await step(i);
        await page.screenshot({ path: join(dir, `f${pad(i)}.jpg`), type: 'jpeg', quality: 90 });
        await page.clock.runFor(1000 / FPS);
    }
}

const jobs = {
    async home(browser) {
        const dir = out('home');
        const ctx = await browser.newContext(PHONE);
        const page = await ctx.newPage();
        await page.goto(SITE + '/', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
        await page.addStyleTag({ content: BLUR_CSS });
        // Cuộn hết trang một lượt để ảnh lười tải hiện ra.
        for (let y = 0; y < 5000; y += 400) { await page.evaluate((v) => window.scrollTo(0, v), y); await page.waitForTimeout(250); }
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(1200);
        const card = page.getByText('Ghép số 2048', { exact: true }).first();
        const box = await card.evaluate((el) => {
            const a = el.closest('a') || el;
            const r = a.getBoundingClientRect();
            return { x: r.x + r.width / 2, y: r.y + window.scrollY + r.height * 0.4, w: r.width, h: r.height };
        });
        const height = Math.min(3400, await page.evaluate(() => document.documentElement.scrollHeight));
        await page.screenshot({ path: join(dir, 'full.jpg'), type: 'jpeg', quality: 90, clip: { x: 0, y: 0, width: 390, height }, fullPage: true });
        // Chạm thẻ thật, quay trang mở ra (thời gian thật, ghi mốc từng khung).
        await page.evaluate((y) => window.scrollTo(0, Math.max(0, y - 420)), box.y);
        await page.waitForTimeout(500);
        const scrollY = await page.evaluate(() => window.scrollY);
        await page.screenshot({ path: join(dir, 'before.jpg'), type: 'jpeg', quality: 90 });
        await card.click();
        const t0 = Date.now();
        const times = [];
        let i = 0;
        let started = false, moves = 0;
        await page.addStyleTag({ content: BLUR_CSS }).catch(() => {});
        while (Date.now() - t0 < 9000) {
            await page.screenshot({ path: join(dir, `f${pad(i)}.jpg`), type: 'jpeg', quality: 90 });
            times.push((Date.now() - t0) / 1000);
            i++;
            const el = Date.now() - t0;
            if (!started && el > 2600) {
                started = true;
                await page.addStyleTag({ content: BLUR_CSS }).catch(() => {});
                for (const f of page.frames()) {
                    const b = f.getByText('Bắt đầu', { exact: true });
                    if (await b.count().catch(() => 0)) { await b.first().click({ timeout: 2000 }).catch(() => {}); break; }
                }
            } else if (started && el > 4200 + moves * 700 && moves < 6) {
                await page.keyboard.press(['ArrowLeft', 'ArrowDown', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'][moves]);
                moves++;
            }
        }
        writeFileSync(join(dir, 'meta.json'), JSON.stringify({ w: 780, h: 1688, fullHeight: height, tap: box, scrollY, frames: i, times, url: page.url() }, null, 1));
        await ctx.close();
    },

    async mm(browser) {
        const dir = out('mm');
        const ctx = await browser.newContext(PHONE);
        const page = await ctx.newPage();
        await page.clock.install();
        await page.goto(SITE + '/g/mental-math.html', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
        await page.clock.runFor(1500);
        await page.getByText('Bắt đầu').first().click();
        await page.clock.runFor(800);
        const taps = [];
        await shootLoop(page, dir, 150, async (i) => {
            if (i % 30 === 12) {
                const pt = await page.evaluate(() => {
                    const q = document.getElementById('sum').textContent.replace(/[=?]/g, '').replace(/×|x/g, '*').replace(/÷|:/g, '/').replace(/−|–/g, '-');
                    const ans = Function('return (' + q + ')')();
                    const b = [...document.querySelectorAll('#answers button')].find((x) => Number(x.textContent) === ans);
                    if (!b) return null;
                    const r = b.getBoundingClientRect();
                    return { x: r.x + r.width / 2, y: r.y + r.height / 2, value: ans };
                });
                if (pt) { taps.push({ frame: i, ...pt }); await page.touchscreen.tap(pt.x, pt.y); }
            }
        });
        writeFileSync(join(dir, 'meta.json'), JSON.stringify({ fps: FPS, frames: 150, w: 780, h: 1688, taps }, null, 1));
        await ctx.close();
    },

    async sys(browser) {
        const dir = out('sys');
        const ctx = await browser.newContext(PHONE);
        const page = await ctx.newPage();
        await page.goto(SITE + '/journey/system', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
        await page.addStyleTag({ content: BLUR_CSS });
        await page.getByText('Xem 3D').first().click();
        await page.waitForTimeout(6000);
        // Khung 3D chiếm đầu màn hình.
        await page.evaluate(() => {
            const c = document.querySelector('canvas');
            if (c) c.scrollIntoView({ block: 'center' });
        });
        await page.waitForTimeout(1500);
        const t0 = Date.now(); const times = []; let i = 0;
        const cb = await page.locator('canvas').first().boundingBox();
        const cx = cb.x + cb.width / 2, cy = cb.y + cb.height / 2;
        await page.mouse.move(cx - 80, cy);
        await page.mouse.down();
        while (i < 90) {
            await page.mouse.move(cx - 80 + i * 1.8, cy + Math.sin(i / 20) * 12, { steps: 2 });
            await page.screenshot({ path: join(dir, `f${pad(i)}.jpg`), type: 'jpeg', quality: 90 });
            times.push((Date.now() - t0) / 1000);
            i++;
        }
        await page.mouse.up();
        writeFileSync(join(dir, 'meta.json'), JSON.stringify({ frames: i, times, w: 780, h: 1688 }, null, 1));
        await ctx.close();
    },

    async lab(browser) {
        const dir = out('lab');
        const ctx = await browser.newContext(PHONE);
        const page = await ctx.newPage();
        await page.goto(SITE + '/journey/system/lab', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
        await page.addStyleTag({ content: BLUR_CSS });
        await page.waitForTimeout(2500);
        await page.evaluate(() => { const c = document.querySelector('canvas'); if (c) c.scrollIntoView({ block: 'center' }); });
        await page.waitForTimeout(2000);
        await page.getByRole('button', { name: /Chạy/ }).first().click().catch((e) => console.log('  không bấm được Chạy', e.message));
        await page.waitForTimeout(1500);
        const t0 = Date.now(); const times = []; let i = 0;
        while (Date.now() - t0 < 5000) {
            await page.screenshot({ path: join(dir, `f${pad(i)}.jpg`), type: 'jpeg', quality: 90 });
            times.push((Date.now() - t0) / 1000);
            i++;
        }
        writeFileSync(join(dir, 'meta.json'), JSON.stringify({ frames: i, times, w: 780, h: 1688 }, null, 1));
        await ctx.close();
    },

    async earth(browser) {
        const { build } = await import('esbuild');
        const dir = out('earth');
        const tmp = mkdtempSync(join(tmpdir(), 'film-earth-'));
        writeFileSync(join(tmp, 'entry.ts'), `
import { PocketWorldController } from ${JSON.stringify(join(root, 'src/features/pocket-world/three/PocketWorldScene'))};
const world = new PocketWorldController(document.getElementById('c')!, () => {});
world.setReadOnly(true);
world.setAutoRotate(true);
world.setWorldTheme('earth' as never, false);
(window as any).world = world;
`);
        await build({ entryPoints: [join(tmp, 'entry.ts')], bundle: true, format: 'esm', outfile: join(tmp, 'entry.js'), logLevel: 'error' });
        writeFileSync(join(tmp, 'index.html'), '<!doctype html><meta charset="utf-8"><style>html,body,#c{margin:0;width:100%;height:100%;overflow:hidden;background:#0b1026}</style><div id="c"></div><script type="module" src="/entry.js"></script>');
        const server = createServer((req, res) => {
            const f = join(tmp, req.url.split('?')[0] === '/' ? 'index.html' : req.url.split('?')[0]);
            if (!existsSync(f)) return res.writeHead(404).end();
            res.writeHead(200, { 'content-type': extname(f) === '.js' ? 'text/javascript' : 'text/html' });
            createReadStream(f).pipe(res);
        }).listen(0);
        const ctx = await browser.newContext({ ...PHONE, deviceScaleFactor: 1.5 });
        const page = await ctx.newPage();
        await page.clock.install();
        await page.goto(`http://localhost:${server.address().port}/`);
        for (let k = 0; k < 40; k++) { await page.clock.runFor(100); await page.waitForTimeout(100); }
        // SwiftShader vẽ cảnh này rất chậm (~15 giây một khung): 50 khung, phát 15 khung/giây.
        for (let i = 0; i < 50; i++) {
            await page.screenshot({ path: join(dir, `f${pad(i)}.jpg`), type: 'jpeg', quality: 90 });
            await page.clock.runFor(1000 / 30);
        }
        writeFileSync(join(dir, 'meta.json'), JSON.stringify({ fps: 15, frames: 50, w: 585, h: 1266 }, null, 1));
        await ctx.close();
        server.close();
    },
};

const names = wanted.length ? wanted : Object.keys(jobs);
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
    for (const n of names) {
        if (!jobs[n]) throw new Error('Không có cảnh quay ' + n);
        if (!force && existsSync(join(cache, n, 'meta.json'))) { console.log(`= ${n} (đã có)`); continue; }
        console.log(`… ${n}`);
        const t = Date.now();
        await jobs[n](browser);
        console.log(`✓ ${n} ${((Date.now() - t) / 1000).toFixed(0)}s`);
    }
} finally {
    await browser.close();
}
