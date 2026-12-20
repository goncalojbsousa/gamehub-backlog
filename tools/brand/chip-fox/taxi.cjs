#!/usr/bin/env node
/**
 * Chip lái taxi, nhìn từ trên xuống, cho game Chip Taxi Xếp Xe (public/g/chip-taxi-puzzle.html,
 * docs/nghiep-vu/60-chip-taxi-xep-xe.md). Chiếc taxi vàng là thiết kế riêng của Game9K; đầu Chip
 * lấy từ bản vẽ chuẩn (make.cjs → portrait), không có bản sao hình Chip nào trong game.
 *
 *   node tools/brand/chip-fox/taxi.cjs           → public/brand/chip-fox/chip-taxi-top.svg và chip-taxi-head.svg
 *   node tools/brand/chip-fox/taxi.cjs --check   → báo lỗi nếu tệp đã có lệch bản vẽ
 *
 * Xe quay đầu sang phải (về phía cổng). Khung 200 x 100 = hai ô bãi đỗ.
 */
const fs = require('fs');
const path = require('path');

// make.cjs viết lại đúng các tệp đã có (chạy lại không đổi gì), rồi trả portrait() và bảng màu.
const log = console.log;
console.log = () => {};
const { C, portrait } = require('./make.cjs');
console.log = log;

const SW = 3.2;
const ol = `stroke="${C.night}" stroke-width="${SW}" stroke-linejoin="round" stroke-linecap="round"`;
const GLASS = '#BFDBFE';
const head = (cx, cy, k) => `<g transform="translate(${(cx - 100 * k).toFixed(1)} ${(cy - 80 * k).toFixed(1)}) scale(${k})">${portrait('happy')}</g>`;

function taxiTop() {
    const checks = [];
    for (let i = 0; i < 9; i++) {
        const x = 62 + i * 7;
        checks.push(`<rect x="${x}" y="${i % 2 ? 12 : 15}" width="7" height="3" fill="${C.night}"/>`);
        checks.push(`<rect x="${x}" y="${i % 2 ? 85 : 82}" width="7" height="3" fill="${C.night}"/>`);
    }
    return [
        // bánh xe ló ra hai bên
        ...[[40, 6], [40, 86], [152, 6], [152, 86]].map(([x, y]) => `<rect x="${x - 12}" y="${y}" width="24" height="8" rx="3" fill="${C.night}"/>`),
        // thân xe
        `<rect x="6" y="10" width="188" height="80" rx="24" fill="${C.gold}" ${ol}/>`,
        // nắp ca-pô phía trước sáng hơn, đuôi xe tối hơn
        `<path d="M150 14Q186 16 188 50Q186 84 150 86Z" fill="#FCD34D"/>`,
        `<path d="M12 50Q12 18 34 14L44 14L44 86L34 86Q12 82 12 50Z" fill="#F59E0B"/>`,
        `<rect x="6" y="10" width="188" height="80" rx="24" fill="none" ${ol}/>`,
        ...checks,
        // kính sau, kính trước
        `<path d="M44 26Q38 50 44 74L56 70Q52 50 56 30Z" fill="${GLASS}" ${ol}/>`,
        `<path d="M146 22Q156 50 146 78L130 72Q136 50 130 28Z" fill="${GLASS}" ${ol}/>`,
        `<path d="M140 30Q144 40 143 48" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".85"/>`,
        // mui xe với cửa sổ trời mở, Chip ló đầu lên
        `<rect x="58" y="22" width="70" height="56" rx="12" fill="#FDE68A" ${ol}/>`,
        `<rect x="66" y="27" width="54" height="46" rx="10" fill="${C.night}"/>`,
        head(93, 47, 0.36),
        // đèn pha và đèn hậu
        `<ellipse cx="186" cy="26" rx="4" ry="7" fill="#FFF7ED" ${ol}/>`,
        `<ellipse cx="186" cy="74" rx="4" ry="7" fill="#FFF7ED" ${ol}/>`,
        `<rect x="7" y="20" width="6" height="12" rx="3" fill="${C.coral}"/>`,
        `<rect x="7" y="68" width="6" height="12" rx="3" fill="${C.coral}"/>`,
        // biển "9K" trên mui, phía sau đầu Chip
        `<rect x="22" y="40" width="18" height="20" rx="5" fill="${C.blue}" ${ol}/>`,
        `<text x="31" y="54" font-family="Arial Black,Arial,Helvetica,sans-serif" font-weight="900" font-size="10" text-anchor="middle" fill="#fff">9K</text>`,
    ].join('');
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 100" width="400" height="200" role="img" aria-label="ChipFox lái taxi">${taxiTop()}</svg>\n`;
// Đầu Chip vui (chân dung chuẩn, nền trong) cho bàn 3D: ló trên mui taxi.
const headSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="28 2 144 144" width="256" height="256" role="img" aria-label="ChipFox">${portrait('happy')}</svg>\n`;
const ROOT = path.join(__dirname, '..', '..', '..');
const OUT = {
    'public/brand/chip-fox/chip-taxi-top.svg': svg,
    'public/brand/chip-fox/chip-taxi-head.svg': headSvg,
};
for (const [rel, text] of Object.entries(OUT)) {
    const file = path.join(ROOT, rel);
    if (process.argv.includes('--check')) {
        if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== text) {
            console.error(`${rel} lệch bản vẽ. Chạy: node tools/brand/chip-fox/taxi.cjs`);
            process.exit(1);
        }
    } else {
        fs.writeFileSync(file, text);
        console.log(`wrote ${rel} (${text.length} bytes)`);
    }
}
module.exports = { svg, headSvg };
