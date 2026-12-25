// Chụp các cảnh 3D tự làm ở hai cỡ màn hình (ảnh trước/sau của vân bề mặt, tài liệu 66).
// Chạy server tĩnh ở public/ (python3 -m http.server 8765), rồi: node tools/screens/shot3d.cjs <thư-mục> [base]
// ONLY=chess-3d,snow-plow để chụp vài game.
const { chromium } = require('playwright');
const out = process.argv[2]; const base = process.argv[3] || 'http://localhost:8765';
const fs = require('fs'); fs.mkdirSync(out, { recursive: true });
const PAGES = [
  { id: 'chess-3d', url: '/g/chess-3d.html', wait: 4000, act: async (p) => { await p.getByRole('button', { name: /^(Bắt đầu|Start)$/ }).first().click(); } },
  { id: 'chess-ladder', url: '/g/chess-ladder.html', wait: 4000, act: async (p) => { await p.locator('[data-play="0"]').click(); } },
  { id: 'chip-taxi', url: '/g/chip-taxi-puzzle.html?view=3d', wait: 5000 },
  { id: 'chip-courier', url: '/g/chip-courier/index.html', wait: 6000, act: async (p) => { await p.getByRole('button', { name: /START|BẮT ĐẦU/i }).first().click(); } },
  { id: 'snow-plow', url: '/g/snow-plow.html?tex=on', wait: 8000, act: async (p) => { await p.keyboard.press('Enter'); } },
];
const SIZES = [{ n: '390x844', w: 390, h: 844, mobile: true }, { n: '1440x900', w: 1440, h: 900 }];
(async () => {
  const only = process.env.ONLY ? process.env.ONLY.split(',') : null;
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const pg of PAGES) {
    if (only && !only.includes(pg.id)) continue;
    for (const s of SIZES) {
      const ctx = await b.newContext({ viewport: { width: s.w, height: s.h }, locale: 'vi-VN', deviceScaleFactor: 1, isMobile: !!s.mobile, hasTouch: !!s.mobile });
      const p = await ctx.newPage();
      const errs = []; p.on('pageerror', (e) => errs.push(e.message));
      const ext = []; p.on('request', (r) => { if (!r.url().startsWith(base) && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) ext.push(r.url()); });
      await p.goto(base + pg.url);
      if (pg.prep) { await pg.prep(p); await p.reload(); }
      await p.waitForTimeout(pg.wait);
      if (pg.act) { try { await pg.act(p); } catch (e) { console.log('act failed', pg.id, e.message.split('\n')[0]); } await p.waitForTimeout(3000); }
      await p.screenshot({ path: `${out}/${pg.id}-${s.n}.png` });
      console.log(pg.id, s.n, 'errors:', errs.slice(0, 3).join(' | '), 'external:', ext.slice(0, 3).join(' '));
      await ctx.close();
    }
  }
  await b.close();
})();
