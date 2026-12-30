import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import vm from 'node:vm';

// node's URL has no blob methods; clip.js needs both when it saves a clip
(URL as any).createObjectURL = () => 'blob:g9k-test';
(URL as any).revokeObjectURL = () => {};

type FakeCanvas = Record<string, any>;

/** Runs public/g/clip.js against a stand-in recorder and page. */
function load(initialOn = '1', page: { canvases?: FakeCanvas[]; dataId?: string; slug?: string; pathname?: string; loads?: number } = {}) {
    const saved: Array<{ href: string; download: string }> = [];
    // the game's sound: fx.js-style — every voice wires itself straight to ctx.destination
    const audioSeen: {
        sources: number; added: unknown[];
        hush: number; hushOffset: number | null; hushOnTap: boolean; hushStarted: boolean;
    } = { sources: 0, added: [], hush: 0, hushOffset: null, hushOnTap: false, hushStarted: false };
    const audioTrack = { kind: 'audio', stop() {} };
    class FakeAudioNode {
        context: any;
        constructor(ctx?: any) { this.context = ctx; }
        connect(to: any) { return to; }
    }
    class FakeAudioContext {
        state = 'running';
        destination = new FakeAudioNode();
        tap = { stream: { getAudioTracks: () => [audioTrack] } };
        createMediaStreamDestination() { return this.tap; }
        createMediaStreamSource() { audioSeen.sources++; return new FakeAudioNode(); }
        createConstantSource() {
            audioSeen.hush++;
            const node: any = new FakeAudioNode(this);
            node.offset = { value: -1 };
            node.connect = (to: any) => {
                if (to === this.tap && node.offset.value === 0) audioSeen.hushOnTap = true;
                return to;
            };
            node.start = () => { audioSeen.hushStarted = true; };
            Object.defineProperty(node.offset, 'value', {
                get: () => audioSeen.hushOffset,
                set: (v: number) => { audioSeen.hushOffset = v; },
            });
            return node;
        }
        resume() {}
    }
    const element = () => ({ style: {}, classList: { toggle() {} }, appendChild() {}, setAttribute() {}, textContent: '', hidden: false, click() {} });
    const appended: Array<{ className?: string }> = [];
    const body = { ...element(), appendChild(el: { className?: string }) { appended.push(el); } };
    const track = { stop() {} };
    const drawn: FakeCanvas[] = [];
    const makeCanvas = (over: Partial<FakeCanvas> = {}): FakeCanvas => { const ops: string[] = []; return ({
        width: 960, height: 540, hidden: false, offsetParent: {}, id: '', 'data-g9k-clip': undefined, ops,
        getContext: () => new Proxy({}, { get: (t, prop) => (prop === 'drawImage' ? (src: unknown) => { ops.push('drawImage'); drawn.push(src as FakeCanvas); } : () => { ops.push(String(prop)); }) }),
        captureStream: () => ({ addTrack: (t: unknown) => audioSeen.added.push(t), getVideoTracks: () => [track] }),
        ...over,
    }); };
    const docListeners: Record<string, Array<() => void>> = {};
    const docState = { hidden: false };
    const canvases: FakeCanvas[] = page.canvases ?? [makeCanvas()];
    const overlays: FakeCanvas[] = [];
    const made: FakeCanvas[] = [];
    let starts = 0;
    let now = 0;
    const rafQ: Array<(t: number) => void> = [];
    const recs: Array<{ state: string; ondataavailable?: (e: { data: Blob }) => void; onstop?: () => void }> = [];
    class MediaRecorder {
        static isTypeSupported = () => true;
        state = 'inactive';
        ondataavailable?: (e: { data: Blob }) => void;
        onstop?: () => void;
        start() { this.state = 'recording'; starts++; recs.push(this); }
        stop() {
            if (this.state === 'inactive') return;
            this.state = 'inactive';
            // a stopped recorder flushes what it holds: one chunk, tagged with which tape it came from
            this.ondataavailable?.({ data: new Blob(['tape-' + recs.indexOf(this)]) });
            this.onstop?.();
        }
        pause() { if (this.state === 'recording') this.state = 'paused'; }
        resume() { if (this.state === 'paused') this.state = 'recording'; }
    }
    // the game's sound rides the same harness: clip.js taps any node the game wires to its speakers
    const window: Record<string, any> = { MediaRecorder, G9K: { roundStart() {}, roundEnd() {} }, addEventListener() {}, starts: () => starts, drawn: () => drawn, saved: () => saved, audioSeen: () => audioSeen, __appended: () => appended, made: () => made, addCanvas: () => { const c = makeCanvas(); canvases.push(c); return c; },
        addOverlay: (over: Partial<FakeCanvas> = {}) => {
            const o: FakeCanvas = { ...element(), id: '', className: '', role: '', hidden: false, getClientRects: () => o.hidden || o.display === 'none' ? [] : [{}], ...over };
            overlays.push(o); return o;
        } };
    window.parent = window;
    window.AudioContext = FakeAudioContext;
    window.AudioNode = FakeAudioNode;
    window.gameAudio = () => { const ctx = new FakeAudioContext(); const g = new FakeAudioNode(ctx); g.connect(ctx.destination); return g; };
    const script = readFileSync(join(process.cwd(), 'public/g/clip.js'), 'utf8');
    const sandbox: Record<string, unknown> = {
        window, G9K: window.G9K, MediaRecorder, File, Blob, URL,
        AudioContext: FakeAudioContext, AudioNode: FakeAudioNode,
        getComputedStyle: (e: FakeCanvas) => ({ display: e.display || e.style?.display || 'block', visibility: e.visibility || 'visible' }),
        HTMLCanvasElement: { prototype: { captureStream() {} } },
        location: { pathname: page.pathname ?? '/g/chip-runner/index.html' },
        localStorage: { getItem: () => initialOn, setItem() {} },
        navigator: {}, setTimeout,
        requestAnimationFrame: (cb: (t: number) => void) => (rafQ.push(cb), rafQ.length),
        document: {
            body, head: element(), readyState: 'complete', documentElement: { lang: 'vi' },
            currentScript: page.dataId ? { getAttribute: (n: string) => (n === 'data-id' ? page.dataId : n === 'data-slug' ? (page as { slug?: string }).slug ?? null : null) } : undefined,
            createElement: (tag: string) => {
                if (tag === 'canvas') { const c = makeCanvas(); made.push(c); return c; }
                if (tag === 'a') {
                    const a: any = { href: '', download: '', click() { saved.push({ href: a.href, download: a.download }); } };
                    return a;
                }
                return element();
            },
            querySelectorAll: (sel: string) => {
                const parts = sel.split(',').map((s) => s.trim());
                if (parts.some((p) => !p.startsWith('canvas'))) {
                    return overlays.filter((o) => parts.some((p) =>
                        (p === '[role=dialog]' && o.role === 'dialog') ||
                        (p.startsWith('#') && o.id === p.slice(1)) ||
                        (p.startsWith('.') && String(o.className || '').split(/\s+/).includes(p.slice(1)))));
                }
                return canvases.filter((c) => parts.some((p) =>
                    p === 'canvas' || (p.startsWith('canvas#') && c.id === p.slice(7)) || (p === 'canvas[data-g9k-clip]' && c['data-g9k-clip'] !== undefined)));
            },
            getElementById: (id: string) => overlays.find((o) => o.id === id) ?? null,
            get hidden() { return docState.hidden; },
            addEventListener(type: string, fn: () => void) { (docListeners[type] ||= []).push(fn); },
        },
    };
    for (let i = 0; i < (page.loads ?? 1); i++) vm.runInNewContext(script, sandbox, { filename: 'clip.js#' + i });
    /** Advances the recording loop n frames of 100 ms — 150 frames turn the 15-second tape. */
    (window as any).pump = (n: number) => {
        for (let i = 0; i < n; i++) {
            now += 100;
            const cbs = rafQ.splice(0);
            for (const cb of cbs) cb(now);
        }
    };
    (window as any).hideTab = () => { docState.hidden = true; (docListeners.visibilitychange ?? []).forEach((f) => f()); };
    (window as any).showTab = () => { docState.hidden = false; (docListeners.visibilitychange ?? []).forEach((f) => f()); };
    (window as any).recState = () => recs.at(-1)?.state;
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
    assert.equal(w.G9KClip.state().file?.name, 'chip-runner.mp4');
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
    assert.equal(w.G9KClip.state().file?.name, 'chip-runner.mp4');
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
    assert.equal(w.G9KClip.state().file?.name, 'chip-runner.mp4');
});

test('round videos: a restart within the quarter-second grace keeps the rolling tape alive', async () => {
    const w = load('0');
    w.addCanvas();
    w.G9KClip.toggle(); // on — the tape rolls before any round
    await wait();
    w.G9K.roundEnd(); // starts the 250ms grace
    w.G9K.roundStart(); // the player hits Chơi lại at once: the tape is kept for the new round
    await new Promise((r) => setTimeout(r, 300)); // the pending end fires inside this window
    w.pump(2);
    assert.equal(w.recState(), 'recording', 'the grace must not end the tape the new round kept');
    assert.equal(w.starts(), 1, 'one continuous tape across the quick restart');
    w.G9K.roundEnd(); // round 2 ends for real
    await new Promise((r) => setTimeout(r, 300));
    const file = w.G9KClip.state().file;
    assert.ok(file, 'round 2 leaves its clip');
    assert.equal(file.name, 'chip-runner.mp4');
});

test('round videos: a game canvas under any name is recorded — the biggest one in view', async () => {
    const big = { width: 1280, height: 720 };
    const w = load('0', { canvases: [{ id: 'mini', width: 120, height: 90 }, big, { id: 'away', width: 900, height: 500, hidden: true }] });
    w.G9KClip.toggle(); // on
    assert.equal(w.starts(), 1, 'recording starts without any known canvas id');
    assert.equal(w.drawn()[0], big, 'the biggest visible canvas is the board');
});

test('round videos: the fixed effects canvas is not mistaken for the board', () => {
    const fx = { id: 'fx', width: 1920, height: 1080, offsetParent: null };
    const board = { id: 'board', width: 800, height: 450 };
    const w = load('0', { canvases: [fx, board] });
    w.G9KClip.toggle();
    assert.equal(w.drawn()[0], board, 'the fixed fx.js layer stays out of the picture');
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

test('round videos: in a stack of full-size layers the marked play surface wins', () => {
    const sky = { id: 'sky', width: 960, height: 540 };
    const land = { id: 'land', width: 960, height: 540 };
    const view = { id: 'view', 'data-g9k-clip': '' as string, width: 960, height: 540 };
    const w = load('0', { canvases: [sky, land, view] });
    w.G9KClip.toggle();
    assert.equal(w.drawn()[0], view, 'the video shows the game, not the backdrop the page also paints');
});

test('round videos: among the shared names the shown layer is kept — a hidden twin loses', () => {
    const deep = { id: 'deep', width: 800, height: 500 };
    const flat = { id: 'flat', width: 800, height: 500 };
    const three = load('0', { canvases: [deep, flat] });
    three.G9KClip.toggle();
    assert.equal(three.drawn()[0], deep, 'both shown: the first shared name in the page wins');
    const two = load('0', { canvases: [{ id: 'deep', width: 800, height: 500, hidden: true }, flat] });
    two.G9KClip.toggle();
    assert.equal(two.drawn()[0], flat, 'a hidden twin is skipped');
});

test('round videos: turning on before the board exists starts when the round appears', async () => {
    // nerve-path plays on canvases inside a view the game unhides at round start
    const empty = load('0', { canvases: [] });
    empty.G9KClip.toggle(); // the home view has nothing to record yet
    assert.equal(empty.starts(), 0, 'nothing to record, nothing starts');
    const round = load('0', { canvases: [{ id: 'scene', 'data-g9k-clip': '' as string, width: 800, height: 450 }] });
    round.G9KClip.toggle();
    round.G9K.roundStart(); // the game shows the round view within the 120 ms grace
    await new Promise((r) => setTimeout(r, 250));
    assert.equal(round.starts(), 1, 'the tape starts once the round view is up');
});

test('round videos: saving hands the file straight to the device — no share sheet', async () => {
    const w = load();
    w.G9K.roundStart();
    await wait();
    w.G9KClip.toggle(); // off → the clip is ready
    await wait();
    w.G9KClip.save();
    const a = w.saved()[0];
    assert.ok(a, 'the file is handed over');
    assert.equal(a.download, 'chip-runner.mp4', 'the anchor carries the download name');
    assert.match(a.href, /^blob:/, 'an object URL, not a share call');
});

test('round videos: saving before anything is recorded stays quiet', () => {
    const w = load('0');
    w.G9KClip.save(); // nothing recorded yet: no crash, nothing handed over
    assert.equal(w.saved().length, 0);
});

test('round videos: a round view that shows up late still gets recorded', async () => {
    const canvases: FakeCanvas[] = [];
    const w = load('0', { canvases });
    w.G9KClip.toggle(); // on at home, nothing to record yet
    assert.equal(w.starts(), 0);
    w.G9K.roundStart(); // the round opens; its board appears after the first look
    await new Promise((r) => setTimeout(r, 200));
    assert.equal(w.starts(), 0, 'the board is not up yet');
    canvases.push({ id: 'scene', 'data-g9k-clip': '' as string, width: 800, height: 450 });
    await new Promise((r) => setTimeout(r, 700));
    assert.equal(w.starts(), 1, 'the recorder looks again instead of giving up after one tick');
});

test('round videos: stopping right after the 15-second tape turn keeps the full stretch', async () => {
    const w = load();
    w.G9K.roundStart();
    await wait();
    w.pump(152); // 15.2 seconds: the tape has turned, the new one holds barely a beat
    w.G9KClip.toggle(); // the player stops here
    await wait();
    const file = w.G9KClip.state().file;
    assert.ok(file, 'a clip is ready');
    assert.equal(await file.text(), 'tape-0', 'the 15-second stretch is saved, not the beat-old stub');
});

test('round videos: stopping well into a fresh tape keeps that freshest stretch', async () => {
    const w = load();
    w.G9K.roundStart();
    await wait();
    w.pump(252); // 25.2 seconds: one turn, the current tape holds ten full seconds
    w.G9KClip.toggle();
    await wait();
    const file = w.G9KClip.state().file;
    assert.ok(file);
    assert.equal(await file.text(), 'tape-1', 'the newest long stretch wins');
});


test('round videos: the game sound rides along — the speakers are tapped onto the tape', () => {
    const w = load('0');
    w.gameAudio(); // the game wires a voice straight to ctx.destination (the fx.js way)
    w.G9KClip.toggle(); // on
    assert.equal(w.starts(), 1);
    assert.equal(w.audioSeen().sources, 1, 'the game speakers are tapped into the mixer');
    assert.equal(w.audioSeen().added.length, 1, 'the sound track joins the recorded stream');
    assert.equal(w.audioSeen().added[0].kind, 'audio');
});

test('round videos: a quiet round still records — the sound track keeps a silent voice', () => {
    // A destination with no live source gives Chrome an empty sound track; its muxer then waits
    // on that sound and throws most of the picture away (measured in Chromium: 20s kept 5 frames).
    const w = load('0'); // this round makes no sound at all
    w.G9KClip.toggle();
    assert.equal(w.starts(), 1, 'recording starts');
    const seen = w.audioSeen();
    assert.equal(seen.added.length, 1, 'the sound track still rides the tape');
    assert.equal(seen.hush, 1, 'one silent voice is wired in');
    assert.equal(seen.hushOffset, 0, 'the silent voice has no volume, so nothing is heard');
    assert.equal(seen.hushOnTap, true, 'it feeds the recorded destination, never the speakers');
    assert.equal(seen.hushStarted, true, 'it is running, so the track keeps producing sound');
});

test('round videos: round after round leaves one clip each, the newest wins', async () => {
    const w = load(); // the recorder stays on for the whole session
    w.G9K.roundStart(); // round 1
    await wait();
    w.G9K.roundEnd();
    await new Promise((r) => setTimeout(r, 350));
    assert.equal(w.starts(), 1);
    assert.equal(await w.G9KClip.state().file.text(), 'tape-0', 'round 1 leaves its clip');
    w.G9K.roundStart(); // round 2, straight after the result card
    assert.equal(w.G9KClip.state().file, null, 'a new round starts clean');
    await wait();
    assert.equal(w.starts(), 2, 'round 2 records again');
    w.G9K.roundEnd();
    await new Promise((r) => setTimeout(r, 350));
    assert.equal(await w.G9KClip.state().file.text(), 'tape-1', 'round 2 leaves its own clip');
});

test('round videos: a page that carries the recorder tag twice still gets one recorder', () => {
    const w = load('0', { loads: 2 }); // the tag pasted twice must not stack bars or tapes
    const bars = w.__appended().filter((el: { className?: string }) => el.className === 'g9kClip');
    assert.equal(bars.length, 1, 'one button bar, however many tags the page carries');
    w.G9KClip.toggle(); // on
    assert.equal(w.starts(), 1, 'one tape rolls, not one per copy');
});

test('round videos: a 3D board that replaces the 2D one is what gets recorded', () => {
    // chip-spot-the-mistake's swap: the flat canvas is only display:none'd, the 3D canvas joins marked
    const flat = { id: 'flat', width: 900, height: 500, hidden: true, offsetParent: null };
    const solid3d = { id: 'gl3d', 'data-g9k-clip': '' as string, width: 900, height: 500 };
    const w = load('0', { canvases: [flat, solid3d] });
    w.G9KClip.toggle();
    assert.equal(w.drawn()[0], solid3d, 'the 3D board is the picture, not the hidden flat twin');
});

test('round videos: an active tape follows a runtime canvas replacement into the next round', async () => {
    const w = load('0', { canvases: [] });
    const flat = w.addCanvas();
    flat.id = 'flat'; flat.width = 900; flat.height = 500;
    w.G9KClip.toggle();
    w.pump(2);
    const solid = w.addCanvas();
    solid.id = 'gl3d'; solid['data-g9k-clip'] = ''; solid.width = 800; solid.height = 450;
    flat.hidden = true; flat.offsetParent = null;
    w.pump(2);
    assert.equal(w.drawn().at(-1), solid, 'the replacement board is drawn');
    assert.equal(w.starts(), 2, 'the new board has another shape (540×304, not 540×300): one new file for it');
    w.G9K.roundStart();
    w.pump(2);
    assert.equal(w.starts(), 2, 'roundStart keeps the active tape');
    w.G9K.roundEnd();
    await new Promise((r) => setTimeout(r, 300));
    assert.ok(w.G9KClip.state().file, 'roundEnd leaves a saveable clip');
});

test('round videos: hiding the tab pauses the tape the moment it hides', async () => {
    const w = load();
    w.G9K.roundStart();
    await wait();
    assert.equal(w.recState(), 'recording');
    w.hideTab();
    assert.equal(w.recState(), 'paused', 'doc 151: a hidden tab pauses the tape — rAF cannot do it, the event must');
    w.showTab();
    assert.equal(w.recState(), 'recording', 'rolling again when the tab returns');
});

test('round videos: a round that begins while the tab is hidden starts paused — no frozen stretch', () => {
    const w = load('0', { canvases: [] });
    w.G9KClip.toggle(); // on — no board yet, so begin() waits for one
    w.hideTab(); // the player wanders off before the board is built
    w.addCanvas(); // the game's own timers still build the board while the tab is hidden
    w.G9K.roundStart(); // the round-start retry finds the board and begins — under the hidden tab
    assert.equal(w.recState(), 'paused', 'the tape must not sit recording one frozen frame while nobody watches');
    w.showTab();
    assert.equal(w.recState(), 'recording', 'rolling the moment the player returns');
});

test('round videos: the saved file follows the shelf id, not the internal file name', async () => {
    const w = load('0', { dataId: 'g9k-ran-san-moi', pathname: '/g/snake.html' });
    w.G9K.roundStart();
    await wait();
    w.G9KClip.toggle(); // on
    await wait();
    w.G9KClip.toggle(); // off — the clip is ready
    await wait();
    assert.equal(w.G9KClip.state().file?.name, 'chip-ran-san-moi.mp4', 'snake.html is g9k-ran-san-moi on the shelf — so is the file');
});

test('round videos: the clip follows the board when the game resizes it mid-round', () => {
    const w = load('0', { canvases: [] });
    const board = w.addCanvas();
    board.width = 960; board.height = 540;
    w.G9KClip.toggle(); // on — begin() sizes the clip canvas to the board's landscape
    w.pump(2);
    const small = w.made()[0];
    assert.equal(small.height, 304, 'landscape start: a 540-wide copy of the 960×540 board');
    board.width = 720; board.height = 1024; // the game's fit() turned the board portrait mid-round
    w.pump(2);
    assert.equal(small.height, 768, 'the clip must keep the board in proportion — not squeeze portrait into the old landscape');
    // real Chrome, 30/12/2026: a file keeps the size of its first frame, so the resized picture came out
    // blank (Chip thiết kế vườn) or with a band of garbage (Lai giống lúa). A new size needs a new file.
    assert.equal(w.starts(), 2, 'the resized board is recorded into a file of its own size');
    w.pump(2);
    assert.equal(w.starts(), 2, 'one new file per resize, not one per frame');
});

test('round videos: a board swapped for one of the same shape keeps the same file', () => {
    const w = load('0', { canvases: [] });
    const a = w.addCanvas();
    a.width = 960; a.height = 540;
    w.G9KClip.toggle();
    w.pump(2);
    a.width = 1920; a.height = 1080; // sharper, same shape: the clip stays 540×304
    w.pump(2);
    assert.equal(w.starts(), 1);
});

test('round videos: a board made of stacked layers is recorded whole — land under the play layer', () => {
    // real Chrome, 30/12/2026: Làng xanh, Mê cung thủy triều, Thành phố ánh sáng… draw the map on one canvas
    // and the moving things on another; only the marked top layer reached the video, the map was missing
    const w = load('0', { canvases: [] });
    const box = { left: 10, top: 20, right: 970, bottom: 560, width: 960, height: 540 };
    const sky = w.addCanvas(), land = w.addCanvas(), view = w.addCanvas(), badge = w.addCanvas(), off = w.addCanvas();
    const field = { children: [sky, land, view, badge, off, { tagName: 'DIV' }] };
    for (const c of [sky, land, view, badge, off]) { c.tagName = 'CANVAS'; c.parentElement = field; c.nodeType = 1; c.getBoundingClientRect = () => box; }
    sky.getBoundingClientRect = () => ({ ...box, bottom: 200, height: 180 }); // a strip along the top still counts
    badge.getBoundingClientRect = () => ({ left: 2000, top: 20, right: 2100, bottom: 120, width: 100, height: 100 }); // elsewhere on the page
    off.hidden = true; off.offsetParent = null;
    view['data-g9k-clip'] = '';
    w.G9KClip.toggle();
    w.pump(1);
    const first = w.drawn().slice(0, 3);
    assert.deepEqual(first, [sky, land, view], 'every layer over the board, in page order — and nothing else');
    assert.ok(!w.drawn().includes(badge) && !w.drawn().includes(off), 'a canvas beside the board or a hidden one stays out');
});

test('round videos: a see-through board is laid on a backdrop every frame — old frames never pile up', () => {
    // real Chrome, 30/12/2026: 3D chess draws on a transparent canvas; without a backdrop each frame
    // was painted over the last and the video showed the board many times over
    const w = load('0', { canvases: [] });
    w.addCanvas();
    w.G9KClip.toggle();
    w.pump(3);
    const ops = w.made()[0].ops as string[];
    const firstDraw = ops.indexOf('drawImage');
    assert.ok(firstDraw > 0 && ops[firstDraw - 1] === 'fillRect', 'the backdrop goes down right before the board');
    assert.equal(ops.filter((o) => o === 'fillRect').length, ops.filter((o) => o === 'drawImage').length, 'every frame gets its backdrop');
});

test('round videos: the challenge link follows the public address, the file keeps the stored id', async () => {
    const w = load('0', { dataId: 'g9k-ran-san-moi', slug: 'g9k-snake' });
    assert.equal(w.G9KClip.state().link, 'https://game9k.com/play/g9k-snake', 'the site hands out /play/g9k-snake (doc 46) — the link must not bounce through a 301');
    w.addCanvas();
    w.G9KClip.toggle(); // on — begin right away
    await wait();
    w.G9KClip.toggle(); // off — the clip is ready
    await wait();
    assert.equal(w.G9KClip.state().file?.name, 'chip-ran-san-moi.mp4', 'the saved file keeps the name the player knows');
});

test('round videos: the file never says chip-chip — a shelf id that starts with chip- keeps one chip-', async () => {
    const w = load('0', { dataId: 'g9k-chip-drill', pathname: '/g/chip-drill/index.html' });
    w.G9K.roundStart();
    await wait();
    w.G9KClip.toggle(); // on
    await wait();
    w.G9KClip.toggle(); // off — the clip is ready
    await wait();
    assert.equal(w.G9KClip.state().file?.name, 'chip-drill.mp4', 'the player knows Chip Khoan — the file must not read chip-chip-drill');
});

test('round videos: a folder-style page without data-id still keeps one chip- in the file name', async () => {
    const w = load('0', { pathname: '/g/chip-gloss-paint/' });
    w.G9K.roundStart();
    await wait();
    w.G9KClip.toggle(); // on
    await wait();
    w.G9KClip.toggle(); // off — the clip is ready
    await wait();
    assert.equal(w.G9KClip.state().file?.name, 'chip-gloss-paint.mp4', 'found[1] is chip-gloss-paint — the chip- prefix must not double');
});

test('round videos: game covers, cards, pause screens and dialogs keep the tape paused', () => {
    const cases = [
        { id: 'cover', className: 'cover' },
        { id: 'card', className: 'card' },
        { id: 'pause', className: 'pause' },
        { id: 'pilot-select', className: 'char-select-overlay' },
        { id: 'dialog', role: 'dialog' },
    ];
    for (const over of cases) {
        const w = load('0');
        const overlay = w.addOverlay(over);
        w.G9KClip.toggle();
        assert.equal(w.recState(), 'paused', `${over.id}: a visible game overlay is not part of the round`);
        overlay.hidden = true;
        w.pump(1);
        assert.equal(w.recState(), 'recording', `${over.id}: hiding the overlay rolls the tape again`);
        overlay.hidden = false;
        w.pump(1);
        assert.equal(w.recState(), 'paused', `${over.id}: showing it pauses again`);
    }
});

test('round videos: HUD cards and canvas labels do not pause the tape', () => {
    const w = load('0');
    w.addOverlay({ id: 'bonusCard', className: 'card' });
    w.addOverlay({ id: 'overlay', className: 'labels' });
    w.G9KClip.toggle();
    assert.equal(w.recState(), 'recording', 'only actual covers, not every card or canvas label');
});

test('round videos: overlays hidden by CSS or layout do not pause the round', () => {
    for (const hidden of [{ visibility: 'hidden' }, { style: { display: 'none' } }]) {
        const w = load('0');
        const overlay = w.addOverlay({ id: 'dialog', role: 'dialog', ...hidden });
        w.G9KClip.toggle();
        assert.equal(w.recState(), 'recording', 'a CSS-hidden dialog is closed, not a menu');
        if (hidden.visibility) overlay.visibility = 'visible';
        else overlay.style.display = 'block';
        w.pump(1);
        assert.equal(w.recState(), 'paused', 'the same dialog pauses once it is visible');
    }
    const w = load('0');
    const veil = w.addOverlay({ id: 'veil', visibility: 'hidden' });
    w.G9KClip.toggle();
    assert.equal(w.recState(), 'recording', 'a CSS-hidden shared veil does not pause either');
    veil.visibility = 'visible';
    w.pump(1);
    assert.equal(w.recState(), 'paused', 'the shared veil pauses when it is really shown');

    const laidOut = load('0');
    const noBox = laidOut.addOverlay({ id: 'dialog', role: 'dialog', getClientRects: () => [] });
    laidOut.G9KClip.toggle();
    assert.equal(laidOut.recState(), 'recording', 'an overlay with no layout box is not visible');
    noBox.getClientRects = () => [{}];
    laidOut.pump(1);
    assert.equal(laidOut.recState(), 'paused', 'the same overlay pauses when it gets a box');
});
