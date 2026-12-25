// Bundles tools/chip-card/source.html into public/chip-card/ (no CDN, no Google Fonts).
// Needs: npm i --no-save esbuild three@0.170.0 postprocessing@6.36.4 n8ao@1.9.4 @fontsource/baloo-2 @fontsource/be-vietnam-pro @fontsource/patrick-hand
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';

const out = 'public/chip-card';
mkdirSync(`${out}/files`, { recursive: true });
let html = readFileSync('tools/chip-card/source.html', 'utf8');
const app = /<script type="module" id="app">([\s\S]*?)<\/script>/.exec(html);
await build({ stdin: { contents: app[1], resolveDir: process.cwd(), loader: 'js' }, bundle: true, format: 'esm', minify: true, outfile: `${out}/app.js` });
html = html.replace(app[0], () => '<script type="module" src="app.js"></script>').replace(/<script type="importmap"[\s\S]*?<\/script>/, '');
writeFileSync(`${out}/index.html`, html);

let css = '';
for (const [font, weights] of [['baloo-2', [600, 700, 800]], ['be-vietnam-pro', [400, 500, 600, 700]], ['patrick-hand', [400]]])
    for (const w of weights) css += readFileSync(`node_modules/@fontsource/${font}/${w}.css`, 'utf8').replace(/, url\([^)]*\.woff\) format\('woff'\)/g, '');
for (const [, f] of css.matchAll(/url\(\.\/files\/([^)]+)\)/g)) copyFileSync(`node_modules/@fontsource/${f.replace(/-(latin|latin-ext|vietnamese|devanagari|cyrillic|cyrillic-ext)-.*$/, '')}/files/${f}`, `${out}/files/${f}`);
writeFileSync(`${out}/fonts.css`, css);
