/**
 * Wiki Game9K: gathers src/data/wiki/<category>/<slug>.ts into src/lib/wiki/all.generated.ts (git-ignored), so a
 * page is one new file and two sessions writing pages never touch the same line (doc 117; same idea as tools/news/list.cjs).
 * Run by `npm install` (postinstall), next.config.mjs and `npm run test:player`; by hand: node tools/wiki/list.cjs
 */
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '../..');
const DATA = path.join(ROOT, 'src/data/wiki');
const OUT = path.join(ROOT, 'src/lib/wiki/all.generated.ts');

function write() {
    const keys = fs
        .readdirSync(DATA, { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .flatMap((d) => fs.readdirSync(path.join(DATA, d.name)).filter((f) => f.endsWith('.ts')).map((f) => `${d.name}/${f.slice(0, -3)}`))
        .sort();
    const text = [
        '// Written by tools/wiki/list.cjs from src/data/wiki/. Do not edit, do not commit.',
        "import type { WikiPage } from './types';",
        ...keys.map((k, i) => `import p${i} from '@/src/data/wiki/${k}';`),
        '',
        '/** By file: "<folder>/<file name>". */',
        'export const PAGES: Record<string, WikiPage> = {',
        ...keys.map((k, i) => `    '${k}': p${i},`),
        '};',
        '',
    ].join('\n');
    if (!fs.existsSync(OUT) || fs.readFileSync(OUT, 'utf8') !== text) fs.writeFileSync(OUT, text);
    return keys;
}

module.exports = { write };
if (require.main === module) console.log(`${write().length} wiki pages`);
