/**
 * A studio's study notes, after a person at Game9K has read them (docs/nghiep-vu/101-chip-goi-y-va-so-tay-hoc-tap.md §4):
 *
 *   node --import tsx tools/learn/import-notes.mts <game slug, st-…> <g9k-notes.json>
 *
 * Checks the file against the standard, prints every note to be read, and writes src/data/learn/<slug>.json.
 * The words reach players only when that file is merged, so the pull request is the review. Run it again
 * for a new version of the game. The file comes from the studio's build; this tool downloads nothing.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { ownGames } from '../../src/data/own-games';
import { checkNotes, NOTES_VERSION } from '../../src/lib/learn/standard';

const [slug, file] = process.argv.slice(2);
if (!slug || !file || !/^[a-z0-9][a-z0-9-]{0,63}$/.test(slug)) {
    console.error('usage: node --import tsx tools/learn/import-notes.mts <game slug> <g9k-notes.json>');
    process.exit(2);
}
if (ownGames.some((g) => g.id === slug)) {
    console.error(`${slug} is Game9K's own game: edit its notes.js and run tools/learn/build-notes.mts`);
    process.exit(2);
}
const { errors, notes } = checkNotes(readFileSync(file, 'utf8'));
if (errors.length) {
    for (const e of errors) console.error([e.note, e.field, e.code].filter(Boolean).join(' · '));
    process.exit(1);
}
for (const n of notes) console.log(`\n[${n.kind}] ${n.id}\n  ${n.title.vi} | ${n.title.en}\n  ${n.text.vi}\n  ${n.text.en}${n.care ? `\n  ! ${n.care.vi} | ${n.care.en}` : ''}\n  nguồn: ${n.source ?? 'CHƯA GHI NGUỒN'}`);
const out = path.join('src/data/learn', `${slug}.json`);
writeFileSync(out, JSON.stringify({ version: NOTES_VERSION, notes }, null, 1) + '\n');
console.log(`\n${notes.length} mục → ${out}`);
