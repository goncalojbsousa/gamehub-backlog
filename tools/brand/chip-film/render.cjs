/**
 * Quay phim Chip từng khung (30 khung/giây) bằng Playwright, ghép bằng ffmpeg, kèm âm thanh tự
 * tổng hợp (audio.py) và phụ đề .srt. Không cần mạng.
 *
 *   node tools/brand/chip-film/render.cjs <phim> [tuỳ chọn]
 *     phim:        intro | 30s | 90s | intro3s | 60s (bản rút)
 *     --aspect     169,916,11      khung hình (mặc định 169,916)
 *     --lang       vi | en | none  phụ đề in lên hình (mặc định vi)
 *     --stills     T1,T2,...       chỉ chụp ảnh tĩnh ở các giây đó (PNG) vào .cache/stills
 *     --workers    4               số trang trình duyệt chạy song song
 *     --crf        26              chất lượng H.264 (cao hơn = nhẹ hơn)
 *     --no-audio                   bỏ tiếng
 *     --voice                      thêm giọng đọc AI tạo trên máy (voice.py, voices.json) theo --lang;
 *                                  có sẵn mp4 thì chỉ thay tiếng, giữ nguyên hình (không mã hoá lại video)
 *     --only       c03             chỉ dựng lại một cảnh (kèm 0,4 s chuyển sang cảnh sau) và ghép vào
 *                                  file mp4 đang có; tiếng và .srt làm lại cả phim (nhanh)
 *   Ra: docs/video/chip-phim-intro/<phim>-<khung>-<lang>.mp4, phu-de/<phim>.vi.srt, .en.srt
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const core = require('./core.cjs');

const ROOT = path.join(__dirname, '..', '..', '..');
const OUT = path.join(ROOT, 'docs/video/chip-phim-intro');
const CACHE = path.join(__dirname, '.cache');
const FFMPEG = process.env.FFMPEG || '/usr/bin/ffmpeg';
const FPS = 30;
const FILMS = { intro: './film-intro.cjs', '30s': './film-30s.cjs', '90s': './film-90s.cjs', intro3s: ['./film-cuts.cjs', 'intro3'], '60s': ['./film-cuts.cjs', 'film60'] };

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const flag = (k) => args.includes('--' + k);

async function renderFrames(browser, film, aspect, lang, dir, workers, range) {
    const [W, H] = core.SIZES[aspect];
    const [f0, f1] = range || [0, Math.round(core.duration(film) * FPS)];
    const total = f1 - f0;
    fs.mkdirSync(dir, { recursive: true });
    const t0 = Date.now();
    let done = 0;
    await Promise.all(Array.from({ length: workers }, async (_, k) => {
        const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
        await page.setContent('<html><body style="margin:0;overflow:hidden;background:#fff"><div id="f"></div></body></html>');
        for (let i = f0 + k; i < f1; i += workers) {
            const file = path.join(dir, `f${String(i).padStart(5, '0')}.jpg`);
            const svg = core.frame(film, i / FPS, { aspect, lang, subs: lang !== 'none' });
            await page.evaluate((s) => { document.getElementById('f').innerHTML = s; }, svg);
            await page.screenshot({ path: file, type: 'jpeg', quality: 92, clip: { x: 0, y: 0, width: W, height: H } });
            if (++done % 150 === 0) process.stdout.write(`  ${done}/${total} khung, ${((Date.now() - t0) / done).toFixed(0)} ms/khung\n`);
        }
        await page.close();
    }));
    return total;
}

function audio(film, name, voiceLang) {
    const cueFile = path.join(CACHE, `${name}.cues.json`);
    const wav = path.join(CACHE, `${name}${voiceLang ? '-giong-' + voiceLang : ''}.wav`);
    fs.writeFileSync(cueFile, JSON.stringify(core.cues(film), null, 1));
    const extra = [];
    if (voiceLang) {
        const vo = path.join(CACHE, `${name}-voice-${voiceLang}.wav`);
        execFileSync(process.env.VOICE_PY || 'python3', [path.join(__dirname, 'voice.py'), cueFile, voiceLang, vo], { stdio: 'inherit', env: { ...process.env } });
        extra.push('mix', vo);
    }
    execFileSync('python3', [path.join(__dirname, 'audio.py'), cueFile, wav, ...extra], { stdio: 'inherit' });
    return wav;
}

(async () => {
    const id = args[0];
    if (!FILMS[id]) { console.error('Phim: ' + Object.keys(FILMS).join(' | ')); process.exit(1); }
    const film = Array.isArray(FILMS[id]) ? require(FILMS[id][0])[FILMS[id][1]] : require(FILMS[id]);
    fs.mkdirSync(CACHE, { recursive: true });
    fs.mkdirSync(path.join(OUT, 'phu-de'), { recursive: true });
    const browser = await chromium.launch();
    const stills = opt('stills');
    if (stills) {
        const dir = path.join(CACHE, 'stills');
        fs.mkdirSync(dir, { recursive: true });
        for (const aspect of opt('aspect', '169').split(',')) {
            const [W, H] = core.SIZES[aspect];
            const page = await browser.newPage({ viewport: { width: W, height: H } });
            for (const T of stills.split(',').map(Number)) {
                await page.setContent(`<html><body style="margin:0">${core.frame(film, T, { aspect, lang: opt('lang', 'vi'), subs: opt('lang', 'vi') !== 'none' })}</body></html>`);
                const f = path.join(dir, `${id}-${aspect}-${String(T).replace('.', '_')}.png`);
                await page.screenshot({ path: f });
                console.log(f);
            }
            await page.close();
        }
        await browser.close();
        return;
    }
    for (const lang of ['vi', 'en']) fs.writeFileSync(path.join(OUT, 'phu-de', `${id}.${lang}.srt`), core.srt(film, lang));
    const lang = opt('lang', 'vi');
    const voiceLang = flag('voice') ? (lang === 'en' ? 'en' : 'vi') : null;
    const wav = flag('no-audio') ? null : audio(film, id, voiceLang);
    const outName = (aspect) => path.join(OUT, `chip-${id}-${{ '169': '16x9', '916': '9x16', '11': '1x1' }[aspect]}${lang === 'vi' ? '' : lang === 'none' ? '-sach' : '-' + lang}.mp4`);
    if (voiceLang && !opt('only') && opt('aspect', '169,916').split(',').every((a) => fs.existsSync(outName(a)))) {
        // Hình đã có: chỉ thay tiếng, sao chép nguyên luồng video.
        for (const aspect of opt('aspect', '169,916').split(',')) {
            const out = outName(aspect), tmp = out.replace(/\.mp4$/, '.tmp.mp4');
            execFileSync(FFMPEG, ['-y', '-loglevel', 'error', '-i', out, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '128k', '-shortest', '-movflags', '+faststart', tmp]);
            fs.renameSync(tmp, out);
            console.log(`  → ${path.relative(ROOT, out)} (thay tiếng, giọng ${voiceLang}) ${(fs.statSync(out).size / 1e6).toFixed(2)} MB`);
        }
        await browser.close();
        return;
    }
    const only = opt('only');
    if (only) {
        const sc = core.timeline(film).find((s) => s.id === only);
        if (!sc) throw new Error('Không có cảnh ' + only);
        const a = Math.round(sc.start * FPS), b = Math.min(Math.round(core.duration(film) * FPS), Math.round((sc.start + sc.dur + 0.4) * FPS));
        for (const aspect of opt('aspect', '169,916').split(',')) {
            const out = path.join(OUT, `chip-${id}-${{ '169': '16x9', '916': '9x16', '11': '1x1' }[aspect]}${lang === 'vi' ? '' : lang === 'none' ? '-sach' : '-' + lang}.mp4`);
            if (!fs.existsSync(out)) throw new Error('Chưa có ' + out + ': dựng cả phim trước');
            const dir = path.join(CACHE, `${id}-${aspect}-${lang}-${only}`);
            fs.rmSync(dir, { recursive: true, force: true });
            console.log(`Dựng lại cảnh ${only} (khung ${a}–${b - 1}) của ${path.basename(out)}…`);
            await renderFrames(browser, film, aspect, lang, dir, +opt('workers', 4), [a, b]);
            const tmp = out.replace(/\.mp4$/, '.tmp.mp4');
            const fc = `[0:v]trim=end_frame=${a},setpts=PTS-STARTPTS[v0];[1:v]setpts=PTS-STARTPTS[v1];[0:v]trim=start_frame=${b},setpts=PTS-STARTPTS[v2];[v0][v1][v2]concat=n=3:v=1:a=0[v]`;
            const au = wav ? ['-i', wav] : [];
            execFileSync(FFMPEG, ['-y', '-loglevel', 'error', '-i', out, '-framerate', String(FPS), '-start_number', String(a), '-i', path.join(dir, 'f%05d.jpg'), ...au, '-filter_complex', fc, '-map', '[v]', ...(wav ? ['-map', '2:a', '-c:a', 'aac', '-b:a', '128k', '-shortest'] : ['-map', '0:a?', '-c:a', 'copy']), '-c:v', 'libx264', '-preset', 'slow', '-crf', opt('crf', '26'), '-pix_fmt', 'yuv420p', '-r', String(FPS), '-movflags', '+faststart', tmp]);
            fs.renameSync(tmp, out);
            fs.rmSync(dir, { recursive: true, force: true });
            console.log(`  → ${path.relative(ROOT, out)} ${(fs.statSync(out).size / 1e6).toFixed(2)} MB`);
        }
        await browser.close();
        return;
    }
    for (const aspect of opt('aspect', '169,916').split(',')) {
        const name = `${id}-${aspect}-${lang}`;
        const dir = path.join(CACHE, name);
        fs.rmSync(dir, { recursive: true, force: true });
        console.log(`Dựng ${name}…`);
        await renderFrames(browser, film, aspect, lang, dir, +opt('workers', 4));
        const out = path.join(OUT, `chip-${id}-${{ '169': '16x9', '916': '9x16', '11': '1x1' }[aspect]}${lang === 'vi' ? '' : lang === 'none' ? '-sach' : '-' + lang}.mp4`);
        const a = wav ? ['-i', wav, '-c:a', 'aac', '-b:a', '128k', '-shortest'] : ['-an'];
        execFileSync(FFMPEG, ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(dir, 'f%05d.jpg'), ...a, '-c:v', 'libx264', '-preset', 'slow', '-crf', opt('crf', '26'), '-pix_fmt', 'yuv420p', '-r', String(FPS), '-movflags', '+faststart', out]);
        console.log(`  → ${path.relative(ROOT, out)} ${(fs.statSync(out).size / 1e6).toFixed(2)} MB`);
        if (!flag('keep')) fs.rmSync(dir, { recursive: true, force: true });
    }
    await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
