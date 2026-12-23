// Bài Viết từ Chip (docs/nghiep-vu/94-tin-cua-chip.md) on phones and a laptop: "Chơi ngay" on the first screen
// leads to the game, the share buttons make a counted link and need no outside script, the sheet loads only
// when asked for, nothing scrolls sideways. With NEWS_SHOTS=<dir> it saves the screenshots for review.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { BASE, ENGINES, PHONES, launch, open, phonePage } from './helpers.mjs';

const SHOTS = process.env.NEWS_SHOTS || '';
const ARTICLE = '/news/molecule-lab-guide';
const GAME = '/play/g9k-molecule-lab';
/** The article's number, as newsNumber() in src/lib/news/articles.ts. */
const numberOf = (at) => [...at.replace('/news/', '')].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 0x01000193) >>> 0, 0x811c9dc5);
/**
 * WebKit reports a fetch cut short by a page change as a page error "… due to access control checks",
 * though the app catches it; mobile.test.mjs filters the same way. Only the guest's register and sync calls.
 */
const cutByNavigation = /localhost:\d+\/api\/player\/(register|sync) due to access control checks/;
const real = (errors) => errors.filter((e) => !cutByNavigation.test(e));
const sideways = (page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
const small = (page) =>
    page.evaluate(() =>
        [...document.querySelectorAll('main a, main button')]
            .filter((el) => !el.closest('footer, [data-testid=site-bar], article.relative') && el.getClientRects().length)
            .map((el) => ({ text: (el.textContent || '').trim().slice(0, 40), h: el.getBoundingClientRect().height }))
            .filter((x) => x.h > 0 && x.h < 43.5),
    );

for (const engine of ENGINES) {
    test(`${engine}: /news and an article fit the phone and lead straight into the game`, async () => {
        const browser = await launch(engine);
        try {
            for (const phone of PHONES) {
                const { page, context, errors } = await phonePage(browser, phone);
                assert.equal((await open(page, '/news'))?.status(), 200);
                assert.equal(await page.locator('h1').count(), 1);
                assert.ok((await sideways(page)) <= 1, `${phone.name}: /news scrolls sideways`);
                assert.deepEqual(await small(page), [], `${phone.name}: /news targets`);
                assert.ok((await page.locator('main [data-news-play]').count()) >= 3, 'a play button on every card');
                // One column: every card starts at the same left edge.
                const lefts = await page.locator('main section article').evaluateAll((els) => [...new Set(els.map((e) => Math.round(e.getBoundingClientRect().left)))]);
                assert.equal(lefts.length, 1, `${phone.name}: one column`);

                assert.equal((await open(page, ARTICLE))?.status(), 200);
                assert.equal(await page.locator('h1').count(), 1);
                assert.ok((await sideways(page)) <= 1, `${phone.name}: the article scrolls sideways`);
                assert.deepEqual(await small(page), [], `${phone.name}: article targets`);
                const plays = page.locator(`main article a[data-news-play][href="${GAME}"]`);
                assert.equal(await plays.count(), 3, 'play at the top, after the steps and at the end');
                const box = await plays.first().boundingBox();
                assert.ok(box.y + box.height <= (await page.evaluate(() => window.innerHeight)), `${phone.name}: "Chơi ngay" on the first screen (${Math.round(box.y + box.height)}px)`);
                assert.deepEqual(real(errors), [], `${phone.name}: page errors`);
                await context.close();
            }
        } finally {
            await browser.close();
        }
    });

    test(`${engine}: a share button makes a link counted for its channel and this article; the sheet loads on demand`, async () => {
        const browser = await launch(engine);
        try {
            const { page, context, errors } = await phonePage(browser, PHONES[1]);
            const sent = [];
            const outside = [];
            page.on('request', (r) => {
                if (r.resourceType() === 'script' && !r.url().startsWith(BASE)) outside.push(r.url());
            });
            await page.route('**/api/player/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
            // An empty player is no answer the server gives: from 19:00 in Vietnam the daily reminder reads today's play from it
            // and the page would break. No answer at all is what a guest without a connection has.
            await page.route('**/api/player/me', (r) => r.fulfill({ status: 503, contentType: 'application/json', body: '{}' }));
            await page.route('**/api/share', (r) => {
                sent.push(r.request().postDataJSON());
                return r.fulfill({ status: 201, contentType: 'application/json', body: '{}' });
            });
            await open(page, ARTICLE);
            const row = page.getByTestId('news-share').first();
            await row.locator('[data-share=copy]').click();
            await row.getByRole('status').waitFor({ timeout: 10_000 });
            assert.equal(await page.getByRole('dialog').count(), 0);
            await row.locator('[data-share=sheet]').click();
            const sheet = page.getByRole('dialog');
            await sheet.waitFor();
            assert.ok((await sheet.innerText()).includes('Zalo'));
            await page.waitForTimeout(600);
            // Both links (the tap and the sheet's QR code) name the game and the article.
            assert.deepEqual(sent.map((x) => x.channel).sort(), ['copy', 'qr']);
            for (const x of sent) assert.deepEqual([x.kind, x.gameSlug, x.score], ['GAME', 'g9k-molecule-lab', numberOf(ARTICLE)]);
            assert.ok((await sideways(page)) <= 1);
            await page.keyboard.press('Escape');
            await sheet.waitFor({ state: 'detached' });
            assert.deepEqual(outside, [], 'no outside script');
            assert.deepEqual(real(errors), []);
            await context.close();
        } finally {
            await browser.close();
        }
    });
}

test('link previews: title, summary and a 1200×630 picture; the ten other languages point at the English article', async () => {
    const head = async (p) => (await fetch(`${BASE}${p}`)).text();
    const vi = await head(ARTICLE);
    assert.match(vi, /<meta property="og:image" content="[^"]*\/news\/share\/molecule-lab-guide-vi\.jpg"/);
    assert.match(vi, /<meta property="og:image:width" content="1200"/);
    assert.match(vi, /<meta property="og:title" content="Chip Ghép Phân Tử/);
    assert.match(vi, /<meta name="twitter:card" content="summary_large_image"/);
    assert.equal((vi.match(/<link rel="alternate" hrefLang=/gi) ?? []).length, 3);
    const ja = await head(`/ja${ARTICLE}`);
    assert.match(ja, /<link rel="canonical" href="[^"]*\/en\/news\/molecule-lab-guide"/);
    // Unknown slugs answer like the other [slug] pages: the not-found page, kept out of the index.
    assert.match(await head('/news/no-such-article'), /<meta name="robots" content="noindex/);
    assert.equal((await fetch(`${BASE}/news/share/molecule-lab-guide-vi.jpg`)).headers.get('content-type'), 'image/jpeg');
});

for (const engine of ENGINES) {
    test(`${engine}: a game with a guide has Chip pointing at it under the frame; a game without one has nothing`, async () => {
        const browser = await launch(engine);
        try {
            const { page, context, errors } = await phonePage(browser, PHONES[1]);
            await open(page, GAME);
            const invite = page.getByTestId('game-guide');
            assert.equal(await invite.count(), 1);
            const link = invite.getByRole('link', { name: 'Hướng dẫn chơi game này' });
            assert.equal(await link.getAttribute('href'), ARTICLE);
            assert.ok((await link.boundingBox()).height >= 44);
            const frame = await page.locator('iframe').first().boundingBox();
            assert.ok((await invite.boundingBox()).y >= frame.y + frame.height, 'under the game, never over it');
            assert.equal(await invite.evaluate((el) => el.getAnimations({ subtree: true }).length), 0, 'nothing blinks or shakes');
            assert.ok((await sideways(page)) <= 1);
            await open(page, '/play/g9k-memory-match'); // retired: never gets a guide
            assert.equal(await page.getByTestId('game-guide').count(), 0);
            assert.deepEqual(real(errors), []);
            await context.close();
        } finally {
            await browser.close();
        }
    });
}

test('1440: no dead strip beside /news, the article has its side column', async () => {
    const browser = await launch(ENGINES[0]);
    try {
        const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, locale: 'vi-VN' });
        await page.route('**/api/auth/session', (r) => r.fulfill({ contentType: 'application/json', body: 'null' }));
        await page.goto(`${BASE}/news`, { waitUntil: 'networkidle' });
        const cards = await page.locator('main section article').evaluateAll((els) => els.map((e) => e.getBoundingClientRect()).map((r) => [Math.round(r.left), Math.round(r.right)]));
        assert.ok(Math.min(...cards.map((c) => c[0])) <= 40 && Math.max(...cards.map((c) => c[1])) >= 1400, 'cards reach both sides');
        await page.goto(`${BASE}${ARTICLE}`, { waitUntil: 'networkidle' });
        const aside = await page.locator('main aside').boundingBox();
        assert.ok(aside.x > 1000 && aside.x + aside.width >= 1400, 'side column on the right');
        assert.ok((await sideways(page)) <= 1);
        // Few articles stand beside each other in wide cards, many fill six columns: never one narrow column.
        if (SHOTS) {
            fs.mkdirSync(SHOTS, { recursive: true });
            for (const [w, h] of [[390, 844], [1440, 900]]) {
                const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: w < 600, hasTouch: w < 600, locale: 'vi-VN' });
                const p = await ctx.newPage();
                await p.route('**/api/auth/session', (r) => r.fulfill({ contentType: 'application/json', body: 'null' }));
                for (const [name, at] of [['list', '/news'], ['article', ARTICLE], ['play', GAME]]) {
                    await p.goto(`${BASE}${at}`, { waitUntil: 'networkidle' });
                    await p.screenshot({ path: path.join(SHOTS, `${name}-${w}x${h}.png`) });
                    await p.evaluate(async () => {
                        for (let y = 0; y < document.body.scrollHeight; y += 500) {
                            window.scrollTo(0, y);
                            await new Promise((r) => setTimeout(r, 60));
                        }
                        window.scrollTo(0, 0);
                    });
                    await p.waitForTimeout(400);
                    await p.screenshot({ path: path.join(SHOTS, `${name}-full-${w}x${h}.png`), fullPage: true });
                }
                await p.locator('[data-testid=game-guide]').scrollIntoViewIfNeeded();
                await p.screenshot({ path: path.join(SHOTS, `play-guide-${w}x${h}.png`) });
                await p.goto(`${BASE}${ARTICLE}`, { waitUntil: 'networkidle' });
                await p.locator('[data-share=sheet]').first().click();
                await p.getByRole('dialog').waitFor();
                await p.locator('[role=dialog] svg, [role=dialog] canvas').first().waitFor({ timeout: 8000 }).catch(() => {});
                await p.screenshot({ path: path.join(SHOTS, `share-${w}x${h}.png`) });
                await ctx.close();
            }
        }
    } finally {
        await browser.close();
    }
});
