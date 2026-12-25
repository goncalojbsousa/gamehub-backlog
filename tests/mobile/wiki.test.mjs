// Wiki Game9K (docs/nghiep-vu/117-wiki-game9k.md) on phones and a laptop: one column with the facts folded, search
// that loads its list only when used, a page that leads into its game, nothing scrolls sideways.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ENGINES, PHONES, launch, open, phonePage } from './helpers.mjs';
import { uncaught } from './lib/nav-cut.mjs';

const GAME_PAGE = '/wiki/games/g9k-time-train';
const GAME = '/play/g9k-time-train';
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
                    // Visible ones: on a busy machine React may keep the server's hidden copy of any page for a moment (app/[lang]/loading.tsx).
                    assert.equal(await page.locator('h1:visible').count(), 1, at);
                    assert.ok((await sideways(page)) <= 1, `${phone.name}: ${at} scrolls sideways`);
                    assert.deepEqual(await small(page), [], `${phone.name}: ${at} targets`);
                }
                // The library: each section is one row of books that scrolls inside its own box.
                await open(page, '/wiki');
                assert.equal(await page.getByTestId('wiki-section').count(), 8);
                for (const shelf of await page.getByTestId('wiki-shelf').all()) {
                    const rows = await shelf.locator('li').evaluateAll((els) => new Set(els.map((e) => Math.round(e.getBoundingClientRect().top))).size);
                    assert.equal(rows, 1, `${phone.name}: one row of books`);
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

for (const engine of ENGINES) {
    test(`${engine}: an underlined word opens "Chip giải thích" as a sheet, without a request, and closes again`, async () => {
        const browser = await launch(engine);
        try {
            const { page, context, errors } = await phonePage(browser, PHONES[0]);
            // The texts change: the first of these pages that names a word of the glossary will do.
            const word = page.locator('article [data-wiki-term]').first();
            for (const at of ['/wiki/life/photosynthesis', '/wiki/space/moon', '/wiki/chemistry/water-molecule']) {
                await open(page, at);
                if (await word.count()) break;
            }
            await word.scrollIntoViewIfNeeded();
            await page.waitForTimeout(500);
            const calls = [];
            page.on('request', (r) => {
                if (['fetch', 'xhr'].includes(r.resourceType()) && !/player\/|_rsc=/.test(r.url())) calls.push(r.url());
            });
            const at = page.url();
            await word.click();
            const card = page.getByTestId('wiki-term-card');
            await card.waitFor();
            await page.waitForTimeout(300);
            const [box, view] = [await card.boundingBox(), await page.evaluate(() => [window.innerWidth, window.innerHeight])];
            assert.ok(Math.abs(box.y + box.height - view[1]) <= 1 && Math.abs(box.width - view[0]) <= 1, 'a sheet at the bottom, as wide as the screen');
            assert.match(await card.getByRole('link').getAttribute('href'), /^\/wiki\/glossary\//);
            assert.equal(page.url(), at, 'the page stays');
            assert.deepEqual(calls, []);
            const close = await card.getByRole('button').boundingBox();
            assert.ok(close.width >= 44 && close.height >= 44);
            await card.getByRole('button').click();
            await card.waitFor({ state: 'detached' });
            await word.click();
            await page.keyboard.press('Escape');
            await card.waitFor({ state: 'detached' });
            assert.ok((await sideways(page)) <= 1);
            assert.deepEqual(real(errors), []);
            await context.close();
        } finally {
            await browser.close();
        }
    });

    test(`${engine}: "Đọc trên Wiki" stands under the game, never over it, and is out of sight in fullscreen`, async () => {
        const browser = await launch(engine);
        try {
            const { page, context } = await phonePage(browser, PHONES[0]);
            await open(page, GAME);
            const link = page.getByTestId('game-wiki');
            assert.equal(await link.getAttribute('href'), GAME_PAGE);
            const stage = page.getByTestId('game-stage');
            const [a, b] = [await link.boundingBox(), await stage.boundingBox()];
            assert.ok(a.height >= 43.5 && a.y >= b.y + b.height, 'under the game');
            assert.equal(await stage.getByTestId('game-wiki').count(), 0, 'not inside the frame');
            await page.getByTestId('fullscreen').click();
            await page.waitForTimeout(400);
            const covered = await link.evaluate((el) => {
                const r = el.getBoundingClientRect();
                const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
                return !top || !(top === el || el.contains(top));
            });
            assert.ok(covered, 'only the game in fullscreen');
            await context.close();
        } finally {
            await browser.close();
        }
    });
}

for (const engine of ENGINES) {
    test(`${engine}: "Chip đố bạn" waits for a tap, lets the reader try again and ends without a grade`, async () => {
        const browser = await launch(engine);
        try {
            const { page, context, errors } = await phonePage(browser, PHONES[0]);
            await open(page, '/wiki/world/eighteen-generations');
            const quiz = page.getByTestId('wiki-quiz');
            assert.equal(await quiz.locator('li').count(), 0, 'nothing asked before the tap');
            await quiz.getByRole('button', { name: 'Bắt đầu' }).click();
            const total = 10;
            for (let n = 1; n <= total; n++) {
                await quiz.getByText(`Câu ${n} trên ${total}`).waitFor();
                const next = quiz.getByRole('button', { name: n < total ? 'Câu tiếp theo' : 'Xong' });
                for (const option of await quiz.locator('li button').all()) {
                    assert.ok((await option.boundingBox()).height >= 44);
                    await option.click();
                    if (await next.count()) break;
                }
                assert.match(await quiz.getByRole('status').textContent(), /^Đúng rồi!/);
                assert.ok((await sideways(page)) <= 1);
                await next.click();
            }
            assert.match(await quiz.textContent(), /Bạn đã đi hết các câu!/);
            // The first option is right in three of the ten, so seven come back for another look.
            assert.equal(await quiz.locator('li').count(), 7);
            await quiz.getByRole('button', { name: 'Chơi lại' }).click();
            await quiz.getByText(`Câu 1 trên ${total}`).waitFor();
            assert.deepEqual(real(errors), []);
            await context.close();
        } finally {
            await browser.close();
        }
    });
}

test('laptop: the facts stand open in the side column; "Trang ngẫu nhiên" opens a wiki page', async () => {
    const browser = await launch(ENGINES[0]);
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
