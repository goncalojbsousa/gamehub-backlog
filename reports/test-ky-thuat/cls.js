const { chromium, devices } = require('/home/user/gamehub-backlog/node_modules/playwright');
(async () => { const b = await chromium.launch();
  for (const [u, opt] of [['/studio', { viewport: { width: 1440, height: 900 } }], ['/copyright', { viewport: { width: 1440, height: 900 } }], ['/daily', devices['iPhone 13']]]) {
    const ctx = await b.newContext(opt); const p = await ctx.newPage();
    await p.addInitScript(() => { window.__s = []; new PerformanceObserver(l => { for (const e of l.getEntries()) window.__s.push({ v: +e.value.toFixed(3), t: Math.round(e.startTime), src: (e.sources || []).map(s => { const n = s.node; return n ? (n.nodeName + '.' + (n.className?.baseVal ?? n.className ?? '')).slice(0, 90) + ' ' + JSON.stringify([s.previousRect.y, s.currentRect.y, s.previousRect.height, s.currentRect.height]) : '?'; }) }); }).observe({ type: 'layout-shift', buffered: true }); });
    await p.goto('https://game9k.com' + u, { waitUntil: 'load' }); await p.waitForTimeout(3000);
    console.log(u, JSON.stringify(await p.evaluate(() => window.__s.filter(s => s.v > 0.01)), null, 0).slice(0, 1500)); await ctx.close(); }
  await b.close(); })();
