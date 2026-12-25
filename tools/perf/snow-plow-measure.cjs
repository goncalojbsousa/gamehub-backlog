// Đo game Xe ủi tuyết trên khung điện thoại 390×844, CPU chậm 4 lần (tài liệu 18, mục 6):
// tam giác và lượt vẽ mỗi khung, FPS, dữ liệu đẩy lên card đồ hoạ mỗi khung, bậc chất lượng đã hạ.
// Chạy server tĩnh ở public/ (python3 -m http.server 8765), rồi:
//   node tools/perf/snow-plow-measure.cjs [base]        SHOT=<tệp.png> để chụp lúc đang chơi
//   QUERY='?quality=mid' để ép hạng máy                 SECONDS=20 là thời gian đo
// Chromium ở đây không có GPU thật (SwiftShader). Game tự nhận ra WebGL phần mềm và giãn nhịp, nên script
// giấu tên card để game chạy như trên điện thoại. FPS chỉ để so trước/sau, không phải số của máy thật.
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://localhost:8765';
const seconds = Number(process.env.SECONDS || 20);

(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, screen: { width: 390, height: 844 }, deviceScaleFactor: Number(process.env.DPR || 2.625), locale: 'vi-VN', isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route((u) => !u.href.startsWith(base), (r) => r.abort());
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 });
    Object.defineProperty(navigator, 'deviceMemory', { get: () => 6 });
    let seed = 7; // cùng một chuỗi ngẫu nhiên cho mọi lần đo
    Math.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const c = (window.__gl = { tris: 0, calls: 0, bytes: 0, frames: 0 });
    let drew = false;
    const P = WebGL2RenderingContext.prototype;
    const wrap = (name, fn) => { const o = P[name]; P[name] = function (...a) { fn(a, this); return o.apply(this, a); }; };
    const draw = (mode, count, n) => { if (!drew) { drew = true; c.frames++; queueMicrotask(() => { drew = false; }); } c.calls++; if (mode === 4) c.tris += (count / 3) * n; };
    wrap('drawElements', (a) => draw(a[0], a[1], 1));
    wrap('drawArrays', (a) => draw(a[0], a[2], 1));
    wrap('drawElementsInstanced', (a) => draw(a[0], a[1], a[4]));
    wrap('drawArraysInstanced', (a) => draw(a[0], a[2], a[3]));
    wrap('bufferSubData', (a) => { const d = a[2]; c.bytes += a[4] ? a[4] * d.BYTES_PER_ELEMENT : d.byteLength; });
    const gp = P.getParameter;
    P.getParameter = function (x) { const v = gp.call(this, x); return typeof v === 'string' && /SwiftShader/i.test(v) ? 'Test GPU' : v; };
  });
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.goto(`${base}/g/snow-plow.html${process.env.QUERY || ''}`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.snowPlowReady, null, { timeout: 60000 });
  const read = () => page.evaluate(() => ({ ...window.__gl, t: performance.now() }));
  // Màn chọn phi công, chưa hạ bậc nào: số tam giác lúc mở game.
  const s0 = await read();
  await page.waitForFunction((n) => window.__gl.frames >= n, s0.frames + 3, { timeout: 60000 });
  const s1 = await read();
  const atOpen = { trianglesPerFrame: Math.round((s1.tris - s0.tris) / (s1.frames - s0.frames)), drawCallsPerFrame: Math.round((s1.calls - s0.calls) / (s1.frames - s0.frames)) };
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => !document.querySelector('#countdown-overlay.active'), null, { timeout: 60000 });
  await page.keyboard.down('KeyW');
  const slices = [];
  let a = await read();
  for (let i = 0; i < 2; i++) {
    await page.waitForTimeout((seconds * 1000) / 2);
    const b = await read();
    const n = Math.max(1, b.frames - a.frames);
    slices.push({ fps: +((n * 1000) / (b.t - a.t)).toFixed(2), trianglesPerFrame: Math.round((b.tris - a.tris) / n), drawCallsPerFrame: Math.round((b.calls - a.calls) / n), uploadKBPerFrame: Math.round((b.bytes - a.bytes) / n / 1024) });
    a = b;
  }
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT, timeout: 90000 });
  const state = await page.evaluate(() => ({ quality: document.documentElement.dataset.quality, step: document.documentElement.dataset.qualityStep || '0', canvas: [document.getElementById('game-canvas').width, document.getElementById('game-canvas').height], blurred: [...document.querySelectorAll('*')].filter((e) => { const s = getComputedStyle(e); return s.backdropFilter && s.backdropFilter !== 'none' && s.display !== 'none'; }).length }));
  await browser.close();
  console.log(JSON.stringify({ ...state, atOpen, firstHalf: slices[0], secondHalf: slices[1], errors }, null, 1));
})();
