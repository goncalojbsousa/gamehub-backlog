import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import vm from 'node:vm';

type FakeCanvas = Record<string, any>;

/** Runs public/g/clip.js against a stand-in recorder and page. */
function load(initialOn = '1', page: { canvases?: FakeCanvas[]; dataId?: string; pathname?: string } = {}) {
    const element = () => ({ style: {}, classList: { toggle() {} }, appendChild() {}, setAttribute() {}, textContent: '', hidden: false });
    const track = { stop() {} };
    const drawn: FakeCanvas[] = [];
    const makeCanvas = (over: Partial<FakeCanvas> = {}): FakeCanvas => ({
        width: 960, height: 540, hidden: false, offsetParent: {}, id: '', 'data-g9k-clip': undefined,
        getContext: () => new Proxy({}, { get: (t, prop) => (prop === 'drawImage' ? (src: unknown) => drawn.push(src as FakeCanvas) : () => {}) }),
        captureStream: () => ({ addTrack() {}, getVideoTracks: () => [track] }),
        ...over,
    });
    const canvases: FakeCanvas[] = page.canvases ?? [makeCanvas()];
    for (const c of canvases) {
        c.captureStream = c.captureStream ?? (() => ({ addTrack() {}, getVideoTracks: () => [track] }));
        c.getContext = c.getContext ?? (() => new Proxy({}, { get: () => () => {} }));
        const plain = c.captureStream.bind(c);
        c.captureStream = () => (captured.push(c), plain());
    }
    let starts = 0;
    class MediaRecorder {
        static isTypeSupported = () => true;
        state = 'inactive';
        ondataavailable?: (e: { data: Blob }) => void;
        onstop?: () => void;
        start() { this.state = 'recording'; starts++; }
        stop() { this.state = 'inactive'; this.ondataavailable?.({ data: new Blob(['x']) }); this.onstop?.(); }
    }
    const window: Record<string, any> = { MediaRecorder, G9K: { roundStart() {}, roundEnd() {} }, addEventListener() {}, starts: () => starts, drawn: () => drawn };
    window.parent = window;
    vm.runInNewContext(readFileSync(join(process.cwd(), 'public/g/clip.js'), 'utf8'), {
        window, G9K: window.G9K, MediaRecorder, File, Blob,
        HTMLCanvasElement: { prototype: { captureStream() {} } },
        location: { pathname: page.pathname ?? '/g/chip-runner/index.html' },
        localStorage: { getItem: () => initialOn, setItem() {} },
        navigator: {}, setTimeout, requestAnimationFrame() {},
        document: {
            body: element(), head: element(), readyState: 'complete', hidden: false, documentElement: { lang: 'vi' },
            currentScript: page.dataId ? { getAttribute: (n: string) => (n === 'data-id' ? page.dataId : null) } : undefined,
            createElement: (tag: string) => (tag === 'canvas' ? makeCanvas() : element()),
            querySelectorAll: (sel: string) => (sel.includes('#') || sel.includes('[')
                ? canvases.filter((c) => (c['data-g9k-clip'] !== undefined && sel.includes('data-g9k-clip')) || (c.id && sel.includes('#' + c.id)))
                : canvases),
            getElementById: () => null,
        },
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

test('round videos: turning on before a round starts recording right away', async () => {
    const w = load('0');
    assert.equal(w.G9KClip.state().on, false);
    w.G9KClip.toggle(); // on before any roundStart
    assert.equal(w.G9KClip.state().on, true);
    assert.equal(w.starts(), 1, 'recording starts immediately on click');
    w.G9KClip.toggle(); // off
    await wait();
    assert.equal(w.G9KClip.state().file?.name, 'chip-chip-runner.mp4');
});

test('round videos: a recording started before the round keeps rolling into it', async () => {
    const w = load('0');
    w.G9KClip.toggle(); // on before round
    assert.equal(w.starts(), 1);
    w.G9K.roundStart();
    await wait();
    assert.equal(w.starts(), 1, 'does not stop and restart the recording on roundStart');
    w.G9KClip.toggle(); // off mid-round
    await wait();
    assert.equal(w.G9KClip.state().file?.name, 'chip-chip-runner.mp4');
});

test('round videos: a game canvas under any name is recorded — the biggest one in view', async () => {
    const big = { width: 1280, height: 720 };
    const w = load('0', { canvases: [{ id: 'mini', width: 120, height: 90 }, big, { id: 'away', width: 900, height: 500, hidden: true }] });
    w.G9KClip.toggle(); // on
    assert.equal(w.starts(), 1, 'recording starts without any known canvas id');
    assert.equal(w.drawn()[0], big, 'the biggest visible canvas is the board');
});

test('round videos: a canvas marked data-g9k-clip wins over a bigger one', async () => {
    const backdrop = { width: 2000, height: 1000 };
    const board = { 'data-g9k-clip': '' as string, width: 640, height: 400 };
    const w = load('0', { canvases: [backdrop, board] });
    w.G9KClip.toggle();
    assert.equal(w.starts(), 1);
    assert.equal(w.drawn()[0], board, 'the marked board is recorded, not the backdrop');
});

test('round videos: the challenge link follows the shelf id given by data-id', () => {
    const snake = load('0', { dataId: 'g9k-ran-san-moi', pathname: '/g/snake.html' });
    assert.equal(snake.G9KClip.state().link, 'https://game9k.com/play/g9k-ran-san-moi', 'snake.html is g9k-ran-san-moi on the shelf');
    const plain = load('0', { pathname: '/g/chip-runner/index.html' });
    assert.equal(plain.G9KClip.state().link, 'https://game9k.com/play/g9k-chip-runner');
});
