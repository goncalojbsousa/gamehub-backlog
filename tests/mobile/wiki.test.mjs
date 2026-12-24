// Wiki Game9K (docs/nghiep-vu/117-wiki-game9k.md) on phones and a laptop: one column with the facts folded, search
// that loads its list only when used, a page that leads into its game, nothing scrolls sideways.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ENGINES, PHONES, launch, open, phonePage } from './helpers.mjs';
import { uncaught } from './lib/nav-cut.mjs';

const GAME_PAGE = '/wiki/games/g9k-time-train';
const real = (errors) => uncaught(errors, { api: /player\/(register|sync)/ });
const sideways = (page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
/** Links inside a sentence are as tall as their line, as everywhere on the web. */
const small = (page) =>
    page.evaluate(() =>
        [...document.querySelectorAll('main a, main button, main input, main summary')]
            .filter((el) => !el.closest('footer, [data-testid=site-bar], [data-testid=news-strip], p, article li') && el.getClientRects().length)
            .map((el) => ({ text: (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 40), h: el.getBoundingClientRect().height }))
            .filter((x) => x.h > 0 && x.h < 43.5),
    );

for (const engine of ENGINES) {
    test(`${engine}: the wiki fits the phone, its facts fold and its game is one tap away`, async () => {
        const browser = await launch(engine);
        try {
            for (const phone of PHONES) {
                const { page, context, errors } = await phonePage(browser, phone);
                for (const at of ['/wiki', '/wiki/space', GAME_PAGE, '/en/wiki/space/moon']) {
                    assert.equal((await open(page, at))?.status(), 200, at);
                    assert.equal(await page.locator('h1').count(), 1, at);
                    assert.ok((await sideways(page)) <= 1, `${phone.name}: ${at} scrolls sideways`);
                    assert.deepEqual(await small(page), [], `${phone.name}: ${at} targets`);
                }
                await open(page, GAME_PAGE);
                const play = page.locator('main article [data-wiki-play]').first();
                assert.equal(await play.getAttribute('href'), '/play/g9k-time-train');
                const box = await play.boundingBox();
                assert.ok(box.y + box.height <= (await page.evaluate(() => window.innerHeight)), `${phone.name}: "Chơi ngay" on the first screen`);
                const fold = page.getByTestId('wiki-info-fold');
                assert.equal(await fold.locator('dl').isVisible(), false, 'folded at first');
                await fold.locator('summary').click();
                assert.equal(await fold.locator('dl').isVisible(), true);
                assert.equal(await page.getByTestId('wiki-info').isVisible(), false, 'the side column copy is for laptops');
                assert.deepEqual(real(errors), [], `${phone.name}: page errors`);
                await context.close();
            }
        } finally {
            await browser.close();
        }
    });

    test(`${engine}: search loads its list when used and finds a page typed without accents`, async () => {
        const browser = await launch(engine);
        try {
            const { page, context, errors } = await phonePage(browser, PHONES[0]);
            const lists = [];
            page.on('request', (r) => {
                if (r.url().includes('/api/wiki/')) lists.push(r.url());
            });
            await open(page, '/wiki');
            assert.deepEqual(lists, [], 'the list waits for the reader');
            const field = page.locator('main input[type=search]');
            await field.fill('mat trang');
            const first = page.getByTestId('wiki-results').locator('a').first();
            await first.waitFor();
            assert.equal(await first.getAttribute('href'), '/wiki/space/moon');
            assert.equal(lists.length, 1);
            assert.ok((await sideways(page)) <= 1);
            await first.click();
            await page.waitForURL('**/wiki/space/moon');
            assert.deepEqual(real(errors), []);
            await context.close();
        } finally {
            await browser.close();
        }
    });
}

test('laptop: the facts stand open in the side column; "Trang ngẫu nhiên" opens a wiki page', async () => {
    const browser = await launch('chromium');
    try {
        const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'vi-VN' });
        const page = await context.newPage();
        await open(page, GAME_PAGE);
        assert.equal(await page.getByTestId('wiki-info').isVisible(), true);
        assert.equal(await page.getByTestId('wiki-info-fold').isVisible(), false);
        await open(page, '/wiki/random');
        assert.match(new URL(page.url()).pathname, /^\/wiki\/[a-z]+\/[a-z0-9-]+$/);
        await context.close();
    } finally {
        await browser.close();
    }
});
