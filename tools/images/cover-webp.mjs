#!/usr/bin/env node
/**
 * Smaller copies of Game9K's own game covers (public/g/covers/*.png) for the
 * game tiles: `<name>.webp` (full size) and `<name>-320.webp` (tile size).
 * The PNG stays as the original and as the share picture; cardImageUrl() serves
 * the WebP copies. Run again after adding or changing a cover:
 *
 *   node tools/images/cover-webp.mjs
 */
import { readdirSync } from 'node:fs';
import sharp from 'sharp';

const DIR = 'public/g/covers';
for (const file of readdirSync(DIR).filter((f) => f.endsWith('.png'))) {
    const base = `${DIR}/${file.slice(0, -4)}`;
    await sharp(`${DIR}/${file}`).webp({ quality: 78 }).toFile(`${base}.webp`);
    await sharp(`${DIR}/${file}`).resize({ width: 320 }).webp({ quality: 78 }).toFile(`${base}-320.webp`);
}
console.log('done');
