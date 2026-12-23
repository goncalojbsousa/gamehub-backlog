// Chip gợi ý khi kẹt và Sổ tay học tập (docs/nghiep-vu/101) on a phone and a laptop: the first slip is the game's own
// short line, the second brings Chip in the place of the task card, clear of every atom; the tip is in the game's
// notebook and on /me/notebook, whose words are Game9K's own. NOTE_SHOTS=<dir> saves pictures.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { BASE, ENGINES, launch } from './helpers.mjs';

const L = createRequire(import.meta.url)('../../public/g/molecule-lab/core.js');
const SHOTS = process.env.NOTE_SHOTS || '';
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const SIZES = [
    { name: 'phone', viewport: { width: 390, height: 844 }, hasTouch: true },
    { name: 'laptop', viewport: { width: 1440, height: 900 }, hasTouch: false },
];
/** Someone who has built five substances: every atom is on the tray. */
const STATE = L.fresh(); for (const m of ['H2O', 'H2', 'O2', 'CO2', 'CH4']) L.build(STATE, m); while (L.finishTask(STATE)); L.solve(STATE, 'fes', [1, 1, 1]);

/**
 * WebKit reports a fetch cut short by a page change (the test goes from the game to the notebook) as a page
 * error, though the app catches it; news.test.mjs filters the same way. Only the guest's register and sync calls.
 */
const cutByNavigation = /localhost:\d+\/api\/player\/(register|sync) due to access control checks/;

async function start(browser, size) {
    const context = await browser.newContext({ viewport: size.viewport, hasTouch: size.hasTouch, deviceScaleFactor: SHOTS ? 2 : 1, locale: 'vi-VN', serviceWorkers: 'block' });
    const page = await context.newPage(), errors = [];
    page.setDefaultTimeout(15_000);
    page.on('pageerror', (e) => { if (!cutByNavigation.test(e.message)) errors.push(e.message); });
    await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (r) => r.abort());
    await page.route('**/api/auth/session', (r) => r.fulfill({ contentType: 'application/json', body: 'null' }));
    await page.addInitScript((s) => { if (!localStorage.getItem('g9k_molecule_lab_v1')) localStorage.setItem('g9k_molecule_lab_v1', s); }, JSON.stringify(STATE));
    const shot = async (name) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${name}-${size.viewport.width}.png`) }); };
    return { context, page, errors, shot };
}
/** Taps atom a, then atom b: joins them, or meets a full hand. */
async function touch(page, game, a, b) {
    for (const i of [a, b]) {
        const p = await game.evaluate((k) => { const q = LabGame.stage.atomAt(k); return { x: q.x, y: q.y }; }, i);
        const frame = game === page ? { x: 0, y: 0 } : await (await game.frameElement()).boundingBox();
        await page.mouse.click(frame.x + p.x, frame.y + p.y);
        await page.waitForTimeout(120);
    }
}
/** One C with three O, some H: the owner's picture. Then the full H reaches for O twice. */
async function slipTwice(page, game) {
    await game.locator('.t-build').click();
    for (const e of ['C', 'O', 'O', 'O', 'H', 'H', 'H']) { await game.locator('.a-' + e).click(); await page.waitForTimeout(60); }
    await page.waitForTimeout(700);
    for (const o of [1, 2, 3]) await touch(page, game, 0, o);
    await touch(page, game, 1, 4); await page.waitForTimeout(500);
    await touch(page, game, 1, 5);
    await game.locator('#toast:not([hidden])').waitFor();
    assert.equal(await game.locator('.g9kh').count(), 0, 'the first slip: only the short line');
    await page.waitForTimeout(300); await touch(page, game, 1, 6);
    await game.locator('.g9kh').waitFor(); await page.waitForTimeout(700);
}

for (const engine of ENGINES) for (const size of SIZES) {
    test(`${engine}: Chip helps in the lab, on a ${size.name}`, async () => {
        const browser = await launch(engine);
        try {
            const { page, errors, shot } = await start(browser, size);
            await page.goto(BASE + '/g/molecule-lab/index.html', { waitUntil: 'load' }); await page.waitForTimeout(300);
            await slipTwice(page, page);
            assert.match(await page.textContent('.g9kh-say'), /^O chỉ có 2 tay thôi\. .*\?/);
            await page.locator('.g9kh-pic svg').waitFor(); await shot('coach');
            const r = await page.evaluate(() => {
                const box = document.querySelector('.g9kh').getBoundingClientRect(), t = LabGame.stage.table();
                return {
                    task: getComputedStyle(document.querySelector('.task')).display,
                    covered: t.atoms.filter((_, i) => { const p = LabGame.stage.atomAt(i); return p.y > box.top - 14 && p.y < box.bottom && p.x > box.left && p.x < box.right; }),
                    font: parseFloat(getComputedStyle(document.querySelector('.g9kh-say')).fontSize), side: document.documentElement.scrollWidth > innerWidth,
                    small: [...document.querySelectorAll('.g9kh button')].filter((b) => b.getBoundingClientRect().height < 43.5).length,
                };
            });
            assert.deepEqual(r, { task: 'none', covered: [], font: 14.5, side: false, small: 0 });
            // Play goes on under it: another atom can be taken at once.
            const n = await page.evaluate(() => LabGame.stage.table().atoms.length); await page.click('.a-H'); assert.equal(await page.evaluate(() => LabGame.stage.table().atoms.length), n + 1);
            await page.click('.g9kh-say'); await page.locator('[data-note="hands-o"]').waitFor(); await page.waitForTimeout(450); await shot('game-notebook');
            await page.click('.sheet .round'); await page.reload(); await page.waitForTimeout(300);
            await page.click('#bPause'); assert.match(await page.textContent('.sheet'), /Chip gợi ý khi kẹt: đang bật/); await page.waitForTimeout(450); await shot('pause');
            await page.getByText('Chip gợi ý khi kẹt').click(); assert.match(await page.textContent('.sheet'), /đang tắt/);
            await page.locator('.sheet .plain').first().click(); await page.click('.k-chip'); assert.equal(await page.locator('[data-note]').count(), 1, 'kept after a reload');
            assert.deepEqual(errors, []);
        } finally { await browser.close(); }
    });

    test(`${engine}: from the game to /me/notebook, on a ${size.name}`, async () => {
        const browser = await launch(engine);
        try {
            const { page, errors, shot } = await start(browser, size);
            await page.goto(BASE + '/play/g9k-molecule-lab', { waitUntil: 'load' });
            let game; for (let i = 0; i < 60 && !(game = page.frames().find((f) => f.url().includes('/g/molecule-lab/'))); i++) await page.waitForTimeout(250);
            await game.waitForFunction(() => window.LabGame); await page.waitForTimeout(800);
            await game.evaluate(() => { for (const id of ['hands-o', 'double-bond', 'free-hands', 'balance', 'mol-h2o', 'mol-co2', 'rea-fes', 'rea-electro', 'not-a-note']) G9K.learn(id); });
            await page.waitForTimeout(1500);
            await page.goto(BASE + '/me/notebook', { waitUntil: 'load' });
            await page.locator('section[data-game="g9k-molecule-lab"]').waitFor();
            assert.equal(await page.locator('[data-note]').count(), 8, 'each note once, the unknown id nowhere');
            assert.match(await page.locator('[data-note="hands-o"]').textContent(), /Oxygen có 2 tay/);
            assert.equal(await page.locator('[data-note="mol-h2o"] sub').textContent(), '2');
            assert.match(await page.getByRole('link', { name: 'Chơi lại game này' }).getAttribute('href'), /^\/play\//);
            assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
            await page.waitForTimeout(500); await shot('notebook');
            assert.deepEqual(errors, []);
        } finally { await browser.close(); }
    });
}

for (const engine of ENGINES) test(`${engine}: the studio's checker reads a notes file in the page and names what is wrong`, async () => {
    const browser = await launch(engine);
    try {
        const { page, errors, shot } = await start(browser, SIZES[1]);
        await page.goto(BASE + '/playground/test-game#study-notes', { waitUntil: 'networkidle' });
        const box = page.locator('#study-notes textarea'), report = page.getByTestId('notes-report');
        await box.fill('{"version":1,"notes":[{"id":"A b","kind":"tip","title":{"vi":"x","en":"x"},"text":{"vi":"x","en":""}}]}'); await page.getByRole('button', { name: 'Kiểm tra tệp' }).click();
        assert.equal(await report.locator('li').count(), 2);
        await box.fill(await page.locator('#study-notes pre').first().textContent()); await page.getByRole('button', { name: 'Kiểm tra tệp' }).click();
        assert.match(await report.textContent(), /Đúng chuẩn, 1 mục/); await page.locator('#study-notes').scrollIntoViewIfNeeded(); await shot('sdk-checker');
        assert.deepEqual(errors, []);
    } finally { await browser.close(); }
});
