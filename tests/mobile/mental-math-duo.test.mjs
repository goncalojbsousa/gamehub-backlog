// Tính nhẩm 60 giây, two people on one device (docs/nghiep-vu/97b-mental-math-two-players.md): halves face each other upright and
// sit side by side on wide screens, two fingers at once both count, the keyboard is split, nothing ends as a scored round.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { BASE, ENGINES, launch } from './helpers.mjs';

const SIZES = [
    { name: 'phone', viewport: { width: 390, height: 844 }, touch: true, cls: 'facing' },
    { name: 'small phone', viewport: { width: 320, height: 568 }, touch: true, cls: 'facing' },
    // A device whose own font is wider than ours: every line of text takes more room.
    // It also stands for an old iPhone, whose Safari has no maxTouchPoints.
    { name: 'small phone with a wide font', viewport: { width: 320, height: 568 }, touch: true, cls: 'facing', wide: true },
    { name: 'play page frame on a phone', viewport: { width: 357, height: 592 }, touch: true, cls: 'facing' },
    { name: 'phone on its side', viewport: { width: 844, height: 390 }, touch: true, cls: 'side' },
    { name: 'tablet', viewport: { width: 820, height: 1180 }, touch: true, cls: 'facing' },
    { name: 'laptop', viewport: { width: 1440, height: 900 }, touch: false, cls: 'side' },
];
/** A cover that needs scrolling, sideways scroll, small buttons, small text, cut text or buttons off the screen. */
async function ok(page, label) {
    await page.waitForTimeout(500);
    assert.deepEqual(await page.evaluate(() => {
        const seen = (e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
        const buttons = [...document.querySelectorAll('button')].filter(seen);
        return {
            scrolls: [...document.querySelectorAll('.cover')].some((c) => seen(c) && c.scrollHeight > c.clientHeight + 1),
            sideways: document.documentElement.scrollWidth > innerWidth + 1,
            small: buttons.filter((b) => b.offsetWidth < 44 || b.offsetHeight < 44).map((b) => b.textContent),
            off: buttons.filter((b) => { const r = b.getBoundingClientRect(); return r.left < 0 || r.top < 0 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1; }).map((b) => b.textContent),
            cut: buttons.filter((b) => b.scrollWidth > b.clientWidth + 1).map((b) => b.textContent),
            tiny: [...document.querySelectorAll('body *')].filter((e) => seen(e) && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 14).map((e) => e.textContent),
        };
    }), { scrolls: false, sideways: false, small: [], off: [], cut: [], tiny: [] }, label);
}
const answer = (page, who) => page.evaluate((w) => String(Function('return ' + document.querySelector(`.p${w} .eq div`).textContent.replace(' =', '').replace('×', '*').replace('÷', '/').replace('−', '-'))()), who);
const score = (page, who) => page.locator(`.half.p${who} .who b`).textContent().then(Number);

describe('Tính nhẩm 60 giây, 2 people', { concurrency: 3 }, () => {
for (const engine of ENGINES) for (const size of SIZES) for (const locale of size.name.startsWith('small phone') ? ['vi-VN', 'en-US'] : ['vi-VN']) test(`${engine}: ${size.name}, ${locale}`, async () => {
    const browser = await launch(engine);
    try {
        const ctx = await browser.newContext({ viewport: size.viewport, hasTouch: size.touch, locale }), page = await ctx.newPage();
        const errors = [], rounds = [], outside = [];
        page.on('pageerror', (e) => errors.push(e.message));
        page.on('request', (r) => { if (!r.url().startsWith(BASE)) outside.push(r.url()); });
        await page.exposeFunction('__round', (x) => rounds.push(x));
        await page.addInitScript(() => addEventListener('DOMContentLoaded', () => {
            const a = G9K.roundStart, b = G9K.roundEnd;
            G9K.roundStart = function () { __round('start'); return a.apply(this, arguments); };
            G9K.roundEnd = function (v) { __round('end:' + v); return b.apply(this, arguments); };
        }));
        if (size.wide) await page.addInitScript(() => Object.defineProperty(Navigator.prototype, 'maxTouchPoints', { get: () => undefined }));
        await page.clock.install();
        await page.goto(BASE + '/g/mental-math.html', { waitUntil: 'load' });
        if (size.wide) await page.addStyleTag({ content: 'body { letter-spacing: .05em; }' });
        assert.equal(await page.locator('.seg [aria-checked=true]').textContent(), locale === 'vi-VN' ? 'Một mình' : 'Solo', 'solo is the default');
        await ok(page, 'start');
        await page.locator('.seg button').nth(1).click();
        await page.locator('.levels section').nth(1).locator('.pick button').nth(3).click();
        await ok(page, 'levels');
        await page.click('.go');
        await page.clock.runFor(2300);
        await ok(page, 'playing');
        assert.ok((await page.locator('.duo').getAttribute('class')).includes(size.cls));

        // The keys of the two halves keep apart, and clear of the full-screen ✕ (52 px, top left).
        const [k1, k2] = [await page.locator('.p1 .keys').boundingBox(), await page.locator('.p2 .keys').boundingBox()];
        const gap = size.cls === 'side' ? k2.x - (k1.x + k1.width) : k2.y - (k1.y + k1.height);
        assert.ok(gap >= 90, `gap ${gap}`);
        assert.ok(k1.x >= 56 || k1.y >= 56, 'clear of ✕');

        if (size.touch && engine === 'chromium') {
            // Two fingers down in the same instant: both digits count.
            const at = async (w) => { const b = await page.locator(`.p${w} .keys button`, { hasText: (await answer(page, w))[0] }).first().boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2, id: w }; };
            const cdp = await ctx.newCDPSession(page);
            await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [await at(1), await at(2)] });
            await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
            for (const w of [1, 2]) assert.notEqual(await page.locator(`.p${w} .eq span`).textContent(), '', `finger of player ${w}`);
        } else {
            for (const [w, row] of [[1, 'Digit'], [2, 'Numpad']]) {
                const other = await score(page, 3 - w);
                for (const d of await answer(page, w)) await page.keyboard.press(row + d);
                assert.equal(await score(page, w), 10);
                assert.equal(await score(page, 3 - w), other, 'the other half did not move');
            }
        }
        // Pause holds the clock.
        await page.locator('.mid button').first().click();
        const left = await page.locator('.mid .t2').textContent();
        await page.clock.runFor(5000);
        assert.equal(await page.locator('.mid .t2').textContent(), left);
        await ok(page, 'paused');
        await page.click('.halt .go');
        await page.clock.runFor(61000);
        await ok(page, 'result');
        assert.equal(await page.locator('.card').count(), 2);
        assert.deepEqual(rounds, ['start'], 'no round end: no score, no record, no daily challenge');

        // Back to one player: that round is scored as before.
        await page.click('.cover .link');
        await page.locator('.seg button').first().click();
        await page.click('.go');
        await page.locator('.answers button').first().waitFor();
        await page.clock.runFor(61000);
        assert.deepEqual(rounds, ['start', 'end:0']);
        await ok(page, 'solo result');
        assert.deepEqual(errors, []);
        assert.deepEqual(outside, []);
    } finally { await browser.close(); }
});
});
