const { chromium, devices } = require('/home/user/gamehub-backlog/node_modules/playwright');
const fs = require('fs');
const BASE = process.env.BASE || 'https://game9k.com';
const SHOTS = '/home/user/gamehub-backlog/reports/test-ky-thuat/anh';
const PAGES = (process.env.PAGES || '/ /games /games?category=puzzle /search /play /random /daily /events /events/christmas-2026 /gamification /journey /journey/system /friends /universe /studio /studio/rules /studio/terms /launchpad /about /parents /roadmap /privacy /terms /copyright /playground /playground/test-game /playground/memory-cards /playground/box-puzzle /auth/sign-in /me/recap /family /expert /trang-khong-ton-tai /s/ZZZZZZZZ /c/ZZZZZZZZ /play/khong-co-game-nay /pc /passport').split(' ');
const DEVS = { laptop: { viewport: { width: 1440, height: 900 } }, iphone: devices['iPhone 13'], android: { ...devices['Pixel 7'], viewport: { width: 384, height: 832 } } };
const only = (process.env.DEVS || 'laptop,iphone,android').split(',');
(async () => {
  const b = await chromium.launch();
  const out = [];
  for (const dn of only) {
    const ctx = await b.newContext({ ...DEVS[dn], locale: 'vi-VN' });
    await ctx.addInitScript(() => {
      window.__cls = 0; window.__lcp = 0;
      try {
        new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
        new PerformanceObserver(l => { const e = l.getEntries(); window.__lcp = e[e.length - 1].startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
      } catch {}
    });
    for (const path of PAGES) {
      const p = await ctx.newPage();
      const rec = { dev: dn, path, console: [], bad: [], blocked: [], mixed: [] };
      p.on('console', m => { if (m.type() === 'error') rec.console.push(m.text().slice(0, 200)); });
      p.on('pageerror', e => rec.console.push('PAGEERROR ' + e.message.slice(0, 200)));
      p.on('response', r => { const s = r.status(); if (s >= 400 && !r.request().isNavigationRequest()) rec.bad.push(s + ' ' + r.url().slice(0, 150)); });
      p.on('requestfailed', r => { const u = r.url(); if (u.startsWith('http:')) rec.mixed.push(u); const f = r.failure()?.errorText || ''; (/TUNNEL|PROXY|ERR_ABORTED/.test(f) ? rec.blocked : rec.bad).push(f + ' ' + u.slice(0, 120)); });
      p.on('request', r => { if (r.url().startsWith('http://')) rec.mixed.push(r.url().slice(0, 150)); });
      const t0 = Date.now();
      try {
        const r = await p.goto(BASE + path, { waitUntil: 'load', timeout: 60000 });
        rec.status = r.status(); rec.final = p.url().replace(BASE, '');
        rec.loadMs = Date.now() - t0;
        await p.waitForTimeout(2500);
        Object.assign(rec, await p.evaluate(() => {
          const nav = performance.getEntriesByType('navigation')[0];
          const imgs = [...document.images].filter(i => i.complete && i.naturalWidth === 0 && i.src && !i.src.startsWith('data:')).map(i => i.src.slice(0, 120));
          return { ttfb: Math.round(nav?.responseStart || 0), dcl: Math.round(nav?.domContentLoadedEventEnd || 0), lcp: Math.round(window.__lcp), cls: +window.__cls.toFixed(3), overflowX: document.documentElement.scrollWidth - window.innerWidth, brokenImgs: imgs, h1: document.querySelector('h1')?.textContent?.trim().slice(0, 80) || null, title: document.title, canonical: document.querySelector('link[rel=canonical]')?.href || null, noindex: document.querySelector('meta[name=robots]')?.content || null };
        }));
        const name = (dn + path.replace(/[\/?=&]/g, '_')).slice(0, 80);
        if (process.env.SHOT) await p.screenshot({ path: `${SHOTS}/${name}.png` });
      } catch (e) { rec.error = e.message.slice(0, 200); }
      out.push(rec); console.error(dn, path, rec.status, rec.loadMs, rec.lcp, rec.console.length, rec.bad.length);
      await p.close();
    }
    await ctx.close();
  }
  fs.writeFileSync(process.env.OUT || 'scan.json', JSON.stringify(out, null, 1));
  await b.close();
})();
