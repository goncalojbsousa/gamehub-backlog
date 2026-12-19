/**
 * Hệ Mặt Trời đẹp (docs/research/he-mat-troi-dep.md): the real pictures are all in public/ (no other
 * site at run time), small enough for a phone, credited, and the sky is put where it really is.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { STAGE_IDS } from '../../src/lib/journey/stages';
import { ballUrl, discUrl, eclipticToGalactic, IMAGE_CREDIT, ringUrl, skyUv, starDirection, starListUrl, starsUrl, surfaceUrl } from '../../src/components/journey/solar/surface-image';

const pub = (url: string) => path.join(process.cwd(), 'public', url);
const kb = (url: string) => statSync(pub(url)).size / 1024;
const RAD = Math.PI / 180;

test('every body has its real picture in two sizes, a stamp ball and a map ball, all in public/', () => {
    for (const id of STAGE_IDS) {
        for (const url of [surfaceUrl(id, false), surfaceUrl(id, true), discUrl(id), ballUrl(id)]) {
            assert.ok(url.startsWith('/'), `${url} is served from the site itself`);
            assert.ok(existsSync(pub(url)), `${url} exists`);
        }
        assert.ok(kb(surfaceUrl(id, false)) < 130, `${id} phone picture stays small`);
        assert.ok(kb(discUrl(id)) < 10 && kb(ballUrl(id)) < 4, `${id} balls stay tiny`);
    }
    for (const url of [ringUrl, starsUrl(false), starsUrl(true), starListUrl]) assert.ok(existsSync(pub(url)), url);
});

test('what a phone loads before any tap stays well under 1.5 MB of pictures', () => {
    // /journey/[planet]: one surface picture; the hub: ten stamps; the map: ten balls.
    const worst = Math.max(...STAGE_IDS.map((id) => kb(surfaceUrl(id, false))));
    const stamps = STAGE_IDS.reduce((s, id) => s + kb(discUrl(id)) + kb(ballUrl(id)), 0);
    assert.ok(worst + stamps < 300, `${Math.round(worst + stamps)} kB`);
});

test('the pages credit Solar System Scope (CC BY 4.0) and NASA', () => {
    assert.match(IMAGE_CREDIT, /Solar System Scope/);
    assert.match(IMAGE_CREDIT, /CC BY 4\.0/);
    assert.match(IMAGE_CREDIT, /NASA/);
    // Shown untranslated in every language: no Vietnamese words in it (QA 19/12/2026).
    assert.doesNotMatch(IMAGE_CREDIT, /[À-ỹ]/);
    for (const f of ['src/components/journey/solar/solar-system-view.tsx', 'src/components/journey/solar/planet-review-view.tsx', 'src/components/journey/hub/passport.tsx', 'src/components/orbit-lab/lab-view.tsx']) {
        assert.match(readFileSync(f, 'utf8'), /ImageCredit/, f);
    }
});

test('the Milky Way picture is turned the real way: galactic centre in Sagittarius, the Large Magellanic Cloud where it is', () => {
    // Galactic centre: RA 266.405°, Dec −28.936° → l = 0, b = 0 → the middle of the picture.
    const [l0, b0] = eclipticToGalactic(...starDirection(266.405, -28.936));
    assert.ok(Math.abs(l0) < 0.2 * RAD && Math.abs(b0) < 0.2 * RAD);
    const [u0, v0] = skyUv(l0, b0);
    assert.ok(Math.abs(u0 - 0.5) < 0.002 && Math.abs(v0 - 0.5) < 0.002);
    // LMC: RA 80.894°, Dec −69.756° → l ≈ 280.5°, b ≈ −32.9°; in the picture at u ≈ 0.72, 31.7% from the top.
    const [l, b] = eclipticToGalactic(...starDirection(80.894, -69.756));
    assert.ok(Math.abs(((l / RAD + 360) % 360) - 280.47) < 0.3, `l = ${l / RAD}`);
    assert.ok(Math.abs(b / RAD + 32.89) < 0.3, `b = ${b / RAD}`);
    const [u, v] = skyUv(l, b);
    assert.ok(Math.abs(u - 0.721) < 0.003, `u = ${u}`);
    assert.ok(Math.abs(1 - v - 0.317) < 0.003, `v = ${v}`);
});

test('the bright stars come from the catalogue: Sirius is the brightest, where it is', () => {
    const stars = JSON.parse(readFileSync(pub(starListUrl), 'utf8')) as [number, number, number, number][];
    assert.ok(stars.length > 1000 && stars.length < 2500);
    const brightest = stars.reduce((a, s) => (s[2] < a[2] ? s : a));
    assert.ok(Math.abs(brightest[0] - 101.29) < 0.1 && Math.abs(brightest[1] + 16.72) < 0.1, `Sirius at ${brightest}`);
});
