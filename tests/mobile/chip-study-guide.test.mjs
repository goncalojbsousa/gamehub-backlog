// Chip as a study guide (docs/nghiep-vu/100): /search answers a subject, the plan has a goal and Chip beside it,
// and notes of the study notebook come back to be looked at. STUDY_SHOTS=<dir> saves pictures.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { BASE, ENGINES, launch } from './helpers.mjs';

const SHOTS = process.env.STUDY_SHOTS || '';
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const SIZES = [
    { name: 'phone', viewport: { width: 390, height: 844 }, hasTouch: true },
    { name: 'laptop', viewport: { width: 1440, height: 900 }, hasTouch: false },
];
/**
 * This test goes from page to page, and WebKit reports a fetch cut short by that as a page error though the app
 * catches it (as in study-notebook.test.mjs). Only the player's own calls and Next's prefetches (_rsc); a real error still fails.
 */
const cutByNavigation = /localhost:\d+\/(api\/player\/(register|sync|me|notes)|[^ ]*[?&]_rsc=[^ ]*) due to access control checks/;

/** Pictures show the publishers' real covers; where one cannot be fetched, the site's own stand-in with the title. */
async function cover(route) {
    const url = route.request().url();
    if (!SHOTS || route.request().resourceType() !== 'image') return route.abort();
    const body = await new Promise((ok) => execFile('curl', ['-sf', '-m', '10', url], { encoding: 'buffer', maxBuffer: 5e6 }, (e, out) => ok(e ? null : out)));
    return body?.length ? route.fulfill({ body }) : route.abort();
}

async function start(browser, size) {
    const context = await browser.newContext({ viewport: size.viewport, hasTouch: size.hasTouch, deviceScaleFactor: SHOTS ? 2 : 1, locale: 'vi-VN', serviceWorkers: 'block' });
    const page = await context.newPage(), errors = [];
    page.setDefaultTimeout(15_000);
    page.on('pageerror', (e) => { if (!cutByNavigation.test(e.message)) errors.push(e.message); });
    await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, cover);
    await page.route('**/api/auth/session', (r) => r.fulfill({ contentType: 'application/json', body: 'null' }));
    const shot = async (name, target) => {
        if (!SHOTS) return;
        if (target) await target.evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + scrollY - 90));
        await page.waitForLoadState('networkidle').catch(() => undefined);
        await page.waitForTimeout(500);
        await page.screenshot({ path: path.join(SHOTS, `${name}-${size.viewport.width}.png`) });
    };
    const fits = async () => assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, 'no sideways scroll');
    return { page, errors, shot, fits };
}
/** The page streams in: for a moment it is in the document twice, once hidden. Ready is one page, with what the test reads on it. */
const settled = (page, id) => page.waitForFunction((t) => document.querySelectorAll('main').length === 1 && document.querySelectorAll(`[data-testid="${t}"]`).length === 1, id);
async function search(page, term, id = 'study-line') {
    await page.goto(BASE + '/search' + (term ? `?term=${encodeURIComponent(term)}` : ''), { waitUntil: 'load' });
    await settled(page, id);
}

/** Five notes met six days ago, straight into the device's notebook, as a player who played last week has them. */
const seed = (page) => page.evaluate(async () => {
    const dbs = await indexedDB.databases();
    for (const { name } of dbs) {
        const db = await new Promise((ok, no) => { const r = indexedDB.open(name); r.onsuccess = () => ok(r.result); r.onerror = no; });
        if (!db.objectStoreNames.contains('meta')) { db.close(); continue; }
        const store = (mode) => db.transaction('meta', mode).objectStore('meta');
        const rows = await new Promise((ok) => { const r = store('readonly').getAll(); r.onsuccess = () => ok(r.result); });
        const id = JSON.stringify(rows).match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/)?.[0];
        const at = new Date(Date.now() - 6 * 864e5).toISOString();
        await new Promise((ok) => { const r = store('readwrite').put({ key: `learn:${id}`, value: Object.fromEntries(['hands-o', 'hands-c', 'double-bond', 'free-hands', 'mol-h2o'].map((n) => [`g9k-molecule-lab/${n}`, at])) }); r.onsuccess = ok; });
        db.close();
        return id;
    }
});

for (const engine of ENGINES) for (const size of SIZES) {
    test(`${engine}: "học anh văn" and "game học anh" are answered by Chip, on a ${size.name}`, async () => {
        const browser = await launch(engine);
        try {
            const { page, errors, shot, fits } = await start(browser, size);
            for (const [term, name] of [['học anh văn ', 'search-hoc-anh-van'], ['game học anh', 'search-game-hoc-anh']]) {
                await search(page, term);
                assert.match(await page.getByTestId('study-line').textContent(), /Bạn muốn học tiếng Anh\. Chip gợi ý/);
                // Chip's answer and the results, not the menu and the footer around them, which change with the day.
                const text = (await page.locator('main section, main [role="status"], main h2').allInnerTexts()).join('\n');
                assert.doesNotMatch(text, /chưa rõ ý bạn|chưa có game nào khớp|Trợ lý|\b9K\b/i);
                assert.equal(await page.locator('#plan-search-input').inputValue(), term.trim());
                await fits(); await shot(name);
            }
            await search(page, 'học vật lý');
            // Until a physics game is on the shelf Chip says there is none and makes no plan; from that day both turn around.
            const making = (await page.getByTestId('study-soon').count()) === 1;
            assert.match(await page.getByTestId('study-line').textContent(), making ? /chưa có game đúng môn này/ : /Chip gợi ý/);
            assert.equal(await page.locator('#game-plan').count(), making ? 0 : 1); await fits(); await shot('search-hoc-vat-ly');
            await search(page, '', 'chip-line');
            assert.ok((await page.getByTestId('chip-line').boundingBox()).height <= 80, 'Chip is one line');
            await fits(); await shot('search-empty');
            assert.deepEqual(errors, []);
        } finally { await browser.close(); }
    });

    test(`${engine}: a plan has a goal and Chip, and last week's notes come back, on a ${size.name}`, async () => {
        const browser = await launch(engine);
        try {
            const { page, errors, shot, fits } = await start(browser, size);
            await search(page, 'học hoá học', 'plan-goal');
            const plan = page.locator('#game-plan');
            assert.match(await plan.getByTestId('plan-goal').textContent(), /Mục tiêu: Sau 20 phút, bạn kể lại được 3 điều/);
            await plan.getByTestId('chip-line').waitFor();
            await page.getByTestId('review-card').waitFor(); await shot('plan', plan);
            assert.ok(await seed(page), 'the device has a guest');
            await page.reload({ waitUntil: 'load' }); await settled(page, 'plan-goal');
            const card = page.getByTestId('review-card');
            await card.locator('[data-review]').first().waitFor();
            assert.equal(await card.locator('[data-review]').count(), 3, 'three at a time');
            assert.match(await card.getByTestId('chip-tip').textContent(), /^Chip mách: /);
            const [a, b] = [card.locator('[data-review]').nth(0), card.locator('[data-review]').nth(1)];
            await a.getByRole('button', { name: 'Mở ra xem' }).click(); await b.getByRole('button', { name: 'Mở ra xem' }).click();
            for (const box of await card.getByRole('button').all()) assert.ok((await box.boundingBox()).height >= 43.5);
            await a.getByRole('button', { name: 'Nhớ rồi' }).click();
            assert.match(await a.textContent(), /Chip sẽ đưa lại vào ngày/);
            await fits(); await shot('plan-review', card);
            await b.getByRole('button', { name: 'Cần xem thêm' }).click(); await page.waitForTimeout(400);
            await page.goto(BASE + '/me/notebook', { waitUntil: 'load' });
            await page.locator('[data-review]').first().waitFor();
            assert.equal(await page.locator('[data-review]').count(), 3, 'the two just seen wait for their day');
            await fits(); await shot('notebook-review');
            assert.deepEqual(errors, []);
        } finally { await browser.close(); }
    });
}
