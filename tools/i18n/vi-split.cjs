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

/**
 * Names of Game9K's own games (`owngame.<id>.title`). A key of them finished at run time brings nothing:
 * the Vietnamese name is the game's `title`, already in the page's data (gameTitle, src/data/playcombo.ts),
 * and every new game would otherwise weigh on every page (doc 114). A name spelled out in full still comes.
 */
const OWN_GAME_NAMES = 'owngame.';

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

/**
 * What a source file needs, as `vi-part.ts` queries, sorted: `g=<group>` for a whole group (a key
 * finished at run time may be any key of it), `g=<group>&k=<key>,<key>` for the keys of a group
 * the file names in full (21/12/2026: the navbar named one `search.plan.*` key and every page
 * carried the whole group). Files naming the same keys share one module, so a string still
 * travels once per page in the common case.
 */
function partsUsedBy(source, cat = catalogue()) {
    const whole = new Map();
    const open = new Set();
    // The few keys without a dot ('cancel', 'working') count only inside t('…'): anywhere else they are plain words.
    for (const m of source.matchAll(/\bt\(\s*(['"`])([A-Za-z0-9_-]+)\1/g)) {
        if (cat.strings.has(m[2])) whole.set(groupOf(m[2]), new Set([m[2]]));
    }
    const re = /(['"`])([A-Za-z0-9_-]+\.[A-Za-z0-9_.-]*)(?=(['"`]|\$\{))/g;
    for (const m of source.matchAll(re)) {
        const text = m[2];
        const after = source.slice(m.index + m[0].length, m.index + m[0].length + 8);
        if (cat.strings.has(text)) {
            const g = groupOf(text);
            if (!whole.has(g)) whole.set(g, new Set());
            whole.get(g).add(text);
        }
        // The start of a key finished at run time: `a.b.${x}`, 'a.b.' + x, 'a.b' + x.
        const isOpen = after.startsWith('${') || text.endsWith('.') || (after.startsWith(m[1]) && /^.\s*\+/.test(after));
        if (!isOpen || text.startsWith(OWN_GAME_NAMES)) continue;
        if (!cat.prefixes.has(text)) cat.prefixes.set(text, [...new Set(cat.keys.filter((k) => k.startsWith(text)).map(groupOf))]);
        for (const g of cat.prefixes.get(text)) open.add(g);
    }
    const parts = [...open].map((g) => `g=${g}`);
    for (const [g, keys] of whole) {
        if (open.has(g)) continue;
        parts.push(keys.size === cat.groups.get(g).length ? `g=${g}` : `g=${g}&k=${[...keys].sort().join(',')}`);
    }
    return parts.sort();
}

/** Groups of the keys a source file names, whole or started, sorted. */
function groupsUsedBy(source, cat = catalogue()) {
    return [...new Set(partsUsedBy(source, cat).map((q) => new URLSearchParams(q).get('g')))].sort();
}

/** webpack loader 1: append the imports of the strings this file uses. */
function usesLoader(source) {
    this.addDependency(VI);
    if (this.resourcePath.startsWith(I18N_DIR)) return source;
    const parts = partsUsedBy(source);
    if (!parts.length) return source;
    const lines = parts.map((q) => `import ${JSON.stringify(`${PART}?${q}`)};`);
    return `${source}\n${lines.join('\n')}\n`;
}

/** webpack loader 2: the strings of one group (all, or the keys listed in `k`), registered for t(). */
function partLoader() {
    this.addDependency(VI);
    const query = new URLSearchParams(this.resourceQuery.slice(1));
    const g = query.get('g') || '';
    const only = query.get('k');
    const cat = catalogue();
    const all = cat.groups.get(g) || [];
    const keys = only ? only.split(',').filter((k) => all.includes(k)) : all;
    const strings = Object.fromEntries(keys.map((k) => [k, cat.strings.get(k)]));
    return `import { addViStrings } from ${JSON.stringify(REGISTRY)};\naddViStrings(${JSON.stringify(strings)});\n`;
}

module.exports = usesLoader;
module.exports.usesLoader = usesLoader;
module.exports.partLoader = partLoader;
module.exports.parseCatalogue = parseCatalogue;
module.exports.groupOf = groupOf;
module.exports.groupsUsedBy = groupsUsedBy;
module.exports.partsUsedBy = partsUsedBy;
module.exports.catalogue = catalogue;
module.exports.paths = { ROOT, VI, PART, REGISTRY, I18N_DIR };
