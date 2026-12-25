// "Góp ý cho Chip" under an article (docs/nghiep-vu/140-gop-y-bai-viet-chip.md) on phones: a guest reads and is
// refused by the real server, an account under 18 has no box for own words, an adult has one, a waiting comment is
// marked, targets are thumb-sized and nothing scrolls sideways. The comments themselves are sample data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BASE, ENGINES, PHONES, launch, open, phonePage } from './helpers.mjs';

const SLUG = 'leaf-cell-guide';
const COMMENT = { id: '1', preset: null, topic: null, body: 'Mình hiểu lục lạp rồi, cảm ơn Chip!', lang: 'vi', name: 'sao-bang', day: '2026-12-24', reply: 'Cảm ơn bạn nhé!' };
const PUBLIC = [COMMENT, { ...COMMENT, id: '2', preset: 'MORE', topic: 'plants', body: null, name: null, reply: null }];

/** `mine`: what the server says about the signed-in account; null for a guest. */
async function article(browser, phone, mine) {
    const opened = await phonePage(browser, phone);
    const { page } = opened;
    const sent = [];
    let own = mine;
    // The made-up session is unknown to the real server: only the answers below count.
    if (mine) await page.route('**/api/**', (r) => r.fulfill({ status: 404, json: {} }));
    if (mine) await page.route('**/api/auth/session', (r) => r.fulfill({ json: { user: { name: 'Minh', username: 'minh' }, expires: '2099-01-01T00:00:00.000Z' } }));
    await page.route('**/api/news/comments?*', (r) => r.fulfill({ json: { items: PUBLIC } }));
    await page.route('**/api/news/comments/mine?*', (r) => r.fulfill({ json: own }));
    await page.route('**/api/news/comments/*/report', (r) => (sent.push(r.request().postDataJSON()), r.fulfill({ status: 201, json: { ok: true } })));
    await page.route('**/api/news/comments', (r) => {
        const body = r.request().postDataJSON();
        sent.push(body);
        own = { ...own, items: [{ ...COMMENT, id: '9', preset: body.preset ?? null, topic: body.topic ?? null, body: body.text ?? null, name: null, reply: null, status: 'PENDING' }] };
        return r.fulfill({ status: 201, json: { ok: true } });
    });
    assert.equal((await open(page, `/news/${SLUG}`))?.status(), 200);
    const box = page.getByTestId('news-comments');
    assert.equal(await box.getAttribute('data-state'), 'waiting', 'nothing loads at the top of the article');
    await box.scrollIntoViewIfNeeded();
    await box.locator('[data-comment="1"]').waitFor({ timeout: 10_000 });
    if (mine) await box.getByTestId('comment-form').waitFor({ timeout: 10_000 });
    return { ...opened, box, sent };
}

async function fits(page, name) {
    assert.ok((await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)) <= 1, `${name}: scrolls sideways`);
    const small = await page.evaluate(() =>
        [...document.querySelectorAll('#comments a, #comments button, #comments label:has(input), #comments textarea')]
            .map((el) => ({ text: el.textContent.trim().slice(0, 30), h: el.getBoundingClientRect().height }))
            .filter((x) => x.h < 43.5));
    assert.deepEqual(small, [], `${name}: targets`);
}

for (const engine of ENGINES) {
    test(`${engine}: a guest reads, is invited to sign in, and the server refuses to take a comment`, async () => {
        const browser = await launch(engine);
        try {
            const { page, box, errors } = await article(browser, PHONES[0], null);
            assert.equal(await box.getByTestId('comment-form').count(), 0);
            assert.equal(await box.getByRole('button', { name: 'Báo cáo' }).count(), 0);
            assert.equal(await box.locator('a').getAttribute('href'), `/auth/sign-in?callbackUrl=${encodeURIComponent(`/news/${SLUG}#comments`)}`);
            assert.match(await box.locator('[data-comment="2"]').innerText(), /Một bạn chơi[\s\S]*Mình muốn Chip viết thêm về: Sinh học thực vật/);
            await fits(page, 'guest');
            assert.deepEqual(errors, []);
            for (const [method, path, data] of [['post', '/api/news/comments', { article: SLUG, preset: 'EASY' }], ['post', '/api/news/comments/1/report', { reason: 'SPAM' }], ['delete', '/api/news/comments/1', {}], ['get', '/api/news/comments/mine?article=x', undefined], ['get', '/api/admin/news-comments', undefined]])
                assert.equal((await fetch(BASE + path, { method: method.toUpperCase(), headers: { 'Content-Type': 'application/json' }, body: data && JSON.stringify(data) })).status, 401, `${method} ${path}`);
        } finally {
            await browser.close();
        }
    });

    test(`${engine}: under 18 only picks a sentence; the comment then waits, seen by its writer`, async () => {
        const browser = await launch(engine);
        try {
            for (const phone of PHONES) {
                const { page, context, box, sent, errors } = await article(browser, phone, { items: [], canWrite: false, name: null });
                const form = box.getByTestId('comment-form');
                assert.equal(await form.getByText('Tự viết').count(), 0);
                assert.equal(await form.locator('input[type=radio]').count(), 5);
                await form.getByText('Muốn Chip viết thêm về…').click();
                assert.equal(await form.locator('textarea').count(), 0);
                assert.ok(await form.getByRole('button', { name: 'Gửi góp ý' }).isDisabled(), 'a topic is needed');
                await form.getByText('Hoá học', { exact: true }).click();
                await fits(page, phone.name);
                await form.getByRole('button', { name: 'Gửi góp ý' }).click();
                await box.getByText('Đang chờ duyệt, chỉ bạn thấy').waitFor();
                assert.deepEqual(sent, [{ article: SLUG, lang: 'vi', preset: 'MORE', topic: 'chemistry' }]);
                assert.match(await form.getByRole('status').innerText(), /đang chờ đội Game9K duyệt/);
                assert.deepEqual(errors, [], phone.name);
                await context.close();
            }
        } finally {
            await browser.close();
        }
    });

    test(`${engine}: an adult writes in a 16px box and can report a comment`, async () => {
        const browser = await launch(engine);
        try {
            const { page, box, sent, errors } = await article(browser, PHONES[1], { items: [], canWrite: true, name: 'an-9k' });
            const form = box.getByTestId('comment-form');
            await form.getByText('Tự viết').click();
            const area = form.locator('textarea');
            assert.ok((await area.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))) >= 16, 'iOS would zoom');
            assert.equal(await area.getAttribute('maxlength'), '500');
            await area.fill('Bài hay quá');
            await fits(page, 'adult');
            await form.getByRole('button', { name: 'Gửi góp ý' }).click();
            await box.locator('[data-comment="9"]').waitFor();
            await box.locator('[data-comment="1"]').getByRole('button', { name: 'Báo cáo' }).click();
            await fits(page, 'report');
            await box.getByRole('button', { name: 'Lộ thông tin riêng' }).click();
            await box.getByText('Đội Game9K sẽ xem lại').waitFor();
            assert.deepEqual(sent, [{ article: SLUG, lang: 'vi', text: 'Bài hay quá' }, { reason: 'PRIVATE' }]);
            assert.deepEqual(errors, []);
        } finally {
            await browser.close();
        }
    });
}
