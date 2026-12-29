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

test('round videos: saving is downloading — the share sheet stays with Thách bạn only', () => {
    const clip = read('public/g/clip.js');
    assert.match(clip, /save: function \(\) \{ save\.onclick\(\); \}/, 'the page can tap the very same save button');
    assert.doesNotMatch(clip, /navigator\.canShare\(\{ files/, 'no file share on save — RecordRTC/FileSaver save, never a share sheet');
    assert.equal((clip.match(/navigator\.share\(/g) ?? []).length, 1, 'only Thách bạn shares, and it shares the link');
    const outer = read('src/components/play/clip-controls.tsx');
    assert.match(outer, /recorder\(\)\?\.save\(\)/, 'the page saves by tapping the game — one downloader for both bars');
    assert.doesNotMatch(outer, /navigator\.share/, 'no share logic duplicated outside the game');
});
