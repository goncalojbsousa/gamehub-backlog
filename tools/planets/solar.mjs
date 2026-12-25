#!/usr/bin/env node
/**
 * Hệ Mặt Trời đẹp (19/12/2026, docs/research/he-mat-troi-dep.md): the real surface pictures of
 * the journey's bodies, in public/planets/solar/.
 *
 * Sources (licences read from the files themselves, see the research note):
 * - Surface maps, Saturn's rings, the Milky Way: Solar System Scope (INOVE), "based on NASA
 *   elevation and imagery data", CC BY 4.0, https://www.solarsystemscope.com/textures/.
 *   solarsystemscope.com is not reachable from the build machines; the same files (byte for byte
 *   identical in two unrelated repositories) are in github.com/zhangwenqiang0214/solar-system-3d
 *   (MIT, assets/ + CREDITS.md naming Solar System Scope, CC BY 4.0), commit e801066.
 * - The Earth by day stays NASA Blue Marble (public domain), public/planets/earth-globe-*.webp
 *   (tools/planets/globe.mjs). Its night lights and clouds come from Solar System Scope too.
 * - Bright stars: Yale Bright Star Catalogue 5th ed. (Hoffleit & Warren 1991, public catalogue),
 *   as JSON in github.com/brettonw/YaleBrightStarCatalog (MIT), commit abffb3b, bsc5-short.json.
 *
 *   git clone --depth 1 https://github.com/zhangwenqiang0214/solar-system-3d sss
 *   git clone --depth 1 https://github.com/brettonw/YaleBrightStarCatalog ybsc
 *   node tools/planets/solar.mjs sss/assets ybsc/bsc5-short.json
 *
 * Writes, per body: <id>-1024.webp (phones, the 2D globe) and <id>-2048.webp (large screens, 3D),
 * disc/<id>.webp (a 160 px lit ball for the passport and the stage cards) and ball/<id>.webp
 * (64 px, lit face-on, for the 2D map: the page adds the shadow away from the Sun); also
 * saturn-ring.webp, earth-night-*.webp, earth-clouds-*.webp, stars-*.webp and stars.json.
 */

import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import sharp from 'sharp';

const [src, bscPath] = process.argv.slice(2);
if (!src || !bscPath) throw new Error('Usage: node tools/planets/solar.mjs <sss/assets> <bsc5-short.json>');
const root = resolve(new URL('../..', import.meta.url).pathname);
const out = `${root}/public/planets/solar`;
mkdirSync(`${out}/disc`, { recursive: true });
mkdirSync(`${out}/ball`, { recursive: true });

const SURFACES = {
    sun: '2k_sun.jpg',
    mercury: '2k_mercury.jpg',
    venus: '2k_venus_atmosphere.jpg',
    moon: '2k_moon.jpg',
    mars: '2k_mars.jpg',
    jupiter: '2k_jupiter.jpg',
    saturn: '2k_saturn.jpg',
    uranus: '2k_uranus.jpg',
    neptune: '2k_neptune.jpg',
};

const webp = (img, quality) => img.webp({ quality, effort: 6 });
const kb = (b) => `${(b.length / 1024).toFixed(1)} kB`;
async function save(name, img) {
    const buf = await img.toBuffer();
    writeFileSync(`${out}/${name}`, buf);
    console.log(name.padEnd(28), kb(buf));
}

for (const [id, file] of Object.entries(SURFACES)) {
    // The cratered bodies are mostly fine grain: a little more squeeze on the large size.
    const big = id === 'moon' || id === 'mercury' ? 70 : 82;
    for (const [w, q] of [
        [1024, 80],
        [2048, big],
    ]) {
        await save(`${id}-${w}.webp`, webp(sharp(`${src}/${file}`).resize(w, w / 2, { kernel: 'lanczos3' }), q));
    }
}
for (const w of [1024, 2048]) {
    await save(`earth-night-${w}.webp`, webp(sharp(`${src}/2k_earth_nightmap.jpg`).resize(w, w / 2), 78));
    await save(`earth-clouds-${w}.webp`, webp(sharp(`${src}/2k_earth_clouds.jpg`).resize(w, w / 2).grayscale(), 75));
    await save(`stars-${w}.webp`, webp(sharp(`${src}/8k_stars_milky_way.jpg`).resize(w, w / 2, { kernel: 'lanczos3' }), 92));
}
// The ring picture is 2048 × 125 RGBA (colour and see-through), from the inner edge outwards.
await save('saturn-ring.webp', sharp(`${src}/2k_saturn_ring_alpha.png`).resize(1024, 64).webp({ quality: 85, alphaQuality: 90, effort: 6 }));

// ---- Little lit balls, rendered here once (the pages draw nothing) ----

async function raw(file, w) {
    const { data, info } = await sharp(file).resize(w, w / 2).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    return { w: info.width, h: info.height, data };
}
async function ringRaw() {
    const { data, info } = await sharp(`${src}/2k_saturn_ring_alpha.png`).resize(256, 1).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    return { w: info.width, data };
}
function sample(t, lat, lon) {
    const x = ((((lon + Math.PI) / (2 * Math.PI)) % 1) + 1) % 1;
    const c = Math.min(t.w - 1, Math.floor(x * t.w));
    const r = Math.min(t.h - 1, Math.max(0, Math.floor(((Math.PI / 2 - lat) / Math.PI) * t.h)));
    const i = (r * t.w + c) * 3;
    return [t.data[i], t.data[i + 1], t.data[i + 2]];
}
const norm = (v) => {
    const d = Math.hypot(...v);
    return v.map((x) => x / d);
};

const RING = [1.239, 2.27];

/** Longitude (radians) of the reddest spot at 22° S on Jupiter's picture: the Great Red Spot. */
function redSpot(t) {
    const r = Math.round(((90 + 22) / 180) * t.h);
    let best = 0, at = 0;
    for (let c = 0; c < t.w; c++) {
        let red = 0;
        for (let dr = -3; dr <= 3; dr++) {
            const i = ((r + dr) * t.w + c) * 3;
            red += t.data[i] - (t.data[i + 1] + t.data[i + 2]) / 2;
        }
        if (red > best) [best, at] = [red, c];
    }
    return ((at + 0.5) / t.w) * 2 * Math.PI - Math.PI;
}
const ATMOS = { earth: [120, 170, 255], venus: [255, 230, 180], mars: [255, 170, 120], uranus: [170, 235, 240], neptune: [120, 160, 255], jupiter: [255, 230, 200], saturn: [255, 235, 200] };

/**
 * One body seen from the front, `size` px. `lit`: light from the upper left (a three-quarter
 * phase, like a stamp) or face-on (the map draws the night side itself). Saturn gets its rings,
 * tilted 20° towards the eye and leaning 12°; the Sun is drawn with its limb darker.
 */
function ball(id, tex, ring, size, lit) {
    const ext = id === 'saturn' ? RING[1] * 1.02 : 1.08;
    // Light from the upper left and mostly from the front: a small night crescent that still reads on a light page.
    const L = lit === 'face' ? [0, 0, 1] : norm([-0.42, 0.38, 0.82]);
    const img = Buffer.alloc(size * size * 4);
    const tilt = (20 * Math.PI) / 180, lean = (-12 * Math.PI) / 180;
    // Spin axis on screen: up, leant, tipped towards the eye (so the rings show as an ellipse).
    const s = norm([Math.sin(lean) * Math.cos(tilt), Math.cos(lean) * Math.cos(tilt), Math.sin(tilt)]);
    const a0 = norm([Math.cos(lean), -Math.sin(lean), 0]);
    const b0 = norm([s[1] * a0[2] - s[2] * a0[1], s[2] * a0[0] - s[0] * a0[2], s[0] * a0[1] - s[1] * a0[0]]);
    // The longitude in the middle of the ball: the face people know (the Moon's near side,
    // Vietnam, Valles Marineris on Mars, the Great Red Spot found in the picture itself).
    const mid = id === 'jupiter' ? redSpot(tex) : (({ moon: 0, earth: 106, mars: -70 })[id] ?? 20) * (Math.PI / 180);
    const face = mid + Math.PI / 2;
    const px = (2 * ext) / size;
    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            const sx = ((x + 0.5) / size) * 2 * ext - ext;
            const sy = ext - ((y + 0.5) / size) * 2 * ext;
            const rr = sx * sx + sy * sy;
            let r = 0, g = 0, b = 0, al = 0, depth = -Infinity;
            if (rr <= 1 + 2 * px) {
                const z = Math.sqrt(Math.max(0, 1 - rr));
                depth = z;
                const n = [sx, sy, z];
                const lat = Math.asin(Math.max(-1, Math.min(1, n[0] * s[0] + n[1] * s[1] + n[2] * s[2])));
                const lon = Math.atan2(n[0] * b0[0] + n[1] * b0[1] + n[2] * b0[2], n[0] * a0[0] + n[1] * a0[1] + n[2] * a0[2]) + face;
                const [tr, tg, tb] = sample(tex, lat, ((lon + Math.PI) % (2 * Math.PI)) - Math.PI);
                let k;
                if (id === 'sun') k = 0.55 + 0.5 * Math.pow(z, 0.5);
                else {
                    const d = n[0] * L[0] + n[1] * L[1] + n[2] * L[2];
                    // Soft terminator, a little limb darkening, a dim night side.
                    k = 0.1 + 1.0 * Math.max(0, d) ** 0.85 * (0.75 + 0.25 * z);
                }
                r = tr * k; g = tg * k; b = tb * k;
                const atm = ATMOS[id];
                if (atm) {
                    // Thin atmosphere at the limb, on the lit side.
                    const lim = Math.pow(1 - z, 3) * (lit === 'face' ? 0.8 : Math.max(0, n[0] * L[0] + n[1] * L[1] + 0.35));
                    const w = (id === 'earth' ? 0.9 : 0.45) * lim;
                    r = r * (1 - w) + atm[0] * w; g = g * (1 - w) + atm[1] * w; b = b * (1 - w) + atm[2] * w;
                }
                al = Math.max(0, Math.min(1, (1 - Math.sqrt(rr)) / px + 0.5));
            }
            if (ring && Math.abs(s[2]) > 1e-4) {
                // Ray from the eye (+z) through (sx, sy): where it meets the ring plane (normal s).
                const t = -(sx * s[0] + sy * s[1]) / s[2];
                const hit = [sx, sy, t];
                const rho = Math.hypot(...hit);
                if (rho > RING[0] && rho < RING[1] && t > depth) {
                    const ri = Math.min(ring.w - 1, Math.floor(((rho - RING[0]) / (RING[1] - RING[0])) * ring.w));
                    const ra = ring.data[ri * 4 + 3] / 255;
                    // Shadow of the planet on the rings, away from the light.
                    const along = hit[0] * L[0] + hit[1] * L[1] + hit[2] * L[2];
                    const perp = Math.hypot(hit[0] - L[0] * along, hit[1] - L[1] * along, hit[2] - L[2] * along);
                    const sh = lit !== 'face' && along < 0 && perp < 1 ? 0.25 : 1;
                    const tone = 0.95 * sh;
                    r = r * (1 - ra) + ring.data[ri * 4] * tone * ra;
                    g = g * (1 - ra) + ring.data[ri * 4 + 1] * tone * ra;
                    b = b * (1 - ra) + ring.data[ri * 4 + 2] * tone * ra;
                    al = al + ra * (1 - al);
                }
            }
            const i = (y * size + x) * 4;
            // Straight (not premultiplied) alpha.
            img[i] = Math.min(255, r); img[i + 1] = Math.min(255, g); img[i + 2] = Math.min(255, b); img[i + 3] = al * 255;
        }
    }
    return sharp(img, { raw: { width: size, height: size, channels: 4 } });
}

const ring = await ringRaw();
const ALL = { ...SURFACES, earth: null };
for (const id of Object.keys(ALL)) {
    const tex = id === 'earth' ? await raw(`${root}/public/planets/earth-globe-2048.webp`, 1024) : await raw(`${src}/${SURFACES[id]}`, 1024);
    const r = id === 'saturn' ? ring : null;
    await save(`disc/${id}.webp`, (await ball(id, tex, r, 160, 'phase')).webp({ quality: 82, alphaQuality: 90, effort: 6 }));
    await save(`ball/${id}.webp`, (await ball(id, tex, null, 64, 'face')).webp({ quality: 82, alphaQuality: 90, effort: 6 }));
}

// ---- Bright stars: right ascension, declination (degrees, J2000), magnitude, colour ----

const bsc = JSON.parse(readFileSync(bscPath, 'utf8'));
const dms = (s) => {
    const m = s.match(/([+-]?)(\d+)°\s*(\d+)′\s*([\d.]+)″/);
    const v = +m[2] + +m[3] / 60 + +m[4] / 3600;
    return m[1] === '-' ? -v : v;
};
const hms = (s) => {
    const m = s.match(/(\d+)h\s*(\d+)m\s*([\d.]+)s/);
    return (+m[1] + +m[2] / 60 + +m[3] / 3600) * 15;
};
const stars = bsc
    .filter((s) => s.V !== undefined && +s.V <= 5.0 && s.RA && s.Dec)
    .map((s) => [+hms(s.RA).toFixed(2), +dms(s.Dec).toFixed(2), +(+s.V).toFixed(2), Math.round((+s.K || 6000) / 100)]);
writeFileSync(`${out}/stars.json`, JSON.stringify(stars));
console.log('stars.json'.padEnd(28), `${stars.length} stars, ${kb(Buffer.from(JSON.stringify(stars)))}`);
