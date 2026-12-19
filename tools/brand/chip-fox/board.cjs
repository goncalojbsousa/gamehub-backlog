/**
 * Review boards for ChipFox: every drawing at 400 px on light and dark, everything at 40 and
 * 64 px, the family at 200 px, and the family tree. Writes board-sang.png, board-toi.png,
 * board-nho.png, gia-pha/board.png and gia-pha/so-do.png. Offline: system fonts only.
 */
const path = require('path');

const LABELS = {
    'chip-chan-dung.svg': 'Chân dung',
    'chip-toan-than.svg': 'Toàn thân',
    'chip-vay-tay.svg': 'Vẫy tay',
    'chip-chi-duong.svg': 'Chỉ đường',
    'chip-vui-mung.svg': 'Vui mừng',
    'chip-suy-nghi.svg': 'Suy nghĩ',
    'chip-ngu.svg': 'Ngủ',
    '9kship.svg': '9KShip (đứng trên bệ)',
    'chip-trong-9kship.svg': 'Chip trong 9KShip',
    'chip-lai-9kcar.svg': 'Chip lái 9KCar (6 bánh)',
    'chip-lai-xe-ui-tuyet.svg': 'Chip lái xe ủi tuyết',
    'chip-chang-1-trai-dat.svg': 'Chặng 1: Trái Đất',
};

module.exports = async function board(files, familyFiles, FAMILY, C, OUT) {
    const { chromium } = require('playwright');
    const sized = (svg, s) => svg.replace(/width="\d+" height="\d+"/, `width="${s}" height="${s}"`);
    const css = (bg, ink, cols) => `*{box-sizing:border-box;margin:0}body{background:${bg};color:${ink};font-family:system-ui,sans-serif;width:1440px;padding:40px}
h1{font-size:28px;margin-bottom:6px}p{opacity:.75;margin-bottom:24px;font-size:15px}
.g{display:grid;grid-template-columns:repeat(${cols},1fr);gap:20px}
.c{display:flex;flex-direction:column;align-items:center;gap:8px;padding:14px;border-radius:16px;background:${bg === '#FFFFFF' ? '#F8FAFC' : '#111827'}}
.c b{font-size:15px}.c span{font-size:13px;opacity:.75;text-align:center}.row{display:flex;gap:28px;align-items:center;flex-wrap:wrap;margin-top:28px}
.sw{display:flex;flex-direction:column;align-items:center;font-size:13px;gap:4px}.sw i{width:56px;height:56px;border-radius:12px;border:1px solid #0002}
.small{display:flex;gap:18px;align-items:center;flex-wrap:wrap;padding:20px;border-radius:16px;margin-bottom:16px}.small div{display:flex;flex-direction:column;align-items:center;gap:4px;font-size:12px}`;
    const doc = (bg, ink, cols, body) => `<!doctype html><html lang="vi"><head><meta charset="utf-8"><style>${css(bg, ink, cols)}</style></head><body>${body}</body></html>`;
    const big = (bg, ink) =>
        doc(bg, ink, 3, `<h1>ChipFox · linh vật Game9K · bản phác 2</h1><p>Phương tiện ở đây là bản tạm; bản vẽ chính do phiên phương tiện làm (nhánh claude/9kship-art). Vẽ mới hoàn toàn bằng mã (tools/brand/chip-fox/make.cjs). Mỗi hình 400 px. Nền ${bg === '#FFFFFF' ? 'sáng' : 'tối'}.</p><div class="g">${Object.entries(LABELS)
            .map(([f, l]) => `<div class="c">${sized(files[f], 400)}<b>${l}</b></div>`)
            .join('')}</div>`);
    const strip = (entries, b) =>
        `<div class="small" style="background:${b};color:${b === '#FFFFFF' ? '#0F172A' : '#fff'}">${entries.map(([svg, l]) => `<div>${sized(svg, 40)}${sized(svg, 64)}<span>${l}</span></div>`).join('')}</div>`;
    const chipEntries = Object.entries(LABELS).map(([f, l]) => [files[f], l]);
    const famEntries = FAMILY.map((m) => [familyFiles[`gia-pha/${m.id}.svg`], m.name]);
    const small = doc(
        '#F1F5F9',
        '#0F172A',
        5,
        `<h1>Cỡ nhỏ: 40 px và 64 px, nền sáng và tối</h1><p>Cỡ nút "Hỏi Chip" và thẻ Hành trình.</p>${strip(chipEntries, '#FFFFFF')}${strip(chipEntries, '#0B1026')}${strip(famEntries, '#FFFFFF')}${strip(famEntries, '#0B1026')}<div class="row">${Object.entries(C)
            .map(([n, h]) => `<div class="sw"><i style="background:${h}"></i><b>${n}</b><span>${h}</span></div>`)
            .join('')}</div>`,
    );
    const fam = doc(
        '#FFFFFF',
        '#0F172A',
        5,
        `<h1>Họ nhà Cún (gia đình ChipFox) · 4 đời, 10 nhân vật · bản phác 2</h1><p>Cùng hệ hình khối với Chip; khác nhau ở màu lông, màu khăn và một vật riêng. Chi tiết: docs/nghiep-vu/42-ho-nha-cun.md.</p><div class="g">${FAMILY.map(
            (m) => `<div class="c">${sized(familyFiles[`gia-pha/${m.id}.svg`], 200)}<b>${m.name}</b><span>Đời ${m.gen}</span></div>`,
        ).join('')}</div>`,
    );
    const browser = await chromium.launch();
    const p = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
    for (const [name, html] of [
        ['board-sang.png', big('#FFFFFF', '#0F172A')],
        ['board-toi.png', big('#0B1026', '#FFFFFF')],
        ['board-nho.png', small],
        ['gia-pha/board.png', fam],
    ]) {
        await p.setContent(html);
        await p.screenshot({ path: path.join(OUT, name), fullPage: true });
        console.log('wrote', name);
    }
    await p.setViewportSize({ width: 1080, height: 770 });
    await p.setContent(`<!doctype html><html><body style="margin:0">${familyFiles['gia-pha/so-do.svg']}</body></html>`);
    await p.screenshot({ path: path.join(OUT, 'gia-pha/so-do.png') });
    console.log('wrote gia-pha/so-do.png');
    await browser.close();
};
