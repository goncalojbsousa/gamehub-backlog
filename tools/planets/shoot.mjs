#!/usr/bin/env node
/**
 * Renders the HD planet pictures in public/planets/ from the 3D Pocket World scene
 * (src/features/pocket-world), so a phone that cannot carry the 3D scene still sees the
 * same planet. Needs no internet and no API key.
 *
 *   node tools/planets/shoot.mjs            # every theme
 *   node tools/planets/shoot.mjs tet moc    # some themes
 *
 * Writes <theme>-1200.webp and <theme>-600.webp. Chromium draws WebGL in software here
 * (SwiftShader), about 10 seconds a planet.
 */

import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, existsSync, createReadStream } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join, extname, resolve } from 'node:path';
import { build } from 'esbuild';
import sharp from 'sharp';
import { chromium } from 'playwright';

const root = resolve(new URL('../..', import.meta.url).pathname);
const out = join(root, 'public/planets');
const source = readFileSync(join(root, 'src/features/pocket-world/types/themes.ts'), 'utf8');
const all = [...source.slice(source.indexOf('export const WORLD_THEMES')).matchAll(/\n    id: '([a-z_]+)',\n    category:/g)].map((m) => m[1]);
const wanted = process.argv.slice(2);
for (const w of wanted) if (!all.includes(w)) throw new Error(`Unknown theme ${w}`);
const themes = wanted.length ? wanted : all;

const dir = mkdtempSync(join(tmpdir(), 'planets-'));
writeFileSync(join(dir, 'entry.ts'), `
import { PocketWorldController } from ${JSON.stringify(join(root, 'src/features/pocket-world/three/PocketWorldScene'))};
const theme = new URLSearchParams(location.search).get('theme');
const world = new PocketWorldController(document.getElementById('c')!, () => {});
world.setReadOnly(true);
world.setAutoRotate(false);
if (theme) world.setWorldTheme(theme as never, false);
`);
await build({ entryPoints: [join(dir, 'entry.ts')], bundle: true, format: 'esm', outfile: join(dir, 'entry.js'), logLevel: 'error' });
writeFileSync(join(dir, 'index.html'), '<!doctype html><meta charset="utf-8"><style>html,body,#c{margin:0;width:100%;height:100%;overflow:hidden}</style><div id="c"></div><script type="module" src="/entry.js"></script>');

const server = createServer((req, res) => {
    const file = join(dir, req.url.split('?')[0] === '/' ? 'index.html' : req.url.split('?')[0]);
    if (!existsSync(file)) return res.writeHead(404).end();
    res.writeHead(200, { 'content-type': extname(file) === '.js' ? 'text/javascript' : 'text/html' });
    createReadStream(file).pipe(res);
}).listen(0);
const port = server.address().port;

mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
    for (const theme of themes) {
        const page = await browser.newPage({ viewport: { width: 1200, height: 1200 } });
        const errors = [];
        page.on('pageerror', (e) => errors.push(e.message));
        await page.goto(`http://localhost:${port}/?theme=${theme}`);
        await page.waitForTimeout(5000);
        if (errors.length) throw new Error(`${theme}: ${errors.join(' | ')}`);
        const png = await page.screenshot();
        await page.close();
        await sharp(png).webp({ quality: 82 }).toFile(join(out, `${theme}-1200.webp`));
        await sharp(png).resize(600, 600).webp({ quality: 80 }).toFile(join(out, `${theme}-600.webp`));
        console.log(theme);
    }
} finally {
    await browser.close();
    server.close();
}
