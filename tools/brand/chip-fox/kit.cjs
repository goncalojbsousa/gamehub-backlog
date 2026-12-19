/**
 * Chép hình Chíp từ bản vẽ chuẩn sang bộ khung Chíp của game (docs/nghiep-vu/43-bo-khung-chip.md).
 *
 * Nguồn duy nhất của hình là make.cjs → docs/brand/chip-fox/chip-*.svg. Tệp này chỉ đọc bốn
 * hình đó, bỏ kích thước và nhãn, rồi viết vào khối ART của public/g/chip-kit.js. Khi Chíp đổi
 * nét: sửa make.cjs, chạy make.cjs rồi chạy tệp này. Không sửa tay khối ART.
 *
 *   node tools/brand/chip-fox/kit.cjs           → viết lại khối ART trong public/g/chip-kit.js
 *   node tools/brand/chip-fox/kit.cjs --check   → báo lỗi nếu khối ART lệch bản vẽ chuẩn
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..', '..');
const DOCS = path.join(ROOT, 'docs/brand/chip-fox');
const KIT = path.join(ROOT, 'public/g/chip-kit.js');

/** Tên trong bộ khung → tệp bản vẽ chuẩn. */
const POSES = {
    wave: 'chip-vay-tay.svg', // màn chờ
    cheer: 'chip-vui-mung.svg', // kỷ lục, thắng
    think: 'chip-suy-nghi.svg', // chưa đạt, động viên
    face: 'chip-chan-dung.svg', // bong bóng gợi ý
};

/** Một hình chuẩn → chuỗi SVG gọn: giữ viewBox và nét vẽ, bỏ width/height/role/aria-label. */
function slim(svg) {
    const box = /viewBox="([^"]+)"/.exec(svg);
    const inner = /<svg[^>]*>([\s\S]*)<\/svg>/.exec(svg);
    if (!box || !inner) throw new Error('Không đọc được SVG');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box[1]}" focusable="false">${inner[1].trim()}</svg>`;
}

function artBlock() {
    const art = {};
    for (const [k, file] of Object.entries(POSES)) art[k] = slim(fs.readFileSync(path.join(DOCS, file), 'utf8'));
    return `    /* ART:BEGIN · viết bởi tools/brand/chip-fox/kit.cjs từ docs/brand/chip-fox/, đừng sửa tay */\n    var ART = ${JSON.stringify(art, null, 8).replace(/\n}$/, '\n    }')};\n    /* ART:END */`;
}

const RE = /    \/\* ART:BEGIN[\s\S]*?\/\* ART:END \*\//;

function build() {
    const kit = fs.readFileSync(KIT, 'utf8');
    if (!RE.test(kit)) throw new Error('public/g/chip-kit.js thiếu khối ART:BEGIN … ART:END');
    return { kit, next: kit.replace(RE, () => artBlock()) };
}

module.exports = { POSES, slim, build };

if (require.main === module) {
    const { kit, next } = build();
    if (process.argv.includes('--check')) {
        if (kit !== next) {
            console.error('public/g/chip-kit.js lệch bản vẽ Chíp. Chạy: node tools/brand/chip-fox/kit.cjs');
            process.exit(1);
        }
        console.log('chip-kit.js khớp bản vẽ chuẩn');
    } else {
        fs.writeFileSync(KIT, next);
        console.log('đã viết hình Chíp vào ' + path.relative(ROOT, KIT));
    }
}
