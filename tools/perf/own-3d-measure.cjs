// Đo các game 3D tự làm (tài liệu 66): byte tải tới lúc vào cảnh, FPS khi CPU chậm 4×, tác vụ dài.
// Chạy server tĩnh ở public/ (python3 -m http.server 8765), rồi: node tools/perf/own-3d-measure.cjs [base]
// Đo trên Chromium không có GPU thật (SwiftShader): FPS chỉ để so trước/sau, không phải số của máy thật.
const { chromium } = require('playwright');
const zlib = require('zlib');
const base = process.argv[2] || 'http://localhost:8765';
const PAGES = [
  { id: 'chess-3d', url: '/g/chess-3d.html', act: async (p) => { await p.getByRole('button', { name: /^(Bắt đầu|Start)$/ }).first().click(); }, drag: true },
  { id: 'chess-ladder', url: '/g/chess-ladder.html', act: async (p) => { await p.locator('[data-play="0"]').click(); }, drag: true },
  { id: 'chip-taxi', url: '/g/chip-taxi-puzzle.html?view=3d', drag: true },
  { id: 'chip-courier', url: '/g/chip-courier/index.html', act: async (p) => { await p.getByRole('button', { name: /START|BẮT ĐẦU/i }).first().click(); } },
  { id: 'snow-plow', url: '/g/snow-plow.html?tex=on', act: async (p) => { await p.keyboard.press('Enter'); } },
];
(async () => {
  const only = process.env.ONLY ? process.env.ONLY.split(',') : null;
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const rows = [];
  for (const pg of PAGES) {
    if (only && !only.includes(pg.id)) continue;
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'vi-VN', isMobile: true, hasTouch: true });
    const p = await ctx.newPage();
    let raw = 0, gz = 0; const files = [];
    p.on('response', async (r) => { try { const body = await r.body(); raw += body.length; gz += zlib.gzipSync(body).length; files.push(r.url().replace(base, '') + ' ' + body.length); } catch (e) {} });
    await p.addInitScript(() => {
      window.__long = [];
      try { new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__long.push(e.duration))).observe({ type: 'longtask', buffered: true }); } catch (e) {}
    });
    const cdp = await ctx.newCDPSession(p);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await p.goto(base + pg.url, { waitUntil: 'load' });
    await p.waitForTimeout(4000);
    if (pg.act) { try { await pg.act(p); } catch (e) { console.log('act failed', pg.id); } }
    await p.waitForTimeout(6000);
    // FPS: đếm khung trong 5 giây khi cảnh đang chuyển động (kéo xoay bàn hoặc lái xe).
    const fpsP = p.evaluate(() => new Promise((res) => { let n = 0; const t0 = performance.now(); let worst = 0, last = t0; function f(t) { n++; worst = Math.max(worst, t - last); last = t; if (t - t0 < 5000) requestAnimationFrame(f); else res({ fps: n / ((t - t0) / 1000), worst }); } requestAnimationFrame(f); }));
    if (pg.drag) { await p.mouse.move(195, 420); await p.mouse.down(); for (let i = 0; i < 40; i++) { await p.mouse.move(195 + i * 3, 420 + (i % 7)); await p.waitForTimeout(100); } await p.mouse.up(); }
    else { await p.keyboard.down('KeyW'); await p.keyboard.down('ArrowUp'); await p.waitForTimeout(4500); await p.keyboard.up('KeyW'); await p.keyboard.up('ArrowUp'); }
    const fps = await fpsP;
    const long = await p.evaluate(() => window.__long);
    const tex = await p.evaluate(() => (window.G9KTex && window.G9KTex.stats) ? window.G9KTex.stats() : null);
    rows.push({ id: pg.id, kB: Math.round(raw / 1024), gzkB: Math.round(gz / 1024), fps: +fps.fps.toFixed(1), worstFrameMs: Math.round(fps.worst), longTasks: long.length, longestTaskMs: Math.round(Math.max(0, ...long)), tex });
    if (process.env.FILES) console.log(files.join('\n'));
    await ctx.close();
  }
  await b.close();
  console.log(JSON.stringify(rows, null, 1));
})();
