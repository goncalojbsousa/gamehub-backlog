// Ảnh bìa Chip thiết kế vườn: chụp chính cảnh 3D của game (models.js, scene.js), không chữ.
//   node tools/images/chip-garden-design-cover.mjs
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';
const DIR = 'public/g/chip-garden-design/', browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), tab = await browser.newPage({ viewport: { width: 1200, height: 900 } }), errors = [];
tab.on('pageerror', (e) => errors.push(e.message)); await tab.setContent('<body style="margin:0"><canvas id="c" style="display:block;width:1200px;height:900px;background:linear-gradient(#8fd3f0,#dff3e2 70%,#f6f2cf)"></canvas>');
for (const f of ['public/g/vendor/three-r128.min.js', ...['data.js', 'core.js', 'models.js', 'scene.js'].map((n) => DIR + n)]) await tab.addScriptTag({ content: readFileSync(f, 'utf8') });
await tab.evaluate(() => {
    const G = Garden3D(document.getElementById('c')), g = GardenCore.fresh('home', true), put = (l) => l.split(' ').slice(1).forEach((q) => GardenCore.put(g, l.split(' ')[0], ...q.split(',').map(Number)));
    ['path 3,4', 'flame 5,3', 'coconut 0,4', 'mango 4,1', 'myrtle 6,2', 'frame 1,3', 'paper 1,3', 'pond 5,5', 'lotus 5,5', 'hibiscus 2,5 2,6', 'jasmine 0,6 1,6', 'taro 6,5', 'areca 5,0', 'pepper 3,0', 'grass 4,6 1,5 4,5', 'pomelo 1,4'].forEach(put);
    G.size(); G.set(g); G.season(1, null); G.guests(12); G.turn(0, -.3); G.zoom(.68); G.shift(.03, .02); const fox = G.fox(); fox.scale.setScalar(2.1); fox.position.set(.15, 0, 2.05); fox.rotation.y = .5; for (let i = 0; i < 40; i++) G.frame(.1); fox.scale.setScalar(2.1); fox.rotation.z = 0; G.frame(.001); fox.scale.setScalar(2.1); G.gl.render(G.scene, G.camera);
});
await tab.waitForTimeout(300); const shot = await tab.screenshot(); await browser.close(); if (errors.length) throw new Error(errors.join('\n'));
const base = 'public/g/covers/chip-garden-design'; await sharp(shot).resize(600, 450).png({ palette: true, colours: 256, quality: 100, dither: 0.5, effort: 10 }).toFile(`${base}.png`); await sharp(shot).resize(600, 450).webp({ quality: 80 }).toFile(`${base}.webp`); await sharp(shot).resize(320, 240).webp({ quality: 80 }).toFile(`${base}-320.webp`); console.log('xong');
