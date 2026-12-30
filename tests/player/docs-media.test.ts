/**
 * No new pictures, videos or sound in docs/ (owner's decision, 30/12/2026; rule in CLAUDE.md).
 * docs/ held 2,695 such files (about 415 MB) and every screenshot added stays in the git history for good.
 * The files that were there on that day are listed in tools/docs-media/baseline.txt and may stay. A new one is allowed
 * only when the product needs it: code, a test or a tool names its exact path (for example the source picture of a
 * guide in src/data/news), and it is at most 300 kB. Screenshots taken to check a change stay outside the repository.
 */
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

const MEDIA = /\.(png|jpe?g|webp|gif|avif|bmp|mp4|mov|webm|mp3|m4a|wav|pdf|zip)$/i;
const BASELINE = 'tools/docs-media/baseline.txt';
const MAX_BYTES = 300_000;

function walk(dir: string, keep: (file: string) => boolean, out: string[] = []): string[] {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const file = path.posix.join(dir, entry.name);
        if (entry.isDirectory()) walk(file, keep, out);
        else if (keep(file)) out.push(file);
    }
    return out;
}

/** What a media file in docs/ must satisfy when it is not in the baseline. */
export function refusals(added: string[], named: (file: string) => boolean, size: (file: string) => number): string[] {
    return added.flatMap((file) => {
        if (!named(file)) return [`${file}: new media in docs/ that no code, test or tool names. Keep screenshots outside the repository.`];
        if (size(file) > MAX_BYTES) return [`${file}: ${size(file)} bytes, over ${MAX_BYTES}. Compress it (WebP) or keep it outside the repository.`];
        return [];
    });
}

test('docs/ takes no new picture, video or sound, unless the product names it and it is small', () => {
    const known = new Set(readFileSync(BASELINE, 'utf8').split('\n').filter(Boolean));
    const added = walk('docs', (f) => MEDIA.test(f)).filter((f) => !known.has(f));
    if (!added.length) return;
    // Only read the code when something new turned up.
    const code = ['src', 'tests', 'tools'].flatMap((dir) => walk(dir, (f) => /\.(ts|tsx|mjs|cjs|js|json)$/.test(f) && f !== BASELINE))
        .map((f) => readFileSync(f, 'utf8')).join('\n');
    assert.deepEqual(refusals(added, (f) => code.includes(f), (f) => statSync(f).size), []);
});

test('the check itself: an unnamed screenshot and an oversized picture are refused, a small named one passes', () => {
    const named = (f: string) => f === 'docs/a/guide.webp' || f === 'docs/a/huge.webp';
    const size = (f: string) => (f === 'docs/a/huge.webp' ? MAX_BYTES + 1 : 1000);
    assert.deepEqual(refusals(['docs/a/guide.webp'], named, size), []);
    assert.equal(refusals(['docs/a/shot.png'], named, size).length, 1);
    assert.match(refusals(['docs/a/huge.webp'], named, size)[0], /over 300000/);
});

test('the baseline lists only media under docs/, sorted', () => {
    const lines = readFileSync(BASELINE, 'utf8').split('\n').filter(Boolean);
    assert.ok(lines.length > 2000);
    assert.ok(lines.every((l) => l.startsWith('docs/') && MEDIA.test(l)));
    assert.deepEqual(lines, [...lines].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)));
});
