/**
 * Rebuilds earth-mask.ts (J2): Natural Earth 1:50m land (public domain) from world-atlas (ISC),
 * point in polygon on the sphere with d3-geo (ISC). Not part of the app; run by hand:
 *   mkdir /tmp/mask && cd /tmp/mask && npm i world-atlas@2 topojson-client@3 d3-geo@3
 *   node <repo>/src/components/journey/solar/tools/make-earth-mask.mjs   (writes mask.txt, a few minutes)
 */
import { readFileSync } from 'node:fs';
import { feature } from 'topojson-client';
import { geoContains } from 'd3-geo';
const topo = JSON.parse(readFileSync(process.cwd() + '/node_modules/world-atlas/land-50m.json', 'utf8'));
const land = feature(topo, topo.objects.land);
const polys = [];
for (const f of land.features) {
  const g = f.geometry;
  const list = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
  for (const p of list) {
    let minx=1e9,maxx=-1e9,miny=1e9,maxy=-1e9;
    for (const [x,y] of p[0]) { minx=Math.min(minx,x);maxx=Math.max(maxx,x);miny=Math.min(miny,y);maxy=Math.max(maxy,y); }
    polys.push({ rings: p, minx,maxx,miny,maxy });
  }
}
function inside(x, y) {
  for (const p of polys) {
    if (x < p.minx || x > p.maxx || y < p.miny || y > p.maxy) continue;
    let c = false;
    for (const r of p.rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const [xi, yi] = r[i], [xj, yj] = r[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
    }
    if (c) return true;
  }
  return false;
}
const W = 360, H = 180;
const rows = [];
let ascii = '';
for (let r = 0; r < H; r++) {
  const lat = 90 - (r + 0.5) * (180 / H);
  let runs = [], cur = 0, n = 0, line='';
  for (let c = 0; c < W; c++) {
    const lon = -180 + (c + 0.5) * (360 / W);
    const v = geoContains(land, [lon, lat]) ? 1 : 0;
    if (r % 4 === 0 && c % 3 === 0) line += v ? '#' : '.';
    if (v === cur) n++; else { runs.push(n); cur = v; n = 1; }
  }
  runs.push(n);
  if (line) ascii += line + '\n';
  rows.push(runs.map((x) => x.toString(36)).join(','));
}
const s = rows.join(';');
process.stdout.write(ascii);
console.error('len', s.length);
import('node:fs').then(fs => fs.writeFileSync('mask.txt', s));
