// Chip Tìm Đồ Bằng Tiếng Anh (docs/nghiep-vu/111-chip-tim-do-tieng-anh.md) on phones and a laptop: taps find things, nothing is cut or too small,
// one round is one start and one whole score, the voice comes from the game's own folder, and the game works by keyboard and without sound.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BASE, ENGINES, launch } from './helpers.mjs';

const SIZES = [
    { name: 'phone', viewport: { width: 390, height: 844 }, hasTouch: true },
    { name: 'small phone', viewport: { width: 320, height: 568 }, hasTouch: true },
    { name: 'phone on its side', viewport: { width: 844, height: 390 }, hasTouch: true },
    { name: 'play page frame on a phone', viewport: { width: 357, height: 592 }, hasTouch: true },
    { name: 'play page frame on a laptop', viewport: { width: 902, height: 660 }, hasTouch: false },
    { name: 'laptop', viewport: { width: 1440, height: 900 }, hasTouch: false },
];
async function layoutOk(page, label) {
    await page.waitForTimeout(150); // words and pages have popped in
    await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => {}))));
    const r = await page.evaluate(() => {
        const pages = !document.getElementById('veil').hidden, root = pages ? document.getElementById('veil') : document.getElementById('play'), out = (e) => { const b = e.getBoundingClientRect(); return b.left < -1 || b.right > innerWidth + 1 || b.top < -1 || b.bottom > innerHeight + 1; };
        const ask = document.querySelector('.low').getBoundingClientRect(), bank = document.querySelector('.bank').getBoundingClientRect(), game = HuntNow.game();
        return {
            sideways: document.documentElement.scrollWidth > innerWidth + 1 || [...document.querySelectorAll('.sheet, #veil')].some((s) => s.scrollWidth > s.clientWidth + 1),
            small: [...root.querySelectorAll('button')].filter((b) => b.offsetWidth && (b.offsetWidth < 44 || b.offsetHeight < 44)).map((b) => b.id || b.textContent),
            cut: [...root.querySelectorAll('button, .item b, .word b, .fine, .entry')].filter((b) => b.offsetWidth && b.scrollWidth > b.clientWidth + 1).map((b) => b.className + ' ' + b.textContent),
            tiny: [...root.querySelectorAll('button, p, span, small')].filter((e) => e.offsetWidth && e.childElementCount === 0 && e.textContent.trim() && parseFloat(getComputedStyle(e).fontSize) < 14).map((e) => e.textContent),
            outside: pages ? [] : [...root.querySelectorAll('.top button, .bank, .ask, .ask button, .g9kh')].filter((e) => out(e) || (e.matches('.g9kh') && e.getBoundingClientRect().top < bank.bottom)).map((e) => e.id || e.className),
            // The things asked for stand clear of the card and the score.
            hidden: pages || !game ? [] : Object.values(game.at).filter((id) => { const p = HuntNow.spot(id), inside = (b) => p.x > b.left && p.x < b.right && p.y > b.top && p.y < b.bottom; return inside(ask) || inside(bank) || p.x < 0 || p.x > innerWidth || p.top < -4 || p.bottom > innerHeight + 4; }),
        };
    });
    assert.deepEqual(r, { sideways: false, small: [], cut: [], tiny: [], outside: [], hidden: [] }, label);
}
const target = (page) => page.evaluate(() => { const g = HuntNow.game(); return g.tasks[g.i].ok[0]; });
const other = (page) => page.evaluate(() => { const g = HuntNow.game(); return Object.values(g.at).find((id) => !g.tasks[g.i].ok.includes(id)); });
async function tap(page, id) { const p = await page.evaluate((id) => HuntNow.where(id), id); await page.mouse.click(p.x, p.y); }
async function found(page) { const at = await page.evaluate(() => HuntNow.game().i); await page.waitForFunction((n) => HuntNow.game().over || (HuntNow.game().i > n && !HuntNow.game().busy), at, { timeout: 8000 }); }

for (const engine of ENGINES) for (const size of SIZES) test(`${engine}: finding things on the ${size.name}`, async () => {
    const browser = await launch(engine);
    try {
        await Promise.all(['vi-VN', 'en-US'].map(async (locale) => {
            const ctx = await browser.newContext({ viewport: size.viewport, hasTouch: size.hasTouch, locale }), page = await ctx.newPage(), errors = [], rounds = [], outside = [], sounds = [];
            page.on('pageerror', (e) => errors.push(e.message)); page.on('request', (r) => { if (!r.url().startsWith(BASE) && !r.url().startsWith('data:')) outside.push(r.url()); if (r.url().endsWith('.mp3')) sounds.push(r.url().split('/').pop()); });
            await page.exposeFunction('__round', (x) => rounds.push(x));
            await page.addInitScript(() => addEventListener('load', () => { const a = G9K.roundStart, b = G9K.roundEnd; G9K.roundStart = function () { __round('start'); return a.apply(this, arguments); }; G9K.roundEnd = function (v) { __round('end:' + v); return b.apply(this, arguments); }; }));
            await page.goto(BASE + '/g/english-hunt/index.html', { waitUntil: 'load' }); await layoutOk(page, 'home'); assert.deepEqual(rounds, []); assert.deepEqual(sounds, [], 'no voice is loaded before it is needed');
            await page.locator('.hero .cta').click(); await layoutOk(page, 'first word'); assert.deepEqual(rounds, ['start']); assert.deepEqual([...sounds].sort(), ['kitchen-lines.mp3', 'kitchen-words.mp3']);
            const wide = await page.evaluate(() => { // all 210 words, phrases and sentences, not only the ones this round happens to ask
                const bad = [], g = HuntNow.game(), keep = g.tasks[g.i], b = document.getElementById('word'), t = document.getElementById('text');
                for (const s of HuntScenes.SCENES) for (const k of ['words', 'phrases', 'lines']) s[k].forEach((_, n) => { const q = HuntCore.task(s, k, n); HuntNow.show(q); const r = document.querySelector('.ask').getBoundingClientRect(); if (b.scrollWidth > b.clientWidth + 1 || t.scrollWidth > t.clientWidth + 1 || r.right > innerWidth || r.height > innerHeight * (innerHeight < 461 ? 0.8 : 0.28)) bad.push(q.text + ' ' + Math.round(r.height)); });
                HuntNow.show(keep); return bad;
            }); assert.deepEqual(wide, [], 'every text fits its card');
            const first = await target(page); await tap(page, await other(page)); await page.waitForTimeout(120); assert.equal(await page.locator('.tag:not(.yes)').count(), 1, 'a tap beside says what that thing is'); assert.equal(await target(page), first);
            await tap(page, await other(page)); await page.waitForTimeout(200); await layoutOk(page, 'after two slips Chip has an idea'); assert.equal(await page.evaluate(() => HuntNow.state().tips['listen-again']), 1); assert.equal(await page.locator('#coach .g9kh').count(), 1, 'Chip speaks at the second slip'); assert.equal(await page.evaluate(() => document.activeElement?.closest('.g9kh') === null || !document.activeElement?.closest('.g9kh')), true, 'and takes no focus');
            await tap(page, first); await page.waitForTimeout(100); assert.equal(await page.locator('.tag.yes').count(), 1); await found(page); assert.equal(await page.locator('#coach .g9kh').count(), 0, 'found: Chip steps back');
            await page.locator('#bHint').click(); await page.waitForTimeout(350); assert.ok(await page.locator('#mask').isVisible());
            for (let i = 1; i < 8; i++) { await tap(page, await target(page)); await found(page); }
            await page.waitForSelector('.sheet .stars', { timeout: 6000 }); await layoutOk(page, 'result'); assert.equal(rounds.length, 2); const score = Number(rounds[1].slice(4)); assert.ok(Number.isInteger(score) && score >= 600 && score <= 1000, rounds[1]);
            assert.equal(await page.evaluate(() => Object.keys(HuntNow.state().met).length), 8);
            await page.evaluate(() => HuntNow.book('kitchen')); await layoutOk(page, 'word book'); await page.evaluate(() => HuntNow.book('tips')); await layoutOk(page, 'tips'); await page.keyboard.press('Escape'); await layoutOk(page, 'home again');
            for (const [id, stage] of [['classroom', 2], ['park', 0], ['market', 2], ['bedroom', 1], ['beach', 2]]) { await page.evaluate(([id, stage]) => HuntNow.play({ id, stage, seed: 3 }), [id, stage]); await layoutOk(page, `${id} ${stage}`); const n = await target(page); await tap(page, n); await page.waitForTimeout(80); assert.equal(await page.evaluate(() => HuntNow.game().first), 1, `${id}: ${n}`); }
            assert.equal(rounds.at(-1), 'start'); assert.equal(rounds.filter((r) => r === 'start').length, 6); assert.equal(rounds.filter((r) => r === 'end:undefined').length, 4, 'a round left early sends no score');
            await page.locator('#bHome').click(); assert.equal(rounds.at(-1), 'end:undefined');
            await page.locator('.more .plain').nth(2).click(); await page.locator('.more .plain').nth(0).click(); await layoutOk(page, 'picture of the day, by ear'); assert.equal(await page.locator('.word.ears').count(), 1); assert.equal(await page.evaluate(() => HuntNow.game().tasks.length), 10);
            await page.locator('#word').click(); assert.equal(await page.locator('.word.ears').count(), 0, 'a tap shows the words'); await tap(page, await target(page)); await found(page);
            await page.locator('.fx-sound').click(); assert.equal(await page.locator('.word.ears').count(), 0, 'without sound the words are shown');
            const next = await target(page); await page.locator(`[data-id="${next}"]`).focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(80); assert.equal(await page.evaluate(() => HuntNow.game().first), 2, 'it can be played with the keyboard');
            await page.setViewportSize({ width: size.viewport.height, height: size.viewport.width }); await layoutOk(page, 'turned round');
            // Coming back: the stars and the words are there; starting over keeps the words, and the earlier save can be opened again.
            const kept = await page.evaluate(() => JSON.stringify(HuntNow.state())); await page.setViewportSize(size.viewport); await page.reload({ waitUntil: 'load' }); assert.equal(await page.evaluate(() => JSON.stringify(HuntNow.state())), kept);
            await page.locator('.b-restart').click(); await layoutOk(page, 'asking before starting over'); await page.locator('.b-sure').click(); await layoutOk(page, 'started over'); assert.deepEqual(await page.evaluate(() => [HuntCore.reached(HuntNow.state()), HuntCore.next(HuntNow.state()).id]), [0, 'kitchen']); assert.equal(await page.evaluate(() => Object.keys(HuntNow.state().met).length), Object.keys(JSON.parse(kept).met).length);
            await page.locator('.b-restore').click(); await page.waitForTimeout(150); assert.equal(await page.evaluate(() => JSON.stringify(HuntNow.state())), kept);
            // The longest sentence with Chip's hint above it: the least room there can be.
            await page.evaluate(() => { HuntNow.play({ id: 'market', stage: 2, seed: 3 }); HuntNow.show(HuntCore.task(HuntScenes.scene('market'), 'lines', 2)); });
            for (const id of ['tomato', 'banana', 'tomato']) { if (await page.locator('.g9kh').count()) break; await tap(page, id); await page.waitForTimeout(100); } assert.equal(await page.locator('.g9kh').count(), 1); await layoutOk(page, 'the longest sentence with a hint');
            assert.deepEqual(errors, []); assert.deepEqual(outside, []); await ctx.close();
        }));
    } finally { await browser.close(); }
});

for (const engine of ENGINES) test(`${engine}: on the real play page the old save comes along, stars come back, and found words reach the study notebook`, async () => {
    const browser = await launch(engine);
    try {
        const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, locale: 'vi-VN', serviceWorkers: 'block' }), page = await ctx.newPage(); page.setDefaultTimeout(20_000);
        await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (r) => r.abort()); await page.route('**/api/auth/session', (r) => r.fulfill({ contentType: 'application/json', body: 'null' }));
        // The first version kept its save by itself: twelve of the kitchen's fifteen words, none of the last three.
        await page.goto(BASE + '/robots.txt'); await page.evaluate(() => localStorage.setItem('g9k_english_hunt_v1', JSON.stringify({ v: 1, stars: { kitchen: [2, 0, 0] }, met: Object.fromEntries('cup bowl plate spoon chopsticks apple egg bread milk cat clock chair'.split(' ').map((w) => [w, 1])) })));
        const open = async () => { await page.goto(BASE + '/play/g9k-english-hunt', { waitUntil: 'load' }); let f; for (let i = 0; i < 80 && !(f = page.frames().find((x) => x.url().includes('/g/english-hunt'))); i++) await page.waitForTimeout(250); await f.waitForFunction(() => window.HuntNow); return f; };
        const meta = () => page.evaluate(() => new Promise((done, no) => { const r = indexedDB.open('game9k'); r.onerror = no; r.onsuccess = () => { const q = r.result.transaction('meta').objectStore('meta').getAll(); q.onsuccess = () => { r.result.close(); done(JSON.stringify(q.result)); }; q.onerror = no; }; }));
        let g = await open(); assert.equal(await g.evaluate(() => HuntCore.reached(HuntNow.state())), 2, 'the old save came along'); await page.waitForTimeout(600);
        assert.ok((await meta()).includes('words-kitchen-1'), 'half a picture known already is told at once'); assert.ok(!(await meta()).includes('words-kitchen-2'));
        await g.evaluate(() => HuntNow.play({ id: 'kitchen', stage: 0, seed: 4 }));
        for (let i = 0; i < 8; i++) { const id = await g.evaluate(() => { const q = HuntNow.game(); return q.tasks[q.i].ok[0]; }); await g.locator(`[data-id="${id}"]`).focus(); await page.keyboard.press('Enter'); await g.waitForFunction((n) => HuntNow.game().over || (HuntNow.game().i > n && !HuntNow.game().busy), i); }
        await page.waitForTimeout(1500); assert.ok((await meta()).includes('words-kitchen-2'), 'the other half is known now');
        g = await open(); assert.deepEqual(await g.evaluate(() => [HuntNow.state().stars.kitchen[0], Object.keys(HuntNow.state().met).length, HuntCore.next(HuntNow.state()).stage]), [3, 15, 1]);
        await ctx.close();
    } finally { await browser.close(); }
});
