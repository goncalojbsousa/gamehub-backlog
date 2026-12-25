#!/usr/bin/env node
/**
 * Measures how heavy each of Game9K's own games is, for src/data/own-game-weights.json (doc 80):
 *   node --import tsx tools/perf/own-game-weight.mjs [http://localhost:3005] [--write] [--shots=<dir>]
 *
 * Opens every game on a 390×844 phone page with the CPU slowed 6 times and no GPU (headless
 * Chromium draws in software), two at a time, starts it, taps for 5 seconds, and notes:
 *   kb     what the game downloads, compressed as `next start` sends it;
 *   webgl  whether it draws with WebGL (3D);
 *   fps    frames per second while playing;
 *   slow   share of frames longer than 50 ms, in %.
 * Run it again when a game is added or changes a lot (about 2 minutes; keep the machine idle).
 * --only=<game id> measures one game and keeps the other rows as they are.
 * --shots saves the screen at the end of each run: check that the game was really being played.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { ownGames } from '../../src/data/own-games.ts';

const args = process.argv.slice(2);
const base = args.find((a) => a.startsWith('http')) ?? 'http://localhost:3005';
const browser = await chromium.launch();
const shots = args.find((a) => a.startsWith('--shots='))?.slice(8);
const only = args.find((a) => a.startsWith('--only='))?.slice(7);
const OUT = new URL('../../src/data/own-game-weights.json', import.meta.url);
const found = new Map(only ? Object.entries(JSON.parse(readFileSync(OUT, 'utf8'))) : []);
async function measure(game) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, serviceWorkers: 'block' });
    const page = await context.newPage();
    await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (r) => r.abort());
    await page.addInitScript(() => {
        const get = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
            const ctx = get.call(this, type, ...rest);
            if (ctx && /webgl/.test(type)) window.__webgl = true;
            return ctx;
        };
    });
    const cdp = await context.newCDPSession(page);
    await cdp.send('Network.enable');
    let bytes = 0;
    cdp.on('Network.loadingFinished', (e) => (bytes += e.encodedDataLength));
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 });
    await page.goto(base + game.url, { waitUntil: 'load', timeout: 60_000 });
    await page.waitForTimeout(2000);
    // Whatever starts the game: a button that says so, or the first main one.
    await page.evaluate(() => {
        const seen = [...document.querySelectorAll('button')].filter((b) => b.offsetParent && !b.disabled);
        const start = seen.find((b) => /bắt đầu|chơi|start|play|vào/i.test(b.textContent)) ?? seen.find((b) => /primary|main|go/.test(b.className)) ?? seen[0];
        start?.click();
    });
    await page.waitForTimeout(800);
    await page.evaluate(() => {
        window.__frames = [];
        let last = performance.now();
        const tick = (now) => {
            window.__frames.push(now - last);
            last = now;
            requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    });
    const end = Date.now() + 5000;
    for (let i = 0; Date.now() < end; i++) {
        await page.touchscreen.tap(60 + ((i * 97) % 270), 260 + ((i * 131) % 420)).catch(() => {});
        await page.waitForTimeout(250);
    }
    const { frames, webgl } = await page.evaluate(() => ({ frames: window.__frames, webgl: Boolean(window.__webgl) }));
    const slow = frames.length ? Math.round((100 * frames.filter((f) => f > 50).length) / frames.length) : 100;
    const total = frames.reduce((sum, f) => sum + f, 0);
    const row = { kb: Math.round(bytes / 1024), webgl, fps: total ? Math.round((1000 * frames.length) / total) : 0, slow };
    found.set(game.id, row);
    console.log(game.id.padEnd(26), JSON.stringify(row));
    if (shots) await page.screenshot({ path: `${shots}/${game.id}.png`, scale: 'css' });
    await context.close();
}
const queue = ownGames.filter((g) => !only || g.id === only);
await Promise.all([1, 2].map(async () => {
    for (let game = queue.shift(); game; game = queue.shift()) await measure(game);
}));
const out = Object.fromEntries(ownGames.map((g) => [g.id, found.get(g.id)]));
await browser.close();
if (args.includes('--write')) writeFileSync(OUT, `${JSON.stringify(out, null, 4)}\n`);
