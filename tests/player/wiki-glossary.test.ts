/** Wiki glossary: every entry is short, stands on its own, is in both languages and points at things that exist. */
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { ownGames, RETIRED_OWN_GAMES } from '../../src/data/own-games';
import type { WikiPage } from '../../src/lib/wiki/types';

const data = path.resolve(__dirname, '../../src/data');
const dir = path.join(data, 'wiki/glossary');
const files = readdirSync(dir).filter((f) => f.endsWith('.ts')).map((f) => f.slice(0, -3));
const load = async () => Promise.all(files.map(async (slug) => {
    const mod = await import(path.join(dir, `${slug}.ts`));
    return { file: slug, page: (mod.default?.default ?? mod.default) as WikiPage };
}));

test('every glossary entry is short, bilingual and has an example', async () => {
    for (const { file, page } of await load()) {
        assert.match(file, /^[a-z0-9]+(-[a-z0-9]+)*$/);
        assert.equal(page.slug, file);
        assert.equal(page.category, 'glossary');
        assert.equal(page.reviewedBy, undefined, `${file}: only a real reviewer may sign`);
        assert.ok(page.text.en, file);
        for (const [text, example] of [[page.text.vi, '## Ví dụ'], [page.text.en!, '## Example']] as const) {
            assert.ok(text.title && text.summary.length <= 160, `${file}: summary of ${text.summary.length} letters`);
            assert.ok(text.body.includes(example), `${file}: ${example}`);
            assert.ok(text.body.split(/\s+/).length <= 170, `${file}: a long page belongs in another category`);
        }
    }
});

test('every glossary link leads somewhere', async () => {
    for (const { file, page } of await load()) {
        for (const id of page.gameIds ?? []) assert.ok(ownGames.some((g) => g.id === id) && !RETIRED_OWN_GAMES.has(id), `${file}: ${id}`);
        for (const ref of page.related ?? []) {
            // The longer pages of the other categories arrive in their own pull requests: only their shape is checked here.
            if (ref.startsWith('glossary/')) assert.ok(ref !== `glossary/${file}` && existsSync(path.join(data, 'wiki', `${ref}.ts`)), `${file}: ${ref}`);
            else assert.match(ref, /^(games|studios|space|life|chemistry|world|events)\/[a-z0-9]+(-[a-z0-9]+)*$/, file);
        }
        for (const slug of page.newsSlugs ?? []) assert.ok(existsSync(path.join(data, 'news', `${slug}.ts`)), `${file}: ${slug}`);
        for (const s of page.sources) assert.match(s.url, /^https:\/\/(?!\w+\.wikipedia\.org)/, file);
    }
});

test('the content rules hold (docs/quy-tac/02)', async () => {
    const banned = /nobel|đỏ đen|cờ bạc|casino|poker|may rủi|trúng thưởng|\bnft\b|crypto|blockchain|ngoài hành tinh|\baliens?\b|\bufo\b|kỳ bí|đã kiểm chứng|đừng bỏ lỡ|don.t miss|máu me|chíp|ung thư|cancer|chúa|kinh thánh|chương trình của bộ|loài virus/i;
    for (const { file, page } of await load()) {
        for (const t of [page.text.vi, page.text.en!]) assert.doesNotMatch([t.title, t.summary, t.body].join(' '), banned, file);
    }
});
