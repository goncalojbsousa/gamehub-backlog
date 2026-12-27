#!/usr/bin/env node
/**
 * Check the per-page translations in src/app/<page>/copy-locales/<lang>.ts
 * against the English of src/app/<page>/copy.ts: same keys, same array
 * lengths, same {placeholders}, no empty strings, no Vietnamese left behind.
 *
 *   node --import tsx tools/i18n/check-page-copy.mjs [page] [lang]
 */
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const PAGES = ['jams/[slug]', 'chip/home', 'launchpad', 'family', 'playground', 'studio', '(legal)/about', 'chip', 'chip/garage', 'chip/station', 'chip/bakery', 'gamification/journey-map', 'studio/insights', 'studio/games/[slug]/dossier', 'events', '../components/clarity', '../components/chip-talk', '../components/chip-ask', '../components/chip-paint', '../components/study', '../components/chip-window', '../components/exo-sky', '../components/family-hub', 'support', 'admin/share-seo', '../components/saves', '../components/passkey', '../components/connector', '../components/studio-builds', '../components/studio', '../components/made-by', '../components/year-passport', 'press'];
const LANGS = ['zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it'];
const [onlyPage, onlyLang] = process.argv.slice(2);
const root = process.cwd();
/** Pages moved under src/app/[lang]/ with the language addresses (PR #230); components stay where they were. */
const dirOf = (page) => (existsSync(path.join(root, 'src/app/[lang]', page, 'copy.ts')) ? path.join(root, 'src/app/[lang]', page) : path.join(root, 'src/app', page));

/** The `en` object of copy.ts, evaluated without React: cut the literal out and import it. */
async function english(page) {
    const src = readFileSync(path.join(dirOf(page), 'copy.ts'), 'utf8');
    const start = src.indexOf('const en: typeof vi = {');
    const end = src.indexOf('\n};', start);
    const body = src.slice(start + 'const en: typeof vi = '.length, end + 2);
    const tmp = `data:text/javascript,export default ${encodeURIComponent(body)}`;
    return (await import(tmp)).default;
}

const holes = (s) => (s.match(/\{\w+\}/g) ?? []).sort().join(',');
// Letters only Vietnamese uses (â, ê, ô are ordinary in French and Portuguese, so they are left out).
const VI = /[ăđơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i;

let bad = 0;
function compare(en, tr, where) {
    if (typeof en === 'string') {
        if (typeof tr !== 'string') return report(where, 'not a string');
        if (!tr.trim() && en.trim()) return report(where, 'empty');
        if (holes(en) !== holes(tr)) report(where, `placeholders ${holes(en)} vs ${holes(tr)}`);
        if (VI.test(tr) && !VI.test(en)) report(where, 'Vietnamese left in the translation');
        return;
    }
    if (Array.isArray(en)) {
        if (!Array.isArray(tr) || tr.length !== en.length) return report(where, `array length ${en.length} vs ${Array.isArray(tr) ? tr.length : typeof tr}`);
        en.forEach((v, i) => compare(v, tr[i], `${where}[${i}]`));
        return;
    }
    if (en && typeof en === 'object') {
        if (!tr || typeof tr !== 'object') return report(where, 'not an object');
        for (const k of Object.keys(en)) compare(en[k], tr[k], `${where}.${k}`);
        for (const k of Object.keys(tr)) if (!(k in en)) report(`${where}.${k}`, 'extra key');
        return;
    }
    if (typeof en === 'function' && typeof tr !== 'function') report(where, 'not a function');
}
function report(where, what) {
    bad += 1;
    console.log(`✗ ${where}: ${what}`);
}

for (const page of PAGES.filter((p) => !onlyPage || p === onlyPage)) {
    const en = await english(page);
    for (const lang of LANGS.filter((l) => !onlyLang || l === onlyLang)) {
        const file = path.join(dirOf(page), 'copy-locales', `${lang}.ts`);
        if (!existsSync(file)) {
            report(`${page}/${lang}`, 'missing file');
            continue;
        }
        const tr = (await import(pathToFileURL(file).href)).default;
        compare(en, tr, `${page}/${lang}`);
    }
}
console.log(bad ? `${bad} problem(s)` : 'all page translations match the English');
process.exit(bad ? 1 : 0);
