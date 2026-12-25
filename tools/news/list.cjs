/**
 * Bài Viết từ Chip: gathers src/data/news/*.ts into src/lib/news/all.generated.ts (git-ignored), so an
 * article is one new file and two sessions writing articles never touch the same line (doc 94).
 * Run by `npm install` (postinstall), next.config.mjs and `npm run test:player`; by hand: node tools/news/list.cjs
 */
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '../..');
const OUT = path.join(ROOT, 'src/lib/news/all.generated.ts');

function write() {
    const slugs = fs.readdirSync(path.join(ROOT, 'src/data/news')).filter((f) => f.endsWith('.ts')).map((f) => f.slice(0, -3)).sort();
    // The share pictures that exist: a server on Vercel cannot look into public/ (the SEO check, doc 96).
    const images = fs.readdirSync(path.join(ROOT, 'public/news/share')).filter((f) => f.endsWith('.jpg')).sort();
    const text = [
        '// Written by tools/news/list.cjs from src/data/news/. Do not edit, do not commit.',
        "import type { NewsArticle } from './types';",
        ...slugs.map((s, i) => `import a${i} from '@/src/data/news/${s}';`),
        '',
        'export const ARTICLES: Record<string, NewsArticle> = {',
        ...slugs.map((s, i) => `    '${s}': a${i},`),
        '};',
        '',
        'export const SHARE_IMAGES: readonly string[] = [',
        ...images.map((f) => `    '/news/share/${f}',`),
        '];',
        '',
    ].join('\n');
    if (!fs.existsSync(OUT) || fs.readFileSync(OUT, 'utf8') !== text) fs.writeFileSync(OUT, text);
    return slugs;
}

module.exports = { write };
if (require.main === module) console.log(`${write().length} articles`);
