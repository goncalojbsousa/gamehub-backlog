/** Wiki Game9K (docs/nghiep-vu/117-wiki-game9k.md): every page is complete, honest about its sources and leads somewhere real. */
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { getPlayComboGame } from '../../src/data/playcombo-games';
import { PAGES } from '../../src/lib/wiki/all.generated';
import { madeByFact } from '../../src/components/made-by/bits';
import { MADE_BY_COPY } from '../../src/components/made-by/copy';
import { inline, parseMarkdown, plain } from '../../src/lib/wiki/markdown';
import { WIKI, WIKI_CATEGORIES, dayPicks, findWiki, readingMinutes, relatedWiki, wikiIn, wikiKey, wikiOfGame, wikiPath, wikiText, wordOfDay } from '../../src/lib/wiki/pages';
import { foldWiki, searchWiki } from '../../src/lib/wiki/search';
import { wikiJsonLd, wikiMetadata } from '../../src/lib/wiki/seo';
import { linkTerms, termsFor } from '../../src/lib/wiki/terms';
import { sitemapEntries } from '../../src/lib/seo/sitemap-data';
import type { WikiPage, WikiText } from '../../src/lib/wiki/types';

const ROOT = path.resolve(__dirname, '../..');
const DATA = path.join(ROOT, 'src/data/wiki');
const texts = (p: WikiPage): WikiText[] => [p.text.vi, ...(p.text.en ? [p.text.en] : [])];
const words = (t: WikiText): string => [t.title, t.summary, t.body, ...Object.entries(t.infobox ?? {}).flat(), ...(t.quiz ?? []).flatMap((q) => [q.ask, ...q.options, q.why])].join('\n');
const DAY = /^\d{4}-\d{2}-\d{2}$/;

test('every file is a page; its folder and name are its category and slug', () => {
    const files = readdirSync(DATA).flatMap((dir) => readdirSync(path.join(DATA, dir)).map((f) => `${dir}/${f.replace(/\.ts$/, '')}`));
    assert.deepEqual(Object.keys(PAGES).sort(), files.sort(), 'run node tools/wiki/list.cjs');
    for (const [file, page] of Object.entries(PAGES)) {
        assert.equal(wikiKey(page), file);
        assert.ok(WIKI_CATEGORIES.includes(page.category), file);
        assert.match(page.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/, file);
        assert.match(page.updated, DAY, file);
    }
    assert.equal(new Set(WIKI_CATEGORIES).size, 8);
});

test('every page has its Vietnamese text, a one-line summary and a body with headings the page can draw', () => {
    for (const p of WIKI) {
        for (const t of texts(p)) {
            const at = `${wikiKey(p)}: ${t.title}`;
            assert.ok(t.title.trim() && t.body.trim(), at);
            assert.ok(t.summary.length >= 40 && t.summary.length <= 160 && !t.summary.includes('\n'), `${at}: summary of ${t.summary.length} letters`);
            assert.doesNotMatch(t.body, /<\/?[a-z!]/i, `${at}: raw HTML`);
            assert.doesNotMatch(t.body, /!\[/, `${at}: pictures are not supported`);
            assert.doesNotMatch(t.body, /^(#|#{4,})\s/m, `${at}: only ## and ###`);
            assert.doesNotMatch(t.body, /^\s*(---+|```|\*\*\*)\s*$/m, `${at}: no rules or code blocks`);
            // What Markdown left over would show as stray signs.
            const shown = JSON.stringify(parseMarkdown(t.body));
            assert.doesNotMatch(shown, /\*\*|\]\(/, `${at}: unread Markdown`);
        }
    }
});

test('links inside a page: sites by https, our own pages without a language, wiki pages that exist', () => {
    for (const p of WIKI) {
        for (const t of texts(p)) {
            for (const [, href] of t.body.matchAll(/\]\(([^)\s]+)\)?/g)) {
                assert.match(href, /^(https:\/\/|\/(?!\/))/, `${wikiKey(p)}: ${href}`);
                assert.doesNotMatch(href, /^\/(vi|en)(\/|$)/, `${wikiKey(p)}: ${href} (the language is added by the page)`);
                const wiki = /^\/wiki\/([a-z]+)\/([a-z0-9-]+)$/.exec(href);
                if (wiki) assert.ok(findWiki(wiki[1], wiki[2]), `${wikiKey(p)}: no page at ${href}`);
            }
        }
    }
});

test('related pages, articles of Chip and games are real', () => {
    for (const p of WIKI) {
        for (const key of p.related ?? []) {
            assert.ok(PAGES[key], `${wikiKey(p)}: related "${key}" does not exist`);
            assert.notEqual(key, wikiKey(p), 'a page is not related to itself');
        }
        for (const slug of p.newsSlugs ?? []) assert.ok(existsSync(path.join(ROOT, `src/data/news/${slug}.ts`)), `${wikiKey(p)}: no article ${slug}`);
        // A studio's game ("st-…") lives in the database.
        for (const id of p.gameIds ?? []) assert.ok(id.startsWith('st-') || getPlayComboGame(id), `${wikiKey(p)}: no game ${id} on the site`);
        if (p.category === 'games') assert.ok(p.gameIds?.length, `${wikiKey(p)}: a game page names its game`);
    }
    const games = wikiIn('games').map((p) => p.gameIds![0]);
    assert.equal(new Set(games).size, games.length, 'two wiki pages for one game');
});

test('science pages name their sources; nobody signs a review by hand', () => {
    for (const p of WIKI) {
        if (['space', 'life', 'chemistry'].includes(p.category)) assert.ok(p.sources.length >= 1, `${wikiKey(p)}: at least one source`);
        for (const s of p.sources) {
            assert.ok(s.title.trim(), wikiKey(p));
            assert.match(s.url, /^https?:\/\//, wikiKey(p));
            assert.match(s.accessed, DAY, wikiKey(p));
            assert.doesNotMatch(s.url, /wikipedia\.org|wiktionary\.org|fandom\.com/i, `${wikiKey(p)}: name the original source`);
        }
        assert.equal(new Set(p.sources.map((s) => s.url)).size, p.sources.length, `${wikiKey(p)}: a source twice`);
        assert.equal(p.reviewedBy, undefined, `${wikiKey(p)}: only a real reviewer signs, in a PR of their own`);
    }
});

test('the content rules hold (docs/quy-tac/02)', () => {
    const exact = /Chíp|CHÍP|Chúa|Lễ |Kinh Thánh|\bBible\b/;
    // Pages may list what Game9K does not take (gambling, gore…), so those words themselves are left to the reviewer.
    const any = /nobel|ung thư|cancer|theo chương trình của bộ|đã kiểm chứng kiến thức|trúng thưởng|vòng quay may mắn|\bnft\b|crypto|người ngoài hành tinh|\balien|\bufo\b|đĩa bay|nhận thưởng/i;
    // Other game sites are never named.
    const sites = /\bpoki\b|crazy ?games|\bmsn games\b|\bminiclip\b|\bkongregate\b|\barmor ?games\b|\bcoolmath|\bgamepix\b|gamemonetize|game ?distribution|htmlgames|playcombo|\bgamevui\b|\bgame24h\b|\by8\b|\bitch\.io\b/i;
    for (const p of WIKI) {
        for (const t of texts(p)) {
            for (const banned of [exact, any, sites]) assert.doesNotMatch(words(t), banned, `${wikiKey(p)} (${t.title})`);
        }
    }
});

test('"Chip đố bạn": every question has one right answer and a reason; nothing is graded, timed, saved or sent', () => {
    for (const p of WIKI) {
        for (const t of texts(p)) {
            for (const q of t.quiz ?? []) {
                const at = `${wikiKey(p)}: ${q.ask}`;
                assert.ok(q.ask.trim() && q.why.trim(), at);
                assert.ok(q.options.length >= 3 && q.options.length <= 4 && new Set(q.options).size === q.options.length, at);
                assert.ok(Number.isInteger(q.answer) && q.options[q.answer], at);
            }
            // The right one does not always stand in the same place.
            if (t.quiz && t.quiz.length > 3) assert.ok(new Set(t.quiz.map((q) => q.answer)).size >= 3, wikiKey(p));
        }
    }
    const { vi, en } = findWiki('world', 'eighteen-generations')!.text;
    assert.equal(vi.quiz?.length, 10);
    assert.deepEqual(en?.quiz?.map((q) => q.answer), vi.quiz?.map((q) => q.answer), 'the same questions in both languages');
    assert.doesNotMatch(readFileSync(path.join(ROOT, 'src/components/wiki/wiki-quiz.tsx'), 'utf8'), /fetch\(|\/api\/|localStorage|setTimeout|setInterval|Math\.random|<input/);
});

test('"Ai làm game này" in the info box: what was declared, nothing before that, and never written by hand', () => {
    const { vi, en } = MADE_BY_COPY;
    // Not known (no database) or not declared: no row.
    assert.equal(madeByFact(null, vi, 'vi', 'own'), null);
    assert.equal(madeByFact({ state: 'undeclared' }, vi, 'vi', 'own'), null);
    assert.equal(madeByFact({ state: 'pending' }, vi, 'vi', 'studio'), vi.pending);
    const view = { state: 'confirmed', madeBy: { art: 'HUMAN', text: 'HUMAN', voice: 'NONE', code: 'ASSISTED' } } as const;
    assert.equal(madeByFact(view, vi, 'vi', 'own'), 'Người làm: hình ảnh, chữ và lời thoại · Người làm, có AI hỗ trợ: mã · Chưa khai báo: âm thanh và nhạc · Theo lời khai của Game9K.');
    assert.match(madeByFact(view, en, 'en', 'studio')!, /^Made by people: images, text and dialogue · .*As declared by the studio\.$/);
    for (const p of WIKI) for (const t of texts(p)) for (const label of [vi.title, en.title]) assert.ok(!(label in (t.infobox ?? {})), `${wikiKey(p)}: "${label}" comes from the declaration`);
});

test('Markdown: headings, nested lists, tables, quotes and links; HTML and odd schemes stay text', () => {
    const blocks = parseMarkdown('## Một\n\nDòng *nghiêng*\nnối tiếp **đậm**.\n\n- a\n  - b\n- c\n\n| x | y |\n| --- | ---: |\n| 1 | 2 |\n\n> trích\n\n### Hai\n1. một\n2. hai');
    assert.deepEqual(blocks.map((b) => b.kind), ['heading', 'paragraph', 'list', 'table', 'quote', 'heading', 'list']);
    const [h, para, list, table, , h3, ol] = blocks;
    assert.ok(h.kind === 'heading' && h.id === 'section-1' && h.level === 2);
    assert.ok(h3.kind === 'heading' && h3.id === 'section-2' && h3.level === 3);
    assert.ok(para.kind === 'paragraph' && plain(para.text) === 'Dòng nghiêng nối tiếp đậm.');
    assert.ok(list.kind === 'list' && list.items.length === 2 && list.items[0].sub?.items.length === 1);
    assert.ok(table.kind === 'table' && table.align[1] === 'right' && plain(table.rows[0][1]) === '2');
    assert.ok(ol.kind === 'list' && ol.ordered);
    assert.deepEqual(inline('[x](javascript:alert)'), [{ kind: 'text', text: 'x' }]);
    assert.deepEqual(inline('[x](//evil.example)'), [{ kind: 'text', text: 'x' }]);
    assert.deepEqual(inline('<b>x</b>'), [{ kind: 'text', text: '<b>x</b>' }]);
    const [link] = inline('[Moon](https://example.org/a_(b))');
    assert.ok(link.kind === 'link' && link.external && link.href === 'https://example.org/a_(b)');
    // Whatever the text, nothing is written as HTML.
    for (const f of ['src/components/wiki/markdown-body.tsx', 'src/app/[lang]/wiki/[category]/[slug]/page.tsx']) assert.doesNotMatch(readFileSync(path.join(ROOT, f), 'utf8'), /dangerouslySetInnerHTML/);
    assert.match(readFileSync(path.join(ROOT, 'src/components/wiki/markdown-body.tsx'), 'utf8'), /rel="noopener nofollow"/);
});

test('"Chip giải thích": the first mention of a glossary word, longest name first, never in headings or links', () => {
    const term = (title: string) => ({ title, summary: `${title} là…`, href: '/wiki/glossary/x' });
    const found = (md: string, titles: string[], lang: 'vi' | 'en' = 'vi') =>
        [...JSON.stringify(linkTerms(parseMarkdown(md), titles.map(term), lang)).matchAll(/"kind":"term","text":"([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(found('## Tế bào\n\nMỗi **tế bào** có tế bào chất.\n\n- Tế bào', ['Tế bào']), ['tế bào']);
    // "hoá học" inside the longer name is not a second word.
    assert.deepEqual(found('Phản ứng hoá học là gì? Phản ứng hoá học!', ['Hoá học', 'Phản ứng hoá học']), ['Phản ứng hoá học']);
    assert.deepEqual(found('[quỹ đạo](/wiki/a/b) `quỹ đạo` quỹ đạo', ['Quỹ đạo']), ['quỹ đạo']);
    assert.deepEqual(found('Genetic cells and viruses', ['Gene', 'Cell', 'Virus'], 'en'), ['cells', 'viruses']);
    // Other names lead to the same card; once per page whichever name comes first.
    const gravity = { ...term('Trọng lực'), also: ['lực hấp dẫn', 'lực hút Trái Đất'] };
    const names = JSON.stringify(linkTerms(parseMarkdown('Lực hút Trái Đất, lực hấp dẫn, trọng lực.'), [gravity], 'vi'));
    assert.deepEqual([...names.matchAll(/"kind":"term","text":"([^"]+)"/g)].map((m) => m[1]), ['Lực hút Trái Đất']);
    // An everyday word is left alone; its more exact name is not.
    const loop = { ...term('Loop'), common: true, also: ['program loop'] };
    const spots = (list: Parameters<typeof linkTerms>[1]) => [...JSON.stringify(linkTerms(parseMarkdown('Run a loop. A program loop repeats.'), list, 'en')).matchAll(/"kind":"term","text":"([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(spots([loop]), ['program loop']);
    assert.deepEqual(spots([{ ...loop, also: [] }]), []);
    for (const p of WIKI) if (p.commonTitle) assert.equal(p.category, 'glossary', `${wikiKey(p)}: commonTitle is for the glossary`);
    const also = termsFor(findWiki('world', 'chip')!, 'vi').find((t) => t.href === '/wiki/glossary/gravity');
    assert.ok(also?.also?.includes('lực hấp dẫn'), 'read from the info box');
    for (const p of WIKI) {
        const terms = termsFor(p, 'vi');
        assert.ok(terms.every((t) => t.href !== wikiPath(p) && t.title !== p.text.vi.title), wikiKey(p));
        // The words of the page stay as they were written.
        const text = (md: ReturnType<typeof parseMarkdown>) => md.map((b) => (b.kind === 'paragraph' ? plain(b.text) : '')).join('|').normalize('NFC');
        const blocks = parseMarkdown(p.text.vi.body);
        assert.equal(text(linkTerms(blocks, terms, 'vi')), text(blocks), wikiKey(p));
    }
    // No AI and no request behind the card.
    assert.doesNotMatch(readFileSync(path.join(ROOT, 'src/components/wiki/term-card.tsx'), 'utf8'), /fetch\(|\/api\//);
});

test('"Chip chọn hôm nay": the same books all day, each from another section; reading time from the length', () => {
    const picks = dayPicks(new Date('2026-12-24T00:05:00+07:00'), 3);
    assert.deepEqual(dayPicks(new Date('2026-12-24T23:55:00+07:00'), 3), picks);
    assert.equal(new Set(picks.map((p) => p.category)).size, picks.length);
    assert.notDeepEqual(dayPicks(new Date('2026-12-25T12:00:00+07:00'), 3), picks);
    assert.equal(readingMinutes({ body: 'một hai' }), 1);
    assert.equal(readingMinutes({ body: 'chữ '.repeat(600) }), 3);
});

test('"Từ trong ngày" is the same all day in Vietnam and comes from the glossary', () => {
    const morning = wordOfDay(new Date('2026-12-24T00:05:00+07:00'));
    assert.equal(morning?.category, 'glossary');
    assert.equal(wordOfDay(new Date('2026-12-24T23:55:00+07:00')), morning);
});

test('search finds pages without diacritics, in either language, titles first', () => {
    const items = [
        { href: '/a', title: 'Chip', summary: 'Chú cáo nhìn Mặt Trăng.', category: 'world' },
        { href: '/b', title: 'Mặt Trăng', summary: 'Quay quanh Trái Đất.', category: 'space', also: 'The Moon' },
    ];
    assert.equal(foldWiki('Đất  ĐỎ!'), 'dat do');
    assert.deepEqual(searchWiki(items, 'mat trang').map((x) => x.href), ['/b', '/a']);
    assert.deepEqual(searchWiki(items, 'moon').map((x) => x.href), ['/b']);
    assert.deepEqual(searchWiki(items, '   '), []);
    assert.deepEqual(searchWiki(items, 'zzz'), []);
});

test('search engines: each page in the languages it is written in; a page without English is noindex there', async () => {
    const entries = (await sitemapEntries('pages')).filter((e) => /\/wiki(\/|$)/.test(e.loc));
    const lists = 1 + WIKI_CATEGORIES.filter((c) => wikiIn(c).length).length;
    assert.equal(entries.length, lists * 2 + WIKI.reduce((n, p) => n + texts(p).length, 0));

    const full = WIKI.find((p) => p.text.en)!;
    assert.equal(wikiMetadata(full, 'en').alternates?.canonical, `/en${wikiPath(full)}`);
    assert.deepEqual(Object.keys(wikiMetadata(full, 'vi').alternates?.languages ?? {}), ['vi', 'en', 'x-default']);
    assert.equal(wikiMetadata(full, 'ja').alternates?.canonical, `/en${wikiPath(full)}`);

    const half: WikiPage = { ...full, text: { vi: full.text.vi } };
    assert.equal(wikiText(half, 'en').lang, 'vi');
    assert.equal(wikiMetadata(half, 'vi').robots, undefined);
    assert.deepEqual(wikiMetadata(half, 'en').robots, { index: false, follow: true });
    assert.equal(wikiMetadata(half, 'en').alternates?.canonical, wikiPath(full));

    for (const p of WIKI) assert.equal(wikiJsonLd(p, 'vi')['@type'], p.category === 'glossary' ? 'DefinedTerm' : 'Article', wikiKey(p));
});

test('a game page finds its wiki page; related pages never include the page itself', () => {
    for (const p of wikiIn('games')) assert.equal(wikiOfGame(p.gameIds![0]), p);
    assert.equal(wikiOfGame('no-such-game'), undefined);
    for (const p of WIKI) assert.ok(!relatedWiki(p, 6).includes(p));
    assert.match(readFileSync(path.join(ROOT, 'src/app/[lang]/play/[id]/page.tsx'), 'utf8'), /<WikiInvite gameId=\{game\.id\}/);
    assert.match(readFileSync(path.join(ROOT, 'src/components/footer.tsx'), 'utf8'), /href: '\/wiki'/);
});
