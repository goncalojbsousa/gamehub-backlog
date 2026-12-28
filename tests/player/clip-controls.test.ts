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
