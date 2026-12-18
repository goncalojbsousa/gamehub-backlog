const { chromium, devices } = require('/home/user/gamehub-backlog/node_modules/playwright');
const fs = require('fs');
const B = 'https://game9k.com', SH = '/home/user/gamehub-backlog/reports/test-ky-thuat/anh';
const R = {};
const log = (k, v) => { R[k] = v; console.log(k, JSON.stringify(v).slice(0, 400)); };
(async () => {
  const b = await chromium.launch();
  // A. play page on laptop and iPhone
  for (const [dn, opt] of [['laptop', { viewport: { width: 1440, height: 900 } }], ['iphone', devices['iPhone 13']]]) {
    const ctx = await b.newContext({ ...opt, locale: 'vi-VN' }); const p = await ctx.newPage();
    for (const g of ['/play/g9k-memory-match', '/play/g9k-mental-math']) {
      const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 120)));
      const r = await p.goto(B + g, { waitUntil: 'load' }); await p.waitForTimeout(3000);
      const info = await p.evaluate(() => { const f = document.querySelector('[data-testid=game-stage] iframe') || document.querySelector('iframe'); return f ? { src: f.src, sandbox: f.getAttribute('sandbox'), allow: f.getAttribute('allow'), w: f.clientWidth, h: f.clientHeight } : null; });
      const fsBtn = p.locator('[data-testid=fullscreen]').first();
      let fsRes = null;
      if (await fsBtn.count()) { await fsBtn.click(); await p.waitForTimeout(800);
        fsRes = await p.evaluate(() => { const s = document.querySelector('[data-testid=game-stage]'); const r = s.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), vw: innerWidth, vh: innerHeight, fsEl: !!document.fullscreenElement, exitBtn: !!document.querySelector('[data-testid=fullscreen-exit]') }; });
        await p.screenshot({ path: `${SH}/${dn}_play_fullscreen${g.replace(/\//g, '_')}.png` });
        const ex = p.locator('[data-testid=fullscreen-exit]'); if (await ex.count()) await ex.click(); else await p.keyboard.press('Escape');
        await p.waitForTimeout(500);
      }
      const restart = await p.locator('[aria-label="Chơi lại"], [aria-label*="Tải lại"], [aria-label*="tải lại"]').count();
      log(`play ${dn} ${g}`, { status: r.status(), final: p.url().replace(B, ''), iframe: info, fullscreen: fsRes, restartButtons: restart, errs });
    }
    await ctx.close();
  }
  // B. back to top + random
  { const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); const p = await ctx.newPage();
    await p.goto(B + '/', { waitUntil: 'load' }); await p.evaluate(() => scrollTo(0, document.body.scrollHeight)); await p.waitForTimeout(800);
    const btn = p.getByRole('button', { name: 'Lên đầu trang' }).or(p.getByRole('link', { name: 'Lên đầu trang' })).first();
    const has = await btn.count(); if (has) { await btn.click(); await p.waitForTimeout(1500); }
    log('backToTop', { found: has, scrollY: await p.evaluate(() => scrollY) });
    const seen = new Set(); for (let i = 0; i < 3; i++) { await p.goto(B + '/random', { waitUntil: 'domcontentloaded' }); seen.add(p.url().replace(B, '')); }
    log('random', [...seen]);
    // search page
    await p.goto(B + '/search', { waitUntil: 'load' }); await p.waitForTimeout(1000);
    const inputs = await p.$$eval('input, textarea', els => els.map(e => ({ type: e.type, ph: e.placeholder, name: e.name, aria: e.getAttribute('aria-label') })));
    log('search inputs', inputs);
    const box = p.locator('input[type=search], input[placeholder]').first();
    if (await box.count()) { await box.fill('xếp hình'); await box.press('Enter'); await p.waitForTimeout(4000);
      log('search result', { url: p.url().replace(B, ''), cards: await p.locator('a[href^="/play/"]').count() });
      await p.screenshot({ path: `${SH}/laptop_search_xep-hinh.png` }); }
    await ctx.close(); }
  // C. i18n
  { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); const p = await ctx.newPage();
    const out = {};
    for (const code of ['vi','en','zh','es','hi','ar','fr','pt','ru','ja','ko','it']) {
      await p.goto(B + '/', { waitUntil: 'domcontentloaded' });
      await p.evaluate(c => localStorage.setItem('language', c), code);
      for (const path of ['/', '/daily', '/gamification']) {
        await p.goto(B + path, { waitUntil: 'load' }); await p.waitForTimeout(1200);
        const r = await p.evaluate(() => { const txt = document.body.innerText; const keys = txt.match(/\b[a-z]+\.[a-z][A-Za-z0-9]+(\.[A-Za-z0-9]+)?\b/g)?.filter(k => !/game9k|vercel|\.com|\.js|\.vn/.test(k)) || []; return { lang: document.documentElement.lang, dir: document.documentElement.dir, overflowX: document.documentElement.scrollWidth - innerWidth, keys: [...new Set(keys)].slice(0, 6), braces: (txt.match(/\{[a-z]+\}/g) || []).slice(0, 3), h1: document.querySelector('h1')?.innerText.slice(0, 60) }; });
        out[code + path] = r;
        if (path === '/' && ['ar', 'hi', 'ja', 'ru'].includes(code)) await p.screenshot({ path: `${SH}/i18n_${code}_home.png` });
      }
    }
    log('i18n', out);
    await p.evaluate(() => localStorage.setItem('language', 'vi'));
    await ctx.close(); }
  // D. sign in buttons
  { const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); const p = await ctx.newPage();
    await p.route(/accounts\.google\.com|discord\.com|oauth\.zaloapp\.com|id\.zalo\.me|steamcommunity\.com/, r => r.abort());
    await p.goto(B + '/auth/sign-in', { waitUntil: 'load' }); await p.waitForTimeout(1000);
    const btns = await p.$$eval('main button, main a', els => els.map(e => e.innerText.trim()).filter(Boolean));
    log('signin buttons', btns);
    await p.screenshot({ path: `${SH}/laptop_sign-in.png` });
    const res = {};
    for (const name of ['Google', 'Zalo', 'Discord', 'Steam']) {
      await p.goto(B + '/auth/sign-in', { waitUntil: 'load' }); await p.waitForTimeout(800);
      const more = p.getByRole('button', { name: /cách khác|Cách khác|other/i }); if (await more.count()) { await more.first().click().catch(() => {}); await p.waitForTimeout(300); }
      const btn = p.getByRole('button', { name: new RegExp(name, 'i') }).first();
      if (!(await btn.count())) { res[name] = 'không có nút'; continue; }
      const req = p.waitForRequest(r => /accounts\.google\.com|discord\.com|zalo|steamcommunity\.com/.test(r.url()), { timeout: 15000 }).catch(() => null);
      await btn.click(); const q = await req;
      if (!q) { res[name] = 'không chuyển hướng; url=' + p.url(); continue; }
      const u = new URL(q.url()); res[name] = { host: u.host, path: u.pathname, redirect_uri: u.searchParams.get('redirect_uri') || u.searchParams.get('openid.return_to') || u.searchParams.get('redirect_url') };
    }
    log('signin redirects', res);
    await ctx.close(); }
  fs.writeFileSync('deep.json', JSON.stringify(R, null, 1));
  await b.close();
})();
