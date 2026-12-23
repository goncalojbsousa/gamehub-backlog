/**
 * Study notes of Game9K's own games (docs/nghiep-vu/101-chip-goi-y-va-so-tay-hoc-tap.md): from each game's own
 * notes file to src/data/learn/<game id>.json, in the format every studio uses (src/lib/learn/standard.ts).
 *
 *   node --import tsx tools/learn/build-notes.mts           writes the files
 *   node --import tsx tools/learn/build-notes.mts --check   fails when one is out of date (run by the player tests)
 *
 * Where a game keeps its notes, by its address in src/data/own-games.ts:
 *   /g/molecule-lab/index.html → public/g/molecule-lab/notes.js
 *   /g/sudoku.html             → public/g/sudoku-notes.js
 * The file exports { tips, found? }, each { id: { title: [vi, en], text: [vi, en], formula?, care?: [vi, en] } }.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { ownGames } from '../../src/data/own-games';
import { checkNotes, NOTES_VERSION } from '../../src/lib/learn/standard';

type Pair = [string, string];
type Raw = { title: Pair; text: Pair; formula?: string; care?: Pair };
const root = process.cwd();
const load = createRequire(path.join(root, 'package.json'));
const check = process.argv.includes('--check');
const words = (p?: Pair) => ({ vi: p?.[0], en: p?.[1] });
const bad: string[] = [];
let made = 0;

for (const { id, url } of ownGames) {
    const page = url.replace(/^\/g\//, '').replace(/\.html$/, '');
    const file = path.join(root, 'public/g', page.endsWith('/index') ? page.replace(/index$/, 'notes.js') : `${page}-notes.js`);
    if (!existsSync(file)) continue;
    made++;
    const { tips = {}, found = {} } = load(file) as Record<'tips' | 'found', Record<string, Raw>>;
    const list = (kind: 'tip' | 'found', group: Record<string, Raw>) =>
        Object.entries(group).map(([note, n]) => ({ id: note, kind, title: words(n.title), ...(n.formula ? { formula: n.formula } : {}), text: words(n.text), ...(n.care ? { care: words(n.care) } : {}) }));
    const data = { version: NOTES_VERSION, notes: [...list('tip', tips), ...list('found', found)] };
    for (const e of checkNotes(data).errors) bad.push(`${id}/${e.note ?? ''} ${e.field ?? ''}: ${e.code}`);
    const out = path.join(root, 'src/data/learn', `${id}.json`);
    const text = JSON.stringify(data, null, 1) + '\n';
    if (existsSync(out) && readFileSync(out, 'utf8') === text) continue;
    if (check) bad.push(`src/data/learn/${id}.json is out of date: node --import tsx tools/learn/build-notes.mts`);
    else if (!bad.length) writeFileSync(out, text);
}
if (bad.length) {
    console.error(bad.join('\n'));
    process.exit(1);
}
console.log(`${made} own game(s) with notes`);
