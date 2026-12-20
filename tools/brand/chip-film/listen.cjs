/**
 * Bản âm thanh để chủ dự án nghe duyệt (không cần xem video):
 *   node tools/brand/chip-film/listen.cjs   → docs/video/chip-phim-intro/nghe-duyet/<phim>-hoan-chinh.m4a, <phim>-nhac-nen.m4a
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const core = require('./core.cjs');
const OUT = path.join(__dirname, '..', '..', '..', 'docs/video/chip-phim-intro/nghe-duyet');
const CACHE = path.join(__dirname, '.cache');
const FFMPEG = process.env.FFMPEG || '/usr/bin/ffmpeg';
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(CACHE, { recursive: true });
for (const [id, film] of [['intro', require('./film-intro.cjs')], ['30s', require('./film-30s.cjs')], ['90s', require('./film-90s.cjs')]]) {
    const cues = path.join(CACHE, `${id}.cues.json`);
    fs.writeFileSync(cues, JSON.stringify(core.cues(film)));
    for (const [mode, name] of [['mix', 'hoan-chinh'], ['music', 'nhac-nen']]) {
        const wav = path.join(CACHE, `${id}-${mode}.wav`);
        execFileSync('python3', [path.join(__dirname, 'audio.py'), cues, wav, mode], { stdio: 'ignore' });
        const out = path.join(OUT, `${id}-${name}.m4a`);
        execFileSync(FFMPEG, ['-y', '-loglevel', 'error', '-i', wav, '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', out]);
        console.log(path.basename(out), (fs.statSync(out).size / 1e6).toFixed(2), 'MB');
    }
}
