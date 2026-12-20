// K-1 (CLS 0.25 on laptops): a home rail must not change its order after it is
// on the page. For a new visitor (no play on this device) the order the server
// sends is the final one: compare the HTML with the page once it has hydrated
// and read this device's data, on a laptop and on a phone.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { BASE, ENGINES, PHONES, launch, phonePage } from './helpers.mjs';

const railOrder = (html) =>
    Object.fromEntries(
        [...html.matchAll(/<section[^>]*aria-labelledby="rail-([a-z0-9-]+)"[^>]*>([\s\S]*?)<\/section>/g)].map((m) => [
            m[1],
            [...new Set([...m[2].matchAll(/href="\/play\/([^"?#]+)/g)].map((x) => x[1]))],
        ]),
    );

let browser;
before(async () => {
    browser = await launch(ENGINES[0]);
});
after(async () => {
    await browser?.close();
});

for (const size of ['laptop', 'phone']) {
    test(`home rails keep the server's order after hydration (${size})`, async () => {
        const ssr = railOrder(await (await fetch(`${BASE}/`)).text());
        assert.ok(Object.keys(ssr).length >= 4, 'the home page has rails');
        let page;
        let context;
        if (size === 'phone') {
            ({ page, context } = await phonePage(browser, PHONES[1]));
        } else {
            context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, locale: 'vi-VN' });
            page = await context.newPage();
        }
        await page.goto(`${BASE}/`, { waitUntil: 'load' });
        await page.waitForTimeout(3000);
        const dom = railOrder(await page.evaluate(() => [...document.querySelectorAll('section[aria-labelledby^="rail-"]')].map((s) => s.outerHTML).join('')));
        await (context ?? page.context()).close();
        for (const [id, games] of Object.entries(ssr)) {
            if (!dom[id]) continue; // a rail may leave (no games), never reshuffle
            assert.deepEqual(dom[id], games, `rail "${id}" was re-ordered after it was shown`);
        }
    });
}
