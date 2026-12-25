// Owner's request of 23/12/2026: the guide button is solid and easy to read, "Game giáo dục" fills the side
// column of a game's page (phones: right under "Game giống thế này"), and "Bài khác của Chip" with the way
// into /news stands above the footer of every page, but never on /news itself nor over a game being played.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BASE, ENGINES, PHONES, launch, open, phonePage } from './helpers.mjs';
import { uncaught } from './lib/nav-cut.mjs';

const GAME = '/play/g9k-chip-runner';
const GUIDE = '/news/chip-runner-guide';
/** WebKit reports a fetch cut short by a page change as a page error, though the app catches it (as in news.test.mjs). */
const real = (errors) => uncaught(errors, { api: /player\/(register|sync)/ });
const sideways = (page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
const shown = (page, id) => page.locator(`[data-testid=${id}]:visible`);
/**
 * "Game giống thế này". Only the one on the screen: while the page streams in, React can keep the server's copy
 * in its <div hidden id="S:…"> for a few frames after the real one is drawn. Two shown at once still fail.
 */
const moreLike = (page) => page.locator('section[aria-labelledby=more-like-title]:visible');

/** WCAG contrast of an element's text on its own background, both read back from a canvas as sRGB. */
const contrast = (el) => {
    const ctx = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
    const light = (colour) => {
        ctx.clearRect(0, 0, 1, 1);
        ctx.fillStyle = colour;
        ctx.fillRect(0, 0, 1, 1);
        const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
        if (a < 255) throw new Error(`see-through colour ${colour}`);
        const [x, y, z] = [r, g, b].map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
        return 0.2126 * x + 0.7152 * y + 0.0722 * z;
    };
    const style = getComputedStyle(el);
    const [lo, hi] = [light(style.color), light(style.backgroundColor)].sort((a, b) => a - b);
    return (hi + 0.05) / (lo + 0.05);
};

for (const engine of ENGINES) {
    test(`${engine}: a game's page on a phone: solid guide button, learning games, the game's own guide first`, async () => {
        const browser = await launch(engine);
        try {
            for (const phone of PHONES) {
                const { page, context } = await phonePage(browser, phone);
                await open(page, GAME);
                const button = page.getByTestId('game-guide').getByRole('link');
                assert.ok((await button.boundingBox()).height >= 44);
                for (const theme of ['light', 'dark']) {
                    await page.evaluate((v) => document.documentElement.setAttribute('data-theme', v), theme);
                    await page.waitForTimeout(400);
                    const ratio = await button.evaluate(contrast);
                    assert.ok(ratio >= 4.5, `${phone.name}, ${theme}: guide button contrast ${ratio.toFixed(2)}`);
                    const [r, , b] = await button.evaluate((el) => {
                        const ctx = document.createElement('canvas').getContext('2d');
                        ctx.fillStyle = getComputedStyle(el).backgroundColor;
                        ctx.fillRect(0, 0, 1, 1);
                        return [...ctx.getImageData(0, 0, 1, 1).data];
                    });
                    assert.ok(b > r + 80, `${theme}: a blue button`);
                }
                await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'light'));

                const edu = shown(page, 'education-games');
                assert.equal(await edu.count(), 1, 'one list on screen');
                const links = await edu.locator('li a').evaluateAll((els) => els.map((e) => ({ href: e.getAttribute('href'), h: e.getBoundingClientRect().height })));
                assert.ok(links.length >= 5);
                assert.ok(!links.some((l) => l.href === GAME), 'not the game on the page');
                assert.ok(links.every((l) => l.h >= 44));
                const like = await moreLike(page).boundingBox();
                const box = await edu.boundingBox();
                const gap = box.y - (like.y + like.height);
                assert.ok(gap >= 0 && gap < 60, `${phone.name}: right under "Game giống thế này" (${gap}px)`);

                const strip = shown(page, 'news-strip');
                assert.equal(await strip.count(), 1);
                assert.equal(await strip.locator('li a').first().getAttribute('href'), GUIDE);
                assert.equal(await strip.locator('li:visible').count(), 3);
                assert.equal(await strip.locator('a[href="/news"]').count(), 1);
                assert.ok((await sideways(page)) <= 1, `${phone.name}: scrolls sideways`);
                await context.close();
            }
        } finally {
            await browser.close();
        }
    });

    test(`${engine}: while the game covers the phone the articles are gone, and back afterwards`, async () => {
        const browser = await launch(engine);
        try {
            const { page, context } = await phonePage(browser, PHONES[1]);
            await open(page, GAME);
            await page.getByTestId('fullscreen').click();
            await page.locator('[data-theater=on]').waitFor();
            assert.equal(await page.getByTestId('news-strip').count(), 0);
            await page.getByTestId('fullscreen-exit').click();
            await page.getByTestId('news-strip').waitFor();
            await context.close();
        } finally {
            await browser.close();
        }
    });

    test(`${engine}: the articles stand right above the footer of the other pages, not on /news`, async () => {
        const browser = await launch(engine);
        try {
            const { page, context } = await phonePage(browser, PHONES[1]);
            for (const at of ['/', '/play', '/games', '/games/education', '/events', '/daily', '/leaderboard', '/about', '/terms', '/studio', '/chip', '/gamification', '/en/games', '/ar/games']) {
                await open(page, at);
                const strip = page.getByTestId('news-strip');
                assert.equal(await strip.count(), 1, at);
                const lang = at.match(/^\/(en|ar)\//)?.[0].slice(0, -1) ?? '';
                assert.equal(await strip.locator(`a[href="${lang}/news"]`).count(), 1, `${at}: the way into /news`);
                const hrefs = await strip.locator('li a').evaluateAll((els) => els.map((e) => e.getAttribute('href')));
                assert.equal(hrefs.length, 4);
                assert.ok(hrefs.every((h) => h.startsWith(`${lang}/news/`)), at);
                const [box, foot] = [await strip.boundingBox(), await page.locator('footer').last().boundingBox()];
                assert.ok(Math.abs(foot.y - (box.y + box.height)) <= 2, `${at}: right above the footer`);
                assert.ok((await sideways(page)) <= 1, `${at}: scrolls sideways`);
            }
            for (const at of ['/news', GUIDE, '/en/news']) {
                await open(page, at);
                assert.equal(await page.getByTestId('news-strip').count(), 0, at);
            }
            await context.close();
        } finally {
            await browser.close();
        }
    });
}

test('"Game giáo dục" on the home and /play: chips choose a subject, only their row scrolls sideways', async () => {
    const browser = await launch(ENGINES[0]);
    try {
        const { page, context, errors } = await phonePage(browser, PHONES[1]);
        for (const at of ['/', '/play']) {
            await open(page, at);
            const rail = page.getByTestId('education-rail');
            const order = await page.evaluate(() => {
                const y = (s) => document.querySelector(s)?.getBoundingClientRect().top;
                const chips = [...document.querySelectorAll('nav a, nav button')].filter((e) => e.getClientRects().length).map((e) => e.textContent.trim());
                return { rail: y('[data-testid=education-rail]'), top10: y('[aria-labelledby=rail-top10]'), together: y('[aria-labelledby=rail-together]'), puzzle: y('[aria-labelledby=rail-cat-puzzle]'), edu: chips.findIndex((c) => /Giáo dục( · \d+)?$/.test(c)), puzzleChip: chips.findIndex((c) => /Giải đố( · \d+)?$/.test(c)) };
            });
            if (at === '/') assert.ok(order.top10 < order.rail && order.rail < order.together, 'home: right under the top 10');
            else assert.ok(order.rail < order.puzzle, '/play: before "Giải đố"');
            assert.ok(order.edu >= 0 && order.edu === order.puzzleChip - 1, `${at}: the chip right before "Giải đố"`);
            await rail.scrollIntoViewIfNeeded();
            const chips = rail.getByRole('group').locator('button, a');
            // "Tất cả", one chip for each subject, astronomy
            const subjects = readFileSync('src/data/education.ts', 'utf8').match(/EDU_SUBJECTS = \[([^\]]+)\]/)[1].split(',').length;
            assert.equal(await chips.count(), subjects + 2);
            for (const h of await chips.evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height))) assert.ok(h >= 44);
            const ids = () => rail.locator('ol > li [data-testid="game-tile"] a').evaluateAll((els) => els.map((e) => e.getAttribute('href')));
            const all = await ids();
            assert.ok(all.length >= 20, `${at}: ${all.length} games`);
            await rail.getByRole('button', { name: 'Hoá học' }).click();
            assert.deepEqual(await ids(), ['/play/g9k-molecule-lab', '/play/g9k-carbon-chain']);
            assert.equal(await rail.locator('h2 a').getAttribute('href'), '/games/education/chemistry');
            await rail.getByRole('button', { name: 'Sức khoẻ' }).click();
            await rail.getByText('không phải lời khuyên y tế').waitFor();
            await rail.getByRole('button', { name: 'Tất cả' }).click();
            assert.deepEqual(await ids(), all);
            assert.ok((await sideways(page)) <= 1, `${at}: scrolls sideways`);
        }
        await open(page, '/games/education/health');
        assert.equal(await page.locator('h1').innerText(), 'Game giáo dục: Sức khoẻ');
        assert.equal(await page.locator('main section ul.grid > li').count(), readFileSync('src/data/education.ts', 'utf8').match(/health: \[([^\]]+)\]/)[1].split(',').length);
        assert.match(await (await fetch(`${BASE}/games/education/nothing`)).text(), /noindex/);
        assert.deepEqual(real(errors), []);
        await context.close();
    } finally {
        await browser.close();
    }
});

test('1440: the learning games stand in the side column of the game page', async () => {
    const browser = await launch(ENGINES[0]);
    try {
        const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, locale: 'vi-VN' });
        await page.route('**/api/auth/session', (r) => r.fulfill({ contentType: 'application/json', body: 'null' }));
        // Nothing from outside, and no wait for a quiet network: the game in the frame keeps loading.
        await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (r) => r.abort());
        await page.goto(`${BASE}${GAME}`, { waitUntil: 'load' });
        await shown(page, 'education-games').waitFor();
        const edu = shown(page, 'education-games');
        assert.equal(await edu.count(), 1);
        const [box, like] = [await edu.boundingBox(), await moreLike(page).boundingBox()];
        assert.ok(box.x >= like.x + like.width, 'beside "Game giống thế này", on the right');
        assert.ok(box.width < 400);
        assert.ok((await sideways(page)) <= 1);
    } finally {
        await browser.close();
    }
});
