#!/usr/bin/env node
/**
 * H2 · Trái Đất: the globe pictures in public/planets/earth-globe-{1024,2048}.webp.
 *
 * Source: NASA Blue Marble (land surface, shallow water and shaded topography, equirectangular),
 * public domain as NASA imagery, as shipped in the npm package three-globe (MIT) at
 * example/img/earth-blue-marble.jpg (4096 × 2048). nasa.gov is not reachable from the build
 * machines, registry.npmjs.org is.
 *
 *   npm pack three-globe && tar xzf three-globe-*.tgz
 *   node tools/planets/globe.mjs package/example/img/earth-blue-marble.jpg
 */

import { resolve } from 'node:path';
import sharp from 'sharp';

const src = process.argv[2];
if (!src) throw new Error('Usage: node tools/planets/globe.mjs <earth-blue-marble.jpg>');
const root = resolve(new URL('../..', import.meta.url).pathname);
for (const [w, quality] of [
    [1024, 78],
    [2048, 80],
]) {
    const out = `${root}/public/planets/earth-globe-${w}.webp`;
    await sharp(src).resize(w, w / 2, { kernel: 'lanczos3' }).webp({ quality, effort: 6 }).toFile(out);
    console.log(out);
}
