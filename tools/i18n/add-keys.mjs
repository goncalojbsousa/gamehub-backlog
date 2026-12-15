#!/usr/bin/env node
/**
 * Add UI strings to every locale of src/constants/translations.ts at once.
 *
 *   node tools/i18n/add-keys.mjs tools/i18n/batches/<name>.json
 *
 * The batch file maps each key to its 12 strings, in the catalogue's locale
 * order: vi, en, zh, es, hi, ar, fr, pt, ru, ja, ko, it. A key a locale already
 * defines is left alone, so re-running a batch is harmless; pass --replace to
 * overwrite the existing strings of the batch's keys instead.
 *
 *   node tools/i18n/add-keys.mjs --replace tools/i18n/batches/<name>.json
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const LOCALES = ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it'];
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const file = path.join(root, 'src/constants/translations.ts');

const args = process.argv.slice(2);
const replace = args.includes('--replace');
const batchPath = args.find((a) => !a.startsWith('--'));
if (!batchPath) {
    console.error('usage: node tools/i18n/add-keys.mjs <batch.json>');
    process.exit(2);
}
const batch = JSON.parse(readFileSync(batchPath, 'utf8'));
for (const [key, values] of Object.entries(batch)) {
    if (!Array.isArray(values) || values.length !== LOCALES.length || values.some((v) => typeof v !== 'string')) {
        console.error(`bad entry for ${key}: need ${LOCALES.length} strings`);
        process.exit(1);
    }
}

const lines = readFileSync(file, 'utf8').split('\n');
let added = 0;
// Walk locales from the last to the first so earlier line numbers stay valid.
for (let li = LOCALES.length - 1; li >= 0; li -= 1) {
    const code = LOCALES[li];
    const start = lines.findIndex((l) => l === `const ${code} = {` || l === `const ${code}: Catalogue = {`);
    if (start < 0) throw new Error(`locale ${code} not found`);
    let end = start + 1;
    while (lines[end] !== '};') end += 1;
    const insert = [];
    for (const [key, values] of Object.entries(batch)) {
        const keyLine = `    ${JSON.stringify(key)}:`;
        const at = lines.slice(start, end).indexOf(keyLine);
        if (at >= 0) {
            if (replace) {
                lines[start + at + 1] = `        ${JSON.stringify(values[li])},`;
                added += 1;
            }
            continue;
        }
        insert.push(`    ${JSON.stringify(key)}:`, `        ${JSON.stringify(values[li])},`);
        added += 1;
    }
    lines.splice(end, 0, ...insert);
}
writeFileSync(file, lines.join('\n'));
console.log(`${replace ? 'replaced/added' : 'added'} ${added} strings`);
