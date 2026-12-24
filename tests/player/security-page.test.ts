/**
 * /security and /.well-known/security.txt (docs/nghiep-vu/126-bounty-game9k.md): the file follows
 * RFC 9116 and has not expired, the page is complete in 12 languages, names no reward figure,
 * promises no money to anyone under 18, and names no other game site.
 */
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { SECURITY_COPY, SECURITY_SECTIONS } from '@/src/app/[lang]/(legal)/security/copy';
import { localeCodes } from '@/src/constants/locales';
import { isLocalizablePath } from '@/src/lib/i18n/locale-path';
import { SITEMAP_PAGES } from '@/src/lib/seo/sitemap';
import { SEO_PATHS, seoPageOf } from '@/src/lib/seo/pages';

const PAGE = 'src/app/[lang]/(legal)/security/page.tsx';
const read = (p: string) => readFileSync(p, 'utf8');
const DAY = 86_400_000;

/** Every string of a copy object, with its path. */
function leaves(value: unknown, at = ''): Array<[string, string]> {
    if (typeof value === 'string') return [[at, value]];
    if (Array.isArray(value)) return value.flatMap((v, i) => leaves(v, `${at}[${i}]`));
    return Object.entries(value as object).flatMap(([k, v]) => leaves(v, at ? `${at}.${k}` : k));
}
const all = Object.entries(SECURITY_COPY).flatMap(([code, copy]) => leaves(copy).map(([p, s]) => [`${code}.${p}`, s] as const));

/** The fields of security.txt: "Name: value" lines, comments and blank lines left out. */
function fields(): Array<[string, string]> {
    return read('public/.well-known/security.txt')
        .split(/\r?\n/)
        .filter((l) => l.trim() && !l.startsWith('#'))
        .map((l) => {
            const m = /^([A-Za-z-]+): (\S.*)$/.exec(l);
            assert.ok(m, `not a field: ${l}`);
            return [m[1].toLowerCase(), m[2]];
        });
}
const values = (name: string) => fields().filter(([n]) => n === name).map(([, v]) => v);

test('security.txt follows RFC 9116 and leads to the page', () => {
    assert.deepEqual(values('contact'), ['https://game9k.com/security']);
    assert.deepEqual(values('policy'), ['https://game9k.com/security']);
    assert.deepEqual(values('canonical'), ['https://game9k.com/.well-known/security.txt']);
    assert.deepEqual(values('preferred-languages'), ['vi, en']);
    assert.equal(values('expires').length, 1, 'Expires appears exactly once');
    const known = ['contact', 'expires', 'preferred-languages', 'canonical', 'policy'];
    for (const [name] of fields()) assert.ok(known.includes(name), name);
    assert.doesNotMatch(read('public/.well-known/security.txt'), /@/, 'no email address in the file');
    // The middleware would otherwise look for a Vietnamese page at this address.
    assert.equal(isLocalizablePath('/.well-known/security.txt'), false);
});

test('security.txt has not expired: when this fails, reread /security and move Expires on by less than a year', () => {
    const [expires] = values('expires');
    assert.match(expires, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/);
    const left = Date.parse(expires) - Date.now();
    assert.ok(left > 0, `expired on ${expires}`);
    assert.ok(left < 366 * DAY, 'RFC 9116 recommends less than a year ahead');
});

test('the page exists, in the footer, the sitemap and with its own title in 12 languages', () => {
    assert.ok(existsSync(PAGE));
    assert.ok((SITEMAP_PAGES as readonly string[]).includes('/security'));
    assert.equal(SEO_PATHS.security, '/security');
    assert.equal(seoPageOf('/security'), 'security');
    assert.match(read('src/components/footer.tsx'), /href: '\/security', label: 'footer\.security'/);
    assert.match(read('tests/mobile/helpers.mjs'), /'\/security'/);
    for (const code of Object.keys(SECURITY_COPY)) {
        const cat = read(`src/constants/i18n/${code}.ts`);
        for (const key of ['footer.security', 'seo.security.title', 'seo.security.description']) assert.ok(cat.includes(`"${key}"`), `${code} lacks ${key}`);
    }
});

test('all 12 languages have the same shape as Vietnamese, and only `rules` may have no introduction', () => {
    assert.deepEqual(Object.keys(SECURITY_COPY).sort(), [...localeCodes].sort());
    const shape = leaves(SECURITY_COPY.vi).map(([p]) => p);
    for (const [code, copy] of Object.entries(SECURITY_COPY)) {
        assert.deepEqual(leaves(copy).map(([p]) => p), shape, `${code} differs from vi`);
        assert.deepEqual(Object.keys(copy.sections), [...SECURITY_SECTIONS], code);
        assert.equal(copy.noEmail.split('{link}').length, 2, `${code} noEmail needs one {link}`);
        for (const [p, s] of leaves(copy)) assert.ok(s.trim() || p === 'sections.rules.text', `${code}.${p} is empty`);
        // The same promises everywhere: 90 days, 5 and 15 working days, 30 days, 18 years.
        const { rules, response, credit, reward } = copy.sections;
        assert.match(rules.items[2], /90/, code);
        ['5', '15', '30'].forEach((n, i) => assert.match(response.items[i], new RegExp(`(?<!\\d)${n}(?!\\d)`), `${code} response ${n}`));
        assert.match(credit.text, /18/, code);
        assert.match(reward.text, /18/, code);
        assert.match(copy.sections['out-of-scope'].items[0], /DoS/, code);
    }
});

test('rewards: decided case by case, no figure, no money under 18, no crypto or chance', () => {
    assert.match(SECURITY_COPY.vi.sections.reward.text, /Mức thưởng do Game9K quyết định từng trường hợp/);
    assert.match(SECURITY_COPY.vi.sections.reward.text, /chỉ dành cho người từ 18 tuổi/);
    assert.match(SECURITY_COPY.en.sections.reward.text, /only for people aged 18 or over/);
    for (const [p, s] of all) {
        assert.doesNotMatch(s, /[$€₫£¥]|\d[\d.,]*\s*(đồng|VND|USD|EUR|triệu|tỷ|million)/i, `${p} names a figure`);
        assert.doesNotMatch(s, /crypto|token|NFT|bitcoin|solana|USDT|jackpot|trúng thưởng|quay thưởng|may mắn/i, p);
    }
});

test('no other game site is named, on the page or in security.txt', () => {
    const sites = /\bpoki\b|crazy ?games|\bmsn games\b|miniclip|kongregate|armor ?games|coolmath|gamepix|gamemonetize|game ?distribution|htmlgames|playcombo|gamevui|game24h|\by8\b|itch\.io|mergeos/i;
    for (const [p, s] of all) assert.doesNotMatch(s, sites, p);
    for (const f of [PAGE, 'public/.well-known/security.txt', 'tools/i18n/batches/security-page.json']) assert.doesNotMatch(read(f), sites, f);
});

test('the page is drawn on the server, sends nothing itself, and shows only the site’s own address', () => {
    const src = read(PAGE);
    assert.doesNotMatch(src, /['"]use client['"]|<form|<input|fetch\(|\/api\/|https?:\/\//);
    assert.deepEqual([...new Set((src.match(/[\w.+-]+@[\w-]+\.[a-z.]+/g) ?? []))], ['admin@game9k.com']);
    for (const [p, s] of all) assert.doesNotMatch(s, /@/, p);
});
