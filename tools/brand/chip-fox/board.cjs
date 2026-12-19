/**
 * Review board for Chíp the fox: every drawing at 400 px on light and dark, then the same at
 * 40 px, plus the palette. Writes board-sang.png, board-toi.png and board-nho.png. Offline:
 * system fonts only, no network.
 */
const fs = require('fs');
const path = require('path');

const LABELS = {
    'chip-chan-dung.svg': 'Chân dung',
    'chip-toan-than.svg': 'Toàn thân',
    'chip-vay-tay.svg': 'Vẫy tay',
    'chip-chi-duong.svg': 'Chỉ đường',
    'chip-vui-mung.svg': 'Vui mừng',
    'chip-suy-nghi.svg': 'Suy nghĩ',
    'chip-ngu.svg': 'Ngủ',
    'tau-hat-de.svg': 'Tàu Hạt Dẻ',
    'chip-trong-tau.svg': 'Chíp trong tàu',
    'chip-dong-tau.svg': 'Chặng 1: đóng tàu',
};

module.exports = async function board(files, C, OUT) {
    const { chromium } = require('playwright');
    const sized = (svg, s) => svg.replace(/width="\d+" height="\d+"/, `width="${s}" height="${s}"`);
    const page = (bg, ink, big) => `<!doctype html><html lang="vi"><head><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0}body{background:${bg};color:${ink};font-family:system-ui,sans-serif;width:1440px;padding:40px}
h1{font-size:28px;margin-bottom:6px}p{opacity:.75;margin-bottom:24px;font-size:15px}
.g{display:grid;grid-template-columns:repeat(${big ? 3 : 5},1fr);gap:${big ? 24 : 16}px}
.c{display:flex;flex-direction:column;align-items:center;gap:8px;padding:${big ? 16 : 12}px;border-radius:16px;background:${bg === '#FFFFFF' ? '#F8FAFC' : '#111827'}}
.c b{font-size:15px}.row{display:flex;gap:28px;align-items:center;flex-wrap:wrap;margin-top:28px}
.sw{display:flex;flex-direction:column;align-items:center;font-size:13px;gap:4px}.sw i{width:56px;height:56px;border-radius:12px;border:1px solid #0002}
.small{display:flex;gap:20px;align-items:center;flex-wrap:wrap}.small div{display:flex;flex-direction:column;align-items:center;gap:4px;font-size:12px}
</style></head><body>${big ? `<h1>Chíp · linh vật cáo của Game9K · bản phác 1</h1><p>Vẽ mới hoàn toàn bằng mã (tools/brand/chip-fox/make.cjs). Mỗi hình 400 px. Nền ${bg === '#FFFFFF' ? 'sáng' : 'tối'}.</p>` : '<h1>Cỡ nhỏ: 40 px và 64 px, nền sáng và tối</h1><p>Kiểm tra nhìn rõ ở cỡ nút "Hỏi Chíp" và thẻ Hành trình.</p>'}
${
    big
        ? `<div class="g">${Object.entries(LABELS)
              .map(([f, l]) => `<div class="c">${sized(files[f], 400)}<b>${l}</b></div>`)
              .join('')}</div>`
        : ['#FFFFFF', '#0B1026']
              .map(
                  (b) =>
                      `<div class="small" style="background:${b};color:${b === '#FFFFFF' ? '#0F172A' : '#fff'};padding:20px;border-radius:16px;margin-bottom:16px">${Object.entries(LABELS)
                          .map(([f, l]) => `<div>${sized(files[f], 40)}${sized(files[f], 64)}<span>${l}</span></div>`)
                          .join('')}</div>`,
              )
              .join('') +
          `<div class="row">${Object.entries(C)
              .map(([n, h]) => `<div class="sw"><i style="background:${h}"></i><b>${n}</b><span>${h}</span></div>`)
              .join('')}</div>`
}</body></html>`;
    const browser = await chromium.launch();
    const p = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
    for (const [name, bg, ink, big] of [
        ['board-sang.png', '#FFFFFF', '#0F172A', true],
        ['board-toi.png', '#0B1026', '#FFFFFF', true],
        ['board-nho.png', '#F1F5F9', '#0F172A', false],
    ]) {
        await p.setContent(page(bg, ink, big));
        await p.screenshot({ path: path.join(OUT, name), fullPage: true });
        console.log('wrote', name);
    }
    await browser.close();
};
