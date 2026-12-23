// Bản lưu toàn cục (docs/nghiep-vu/100) on the real play page: leave in the middle, come back to the same place, start
// over and bring the old run back; the old localStorage is taken in; a resumed game still sends its score. SAVE_SHOTS=<dir> saves pictures.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { BASE, ENGINES, launch } from './helpers.mjs';
import { playSession } from '../../tools/games/molecule-lab-sim.mjs';

const load = createRequire(import.meta.url), L = load('../../public/g/molecule-lab/core.js'), P = load('../../public/g/pond-drop/core.js');
const SHOTS = process.env.SAVE_SHOTS || '';
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const SIZES = [{ name: 'phone', viewport: { width: 390, height: 844 }, hasTouch: true }, { name: 'laptop', viewport: { width: 1440, height: 900 }, hasTouch: false }];

/** WebKit reports a fetch cut short by a page change as a page error, though the app catches it (as in study-notebook.test.mjs). */
const cutByNavigation = /localhost:\d+\/api\/player\/(register|sync) due to access control checks/;

async function start(browser, size, seed = {}) {
    const context = await browser.newContext({ viewport: size.viewport, hasTouch: size.hasTouch, deviceScaleFactor: SHOTS ? 2 : 1, locale: 'vi-VN', serviceWorkers: 'block' });
    const page = await context.newPage(), errors = [];
    page.setDefaultTimeout(20_000);
    page.on('pageerror', (e) => { if (!cutByNavigation.test(e.message)) errors.push(e.message); });
    await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (r) => r.abort());
    await page.route('**/api/auth/session', (r) => r.fulfill({ contentType: 'application/json', body: 'null' }));
    await page.goto(BASE + '/robots.txt'); await page.evaluate((s) => { for (const k in s) localStorage.setItem(k, s[k]); }, seed);
    const shot = async (name) => { if (SHOTS) { await page.waitForTimeout(600); await page.screenshot({ path: path.join(SHOTS, `${name}-${size.viewport.width}.png`) }); } };
    /** Opens /play/<game> anew and gives its frame once the game's own handle is there. */
    const play = async (game, handle) => {
        await page.goto(BASE + '/play/' + game, { waitUntil: 'load' });
        let f; for (let i = 0; i < 80 && !(f = page.frames().find((x) => x.url().includes('/g/'))); i++) await page.waitForTimeout(250);
        await f.waitForFunction((h) => window[h], handle);
        if (game === 'g9k-pond-drop') await f.locator('#tabs button').first().waitFor(); // its core is there before the game has opened the save
        return f;
    };
    /** Every device save, as the page keeps it. */
    const kept = () => page.evaluate(() => new Promise((done, no) => { const r = indexedDB.open('game9k'); r.onerror = no; r.onsuccess = () => { const q = r.result.transaction('meta').objectStore('meta').getAll(); q.onsuccess = () => { r.result.close(); done(q.result.filter((x) => x.key.startsWith('save:')).map((x) => x.value)); }; }; }));
    const events = () => page.evaluate(() => new Promise((done, no) => { const r = indexedDB.open('game9k'); r.onerror = no; r.onsuccess = () => { const q = r.result.transaction('outbox').objectStore('outbox').getAll(); q.onsuccess = () => { r.result.close(); done(q.result.map((x) => x.body).filter((b) => b.kind === 'play' && /ROUND/.test(b.type)).map((b) => [b.type, b.score ?? null])); }; }; }));
    return { page, errors, shot, play, kept, events };
}
const cross = async (g) => {
    const n = await g.evaluate(() => RiverNow.state().trips), who = await g.evaluate(() => { const s = RiverNow.state(), m = RiverCore.solve(s.p, s.far, s.side).path[0]; return s.p.who.map((_, i) => i).filter((i) => m >> i & 1); });
    for (const i of who) await g.locator(`.who[data-n="${i + 1}"]`).dispatchEvent('click');
    await g.locator('#hull').dispatchEvent('click'); await g.waitForFunction((k) => !RiverNow.state() || RiverNow.state().trips === k + 1 && (!RiverNow.busy() || RiverNow.state().done), n);
};

for (const engine of ENGINES) for (const size of SIZES) {
    test(`${engine}: Chip Thám Tử Qua Sông comes back to the case half solved, on a ${size.name}`, async () => {
        const browser = await launch(engine);
        try {
            const { page, errors, shot, play, kept, events } = await start(browser, size, { g9k_river_detective_v1: JSON.stringify({ stars: { kg: [3, 3, 2], guard: [3], lamp: [] }, plays: 9, day: {} }) });
            let g = await play('g9k-river-detective', 'RiverNow');
            assert.match(await g.textContent('.cta'), /Vụ 4/, 'the old localStorage came along');
            await g.locator('.cta').click(); await g.waitForFunction(() => RiverNow.state()); await cross(g); await cross(g); await page.waitForTimeout(1300);
            const was = await g.evaluate(() => { const s = RiverNow.state(); return [s.far, s.side, s.cost, s.trips]; });
            g = await play('g9k-river-detective', 'RiverNow'); await g.waitForFunction(() => RiverNow.state());
            assert.deepEqual(await g.evaluate(() => { const s = RiverNow.state(); return [s.far, s.side, s.cost, s.trips]; }), was); await shot('river-back');
            const before = (await events()).length;
            while (!(await g.evaluate(() => RiverNow.state().done))) await cross(g);
            await page.waitForTimeout(1500); const now = (await events()).slice(before);
            assert.deepEqual(now.map((e) => e[0]), ['ROUND_START', 'ROUND_END'], 'the resumed case is one round'); assert.ok(now[1][1] > 0, 'with its score');
            g = await play('g9k-river-detective', 'RiverNow'); assert.match(await g.textContent('.cta'), /Vụ 5/); await shot('river-pier');
            await g.locator('.b-restart').click(); await g.locator('.x-restart').waitFor(); await shot('river-confirm'); await g.locator('.x-restart').click();
            assert.match(await g.textContent('.cta'), /Vụ 1/); assert.match(await g.textContent('.sheet'), /Kỷ lục của bạn: 1[34] sao/);
            await page.waitForTimeout(500); assert.equal((await kept())[0].progress, 0);
            await g.locator('.b-restore').click(); await g.waitForFunction(() => /Vụ 5/.test(document.querySelector('.cta')?.textContent));
            assert.deepEqual(errors, []);
        } finally { await browser.close(); }
    });

    test(`${engine}: Chip Ghép Phân Tử opens where it was, starts over and comes back, on a ${size.name}`, async () => {
        const browser = await launch(engine);
        try {
            const s = L.fresh(); playSession(s, 420); s.best = 30; s.at = Date.now();
            const { page, errors, shot, play, kept } = await start(browser, size, { g9k_molecule_lab_v1: JSON.stringify(s) });
            let g = await play('g9k-molecule-lab', 'LabGame'); assert.equal(await g.evaluate(() => LabGame.state().stars), s.stars);
            await g.evaluate(() => { LabGame.state().n.fes += 5; }); const n = await g.evaluate(() => LabGame.state().n.fes); await g.locator('#bPause').click(); await page.waitForTimeout(1300);
            g = await play('g9k-molecule-lab', 'LabGame'); assert.equal(await g.evaluate(() => LabGame.state().n.fes), n); await shot('lab-back');
            assert.equal(await page.evaluate(() => localStorage.getItem('g9k_molecule_lab_v1:moved')), '1');
            await g.locator('#bPause').click(); await g.locator('.b-restart').waitFor(); assert.equal(await g.locator('.b-restore').count(), 0); await shot('lab-pause');
            await g.locator('.b-restart').click(); await g.locator('.x-restart').waitFor(); await shot('lab-confirm'); await g.locator('.x-restart').click();
            assert.deepEqual(await g.evaluate(() => { const q = LabGame.state(); return [q.stars, q.n.fes, q.best]; }), [0, 0, 30]);
            await page.waitForTimeout(500); assert.equal((await kept())[0].previous.progress, s.stars);
            g = await play('g9k-molecule-lab', 'LabGame'); assert.equal(await g.evaluate(() => LabGame.state().stars), 0, 'still the new run');
            await g.locator('#bPause').click(); await g.locator('.b-restore').click(); await g.waitForFunction((k) => LabGame.state().stars === k, s.stars);
            const small = await g.evaluate(() => { document.querySelector('#bPause').click(); return [...document.querySelectorAll('.sheet button')].filter((b) => b.getBoundingClientRect().height < 43.5).length; }); assert.equal(small, 0);
            assert.deepEqual(errors, []);
        } finally { await browser.close(); }
    });

    test(`${engine}: Chip Soi Giọt Nước Màu keeps its drop, on a ${size.name}`, async () => {
        const browser = await launch(engine);
        try {
            const s = P.fresh(); s.drops = 2; s.cysts = 7; s.best = 21; s.n.bacteria = 60; s.n.algae = 12; s.seen.algae = 1; s.at = Date.now();
            const { page, errors, shot, play, kept } = await start(browser, size, { g9k_pond_drop_v2: JSON.stringify(s) });
            let g = await play('g9k-pond-drop', 'PondCore'); await g.locator('#bPause').click(); await g.locator('.b-restart').waitFor(); await page.waitForTimeout(500);
            const [row] = await kept(); assert.equal(Math.floor(row.progress / 100), 2); assert.equal(JSON.parse(row.state).n.algae, 12);
            g = await play('g9k-pond-drop', 'PondCore'); await g.locator('#bPause').click(); await g.locator('.b-restart').click(); await g.locator('.x-restart').click(); await page.waitForTimeout(500);
            const [again] = await kept(), fresh = JSON.parse(again.state); assert.deepEqual([again.progress, fresh.cysts, fresh.best, fresh.seen.algae], [0, 0, 21, 1]);
            await g.locator('#bPause').click(); await g.locator('.b-restore').waitFor(); await shot('pond-pause'); await g.locator('.b-restore').click(); await page.waitForTimeout(700);
            assert.equal(JSON.parse((await kept())[0].state).cysts, 7);
            assert.deepEqual(errors, []);
        } finally { await browser.close(); }
    });
}
