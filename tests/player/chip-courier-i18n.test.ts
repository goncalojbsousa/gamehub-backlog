/**
 * Chip Giao Hàng: đủ 12 ngôn ngữ của Game9K (docs/nghiep-vu/59-chip-giao-hang.md, mục "Đa ngôn ngữ").
 * Đọc bảng chữ trong games/chip-courier/src/locales/ và bản build public/g/chip-courier/; không cần mạng.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { localeCodes } from '../../src/constants/locales';
import { wrongChipNames } from '../../tools/i18n/chip-name.mjs';

const SRC = 'games/chip-courier/src';
const OUT = 'public/g/chip-courier';

type Table = Record<string, string>;
async function table(code: string): Promise<Table> {
    return (await import(`../../${SRC}/locales/${code}.ts`)).default as Table;
}
const placeholders = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

/** Chữ chỉ tiếng Việt có (â, ê, ô… thì tiếng Pháp, Bồ Đào Nha cũng dùng nên không tính). */
const VIETNAMESE_ONLY = /[đĐăĂơƠưƯ\u1EA0-\u1EF9]/u;

function filesUnder(dir: string): string[] {
    return readdirSync(dir).flatMap((n) => {
        const f = path.join(dir, n);
        return statSync(f).isDirectory() ? filesUnder(f) : [f];
    });
}

test('the game speaks the same 12 languages as Game9K', async () => {
    const { LANGS } = await import(`../../${SRC}/i18n.ts`);
    assert.deepEqual([...LANGS].sort(), [...localeCodes].sort());
    for (const code of localeCodes) assert.ok(existsSync(`${SRC}/locales/${code}.ts`), `${code}.ts missing`);
});

test('every language has every key, none empty, same placeholders as English', async () => {
    const en = await table('en');
    const keys = Object.keys(en).sort();
    assert.ok(keys.length > 200, `only ${keys.length} keys`);
    for (const code of localeCodes) {
        const tb = await table(code);
        assert.deepEqual(Object.keys(tb).sort(), keys, `${code}: keys differ from en`);
        for (const k of keys) {
            assert.equal(typeof tb[k], 'string', `${code} ${k}`);
            assert.ok(tb[k].trim().length > 0, `${code} ${k} is empty`);
            assert.deepEqual(placeholders(tb[k]), placeholders(en[k]), `${code} ${k}: placeholders`);
        }
    }
});

test('no Vietnamese left in the other 11 languages', async () => {
    const vi = await table('vi');
    for (const code of localeCodes.filter((c) => c !== 'vi')) {
        const tb = await table(code);
        for (const [k, v] of Object.entries(tb)) {
            assert.doesNotMatch(v, VIETNAMESE_ONLY, `${code} ${k}: "${v}"`);
            if (/\p{L}{3,}/u.test(vi[k]) && vi[k] !== (await table('en'))[k]) {
                assert.notEqual(v, vi[k], `${code} ${k} is still the Vietnamese text`);
            }
        }
    }
});

test('the mascot is "Chip" in every language, never translated or accented', async () => {
    const en = await table('en');
    for (const code of localeCodes) {
        const tb = await table(code);
        for (const [k, v] of Object.entries(tb)) {
            assert.deepEqual(wrongChipNames(v), [], `${code} ${k}: "${v}"`);
            if (/\bChip\b/.test(en[k])) assert.match(v, /Chip|CHIP/, `${code} ${k} lost the name Chip: "${v}"`);
        }
    }
});

test('pedal and button labels stay short enough for a 390 px phone', async () => {
    const SHORT = [
        'hud.left', 'hud.right', 'hud.brake', 'hud.stop', 'hud.drive', 'hud.go', 'hud.go2', 'hud.boost', 'hud.turbo',
        'hud.active', 'hud.fever', 'hud.retry', 'hud.quests', 'hud.garage', 'hud.pts', 'hud.wave', 'hud.tkt',
        'hud.crate', 'hud.parcel', 'hud.fragile2', 'hud.bumped2', 'title.start',
    ];
    // Một chữ Hán, kana, hangul rộng gần gấp đôi một chữ Latin.
    const width = (s: string) => [...s].reduce((w, ch) => w + (/[\u3000-\u9fff\uac00-\ud7af\uff00-\uffef]/u.test(ch) ? 1.8 : 1), 0);
    for (const code of localeCodes) {
        const tb = await table(code);
        for (const k of SHORT) assert.ok(width(tb[k]) <= 10, `${code} ${k} too long: "${tb[k]}"`);
    }
});

test('every t() key in the code exists, no old t(vi, en) call is left, no key is unused', async () => {
    const en = await table('en');
    const code = filesUnder(SRC)
        .filter((f) => /\.(ts|tsx)$/.test(f) && !f.includes(`${path.sep}locales${path.sep}`) && !f.endsWith('.test.ts'))
        .map((f) => readFileSync(f, 'utf8'))
        .join('\n');
    const used = new Set([...code.matchAll(/\bt\(\s*'([\w.]+)'/g)].map((m) => m[1]));
    for (const k of used) assert.ok(k in en, `t('${k}') has no text`);
    for (const k of Object.keys(en)) assert.ok(used.has(k), `${k} is never shown`);
    assert.doesNotMatch(code, /\bt\(\s*['"`][^'"`]*['"`]\s*,\s*['"`]/, 'an old t(vi, en) call is left');
});

test('language detection keeps ?lang=, the Game9K page, the cookie and the browser; unknown codes are English', async () => {
    const i18n = readFileSync(`${SRC}/i18n.ts`, 'utf8');
    assert.match(i18n, /get\('lang'\)/);
    assert.match(i18n, /window\.parent\.document\.documentElement\.lang/);
    assert.match(i18n, /language=\(\[a-z\]\{2\}\)/);
    assert.match(i18n, /navigator\.language/);
    const { normalizeLang } = await import(`../../${SRC}/i18n.ts`);
    assert.equal(normalizeLang('pt-BR'), 'pt');
    assert.equal(normalizeLang('ZH-Hans'), 'zh');
    assert.equal(normalizeLang('ar-EG'), 'ar');
    assert.equal(normalizeLang('de'), 'en');
    assert.equal(normalizeLang(''), 'en');
    for (const c of localeCodes) assert.equal(normalizeLang(c), c);
});

test('Arabic reads right to left, but the pedals keep left on the left', () => {
    const i18n = readFileSync(`${SRC}/i18n.ts`, 'utf8');
    assert.match(i18n, /documentElement\.dir = RTL \? 'rtl' : 'ltr'/);
    const hud = readFileSync(`${SRC}/components/GameHud.tsx`, 'utf8');
    assert.match(hud, /<div dir="ltr" className="flex items-stretch gap-1\.5 w-full">/, 'driving row stays ltr');
    assert.match(hud, /<div dir="ltr" className="fixed inset-0 z-10/, 'the HUD keeps its dashboard layout');
    // Lái theo toạ độ ngón tay trên màn hình, không theo hướng chữ.
    assert.match(hud, /updateSteerFromClientX/);
});

test('no outside fonts: CJK, Devanagari and Arabic fall back to system fonts', () => {
    const css = readFileSync(`${SRC}/index.css`, 'utf8');
    for (const lang of ['zh', 'ja', 'ko', 'hi', 'ar']) assert.match(css, new RegExp(`:root:lang\\(${lang}\\)`), lang);
    const fonts = readFileSync(`${SRC}/fonts.css`, 'utf8');
    assert.doesNotMatch(fonts, /https?:|local\(/);
    assert.deepEqual(
        readdirSync(`${OUT}/fonts`).filter((f) => !/latin|vietnamese/.test(f)),
        [],
        'only Latin and Vietnamese subsets are shipped',
    );
});

test('the build ships one small file per extra language, loaded only when needed', async () => {
    const { gzipSync } = await import('node:zlib');
    const extra = localeCodes.filter((c) => c !== 'vi' && c !== 'en');
    const game = readFileSync(`${OUT}/game.js`, 'utf8');
    for (const code of extra) {
        const f = `${OUT}/locales/${code}.js`;
        assert.ok(existsSync(f), `${f} missing`);
        const kb = gzipSync(readFileSync(f)).length / 1024;
        assert.ok(kb < 12, `${f} is ${kb.toFixed(1)} kB gzip`);
        const text = readFileSync(f, 'utf8');
        assert.doesNotMatch(text, /https?:\/\/|\bfetch\(|XMLHttpRequest|WebSocket|sendBeacon/, f);
    }
    // Chữ Nhật không nằm trong game.js: chỉ người chơi tiếng Nhật mới tải.
    const ja = await table('ja');
    assert.ok(!game.includes(ja['title.start']), 'Japanese text leaked into game.js');
});
