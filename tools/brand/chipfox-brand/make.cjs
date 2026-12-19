/**
 * Bộ nhận diện ChipFox (Chip) — vẽ bằng mã, không tải gì từ mạng.
 *
 *   node tools/brand/chip-fox/make.cjs           # (nhánh PR #187) tạo bộ hình Chip gốc
 *   node tools/brand/chipfox-brand/make.cjs      # logo, lockup, ứng dụng mẫu → docs/brand/chipfox-brand/*.svg
 *   node tools/brand/chipfox-brand/make.cjs --png  # thêm ảnh PNG (bảng nhận diện, cỡ nhỏ, ứng dụng); cần Playwright
 *
 * Chữ: Baloo 2 ExtraBold (SIL OFL 1.1), tách sẵn thành đường trong glyphs.json (glyphs.py).
 * Màu: lib.cjs `C`. Hình Chip: lấy nguyên từ docs/brand/chip-fox/*.svg.
 */
const fs = require('fs');
const path = require('path');
const L = require('./lib.cjs');
const { C, r1, star, fox, game9k, word, stickerize, faceBadge, tileTiny, ship, placePerson, phone, ripples, svgDoc } = L;

const OUT = path.join(L.ROOT, 'docs/brand/chipfox-brand');
fs.mkdirSync(OUT, { recursive: true });
const files = {};

// ------------------------------------------------------------------ wordmarks
const SIZE = 120; // font size in the master files
const ASC = 0.8, DESC = 0.3; // box above / below the baseline, in em (star dot reaches ~0.78)

function wordmarkChipFox(dark, x0 = 0, base = SIZE * ASC) {
    const ink = dark ? C.white : C.night;
    const fox_ = dark ? C.orange : C.orangeInk;
    return word('ChipFox', SIZE, x0, base, { colors: [ink, ink, ink, ink, fox_, fox_, fox_], starOutline: dark ? C.space : C.night });
}
function wordmarkChip(dark, x0 = 0, base = SIZE * ASC) {
    const ink = dark ? C.white : C.night;
    return word('Chip', SIZE, x0, base, { ink });
}

const H = SIZE * (ASC + DESC);
for (const dark of [false, true]) {
    const t = dark ? 'toi' : 'sang';
    const a = wordmarkChipFox(dark);
    files[`wordmark-chipfox-${t}.svg`] = svgDoc(a.svg, a.w + 8, H, { title: 'ChipFox' });
    const b = wordmarkChip(dark);
    files[`wordmark-chip-${t}.svg`] = svgDoc(b.svg, b.w + 8, H, { title: 'Chip' });
}

// Sticker wordmark (white + night outline, reads on any photo)
{
    const pad = 18;
    const a = word('ChipFox', SIZE, pad, SIZE * ASC + pad, { colors: [C.night, C.night, C.night, C.night, C.orange, C.orange, C.orange] });
    files['wordmark-chipfox-sticker.svg'] = svgDoc(stickerize(a.svg, { white: 16, night: 4 }), a.w + pad * 2 + 4, H + pad * 2, { title: 'ChipFox' });
}

// ------------------------------------------------------------------ icon (face)
files['bieu-tuong-mat.svg'] = svgDoc(faceBadge(), 200, 200, { title: 'Chip' });
files['bieu-tuong-mat-toi.svg'] = svgDoc(faceBadge({ ring: C.gold, bg: C.blue }), 200, 200, { title: 'Chip' });
files['bieu-tuong-nho.svg'] = svgDoc(tileTiny(), 100, 100, { title: 'Chip' });

// ------------------------------------------------------------------ logo (icon + wordmark)
/** Primary horizontal logo: face badge + ChipFox, height = icon height. */
function logo(dark, x = 0, y = 0, h = 140) {
    const s = h / 200;
    const fs_ = h * 0.62; // font size so cap height ≈ 45% of icon
    const gap = h * 0.12;
    const base = y + h * 0.66;
    const ink = dark ? C.white : C.night;
    const w = word('ChipFox', fs_, x + h + gap, base, { colors: [ink, ink, ink, ink, dark ? C.orange : C.orangeInk, dark ? C.orange : C.orangeInk, dark ? C.orange : C.orangeInk], starOutline: dark ? C.space : C.night });
    const badge = dark ? faceBadge({ ring: C.gold, bg: C.blue }) : faceBadge();
    return { svg: `<g transform="translate(${r1(x)} ${r1(y)}) scale(${r1(s * 1000) / 1000})">${badge}</g>${w.svg}`, w: h + gap + w.w, h };
}
for (const dark of [false, true]) {
    const l = logo(dark, 0, 0, 140);
    files[`logo-chipfox-${dark ? 'toi' : 'sang'}.svg`] = svgDoc(l.svg, l.w + 4, 140, { title: 'ChipFox' });
}

// ------------------------------------------------------------------ lockup with Game9K
/**
 * ChipFox logo | divider | Game9K logo. X = height of the ChipFox face badge ÷ 4 (= 35 at
 * 140 px). Clear space all round = 1X; divider sits 1X from each logo.
 */
function lockup(dark) {
    const h = 140, X = h / 4;
    const l = logo(dark, X, X, h);
    const dx = X + l.w + X;
    const g = game9k(dx + X, X + (h - 76) / 2, 76, { dark });
    const W = dx + X + g.w + X, Hh = h + 2 * X;
    const guide = `<rect x="0.5" y="0.5" width="${r1(W - 1)}" height="${r1(Hh - 1)}" fill="none" stroke="${C.coral}" stroke-dasharray="6 6" class="guide"/>`;
    const svg = `${l.svg}<path d="M${r1(dx)} ${r1(X + 16)}V${r1(X + h - 16)}" stroke="${dark ? '#ffffff55' : '#1E1B4B33'}" stroke-width="3" stroke-linecap="round"/>${g.svg}`;
    return { svg, guide, W, H: Hh, X };
}
for (const dark of [false, true]) {
    const k = lockup(dark);
    files[`lockup-game9k-${dark ? 'toi' : 'sang'}.svg`] = svgDoc(k.svg, k.W, k.H, { title: 'ChipFox · Game9K' });
    if (!dark) {
        // Construction drawing: clear-space boxes of size X.
        const X = k.X;
        const boxes = [[0, 0], [k.W - X, 0], [0, k.H - X], [k.W - X, k.H - X]].map(([x, y]) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(X)}" height="${r1(X)}" fill="${C.coral}" opacity="0.18"/>`).join('');
        const lab = `<text x="${r1(X / 2)}" y="${r1(X / 2 + 6)}" font-family="Inter,sans-serif" font-size="16" font-weight="700" fill="${C.coral}" text-anchor="middle">X</text>`;
        files['lockup-khoang-an-toan.svg'] = svgDoc(`<rect width="${k.W}" height="${k.H}" fill="#fff"/>${boxes}${lab}${k.guide}${k.svg}`, k.W, k.H, { title: 'Khoảng an toàn' });
    }
}

// ------------------------------------------------------------------ 9KShip
files['9kship.svg'] = svgDoc(ship({ stage: 'ready', pilot: true }), 240, 300, { title: '9KShip', box: '-20 0 240 300' });
files['9kship-dang-dong.svg'] = svgDoc(ship({ stage: 'half' }), 240, 300, { title: '9KShip đang đóng', box: '-20 0 240 300' });
files['9kship-bay.svg'] = svgDoc(ship({ stage: 'flying', pilot: true }), 240, 320, { title: '9KShip đang bay', box: '-20 0 240 320' });

// ------------------------------------------------------------------ scale with people and ship
{
    const W = 900, Hh = 420, ground = 380;
    const inner = [
        `<rect width="${W}" height="${Hh}" fill="${C.paper}"/>`,
        `<path d="M0 ${ground}H${W}" stroke="${C.night}" stroke-width="3"/>`,
        // ruler: adult = 1.0
        ...[0, 0.25, 0.5, 0.75, 1].map((f) => `<path d="M24 ${r1(ground - 300 * f)}H44" stroke="${C.night}" stroke-width="2"/><text x="50" y="${r1(ground - 300 * f + 5)}" font-family="Inter,sans-serif" font-size="14" fill="${C.night}">${f === 1 ? 'người lớn' : f}</text>`),
        placePerson(110, ground - 300, 300, { shirt: C.blue }),
        placePerson(240, ground - 300, 300, { kind: 'child', shirt: C.grass, hair: '#5B3A29' }),
        fox('chip-toan-than', 350, ground - fox.height('chip-toan-than', 150) + 8, 150),
        `<g transform="translate(560 ${ground - 330}) scale(1.1)">${ship({ stage: 'ready', pilot: false })}</g>`,
        `<g font-family="Inter,sans-serif" font-size="15" fill="${C.night}" text-anchor="middle"><text x="160" y="${Hh - 14}">Người lớn 1,0</text><text x="290" y="${Hh - 14}">Trẻ em 0,72</text><text x="425" y="${Hh - 14}">Chip ≈ 0,5</text><text x="670" y="${Hh - 14}">9KShip ≥ 1,1 (đứng trên chân đáp)</text></g>`,
    ].join('');
    files['ti-le.svg'] = svgDoc(inner, W, Hh, { title: 'Tỉ lệ Chip, người chơi, 9KShip' });
}

// ------------------------------------------------------------------ applications
// 1. Social share 1200 × 630
{
    const W = 1200, Hh = 630;
    const stars = Array.from({ length: 40 }, (_, i) => {
        const x = (i * 263) % W, y = (i * 137) % 360;
        return `<circle cx="${x}" cy="${y}" r="${1 + (i % 3)}" fill="#fff" opacity="${0.3 + (i % 4) * 0.15}"/>`;
    }).join('');
    const g = game9k(70, 520, 64, { dark: true });
    const inner = [
        `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.space}"/><stop offset="1" stop-color="${C.night}"/></linearGradient></defs>`,
        `<rect width="${W}" height="${Hh}" fill="url(#sky)"/>`, stars,
        `<circle cx="1060" cy="110" r="54" fill="#E5E7EB"/><circle cx="1042" cy="96" r="10" fill="#CBD5E1"/><circle cx="1080" cy="128" r="7" fill="#CBD5E1"/>`,
        `<path d="M560 630C600 470 1200 450 1200 630Z" fill="${C.grass}"/><path d="M560 630C600 470 1200 450 1200 630" fill="none" stroke="${C.night}" stroke-width="4"/>`,
        `<g transform="translate(900 150) scale(1.3)">${ship({ stage: 'ready', pilot: false })}</g>`,
        fox('chip-vay-tay', 600, 250, 300),
        `<text x="70" y="150" font-family="'Baloo 2',Inter,sans-serif" font-weight="800" font-size="64" fill="#fff">Cùng Chip</text>`,
        `<text x="70" y="222" font-family="'Baloo 2',Inter,sans-serif" font-weight="800" font-size="64" fill="${C.gold}">đóng 9KShip</text>`,
        `<text x="70" y="290" font-family="'Be Vietnam Pro',Inter,sans-serif" font-weight="800" font-size="30" fill="#fff" opacity="0.9">Chơi game nhỏ, góp từng mảnh tàu,</text>`,
        `<text x="70" y="332" font-family="'Be Vietnam Pro',Inter,sans-serif" font-weight="800" font-size="30" fill="#fff" opacity="0.9">rồi cùng bay tới Mặt Trăng.</text>`,
        `<rect x="70" y="380" width="300" height="64" rx="32" fill="${C.blue}"/><text x="220" y="422" font-family="'Be Vietnam Pro',Inter,sans-serif" font-weight="800" font-size="26" fill="#fff" text-anchor="middle">Một chạm là chơi</text>`,
        g.svg,
        `<text x="${r1(70 + g.w + 20)}" y="562" font-family="'Be Vietnam Pro',Inter,sans-serif" font-weight="800" font-size="26" fill="#fff" opacity="0.85">game9k.com/chip</text>`,
    ].join('');
    files['ung-dung-chia-se-1200x630.svg'] = svgDoc(inner, W, Hh, { title: 'Ảnh chia sẻ ChipFox' });
}

// 2. Sticker sheet (die-cut look)
{
    const W = 900, Hh = 560;
    const cut = (inner, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><g filter="url(#cut)">${inner}</g></g>`;
    const inner = [
        `<defs><filter id="cut" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="9" result="d"/><feFlood flood-color="#fff"/><feComposite in2="d" operator="in" result="w"/><feMorphology in="SourceAlpha" operator="dilate" radius="11" result="d2"/><feFlood flood-color="#0002"/><feComposite in2="d2" operator="in" result="s"/><feOffset in="s" dx="3" dy="5" result="so"/><feMerge><feMergeNode in="so"/><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>`,
        `<rect width="${W}" height="${Hh}" fill="#E2E8F0"/>`,
        cut(fox('chip-vui-mung', 0, 0, 200), 40, 40, 1.1),
        cut(fox('chip-vay-tay', 0, 0, 200), 300, 40, 1.1),
        cut(fox('chip-ngu', 0, 0, 200), 560, 40, 1.1),
        cut(faceBadge(), 60, 300, 1),
        `<g transform="translate(300 320)">${stickerize(word('ChipFox', 92, 0, 92, { colors: [C.night, C.night, C.night, C.night, C.orange, C.orange, C.orange] }).svg, { white: 14, night: 4 })}</g>`,
        `<g transform="translate(330 430)">${stickerize(word('Chip', 80, 0, 80, { ink: C.blue }).svg, { white: 14, night: 4 })}</g>`,
        cut(`<g transform="scale(0.5)">${ship({ stage: 'ready', pilot: true })}</g>`, 730, 330, 1.1),
    ].join('');
    files['ung-dung-sticker.svg'] = svgDoc(inner, W, Hh, { title: 'Sticker ChipFox' });
}

// 3. T-shirt
{
    const W = 700, Hh = 760;
    const shirt = 'M230 60Q350 110 470 60L640 150L590 270L520 240L520 720H180V240L110 270L60 150Z';
    const inner = [
        `<rect width="${W}" height="${Hh}" fill="#F1F5F9"/>`,
        `<path d="${shirt}" fill="${C.night}" stroke="#0F0C2E" stroke-width="4" stroke-linejoin="round"/>`,
        `<path d="M290 74Q350 112 410 74" fill="none" stroke="#2E2A6B" stroke-width="10"/>`,
        fox('chip-vui-mung', 245, 220, 210),
        (() => { const w = wordmarkChipFox(true, 0, 96); return `<g transform="translate(${r1(350 - (w.w * 0.62) / 2)} 520) scale(0.62)">${w.svg}</g>`; })(),
        `<text x="350" y="640" font-family="'Be Vietnam Pro',Inter,sans-serif" font-weight="800" font-size="19" fill="#fff" text-anchor="middle">Chơi để hiểu thế giới,</text>`,
        `<text x="350" y="666" font-family="'Be Vietnam Pro',Inter,sans-serif" font-weight="800" font-size="19" fill="${C.gold}" text-anchor="middle">sống để thương nhau</text>`,
    ].join('');
    files['ung-dung-ao-thun.svg'] = svgDoc(inner, W, Hh, { title: 'Áo thun ChipFox' });
}

// 4. NFC tag on a phone case (round 30 mm sticker)
{
    const W = 760, Hh = 560;
    const inner = [
        `<rect width="${W}" height="${Hh}" fill="${C.paper}"/>`,
        // phone back
        `<rect x="70" y="40" width="260" height="480" rx="42" fill="#CBD5E1" stroke="${C.night}" stroke-width="4"/>`,
        `<rect x="96" y="66" width="92" height="92" rx="24" fill="#94A3B8"/><circle cx="124" cy="96" r="18" fill="${C.night}"/><circle cx="160" cy="130" r="18" fill="${C.night}"/>`,
        `<g transform="translate(130 250) scale(0.7)">${faceBadge({ ring: C.gold, bg: C.blue })}</g>`,
        `<text x="200" y="420" font-family="'Be Vietnam Pro',Inter,sans-serif" font-weight="800" font-size="20" fill="${C.night}" text-anchor="middle">Chạm Chip</text>`,
        // the tag itself, large
        `<circle cx="540" cy="250" r="170" fill="#fff" stroke="${C.night}" stroke-width="4"/>`,
        `<g transform="translate(450 110) scale(0.9)">${faceBadge({ ring: C.gold, bg: C.blue })}</g>`,
        `<path d="M640 150a40 40 0 0 1 0 56M656 136a60 60 0 0 1 0 84" stroke="${C.blue}" stroke-width="6" fill="none" stroke-linecap="round"/>`,
        `<text x="540" y="340" font-family="'Be Vietnam Pro',Inter,sans-serif" font-weight="800" font-size="24" fill="${C.night}" text-anchor="middle">Chạm để chơi cùng</text>`,
        `<text x="540" y="372" font-family="'Be Vietnam Pro',Inter,sans-serif" font-weight="600" font-size="18" fill="${C.night}" text-anchor="middle" opacity="0.75">game9k.com/chip</text>`,
        `<text x="540" y="470" font-family="Inter,sans-serif" font-size="14" fill="${C.night}" text-anchor="middle">Thẻ NFC tròn Ø 30 mm · mặt sau in mã QR thay thế</text>`,
        `<text x="540" y="492" font-family="Inter,sans-serif" font-size="14" fill="${C.night}" text-anchor="middle">Thẻ chỉ chứa đường dẫn mời, không chứa dữ liệu cá nhân</text>`,
    ].join('');
    files['ung-dung-the-nfc.svg'] = svgDoc(inner, W, Hh, { title: 'Thẻ NFC Chip' });
}

// 5. Event poster (A-series, 2:2.83)
{
    const W = 600, Hh = 848;
    const stars = Array.from({ length: 50 }, (_, i) => `<circle cx="${(i * 97) % W}" cy="${(i * 61) % 460}" r="${1 + (i % 3)}" fill="#fff" opacity="${0.3 + (i % 4) * 0.15}"/>`).join('');
    const g = game9k(0, 0, 32);
    const inner = [
        `<defs><linearGradient id="ps" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.space}"/><stop offset="0.7" stop-color="${C.night}"/><stop offset="1" stop-color="#312E81"/></linearGradient></defs>`,
        `<rect width="${W}" height="${Hh}" fill="url(#ps)"/>`, stars,
        `<circle cx="540" cy="270" r="30" fill="#E5E7EB"/>`,
        `<text x="300" y="66" font-family="'Be Vietnam Pro',Inter,sans-serif" font-weight="800" font-size="20" fill="${C.gold}" text-anchor="middle" letter-spacing="3">CHẶNG 1 · TRÁI ĐẤT</text>`,
        `<text x="300" y="140" font-family="'Baloo 2',Inter,sans-serif" font-weight="800" font-size="62" fill="#fff" text-anchor="middle">Cùng Chip</text>`,
        `<text x="300" y="204" font-family="'Baloo 2',Inter,sans-serif" font-weight="800" font-size="62" fill="${C.gold}" text-anchor="middle">đóng 9KShip</text>`,
        `<path d="M-20 848C40 600 560 600 620 848Z" fill="${C.grass}" stroke="${C.night}" stroke-width="4"/>`,
        `<g transform="translate(320 300) scale(1.25)">${ship({ stage: 'half' })}</g>`,
        fox('chip-vui-mung', 60, 450, 230),
        `<rect x="40" y="680" width="520" height="152" rx="20" fill="#ffffffEE"/>`,
        `<text x="300" y="712" font-family="'Be Vietnam Pro',Inter,sans-serif" font-weight="800" font-size="20" fill="${C.night}" text-anchor="middle">Chơi cùng cả nhà · Miễn phí</text>`,
        `<text x="300" y="740" font-family="'Be Vietnam Pro',Inter,sans-serif" font-weight="600" font-size="16" fill="${C.night}" text-anchor="middle">Không giải thưởng tiền · Không quay thưởng</text>`,
        `<text x="300" y="766" font-family="'Be Vietnam Pro',Inter,sans-serif" font-weight="600" font-size="16" fill="${C.night}" text-anchor="middle">Ai làm đủ đều nhận huy hiệu</text>`,
        `<g transform="translate(${r1(300 - g.w / 2)} 790)">${g.svg}</g>`,
    ].join('');
    files['ung-dung-poster.svg'] = svgDoc(inner, W, Hh, { title: 'Poster sự kiện Chip' });
}

// 6. Favicon test (only for Chip's own pages; the site favicon stays the 9K badge)
files['favicon-chip-thu.svg'] = svgDoc(tileTiny(), 32, 32, { box: '0 0 100 100', title: 'Chip' });

// ------------------------------------------------------------------ do / don't
{
    const cell = (x, y, label, ok, art) => `<g transform="translate(${x} ${y})"><rect width="280" height="250" rx="18" fill="#fff" stroke="${ok ? C.grass : '#EF4444'}" stroke-width="4"/>${art}<rect y="206" width="280" height="44" rx="0" fill="${ok ? '#DCFCE7' : '#FEE2E2'}"/><text x="140" y="234" font-family="Inter,sans-serif" font-weight="700" font-size="16" fill="${C.night}" text-anchor="middle">${ok ? '✓' : '✗'} ${label}</text></g>`;
    const base = (extra = '', inner = fox('chip-toan-than', 0, 0, 180)) => `<g transform="translate(50 12)">${extra ? `<g ${extra}>${inner}</g>` : inner}</g>`;
    const recolor = fs.readFileSync(path.join(L.ROOT, 'docs/brand/chip-fox/chip-toan-than.svg'), 'utf8').replace(/#2563EB/g, '#DC2626').replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
    const inner = [
        `<rect width="1240" height="560" fill="${C.paper}"/>`,
        cell(20, 20, 'Đúng tỉ lệ, đúng màu', true, base()),
        cell(320, 20, 'Không kéo méo', false, `<g transform="translate(20 40) scale(1.5 0.8)">${fox('chip-toan-than', 0, 0, 160)}</g>`),
        cell(620, 20, 'Không đổi màu khăn', false, `<g transform="translate(50 12)"><svg width="180" height="189" viewBox="6 0 196 206">${recolor}</svg></g>`),
        cell(920, 20, 'Không xoay nghiêng logo', false, `<g transform="translate(140 100) rotate(-25) translate(-120 -34)">${logo(false, 0, 0, 60).svg}</g>`),
        cell(20, 290, 'Nền đủ tương phản', true, `<rect x="20" y="20" width="240" height="170" rx="12" fill="${C.space}"/><g transform="translate(35 75)">${logo(true, 0, 0, 60).svg}</g>`),
        cell(320, 290, 'Không đặt trên nền rối', false, `<g>${Array.from({ length: 12 }, (_, i) => `<rect x="${20 + (i % 4) * 60}" y="${20 + Math.floor(i / 4) * 57}" width="60" height="57" fill="${[C.orange, C.blue, C.gold, C.coral][i % 4]}"/>`).join('')}</g><g transform="translate(35 75)">${logo(false, 0, 0, 60).svg}</g>`),
        cell(620, 290, 'Không cầm xúc xắc, tiền', false, `<g transform="translate(40 12)">${fox('chip-vay-tay', 0, 0, 170)}</g><g transform="translate(190 120)"><rect width="56" height="56" rx="10" fill="#fff" stroke="${C.night}" stroke-width="4"/><circle cx="16" cy="16" r="5"/><circle cx="40" cy="40" r="5"/><circle cx="28" cy="28" r="5"/></g><path d="M30 30L250 190M250 30L30 190" stroke="#EF4444" stroke-width="8" opacity="0.8"/>`),
        cell(920, 290, 'Không thêm lửa, phép thuật', false, `${base()}<path d="M150 14Q130 -10 170 -2Q200 10 180 40Z" fill="#EF4444" transform="translate(-10 30)"/><path d="M30 30L250 190M250 30L30 190" stroke="#EF4444" stroke-width="8" opacity="0.8"/>`),
    ].join('');
    files['nen-va-khong-nen.svg'] = svgDoc(inner, 1240, 560, { title: 'Nên và không nên' });
}

// ------------------------------------------------------------------ palette
const PALETTE = [
    { name: 'Cam Chip', hex: C.orange, use: 'Lông, mảng lớn, nút phụ trên nền tối' },
    { name: 'Cam chữ', hex: C.orangeInk, use: 'Chữ "Fox", chữ cam trên nền sáng' },
    { name: 'Kem', hex: C.cream, use: 'Mặt, bụng, chóp đuôi, nền thẻ' },
    { name: 'Xanh Chip', hex: C.blue, use: 'Khăn, nút chính (= Game9K)' },
    { name: 'Vàng sao', hex: C.gold, use: 'Ghim sao, ánh mắt, ngôi sao chạm' },
    { name: 'San hô', hex: C.coral, use: 'Má, miệng, lửa tàu; chỉ trang trí' },
    { name: 'Xanh đêm', hex: C.night, use: 'Viền, chữ, nền tối (= Game9K)' },
];
const PAIRS = [
    [C.night, C.white], [C.night, C.cream], [C.white, C.night], [C.white, C.space], [C.orangeInk, C.white], [C.orangeInk, C.cream],
    [C.orange, C.night], [C.orange, C.space], [C.gold, C.night], [C.gold, C.space], [C.white, C.blue], [C.night, C.gold], [C.night, C.orange],
    [C.orange, C.white], [C.gold, C.white], [C.coral, C.white],
];
const contrastRows = PAIRS.map(([fg, bg]) => {
    const r = L.contrast(fg, bg);
    const grade = r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : r >= 3 ? 'AA chữ lớn' : 'Không đạt';
    return { fg, bg, r: Math.round(r * 100) / 100, grade };
});
fs.writeFileSync(path.join(OUT, 'tuong-phan.json'), JSON.stringify({ palette: PALETTE, contrast: contrastRows }, null, 2) + '\n');

// ------------------------------------------------------------------ write
for (const [n, c] of Object.entries(files)) fs.writeFileSync(path.join(OUT, n), c);
require('./book.cjs')(OUT, PALETTE, contrastRows);
console.log(`wrote ${Object.keys(files).length} svg to docs/brand/chipfox-brand`);
for (const r of contrastRows) console.log(`| ${r.fg} | ${r.bg} | ${r.r.toFixed(2)} | ${r.grade} |`);

module.exports = { files, PALETTE, contrastRows };

if (process.argv.includes('--png')) require('./png.cjs')(OUT, files).catch((e) => { console.error(e); process.exit(1); });
