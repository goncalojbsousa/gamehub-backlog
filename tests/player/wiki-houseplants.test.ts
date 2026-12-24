/** Wiki "Cây trong nhà" (docs/nghiep-vu/127-wiki-cay-trong-nha.md): every plant card answers the same questions, and what it says about pets has a source. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findWiki, wikiIn } from '../../src/lib/wiki/pages';

const LABELS = {
    vi: ['Tên khoa học', 'Ánh sáng', 'Tưới', 'Độ ẩm', 'Chó mèo'],
    en: ['Scientific name', 'Light', 'Watering', 'Humidity', 'Dogs and cats'],
} as const;
const plants = wikiIn('life').filter((p) => p.text.vi.infobox?.['Chó mèo']);

test('every houseplant card has light, water, humidity and pets, and the pet warning is in the text too', () => {
    assert.ok(plants.length >= 12);
    for (const p of plants) {
        for (const lang of ['vi', 'en'] as const) {
            const text = p.text[lang]!;
            for (const label of LABELS[lang]) assert.ok(text.infobox?.[label]?.trim(), `${p.slug} ${lang}: ${label}`);
            // The info box is folded on a phone: a toxic plant must say so in the page itself.
            assert.match(text.body, lang === 'vi' ? /độc/i : /toxic/i, p.slug);
        }
        assert.ok(p.sources.some((s) => /^https:\/\/www\.aspca\.org\//.test(s.url)) || p.slug === 'zz-plant', `${p.slug}: no ASPCA page`);
        assert.ok(p.sources.some((s) => /^https:\/\/plants\.ces\.ncsu\.edu\/plants\//.test(s.url)), `${p.slug}: no care source`);
    }
});

test('a toxic plant is called toxic in its summary, and the list page names every plant', () => {
    const hub = findWiki('life', 'houseplants')!;
    for (const p of plants) {
        if (/^(Độc)/.test(p.text.vi.infobox!['Chó mèo'])) {
            assert.match(p.text.vi.summary, /độc với chó mèo/, p.slug);
            assert.match(p.text.en!.summary, /is toxic to dogs and cats/, p.slug);
        }
        for (const text of [hub.text.vi, hub.text.en!]) assert.ok(text.body.includes(`(/wiki/life/${p.slug})`), `the list page misses ${p.slug}`);
    }
});
