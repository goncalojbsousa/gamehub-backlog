// Tin của Chip (docs/nghiep-vu/94-tin-cua-chip.md) on phones and a laptop: "Chơi ngay" on the first screen
// leads to the game, the share buttons make a counted link and need no outside script, the sheet loads only
// when asked for, nothing scrolls sideways. With NEWS_SHOTS=<dir> it saves the screenshots for review.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { BASE, ENGINES, PHONES, launch, open, phonePage } from './helpers.mjs';

const SHOTS = process.env.NEWS_SHOTS || '';
const ARTICLE = '/news/leaf-cell-guide';
const GAME = '/play/g9k-leaf-cell';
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
                assert.ok((await page.locator('main [data-news-play]').count()) >= 13, 'a play button on every card');
                // One column: every card starts at the same left edge.
                const lefts = await page.locator('main section article').evaluateAll((els) => [...new Set(els.map((e) => Math.round(e.getBoundingClientRect().left)))]);
                assert.equal(lefts.length, 1, `${phone.name}: one column`);

                assert.equal((await open(page, ARTICLE))?.status(), 200);
                assert.equal(await page.locator('h1').count(), 1);
                assert.ok((await sideways(page)) <= 1, `${phone.name}: the article scrolls sideways`);
                assert.deepEqual(await small(page), [], `${phone.name}: article targets`);
                const plays = page.locator(`main article a[data-news-play][href="${GAME}"]`);
                assert.equal(await plays.count(), 2, 'play at the top and at the end');
                const box = await plays.first().boundingBox();
                assert.ok(box.y + box.height <= (await page.evaluate(() => window.innerHeight)), `${phone.name}: "Chơi ngay" on the first screen (${Math.round(box.y + box.height)}px)`);
                assert.deepEqual(errors, [], `${phone.name}: page errors`);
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
            // Both links (the tap and the sheet's QR code) name the game and the article (no. 2).
            assert.deepEqual(sent.map((x) => x.channel).sort(), ['copy', 'qr']);
            for (const x of sent) assert.deepEqual([x.kind, x.gameSlug, x.score], ['GAME', 'g9k-leaf-cell', 2]);
            assert.ok((await sideways(page)) <= 1);
            await page.keyboard.press('Escape');
            await sheet.waitFor({ state: 'detached' });
            assert.deepEqual(outside, [], 'no outside script');
            assert.deepEqual(errors, []);
            await context.close();
        } finally {
            await browser.close();
        }
    });
}

test('link previews: title, summary and a 1200×630 picture; the ten other languages point at the English article', async () => {
    const head = async (p) => (await fetch(`${BASE}${p}`)).text();
    const vi = await head(ARTICLE);
    assert.match(vi, /<meta property="og:image" content="[^"]*\/news\/share\/leaf-cell-guide-vi\.jpg"/);
    assert.match(vi, /<meta property="og:image:width" content="1200"/);
    assert.match(vi, /<meta property="og:title" content="Chip Thăm Tế Bào Lá/);
    assert.match(vi, /<meta name="twitter:card" content="summary_large_image"/);
    assert.equal((vi.match(/<link rel="alternate" hrefLang=/gi) ?? []).length, 3);
    const ja = await head(`/ja${ARTICLE}`);
    assert.match(ja, /<link rel="canonical" href="[^"]*\/en\/news\/leaf-cell-guide"/);
    // Unknown slugs answer like the other [slug] pages: the not-found page, kept out of the index.
    assert.match(await head('/news/no-such-article'), /<meta name="robots" content="noindex/);
    assert.equal((await fetch(`${BASE}/news/share/leaf-cell-guide-vi.jpg`)).headers.get('content-type'), 'image/jpeg');
});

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
        const story = await page.locator('main article').first().boundingBox();
        assert.ok(Math.abs(aside.height - story.height) < 450, `columns end together (${Math.round(aside.height)} and ${Math.round(story.height)}px)`);
        assert.ok((await sideways(page)) <= 1);
        if (SHOTS) {
            fs.mkdirSync(SHOTS, { recursive: true });
            for (const [w, h] of [[390, 844], [1440, 900]]) {
                const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: w < 600, hasTouch: w < 600, locale: 'vi-VN' });
                const p = await ctx.newPage();
                await p.route('**/api/auth/session', (r) => r.fulfill({ contentType: 'application/json', body: 'null' }));
                for (const [name, at] of [['list', '/news'], ['article', ARTICLE]]) {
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
