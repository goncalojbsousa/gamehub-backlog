import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const read = (path: string) => readFileSync(join(process.cwd(), path), 'utf8');

test('round videos: the same buttons are outside the game, and the in-game ones stay', () => {
    assert.match(read('public/g/clip.js'), /window\.G9KClip = \{/);
    assert.match(read('public/g/clip.js'), /className = 'g9kClip'/);
    assert.match(read('src/components/play/own-game-strip.tsx'), /<ClipControls \/>/);
});

test('round videos: the recorder mounts on every own game, with or without the shared menu', () => {
    const clip = read('public/g/clip.js');
    assert.match(clip, /mounted = true/, 'mounting never bails, so the page strip stays in step on games without a veil');
    assert.match(clip, /data-id/, 'the shelf id for the challenge link travels on the script tag');
});
