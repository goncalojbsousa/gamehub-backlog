// The four promises under the first games of the home page: all four in view, none wider than the screen, thumb-sized,
// in place from the first HTML, and each opens its reason on /about.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { BASE, ENGINES, PHONES, launch, phonePage } from './helpers.mjs';

for (const engine of ENGINES) {
    let browser;
    before(async () => { browser = await launch(engine); });
    after(async () => { await browser?.close(); });

    const open = async (size) => {
        if (size !== 'laptop') return phonePage(browser, PHONES.find((p) => p.name === size));
        const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, locale: 'vi-VN' });
        return { context, page: await context.newPage() };
    };

    // Russian and French have the longest words; Arabic runs right to left.
    for (const [size, route] of [['iPhone SE', '/'], ['iPhone SE', '/ru'], ['iPhone SE', '/fr'], ['iPhone 13', '/'], ['iPhone 13', '/ar'], ['laptop', '/'], ['laptop', '/ru']]) {
        test(`${engine}: four promises fit (${size}, ${route})`, async () => {
            const { page, context } = await open(size);
            try {
                await page.goto(`${BASE}${route}`, { waitUntil: 'load' });
                const row = page.getByTestId('home-trust-row');
                // The page is swapped in from a hidden copy while it streams: wait until one strip is left.
                await page.waitForFunction(() => document.querySelectorAll('[data-testid="home-trust-row"]').length === 1);
                await row.waitFor();
                const boxes = await row.locator('a').evaluateAll((links) => links.map((a) => {
                    const r = a.getBoundingClientRect();
                    return { left: r.left, right: r.right, top: Math.round(r.top), height: r.height, cut: a.scrollWidth > a.clientWidth + 1 };
                }));
                assert.equal(boxes.length, 4);
                const width = page.viewportSize().width;
                for (const b of boxes) {
                    assert.ok(b.height >= 44, `height ${b.height}`);
                    assert.ok(b.left >= 0 && b.right <= width, `outside the screen: ${JSON.stringify(b)}`);
                    assert.ok(!b.cut, 'words cut off');
                }
                assert.equal(new Set(boxes.map((b) => b.top)).size, size === 'laptop' ? 1 : 2, 'rows');
                assert.ok((await row.boundingBox()).height <= (size === 'laptop' ? 60 : 140), 'the strip stays low: two rows, three lines each at most');
                assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), 'page scrolls sideways');
            } finally {
                await context.close();
            }
        });
    }

    test(`${engine}: the strip is in the first HTML and its links open a real reason`, async () => {
        const html = await (await fetch(`${BASE}/`)).text();
        const row = html.match(/<ul data-testid="home-trust-row"[\s\S]*?<\/ul>/)?.[0] ?? '';
        const anchors = [...row.matchAll(/href="\/about#([a-z-]+)"/g)].map((m) => m[1]);
        assert.equal(anchors.length, 4);
        const about = await (await fetch(`${BASE}/about`)).text();
        for (const id of anchors) assert.ok(about.includes(`id="${id}"`), id);

        const { page, context } = await open('iPhone 13');
        try {
            await page.goto(`${BASE}/`, { waitUntil: 'load' });
            await page.getByTestId('home-trust-row').locator('a').nth(1).click();
            await page.waitForURL('**/about#no-gambling');
            await page.waitForFunction(() => {
                const r = document.getElementById('no-gambling')?.getBoundingClientRect();
                return r && r.top >= 0 && r.top < window.innerHeight / 2;
            });
        } finally {
            await context.close();
        }
    });
}
