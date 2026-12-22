// Doc 70 · /jams/lunar-new-year-2027 on phones and a laptop: one <h1>, no sideways scroll, every
// link and button at least 44px tall on the phone, the Tết don'ts on the page, no jam score before
// the results day, no JavaScript error. With JAM_SHOTS=<dir> it also saves 390×844 and 1440×900
// screenshots (docs/screenshots/game-jam/). The build may run with G9K_JAM_DEMO=play to draw the
// page as during the play window (made-up entries, never on Vercel).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ENGINES, PHONES, launch, open, phonePage } from './helpers.mjs';

const PATH = '/jams/lunar-new-year-2027';
const SHOTS = process.env.JAM_SHOTS || '';
const STATE = process.env.G9K_JAM_DEMO === 'play' ? 'play' : 'before';

for (const engine of ENGINES) {
    test(`${engine}: the jam page fits the phone, targets are thumb-sized`, async () => {
        const browser = await launch(engine);
        try {
            for (const phone of PHONES) {
                const { page, context, errors } = await phonePage(browser, phone);
                const res = await open(page, PATH);
                assert.equal(res?.status(), 200, `${phone.name}: status`);
                assert.equal(await page.locator('h1').count(), 1, `${phone.name}: one h1`);
                const sideways = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
                assert.ok(sideways <= 1, `${phone.name}: ${sideways}px sideways scroll`);
                const small = await page.evaluate(() =>
                    [...document.querySelectorAll('main a, main button, main summary')]
                        .filter((el) => !el.closest('footer, nav') && el.getClientRects().length && !el.closest('[hidden]'))
                        .map((el) => ({ text: (el.textContent || '').trim().slice(0, 40), h: el.getBoundingClientRect().height }))
                        .filter((x) => x.h > 0 && x.h < 43.5),
                );
                assert.deepEqual(small, [], `${phone.name}: targets under 44px`);
                const text = await page.locator('main').innerText();
                assert.ok(/Điểm jam \d/.test(text) === false, 'no jam score before the results day');
                if (STATE === 'before') assert.ok(text.includes('Bầu cua') && text.includes('Gửi game dự jam'), 'rules and studio button');
                else assert.ok(text.includes('Bài dự jam') && text.includes('người chơi'), 'the grid with players');
                assert.deepEqual(errors, [], `${phone.name}: page errors`);
                await context.close();
            }
        } finally {
            await browser.close();
        }
    });
}

test('screenshots of the jam page at 390×844 and 1440×900', { skip: !SHOTS }, async () => {
    const browser = await launch(ENGINES[0]);
    try {
        fs.mkdirSync(SHOTS, { recursive: true });
        for (const [width, height] of [[390, 844], [1440, 900]]) {
            const phone = width < 600;
            // Screenshots a person will look at: deviceScaleFactor 2.
            const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: phone, hasTouch: phone, locale: 'vi-VN' });
            const page = await context.newPage();
            const errors = [];
            page.on('pageerror', (e) => errors.push(e.message));
            await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (r) => r.abort());
            await page.route('**/api/auth/session', (r) => r.fulfill({ contentType: 'application/json', body: 'null' }));
            await open(page, PATH);
            await page.screenshot({ path: path.join(SHOTS, `${STATE}-${width}x${height}.png`) });
            await page.screenshot({ path: path.join(SHOTS, `${STATE}-${width}x${height}-full.png`), fullPage: true });
            assert.deepEqual(errors, []);
            await context.close();
        }
    } finally {
        await browser.close();
    }
});
