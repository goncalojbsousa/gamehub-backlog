/**
 * /press, the press kit (docs/press/README.md): listed in the sitemap and the footer, labels in
 * all 12 languages, every downloadable file present and taken unchanged from the approved
 * drawings, texts with the right length, and the owner's "[chủ dự án điền]" slots never shown.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { PRESS_COPY, FACT_IDS, type PressCopy } from '@/src/app/[lang]/press/copy';
import { OWNER_FACTS, isFilled } from '@/src/app/[lang]/press/facts';
import { PRESS_DRAWINGS, PRESS_SHOTS, PRESS_TEXTS, pressFiles } from '@/src/app/[lang]/press/files';
import { SITEMAP_PAGES } from '@/src/lib/seo/sitemap';
import { SEO_PAGES, SEO_PATHS, seoPageOf } from '@/src/lib/seo/pages';
import { boilerplates, parsePress, plainText, withoutSlotText } from '@/src/lib/press/markdown';
import { libraryCount, libraryFloor, ownOnShelf } from '@/src/lib/press/game-count';

const LAZY = ['zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it'] as const;
const CATALOGUES = ['vi', 'en', ...LAZY] as const;
const read = (p: string) => readFileSync(p, 'utf8');
const SLOT_WORDS = /chủ dự án điền/i;

async function allCopies(): Promise<Array<[string, PressCopy]>> {
    const lazy = await Promise.all(LAZY.map(async (code) => [code, (await import(`@/src/app/[lang]/press/copy-locales/${code}`)).default as PressCopy] as [string, PressCopy]));
    return [['vi', PRESS_COPY.vi], ['en', PRESS_COPY.en], ...lazy];
}

function leaves(value: unknown, at = ''): Array<[string, string]> {
    if (typeof value === 'string') return [[at, value]];
    if (Array.isArray(value)) return value.flatMap((v, i) => leaves(v, `${at}[${i}]`));
    if (value && typeof value === 'object') return Object.entries(value).flatMap(([k, v]) => leaves(v, at ? `${at}.${k}` : k));
    return [];
}

test('/press is in the sitemap, has its own title and description, and the footer links to it', () => {
    assert.ok((SITEMAP_PAGES as readonly string[]).includes('/press'));
    assert.equal(SEO_PATHS.press, '/press');
    assert.equal(seoPageOf('/press'), 'press');
    assert.deepEqual(SEO_PAGES.press, { title: 'seo.press.title', description: 'seo.press.description' });
    assert.match(read('src/components/footer.tsx'), /href: '\/press', label: 'footer\.press'/);
});

test('the footer and SEO keys exist in all 12 catalogues', () => {
    for (const code of CATALOGUES) {
        const src = read(`src/constants/i18n/${code}.ts`);
        for (const key of ['footer.press', 'seo.press.title', 'seo.press.description']) assert.ok(src.includes(`"${key}":`), `${code} lacks ${key}`);
    }
});

test('the page labels exist in all 12 languages, same shape, nothing empty, Chip written right', async () => {
    const shape = leaves(PRESS_COPY.vi).map(([p]) => p);
    for (const [code, copy] of await allCopies()) {
        const mine = leaves(copy);
        assert.deepEqual(mine.map(([p]) => p), shape, `${code} differs from vi`);
        for (const [p, s] of mine) {
            assert.ok(s.trim().length > 0, `${code}.${p} is empty`);
            assert.doesNotMatch(s, SLOT_WORDS, `${code}.${p} shows an owner slot`);
            assert.doesNotMatch(s, /Chíp|奇普|チップ|칩|Чип|चिप|تشيب/, `${code}.${p}: write "Chip"`);
        }
        for (const id of FACT_IDS) assert.ok(copy.facts[id], `${code} facts.${id}`);
        assert.ok(copy.values.mascot.includes('Chip'), `${code} mascot names Chip`);
    }
});

test('every file the page offers exists, the kit stays light, drawings are the approved files unchanged', () => {
    for (const f of pressFiles()) assert.ok(existsSync(path.join('public', f)), `missing public${f}`);
    let total = 0;
    const walk = (dir: string) => {
        for (const n of readdirSync(dir)) {
            const f = path.join(dir, n);
            if (statSync(f).isDirectory()) walk(f);
            else total += statSync(f).size;
        }
    };
    walk('public/press');
    assert.ok(total < 4 * 1024 * 1024, `public/press is ${(total / 1024 / 1024).toFixed(1)} MB`);
    assert.ok(statSync('public/press/game9k-press-kit.zip').size > 100 * 1024, 'the zip looks empty');
    assert.equal(JSON.parse(read('src/app/[lang]/press/kit-meta.json')).zipBytes, statSync('public/press/game9k-press-kit.zip').size, 'kit-meta.json is stale: run tools/press/build-kit.mjs');
    assert.match(read('next.config.mjs'), /outputFileTracingIncludes: { '\/\[lang\]\/press': \['\.\/docs\/press\/\*\.md'\] \}/, 'docs/press must ship with /press');
    const hash = (p: string) => createHash('sha256').update(readFileSync(p)).digest('hex');
    for (const d of PRESS_DRAWINGS) assert.equal(hash(`public/press/${d.name}.svg`), hash(d.source), `${d.name}.svg must be ${d.source} unchanged`);
    assert.equal(PRESS_SHOTS.length, 5);
});

test('ready-made descriptions: 50, 100 and 250 words (±15%) in Vietnamese and English', () => {
    for (const lang of ['vi', 'en']) {
        const parts = boilerplates(parsePress(read(`docs/press/boilerplate.${lang}.md`)));
        assert.deepEqual(parts.map((p) => p.words), [50, 100, 250], lang);
        for (const p of parts) {
            const n = p.paragraphs.join(' ').split(/\s+/).filter(Boolean).length;
            assert.ok(Math.abs(n - p.words) <= p.words * 0.15, `${lang} ${p.words}: ${n} words`);
        }
    }
});

test('texts for readers: slots never shown, numbers filled, and the files match docs/press', () => {
    for (const t of PRESS_TEXTS) {
        const values = { games: libraryFloor().toLocaleString(t.lang), ownGames: ownOnShelf().toLocaleString(t.lang) };
        const text = plainText(read(`docs/press/${t.source}`), t.lang, values);
        assert.doesNotMatch(text, SLOT_WORDS, t.name);
        assert.doesNotMatch(text, /\{\w+\}/, `${t.name} has an unfilled number`);
        assert.equal(read(`public/press/texts/${t.name}.txt`), text, `${t.name}.txt is stale: run node --import tsx tools/press/build-kit.mjs`);
    }
});

test('the page receives the texts without the slot wording', () => {
    for (const lang of ['vi', 'en']) {
        for (const f of ['boilerplate', 'launch-release']) {
            const doc = withoutSlotText(parsePress(read(`docs/press/${f}.${lang}.md`)));
            assert.doesNotMatch(JSON.stringify(doc), SLOT_WORDS, `${f}.${lang}`);
        }
    }
});

test('one game figure everywhere: the figure the owner fixed, "over 1,970", true while the catalogue holds that many', () => {
    assert.equal(libraryFloor(), 1970, 'the owner fixed "hơn 1.970" (22/12/2026); only the owner changes it');
    assert.ok(libraryFloor() <= libraryCount(), 'the published "over" figure must not exceed the catalogue');
    assert.ok(libraryCount() >= 1970, `catalogue fell to ${libraryCount()}: tell the owner, the published figure is "hơn 1.970"`);
    assert.match(read('src/app/[lang]/press/page.tsx'), /games=\{libraryFloor\(\)\}/);
    assert.equal(PRESS_COPY.vi.values.games, 'Hơn {n} game');
    assert.equal(PRESS_COPY.en.values.games, 'Over {n} games');
    for (const f of ['boilerplate.vi.md', 'boilerplate.en.md', 'launch-release.vi.md', 'launch-release.en.md']) {
        const md = read(`docs/press/${f}`);
        assert.match(md, /\{games\}/, `${f} names the game figure`);
        assert.doesNotMatch(md.replace(/<!--[\s\S]*?-->/g, ''), /\b(339|305|1[.,]?500|1[.,]?957|2[.,]?177|20[.,]?000)\b/, `${f}: use {games}, not a typed number`);
    }
});

test('the release keeps the owner slots for the place, date, founder quote and press contact', () => {
    for (const lang of ['vi', 'en']) {
        const md = read(`docs/press/launch-release.${lang}.md`).replace(/<!--[\s\S]*?-->/g, '');
        assert.ok((md.match(/\[chủ dự án điền/g) ?? []).length >= 4, lang);
        assert.doesNotMatch(md, /NFT|token|gacha|UFO|người ngoài hành tinh|alien|kiếm tiền|play to earn/i, lang);
    }
});

test('the page code never prints an owner slot and loads no outside script', () => {
    const page = read('src/app/[lang]/press/press-page.tsx') + read('src/app/[lang]/press/page.tsx');
    assert.doesNotMatch(page, SLOT_WORDS);
    assert.doesNotMatch(page, /<script|next\/script/i);
    for (const url of page.match(/https?:\/\/[^\s'"`)]+/g) ?? []) assert.match(url, /^https:\/\/game9k\.com/, url);
    // No made-up facts: until the owner fills them, these stay slots.
    for (const [k, v] of Object.entries(OWNER_FACTS)) if (!isFilled(v)) assert.equal(v, '[chủ dự án điền]', k);
});
