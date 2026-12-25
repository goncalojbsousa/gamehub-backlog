/** S8 · Trang nhóm dàn lại theo skill game9k-screen-space: laptop dùng hết bề ngang, điện thoại một cột ưu tiên. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const code = (file: string) => readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
const LANGS = ['ar', 'en', 'es', 'fr', 'hi', 'it', 'ja', 'ko', 'pt', 'ru', 'vi', 'zh'];
const VIEW = 'src/app/[lang]/friends/[id]/group-view.tsx';

test('group page: no narrow centre column on a laptop', () => {
    const src = code(VIEW);
    assert.doesNotMatch(src, /max-w-2xl px-4 py-6 lg:max-w-6xl/, 'the old 1152px column is gone');
    assert.match(src, /max-w-\[1680px\]/, 'the page may grow to 1680px');
    assert.match(src, /lg:grid-cols-\[minmax\(0,1fr\)_22rem\]/, 'a side column from lg');
    assert.match(src, /xl:grid-cols-\[minmax\(0,1\.4fr\)_minmax\(0,1fr\)\]/, 'planet beside goal/streak from xl');
});

test('group page: on a phone the planet and "play" come first, the rest in order', () => {
    const src = code(VIEW);
    // The two columns are `contents` below lg, so `order-*` decides the phone order.
    assert.equal((src.match(/className="contents lg:block/g) ?? []).length, 2);
    const at = (needle: string) => {
        const i = src.indexOf(needle);
        assert.ok(i >= 0, `missing ${needle}`);
        return i;
    };
    // "Play" sits inside the goal card, right under the planet.
    assert.ok(at('<PlanetStage') < at('id="fr-goal"'));
    assert.ok(at('id="fr-goal"') < at('href="/daily"') && at('href="/daily"') < at('id="fr-streak"'));
    assert.match(src, /order-1 mt-4 grid/);
    assert.match(src, /aria-labelledby="fr-board" className=\{`\$\{card\} order-2/);
    // Family groups: the family part (order-3) sits in the side column, before the invite (order-4).
    assert.match(src, /<div className="order-3 min-w-0">\s*<FamilyPanel/);
    assert.ok(src.indexOf('<FamilyPanel') > src.indexOf('<aside'), 'family part in the side column');
    assert.match(src, /id="fr-invite" className=\{`\$\{card\} order-4/);
    // Rarely used parts are folded.
    assert.match(src, /<details aria-labelledby="fr-me"/);
    assert.match(code('src/components/group/planet-settings.tsx'), /<details aria-labelledby="pl-set"/);
    assert.match(code('src/components/group/planet-log.tsx'), /<summary className="flex min-h-11/);
});

test('group page: "Xưởng hành tinh" opens /friends/[id]/planet from beside the planet', () => {
    const src = code(VIEW);
    assert.match(src, /href=\{`\/friends\/\$\{board\.id\}\/planet`\}/);
    assert.ok(src.indexOf("t('group.workshop')") > src.indexOf('<PlanetStage'));
    assert.ok(src.indexOf("t('group.workshop')") < src.indexOf('id="fr-goal"'));
    for (const l of LANGS) {
        const file = readFileSync(`src/constants/i18n/${l}.ts`, 'utf8');
        assert.match(file, /["']group\.workshop["']:\s*["'][^"']+["']/, `${l} has group.workshop`);
    }
});

test('skill game9k-screen-space exists and points to its sibling skills', () => {
    const p = '.claude/skills/game9k-screen-space/SKILL.md';
    assert.ok(existsSync(p));
    const s = readFileSync(p, 'utf8');
    assert.match(s, /^---\nname: game9k-screen-space\ndescription: .+\n---/);
    for (const k of ['game9k-mobile-check', 'game9k-fast-load', 'game9k-screen-check', 'game9k-player-delight']) assert.ok(s.includes(k), k);
    assert.match(s, /390×844/);
    assert.match(s, /1440×900/);
});
