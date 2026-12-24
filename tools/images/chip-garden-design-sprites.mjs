// Hình 2D của Chip thiết kế vườn: chụp chính các mẫu 3D trong models.js từ hai phía (nghiêng và từ trên xuống) thành một tấm.
// Chạy lại khi sửa models.js: node tools/images/chip-garden-design-sprites.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const DIR = 'public/g/chip-garden-design/', CELL = 144, { PLANTS, THINGS } = createRequire(import.meta.url)('../../' + DIR + 'data.js');
const names = [...Object.keys(PLANTS), ...Object.keys(THINGS)], browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage(); page.on('pageerror', (e) => { throw e; });
await page.setContent('<canvas id="c"></canvas>');
for (const f of ['public/g/vendor/three-r128.min.js', DIR + 'models.js']) await page.addScriptTag({ content: readFileSync(f, 'utf8') });
const url = await page.evaluate(({ names, CELL }) => {
    const BIG = CELL * 2, gl = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); gl.setSize(BIG, BIG); gl.outputEncoding = THREE.sRGBEncoding; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
    const sheet = document.createElement('canvas'); sheet.width = CELL * names.length; sheet.height = CELL * 2; const x = sheet.getContext('2d'); x.imageSmoothingQuality = 'high';
    names.forEach((name, i) => {
        const scene = new THREE.Scene(), g = GardenModels.make(name), box = new THREE.Box3(), mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); scene.add(new THREE.HemisphereLight(0xeaf6ff, 0x9aa870, .72));
        const sun = new THREE.DirectionalLight(0xfff0d6, .95); sun.position.set(-4, 7, 5); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2 }); sun.shadow.normalBias = .02; scene.add(sun);
        [g.body, g.bloom].forEach((q) => { if (!q) return; const m = new THREE.Mesh(q, mat); m.castShadow = m.receiveShadow = true; scene.add(m); q.computeBoundingBox(); box.union(q.boundingBox); });
        const mid = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3()), side = Math.max(Math.hypot(s.x, s.z) * .86, s.y * .95 + Math.hypot(s.x, s.z) * .3) / 2 * 1.04, top = Math.max(1, Math.abs(box.min.x) * 2, box.max.x * 2, Math.abs(box.min.z) * 2, box.max.z * 2) / 2 * 1.02;
        [[side, [5, 3.6, 7], mid], [top, [0, 9, .001], new THREE.Vector3(0, mid.y, 0)]].forEach(([r, at, look], row) => { const cam = new THREE.OrthographicCamera(-r, r, r, -r, .1, 40); cam.position.set(at[0] + look.x, at[1] + look.y, at[2] + look.z); cam.lookAt(look); gl.render(scene, cam); x.drawImage(gl.domElement, i * CELL, row * CELL, CELL, CELL); });
    });
    return sheet.toDataURL('image/webp', .7);
}, { names, CELL });
await browser.close(); const file = Buffer.from(url.split(',')[1], 'base64'); writeFileSync(DIR + 'sprites.webp', file); console.log(names.length, 'hình,', file.length, 'byte');
