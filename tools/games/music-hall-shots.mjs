// Ảnh Chip Hoà Nhạc, điện thoại và máy tính.   node tools/games/music-hall-shots.mjs [thư mục]   (không cần chạy server Next)
import http from 'node:http';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';

const OUT = process.argv[2] || 'docs/nghiep-vu/anh/music-hall'; mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const server = http.createServer((q, r) => { const f = path.join('public', new URL(q.url, 'http://x').pathname); if (!existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); }).listen(0);
const url = `http://localhost:${server.address().port}/g/music-hall/index.html`, browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), errors = [];
const KEPT = { v: 1, level: 1, plays: 9, best: { drum1: 744, trung1: 690, flute1: 512 }, stars: { drum1: 3, trung1: 3, flute1: 2 }, met: ['rice-drum', 'song-drum', 'trung', 'song-trung', 'bamboo-flute', 'song-flute', 'two-beats', 'high-low'] };
/** Plays with small human slips until the song is at `sec`. */
const play = (p, i, sec) => p.evaluate(({ i, sec }) => new Promise((done) => { HallNow.begin(i, 'play'); const hit = {}, v = document.getElementById('view'), go = (t, n) => v.dispatchEvent(new PointerEvent(t, { pointerId: 50 + n.i, clientX: HallNow.laneX(n.lane), clientY: HallNow.geo().hit, bubbles: true, cancelable: true })); (function look() { const g = HallNow.state(); if (g.phase === 'run') { const h = HallNow.heard(); if (h > sec) return done(); for (const n of g.ch.notes) if (!hit[n.i] && h >= n.t + (n.i % 5 === 3 ? 0.1 : 0)) { hit[n.i] = 1; if (n.i % 17 === 11) continue; go('pointerdown', n); setTimeout(() => HallNow.state() && go('pointerup', n), n.hold ? n.d * 1000 + 50 : 60); } } requestAnimationFrame(look); })(); }), { i, sec });
await Promise.all([{ width: 390, height: 844 }, { width: 1440, height: 900 }].flatMap((viewport) => {
    const size = `${viewport.width}x${viewport.height}`;
    const page = async (kept, run) => { const ctx = await browser.newContext({ viewport, deviceScaleFactor: 2, locale: 'vi-VN', hasTouch: viewport.width < 500, isMobile: viewport.width < 500 }), p = await ctx.newPage(); p.on('pageerror', (e) => errors.push(e.message)); if (kept) await p.addInitScript((k) => localStorage.setItem('g9k_music_hall_v1', JSON.stringify(k)), kept); await p.goto(url); await p.waitForFunction(() => window.HallNow); await p.waitForTimeout(700); await run(p, async (name) => { await sharp(await p.screenshot()).webp({ quality: 80 }).toFile(`${OUT}/${name}-${size}.webp`); }); await ctx.close(); };
    return [
        page(null, async (p, shot) => { await shot('1-home'); await p.evaluate(() => HallNow.begin(0, 'play')); await p.waitForTimeout(1800); await shot('2-start'); }),
        page(KEPT, async (p, shot) => { await play(p, 0, 8.4); await shot('3-rice-drum'); await play(p, 1, 9.5); await shot('4-trung'); }),
        page(KEPT, async (p, shot) => { await play(p, 5, 14.2); await shot('5-dan-bau-hold'); await p.evaluate(() => { HallNow.home(); }); await p.waitForTimeout(400); await shot('9-home-later'); }),
        page(KEPT, async (p, shot) => { await play(p, 3, 57); await p.waitForFunction(() => !HallNow.state()); await p.waitForTimeout(2600); await shot('6-result'); }),
        page(KEPT, async (p, shot) => { await p.evaluate(() => HallNow.book(0)); await p.waitForTimeout(500); await shot('7-notebook'); await p.evaluate(() => HallNow.book(2)); await p.waitForTimeout(500); await shot('8-tips'); }),
    ];
})); await browser.close(); server.close(); if (errors.length) throw new Error(errors.join('\n')); console.log(`shots in ${OUT}`);
