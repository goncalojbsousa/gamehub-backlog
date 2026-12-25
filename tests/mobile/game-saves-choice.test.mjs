// Bản lưu toàn cục, ba điểm bổ sung (docs/nghiep-vu/100 §1, §5) on the real pages: one question when two machines went apart,
// a challenge and the daily card start a new round with the old one kept, "Đang chơi dở" in the notebook. SAVE_SHOTS=<dir> saves pictures.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { BASE, ENGINES, launch } from './helpers.mjs';
import { cutByNavigation } from './lib/nav-cut.mjs';

const require = createRequire(import.meta.url), CITY = require('../../public/g/light-city/core.js'), TRIP = require('../../public/g/earth-pin/places.js').JOURNEYS[0].id, BRIDGES = require('../../public/g/bridge-builder/levels.js');
const SHOTS = process.env.SAVE_SHOTS || '';
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const SIZES = [{ viewport: { width: 390, height: 844 }, hasTouch: true }, { viewport: { width: 1440, height: 900 }, hasTouch: false }];
const ME = '98000000-0000-4000-8000-000000000098', RIVER = 'g9k-river-detective';
const uuid = (n) => `98000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
/** A river save with the first `n` cases solved, as the SDK writes it. */
const river = (n, extra = {}) => JSON.stringify({ g9k: { level: n + 1, done: false }, stars: { kg: Array(n).fill(3), guard: [], lamp: [] }, plays: n + 1, day: {}, record: n * 3, now: null, ...extra });

/** `account`: signed in, with these copies on the server ({ [game]: save }). A guest without it. */
async function start(browser, size, account) {
    const context = await browser.newContext({ ...size, deviceScaleFactor: SHOTS ? 2 : 1, locale: 'vi-VN', serviceWorkers: 'block' });
    const page = await context.newPage(), errors = [], posts = [];
    page.setDefaultTimeout(20_000);
    page.on('pageerror', (e) => { if (!cutByNavigation(e.message, { api: /player\/\S+/ })) errors.push(e.message); });
    await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (r) => r.abort());
    await page.route('**/api/auth/session', (r) => r.fulfill({ json: account ? { user: { id: ME, name: 'Phi hành gia' }, expires: '2099-01-01T00:00:00.000Z' } : null }));
    if (account) {
        await page.route('**/api/player/link', (r) => r.fulfill({ json: { playerId: ME, merged: false } }));
        await page.route('**/api/player/notes', (r) => r.fulfill({ json: { notes: {} } }));
        await page.route('**/api/player/saves**', (r) => {
            if (r.request().method() === 'POST') {
                const { playerId: _p, gameSlug, base: _b, keep, ...copy } = r.request().postDataJSON(), was = account[gameSlug];
                posts.push(copy);
                return r.fulfill({ json: { save: (account[gameSlug] = { ...copy, previous: keep && was ? { ...was, previous: undefined } : (was?.previous ?? null) }) } });
            }
            const game = new URL(r.request().url()).searchParams.get('game');
            if (game) return r.fulfill({ json: { save: account[game] ?? null } });
            return r.fulfill({ json: { saves: Object.entries(account).map(([g, s]) => ({ level: null, score: null, done: false, ...JSON.parse(s.state).g9k, game: g, rev: s.rev, at: s.savedAt })) } });
        });
    }
    const shot = async (name) => { if (SHOTS) { await page.waitForTimeout(600); await page.screenshot({ path: path.join(SHOTS, `${name}-${size.viewport.width}.png`) }); } };
    const frame = async (ready) => {
        let f; for (let i = 0; i < 80 && !(f = page.frames().find((x) => x.url().includes('/g/'))); i++) await page.waitForTimeout(250);
        await f.waitForFunction(ready); return f;
    };
    const play = async (address, ready = () => window.RiverNow) => { await page.goto(BASE + '/play/' + address, { waitUntil: 'load' }); return frame(ready); };
    const fits = async () => assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false);
    return { page, errors, posts, shot, frame, play, fits };
}
/** What this device keeps of a game, read or written straight in IndexedDB. */
const device = (page, game, value) => page.evaluate(([g, v]) => new Promise((done, no) => {
    const o = indexedDB.open('game9k'); o.onerror = no;
    o.onsuccess = () => {
        const tx = o.result.transaction('meta', v ? 'readwrite' : 'readonly'), at = tx.objectStore('meta'), q = at.getAll();
        q.onsuccess = () => { if (v) at.put({ key: v.key, value: v.row }); };
        tx.oncomplete = () => { o.result.close(); done(q.result.find((r) => r.key.startsWith('save:') && r.key.endsWith(':' + g))?.value ?? null); };
    };
}), [game, value]);

for (const engine of ENGINES) for (const size of SIZES) {
    const on = (name, fn) => test(`${engine} ${size.viewport.width}: ${name}`, async () => { const browser = await launch(engine); try { await fn(browser); } finally { await browser.close(); } });

    on('two machines apart: one question before the game, the answer opens, and it is not asked again', async (browser) => {
        const now = Date.now(), at = (h) => new Date(now - h * 3_600_000).toISOString();
        // This phone played two cases an hour ago; the laptop solved seven yesterday and that copy stayed.
        const newer = { rev: uuid(2), state: river(2), progress: 6, savedAt: at(1) }, further = { rev: uuid(7), state: river(7), progress: 21, savedAt: at(26) };
        const account = { [RIVER]: { ...further, previous: newer } };
        const { page, errors, posts, shot, frame, play, fits } = await start(browser, size, account);
        await page.goto(BASE + '/me/notebook', { waitUntil: 'load' }); await page.getByTestId('unfinished-games').waitFor(); // signed in and linked
        await device(page, RIVER, { key: `save:${ME}:${RIVER}`, row: { ...further, previous: newer, game: RIVER, synced: further.rev, keep: null, mine: newer.rev } });
        await page.goto(`${BASE}/play/${RIVER}`, { waitUntil: 'load' });
        const ask = page.getByTestId('save-choice'); await ask.waitFor();
        assert.match(await ask.textContent(), /Tiếp tục ở máy này hay máy kia\?/);
        assert.match(await page.getByTestId('save-here').textContent(), /Máy nàyMàn 3/);
        assert.match(await page.getByTestId('save-there').textContent(), /Máy kiaMàn 8/);
        for (const b of await ask.locator('button').all()) assert.ok((await b.boundingBox()).height >= 44);
        await fits(); await shot('two-machines');
        await page.getByTestId('save-here').click();
        const g = await frame(() => document.querySelector('.cta'));
        assert.match(await g.textContent('.cta'), /Vụ 3/); assert.equal(await ask.count(), 0);
        for (let i = 0; i < 40 && !posts.length; i++) await page.waitForTimeout(100);
        assert.equal(posts[0].progress, 6, 'the account has the answer');
        assert.match(await (await play(RIVER, () => document.querySelector('.cta'))).textContent('.cta'), /Vụ 3/); assert.equal(await ask.count(), 0);
        assert.deepEqual(errors, []);
    });

    on('a challenge and the daily card start a new round; any other way in opens the unfinished one', async (browser) => {
        const { page, errors, shot, play, fits } = await start(browser, size);
        let g = await play(RIVER); await g.locator('.cta').click(); await g.waitForFunction(() => RiverNow.state());
        await g.evaluate(() => { const s = RiverNow.state(), m = RiverCore.solve(s.p, s.far, s.side).path[0]; s.p.who.forEach((_, i) => { if (m >> i & 1) document.querySelector(`.who[data-n="${i + 1}"]`).click(); }); document.getElementById('hull').click(); });
        await g.waitForFunction(() => RiverNow.state().trips === 1 && !RiverNow.busy()); 
        // The page holds the save, not the game's own storage: without an answer from the page the SDK would keep it there, and every step below would still pass.
        let row, now; for (let i = 0; i < 60 && !(now = (row = await device(page, RIVER)) && JSON.parse(row.state).now)?.log.length; i++) await page.waitForTimeout(100);
        assert.equal(now?.log.length, 1, 'the crossing is in the page store');
        assert.deepEqual(await g.evaluate(() => Object.keys(localStorage).filter((k) => /"now":/.test(localStorage.getItem(k)))), [], 'and not in the storage of the game');
        for (const [q, words] of [['?c=abcd1234', /Ván thách luôn bắt đầu mới/], ['?daily=1', /Thử thách hôm nay bắt đầu bằng ván mới/]]) {
            g = await play(RIVER + q, () => document.querySelector('.cta'));
            assert.equal(await g.evaluate(() => RiverNow.state()), null, 'at the pier, not in the old case');
            assert.match(await page.getByTestId('fresh-round').textContent(), words);
            await fits(); await shot(q.startsWith('?c') ? 'new-round-challenge' : 'new-round-daily');
        }
        g = await play(RIVER, () => window.RiverNow && RiverNow.state());
        assert.equal(await g.evaluate(() => RiverNow.state().trips), 1); assert.equal(await page.getByTestId('fresh-round').count(), 0);
        assert.deepEqual(errors, []);
    });

    on('light-city and earth-pin set the unfinished round aside for a challenge; with music-hall and english-hunt they say their level in the notebook', async (browser) => {
        const { page, errors, shot, play, fits } = await start(browser, size), city = CITY.pack(CITY.solve(CITY.LEVELS[2]));
        await page.goto(BASE + '/robots.txt'); await page.evaluate((s) => { for (const k in s) localStorage.setItem(k, JSON.stringify(s[k])); }, {
            g9k_light_city_v1: { v: 1, stars: [3, 2], plays: 4, now: 'city', city }, g9k_earth_pin_v1: { v: 1, plays: 2, stars: { [TRIP]: 2 }, best: { [TRIP]: 3000 }, now: { kind: 'journey', id: TRIP, clues: 1, seen: false, pins: [[10, 100, 1]] } },
            g9k_music_hall_v1: { v: 1, level: 1, best: { drum1: 640 }, stars: { drum1: 2 } }, g9k_english_hunt_v1: { v: 1, stars: { kitchen: [2, 0, 0] } },
        });
        const lit = 'g9k-light-city', trip = 'g9k-earth-pin', now = (g) => g.evaluate(() => (window.LightNow ? LightNow.kept().city : EarthNow.kept().now));
        for (const [game, ready] of [[lit, () => window.LightNow && document.querySelector('.cta')], [trip, () => window.EarthNow]]) {
            assert.ok(await now(await play(game, ready)), game + ' opens the unfinished round');
            for (const q of ['?c=abcd1234', '?daily=1']) {
                const g = await play(game + q, ready); assert.equal(await now(g), null, game + q); await g.locator('.cta').first().waitFor();
                await page.getByTestId('fresh-round').waitFor(); await fits(); if (q[1] === 'c') await shot(`challenge-${game.slice(4)}`);
            }
            assert.ok(await now(await play(game, ready)), game + ': and it is still there');
        }
        await play('g9k-music-hall', () => window.HallNow); await play('g9k-english-hunt', () => window.HuntNow);
        for (let i = 0; i < 60 && !(await device(page, 'g9k-english-hunt')); i++) await page.waitForTimeout(100);
        await page.goto(BASE + '/me/notebook', { waitUntil: 'load' }); const box = page.getByTestId('unfinished-games'); await box.waitFor();
        const line = Object.fromEntries(await box.locator('li').evaluateAll((l) => l.map((x) => [x.dataset.game, x.textContent])));
        for (const [game, words] of [[lit, /Màn 3 · 5 điểm/], [trip, /Màn 2 · 2 điểm/], ['g9k-music-hall', /Màn 2 · 2 điểm/], ['g9k-english-hunt', /Màn 2 · 2 điểm/]]) assert.match(line[game] ?? '', words, game);
        await fits(); await shot('unfinished-four'); assert.deepEqual(errors, []);
    });

    on('orbit-launch: a challenge and the daily card start at the home page, the flight being aimed waits, and the notebook names it', async (browser) => {
        const { page, errors, shot, play, fits } = await start(browser, size), id = 'g9k-orbit-launch', ready = () => window.OrbitNow && document.querySelector('.start');
        let g = await play(id, ready); await g.evaluate(() => { OrbitNow.open({ type: 'level', n: 0 }); OrbitNow.kept().best.moon = { used: 20, stars: 2 }; OrbitNow.open({ type: 'level', n: 1 }); });
        for (let i = 0; i < 60 && JSON.parse((await device(page, id))?.state ?? '{}').now?.n !== 1; i++) await page.waitForTimeout(100);
        for (const q of ['?c=abcd1234', '?daily=1']) {
            g = await play(id + q, ready); assert.equal(await g.evaluate(() => OrbitNow.kept().now), null, q); assert.equal(await g.evaluate(() => OrbitNow.kept().best.moon.stars), 2);
            await page.getByTestId('fresh-round').waitFor(); await fits(); if (q[1] === 'c') await shot('challenge-orbit-launch');
        }
        g = await play(id, ready); assert.equal(await g.evaluate(() => OrbitNow.kept().now.n), 1, 'still there');
        await page.goto(BASE + '/me/notebook', { waitUntil: 'load' }); const box = page.getByTestId('unfinished-games'); await box.waitFor();
        assert.match(await box.locator(`[data-game="${id}"]`).textContent(), /Màn 2 · 2 điểm/); await fits(); await shot('unfinished-orbit-launch'); assert.deepEqual(errors, []);
    });

    on('command-car sets the open level aside for a challenge and the daily card; it and bridge-builder say their level in the notebook', async (browser) => {
        const { page, errors, shot, play, fits } = await start(browser, size), id = 'g9k-command-car', ready = () => window.CarNow;
        await page.goto(BASE + '/robots.txt'); await page.evaluate((s) => { for (const k in s) localStorage.setItem(k, JSON.stringify(s[k])); }, {
            g9k_command_car_v1: { v: 1, s: { '0.0': [3, 4], '0.1': [2, 5] }, p: 2, r: 5, now: { c: 0, i: 2, t: '', h: 0 } }, g9k_bridge_builder: { v: 1, at: 1, lv: { [BRIDGES[0].id]: { s: 3, p: 900, c: 80, d: '' }, [BRIDGES[1].id]: { s: 1, p: 500, c: 90, d: '' } }, tips: {} },
        });
        const ref = (g) => g.evaluate(() => CarNow.ref()), old = { c: 0, i: 2 };
        assert.deepEqual(await ref(await play(id, ready)), old, 'opens the unfinished level');
        for (const q of ['?c=abcd1234', '?daily=1']) {
            const g = await play(id + q, ready); await g.locator('.cta').first().waitFor(); assert.equal(await ref(g), null, q);
            await page.getByTestId('fresh-round').waitFor(); await fits(); if (q[1] === 'c') await shot('challenge-command-car');
        }
        assert.deepEqual(await ref(await play(id, ready)), old, 'still there');
        await play('g9k-bridge-builder', () => window.BridgeGame); for (let i = 0; i < 60 && !(await device(page, 'g9k-bridge-builder')); i++) await page.waitForTimeout(100);
        await page.goto(BASE + '/me/notebook', { waitUntil: 'load' }); const box = page.getByTestId('unfinished-games'); await box.waitFor();
        assert.match(await box.locator(`[data-game="${id}"]`).textContent(), /Màn 3 · 5 điểm/); assert.match(await box.locator('[data-game="g9k-bridge-builder"]').textContent(), /Màn 3 · 4 điểm/);
        await fits(); await shot('unfinished-two'); assert.deepEqual(errors, []);
    });

    on('/me/notebook: "Đang chơi dở" with the level, the score and a way back; nothing for a game that is done', async (browser) => {
        const save = (label, h) => ({ rev: uuid(h), state: JSON.stringify({ g9k: label }), progress: 1, savedAt: new Date(Date.now() - h * 3_600_000).toISOString(), previous: null });
        const { page, errors, shot, fits } = await start(browser, size, { 'g9k-pond-drop': save({ level: 2, score: 9 }, 5), 'g9k-molecule-lab': save({ level: 3, score: 12 }, 1), [RIVER]: save({ level: 28, done: true }, 2) });
        await page.goto(BASE + '/me/notebook', { waitUntil: 'load' });
        const box = page.getByTestId('unfinished-games'); await box.waitFor();
        assert.deepEqual(await box.locator('li').evaluateAll((l) => l.map((x) => x.dataset.game)), ['g9k-molecule-lab', 'g9k-pond-drop']);
        assert.match(await box.textContent(), /Đang chơi dở[\s\S]*Màn 3 · 12 điểm[\s\S]*Màn 2 · 9 điểm/);
        assert.match(await box.getByRole('link').first().getAttribute('href'), /^\/play\//);
        await fits(); await shot('unfinished'); assert.deepEqual(errors, []);
    });
}
