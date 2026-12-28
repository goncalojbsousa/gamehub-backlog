import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import vm from 'node:vm';

/** Runs public/g/clip.js against a stand-in recorder and page. */
function load() {
    const element = () => ({ style: {}, classList: { toggle() {} }, appendChild() {}, setAttribute() {}, textContent: '', hidden: false });
    const track = { stop() {} };
    const canvas = { width: 960, height: 540, hidden: false, offsetParent: {}, getContext: () => new Proxy({}, { get: () => () => {} }), captureStream: () => ({ addTrack() {}, getVideoTracks: () => [track] }) };
    class MediaRecorder {
        static isTypeSupported = () => true;
        state = 'inactive';
        ondataavailable?: (e: { data: Blob }) => void;
        onstop?: () => void;
        start() { this.state = 'recording'; }
        stop() { this.state = 'inactive'; this.ondataavailable?.({ data: new Blob(['x']) }); this.onstop?.(); }
    }
    const window: Record<string, any> = { MediaRecorder, G9K: { roundStart() {}, roundEnd() {} }, addEventListener() {} };
    window.parent = window;
    vm.runInNewContext(readFileSync(join(process.cwd(), 'public/g/clip.js'), 'utf8'), {
        window, G9K: window.G9K, MediaRecorder, File, Blob,
        HTMLCanvasElement: { prototype: { captureStream() {} } },
        location: { pathname: '/g/chip-runner/index.html' },
        localStorage: { getItem: () => '1', setItem() {} },
        navigator: {}, setTimeout, requestAnimationFrame() {},
        document: { body: element(), head: element(), readyState: 'complete', hidden: false, documentElement: { lang: 'vi' }, createElement: (tag: string) => (tag === 'canvas' ? canvas : element()), querySelectorAll: () => [canvas], getElementById: () => null },
    });
    return window;
}

const wait = () => new Promise((r) => setTimeout(r, 200));

test('round videos: switching off mid-round leaves a short clip ready to save', async () => {
    const w = load();
    w.G9K.roundStart();
    await wait(); // recording has begun
    assert.equal(w.G9KClip.state().file, null);
    w.G9KClip.toggle(); // off
    await wait();
    assert.equal(w.G9KClip.state().on, false);
    assert.equal(w.G9KClip.state().file?.name, 'chip-chip-runner.mp4');
    w.G9K.roundEnd();
    await new Promise((r) => setTimeout(r, 300));
    assert.ok(w.G9KClip.state().file, 'the round ending does not take it away');
    w.G9K.roundStart();
    assert.equal(w.G9KClip.state().file, null, 'a new round starts clean');
});
