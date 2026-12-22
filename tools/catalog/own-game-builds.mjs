import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

/**
 * The running build of every game Game9K serves from public/g/, as a hash of
 * its files (docs/nghiep-vu/76-nhan-kiem-chung-kien-thuc.md §4). next.config.mjs
 * bakes it into the server bundle, so a knowledge check signed for one build
 * stops counting the moment the game's files change. Nothing to write down by hand.
 *
 * A game in a folder is that whole folder; a game in one page is that page and
 * the files it names, followed through. The kit every game shares is left out:
 * it states no facts, and a fix in it should not send every game back to an expert.
 */
export const SHARED_KIT = new Set(['g9k.js', 'shell.js', 'shell.css', 'fx.js', 'realtime-config.js', 'chip-kit.js', 'procedural-textures.js', 'news-page.js', 'news-page.css']);
const SHARED_DIRS = ['vendor', 'covers'];
const NAMED_FILE = /[A-Za-z0-9_][A-Za-z0-9_./-]*\.(?:js|mjs|css|json|wasm|html)\b/g;

function walk(dir) {
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
        const at = path.join(dir, e.name);
        return e.isDirectory() ? walk(at) : [at];
    });
}

function filesOf(root, entry) {
    const inRoot = (file) => path.relative(root, file).split(path.sep).join('/');
    const own = (file) => !SHARED_KIT.has(inRoot(file)) && !SHARED_DIRS.includes(inRoot(file).split('/')[0]);
    const folder = path.dirname(entry);
    const seen = new Set(folder === root ? [entry] : walk(folder));
    for (const file of seen) {
        if (!/\.(?:html|m?js|css)$/.test(file)) continue;
        for (const [name] of fs.readFileSync(file, 'utf8').matchAll(NAMED_FILE)) {
            const to = name.startsWith('g/') ? path.join(root, name.slice(2)) : path.resolve(path.dirname(file), name);
            // Another game's page is a link, not a part of this one.
            if (seen.has(to) || !to.startsWith(root + path.sep) || to.endsWith('.html') || !fs.existsSync(to) || !own(to)) continue;
            seen.add(to);
        }
    }
    return [...seen].sort().map((file) => [inRoot(file), file]);
}

/** `{ '/g/pond-drop/index.html': '3f9a1c2b4d5e6f70' }` for every game page under `<publicDir>/g`. */
export function ownGameBuilds(publicDir) {
    const root = path.join(publicDir, 'g');
    if (!fs.existsSync(root)) return {};
    const entries = fs.readdirSync(root, { withFileTypes: true }).flatMap((e) => {
        if (e.isFile() && e.name.endsWith('.html')) return [path.join(root, e.name)];
        const index = path.join(root, e.name, 'index.html');
        return e.isDirectory() && fs.existsSync(index) ? [index] : [];
    });
    return Object.fromEntries(
        entries.map((entry) => {
            const hash = createHash('sha256');
            for (const [name, file] of filesOf(root, entry)) hash.update(`${name}\0`).update(fs.readFileSync(file)).update('\0');
            return [`/g/${path.relative(root, entry).split(path.sep).join('/')}`, hash.digest('hex').slice(0, 16)];
        }),
    );
}
