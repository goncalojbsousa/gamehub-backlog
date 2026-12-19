#!/usr/bin/env node
/**
 * Dựng phim 08 "Chơi để hiểu thế giới, sống để thương nhau" (docs/video/08-phim-gia-tri-cot-loi.md).
 *
 *   node tools/film/render.mjs                    # quay màn hình (nếu thiếu) + dựng bản 90s, 30s, 15s
 *   node tools/film/render.mjs --versions 90      # chỉ bản 90 giây
 *   node tools/film/render.mjs --scenes s01,s10   # chỉ dựng lại hai cảnh logo, giữ các cảnh khác trong cache
 *   node tools/film/render.mjs --still s05@6.5    # chỉ chụp một khung (giờ trong cảnh) ra .cache/still-s05-6.5.png
 *
 * Từng cảnh là một trang HTML/SVG/Canvas (tools/film/page/), Chromium của Playwright chụp từng
 * khung 1920×1080 ở 30 khung/giây, ffmpeg nén H.264. Nhạc nền và tiếng "pop", "ting" do
 * tools/film/audio.py tự tổng hợp (không dùng nhạc của ai). Không có lời đọc: lời đọc nằm ở phụ đề.
 *
 * Ra: tools/film/out/game9k-08-{90,30,15}s.mp4 (thư mục bị .gitignore) và ảnh xem trước
 * docs/video/film-08/*.png (bản 90 giây).
 */
import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdirSync, statSync, writeFileSync, rmSync } from 'node:fs';
import { join, resolve, extname } from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { chromium } from 'playwright';

const root = resolve(new URL('../..', import.meta.url).pathname);
const film = join(root, 'tools/film');
const cache = join(film, '.cache');
const outDir = join(film, 'out');
const previews = join(root, 'docs/video/film-08');
const FFMPEG = process.env.FFMPEG || '/usr/bin/ffmpeg';
const FPS = 30;

const argv = process.argv.slice(2);
const opt = (name, def) => { const i = argv.indexOf('--' + name); return i >= 0 ? argv[i + 1] : def; };
const versions = opt('versions', '90,30,15').split(',');
const onlyScenes = opt('scenes', '') ? opt('scenes').split(',') : null;
const still = opt('still', '');
const noPreview = argv.includes('--no-preview');

function run(cmd, args) {
    const r = spawnSync(cmd, args, { stdio: ['ignore', 'inherit', 'inherit'] });
    if (r.status !== 0) throw new Error(`${cmd} ${args.join(' ')} → ${r.status}`);
}

// 1. Quay màn hình giao diện thật nếu chưa có.
if (!still) run('node', [join(film, 'capture.mjs')]);

// 2. Máy chủ tĩnh cho trang dựng phim (gốc là repo: cần node_modules/three, public/, .cache/captures).
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp' };
const server = createServer((req, res) => {
    const p = decodeURIComponent(req.url.split('?')[0]);
    const f = join(root, p);
    if (!f.startsWith(root) || !existsSync(f) || statSync(f).isDirectory()) return res.writeHead(404).end();
    res.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream', 'cache-control': 'max-age=3600' });
    createReadStream(f).pipe(res);
}).listen(0);
const base = `http://localhost:${server.address().port}`;

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--font-render-hinting=none'] });

async function openFilm(ver) {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
    page.on('pageerror', (e) => console.error('  lỗi trang:', e.message));
    page.on('console', (m) => { if (m.type() === 'error') console.error('  console:', m.text()); });
    await page.goto(`${base}/tools/film/page/index.html`);
    await page.waitForFunction(() => window.FILM, null, { timeout: 60000 });
    await page.evaluate(() => window.FILM.ready);
    const info = await page.evaluate((v) => window.FILM.setup(v), ver);
    return { page, info };
}

const stageShot = (page, type = 'jpeg') => page.locator('#stage').screenshot(type === 'jpeg' ? { type, quality: 93 } : { type });

try {
    if (still) {
        const [id, at] = still.split('@');
        const ver = opt('versions', '90').split(',')[0];
        const { page, info } = await openFilm(ver);
        const sg = info.segs.find((s) => s.id === id);
        if (!sg) throw new Error(`Bản ${ver} không có cảnh ${id}`);
        await page.evaluate((t) => window.FILM.frame(t), sg.start + Number(at || 0));
        const file = join(cache, `still-${id}-${at}.png`);
        writeFileSync(file, await stageShot(page, 'png'));
        console.log('→', file);
    } else {
        mkdirSync(join(cache, 'seg'), { recursive: true });
        mkdirSync(outDir, { recursive: true });
        for (const ver of versions) {
            const t0 = Date.now();
            const { page, info } = await openFilm(ver);
            console.log(`Bản ${ver}s: ${info.duration}s, ${info.segs.length} cảnh`);
            const list = [];
            for (const [k, sg] of info.segs.entries()) {
                const file = join(cache, 'seg', `${ver}-${String(k).padStart(2, '0')}-${sg.id}.mp4`);
                list.push(file);
                if (existsSync(file) && onlyScenes && !onlyScenes.includes(sg.id)) continue;
                const f0 = Math.round(sg.start * FPS), f1 = Math.round((sg.start + sg.dur) * FPS);
                const ff = spawn(FFMPEG, ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-',
                    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-g', '30', '-movflags', '+faststart', file], { stdio: ['pipe', 'inherit', 'inherit'] });
                const done = new Promise((ok, no) => ff.on('close', (c) => (c === 0 ? ok() : no(new Error('ffmpeg ' + c)))));
                const ts = Date.now();
                for (let f = f0; f < f1; f++) {
                    await page.evaluate((t) => window.FILM.frame(t), f / FPS);
                    const buf = await stageShot(page);
                    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
                }
                ff.stdin.end();
                await done;
                console.log(`  ✓ ${sg.id} ${sg.dur}s (${f1 - f0} khung, ${((Date.now() - ts) / 1000).toFixed(0)}s)`);
            }
            // Ghép hình.
            const listFile = join(cache, `${ver}-list.txt`);
            writeFileSync(listFile, list.map((f) => `file '${f}'`).join('\n'));
            const video = join(cache, `${ver}-video.mp4`);
            run(FFMPEG, ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', listFile, '-c', 'copy', video]);
            // Âm thanh.
            const cues = join(cache, `${ver}-cues.json`);
            writeFileSync(cues, JSON.stringify(info, null, 1));
            const wav = join(cache, `${ver}-audio.wav`);
            run('python3', [join(film, 'audio.py'), cues, wav]);
            const out = join(outDir, `game9k-08-${ver}s.mp4`);
            run(FFMPEG, ['-y', '-loglevel', 'error', '-i', video, '-i', wav, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out]);
            // Phụ đề rời (.srt) để đăng YouTube hoặc thay bằng lời đọc thật.
            const srt = info.subs.map((s, i) => `${i + 1}\n${tc(s.a)} --> ${tc(s.b)}\n${s.who === 'chip' ? 'Chip: ' : ''}${s.text}\n`).join('\n');
            writeFileSync(join(outDir, `game9k-08-${ver}s.srt`), srt);
            console.log(`→ ${out} (${(statSync(out).size / 1e6).toFixed(1)} MB, ${((Date.now() - t0) / 1000).toFixed(0)}s)`);
            if (ver === '90' && !noPreview) {
                mkdirSync(previews, { recursive: true });
                const picks = [['s01', 3.2], ['s02', 6.5], ['s03', 7.5], ['s04', 1.6, 'a'], ['s04', 4.6, 'b'], ['s04', 7.6, 'c'], ['s04', 10.8, 'd'], ['s05', 9.5], ['s06', 2.0], ['s06', 6.5, 'b'], ['s07', 2.6], ['s07', 6.6, 'b'], ['s07', 11.2, 'c'], ['s08', 5.5], ['s09', 6.5], ['s10', 5.2]];
                for (const [id, at, suf] of picks) {
                    const sg = info.segs.find((s) => s.id === id);
                    const png = join(previews, `${id}${suf ? '-' + suf : ''}.png`);
                    run(FFMPEG, ['-y', '-loglevel', 'error', '-ss', String(sg.start + at), '-i', out, '-frames:v', '1', '-vf', 'scale=640:-1', png]);
                }
                console.log(`→ ảnh xem trước: ${previews}`);
            }
            await page.close();
        }
    }
} finally {
    await browser.close();
    server.close();
}

function tc(s) {
    const ms = Math.round(s * 1000), h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, sec = Math.floor(ms / 1000) % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')},${String(ms % 1000).padStart(3, '0')}`;
}
