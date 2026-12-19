/** Ghép nhiều ảnh thành một bảng xem nhanh: node contact.cjs out.png cols width img1 img2 ... */
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');
(async () => {
    const [out, cols, width, ...imgs] = process.argv.slice(2);
    const b = await chromium.launch();
    const p = await b.newPage({ viewport: { width: +width, height: 400 } });
    const html = out + '.html';
    fs.writeFileSync(html, `<body style="margin:0;background:#1E1B4B;display:grid;grid-template-columns:repeat(${cols},1fr);gap:8px;padding:8px">${imgs.map((f) => `<figure style="margin:0;color:#fff;font:14px Inter"><img src="file://${path.resolve(f)}" style="width:100%;display:block"><figcaption>${path.basename(f)}</figcaption></figure>`).join('')}</body>`);
    await p.goto('file://' + path.resolve(html));
    await p.waitForTimeout(300);
    await p.screenshot({ path: out, fullPage: true });
    await b.close();
    fs.rmSync(html);
})();
