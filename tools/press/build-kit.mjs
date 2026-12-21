#!/usr/bin/env node
/**
 * Builds the press kit files in public/press/ (docs/press/README.md):
 *
 *   node --import tsx tools/press/build-kit.mjs [<folder of fresh screenshots>]
 *
 * - logo and app icon: the approved SVGs in docs/brand/live/ (logo A "Huy hiệu", 18/12/2026),
 *   copied unchanged, plus PNG renders on a transparent background;
 * - Chip: three approved poses from public/brand/chip-fox/, copied unchanged, plus PNG renders;
 * - screenshots: when a folder is given, its <page>-<desktop|phone>.png files become webp
 *   (take them with tools/press/shoot-live.cjs: real game9k.com, 1440×900 and 390×844);
 * - texts/: the boilerplates and the sample release from docs/press/, as plain text for readers
 *   (owner's slots replaced by neutral words, game counts from src/lib/press/game-count.ts);
 * - game9k-press-kit.zip: all of the above, and its size in src/app/[lang]/press/kit-meta.json.
 * Nothing is redrawn: the drawings come only from the approved files.
 */
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { plainText } from '../../src/lib/press/markdown.ts';
import { PRESS_DRAWINGS, PRESS_SHOTS, PRESS_TEXTS } from '../../src/app/[lang]/press/files.ts';
import { libraryFloor, ownOnShelf } from '../../src/lib/press/game-count.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const out = path.join(root, 'public/press');
const shots = process.argv[2];

/** Numbers in each text's language: "1.970" in Vietnamese, "1,970" in English. */
const valuesFor = (lang) => ({ games: libraryFloor().toLocaleString(lang), ownGames: ownOnShelf().toLocaleString(lang) });

mkdirSync(path.join(out, 'screenshots'), { recursive: true });
mkdirSync(path.join(out, 'texts'), { recursive: true });
for (const d of PRESS_DRAWINGS) {
    const svg = readFileSync(path.join(root, d.source));
    writeFileSync(path.join(out, `${d.name}.svg`), svg);
    await sharp(svg, { density: 600 }).resize({ width: d.png }).png({ compressionLevel: 9 }).toFile(path.join(out, `${d.name}.png`));
}
if (shots) {
    for (const s of PRESS_SHOTS) {
        for (const size of ['desktop', 'phone']) {
            await sharp(path.join(shots, `${s.page}-${size}.png`)).webp({ quality: 82 }).toFile(path.join(out, 'screenshots', `${s.page}-${size}.webp`));
        }
    }
}
for (const t of PRESS_TEXTS) {
    writeFileSync(path.join(out, 'texts', `${t.name}.txt`), plainText(readFileSync(path.join(root, 'docs/press', t.source), 'utf8'), t.lang, valuesFor(t.lang)));
}

const zip = path.join(out, 'game9k-press-kit.zip');
rmSync(zip, { force: true });
const staging = mkdtempSync(path.join(tmpdir(), 'press-'));
cpSync(out, path.join(staging, 'game9k-press-kit'), { recursive: true });
execFileSync('zip', ['-X', '-q', '-r', zip, 'game9k-press-kit'], { cwd: staging });
rmSync(staging, { recursive: true, force: true });
// The page shows the zip's size without reading public/ at run time (it is not in the function bundle).
writeFileSync(path.join(root, 'src/app/[lang]/press/kit-meta.json'), `${JSON.stringify({ zipBytes: statSync(zip).size }, null, 4)}\n`);
console.log(`public/press ready (over ${libraryFloor()} games, ${ownOnShelf()} own), zip ${(statSync(zip).size / 1024).toFixed(0)} kB`);
