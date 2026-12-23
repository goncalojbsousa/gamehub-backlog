// Doc 80 · Games that suit this device, on an emulated light, strong and iPhone-like device.
// Light: light games lead /games and the home shelves, some say "Chạy mượt trên máy bạn", nothing
// is missing, and no card moves after the first paint. Others: the server's page, untouched.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { BASE, ENGINES, PHONES, launch, phonePage } from './helpers.mjs';
import { uncaught } from './lib/nav-cut.mjs';

const LABEL = 'Chạy mượt trên máy bạn';
const LIST = '/games?category=puzzle';
const DEVICES = {
    light: { memory: 2, cores: 4 },
    strong: { memory: 8, cores: 8 },
    iphone: { memory: undefined, cores: 2 },
};

let browser;
before(async () => {
    browser = await launch(ENGINES[0]);
});
after(async () => {
    await browser?.close();
});

async function visit(url, device, { consent, slowJs } = {}) {
    const { page, context, errors } = await phonePage(browser, PHONES[1]);
    await page.addInitScript(
        ([{ memory, cores }, consent]) => {
            Object.defineProperty(Navigator.prototype, 'deviceMemory', { configurable: true, get: () => memory });
            Object.defineProperty(Navigator.prototype, 'hardwareConcurrency', { configurable: true, get: () => cores });
            if (consent) localStorage.setItem('g9k.clarity.consent', JSON.stringify({ v: 1, choice: 'yes', at: Date.now() }));
            // The order players see (by position), at the first frame the grid exists and later.
            window.__seen = () =>
                [...document.querySelectorAll('ul.grid > li')]
                    .filter((li) => li.getBoundingClientRect().width > 0)
                    .map((li) => ({ r: li.getBoundingClientRect(), id: li.querySelector('a[href*="/play/"]')?.getAttribute('href') }))
                    .sort((a, b) => a.r.top - b.r.top || a.r.left - b.r.left)
                    .map((x) => x.id);
            // Next streams the page into a hidden box first: only cards with a size count.
            const look = () => {
                const seen = window.__seen();
                if (seen.length) window.__first = seen;
                else requestAnimationFrame(look);
            };
            look();
        },
        [DEVICES[device], consent],
    );
    // JavaScript comes late, as on a phone network: an order that waited for it would show as cards moving.
    if (slowJs) await page.route('**/_next/static/chunks/**', (r) => setTimeout(() => void r.continue().catch(() => {}), 1200));
    const sent = [];
    page.on('request', (r) => sent.push(`${r.url()} ${r.postData() ?? ''}`));
    await page.goto(BASE + url, { waitUntil: 'load', timeout: 45_000 });
    await page.waitForTimeout(2500);
    return { page, context, errors, sent };
}

const inDom = (page) => page.locator('ul.grid > li a[tabindex="-1"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
const fits = (page) => page.locator('ul.grid > li').evaluateAll((ls) => ls.map((l) => l.getAttribute('data-fit')));

test('/games on a light device: light games first, from the first paint, none missing', async () => {
    const strong = await visit(LIST, 'strong');
    const server = await inDom(strong.page);
    await strong.context.close();
    const { page, context, errors, sent } = await visit(LIST, 'light', { slowJs: true });
    const dom = await inDom(page);
    const fit = await fits(page);
    const light = fit.filter(Boolean).length;
    assert.ok(light >= 2, 'the list has light games');
    assert.ok(fit.slice(0, light).every(Boolean), 'light games lead');
    assert.notDeepEqual(dom, server);
    assert.deepEqual([...dom].sort(), [...server].sort(), 'no game is hidden');
    const { first, now } = await page.evaluate(() => ({ first: window.__first, now: window.__seen() }));
    assert.deepEqual(first, now, 'no card moved after the first paint');
    assert.deepEqual(now, dom, 'Tab follows what is seen');
    const labels = page.getByText(LABEL);
    assert.ok((await labels.count()) > 0);
    // Inside its cover, and not over the age mark.
    const box = await labels.first().evaluate((el) => {
        const a = el.getBoundingClientRect();
        const b = el.parentElement.getBoundingClientRect();
        return a.left >= b.left && a.right <= b.right && a.top >= b.top && a.bottom <= b.bottom;
    });
    assert.ok(box);
    assert.deepEqual(uncaught(errors), []);
    assert.deepEqual(sent.filter((s) => /deviceMemory|hardwareConcurrency|"tier"|data-fit/i.test(s)), [], 'nothing about the device is sent');
    await context.close();
});

test('/games?sort=new keeps the order the player asked for', async () => {
    const order = [];
    for (const device of ['strong', 'light']) {
        const { page, context } = await visit(`${LIST}&sort=new`, device);
        order.push(await inDom(page));
        await context.close();
    }
    assert.deepEqual(order[1], order[0]);
});

for (const [name, device, options] of [['strong device', 'strong', {}], ['iPhone (no deviceMemory)', 'iphone', {}], ['light device whose player agreed to Clarity', 'light', { consent: true }]]) {
    test(`${name}: no label, the server's order`, async () => {
        const html = await (await fetch(BASE + LIST)).text();
        const server = [...html.matchAll(/<a[^>]*tabindex="-1"[^>]*>/gi)].map((m) => /href="([^"]+)"/.exec(m[0])[1]).filter((h) => h.startsWith('/play/'));
        const { page, context } = await visit(LIST, device, options);
        assert.deepEqual(await inDom(page), server);
        assert.equal(await page.getByText(LABEL).count(), 0);
        assert.equal(await page.locator('html[data-fit]').count(), 0);
        await context.close();
        const home = await visit('/', device, options);
        assert.equal(await home.page.getByText(LABEL).count(), 0);
        await home.context.close();
    });
}

test('home on a light device: the need shelves open on light games, no game leaves its shelf', async () => {
    const read = (page) =>
        page.evaluate(() =>
            Object.fromEntries(
                [...document.querySelectorAll('section[aria-labelledby^="rail-"]')].map((s) => [
                    s.getAttribute('aria-labelledby').slice(5),
                    [...s.querySelectorAll('li')].map((l) => ({ id: l.querySelector('a').getAttribute('href'), label: Boolean(l.querySelector('[data-testid="fit-label"]')) })),
                ]),
            ),
        );
    const strong = await visit('/', 'strong');
    const a = await read(strong.page);
    await strong.context.close();
    const { page, context, errors } = await visit('/', 'light');
    const b = await read(page);
    await context.close();
    // "Giải trí 5 phút" holds two measured games (the catalogue has no load data in this build).
    assert.ok(b.quick.slice(0, 2).every((g) => g.label), `quick opens on ${b.quick.slice(0, 2).map((g) => g.id)}`);
    assert.ok(b.brain[0].label, `brain opens on ${b.brain[0].id}`);
    assert.equal(Object.values(a).flat().filter((g) => g.label).length, 0);
    for (const rail of Object.keys(a)) {
        const here = new Set(b[rail].map((g) => g.id));
        assert.deepEqual(a[rail].map((g) => g.id).filter((id) => !here.has(id)), [], rail);
    }
    assert.deepEqual(b.top10.map((g) => g.id), a.top10.map((g) => g.id), 'the ranked rail keeps its ranks');
    assert.deepEqual(uncaught(errors), []);
});
