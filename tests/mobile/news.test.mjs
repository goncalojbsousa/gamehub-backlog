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
            await page.route('**/api/player/me', noProgress); // the route added last wins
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

/**
 * No numbers for this player, as when the database is away. A made-up `{}` is an answer the server never gives:
 * from 19:00 in Vietnam the daily reminder reads today's play from it.
 */
const noProgress = (r) => r.fulfill({ status: 503, contentType: 'application/json', body: '{}' });

/** A guest's page with the share API answered, the clipboard and the system share sheet recorded. */
async function sharePage(browser, phone, at) {
    const { page, context, errors } = await phonePage(browser, phone);
    const links = [];
    await page.addInitScript(() => {
        window.__copied = [];
        window.__shared = [];
        // Events are counted in the page: on CI a route never saw their request in Playwright's WebKit, though WebKitGTK sends it.
        window.__events = [];
        window.__calls = [];
        const real = window.fetch.bind(window);
        window.fetch = async (to, init) => {
            if (String(to).includes('/api/player/')) window.__calls.push(String(to));
            if (String(to) !== '/api/player/sync') return real(to, init);
            const got = JSON.parse(init.body).events;
            window.__events.push(...got);
            return new Response(JSON.stringify({ accepted: got.map((e) => e.clientEventId), rejected: [] }), { headers: { 'Content-Type': 'application/json' } });
        };
        // A real phone is a touch screen; WebKit on Linux does not say so, and the page would take the computer's way.
        Object.defineProperty(navigator, 'maxTouchPoints', { configurable: true, value: 5 });
        const media = window.matchMedia.bind(window);
        window.matchMedia = (q) => (q === '(pointer: coarse)' ? media('all') : media(q));
        Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t) => void window.__copied.push(t) } });
        // Before a new tab the words are copied by selection: Chrome refuses writeText once the page lost focus.
        document.execCommand = (what) => what === 'copy' && !window.__opening && Boolean(window.__copied.push(document.activeElement.value));
        Object.defineProperty(navigator, 'share', { configurable: true, value: async (d) => void window.__shared.push(d) });
        window.open = () => ((window.__opening = true), setTimeout(() => (window.__opening = false), 50), { location: { set href(to) { window.__opened = to; } }, close() {} });
    });
    await page.route('**/api/player/**', (r) => r.fulfill({ json: {} }));
    await page.route('**/api/player/me', noProgress);
    await page.route('**/api/share', (r) => {
        links.push(r.request().postDataJSON());
        return r.fulfill({ status: 201, contentType: 'application/json', body: '{}' });
    });
    await open(page, at);
    return { page, context, errors, links, linkOf: (channel) => `${BASE}/s/${links.filter((x) => x.channel === channel).at(-1)?.code}` };
}

test('the evening reminder: no crash and no banner when the player answer has no `today`', async () => {
    const browser = await launch(ENGINES[0]);
    try {
        const { page, context, errors } = await phonePage(browser, PHONES[1]);
        await page.clock.setSystemTime(new Date('2026-12-23T20:00:00+07:00'));
        await page.route('**/api/player/**', (r) => r.fulfill({ json: {} }));
        // Answered in the page, as in sharePage. The page asks once its waiting events are sent, or after 3 seconds.
        await page.addInitScript(() => {
            const real = window.fetch.bind(window);
            window.fetch = async (to, init) => {
                if (String(to) !== '/api/player/me') return real(to, init);
                window.__asked = true;
                return new Response('{}', { headers: { 'Content-Type': 'application/json' } });
            };
        });
        await open(page, HEART);
        await page.waitForFunction(() => window.__asked, null, { timeout: 20_000 });
        await page.waitForTimeout(1500); // time to draw the answer
        assert.equal(await page.locator('h1').count(), 1, 'the article still stands');
        assert.equal(await page.locator('[data-corner-busy]').count(), 0, 'no banner');
        assert.deepEqual(real(errors), []);
        await context.close();
    } finally {
        await browser.close();
    }
});

const HEART = '/news/heart-beat-guide';
for (const engine of ENGINES) {
    test(`${engine}: ready-made introductions: seven to pick from, copied with the link of their channel, remembered`, async () => {
        const browser = await launch(engine);
        try {
            for (const phone of [PHONES[0], PHONES[1]]) {
                const { page, context, errors, linkOf } = await sharePage(browser, phone, HEART);
                await page.locator('[data-share=intros]').first().click();
                const sheet = page.getByRole('dialog');
                const intros = sheet.getByTestId('share-intros');
                await intros.waitFor();
                assert.equal(await intros.locator('[data-intro]').count(), 7);
                const preview = intros.getByTestId('intro-preview');
                assert.equal(await preview.count(), 1, 'one preview at a time');
                assert.match(await preview.innerText(), /^Chip đang kể: Bạn đặt tay lên ngực xem/, 'the first one is picked');
                assert.ok(await sheet.evaluate((el) => el.scrollWidth <= el.clientWidth), `${phone.name}: the sheet scrolls sideways`);
                for (const b of await intros.locator('button').all()) assert.ok((await b.boundingBox()).height >= 43.5, `${phone.name}: thumb-sized`);

                await intros.locator('[data-intro="2"] button').click();
                await intros.locator('[data-share=intro-copy]').click();
                await sheet.getByRole('status').waitFor();
                const words = 'Bạn giữ nhịp tim được bao lâu khi đá bóng? Mình vừa đọc mẹo của Chip, bạn thử xem sao:';
                assert.deepEqual(await page.evaluate(() => window.__copied), [`${words} ${linkOf('copy')}`]);

                // Facebook takes the address alone; the words wait on the clipboard, with Facebook's own link.
                await sheet.getByRole('button', { name: 'Facebook' }).click();
                await sheet.getByText('Dán vào Facebook nhé').waitFor();
                assert.equal(await page.evaluate(() => window.__copied.at(-1)), `${words} ${linkOf('facebook')}`);
                assert.equal(await page.evaluate(() => window.__opened), `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(linkOf('facebook'))}`);
                // Zalo on a phone is in the system sheet: again the link alone.
                await sheet.getByRole('button', { name: 'Zalo', exact: true }).click();
                await sheet.getByText('Dán vào Zalo nhé').waitFor();
                assert.equal(await page.evaluate(() => window.__copied.at(-1)), `${words} ${linkOf('zalo')}`);
                assert.deepEqual(Object.keys(await page.evaluate(() => window.__shared.at(-1))).sort(), ['title', 'url']);
                // The phone's own share button sends the words along.
                await sheet.getByRole('button', { name: 'Khác…' }).click();
                await page.waitForFunction(() => window.__shared.length === 2);
                const shared = await page.evaluate(() => window.__shared.at(-1));
                assert.deepEqual([shared.text, shared.url], [words, linkOf('native')]);
                // "Sao chép link" is still the short message.
                await sheet.getByRole('button', { name: 'Sao chép link' }).click();
                await sheet.getByText('Đã sao chép link.', { exact: true }).waitFor();
                assert.doesNotMatch(await page.evaluate(() => window.__copied.at(-1)), /Mình vừa đọc/);

                // Events leave together a few seconds after the last one, later on a slow machine: wait for that last one.
                await page.waitForFunction(() => window.__events.filter((e) => e.name === 'share_click').length >= 5, null, { timeout: 20_000 }).catch(() => undefined);
                const { events, calls } = await page.evaluate(() => ({ events: window.__events, calls: window.__calls }));
                assert.equal(events.filter((e) => e.name === 'share_click').length, 5, `events sent; calls: ${calls.join(' ')}; page errors: ${errors.join(' | ')}`);
                const named = (name) => events.filter((e) => e.name === name).map((e) => e.props);
                assert.deepEqual(named('share_template_select').map((x) => [x.template, x.article]), [[2, 'heart-beat-guide']]);
                assert.deepEqual(named('share_template_copy').map((x) => [x.template, x.article, x.channel]), ['copy', 'facebook', 'zalo'].map((c) => [2, 'heart-beat-guide', c]));

                await page.reload({ waitUntil: 'networkidle' });
                await page.locator('[data-share=intros]').first().click();
                assert.equal(await sheet.locator('[data-intro="2"] button').first().getAttribute('aria-expanded'), 'true', 'remembered');
                assert.deepEqual(real(errors), []);
                await context.close();
            }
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
