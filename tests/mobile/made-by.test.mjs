// Doc 115 · "Ai làm game này" on the game page: one small line under the game, never over it, no wider than the
// phone. It needs a database (without one the page does not know, and says nothing), so CI checks only that.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { devices } from 'playwright';
import { ENGINES, launch, open, phonePage } from './helpers.mjs';
import { uncaught } from './lib/nav-cut.mjs';

const GAME = process.env.MADE_BY_GAME || '/play/g9k-english-hunt';
const PHONE_390 = { name: 'iPhone 390', device: { ...devices['iPhone 13'], viewport: { width: 390, height: 844 } }, ios: true };

for (const engine of ENGINES) {
    describe(`Ai làm game này · ${engine}`, () => {
        let browser;
        before(async () => {
            browser = await launch(engine);
        });
        after(async () => {
            await browser?.close();
        });

        test('a line under the game that fits the phone', async (t) => {
            const { page, context, errors } = await phonePage(browser, PHONE_390);
            try {
                await open(page, GAME);
                assert.ok(await page.locator('h1').count(), 'the game page opened');
                assert.deepEqual(uncaught(errors), []);
                const line = page.locator('[data-testid="made-by"]');
                if (!(await line.count())) {
                    t.skip('no database behind this build: nothing said, no error');
                    return;
                }
                assert.equal(await line.count(), 1);
                assert.equal(await page.locator('#stage [data-testid="made-by"]').count(), 0, 'not in the stage');
                const box = await line.boundingBox();
                assert.ok(box.x >= 0 && box.x + box.width <= 390, JSON.stringify(box));
                const stage = await page.locator('#stage').boundingBox();
                assert.ok(box.y >= stage.y + stage.height, 'under the game');
            } finally {
                await context.close();
            }
        });
    });
}
