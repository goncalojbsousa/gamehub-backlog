// Tô màu vật phẩm của Chip (docs/nghiep-vu/139): paint 9KCar on a phone, by touch and by keyboard, see it
// at once, undo, find it again after a reload and at the station, and never a small target or a sideways page.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { BASE, ENGINES, launch } from './helpers.mjs';

const { open } = createRequire(import.meta.url)('../../tools/screens/mock-player.cjs');

for (const engine of ENGINES) {
    let browser;
    before(async () => { browser = await launch(engine); });
    after(async () => { await browser?.close(); });

    /** The SVG text of the 9KCar on the stage: painted pictures are data URIs. */
    const stageCar = (page) => page.locator('section img[src*="9kcar"], section img[data-painted]').evaluateAll((all) => all.map((i) => decodeURIComponent(i.src)).join('\n'));
    const until = async (ok, what) => {
        for (let i = 0; i < 100; i++) {
            if (await ok()) return;
            await new Promise((r) => setTimeout(r, 50));
        }
        assert.fail(what);
    };

    test(`${engine}: paint, undo, original colours, reload, station`, async () => {
        const { page, errors } = await open(browser, BASE, '/chip/garage', [390, 844], false, 7, 40);
        // Chip's own blue scarf is owned but never painted; the hat beside it can be.
        await page.locator('[data-paint="beanie"]').waitFor();
        assert.equal(await page.locator('[data-paint="scarf-blue"]').count(), 0, 'the blue scarf has a paint button');
        await page.getByRole('tab', { name: 'Xe', exact: true }).click();
        await page.getByRole('button', { name: 'Tô màu 9KPlow' }).waitFor({ state: 'detached' }); // not owned: nothing to paint
        await page.locator('[data-paint="9kcar"]').click();
        const table = page.getByTestId('painter');
        await table.waitFor();
        assert.equal(await page.evaluate(() => document.activeElement?.id), 'painter-title', 'focus goes to the table');

        // Everything to press is a thumb wide, and the page does not slide sideways.
        const small = await table.locator('button, label').evaluateAll((all) => all.map((e) => e.getBoundingClientRect()).filter((r) => r.height < 44 || r.width < 44).length);
        assert.equal(small, 0, 'targets under 44px');
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'sideways scroll');
        // Stage and palette fit one screen.
        await until(async () => (await table.getByRole('slider', { name: 'Độ đậm' }).boundingBox()).y < 800, 'palette and sliders below the first screen');

        await table.getByRole('radio', { name: 'Đỏ', exact: true }).check();
        await until(async () => (await stageCar(page)).includes('.z-body{fill:#DC2626}'), 'the stage did not turn red');
        // By keyboard: the arrow picks the next colour.
        await page.keyboard.press('ArrowRight');
        await until(async () => (await stageCar(page)).includes('.z-body{fill:#F97316}'), 'the arrow key did not pick orange');
        await table.getByRole('button', { name: 'Hoàn tác' }).click();
        await until(async () => (await stageCar(page)).includes('.z-body{fill:#DC2626}'), 'undo');
        // The two sliders: deeper, shinier, and two steps back.
        await table.getByRole('slider', { name: 'Độ đậm' }).press('ArrowRight');
        await until(async () => !(await stageCar(page)).includes('.z-body{fill:#DC2626}'), 'depth changed nothing');
        await table.getByRole('slider', { name: 'Độ bóng' }).press('ArrowRight');
        await until(async () => (await stageCar(page)).includes('.shine{opacity:.62}'), 'gloss changed nothing');
        for (let i = 0; i < 2; i++) await table.getByRole('button', { name: 'Hoàn tác' }).click();
        await until(async () => (await stageCar(page)).includes('.z-body{fill:#DC2626}'), 'undo of the sliders');
        await table.getByRole('button', { name: 'Về màu gốc' }).click();
        await until(async () => !(await stageCar(page)).includes('<style>'), 'original colours');
        await table.getByRole('button', { name: 'Hoàn tác' }).click();
        await until(async () => (await stageCar(page)).includes('.z-body{fill:#DC2626}'), 'undo of the original colours');
        await table.getByRole('button', { name: 'Xong' }).click();
        await until(() => page.evaluate(() => document.activeElement?.getAttribute('data-paint') === '9kcar'), 'focus goes back to the button');

        await page.reload({ waitUntil: 'networkidle' }).catch(() => {});
        await page.getByRole('tab', { name: 'Xe', exact: true }).click();
        await until(async () => (await stageCar(page)).includes('.z-body{fill:#DC2626}'), 'gone after a reload');

        await page.goto(`${BASE}/chip/station`, { waitUntil: 'networkidle' }).catch(() => {});
        await until(async () => (await stageCar(page)).includes('.z-body{fill:#DC2626}'), 'the station shows the old rover');
        assert.deepEqual(errors, []);
        await page.close();
    });
}
