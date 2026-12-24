/** Wiki "Chó mèo trong nhà" (docs/nghiep-vu/128-wiki-cho-meo-trong-nha.md): each danger card says who, why and what to do, and never plays the vet. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findWiki, wikiIn } from '../../src/lib/wiki/pages';
import { sitemapEntries } from '../../src/lib/seo/sitemap-data';

const cards = wikiIn('life').filter((p) => p.text.vi.infobox?.['Nghi ăn phải']);
const hub = findWiki('life', 'pets-at-home')!;
const texts = [...cards, hub].flatMap((p) => [p.text.vi, p.text.en!].map((t) => ({ at: `${p.slug}: ${t.title}`, all: [t.title, t.summary, t.body, ...Object.entries(t.infobox ?? {}).flat()].join('\n') })));

test('every danger card names the substance, the animal and the signs, and ends in the same advice', () => {
    assert.ok(cards.length >= 10);
    for (const p of cards) {
        for (const label of ['Chất gây hại', 'Loài bị ảnh hưởng', 'Dấu hiệu hay gặp']) assert.ok(p.text.vi.infobox![label].trim(), `${p.slug}: ${label}`);
        for (const label of ['What does harm', 'Who is affected', 'Common signs']) assert.ok(p.text.en!.infobox![label].trim(), `${p.slug}: ${label}`);
        assert.ok(p.text.vi.body.includes('Nghi ăn phải: gọi bác sĩ thú y ngay.'), p.slug);
        assert.match(p.text.en!.body, /call a vet right away/, p.slug);
        // Vets, universities and public agencies only.
        assert.ok(p.sources.length >= 2, p.slug);
        for (const s of p.sources) assert.match(s.url, /^https:\/\/www\.(aspca\.org|fda\.gov|vet\.cornell\.edu)\//, p.slug);
        for (const text of [hub.text.vi, hub.text.en!]) assert.ok(text.body.includes(`(/wiki/life/${p.slug})`), `the list page misses ${p.slug}`);
    }
});

test('no doses, no home treatment, no phone numbers', () => {
    for (const { at, all } of texts) {
        assert.doesNotMatch(all, /\d+([.,]\d+)?\s?(mg|g|gram|kg|ml|ounces?|oz|pounds?|lb|thìa|muỗng|teaspoons?)\b/i, `${at}: a dose`);
        assert.doesNotMatch(all, /gây nôn|móc họng|than hoạt|oxy già|induce vomiting|charcoal|peroxide/i, `${at}: home treatment`);
        assert.doesNotMatch(all, /\d{3}[\s.)-]*\d{3}[\s.-]*\d{3,4}/, `${at}: a phone number`);
        // Name the season (Tết, Giáng Sinh): public pages leave the word "lễ" out (docs/quy-tac/01).
        assert.doesNotMatch(all, /(?<!\p{L})lễ(?!\p{L})/iu, `${at}: "lễ"`);
    }
});

test('Chip is a fox here too, and both list pages point at each other', () => {
    assert.match(hub.text.vi.body, /Mình là cáo/);
    assert.match(hub.text.en!.body, /I am a fox/);
    assert.ok(hub.related?.includes('life/houseplants') && findWiki('life', 'houseplants')!.related?.includes('life/pets-at-home'));
});

test('the sitemap has the list page and every card in both languages', async () => {
    const locs = (await sitemapEntries('pages')).map((e) => e.loc);
    for (const p of [hub, ...cards]) for (const prefix of ['', '/en']) assert.ok(locs.some((l) => l.endsWith(`${prefix}/wiki/life/${p.slug}`)), `${prefix} ${p.slug}`);
});
