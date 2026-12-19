#!/usr/bin/env node
/**
 * Bầu trời hành tinh xa (docs/nghiep-vu/41-bau-troi-hanh-tinh-xa.md): every confirmed planet outside
 * the Solar System, one row each, from the NASA Exoplanet Archive, packed into
 * public/planets/exo/exoplanets.json. Run once by hand; the page never calls NASA.
 *
 * Source: NASA Exoplanet Archive, table pscomppars ("Planetary Systems Composite Parameters", one row
 * per confirmed planet), through the archive's TAP service
 * https://exoplanetarchive.ipac.caltech.edu/TAP/sync. Acknowledgement asked by the archive:
 * "This research has made use of the NASA Exoplanet Archive, which is operated by the California
 * Institute of Technology, under contract with the National Aeronautics and Space Administration
 * under the Exoplanet Exploration Program."
 *
 *   NODE_USE_ENV_PROXY=1 node tools/planets/exoplanets.mjs           # download, then pack
 *   node tools/planets/exoplanets.mjs saved.csv [YYYY-MM-DD]         # pack a CSV saved before
 *
 * Packing (columns, no repeated keys, small integers):
 * - hosts: [name, distance in parsec (3 significant digits) or null, ra ×100, dec ×100, planets in the system];
 * - planets: [host index, name (or "" + letter when the name is "<host> <letter>"), discovery year,
 *   method index, radius in Earth radii or null, mass in Earth masses or null (3 significant digits),
 *   equilibrium temperature in K or null].
 * A value the archive does not have stays null: the page writes "chưa đo được", never a guess.
 */

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { gzipSync } from 'node:zlib';

const COLUMNS = ['pl_name', 'hostname', 'disc_year', 'discoverymethod', 'sy_dist', 'pl_rade', 'pl_bmasse', 'pl_eqt', 'sy_pnum', 'ra', 'dec'];
const TAP = 'https://exoplanetarchive.ipac.caltech.edu/TAP/sync';

const root = resolve(new URL('../..', import.meta.url).pathname);
const outDir = `${root}/public/planets/exo`;

/** CSV as the TAP service writes it: quoted strings may hold commas. */
function parseCsv(text) {
    const rows = [];
    let row = [], cell = '', quoted = false;
    for (let i = 0; i < text.length; i++) {
        const c = text[i];
        if (quoted) {
            if (c === '"' && text[i + 1] === '"') (cell += '"'), i++;
            else if (c === '"') quoted = false;
            else cell += c;
        } else if (c === '"') quoted = true;
        else if (c === ',') row.push(cell), (cell = '');
        else if (c === '\n' || c === '\r') {
            if (c === '\r' && text[i + 1] === '\n') i++;
            row.push(cell), rows.push(row), (row = []), (cell = '');
        } else cell += c;
    }
    if (cell || row.length) row.push(cell), rows.push(row);
    return rows.filter((r) => r.length > 1);
}

const num = (s) => (s === '' || s === undefined || s === null ? null : Number(s));
const scaled = (v, k) => (v === null || !Number.isFinite(v) ? null : Math.round(v * k));
/** Three significant digits: as precise as the page shows, and 0,02 Earth masses stays 0,02. */
const sig3 = (v) => (v === null || !Number.isFinite(v) || v <= 0 ? null : Number(v.toPrecision(3)));

async function download() {
    const query = `select ${COLUMNS.join(',')} from pscomppars`;
    const url = `${TAP}?query=${encodeURIComponent(query)}&format=csv`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`NASA Exoplanet Archive answered ${res.status}`);
    return res.text();
}

const [file, dateArg] = process.argv.slice(2);
const csv = file ? readFileSync(file, 'utf8') : await download();
const fetched = dateArg ?? new Date().toISOString().slice(0, 10);
const [head, ...body] = parseCsv(csv);
const at = Object.fromEntries(head.map((h, i) => [h.trim(), i]));
for (const c of COLUMNS) if (!(c in at)) throw new Error(`missing column ${c}`);

const rows = body
    .map((r) => Object.fromEntries(COLUMNS.map((c) => [c, r[at[c]]])))
    .filter((r) => r.pl_name && r.hostname && Number.isInteger(num(r.disc_year)) && num(r.ra) !== null && num(r.dec) !== null)
    .sort((a, b) => num(a.disc_year) - num(b.disc_year) || a.pl_name.localeCompare(b.pl_name));

const methods = [...new Set(rows.map((r) => r.discoverymethod))].sort();
const hostIndex = new Map();
const hosts = [];
const planets = [];
for (const r of rows) {
    let h = hostIndex.get(r.hostname);
    if (h === undefined) {
        h = hosts.length;
        hostIndex.set(r.hostname, h);
        hosts.push([r.hostname, sig3(num(r.sy_dist)), scaled(num(r.ra), 100), scaled(num(r.dec), 100), num(r.sy_pnum) ?? 1]);
    }
    const short = r.pl_name.startsWith(`${r.hostname} `) ? r.pl_name.slice(r.hostname.length + 1) : null;
    planets.push([
        h,
        short !== null && /^[a-z]$/.test(short) ? short : r.pl_name,
        num(r.disc_year),
        methods.indexOf(r.discoverymethod),
        sig3(num(r.pl_rade)),
        sig3(num(r.pl_bmasse)),
        scaled(num(r.pl_eqt), 1),
    ]);
}

const out = {
    v: 1,
    source: 'NASA Exoplanet Archive, pscomppars (TAP)',
    fetched,
    rows: planets.length,
    methods,
    hosts,
    planets,
};
const json = JSON.stringify(out);
mkdirSync(outDir, { recursive: true });
writeFileSync(`${outDir}/exoplanets.json`, json);
const years = {};
for (const p of planets) years[p[2]] = (years[p[2]] ?? 0) + 1;
console.log(`rows ${planets.length} (of ${body.length}), hosts ${hosts.length}, years ${Object.keys(years)[0]}–${Object.keys(years).at(-1)}`);
console.log(`exoplanets.json ${(json.length / 1024).toFixed(1)} kB, gzip ${(gzipSync(json).length / 1024).toFixed(1)} kB, fetched ${fetched}`);
