import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { ownGames } from '../../src/data/own-games';

/** The round recorder on every own game that paints a canvas (docs/nghiep-vu/151-quay-video-van-choi.md). */
const read = (f: string) => readFileSync(join(process.cwd(), f), 'utf8');

/**
 * These own games draw the whole board with DOM elements, no canvas anywhere, so there is
 * nothing for MediaRecorder to capture. When one of them learns to paint on a canvas, move
 * it out of this list — the game's page then asks for its clip.js tag.
 */
const DOM_ONLY = new Set([
    'g9k-lat-the', // memory-match.html
    'g9k-tinh-nham', // mental-math.html
    'g9k-2048', // merge-2048.html
    'g9k-cham-nhanh', // quick-tap.html
    'g9k-sudoku', // sudoku.html
    'g9k-xep-bi', // five-balls.html
    'g9k-do-min', // minesweeper.html
    'g9k-noi-so', // number-order.html
    'g9k-animal-guess', // animal-guess/index.html
    'g9k-english-hunt', // english-hunt/index.html
    'g9k-chip-family-tree-18', // chip-family-tree-18/index.html
    'g9k-robot-workshop', // robot-workshop/index.html
]);

const pageOf = (id: string) => 'public/g/' + ownGames.find((g) => g.id === id)!.url.replace('/g/', '');

/** Every code file under a game folder (a folder game's own code only — public/g shared files are not in the folder). */
function ownFiles(page: string, scripts: string[]): string[] {
    if (!page.endsWith('/index.html')) {
        return [page, ...scripts.filter((s) => !s.startsWith('http') && existsSync(join(process.cwd(), 'public/g', s))).map((s) => 'public/g/' + s)];
    }
    const dir = page.replace(/\/index\.html$/, '');
    const walk = (d: string): string[] => {
        const out: string[] = [];
        for (const e of readdirSync(join(process.cwd(), d), { withFileTypes: true })) {
            const p = d + '/' + e.name;
            if (e.isDirectory()) out.push(...walk(p)); else if (/\.(html|js)$/.test(e.name)) out.push(p);
        }
        return out;
    };
    return walk(dir);
}

test('round videos: every own game on the shelf that paints a canvas carries the recorder', () => {
    assert.ok(ownGames.length >= 60, `the shelf has ${ownGames.length} games`);
    for (const g of ownGames) {
        const page = pageOf(g.id);
        assert.ok(existsSync(page), page);
        const html = read(page);
        const scripts = [...html.matchAll(/<script\s+src="([^"]+)"/g)].map((m) => m[1]);
        const g9kAt = scripts.findIndex((s) => s.endsWith('g9k.js'));
        assert.ok(g9kAt >= 0, `${page} loads the SDK`);
        if (DOM_ONLY.has(g.id)) {
            assert.ok(!scripts.some((s) => s.endsWith('clip.js')), `${g.id} paints no canvas, so it carries no recorder yet`);
            continue;
        }
        const clipAt = scripts.findIndex((s) => s.endsWith('clip.js'));
        assert.ok(clipAt >= 0, `${page} loads clip.js`);
        assert.ok(clipAt > g9kAt, `${page} loads clip.js after the SDK`);
        const clipTag = html.match(/<script\s+src="((?:\.\.\/)?clip\.js)"[^>]*>/)![0];
        assert.match(clipTag, new RegExp(`data-id="${g.id}"`), `${page} names its shelf id for the challenge link`);
        // the game must actually paint a canvas, in the page or at run time
        const paints = ownFiles(page, scripts).some((f) => /<canvas|createElement\('canvas'\)|createElement\("canvas"\)/.test(read(f)));
        assert.ok(paints, `${g.id} paints a canvas — if it truly does not, move it into DOM_ONLY`);
    }
});

test('round videos: runtime 3D boards carry the marker, in source and in the built bundle', () => {
    // these boards are created at run time: chess 2D/3D, snow-plow's world, chip-spot-the-mistake's
    // solid view, chip-courier's world. The marker keeps them the recorded picture (doc 151).
    const marks: Array<[string, string]> = [
        ['public/g/chess-board-2d.js', "setAttribute('data-g9k-clip', ''"],
        ['public/g/chess-3d-scene.js', "setAttribute('data-g9k-clip', ''"],
        ['public/g/chess-ladder-3d.js', "setAttribute('data-g9k-clip', ''"],
        ['public/g/snow-plow.js', "setAttribute('data-g9k-clip', ''"],
        ['public/g/chip-spot-the-mistake/view.js', "setAttribute('data-g9k-clip', ''"],
        ['public/g/chip-taxi-puzzle-3d.js', "setAttribute('data-g9k-clip', ''"],
        ['public/g/chain-fold.js', "setAttribute('data-g9k-clip', ''"],
        ['games/chip-courier/src/components/GameCanvas.tsx', "setAttribute('data-g9k-clip', ''"],
        ['public/g/chip-courier/game.js', 'setAttribute("data-g9k-clip","")'],
    ];
    for (const [f, mark] of marks) assert.match(read(f), new RegExp(mark.replace(/[()']/g, (c) => '\\' + c)), `${f} marks its runtime board`);
});

test('round videos: boards that draw on demand keep their buffer, so the tape never goes blank', () => {
    // chess 3D, taxi 3D and spot-the-mistake render only while something moves; without
    // preserveDrawingBuffer the recorder would read a cleared buffer whenever the game idles.
    const keepers: Array<[string, RegExp]> = [
        ['public/g/chess-3d-scene.js', /preserveDrawingBuffer: true/],
        ['public/g/chess-ladder-3d.js', /preserveDrawingBuffer: true/],
        ['public/g/chip-taxi-puzzle-3d.js', /preserveDrawingBuffer: true/],
        ['public/g/chip-spot-the-mistake/view.js', /preserveDrawingBuffer: true/],
    ];
    for (const [f, re] of keepers) assert.match(read(f), re, `${f} keeps its drawing buffer for the recorder`);
});

test('round videos: the self-coded trial and the source of the built game carry the recorder too', () => {
    // chip-gloss-paint: not on the shelf yet (docs/nghiep-vu/137), plays rounds on canvas#view
    const trial = read('public/g/chip-gloss-paint/index.html');
    assert.match(trial, /<script src="\.\.\/clip\.js"><\/script>/);
    assert.match(trial, /<canvas id="view"/);
    // chip-courier: the built page and the source it is built from stay in step
    const built = read('public/g/chip-courier/index.html');
    const source = read('games/chip-courier/index.html');
    for (const html of [built, source]) {
        assert.match(html, /<script src="\.\.\/clip\.js" data-id="g9k-chip-courier"><\/script>/);
        assert.match(html, /<script src="\.\.\/g9k\.js"><\/script>/);
    }
    assert.ok(built.indexOf('../clip.js') > built.indexOf('../g9k.js'), 'clip.js loads after the SDK');
});
