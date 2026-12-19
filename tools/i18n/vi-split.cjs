/**
 * Vietnamese strings by need (giảm nặng trang chủ, 19/12/2026).
 *
 * src/constants/i18n/vi.ts stays the one list of every key (server, tests,
 * tools/i18n/add-keys.mjs). The browser no longer carries all of it: at build
 * time next.config.mjs runs two loaders from this file.
 *
 * 1. `usesLoader`, on every file in src/ (except src/constants/i18n/): finds
 *    the translation keys the file names - a whole key ('nav.home') or the start
 *    of one built at run time (`s12.about.${category}`, 'home.shelf.' + id) -
 *    and appends one import per group of those keys:
 *        import "<abs>/src/constants/i18n/vi-part.ts?g=nav";
 *    Imports are hoisted, so the strings are registered before the file's code
 *    runs, on the server render and in the browser alike.
 * 2. `partLoader`, on those `vi-part.ts?g=<group>` imports: emits the group's
 *    strings, read from vi.ts, into the registry `vi-strings.ts`.
 *
 * A page therefore downloads only the Vietnamese strings of the files it uses,
 * and a string used by one page travels with that page. `t()` and the other
 * eleven languages (src/constants/i18n/load.ts) are unchanged. A key the scan
 * cannot see (built entirely at run time) is fetched with the rest of vi.ts the
 * first time it is asked for (languageContext), so nothing breaks; the test
 * tests/player/i18n-split.test.ts keeps that path for exceptions only.
 *
 * Group of a key: its first two parts when it has three or more
 * ('xp.badge.short' → 'xp.badge'), else its first part ('nav.home' → 'nav').
 */
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '../..');
const VI = path.join(ROOT, 'src/constants/i18n/vi.ts');
const PART = path.join(ROOT, 'src/constants/i18n/vi-part.ts');
const REGISTRY = path.join(ROOT, 'src/constants/i18n/vi-strings.ts');
const I18N_DIR = path.join(ROOT, 'src/constants/i18n') + path.sep;

/** `"key": "value"` pairs of vi.ts (the value may sit on the next line, as add-keys.mjs writes it). */
function parseCatalogue(source) {
    const body = source.slice(source.indexOf('const vi = {'), source.indexOf('\n};'));
    const strings = new Map();
    const re = /^\s*("(?:[^"\\]|\\.)+"):\s*("(?:[^"\\]|\\.)*"),?\s*$/gm;
    for (const m of body.matchAll(re)) strings.set(JSON.parse(m[1]), JSON.parse(m[2]));
    const declared = (body.match(/^\s*"(?:[^"\\]|\\.)+":/gm) || []).length;
    if (declared !== strings.size) {
        throw new Error(`vi-split: read ${strings.size} of ${declared} keys in src/constants/i18n/vi.ts; keep each entry as "key": "string" (one string literal, no expressions).`);
    }
    return strings;
}

let cache = null;
function catalogue() {
    const mtime = fs.statSync(VI).mtimeMs;
    if (!cache || cache.mtime !== mtime) {
        const strings = parseCatalogue(fs.readFileSync(VI, 'utf8'));
        const groups = new Map();
        for (const key of strings.keys()) {
            const g = groupOf(key);
            if (!groups.has(g)) groups.set(g, []);
            groups.get(g).push(key);
        }
        cache = { mtime, strings, groups, keys: [...strings.keys()], prefixes: new Map() };
    }
    return cache;
}

function groupOf(key) {
    const parts = key.split('.');
    return parts.length >= 3 ? `${parts[0]}.${parts[1]}` : parts[0];
}

/** Groups of the keys a source file names, sorted. */
function groupsUsedBy(source, cat = catalogue()) {
    const found = new Set();
    const re = /(['"`])([A-Za-z0-9_-]+\.[A-Za-z0-9_.-]*)(?=(['"`]|\$\{))/g;
    for (const m of source.matchAll(re)) {
        const text = m[2];
        const after = source.slice(m.index + m[0].length, m.index + m[0].length + 8);
        if (cat.strings.has(text)) found.add(groupOf(text));
        // The start of a key finished at run time: `a.b.${x}`, 'a.b.' + x, 'a.b' + x.
        const open = after.startsWith('${') || text.endsWith('.') || (after.startsWith(m[1]) && /^.\s*\+/.test(after));
        if (!open) continue;
        if (!cat.prefixes.has(text)) cat.prefixes.set(text, [...new Set(cat.keys.filter((k) => k.startsWith(text)).map(groupOf))]);
        for (const g of cat.prefixes.get(text)) found.add(g);
    }
    return [...found].sort();
}

/** webpack loader 1: append the imports of the groups this file uses. */
function usesLoader(source) {
    this.addDependency(VI);
    if (this.resourcePath.startsWith(I18N_DIR)) return source;
    const groups = groupsUsedBy(source);
    if (!groups.length) return source;
    const lines = groups.map((g) => `import ${JSON.stringify(`${PART}?g=${g}`)};`);
    return `${source}\n${lines.join('\n')}\n`;
}

/** webpack loader 2: the strings of one group, registered for t(). */
function partLoader() {
    this.addDependency(VI);
    const g = new URLSearchParams(this.resourceQuery.slice(1)).get('g') || '';
    const cat = catalogue();
    const keys = cat.groups.get(g) || [];
    const strings = Object.fromEntries(keys.map((k) => [k, cat.strings.get(k)]));
    return `import { addViStrings } from ${JSON.stringify(REGISTRY)};\naddViStrings(${JSON.stringify(strings)});\n`;
}

module.exports = usesLoader;
module.exports.usesLoader = usesLoader;
module.exports.partLoader = partLoader;
module.exports.parseCatalogue = parseCatalogue;
module.exports.groupOf = groupOf;
module.exports.groupsUsedBy = groupsUsedBy;
module.exports.catalogue = catalogue;
module.exports.paths = { ROOT, VI, PART, REGISTRY, I18N_DIR };
