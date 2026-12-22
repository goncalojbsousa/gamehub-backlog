#!/usr/bin/env node
/**
 * Bộ mẫu khởi đầu cho studio (docs/nghiep-vu/72-bo-mau-khoi-dau-studio.md).
 *
 *   node tools/studio/build-starter-kit.mjs
 *
 * Runs before every build (package.json "build" and "dev", .github/workflows/mobile.yml) and writes,
 * both ignored by git:
 *   - public/downloads/game9k-starter-kit.zip: kits/starter-html5/ plus g9k.js copied from
 *     public/g/g9k.js, so the zip always carries the SDK the site serves;
 *   - public/kits/starter-html5/: the playable files only (index.html, game.js, style.css,
 *     host.html, g9k.js), framed by /studio/starter-kit. The middleware lets /kits/ be framed by
 *     Game9K itself, as /g/.
 *
 * No dependency: a stored-and-deflated ZIP is written by hand. Entries carry a fixed date, so the
 * same files give the same bytes on every build.
 */
import { mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { deflateRawSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const KIT_DIR = path.join(ROOT, 'kits/starter-html5');
export const SDK_FILE = path.join(ROOT, 'public/g/g9k.js');
export const ZIP_PATH = path.join(ROOT, 'public/downloads/game9k-starter-kit.zip');
export const PLAY_DIR = path.join(ROOT, 'public/kits/starter-html5');
/** Folder name inside the zip. */
export const ZIP_FOLDER = 'game9k-starter-kit';
/** Files served for "play the sample" on /studio/starter-kit. */
export const PLAY_FILES = ['index.html', 'game.js', 'style.css', 'host.html', 'g9k.js'];

/** The kit's files, name → bytes, with g9k.js from public/g/. */
export function kitFiles() {
    const files = new Map();
    for (const name of readdirSync(KIT_DIR).sort()) {
        const f = path.join(KIT_DIR, name);
        if (name.startsWith('.') || !statSync(f).isFile() || name === 'g9k.js') continue;
        files.set(name, readFileSync(f));
    }
    files.set('g9k.js', readFileSync(SDK_FILE));
    return files;
}

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
});
export function crc32(buf) {
    let c = 0xffffffff;
    for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
}

// 22/12/2026 00:00 in MS-DOS time.
const DOS_TIME = 0;
const DOS_DATE = ((2026 - 1980) << 9) | (12 << 5) | 22;

/** A ZIP of `files` (name → bytes) under one folder. */
export function makeZip(files, folder = ZIP_FOLDER) {
    const locals = [];
    const centrals = [];
    let offset = 0;
    for (const [name, data] of files) {
        const fileName = Buffer.from(`${folder}/${name}`, 'utf8');
        const deflated = deflateRawSync(data, { level: 9 });
        const crc = crc32(data);
        const local = Buffer.alloc(30);
        local.writeUInt32LE(0x04034b50, 0);
        local.writeUInt16LE(20, 4); // version needed
        local.writeUInt16LE(0x0800, 6); // UTF-8 names
        local.writeUInt16LE(8, 8); // deflate
        local.writeUInt16LE(DOS_TIME, 10);
        local.writeUInt16LE(DOS_DATE, 12);
        local.writeUInt32LE(crc, 14);
        local.writeUInt32LE(deflated.length, 18);
        local.writeUInt32LE(data.length, 22);
        local.writeUInt16LE(fileName.length, 26);
        local.writeUInt16LE(0, 28);
        locals.push(local, fileName, deflated);

        const central = Buffer.alloc(46);
        central.writeUInt32LE(0x02014b50, 0);
        central.writeUInt16LE((3 << 8) | 20, 4); // made by Unix, 2.0
        central.writeUInt16LE(20, 6);
        central.writeUInt16LE(0x0800, 8);
        central.writeUInt16LE(8, 10);
        central.writeUInt16LE(DOS_TIME, 12);
        central.writeUInt16LE(DOS_DATE, 14);
        central.writeUInt32LE(crc, 16);
        central.writeUInt32LE(deflated.length, 20);
        central.writeUInt32LE(data.length, 24);
        central.writeUInt16LE(fileName.length, 28);
        central.writeUInt32LE((0o100644 << 16) >>> 0, 38); // -rw-r--r--
        central.writeUInt32LE(offset, 42);
        centrals.push(central, fileName);
        offset += local.length + fileName.length + deflated.length;
    }
    const centralSize = centrals.reduce((s, b) => s + b.length, 0);
    const end = Buffer.alloc(22);
    end.writeUInt32LE(0x06054b50, 0);
    end.writeUInt16LE(files.size, 8);
    end.writeUInt16LE(files.size, 10);
    end.writeUInt32LE(centralSize, 12);
    end.writeUInt32LE(offset, 16);
    return Buffer.concat([...locals, ...centrals, end]);
}

/** Reads a ZIP written by makeZip back into name → bytes (for the tests). */
export async function readZip(zip) {
    const { inflateRawSync } = await import('node:zlib');
    const out = new Map();
    let at = 0;
    while (zip.readUInt32LE(at) === 0x04034b50) {
        const size = zip.readUInt32LE(at + 18);
        const nameLen = zip.readUInt16LE(at + 26);
        const extra = zip.readUInt16LE(at + 28);
        const name = zip.subarray(at + 30, at + 30 + nameLen).toString('utf8');
        const start = at + 30 + nameLen + extra;
        out.set(name, inflateRawSync(zip.subarray(start, start + size)));
        at = start + size;
    }
    return out;
}

export function buildStarterKit() {
    const files = kitFiles();
    const zip = makeZip(files);
    mkdirSync(path.dirname(ZIP_PATH), { recursive: true });
    writeFileSync(ZIP_PATH, zip);
    rmSync(PLAY_DIR, { recursive: true, force: true });
    mkdirSync(PLAY_DIR, { recursive: true });
    for (const name of PLAY_FILES) writeFileSync(path.join(PLAY_DIR, name), files.get(name));
    return { bytes: zip.length, files: [...files.keys()] };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const { bytes, files } = buildStarterKit();
    console.log(`starter kit: ${path.relative(ROOT, ZIP_PATH)} ${(bytes / 1024).toFixed(1)} kB, ${files.length} files`);
}
