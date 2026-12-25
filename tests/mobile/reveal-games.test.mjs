// Chip Tô Rừng and Chip Tranh Ô Số (docs/nghiep-vu/65-game-to-hien-hinh.md) on a phone (390x844, touch)
// and a laptop (1440x900): no sideways scroll, thumb-sized buttons, one whole picture played to the end
// with exactly one round_start and one scored round_end, and no page error.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BASE, ENGINES, launch } from './helpers.mjs';

const SIZES = [
    { name: 'phone', viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
    { name: 'laptop', viewport: { width: 1440, height: 900 }, hasTouch: false, isMobile: false },
];

async function open(browser, size, path) {
    const ctx = await browser.newContext({ viewport: size.viewport, hasTouch: size.hasTouch, isMobile: size.isMobile, locale: 'vi-VN' });
    await ctx.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (r) => r.abort());
    const page = await ctx.newPage();
    const errors = [], rounds = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.exposeFunction('__round', (x) => rounds.push(x));
    await page.addInitScript(() => {
        addEventListener('load', () => {
            const s = G9K.roundStart, e = G9K.roundEnd;
            G9K.roundStart = function () { __round('start'); return s.apply(this, arguments); };
            G9K.roundEnd = function (v) { __round(v === undefined ? 'end' : 'end:' + v); return e.apply(this, arguments); };
        });
    });
    await page.goto(BASE + path, { waitUntil: 'load' });
    await page.waitForTimeout(400);
    return { ctx, page, errors, rounds };
}

async function layoutOk(page, label) {
    const r = await page.evaluate(() => ({
        sideways: document.documentElement.scrollWidth > innerWidth + 1,
        small: [...document.querySelectorAll('button')].filter((b) => {
            const q = b.getBoundingClientRect();
            return q.width > 0 && q.height > 0 && getComputedStyle(b).visibility !== 'hidden' && (q.width < 44 || q.height < 44);
        }).map((b) => b.id || b.className || b.textContent.trim().slice(0, 20)),
    }));
    assert.equal(r.sideways, false, `${label}: sideways scroll`);
    assert.deepEqual(r.small, [], `${label}: buttons under 44 px`);
}

for (const engine of ENGINES) for (const size of SIZES) {
    test(`${engine}: Chip Tô Rừng plays a whole picture on the ${size.name}`, async () => {
        const browser = await launch(engine);
        try {
            const { ctx, page, errors, rounds } = await open(browser, size, '/g/forest-reveal.html?level=1');
            await layoutOk(page, `forest ${size.name}`);
            const pts = await page.evaluate(() => {
                const p = ForestCore.build(ForestCore.LEVELS[1]), r = document.getElementById('board').getBoundingClientRect();
                const at = (x, y) => [r.left + x / p.w * r.width, r.top + y / p.h * r.height];
                return { dots: p.regions.filter((g) => g.need).map((g) => at(g.dot[0], g.dot[1])), hearts: p.hearts.map((h) => at(h.x * 5, h.y * 5)) };
            });
            for (const [x, y] of pts.dots) await page.mouse.click(x, y);
            await page.waitForSelector('.fact .go', { timeout: 5000 });
            assert.ok((await page.textContent('.fact p')).length > 20, 'a fact about the animal');
            await page.click('.fact .go');
            for (const [x, y] of pts.hearts) { await page.mouse.click(x, y); await page.waitForTimeout(150); }
            await page.waitForSelector('.cover .go', { timeout: 5000 });
            assert.match(await page.textContent('.cover h1'), /Cáo Chip/);
            assert.equal(rounds.length, 2, rounds.join());
            assert.equal(rounds[0], 'start');
            assert.match(rounds[1], /^end:\d+$/);
            assert.deepEqual(errors, []);
            await ctx.close();
        } finally { await browser.close(); }
    });

    test(`${engine}: Chip Tranh Ô Số solves a whole puzzle on the ${size.name}`, async () => {
        const browser = await launch(engine);
        try {
            const { ctx, page, errors, rounds } = await open(browser, size, '/g/grid-reveal.html?level=4');
            await layoutOk(page, `grid ${size.name}`);
            const pts = await page.evaluate(() => {
                const p = GridCore.parse(GridCore.LEVELS[4]), b = document.getElementById('board'), r = b.getBoundingClientRect();
                const [ox, oy, cs, n] = b.dataset.grid.split(',').map(Number);
                return [...p.cells].map((v, i) => (v ? [r.left + ox + (i % n + 0.5) * cs, r.top + oy + (Math.floor(i / n) + 0.5) * cs] : null)).filter(Boolean);
            });
            for (const [x, y] of pts) await page.mouse.click(x, y);
            await page.waitForSelector('.fact .go', { timeout: 5000 });
            assert.ok((await page.textContent('.fact p')).length > 20, 'a fact about the animal');
            await page.click('.fact .go');
            await page.waitForSelector('.cover .go', { timeout: 5000 });
            assert.equal(rounds.length, 2, rounds.join());
            assert.equal(rounds[0], 'start');
            assert.match(rounds[1], /^end:\d+$/);
            assert.deepEqual(errors, []);
            await ctx.close();
        } finally { await browser.close(); }
    });
}

// Chip Tô Rừng, chapter "Phủ chất liệu" (docs/nghiep-vu/68-phu-chat-lieu.md): pick each material orb, cover its
// dots, one wrong material on purpose (+5 s), then the whole picture to the end with one scored round.
for (const engine of ENGINES) for (const size of SIZES) {
    test(`${engine}: Chip Tô Rừng materials chapter plays a whole picture on the ${size.name}`, async () => {
        const browser = await launch(engine);
        try {
            const { ctx, page, errors, rounds } = await open(browser, size, '/g/forest-reveal.html?materials=0');
            await page.waitForSelector('.orb', { timeout: 5000 });
            await layoutOk(page, `materials ${size.name}`);
            const dots = await page.evaluate(() => {
                const p = ForestMat.build(ForestCore.MAT_LEVELS[0]), r = document.getElementById('board').getBoundingClientRect();
                return p.regions.filter((g) => g.need).map((g) => ({ m: ForestMat.MATS[p.mats[g.id]].id, x: r.left + g.dot[0] / p.w * r.width, y: r.top + g.dot[1] / p.h * r.height }));
            });
            const mats = [...new Set(dots.map((d) => d.m))];
            assert.ok(mats.length >= 3, mats.join());
            // A dot of another material than the chosen orb is a slip.
            await page.click('#orb-' + mats[0]);
            const top = () => page.evaluate(() => document.getElementById('board').getBoundingClientRect().top);
            const before = await top();
            const other = dots.find((d) => d.m !== mats[0]);
            await page.mouse.click(other.x, other.y);
            assert.equal(await page.textContent('#miss'), '1');
            // The hint changes after a slip; the board must not move under the player's finger.
            await page.waitForTimeout(300);
            assert.equal(await top(), before, 'the board stays put when the hint changes');
            for (const m of mats) {
                await page.click('#orb-' + m);
                for (const d of dots.filter((q) => q.m === m)) await page.mouse.click(d.x, d.y);
            }
            assert.equal(await page.textContent('#dotsLeft'), '0', 'every dot covered');
            await page.waitForSelector('.fact .go', { timeout: 10000 });
            assert.ok((await page.textContent('.fact .mf')).length > 40, 'a fact about a material');
            await page.click('.fact .go');
            const hearts = await page.evaluate(() => {
                const p = ForestMat.build(ForestCore.MAT_LEVELS[0]), r = document.getElementById('board').getBoundingClientRect();
                return p.hearts.map((h) => [r.left + h.x * 5 / p.w * r.width, r.top + h.y * 5 / p.h * r.height]);
            });
            for (const [x, y] of hearts) { await page.mouse.click(x, y); await page.waitForTimeout(150); }
            await page.waitForSelector('.cover .go', { timeout: 5000 });
            assert.equal(rounds.length, 2, rounds.join());
            assert.equal(rounds[0], 'start');
            assert.match(rounds[1], /^end:\d+$/);
            assert.deepEqual(errors, []);
            await ctx.close();
        } finally { await browser.close(); }
    });
}
