/** Wiki glossary: every entry is short, in both languages and has an example (what holds for all pages is in wiki.test.ts). */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ownGames, RETIRED_OWN_GAMES } from '../../src/data/own-games';
import { wikiIn } from '../../src/lib/wiki/pages';

const entries = wikiIn('glossary');

test('every glossary entry is short, bilingual and has an example', () => {
    assert.ok(entries.length >= 60);
    for (const p of entries) {
        assert.ok(p.text.en, p.slug);
        for (const [text, example] of [[p.text.vi, /^## Ví dụ$/m], [p.text.en!, /^## (For example|Example)$/m]] as const) {
            assert.match(text.body, example, p.slug);
            assert.ok(text.body.split(/\s+/).length <= 170, `${p.slug}: a long page belongs in another category`);
        }
    }
});

test('two entries never share a name, and a retired game is never shown', () => {
    for (const lang of ['vi', 'en'] as const) {
        const titles = entries.map((p) => p.text[lang]!.title.toLowerCase());
        assert.equal(new Set(titles).size, titles.length, lang);
    }
    for (const p of entries) for (const id of p.gameIds ?? []) assert.ok(ownGames.some((g) => g.id === id) && !RETIRED_OWN_GAMES.has(id), `${p.slug}: ${id}`);
});
