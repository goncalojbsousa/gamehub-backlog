import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { localeCodes } from '../../src/constants/locales';
import { wrongChipNames } from '../../tools/i18n/chip-name.mjs';

// Chip Taxi Xếp Xe nói đủ 12 ngôn ngữ Game9K. docs/nghiep-vu/60-chip-taxi-xep-xe.md, mục "Đa ngôn ngữ".
const read = (f: string) => readFileSync(f, 'utf8');
type Entry = string | Record<string, string>;
type Made = { lang: string; dir: string; t(key: string, params?: Record<string, unknown>): string; fmt(n: number): string };
const Text = createRequire(import.meta.url)('../../public/g/chip-taxi-puzzle-text.js') as {
    LANGS: string[];
    STR: Record<string, Record<string, Entry>>;
    pickLang(code: unknown): string;
    make(code: unknown): Made;
};

/** Chữ cái chỉ tiếng Việt có (ă, đ, ơ, ư và các dấu nặng/hỏi/ngã…); â ê ô à é của tiếng Pháp, Bồ Đào Nha thì không tính. */
const VIETNAMESE = /[ăđơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i;
const forms = (v: Entry) => (typeof v === 'string' ? [v] : Object.values(v));
const holes = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');
const tags = (s: string) => [...s.matchAll(/<\/?(\w+)/g)].map((m) => m[0]).join('');

test('the game speaks exactly the 12 Game9K languages', () => {
    assert.deepEqual(Text.LANGS, [...localeCodes]);
    assert.deepEqual(Object.keys(Text.STR).sort(), [...localeCodes].sort());
});

test('every key is in all 12 languages, not empty, with the same {holes} and tags as Vietnamese', () => {
    const vi = Text.STR.vi;
    const keys = Object.keys(vi);
    assert.ok(keys.length >= 50, `${keys.length} keys`);
    for (const code of localeCodes) {
        const table = Text.STR[code];
        assert.deepEqual(Object.keys(table).sort(), [...keys].sort(), `${code}: missing or extra keys`);
        for (const k of keys) {
            const want = forms(vi[k])[0];
            const v = table[k];
            if (typeof v !== 'string') assert.ok(v.other, `${code}.${k}: a plural needs "other"`);
            for (const s of forms(v)) {
                assert.ok(s.trim().length > 0, `${code}.${k} is empty`);
                assert.equal(holes(s), holes(want), `${code}.${k}: {holes} differ from vi`);
                assert.equal(tags(s), tags(want), `${code}.${k}: HTML tags differ from vi`);
            }
        }
    }
});

test('no Vietnamese left in the other 11 languages, and none of them just copies the Vietnamese', () => {
    for (const code of localeCodes.filter((c) => c !== 'vi')) {
        for (const [k, v] of Object.entries(Text.STR[code])) {
            for (const s of forms(v)) {
                assert.doesNotMatch(s, VIETNAMESE, `${code}.${k} has Vietnamese: ${s}`);
                assert.notEqual(s, Text.STR.vi[k], `${code}.${k} is the Vietnamese text`);
            }
        }
    }
    // Ngược lại: bản tiếng Việt đúng là tiếng Việt.
    assert.match(String(Text.STR.vi.coachFirst), VIETNAMESE);
});

test('the mascot is "Chip" in every language: where Vietnamese names Chip, every language does, spelled the same', () => {
    for (const code of localeCodes) {
        for (const [k, v] of Object.entries(Text.STR[code])) {
            for (const s of forms(v)) {
                assert.deepEqual(wrongChipNames(s), [], `${code}.${k}: ${s}`);
                if (String(forms(Text.STR.vi[k])[0]).includes('Chip')) assert.match(s, /Chip/, `${code}.${k} lost the name Chip`);
            }
        }
    }
});

test('language codes: a region is dropped, an unknown or missing code is English', () => {
    assert.equal(Text.pickLang('zh-CN'), 'zh');
    assert.equal(Text.pickLang('PT-br'), 'pt');
    assert.equal(Text.pickLang('ar'), 'ar');
    assert.equal(Text.pickLang('de-DE'), 'en');
    assert.equal(Text.pickLang(''), 'en');
    assert.equal(Text.pickLang(undefined), 'en');
    assert.equal(Text.make('ar').dir, 'rtl');
    for (const code of localeCodes.filter((c) => c !== 'ar')) assert.equal(Text.make(code).dir, 'ltr', code);
});

test('numbers follow Intl of each language, plurals follow Intl.PluralRules', () => {
    for (const code of localeCodes) {
        const tag = { vi: 'vi-VN', en: 'en-US', zh: 'zh-CN', es: 'es-ES', hi: 'hi-IN', ar: 'ar', fr: 'fr-FR', pt: 'pt-BR', ru: 'ru-RU', ja: 'ja-JP', ko: 'ko-KR', it: 'it-IT' }[code];
        assert.equal(Text.make(code).fmt(4000), new Intl.NumberFormat(tag).format(4000), code);
        assert.ok(Text.make(code).t('goal', { n: 4000 }).includes(new Intl.NumberFormat(tag).format(4000)), code);
    }
    const ru = Text.make('ru');
    assert.equal(ru.t('movesN', { n: 21 }), '21 ход');
    assert.equal(ru.t('movesN', { n: 22 }), '22 хода');
    assert.equal(ru.t('movesN', { n: 25 }), '25 ходов');
    const en = Text.make('en');
    assert.equal(en.t('movesN', { n: 1 }), '1 move');
    assert.equal(en.t('movesN', { n: 2 }), '2 moves');
    assert.equal(Text.make('fr').t('perfect'), 'Parfait\u00a0!', 'French keeps "!" on the same line');
    assert.equal(Text.make('ja').t('levelOf', { n: 3, total: 40 }), 'ステージ 3/40');
});

test('the game takes all its text from the table: no T()/num() left, language and direction set on <html>', () => {
    const ui = read('public/g/chip-taxi-puzzle.js');
    assert.doesNotMatch(ui, /\bT\(|\bnum\(/, 'every visible string goes through the 12-language table');
    assert.match(ui, /TaxiText\.make\(window\.G9K_LANG\)/);
    assert.match(ui, /documentElement\.lang = L\.lang/);
    assert.match(ui, /documentElement\.dir = L\.dir/);
    // Chip's line on the end cover is in the game's language, not chip-kit's Vietnamese/English.
    assert.match(ui, /say: chipSays/);
    assert.match(read('public/g/chip-kit.js'), /typeof o\.say === 'function'/);
    // Rounds are reported as before.
    assert.equal(ui.match(/G9K\.roundStart\(\)/g)?.length, 1);
    assert.equal(ui.match(/G9K\.roundEnd\(/g)?.length, 2);
});

test('Arabic flips the text, never the board; only system fonts, nothing downloaded', () => {
    const page = read('public/g/chip-taxi-puzzle.html');
    assert.match(page, /#board, #view3d \{ direction: ltr; \}/);
    for (const code of ['zh', 'ja', 'ko', 'hi', 'ar']) assert.match(page, new RegExp(`html:lang\\(${code}\\) body \\{ font-family: [^}]+sans-serif; \\}`), code);
    assert.doesNotMatch(page, /@font-face|@import|fonts\.googleapis|<link[^>]+font/i);
    // Logical sides so the HUD mirrors in Arabic without touching the board.
    assert.match(page, /\.pill \{[^}]*text-align: start/);
    assert.match(page, /margin-inline: 0 14px/);
});

/** shell.js in a tiny window: what G9K_LANG and T() give for a parent page, a cookie and a browser language. */
function shell(o: { parent?: string; cookie?: string; browser?: string }) {
    const html = { lang: 'vi' };
    const win: Record<string, unknown> = {
        document: { documentElement: html, cookie: o.cookie ?? '', currentScript: null },
        navigator: { language: o.browser },
    };
    win.window = win;
    win.parent = o.parent === undefined ? win : { document: { documentElement: { lang: o.parent } } };
    vm.runInContext(read('public/g/shell.js'), vm.createContext(win));
    return { lang: win.G9K_LANG as string, T: (win.T as (a: string, b: string) => string)('vi', 'en'), htmlLang: html.lang };
}

test('shell.js: G9K_LANG reads the Game9K page, then the cookie, then the browser; T() is unchanged', () => {
    assert.equal(shell({ parent: 'ja', cookie: 'language=ko', browser: 'fr-FR' }).lang, 'ja');
    assert.equal(shell({ parent: '', cookie: 'language=ko', browser: 'fr-FR' }).lang, 'ko', 'an empty <html lang> falls through');
    assert.equal(shell({ cookie: 'x=1; language=ar', browser: 'fr-FR' }).lang, 'ar');
    assert.equal(shell({ browser: 'pt-BR' }).lang, 'pt');
    assert.equal(shell({ browser: 'de-DE' }).lang, 'en');
    assert.equal(shell({}).lang, 'en');
    // T() and <html lang> as before: Vietnamese only for vi, English for every other language.
    assert.deepEqual(shell({ parent: 'vi' }), { lang: 'vi', T: 'vi', htmlLang: 'vi' });
    assert.deepEqual(shell({ parent: 'ja' }), { lang: 'ja', T: 'en', htmlLang: 'en' });
    assert.deepEqual(shell({ browser: 'vi-VN' }), { lang: 'vi', T: 'vi', htmlLang: 'vi' });
});
