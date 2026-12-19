/**
 * Kiểm bộ khung: Chip của phim ở tư thế gốc phải trùng hình đã duyệt (docs/brand/chip-fox).
 * Dựng hai bản cùng cỡ 600 px rồi đếm điểm ảnh khác nhau.
 *   node tools/brand/chip-film/check-rig.cjs     → in tỉ lệ khác cho từng tư thế; thoát 1 nếu > 0,5 %
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { rig, portrait } = require('./rig.cjs');
const ROOT = path.join(__dirname, '..', '..', '..');
const pairs = [
    ['chip-toan-than', rig({ pose: 'stand' }), '6 0 196 206'],
    ['chip-vay-tay', rig({ pose: 'wave' }), '6 0 196 206'],
    ['chip-chi-duong', rig({ pose: 'point' }), '6 0 196 206'],
    ['chip-vui-mung', rig({ pose: 'cheer' }), '6 0 196 206'],
    ['chip-suy-nghi', rig({ pose: 'think' }), '6 0 196 206'],
    ['chip-chan-dung', portrait(), '28 2 144 144'],
];
(async () => {
    const b = await chromium.launch();
    const page = await b.newPage({ viewport: { width: 1200, height: 600 } });
    let bad = 0;
    for (const [name, inner, box] of pairs) {
        const ref = fs.readFileSync(path.join(ROOT, 'docs/brand/chip-fox', name + '.svg'), 'utf8').replace(/width="\d+" height="\d+"/, 'width="600" height="600"');
        const mine = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" width="600" height="600">${inner}</svg>`;
        await page.setContent(`<body style="margin:0;background:#fff;display:flex">${ref}${mine}</body>`);
        const diff = await page.evaluate(async () => {
            const svgs = [...document.querySelectorAll('svg')];
            const data = [];
            for (const s of svgs) {
                const img = new Image();
                img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(s));
                await img.decode();
                const c = document.createElement('canvas'); c.width = c.height = 600;
                const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 600, 600); g.drawImage(img, 0, 0);
                data.push(g.getImageData(0, 0, 600, 600).data);
            }
            let n = 0;
            for (let i = 0; i < data[0].length; i += 4) if (Math.abs(data[0][i] - data[1][i]) + Math.abs(data[0][i + 1] - data[1][i + 1]) + Math.abs(data[0][i + 2] - data[1][i + 2]) > 60) n++;
            return n / (600 * 600);
        });
        const ok = diff < 0.005;
        if (!ok) bad++;
        console.log(`${ok ? 'OK ' : 'LỆCH'} ${name}: ${(diff * 100).toFixed(3)} % điểm ảnh khác`);
    }
    await b.close();
    process.exit(bad ? 1 : 0);
})();
