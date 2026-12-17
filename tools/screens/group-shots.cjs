#!/usr/bin/env node
/**
 * Screenshots of the group pages (/friends/[id], /family/[id], the workshop, the story list)
 * with sample data, without a database or a sign-in: every group API is answered from
 * tools/screens/group-fixtures.ts and the session API says "signed in".
 *
 *   node tools/screens/group-shots.cjs <out-dir> <shot> ...
 *   shot = <kind>:<page>@<size>[~dark][!full][+3d][+menu=<id>][+hover=<id>]
 *     kind  friends | family
 *     page  group | planet | story | list
 *     size  phone (390×844) | desktop (1440×900) | WxH
 *   e.g. friends:group@phone friends:group@desktop~dark!full friends:group@desktop+menu=view
 *
 * Base URL: SHOT_BASE (default http://localhost:3310). WebGL runs in software (SwiftShader),
 * so "+3d" waits a few seconds for the scene.
 */
const { chromium } = require('playwright');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const fs = require('node:fs');

// The dock's order (src/components/planet/planet-menus.tsx DOCK): labelled buttons first, then the icons.
const DOCK_ORDER = ['world', 'stages', 'space', 'tools', 'view', 'coop', 'road'];
const BASE = process.env.SHOT_BASE || 'http://localhost:3310';
const SIZES = { phone: [390, 844], desktop: [1440, 900], tablet: [820, 1180] };
const root = path.resolve(__dirname, '../..');
const fx = JSON.parse(execFileSync(process.execPath, ['--import', 'tsx', path.join(__dirname, 'group-fixtures.ts')], { cwd: root, encoding: 'utf8' }));
const G = fx.GROUP;

function parse(arg) {
    const m = /^(friends|family):(group|planet|story|list)@([a-z0-9x]+)(.*)$/.exec(arg);
    if (!m) throw new Error(`bad shot ${arg}`);
    const [, kind, page, size, rest] = m;
    const [w, h] = SIZES[size] ?? size.split('x').map(Number);
    const menu = /\+menu=([a-z]+)/.exec(rest)?.[1] ?? null;
    const hover = /\+hover=([a-z]+)/.exec(rest)?.[1] ?? null;
    return { arg, kind, page, size, w, h, dark: rest.includes('~dark'), full: rest.includes('!full'), three: rest.includes('+3d'), menu, hover };
}

const ROUTES = {
    group: (k) => `/${k}/${G}`,
    planet: () => `/friends/${G}/planet`,
    story: () => `/friends/${G}/story`,
    list: (k) => `/${k}`,
};

(async () => {
    const [out, ...shots] = process.argv.slice(2);
    if (!out || !shots.length) {
        console.error('usage: group-shots.cjs <out-dir> <kind>:<page>@<size>[~dark][!full][+3d][+menu=id] ...');
        process.exit(1);
    }
    fs.mkdirSync(out, { recursive: true });
    const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
    for (const arg of shots) {
        const s = parse(arg);
        const K = s.kind === 'family' ? 'FAMILY' : 'FRIENDS';
        const ctx = await browser.newContext({ viewport: { width: s.w, height: s.h }, deviceScaleFactor: 1 });
        await ctx.addInitScript((dark) => {
            localStorage.setItem('darkMode', dark ? 'true' : 'false');
            Object.defineProperty(navigator, 'deviceMemory', { get: () => 8 });
            Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 });
        }, s.dark);
        const page = await ctx.newPage();
        const errors = [];
        const missing = new Set();
        page.on('pageerror', (e) => errors.push(e.message));
        if (process.env.SHOT_DEBUG) page.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 300)));
        await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (r) => (r.request().resourceType() === 'image' ? r.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"><rect width="8" height="8" fill="#0ea5e9"/></svg>' }) : r.abort()));
        await page.route('**/api/**', (r) => {
            const u = new URL(r.request().url());
            const p = u.pathname;
            const json = (body) => r.fulfill({ json: body });
            if (p === '/api/auth/session') return json({ user: { name: 'Khánh', email: 'demo@example.com' }, expires: new Date(Date.now() + 86_400_000).toISOString() });
            if (p === `/api/friends/${G}`) return json(fx[K].board);
            if (p === `/api/friends/${G}/planet/world`) return json({ ...fx.world, group: { id: G, name: fx[K].board.name } });
            if (p === `/api/friends/${G}/planet/log`) return json(fx.log);
            if (p === `/api/friends/${G}/family`) return json(fx.family);
            if (p === `/api/journey/group/${G}`) return json(fx[K].journey);
            if (p === `/api/astro/group/${G}`) return json(fx.astro);
            if (p === `/api/story/${G}`) return json(fx[K].story);
            if (p === '/api/friends') return json(fx[K].groups);
            missing.add(p);
            return r.fulfill({ status: 404, json: {} });
        });
        await page.goto(BASE + ROUTES[s.page](s.kind), { waitUntil: 'networkidle' }).catch(() => {});
        await page.waitForTimeout(1500);
        if (s.three) {
            const b = page.getByRole('button', { name: /3D/ }).first();
            await b.click().catch((e) => errors.push(`3d: ${e.message.split('\n')[0]}`));
            await page.waitForTimeout(9000);
        }
        if (s.menu) {
            const nav = page.locator('nav[aria-label]').filter({ has: page.locator('button[aria-pressed]') }).last();
            const items = nav.locator('button[aria-pressed]');
            const ids = DOCK_ORDER;
            await items.nth(Math.max(0, ids.indexOf(s.menu))).click().catch((e) => errors.push(`menu: ${e.message.split('\n')[0]}`));
            await page.waitForTimeout(1200);
        }
        if (s.hover) {
            const nav = page.locator('nav[aria-label]').filter({ has: page.locator('button[aria-pressed]') }).last();
            await nav.locator('button[aria-pressed]').nth(Math.max(0, DOCK_ORDER.indexOf(s.hover))).hover().catch((e) => errors.push(`hover: ${e.message.split('\n')[0]}`));
            await page.waitForTimeout(400);
        }
        const name = `${s.kind}-${s.page}-${s.size}${s.dark ? '-dark' : ''}${s.three ? '-3d' : ''}${s.menu ? `-${s.menu}` : ''}${s.hover ? `-hover-${s.hover}` : ''}.png`;
        await page.screenshot({ path: path.join(out, name), fullPage: s.full });
        const h1 = await page.locator('h1').first().textContent({ timeout: 500 }).catch(() => null);
        console.log(`${name} | h1: ${h1 ?? '(none)'} | ${errors.length ? 'errors: ' + errors.join(' ; ') : 'no errors'}${missing.size ? ` | unmocked: ${[...missing].join(', ')}` : ''}`);
        await ctx.close();
    }
    await browser.close();
})();
