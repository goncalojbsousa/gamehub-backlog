/**
 * Nhà tài trợ đứng tên sự kiện (docs/nghiep-vu/36-nha-tai-tro-su-kien.md): the form rules, the
 * exclusion list, the link and logo checks, and that the pages say "no prizes, no fees, no betting".
 */
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import {
    ALLOWED_INDUSTRIES,
    EXCLUDED_INDUSTRIES,
    INDUSTRY_KEYS,
    SPONSOR_EVENTS,
    approvalProblems,
    cleanSponsorUrl,
    logoSrc,
    redFlags,
    sniffLogo,
    sponsorInputSchema,
} from '../../src/lib/sponsors/rules';
import { EVENTS_COPY_EN, EVENTS_COPY_VI } from '../../src/app/[lang]/events/copy';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');
const migration = read('prisma/migrations/20270115120000_event_sponsors/migration.sql');
const ok = { eventSlug: 'christmas-2026', name: '  Nhà sách   Sao Mai ', thanks: 'Chúc các bạn một mùa lễ vui!', url: 'https://example.vn/ve-chung-toi?utm_source=game9k&fbclid=x&page=2#top', industry: 'BOOKS_TOYS', logoPath: '', sortOrder: '1' };

test('every event page can carry sponsors, and the allowed industries match the database CHECK', () => {
    assert.deepEqual(SPONSOR_EVENTS.map((e) => e.slug), ['mua-giang-sinh', 'christmas-2026', 'lunar-new-year-2027']);
    for (const k of INDUSTRY_KEYS) assert.ok(migration.includes(`'${k}'`), `${k} missing from the migration`);
    const check = migration.slice(migration.indexOf('"EventSponsor_industry_check"'), migration.indexOf('"EventSponsor_logoPath_check"'));
    for (const bad of ['GAMBLING', 'BETTING', 'ALCOHOL', 'TOBACCO', 'CRYPTO', 'NFT', 'LOAN']) assert.ok(!check.includes(bad), `${bad} is storable`);
});

test('the exclusion list names every industry the owner excluded', () => {
    const all = EXCLUDED_INDUSTRIES.join(' ').toLowerCase();
    for (const w of ['cờ bạc', 'cá cược', 'rượu', 'bia', 'thuốc lá', 'tiền mã hoá', 'nft', 'vay tiêu dùng']) assert.ok(all.includes(w), w);
    const allowed = Object.values(ALLOWED_INDUSTRIES).join(' ').toLowerCase();
    for (const w of ['cờ bạc', 'cá cược', 'rượu', 'thuốc lá', 'crypto', 'vay']) assert.ok(!allowed.includes(w), `${w} in the allowed list`);
    const doc = read('docs/nghiep-vu/36-nha-tai-tro-su-kien.md');
    for (const x of EXCLUDED_INDUSTRIES) assert.ok(doc.includes(x), `doc misses "${x}"`);
});

test('a good form is cleaned: spaces, tracking parameters, fragment', () => {
    const r = sponsorInputSchema.parse(ok);
    assert.equal(r.name, 'Nhà sách Sao Mai');
    assert.equal(r.url, 'https://example.vn/ve-chung-toi?page=2');
    assert.equal(r.logoPath, null);
    assert.equal(r.sortOrder, 1);
});

test('a form the database would refuse is refused first', () => {
    const bad = (patch: Record<string, unknown>) => assert.equal(sponsorInputSchema.safeParse({ ...ok, ...patch }).success, false, JSON.stringify(patch));
    bad({ eventSlug: 'some-other-event' });
    bad({ industry: 'GAMBLING' });
    bad({ industry: 'CRYPTO_NFT' });
    bad({ name: 'A' });
    bad({ name: '<b>Shop</b>' });
    bad({ thanks: 'x'.repeat(121) });
    bad({ url: 'http://example.vn' });
    bad({ url: 'javascript:alert(1)' });
    bad({ url: 'https://user:pw@example.vn' });
    bad({ logoPath: 'https://cdn.example.com/logo.png' });
    bad({ logoPath: '/sponsors/../secret.png' });
    bad({ logoPath: '/sponsors/logo.svg' });
    bad({ extra: 1 });
    assert.ok(sponsorInputSchema.safeParse({ ...ok, url: '', logoPath: '/sponsors/sao-mai.webp' }).success);
});

test('links: https only, no tracking, no local or odd hosts', () => {
    assert.equal(cleanSponsorUrl('https://shop.vn/?gclid=1&utm_medium=x'), 'https://shop.vn/');
    assert.equal(cleanSponsorUrl('https://shop.vn:8443/'), null);
    assert.equal(cleanSponsorUrl('https://localhost/'), null);
    assert.equal(cleanSponsorUrl('ftp://shop.vn/'), null);
    assert.equal(cleanSponsorUrl('not a url'), null);
});

test('red flags: excluded industries and prizes, without flagging ordinary Vietnamese words', () => {
    assert.deepEqual(redFlags('Nhà cái số 1'), ['nha cai']);
    assert.ok(redFlags('Bia Hơi Hà Nội').includes('bia hoi'));
    assert.ok(redFlags('Sàn Crypto').includes('crypto'));
    assert.ok(redFlags('Vay nhanh trong ngày').includes('vay nhanh'));
    assert.ok(redFlags('Tặng quà trúng thưởng').includes('trung thuong'));
    assert.ok(redFlags('https://bet-vn.example/').includes('bet'));
    for (const fine of ['Váy Xinh', 'Nhà sách Bìa Cứng', 'Cuộc thi vẽ thiếu nhi', 'Windows', 'Betty Bakery', 'Cảm ơn các bạn nhỏ!']) assert.deepEqual(redFlags(fine), [], fine);
});

test('approval needs the exclusion check and a clean name, line and link', () => {
    const s = { name: 'Nhà sách Sao Mai', thanks: 'Chúc mùa lễ vui!', url: 'https://saomai.vn/' };
    assert.equal(approvalProblems(s, false).length, 1);
    assert.deepEqual(approvalProblems(s, true), []);
    assert.equal(approvalProblems({ ...s, thanks: 'Giveaway 100 phần quà' }, true).length, 1);
});

test('logos: read from the bytes, SVG and HTML refused; always served from Game9K', () => {
    assert.equal(sniffLogo(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])), 'image/png');
    assert.equal(sniffLogo(new Uint8Array([0xff, 0xd8, 0xff, 0xe0])), 'image/jpeg');
    assert.equal(sniffLogo(new Uint8Array([...Buffer.from('RIFF'), 0, 0, 0, 0, ...Buffer.from('WEBP')])), 'image/webp');
    assert.equal(sniffLogo(new Uint8Array(Buffer.from('<svg onload=alert(1)>'))), null);
    assert.equal(sniffLogo(new Uint8Array(Buffer.from('<html>'))), null);
    const at = new Date('2026-12-20T00:00:00Z');
    assert.equal(logoSrc({ id: 'a', logoPath: '/sponsors/sao-mai.png', hasLogoData: false, updatedAt: at }), '/sponsors/sao-mai.png');
    assert.match(logoSrc({ id: 'a', logoPath: null, hasLogoData: true, updatedAt: at }) ?? '', /^\/api\/sponsors\/a\/logo\?v=/);
    assert.equal(logoSrc({ id: 'a', logoPath: 'https://evil.example/x.png', hasLogoData: false, updatedAt: at }), null);
});

test('the block says: name only, no prizes, no fees, no betting, no player data, no effect on rules or boards', () => {
    assert.match(EVENTS_COPY_VI.title, /^Đồng hành cùng sự kiện$/);
    assert.match(EVENTS_COPY_VI.nameOnly, /chỉ đứng tên/);
    for (const w of ['không giải thưởng', 'không mất phí', 'không cá cược']) assert.ok(EVENTS_COPY_VI.nameOnly.includes(w), w);
    for (const w of ['không nhận dữ liệu người chơi', 'luật chơi', 'bảng xếp hạng']) assert.ok(EVENTS_COPY_VI.noData.includes(w), w);
    for (const w of ['no prizes', 'no fees', 'no betting']) assert.ok(EVENTS_COPY_EN.nameOnly.includes(w), w);
    const langs = readdirSync(new URL('../../src/app/[lang]/events/copy-locales/', import.meta.url)).map((f) => f.replace(/\.ts$/, '')).sort();
    assert.deepEqual(langs, ['ar', 'es', 'fr', 'hi', 'it', 'ja', 'ko', 'pt', 'ru', 'zh']);
});

test('the sponsor link: new tab, rel="sponsored noopener", no referrer; the block shows nothing without sponsors', () => {
    const src = read('src/components/events/event-sponsors.tsx');
    assert.match(src, /target="_blank"/);
    assert.match(src, /rel="sponsored noopener noreferrer"/);
    assert.match(src, /referrerPolicy="no-referrer"/);
    assert.match(src, /if \(!shown\.length\) return null;/);
    assert.ok(!/fetch\(|sendBeacon|navigator\.|record\(/.test(src), 'the block must not track or call out');
});

test('event pages read sponsors on the server, never fail without the table, and the play page has none', () => {
    const server = read('src/lib/sponsors/server.ts');
    assert.equal((server.match(/catch/g) ?? []).length, 2);
    assert.ok(!/player|email|userId/i.test(server.replace(/\/\*\*[\s\S]*?\*\//g, '')), 'no player data near sponsors');
    for (const p of ['src/app/[lang]/events/page.tsx', 'src/app/[lang]/events/[slug]/page.tsx', 'src/app/[lang]/events/christmas-season/page.tsx']) assert.match(read(p), /approvedSponsors/);
    assert.ok(!/sponsor/i.test(read('src/app/[lang]/play/[id]/page.tsx')));
    assert.ok(!/EventSponsor/.test(read('src/app/api/events/[slug]/route.ts')), 'sponsors stay out of the scores API');
});

test('the migration keeps the table private and the approval in the database', () => {
    assert.match(migration, /ALTER TABLE "EventSponsor" ENABLE ROW LEVEL SECURITY/);
    assert.match(migration, /REVOKE ALL ON "EventSponsor" FROM anon, authenticated/);
    assert.match(migration, /event_sponsor\.max/);
    assert.ok(!/player/i.test(migration.replace(/^--.*$/gm, '')), 'no player column');
});
