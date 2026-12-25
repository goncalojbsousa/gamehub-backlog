// EMB-1 (QA report docs/kiem-thu/2026-12-ky-thuat.md §5b, owner 20/12/2026):
// the GamePix player tracks before consent, so it never opens for a player
// known to be under 18; every third-party game frame drops motion sensors and
// sends no address of ours.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { blockedForMinors, isKid, minorCardAttr } from '../../src/lib/catalog/minor-blocked';

type Row = [{ minor?: boolean; birthYear?: number | null } | null, boolean, string | null, boolean];

/** [account age info, signed in, guest band on this device, known minor?] */
const BAND_MINOR_CHECK: Row[] = [
    [{ minor: true, birthYear: 2012 }, true, null, true],
    [{ minor: false, birthYear: 1990 }, true, '13-15', false], // the account's year wins
    [{ minor: false, birthYear: null }, true, '13-15', true], // no year yet: the band fills in
    [null, false, 'under13', true],
    [null, false, '16-17', true],
    [null, false, '18+', false],
    [null, false, null, false], // never asked: not known
];

test('GamePix players are blocked for minors; own games and other hosts are not', () => {
    assert.equal(blockedForMinors('https://play.gamepix.com/2048-blocks-destruction/embed?sid=NNO65'), true);
    assert.equal(blockedForMinors('https://games.gamepix.com/x'), true);
    assert.equal(blockedForMinors('https://notgamepix.com/x'), false);
    assert.equal(blockedForMinors('/g/memory-match.html'), false);
    assert.equal(blockedForMinors('https://cdn.htmlgames.com/x/index.html'), false);
    assert.equal(blockedForMinors(''), false);
    assert.deepEqual(minorCardAttr('https://play.gamepix.com/a/embed'), { 'data-tp': '' });
    assert.deepEqual(minorCardAttr('/g/snake.html'), {});
});

test('who counts as a known minor', () => {
    for (const [account, signedIn, band, expected] of BAND_MINOR_CHECK) {
        assert.equal(isKid(account, signedIn, band), expected, JSON.stringify([account, signedIn, band]));
    }
});

test('every game iframe: no motion sensors, no microphone, no full referrer', () => {
    const files = (function walk(dir: string): string[] {
        return readdirSync(dir).flatMap((f) => {
            const p = path.join(dir, f);
            return statSync(p).isDirectory() ? walk(p) : p.endsWith('.tsx') ? [p] : [];
        });
    })('src');
    let frames = 0;
    for (const f of files) {
        const text = readFileSync(f, 'utf8');
        for (const m of text.matchAll(/<iframe\b[\s\S]*?\/>/g)) {
            const tag = m[0];
            if (/malicious/.test(tag)) continue;
            frames++;
            assert.doesNotMatch(tag, /accelerometer|gyroscope|magnetometer|microphone/, f);
            assert.doesNotMatch(tag, /no-referrer-when-downgrade|unsafe-url/, f);
            assert.match(tag, /referrerPolicy=/, `${f}: set a referrer policy`);
        }
    }
    assert.ok(frames >= 3, `found ${frames} frames`);
});

test('the play page never mounts a tracking player for a known minor', () => {
    const text = readFileSync('src/app/[lang]/play/[id]/play-game-frame.tsx', 'utf8');
    assert.match(text, /const trackingFrame = !own && blockedForMinors\(game\.url\)/);
    assert.match(text, /const kidBlocked = trackingFrame && guard\.minor === true/);
    assert.match(text, /!kidBlocked && !ageUnknown && \(\s*<iframe/);
    assert.match(text, /candidates: guard\.minor \? more\.filter\(\(m\) => !m\.tp\) : more/);
    assert.match(text, /referrerPolicy=\{own \? 'strict-origin-when-cross-origin' : 'no-referrer'\}/);
});

test('cards are hidden for a known minor, and the header turns sensors off', () => {
    assert.match(readFileSync('src/app/globals.css', 'utf8'), /html\[data-kid\] \[data-tp\]/);
    assert.match(readFileSync('src/components/app-shell.tsx', 'utf8'), /<KidMode \/>/);
    assert.match(readFileSync('src/components/play/playcombo-card.tsx', 'utf8'), /minorCardAttr\(game\.url\)/);
    assert.match(readFileSync('src/middleware.ts', 'utf8'), /accelerometer=\(\), gyroscope=\(\), magnetometer=\(\)/);
});
