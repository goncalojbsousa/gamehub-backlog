/**
 * Vietnamese strings by need (docs/research/giam-nang-trang-chu.md): each page
 * carries only the strings its files name, through tools/i18n/vi-split.cjs.
 * These tests keep the build's reading of vi.ts and of the source files honest.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import vi from '../../src/constants/i18n/vi';
import split from '../../tools/i18n/vi-split.cjs';

const ROOT = path.resolve(__dirname, '../..');

test('the build reads every Vietnamese string exactly as vi.ts holds it', () => {
    const strings: Map<string, string> = split.parseCatalogue(readFileSync(path.join(ROOT, 'src/constants/i18n/vi.ts'), 'utf8'));
    assert.equal(strings.size, Object.keys(vi).length);
    for (const [key, value] of Object.entries(vi)) assert.equal(strings.get(key), value, key);
});

test('an entry the build cannot read stops the build instead of losing a string', () => {
    assert.throws(() => split.parseCatalogue('const vi = {\n    "a.b":\n        "x" + "y",\n};\n'), /read 0 of 1 keys/);
    const ok = split.parseCatalogue('const vi = {\n    "a.b":\n        "x \\"y\\"",\n    "c.d": "z",\n};\n');
    assert.deepEqual([...ok.entries()], [['a.b', 'x "y"'], ['c.d', 'z']]);
});

test('a key belongs to its first two parts when it has three, else to its first', () => {
    assert.equal(split.groupOf('xp.badge.short'), 'xp.badge');
    assert.equal(split.groupOf('owngame.g9k-2048.title'), 'owngame.g9k-2048');
    assert.equal(split.groupOf('nav.home'), 'nav');
});

test('a file brings the groups of the keys it names, whole or started', () => {
    const used = (source: string) => split.groupsUsedBy(source) as string[];
    assert.deepEqual(used(`t('nav.home'); t("xp.badge.short")`), ['nav', 'xp.badge']);
    // Keys finished at run time: a template, a string ending in a dot, a "+".
    assert.ok(used('t(`s12.about.${category}`)').includes('s12.about'));
    assert.ok(used(`t('home.shelf.' + id)`).includes('home.shelf'));
    assert.ok(used(`t('about.reason' + n)`).includes('about'));
    // Own games' names are the exception (doc 114): their Vietnamese name is the game's `title`, so no page carries the list.
    assert.deepEqual(used('`owngame.${id}.title`'), []);
    assert.deepEqual(used(`t('owngame.g9k-2048.title')`), ['owngame.g9k-2048']);
    // A key without a dot, only where t() asks for it (23/12/2026: the "Huỷ" button of the dialogs was blank).
    assert.deepEqual(used(`t('cancel'); isBusy ? t("working") : x`), ['cancel', 'working']);
    assert.deepEqual(used(`if (action === 'cancel') act('working')`), []);
    // Words that only look like keys bring nothing.
    assert.deepEqual(used(`import x from './a.b'; const u = 'example.com'; const v = "1.5";`), []);
});

test('a file brings only the keys it names, the whole group only for a key finished at run time', () => {
    const parts = (source: string) => split.partsUsedBy(source) as string[];
    // 21/12/2026: the navbar named one search.plan key and every page carried the whole group.
    assert.deepEqual(parts(`t('search.plan.badge'); t('nav.home')`), ['g=nav&k=nav.home', 'g=search.plan&k=search.plan.badge']);
    assert.deepEqual(parts('t(`s12.about.${category}`); t(\'s12.about.puzzle\')'), ['g=s12.about']);
    const all = [...split.catalogue().groups.get('xp.badge')].map((k) => `t('${k}')`).join(';');
    assert.deepEqual(parts(all), ['g=xp.badge'], 'a file naming every key of a group shares the group module');
});

test('keys a server module puts in client props are spelled out where the client can see them', () => {
    // The search page builds the plan on the server (gamePlan.ts); the panel reads the keys from
    // props, so its imported types must name them or the page falls back to all of vi.ts.
    const intent = split.partsUsedBy(readFileSync(path.join(ROOT, 'src/lib/gamePlanIntent.ts'), 'utf8')).join('&');
    for (const k of ['search.plan.stage1', 'search.plan.stage3Desc', 'search.plan.pick3Together']) assert.match(intent, new RegExp(`[=,]${k.replace(/\./g, '\\.')}(,|$)`), k);
});

test('the pages that carry the most strings are found by the scan', () => {
    const groupsOf = (file: string) => split.groupsUsedBy(readFileSync(path.join(ROOT, file), 'utf8')) as string[];
    assert.ok(groupsOf('src/app/[lang]/home.tsx').includes('home'));
    assert.ok(groupsOf('src/data/playcombo.ts').includes('play.category'), 'categoryLabel spells play.category.${id} out');
    assert.ok(groupsOf('src/components/play/play-extras.ts').includes('s12.about'));
});

test('next.config.mjs runs both loaders, and client code reads Vietnamese from vi-strings.ts', () => {
    const config = readFileSync(path.join(ROOT, 'next.config.mjs'), 'utf8');
    assert.match(config, /tools\/i18n\/vi-split\.cjs/);
    assert.match(config, /tools\/i18n\/vi-part-loader\.cjs/);
    const context = readFileSync(path.join(ROOT, 'src/context/languageContext.tsx'), 'utf8');
    assert.doesNotMatch(context, /^import vi\b/m);
    assert.match(context, /import\('@\/src\/constants\/i18n\/vi'\)/, 'a key the scan missed still loads, from the rest of vi.ts');
});
