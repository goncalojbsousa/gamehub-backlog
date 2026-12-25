/**
 * Ảnh poster, thumbnail và ảnh bìa cho phim Chip (cùng nét với phim).
 *   node tools/brand/chip-film/poster.cjs   → docs/video/chip-phim-intro/anh/*.png
 * thumbnail-1280x720 (YouTube), vuong-1080x1080 (Facebook, Instagram), poster-1080x1350,
 * bia-youtube-2560x1440 (vùng an toàn 1546 × 423 ở giữa), bia-facebook-1640x624, cho từng phim.
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const K = require('./kit.cjs');
const Wd = require('./world.cjs');
const { chip, ship, waveArm, r1 } = K;
const N = '#1E1B4B';
const OUT = path.join(__dirname, '..', '..', '..', 'docs/video/chip-phim-intro/anh');

const text = (x, y, s, size, { fill = '#fff', anchor = 'middle', weight = 900, stroke = N, sw = 0.16 } = {}) =>
    `<text x="${x}" y="${y}" font-family="Inter" font-weight="${weight}" font-size="${size}" text-anchor="${anchor}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${r1(size * sw)}" stroke-linejoin="round" paint-order="stroke"` : ''}>${s}</text>`;

/** Nền ngày: trời, đồi, mây (t cố định để ảnh đứng yên đẹp). */
const day = (W, H, gy) => Wd.skyDay(W, H) + Wd.sun(W * 0.88, H * 0.16, Math.min(W, H) * 0.08, 0.4) + Wd.clouds(W, H, 7, { n: 4, seed: 11 }) +
    Wd.hill(W, H, gy - Math.min(W, H) * 0.1, '#86EFAC', { amp: 40, seed: 2 }) + Wd.hill(W, H, gy, '#4ADE80', { amp: 14, seed: 5 }) + Wd.flowers(W, gy + 10, 0.5, 16);
const night = (W, H) => Wd.space(W, H, 1.3, { n: 220 });

function thumb(W, H, film) {
    const gy = H * 0.86;
    const left = film === '90s'
        ? night(W, H) + Wd.earth(W * 0.5, H * 1.05, H * 0.26, 0.3) + Wd.moon(W * 0.93, H * 0.12, H * 0.07)
        : day(W, H, gy);
    const t1 = film === '90s' ? 'Chip giới thiệu' : 'Cùng Chip';
    const t2 = film === '90s' ? 'Game9K' : 'đóng 9KShip!';
    return left +
        ship(W * 0.68, film === '90s' ? H * 0.98 : gy + 6, H * 0.95, { build: 1, legs: film === '90s' ? 0 : 1, flame: film === '90s' ? 0.9 : 0, t: 0.3, face: { mood: 'happy' } }) +
        chip(W * 0.86, H * 1.0, H * 0.62, 0.2, { pose: 'cheer' }, { idle: false }) +
        text(W * 0.05, H * 0.24, t1, H * 0.1, { anchor: 'start' }) + text(W * 0.05, H * 0.38, t2, H * (film === '90s' ? 0.15 : 0.11), { anchor: 'start', fill: '#FBBF24' }) +
        `<g>${Wd.brandLogo(film === '90s' ? 'logo-chipfox-toi' : 'logo-chipfox-sang', W * 0.05 + H * 0.24, H * 0.54, H * 0.48).svg}</g>` +
        `<rect x="${W * 0.05}" y="${H * 0.7}" width="${H * 0.62}" height="${H * 0.1}" rx="${H * 0.05}" fill="#FBBF24" stroke="${N}" stroke-width="5"/>` + text(W * 0.05 + H * 0.31, H * 0.77, 'Một chạm là chơi', H * 0.05, { fill: N, stroke: null });
}
function square(S, film) {
    const gy = S * 0.82;
    return (film === '90s' ? night(S, S) + Wd.earth(S * 0.18, S * 0.86, S * 0.26, 0.3) + Wd.moon(S * 0.88, S * 0.34, S * 0.06) : day(S, S, gy)) +
        ship(S * 0.72, film === '90s' ? S * 0.95 : gy + 6, S * 0.66, { build: 1, legs: film === '90s' ? 0 : 1, flame: film === '90s' ? 0.9 : 0, t: 0.3, face: { mood: 'happy' } }) +
        chip(S * 0.36, gy + 10, S * 0.5, 0.2, { pose: 'wave', mood: 'happy' }, { idle: false }) +
        text(S / 2, S * 0.13, film === '90s' ? 'Chip giới thiệu Game9K' : 'Cùng Chip đóng 9KShip!', S * 0.068) +
        text(S / 2, S * 0.2, 'Chơi để hiểu thế giới, sống để thương nhau', S * 0.032, { weight: 800 }) +
        `<rect x="${S * 0.26}" y="${S * 0.9}" width="${S * 0.48}" height="${S * 0.07}" rx="${S * 0.035}" fill="#fff" stroke="${N}" stroke-width="5"/>` + text(S / 2, S * 0.947, 'game9k.com/chip', S * 0.036, { fill: '#2563EB', stroke: null, weight: 800 });
}
function poster(W, H) {
    const gy = H * 0.7;
    return day(W, H, gy) +
        ship(W * 0.7, gy + 6, H * 0.56, { build: 1, t: 0, face: { mood: 'happy' } }) +
        chip(W * 0.32, gy + 10, H * 0.36, 0.2, { pose: 'wave', mood: 'happy' }, { idle: false }) +
        `<rect y="${H * 0.74}" width="${W}" height="${H * 0.26}" fill="#fff"/>` +
        Wd.brandLogo('lockup-game9k-sang', W / 2, H * 0.81, W * 0.8).svg +
        text(W / 2, H * 0.9, 'Chơi để hiểu thế giới, sống để thương nhau.', W * 0.038, { fill: N, stroke: null, weight: 800 }) +
        text(W / 2, H * 0.95, 'Một chạm là chơi · game9k.com/chip', W * 0.034, { fill: '#2563EB', stroke: null, weight: 700 }) +
        text(W / 2, H * 0.1, 'Cùng Chip', W * 0.1) + text(W / 2, H * 0.19, 'khám phá vũ trụ!', W * 0.08, { fill: '#FBBF24' });
}
function youtubeCover(W, H) {
    // vùng an toàn 1546 × 423 ở giữa: chữ và logo nằm trong đó
    const gy = H * 0.66;
    return day(W, H, gy) + ship(W * 0.67, gy + 6, H * 0.46, { build: 1, t: 0, face: { mood: 'happy' } }) +
        chip(W * 0.77, gy + 8, H * 0.32, 0.2, { pose: 'cheer' }, { idle: false }) +
        Wd.brandLogo('logo-chipfox-sang', W * 0.33, H * 0.44, 820).svg +
        text(W * 0.33, H * 0.6, 'Chơi để hiểu thế giới, sống để thương nhau', 52, { weight: 800 });
}
function facebookCover(W, H) {
    const gy = H * 0.84;
    return day(W, H, gy) + ship(W * 0.82, gy + 6, H * 0.86, { build: 1, t: 0, face: { mood: 'happy' } }) +
        chip(W * 0.66, gy + 8, H * 0.56, 0.2, { pose: 'wave', mood: 'happy' }, { idle: false }) +
        Wd.brandLogo('lockup-game9k-sang', W * 0.3, H * 0.42, W * 0.42).svg.replace('<svg', '<svg') +
        text(W * 0.3, H * 0.66, 'Một chạm là chơi', H * 0.08, { weight: 900 });
}

const JOBS = [
    ['thumbnail-30s-1280x720', 1280, 720, () => thumb(1280, 720, '30s')],
    ['thumbnail-90s-1280x720', 1280, 720, () => thumb(1280, 720, '90s')],
    ['vuong-30s-1080x1080', 1080, 1080, () => square(1080, '30s')],
    ['vuong-90s-1080x1080', 1080, 1080, () => square(1080, '90s')],
    ['poster-1080x1350', 1080, 1350, () => poster(1080, 1350)],
    ['bia-youtube-2560x1440', 2560, 1440, () => youtubeCover(2560, 1440)],
    ['bia-facebook-1640x624', 1640, 624, () => facebookCover(1640, 624)],
];

(async () => {
    fs.mkdirSync(OUT, { recursive: true });
    const b = await chromium.launch();
    for (const [name, W, H, fn] of JOBS) {
        const p = await b.newPage({ viewport: { width: W, height: H } });
        await p.setContent(`<html><body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${fn()}</svg></body></html>`);
        await p.screenshot({ path: path.join(OUT, name + '.png') });
        await p.close();
        console.log(name, (fs.statSync(path.join(OUT, name + '.png')).size / 1e3).toFixed(0), 'KB');
    }
    await b.close();
})();
