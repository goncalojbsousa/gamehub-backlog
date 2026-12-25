// Renames the own-game files of public/g/ that still have Vietnamese names to English ones
// (skill game9k-english-urls, docs/nghiep-vu/46-duong-dan-tieng-anh.md), in one go:
//   1. `git mv` every file (game page, scripts, covers);
//   2. rewrites every reference to the old file names (src, public/g, tests, tools, docs/nghiep-vu);
//   3. adds a permanent redirect for each old file to MOVED in next.config.mjs;
//   4. empties PENDING_GAME_FILES in tests/player/english-urls.test.ts.
//
// Run it only once the branches that edit these files have merged into main (chip-kit, #187, #189),
// from the repository root on a clean tree:
//   node tools/urls/rename-own-game-files.mjs            # do it
//   node tools/urls/rename-own-game-files.mjs --dry-run  # only print what would change
// Then: npm run test:player, npm run build, curl -I each old /g/ address (expect 308).
//
// BEFORE running: public/g/chip-kit.js (PR #191) keys localStorage `g9kc_*` on location.pathname.
// Check every game's localStorage / IndexedDB keys; any key built from the file or page name needs a
// one-time move (read old key, write new key) with a test, or players lose bests, hints and settings
// (doc 46, section 3). This script does not do that move.
//
// Not touched on purpose: game ids ('g9k-co-vua-3d'…), localStorage keys and GameCuration rows. They
// are stored data, not addresses; /play/ already uses English slugs (OWN_GAME_SLUGS).
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const DRY = process.argv.includes('--dry-run');

/** Old base name (no extension) → new one. Longest first, so a longer name is never cut by a shorter one. */
const NAMES = [
    ['co-vua-thang-dau-doi-thu', 'chess-ladder-opponents'],
    ['co-vua-thang-dau-worker', 'chess-ladder-worker'],
    ['co-vua-thang-dau-3d', 'chess-ladder-3d'],
    ['co-vua-thang-dau', 'chess-ladder'],
    ['co-vua-core', 'chess-core'],
    ['co-vua-3d', 'chess-3d'],
    ['gap-chuoi-core', 'chain-fold-core'],
    ['gap-chuoi', 'chain-fold'],
    ['o-an-quan', 'mandarin-square-capturing'],
    ['caro', 'gomoku'],
];

function newName(file) {
    for (const [from, to] of NAMES) {
        const m = new RegExp(`^${from}((?:-320)?\\.[a-z0-9]+)$`).exec(file);
        if (m) return to + m[1];
    }
    return null;
}

// 1. Files to move.
const moves = [];
for (const dir of ['public/g', 'public/g/covers']) {
    for (const file of readdirSync(dir)) {
        const to = newName(file);
        if (to && statSync(path.join(dir, file)).isFile()) moves.push([path.join(dir, file), path.join(dir, to)]);
    }
}
if (!moves.length) {
    console.log('Nothing to rename: already done.');
    process.exit(0);
}
for (const [, to] of moves) if (existsSync(to)) throw new Error(`${to} already exists`);

// 2. References: whole file names only ("co-vua-3d.js", never the id "g9k-co-vua-3d").
// Also the regex-escaped form tests use (/co-vua-3d\.js/).
const pairs = moves
    .map(([from, to]) => [path.basename(from), path.basename(to)])
    .flatMap(([from, to]) => [[from, to], [from.replace(/\./g, '\\.'), to.replace(/\./g, '\\.')]])
    .sort((a, b) => b[0].length - a[0].length);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const pattern = new RegExp(`(?<![a-z0-9-])(${pairs.map(([f]) => esc(f)).join('|')})(?![a-z0-9])`, 'g');
const map = new Map(pairs);

function walk(dir, out = []) {
    for (const name of readdirSync(dir)) {
        if (name === 'node_modules' || name === 'vendor' || name.startsWith('.')) continue;
        const f = path.join(dir, name);
        if (statSync(f).isDirectory()) walk(f, out);
        else if (/\.(ts|tsx|mjs|cjs|js|json|html|css|md|sql)$/.test(name)) out.push(f);
    }
    return out;
}
const self = path.normalize('tools/urls/rename-own-game-files.mjs');
const texts = ['src', 'public/g', 'tests', 'tools', 'docs/nghiep-vu', '.claude/skills']
    .filter(existsSync)
    .flatMap((d) => walk(d))
    // The test lists the old names on purpose, and doc 46 keeps the old → new table.
    .filter((f) => path.normalize(f) !== self && !f.endsWith('english-urls.test.ts') && !f.endsWith('46-duong-dan-tieng-anh.md'));

const edits = [];
for (const f of texts) {
    const before = readFileSync(f, 'utf8');
    const after = before.replace(pattern, (m) => map.get(m));
    if (after !== before) edits.push([f, after]);
}

// 3. Redirects: every old file, so shared links, old cached pages and covers keep working.
const configFile = 'next.config.mjs';
const marker = '    // tools/urls/rename-own-game-files.mjs adds the own-game files of public/g/ here.\n';
let config = readFileSync(configFile, 'utf8');
if (!config.includes(marker)) throw new Error(`marker line missing in ${configFile}`);
const lines = moves.map(([from, to]) => `    ['/${path.relative('public', from)}', '/${path.relative('public', to)}'],\n`).join('');
config = config.replace(marker, `    // ${new Date().toISOString().slice(0, 10)}: own-game files of public/g/ (doc 46).\n${lines}`);

// 4. The regression test no longer waits for them.
const testFile = 'tests/player/english-urls.test.ts';
const test = readFileSync(testFile, 'utf8').replace(/const PENDING_GAME_FILES = new Set\(\[[\s\S]*?\]\);/, 'const PENDING_GAME_FILES = new Set<string>([]);');

console.log(`${moves.length} files:`);
for (const [from, to] of moves) console.log(`  ${from} → ${to}`);
console.log(`${edits.length} files with references:`);
for (const [f] of edits) console.log(`  ${f}`);
if (DRY) process.exit(0);

for (const [from, to] of moves) execFileSync('git', ['mv', from, to]);
const movedTo = new Map(moves);
for (const [f, text] of edits) writeFileSync(movedTo.get(f) ?? f, text);
writeFileSync(configFile, config);
writeFileSync(testFile, test);
console.log('Reminder: keys built from location.pathname (chip-kit g9kc_*) need a one-time move, doc 46 section 3.');
console.log('Done. Now: npm run test:player && npm run build, then curl -I the old /g/ addresses.');
