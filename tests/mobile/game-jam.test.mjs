// Docs 70, 73 · the game jam pages on phones and a laptop: one <h1>, no sideways scroll, links and
// buttons at least 44px tall, the season's don'ts, no score before the results day, no JavaScript
// error; and while a jam takes games or is played, its card at the top of the home page.
//
// The build and the server may both run with G9K_JAM_DEMO=<instant> (src/lib/jams/demo.ts) to draw the
// pages at that moment; give the test the same value. With JAM_SHOTS=<dir> it also saves 390×844 and
// 1440×900 screenshots (docs/screenshots/game-jam/).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ENGINES, PHONES, launch, open, phonePage } from './helpers.mjs';
import { uncaught } from './lib/nav-cut.mjs';

const SHOTS = process.env.JAM_SHOTS || '';
const NOW = Number.isFinite(Date.parse(process.env.G9K_JAM_DEMO ?? '')) ? Date.parse(process.env.G9K_JAM_DEMO) : Date.now();
const JAMS = [
    { slug: 'christmas-2026', dont: 'Kinh Thánh', opens: '2026-12-23T08:00:00+07:00', closes: '2027-01-04T23:59:59+07:00', plays: '2027-01-08T00:00:00+07:00', ends: '2027-01-19T00:00:00+07:00', results: '2027-01-23T00:00:00+07:00' },
    { slug: 'lunar-new-year-2027', dont: 'Bầu cua', opens: '2027-01-05T00:00:00+07:00', closes: '2027-01-24T23:59:59+07:00', plays: '2027-01-30T00:00:00+07:00', ends: '2027-02-13T00:00:00+07:00', results: '2027-02-20T00:00:00+07:00' },
];
const phaseOf = (j) => (NOW < Date.parse(j.opens) ? 'soon' : NOW <= Date.parse(j.closes) ? 'open' : NOW < Date.parse(j.plays) ? 'review' : NOW < Date.parse(j.ends) ? 'play' : NOW < Date.parse(j.results) ? 'judging' : 'results');
// Results need publishing, which only the demo pretends; its card and winners stay 14 days (7 for the player prizes).
const DEMO = Boolean(process.env.G9K_JAM_DEMO);
const fresh = (j, days) => DEMO && phaseOf(j) === 'results' && NOW < Date.parse(j.results) + days * 86_400_000;
const onHome = JAMS.find((j) => phaseOf(j) === 'play') ?? JAMS.find((j) => fresh(j, 14)) ?? JAMS.find((j) => phaseOf(j) === 'open') ?? null;

/** Links and buttons of `scope` under 44px, except links inside a sentence. */
const smallTargets = (page, scope) =>
    page.evaluate(
        (sel) =>
            [...document.querySelectorAll(`${sel} a, ${sel} button, ${sel} summary`)]
                .filter((el) => !el.closest('footer, nav, p, [aria-label="Về trang chủ"]') && el.getClientRects().length && !el.closest('[hidden]'))
                .map((el) => ({ text: (el.textContent || '').trim().slice(0, 40), h: el.getBoundingClientRect().height }))
                .filter((x) => x.h > 0 && x.h < 43.5),
        scope,
    );
const sideways = (page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

for (const engine of ENGINES) {
    for (const jam of JAMS) {
        test(`${engine}: /jams/${jam.slug} fits the phone, targets are thumb-sized`, async () => {
            const browser = await launch(engine);
            try {
                for (const phone of PHONES) {
                    const { page, context, errors } = await phonePage(browser, phone);
                    const res = await open(page, `/jams/${jam.slug}`);
                    assert.equal(res?.status(), 200, `${phone.name}: status`);
                    assert.equal(await page.locator('h1').count(), 1, `${phone.name}: one h1`);
                    assert.ok((await sideways(page)) <= 1, `${phone.name}: sideways scroll`);
                    assert.deepEqual(await smallTargets(page, 'main'), [], `${phone.name}: targets under 44px`);
                    const text = await page.locator('main').innerText();
                    const phase = phaseOf(jam);
                    const grid = (await page.locator('#jam-grid').allInnerTexts()).join('\n');
                    if (phase === 'results' && DEMO) assert.ok(/Điểm \d/.test(grid) && /Giải Nhất/.test(grid) && /phiếu/.test(grid), 'scores, winners and votes');
                    else assert.ok(!/Điểm \d|🏆|phiếu/.test(grid), 'no score, winner or vote count before the results day');
                    if (phase === 'soon' || phase === 'open') {
                        assert.ok(text.includes(jam.dont) && text.includes('Gửi game dự hội'), 'rules and studio button');
                        assert.equal(await page.locator(`main a[href="/studio/submit?jam=${jam.slug}"]`).count(), 1, 'submit link carries the slug');
                        assert.equal(await page.locator('main a[href="/studio/starter-kit"]').count(), 1, 'starter kit link');
                    } else if (phase !== 'review') assert.ok(text.includes('Bài dự hội'), 'the grid');
                    assert.deepEqual(uncaught(errors), [], `${phone.name}: page errors`);
                    await context.close();
                }
            } finally {
                await browser.close();
            }
        });
    }

    test(`${engine}: the home page's jam card shows only while a jam is on`, async () => {
        const browser = await launch(engine);
        try {
            const { page, context, errors } = await phonePage(browser, PHONES[0]);
            await open(page, '/');
            const card = page.getByTestId('home-jam-card');
            assert.equal(await card.count(), onHome ? 1 : 0);
            if (onHome) {
                assert.equal(await card.getAttribute('href'), `/jams/${onHome.slug}`);
                const box = await card.boundingBox();
                assert.ok(box.height >= 44 && box.height <= 130, `card ${box.height}px tall: games stay on the first screen`);
            }
            // §6: the winners' own cards, straight into their games.
            const winners = page.getByTestId('home-jam-winners').locator('a');
            assert.equal(await winners.count() > 0, JAMS.some((j) => fresh(j, 14)));
            if (await winners.count()) {
                assert.match(await winners.first().innerText(), /Giải Nhất/);
                assert.match(await winners.first().getAttribute('href'), /^\/play\//);
            }
            assert.ok((await sideways(page)) <= 1);
            assert.deepEqual(uncaught(errors), []);
            await context.close();
        } finally {
            await browser.close();
        }
    });

    test(`${engine}: the studio page shows its awards and a private trial link`, async () => {
        const browser = await launch(engine);
        try {
            const { page, context, errors } = await phonePage(browser, PHONES[0]);
            const id = '33333333-3333-4333-8333-333333333333';
            await page.route('**/api/auth/session', (r) => r.fulfill({ json: { user: { id: '22222222-2222-4222-8222-222222222222', name: 'Studio' }, expires: '2099-01-01T00:00:00.000Z' } }));
            const game = { id, title: 'Gói quà cho bà', category: 'puzzle', status: 'IN_QA', reviewerNote: null, submittedAt: '2026-12-28T00:00:00.000Z', waitingDays: 1, eta: null, canResubmit: false, canWithdraw: false, gameSlug: null, stage: null, live: false, failedGates: [], ruleCodes: [], messages: 0, canMessage: false };
            await page.route(/\/api\/studio(\?.*)?$/, (r) =>
                r.fulfill({ json: { studios: [{ id: '11111111-1111-4111-8111-111111111111', name: 'Giấy Gói Studio', contactEmail: 'a@example.com', status: 'ACTIVE', role: 'MEMBER', submissions: [game], claims: [], signer: null, expert: { briefs: [], decisions: [], changes: [] }, jamAwards: [{ jam: 'christmas-2026', award: 'first', game: 'Gói quà cho bà' }] }] } }),
            );
            await open(page, '/studio');
            const award = page.getByRole('link', { name: /Hội làm game Giáng Sinh 2026 · Giải Nhất · Gói quà cho bà/ });
            await award.waitFor({ timeout: 10_000 });
            assert.equal(await award.getAttribute('href'), '/jams/christmas-2026');
            const trial = page.getByRole('link', { name: 'Chơi thử riêng' });
            assert.equal(await trial.getAttribute('href'), `/studio/preview/${id}`);
            assert.ok((await trial.boundingBox()).height >= 43.5);
            assert.ok((await sideways(page)) <= 1);
            if (SHOTS) {
                await award.evaluate((el) => scrollTo({ top: el.getBoundingClientRect().top + scrollY - 200, behavior: 'instant' }));
                await page.screenshot({ path: path.join(SHOTS, 'studio-awards-320.png') });
            }
            // Nobody signed in reaches the game through the link: the server sends them to sign in.
            const res = await context.request.get(`${page.url().split('/studio')[0]}/studio/preview/${id}`, { maxRedirects: 0 });
            assert.match(await res.text(), /auth\/sign-in/);
            assert.deepEqual(uncaught(errors), []);
            await context.close();
        } finally {
            await browser.close();
        }
    });

    test(`${engine}: the studio form offers the jam by its slug and sends it`, async () => {
        const browser = await launch(engine);
        try {
            const { page, context, errors } = await phonePage(browser, PHONES[1]);
            const studio = '11111111-1111-4111-8111-111111111111';
            await page.route('**/api/auth/session', (r) => r.fulfill({ json: { user: { id: '22222222-2222-4222-8222-222222222222', name: 'Studio' }, expires: '2099-01-01T00:00:00.000Z' } }));
            let asked = '';
            await page.route('**/api/jams/*/status?*', (r) => {
                asked = new URL(r.request().url()).pathname;
                return r.fulfill({ json: { slug: 'christmas-2026', refusal: null, closesAt: '2027-01-04T23:59:59+07:00', active: 3, max: 40, entry: null } });
            });
            await page.route(/\/api\/studio(\/me)?(\?.*)?$/, (r) =>
                r.fulfill({ json: { studios: [{ id: studio, name: 'Studio Thử', status: 'ACTIVE', submissions: [], signer: null, members: [], role: 'OWNER' }], adult: true } }),
            );
            await open(page, `/studio/submit?studio=${studio}&jam=christmas-2026`);
            const label = page.getByText('Dự Hội làm game Giáng Sinh 2026');
            await label.waitFor({ timeout: 10_000 });
            assert.equal(asked, '/api/jams/christmas-2026/status');
            assert.equal(await page.locator('label', { hasText: 'Dự Hội làm game Giáng Sinh 2026' }).locator('input').isChecked(), true);
            const text = await page.locator('main').innerText();
            assert.ok(text.includes('Món quà trao tay') && text.includes('04/01/2027, 23:59') && text.includes('còn 37 chỗ'), 'theme, deadline and places');
            if (SHOTS) await page.locator('label', { hasText: 'Dự Hội làm game' }).locator('..').screenshot({ path: path.join(SHOTS, 'submit-tick-390.png') });
            assert.deepEqual(uncaught(errors), []);
            await context.close();
        } finally {
            await browser.close();
        }
    });
}

for (const engine of ENGINES) {
    test(`${engine}: the vote panel offers finished games and thanks the voter`, { skip: !onHome || phaseOf(onHome) !== 'play' }, async () => {
        const browser = await launch(engine);
        try {
            const { page, context, errors } = await phonePage(browser, PHONES[0]);
            let votedFor = null;
            await page.route('**/api/jams/*/votes', (r) => {
                if (r.request().method() === 'POST') {
                    votedFor = r.request().postDataJSON().entryId;
                    return r.fulfill({ status: 201, json: { ok: true } });
                }
                return r.fulfill({ json: { signedIn: true, tooNew: false, votedFor, choices: ['demo-1', 'demo-3'] } });
            });
            await open(page, `/jams/${onHome.slug}`);
            const panel = page.locator('section[aria-labelledby="jam-vote"]');
            assert.equal(await panel.locator('input[type=radio]').count(), 2);
            assert.ok(!/\d+ phiếu/.test(await panel.innerText()), 'no vote count');
            assert.deepEqual(await smallTargets(page, 'main'), []);
            await panel.locator('label').first().click();
            if (SHOTS) await panel.screenshot({ path: path.join(SHOTS, 'vote-panel-320.png') });
            await panel.getByRole('button').click();
            await panel.getByText('Hôm nay bạn đã bầu cho').waitFor({ timeout: 5_000 });
            assert.equal(votedFor, 'demo-1');
            assert.ok((await sideways(page)) <= 1);
            assert.deepEqual(uncaught(errors), []);
            await context.close();
        } finally {
            await browser.close();
        }
    });
}

test('screenshots at 390×844 and 1440×900', { skip: !SHOTS }, async () => {
    const browser = await launch(ENGINES[0]);
    try {
        fs.mkdirSync(SHOTS, { recursive: true });
        const jam = onHome ?? JAMS[0];
        for (const [width, height] of [[390, 844], [1440, 900]]) {
            const phone = width < 600;
            // Screenshots a person will look at: deviceScaleFactor 2.
            const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: phone, hasTouch: phone, locale: 'vi-VN' });
            const page = await context.newPage();
            await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (r) => r.abort());
            await page.route('**/api/auth/session', (r) => r.fulfill({ contentType: 'application/json', body: 'null' }));
            await open(page, `/jams/${jam.slug}`);
            await page.screenshot({ path: path.join(SHOTS, `${jam.slug}-${phaseOf(jam)}-${width}x${height}.png`) });
            await page.screenshot({ path: path.join(SHOTS, `${jam.slug}-${phaseOf(jam)}-${width}x${height}-full.png`), fullPage: true });
            await open(page, '/');
            await page.screenshot({ path: path.join(SHOTS, `home-card-${phaseOf(jam)}-${width}x${height}.png`) });
            await context.close();
        }
    } finally {
        await browser.close();
    }
});
