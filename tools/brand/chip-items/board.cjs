/**
 * Review board for the item pictures: Chíp wearing each accessory (stacked layers, as the page
 * does), the 9KShip parts round the placeholder outline, and every grid tile.
 * Writes docs/brand/chip-items/board-sang.png and board-toi.png. No network.
 */
const fs = require('fs');
const path = require('path');

module.exports = async function board(files) {
    const { chromium } = require('playwright');
    const ROOT = path.join(__dirname, '..', '..', '..');
    const OUT = path.join(ROOT, 'docs/brand/chip-items');
    fs.mkdirSync(OUT, { recursive: true });
    const uri = (n) => `data:image/svg+xml;base64,${Buffer.from(files[n]).toString('base64')}`;
    const stack = (names) => `<div class="stack">${names.map((n) => `<img src="${uri(n)}">`).join('')}</div>`;
    const acc = ['hat-builder', 'beanie', 'helmet', 'headband', 'goggles', 'sunglasses', 'scarf-xmas', 'parka', 'backpack'];
    const chip = acc
        .map((id) => {
            const back = id === 'backpack' ? ['backpack.svg', 'chip-base.svg', 'backpack-strap.svg'] : ['chip-base.svg', `${id}.svg`];
            return `<figure>${stack(back)}<figcaption>${id}</figcaption></figure>`;
        })
        .join('');
    const outfit = `<figure>${stack(['backpack.svg', 'chip-base.svg', 'backpack-strap.svg', 'parka.svg', 'goggles.svg', 'beanie.svg'])}<figcaption>parka + goggles + beanie + backpack</figcaption></figure>`;
    const parts = Object.keys(files).filter((n) => /^part-[a-z]+\.svg$/.test(n));
    const ghost = `data:image/svg+xml;base64,${Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 240"><path d="M72 190V60Q72 30 100 18Q128 30 128 60V190Z" fill="#E2E8F0" stroke="#64748B" stroke-width="3" stroke-dasharray="7 7"/></svg>').toString('base64')}`;
    const ship = `<figure><div class="stack tall"><img src="${ghost}">${parts.map((n) => `<img src="${uri(n)}">`).join('')}</div><figcaption>9KShip (khung chờ PR #187) + 9 món</figcaption></figure>`;
    const icons = Object.keys(files)
        .filter((n) => n.endsWith('-icon.svg'))
        .map((n) => `<figure class="ic"><img src="${uri(n)}"><figcaption>${n.replace('-icon.svg', '')}</figcaption></figure>`)
        .join('');
    for (const dark of [false, true]) {
        const html = `<!doctype html><meta charset="utf-8"><style>
body{margin:0;padding:32px;font:14px system-ui,sans-serif;background:${dark ? '#0F172A' : '#fff'};color:${dark ? '#E2E8F0' : '#0F172A'}}
h1{font-size:22px;margin:0 0 4px}p{margin:0 0 20px;opacity:.7}
.row{display:grid;grid-template-columns:repeat(5,1fr);gap:16px;margin-bottom:24px}
figure{margin:0;background:${dark ? '#1E293B' : '#F8FAFC'};border-radius:16px;padding:12px;text-align:center}
.stack{position:relative;aspect-ratio:196/206}.stack.tall{aspect-ratio:200/240}
.stack img{position:absolute;inset:0;width:100%;height:100%}
.icons{display:grid;grid-template-columns:repeat(10,1fr);gap:10px}
.ic img{width:100%;aspect-ratio:1}figcaption{font-size:11px;margin-top:6px;opacity:.8}
</style><h1>Vật phẩm của Chíp · bản phác 1</h1><p>Vẽ bằng mã (tools/brand/chip-items/make.cjs). Chíp lấy nguyên từ docs/brand/chip-fox. Nền ${dark ? 'tối' : 'sáng'}.</p>
<div class="row">${chip}${outfit}</div><div class="row">${ship}</div><div class="icons">${icons}</div>`;
        const browser = await chromium.launch();
        const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
        await page.setContent(html);
        await page.screenshot({ path: path.join(OUT, `board-${dark ? 'toi' : 'sang'}.png`), fullPage: true });
        await browser.close();
    }
    console.log('wrote docs/brand/chip-items/board-sang.png, board-toi.png');
};
