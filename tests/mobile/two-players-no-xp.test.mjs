/**
 * Owner, 23/12/2026: people sharing one device earn no XP. Every own game with a two-player mode,
 * played inside a frame as on the play page: a two-player round starts and never sends round_end,
 * while a round alone still does. (Play time is counted by the page itself.)
 * Gomoku, mandarin squares and chess: two-players.test.mjs. Mental maths: mental-math-duo.test.mjs.
 * Serves public/ itself: no build and no network needed.
 */
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ENGINES, launch } from './helpers.mjs';

const ROOT = path.join(import.meta.dirname, '..', '..', 'public');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };

const press = (g, selector, n = 0) => g.locator(selector).nth(n).click();
const named = (g, name) => g.getByRole('button', { name }).filter({ visible: true }).first().click();
/** The Chip games: pause, then "Dừng…". The end sheet leads home. */
const stop = async (g) => { await press(g, '#bPause'); await named(g, /^Dừng/); };
const pair = (n) => async (g) => { await press(g, '.two .plain', n); await press(g, '.sheet .cta'); await stop(g); };
const alone = async (g) => { await press(g, '.sheet .cta'); await stop(g); };

/** two: ways to play and stop a round for two, from a fresh page. one: the same alone. */
const GAMES = {
    'immune-team/index.html': { two: { 'one team': pair(0), duel: pair(1) }, one: alone },
    'organ-tank/index.html': { two: { 'one team': pair(0), duel: pair(1) }, one: alone },
    'cell-patrol/index.html': { two: { 'one team': pair(0) }, one: alone },
    'chip-runner/index.html': { two: { 'one team': async (g) => { await press(g, '.pairB'); await press(g, '.sheet .cta'); await stop(g); } }, one: alone },
    'fair-slice/index.html': { two: { duel: async (g) => { await press(g, '.two .plain', 1); await press(g, '.sheet .cta'); await press(g, '#bHome'); } }, one: async (g) => { await press(g, '.sheet .cta'); await press(g, '#bHome'); } },
    'animal-guess/index.html': { two: { duel: async (g) => { await press(g, '.two .plain', 0); await press(g, '.sheet .cta'); await press(g, '#bHome'); } }, one: async (g) => { await press(g, '.sheet .cta'); await press(g, '#bHome'); } },
    'music-hall/index.html': { two: { 'one song': async (g, f) => { await f.evaluate(() => HallNow.begin(3, 'duo')); await f.waitForFunction(() => HallNow.state().phase === 'run'); await f.evaluate(() => HallNow.finish()); } }, one: async (g, f) => { await f.evaluate(() => HallNow.begin(1, 'play')); await f.waitForFunction(() => HallNow.state().phase === 'run'); await f.evaluate(() => HallNow.finish()); } },
    'earth-pin/index.html': { two: { 'five places': async (g, f) => { await named(g, /^Hai người/); for (let i = 0; i < 5; i++) { for (let k = 0; k < 2; k++) { await f.evaluate((n) => EarthNow.drop([10 * n, 20 + n]), k); await press(g, '#bGo'); } await press(g, '#bNext'); } }, 'left early': async (g) => { await named(g, /^Hai người/); await press(g, '#bHome'); } }, one: async (g) => { await press(g, '.cta'); await press(g, '#bHome'); } },
    'winter-bells/index.html': { two: { 'one song': async (g) => { await press(g, '.twoB'); await press(g, '.cta'); await press(g, '#bPause'); await press(g, '.stopB'); } }, one: async (g) => { await press(g, '.cta'); await press(g, '#bPause'); await press(g, '.stopB'); } },
    'orbit-launch/index.html': { two: { duel: async (g) => { await press(g, '.tile', 2); await press(g, '.sheet .cta'); await press(g, '#bHome'); } }, one: async (g) => { await press(g, '.start .cta'); await press(g, '#bHome'); } },
};

let server, base;
const browsers = {};
before(async () => {
    server = createServer(async (q, r) => {
        const p = new URL(q.url, 'http://x').pathname;
        if (p === '/frame') return r.setHeader('content-type', 'text/html').end('<html lang="vi"><body style="margin:0"><script>got=[];addEventListener("message",e=>got.push(e.data))</script><iframe style="border:0;width:100vw;height:100vh;display:block"></iframe>');
        try {
            const body = await readFile(path.join(ROOT, path.normalize(p)));
            r.setHeader('content-type', TYPES[path.extname(p)] || 'application/octet-stream').end(body);
        } catch { r.writeHead(404).end(); }
    });
    await new Promise((done) => server.listen(0, '127.0.0.1', done));
    base = `http://127.0.0.1:${server.address().port}`;
    for (const e of ENGINES) browsers[e] = await launch(e);
});
after(async () => { await Promise.all(Object.values(browsers).map((b) => b.close())); server.close(); });

for (const engine of ENGINES) for (const [file, { two, one }] of Object.entries(GAMES)) for (const [mode, play] of [...Object.entries(two), ['alone', one]]) {
    test(`${engine}: ${file.split('/')[0]}, ${mode}: ${play === one ? 'the round is sent' : 'no round_end, so no XP'}`, async () => {
        const context = await browsers[engine].newContext({ viewport: { width: 1024, height: 768 } }), page = await context.newPage();
        try {
            page.setDefaultTimeout(10_000);
            await page.goto(base + '/frame');
            const load = async () => {
                await page.evaluate((src) => { document.querySelector('iframe').src = src; }, `/g/${file}?${Math.random()}`);
                await page.waitForFunction(() => got.some((m) => m.type === 'g9k:ready'));
                return page.frames().find((f) => f.url().includes('/g/'));
            };
            await play(page.frameLocator('iframe'), await load());
            const rounds = () => page.evaluate(() => got.filter((m) => /round_/.test(m.type)).map((m) => m.type));
            await page.waitForFunction(() => got.some((m) => m.type === 'g9k:round_start'));
            if (play === one) await page.waitForFunction(() => got.some((m) => m.type === 'g9k:round_end'));
            else await page.waitForTimeout(400);
            assert.deepEqual(await rounds(), play === one ? ['g9k:round_start', 'g9k:round_end'] : ['g9k:round_start']);
        } finally {
            await context.close();
        }
    });
}
