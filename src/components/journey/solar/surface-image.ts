/**
 * Hệ Mặt Trời đẹp · the real surface pictures of the journey's bodies (docs/research/he-mat-troi-dep.md),
 * made by tools/planets/solar.mjs and served from public/: nothing is fetched from another site.
 *
 * Surfaces, rings, night lights, clouds and the Milky Way: Solar System Scope, CC BY 4.0, from NASA
 * data. The Earth by day: NASA Blue Marble (public domain). Bright stars: Yale Bright Star Catalogue.
 * Every picture has the code-painted map of textures.ts behind it: shown until the picture
 * arrives, and kept if it never does.
 *
 * No three.js here: the 2D globe, the map and the passport use it too.
 */

import type { BodyId } from './bodies';
import type { Texture } from './textures';

export const SOLAR_DIR = '/planets/solar';

/**
 * Credit line the pages show under the pictures (CC BY 4.0 asks for it). Names and licence only,
 * no Vietnamese label: the line shows as is in all 12 languages (QA 19/12/2026).
 */
export const IMAGE_CREDIT = '© Solar System Scope (CC BY 4.0) · NASA';
export const IMAGE_CREDIT_URL = 'https://www.solarsystemscope.com/textures/';

/** The large pictures (2048 px) only where they show: a wide or dense screen. */
export function preferBig(): boolean {
    if (typeof window === 'undefined') return false;
    return (window.devicePixelRatio || 1) * Math.min(window.innerWidth, 900) > 1100;
}

/** Equirectangular map: column 0 at 180° W, row 0 at 90° N, as textures.ts paints them. */
export function surfaceUrl(id: BodyId, big: boolean): string {
    const w = big ? 2048 : 1024;
    return id === 'earth' ? `/planets/earth-globe-${w}.webp` : `${SOLAR_DIR}/${id}-${w}.webp`;
}
/** 160 px ball lit from the upper left (passport, stage cards). */
export const discUrl = (id: BodyId) => `${SOLAR_DIR}/disc/${id}.webp`;
/** 64 px ball lit face-on (the 2D map draws the night side towards the Sun's far side). */
export const ballUrl = (id: BodyId) => `${SOLAR_DIR}/ball/${id}.webp`;
export const ringUrl = `${SOLAR_DIR}/saturn-ring.webp`;
export const starsUrl = (big: boolean) => `${SOLAR_DIR}/stars-${big ? 2048 : 1024}.webp`;
export const starListUrl = `${SOLAR_DIR}/stars.json`;
export const earthNightUrl = (big: boolean) => `${SOLAR_DIR}/earth-night-${big ? 2048 : 1024}.webp`;
export const earthCloudsUrl = (big: boolean) => `${SOLAR_DIR}/earth-clouds-${big ? 2048 : 1024}.webp`;

const pixels = new Map<string, Promise<Texture | null>>();

/** A picture's pixels, decoded once per URL; null when it cannot be loaded (the painted map stays). */
export function loadPixels(url: string): Promise<Texture | null> {
    const hit = pixels.get(url);
    if (hit) return hit;
    const p = new Promise<Texture | null>((done) => {
        if (typeof Image === 'undefined') return done(null);
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
            try {
                const c = document.createElement('canvas');
                c.width = img.naturalWidth;
                c.height = img.naturalHeight;
                const ctx = c.getContext('2d', { willReadFrequently: true });
                if (!ctx) return done(null);
                ctx.drawImage(img, 0, 0);
                done({ w: c.width, h: c.height, data: ctx.getImageData(0, 0, c.width, c.height).data });
            } catch {
                done(null);
            }
        };
        img.onerror = () => done(null);
        img.src = url;
    });
    pixels.set(url, p);
    // A failed load may succeed later (the network came back): forget it.
    p.then((t) => {
        if (!t) pixels.delete(url);
    });
    return p;
}

/** Galactic latitude and longitude of the Milky Way picture's columns and rows (checked against the Magellanic Clouds). */
export function skyUv(l: number, b: number): [number, number] {
    // u: galactic longitude 0 in the middle, growing to the left; v (from the top): south galactic up.
    const u = (((0.5 - l / (2 * Math.PI)) % 1) + 1) % 1;
    const vTop = 0.5 + b / Math.PI;
    return [u, 1 - vTop];
}

/**
 * Equatorial J2000 → galactic (IAU 1958 frame, J2000 rotation matrix of the Hipparcos catalogue),
 * applied to an ecliptic J2000 direction (obliquity 23.439279°).
 */
export function eclipticToGalactic(x: number, y: number, z: number): [number, number] {
    const e = (23.439279 * Math.PI) / 180;
    const ex = x, ey = y * Math.cos(e) - z * Math.sin(e), ez = y * Math.sin(e) + z * Math.cos(e);
    const gx = -0.0548755604 * ex - 0.8734370902 * ey - 0.4838350155 * ez;
    const gy = 0.4941094279 * ex - 0.44482963 * ey + 0.7469822445 * ez;
    const gz = -0.867666149 * ex - 0.1980763734 * ey + 0.4559837762 * ez;
    return [Math.atan2(gy, gx), Math.asin(Math.max(-1, Math.min(1, gz)))];
}

/** A star's direction in the ecliptic J2000 frame from its right ascension and declination (degrees). */
export function starDirection(raDeg: number, decDeg: number): [number, number, number] {
    const ra = (raDeg * Math.PI) / 180, dec = (decDeg * Math.PI) / 180, e = (23.439279 * Math.PI) / 180;
    const x = Math.cos(dec) * Math.cos(ra), y = Math.cos(dec) * Math.sin(ra), z = Math.sin(dec);
    return [x, y * Math.cos(e) + z * Math.sin(e), -y * Math.sin(e) + z * Math.cos(e)];
}

/** Rough colour of a star from its temperature (hundreds of kelvin), for the point it is drawn as. */
export function starColor(k100: number): [number, number, number] {
    const t = k100 * 100;
    if (t >= 10000) return [0.75, 0.82, 1];
    if (t >= 7500) return [0.9, 0.93, 1];
    if (t >= 6000) return [1, 0.98, 0.94];
    if (t >= 5000) return [1, 0.92, 0.78];
    if (t >= 3900) return [1, 0.8, 0.6];
    return [1, 0.7, 0.5];
}
