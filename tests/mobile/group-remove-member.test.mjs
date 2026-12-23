// V-18 · The owner takes a member out of the group: the button in the planet settings, the question, the
// request. Signed-in session and group APIs answered by tools/screens/group-fixtures.ts (no database).
// REMOVE_SHOTS=<dir> saves the pictures for review at 390×844 and 1440×900.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { BASE, ENGINES, launch } from './helpers.mjs';
import { uncaught } from './lib/nav-cut.mjs';

const root = path.resolve(import.meta.dirname, '../..');
const fx = JSON.parse(execFileSync(process.execPath, ['--import', 'tsx', path.join(root, 'tools/screens/group-fixtures.ts')], { cwd: root, encoding: 'utf8' }));
const G = fx.GROUP;
const SHOTS = process.env.REMOVE_SHOTS || '';
const SIZES = [['phone', 390, 844], ['desktop', 1440, 900]];

async function groupPage(browser, [size, width, height], kind, role = 'OWNER') {
    const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: SHOTS ? 2 : 1, locale: 'vi-VN', hasTouch: size === 'phone' });
    const page = await ctx.newPage();
    const board = structuredClone(fx[kind].board);
    board.planet.members[0].role = board.rows[0].role = role;
    const removed = [];
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (r) => r.abort());
    await page.route('**/api/**', (r) => {
        const p = new URL(r.request().url()).pathname;
        const json = (body) => r.fulfill({ json: body });
        const m = new RegExp(`^/api/friends/${G}/members/(.+)$`).exec(p);
        if (m && r.request().method() === 'DELETE') {
            removed.push(m[1]);
            const i = board.planet.members.findIndex((x) => x.playerId === m[1]);
            board.planet.members.splice(i, 1);
            board.rows.splice(i, 1);
            board.invite = null;
            return json({ removed: true });
        }
        if (p === '/api/auth/session') return json({ user: { id: 'u', name: 'Khánh' }, expires: new Date(Date.now() + 86_400_000).toISOString() });
        if (p === `/api/friends/${G}`) return json(board);
        if (p === `/api/friends/${G}/planet/world`) return json({ ...fx.world, group: { id: G, name: board.name } });
        if (p === `/api/friends/${G}/planet/log`) return json(fx.log);
        if (p === `/api/friends/${G}/family`) return json(fx.family);
        if (p === `/api/journey/group/${G}`) return json(fx[kind].journey);
        if (p === `/api/astro/group/${G}`) return json(fx.astro);
        if (p === `/api/story/${G}`) return json(fx[kind].story);
        return r.fulfill({ status: 404, json: {} });
    });
    await page.goto(`${BASE}/${kind === 'FAMILY' ? 'family' : 'friends'}/${G}`, { waitUntil: 'domcontentloaded' });
    await page.locator('#fr-board').waitFor({ timeout: 20_000 });
    const shot = async (name) => {
        if (!SHOTS) return;
        mkdirSync(SHOTS, { recursive: true });
        await page.waitForTimeout(400);
        await page.screenshot({ path: path.join(SHOTS, `${kind.toLowerCase()}-${name}-${size}.png`) });
    };
    return { ctx, page, board, removed, errors, shot };
}

for (const engine of ENGINES) {
    describe(`remove a member · ${engine}`, () => {
        let browser;
        before(async () => { browser = await launch(engine); });
        after(async () => { await browser?.close(); });

        for (const size of SIZES) for (const kind of ['FRIENDS', 'FAMILY']) {
            test(`${size[0]}, ${kind}: asked first, "Huỷ" keeps everyone, "Mời ra" sends one request and says so`, async () => {
                const { ctx, page, board, removed, errors, shot } = await groupPage(browser, size, kind);
                try {
                    const { nickname, playerId } = board.planet.members[2];
                    await page.locator('#pl-set').click();
                    const button = page.getByRole('button', { name: `Mời ${nickname} ra khỏi nhóm` });
                    await button.scrollIntoViewIfNeeded();
                    assert.ok((await button.boundingBox()).height >= 44);
                    assert.equal(await page.getByRole('button', { name: /^Mời .+ ra khỏi nhóm$/ }).count(), 3, 'everyone but the owner');
                    await button.evaluate((el) => el.scrollIntoView({ block: 'center' }));
                    await shot('settings');
                    await button.click();
                    const dialog = page.getByRole('dialog');
                    await dialog.waitFor();
                    assert.match(await dialog.innerText(), new RegExp(`Mời ${nickname} ra khỏi nhóm\\?`));
                    for (const b of await dialog.getByRole('button').all()) assert.ok((await b.boundingBox()).height >= 44);
                    const box = await dialog.locator('> div').boundingBox();
                    assert.ok(box.x >= 0 && box.x + box.width <= size[1] && box.y >= 0 && box.y + box.height <= size[2], 'the whole question is on the screen');
                    await shot('ask');
                    await dialog.getByRole('button', { name: 'Huỷ' }).click();
                    await dialog.waitFor({ state: 'detached' });
                    assert.deepEqual(removed, []);
                    await button.click();
                    await page.getByRole('dialog').getByRole('button', { name: 'Mời ra' }).click();
                    await page.getByText(`${nickname} đã ra khỏi nhóm.`).waitFor();
                    assert.deepEqual(removed, [playerId]);
                    // The note comes before the list is read again: the button goes with the new list.
                    await button.waitFor({ state: 'detached' });
                    assert.equal(await page.getByRole('button', { name: /^Mời .+ ra khỏi nhóm$/ }).count(), 2, 'the others stay');
                    await shot('done');
                    assert.ok((await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)) <= 1);
                    assert.deepEqual(uncaught(errors), []);
                } finally {
                    await ctx.close();
                }
            });
        }

        test('a deputy sees no such button', async () => {
            const { ctx, page } = await groupPage(browser, SIZES[0], 'FRIENDS', 'DEPUTY');
            try {
                await page.locator('#pl-set').click();
                assert.equal(await page.getByRole('button', { name: /ra khỏi nhóm$/ }).count(), 0);
            } finally {
                await ctx.close();
            }
        });
    });
}
