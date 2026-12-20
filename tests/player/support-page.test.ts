/**
 * /support (docs/nghiep-vu/34-trang-ung-ho.md): playing stays free, support unlocks
 * nothing (N4), no money is taken yet, no figures are guessed, every language complete.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { COST_IDS, SUPPORT_COPY, WAY_IDS, type SupportCopy } from '@/src/app/[lang]/support/copy';
import { SITEMAP_PAGES } from '@/src/lib/seo/sitemap';
import { SEO_PATHS, seoPageOf } from '@/src/lib/seo/pages';

const LAZY = ['zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it'] as const;
const read = (p: string) => readFileSync(p, 'utf8');

async function allCopies(): Promise<Array<[string, SupportCopy]>> {
    const lazy = await Promise.all(LAZY.map(async (code) => [code, (await import(`@/src/app/[lang]/support/copy-locales/${code}`)).default as SupportCopy] as [string, SupportCopy]));
    return [['vi', SUPPORT_COPY.vi], ['en', SUPPORT_COPY.en], ...lazy];
}

/** Every leaf string of a copy object, with its path. */
function leaves(value: unknown, at = ''): Array<[string, string]> {
    if (typeof value === 'string') return [[at, value]];
    if (Array.isArray(value)) return value.flatMap((v, i) => leaves(v, `${at}[${i}]`));
    if (value && typeof value === 'object') return Object.entries(value).flatMap(([k, v]) => leaves(v, at ? `${at}.${k}` : k));
    return [];
}

test('all 12 languages have the same shape as Vietnamese, with no empty string', async () => {
    const shape = leaves(SUPPORT_COPY.vi).map(([p]) => p);
    for (const [code, copy] of await allCopies()) {
        const mine = leaves(copy);
        assert.deepEqual(mine.map(([p]) => p), shape, `${code} differs from vi`);
        for (const [p, s] of mine) assert.ok(s.trim().length > 0, `${code}.${p} is empty`);
    }
});

test('every way to help and every cost has its wording', async () => {
    for (const [code, copy] of await allCopies()) {
        for (const id of WAY_IDS) assert.equal(copy.ways[id].length, 3, `${code} ways.${id}`);
        for (const id of COST_IDS) assert.equal(copy.costs[id].length, 2, `${code} costs.${id}`);
        assert.equal(copy.promises.length, 3, `${code} promises`);
    }
});

test('the Vietnamese page says playing is free, nothing is unlocked, and no money is taken', () => {
    const vi = SUPPORT_COPY.vi;
    const all = leaves(vi).map(([, s]) => s).join('\n');
    assert.match(all, /luôn miễn phí/);
    assert.match(all, /không mở khoá việc chơi/);
    assert.match(all, /Không mua để thắng/);
    assert.match(vi.noMoney, /chưa nhận tiền/);
    assert.match(vi.noMoney, /đơn vị thanh toán được cấp phép/);
    assert.match(vi.plusLead, /đơn vị thanh toán được cấp phép/);
    assert.match(vi.plusLead, /Chưa có ngày/);
    assert.match(vi.reportEmpty, /hằng quý/);
});

test('no amount or percentage is made up, and no dark-pattern or gambling wording', async () => {
    for (const [code, copy] of await allCopies()) {
        for (const [p, s] of leaves(copy)) {
            assert.doesNotMatch(s, /\d+\s*%|[$€₫]|\d[\d.,]*\s*(đồng|VND|USD|triệu|tỷ)/i, `${code}.${p} names a figure`);
        }
    }
    const vi = leaves(SUPPORT_COPY.vi).map(([, s]) => s).join('\n').toLowerCase();
    for (const word of ['nhanh tay', 'chỉ hôm nay', 'sắp hết', 'trúng thưởng', 'may mắn', 'đếm ngược']) {
        assert.ok(!vi.includes(word), `vi says "${word}"`);
    }
});

test('the page takes no payment: no form, no card field, no payment link, no request to an API', () => {
    const src = read('src/app/[lang]/support/support-page.tsx') + read('src/app/[lang]/support/page.tsx');
    assert.doesNotMatch(src, /<form|<input|type="(number|tel)"|fetch\(|\/api\//);
    assert.doesNotMatch(src, /card-?number|cc-number|autocomplete="cc|stripe|paypal|momo|vnpay|zalopay|checkout/i);
});

test('the page is in the footer, on /about, in the sitemap, and has its own title', () => {
    assert.ok((SITEMAP_PAGES as readonly string[]).includes('/support'));
    assert.equal(SEO_PATHS.support, '/support');
    assert.equal(seoPageOf('/support'), 'support');
    assert.match(read('src/components/footer.tsx'), /href: '\/support', label: 'footer\.support'/);
    assert.match(read('src/app/[lang]/(legal)/about/about.tsx'), /href="\/support"/);
    assert.match(read('tests/mobile/helpers.mjs'), /'\/support'/);
    for (const code of ['vi', 'en', ...LAZY]) {
        const cat = read(`src/constants/i18n/${code}.ts`);
        for (const key of ['footer.support', 'seo.support.title', 'seo.support.description']) assert.ok(cat.includes(`"${key}"`), `${code} lacks ${key}`);
    }
});
