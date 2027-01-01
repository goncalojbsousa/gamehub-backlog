import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import vm from 'node:vm';
import { playPath } from '../../src/data/play-path';

/**
 * Plays the round recorder against every own game's real page: the real g9k.js and clip.js run
 * on a DOM built from that page's own HTML (its canvases, their hidden states, its veil), with
 * the game's own drawing replaced by a stand-in. Each game's recorded canvas is pinned by name,
 * so a backdrop layer can never quietly become the video (doc 151-quay-video-van-choi.md).
 */
const CLIP = readFileSync(join(process.cwd(), 'public/g/clip.js'), 'utf8');
const G9K = readFileSync(join(process.cwd(), 'public/g/g9k.js'), 'utf8');

// node's URL has no blob methods; clip.js needs both when it saves a clip
(URL as any).createObjectURL = () => 'blob:g9k-test';
(URL as any).revokeObjectURL = () => {};

type Board = { id: string; label: string; marker: boolean; hidden: boolean; w: number; h: number };

/** Games whose board canvas is created by their own code at run time, not in the page HTML. */
const RUNTIME: Record<string, Array<{ label: string; marker?: boolean }>> = {
    'snow-plow.html': [{ label: 'game-canvas', marker: true }],
    'chess-3d.html': [{ label: 'board3d', marker: true }],
    'chess-ladder.html': [{ label: 'board3d', marker: true }],
    'chip-courier/index.html': [{ label: 'game-canvas' }],
    'chip-spot-the-mistake/index.html': [{ label: 'flat' }],
};

/** The canvas each page's round video must show, pinned by name. */
const EXPECT: Record<string, string> = {
    'snow-plow.html': 'game-canvas',
    'snow-duel.html': 'cv',
    'snow-maze.html': 'cv',
    'tower-stack.html': 'cv',
    'star-raid.html': 'view',
    'mandarin-square-capturing.html': 'cv',
    'gomoku.html': 'board',
    'chess-3d.html': 'board3d',
    'chess-ladder.html': 'board3d',
    'snake.html': 'board',
    'chain-fold.html': 'board',
    'chip-taxi-puzzle.html': 'board',
    'forest-reveal.html': 'board',
    'grid-reveal.html': 'board',
    'chip-courier/index.html': 'game-canvas',
    'pond-drop/index.html': 'drop',
    'animal-cell/index.html': 'view',
    'leaf-cell/index.html': 'cell',
    'molecule-lab/index.html': 'stage',
    'nerve-path/index.html': 'board',
    'heart-beat/index.html': 'scene',
    'rice-field/index.html': 'field',
    'pea-garden/index.html': 'scene',
    'meal-journey/index.html': 'body',
    'carbon-chain/index.html': 'view',
    'immune-team/index.html': 'view',
    'organ-tank/index.html': 'view',
    'light-city/index.html': 'view',
    'cell-patrol/index.html': 'view',
    'river-detective/index.html': 'land',
    'chip-runner/index.html': 'view',
    'command-car/index.html': 'scene',
    'fair-slice/index.html': 'board',
    'music-hall/index.html': 'view',
    'winter-bells/index.html': 'view',
    'earth-pin/index.html': 'map',
    'bridge-builder/index.html': 'view',
    'orbit-launch/index.html': 'view',
    'time-train/index.html': 'land',
    'rice-breeder/index.html': 'land',
    'chip-spot-the-mistake/index.html': 'flat',
    'chip-spine-disc/index.html': 'scene',
    'chip-tallest-tower/index.html': 'view',
    'tide-maze/index.html': 'view',
    // the shared names, first shown: the page opens in the 2D plan (deep starts hidden), 3D swaps the twin
    'chip-garden-design/index.html': 'flat',
    'chip-zoo/index.html': 'view',
    'color-lab/index.html': 'scene',
    'green-village/index.html': 'view',
    'hex-gems/index.html': 'scene',
    'chip-drill/index.html': 'scene',
    'chip-gloss-paint/index.html': 'view',
};

/** Reads the page's own HTML: its canvases (with hidden ancestors) and whether the shared veil is there. */
function pageDom(page: string) {
    const raw = readFileSync(join(process.cwd(), 'public/g', page), 'utf8');
    const html = raw.replace(/<!--[\s\S]*?-->/g, '');
    const VOID = new Set(['br', 'img', 'meta', 'link', 'input', 'hr', 'source', 'wbr', 'area', 'base', 'col', 'embed', 'track', 'param']);
    const stack: boolean[] = [];
    const boards: Board[] = [];
    const overlays: Array<{ id: string; className: string; role: string; hidden: boolean }> = [];
    const overlayIds = new Set(['card', 'pause', 'sheet', 'levels', 'end', 'promo', 'done', 'result']);
    let m: RegExpExecArray | null;
    const tagRe = /<\/?([a-zA-Z][a-zA-Z0-9-]*)\b([^>]*)>/g;
    const hasAttr = (attrs: string, name: string) => attrs.split(/\s+/).some((t) => t === name || t.startsWith(name + '='));
    while ((m = tagRe.exec(html))) {
        const tag = m[1].toLowerCase(), attrs = m[2] ?? '', whole = m[0];
        if (whole.startsWith('</')) { stack.pop(); continue; }
        // a hidden <main> or #play is the game's own home/round switch: the harness plays mid-round, where it is shown
        const id = /id="([^"]+)"/.exec(attrs)?.[1] ?? '';
        const hidden = hasAttr(attrs, 'hidden') && tag !== 'main' && id !== 'play';
        const effectiveHidden = hidden || stack.some(Boolean);
        const className = /class="([^"]*)"/.exec(attrs)?.[1] ?? '';
        const role = /role="([^"]+)"/.exec(attrs)?.[1] ?? '';
        if (overlayIds.has(id) || /(?:^|\s)cover(?:\s|$)/.test(className)) overlays.push({ id, className, role, hidden: effectiveHidden });
        if (tag === 'canvas') {
            const id = /id="([^"]+)"/.exec(attrs)?.[1] ?? '';
            boards.push({
                id,
                label: id || 'canvas' + (boards.length + 1),
                marker: hasAttr(attrs, 'data-g9k-clip'),
                hidden: effectiveHidden,
                w: Number(/width="(\d+)"/.exec(attrs)?.[1]) || 300,
                h: Number(/height="(\d+)"/.exec(attrs)?.[1]) || 150,
            });
        }
        if (!/\/>$/.test(whole) && !VOID.has(tag)) stack.push(hidden);
    }
    for (const r of RUNTIME[page] ?? []) boards.push({ id: '', label: r.label, marker: !!r.marker, hidden: false, w: 800, h: 450 });
    const dataId = /<script src="(?:\.\.\/)?clip\.js"[^>]*data-id="([^"]+)"/.exec(raw)?.[1] ?? null;
    const dataSlug = /<script src="(?:\.\.\/)?clip\.js"[^>]*data-slug="([^"]+)"/.exec(raw)?.[1] ?? null;
    const clipTag = raw.match(/<script src="((?:\.\.\/)?clip\.js)"[^>]*><\/script>/)?.[1] ?? '';
    return { raw, html, boards, overlays, dataId, dataSlug, clipTag };
}

/** Runs g9k.js + clip.js the way the framed game would live them. */
function harness(page: string, dom: ReturnType<typeof pageDom>) {
    const slug = page.replace(/\/index\.html$/, '').replace(/\.html$/, '');
    const drawn: Board[] = [];
    const recs: Array<Record<string, any>> = [];
    const saved: Array<{ href: string; download: string }> = [];
    const element = () => ({ style: {}, classList: { toggle() {}, add() {} }, appendChild() {}, setAttribute() {}, textContent: '', hidden: true, type: '', click() {} });
    const makeBoard = (b: Board) => ({
        id: b.id, label: b.label, hidden: b.hidden, offsetParent: b.hidden ? null : {}, width: b.w, height: b.h,
        getContext: () => new Proxy({}, { get: (t, p) => (p === 'drawImage' ? (src: unknown) => drawn.push(src as Board) : () => {}) }),
        captureStream: () => ({ addTrack() {}, getVideoTracks: () => [{ stop() {} }] }),
    });
    const live = dom.boards.map(makeBoard);
    const overlays: Array<Record<string, any>> = dom.overlays.map((o) => {
        const e: Record<string, any> = { ...element(), id: o.id, className: o.className, role: o.role, hidden: o.hidden };
        e.getClientRects = () => e.hidden || e.display === 'none' ? [] : [{}];
        return e;
    });
    if (!overlays.some((o) => String(o.className).split(/\s+/).includes('cover'))) {
        const cover: Record<string, any> = { ...element(), id: 'cover', className: 'cover', role: '', hidden: true };
        cover.getClientRects = () => cover.hidden ? [] : [{}];
        overlays.push(cover);
    }
    const veil = dom.html.includes('id="veil"') ? element() : null;
    if (veil) veil.hidden = true;
    let now = 0;
    let raf: Array<(t: number) => void> = [];
    let starts = 0;
    class MediaRecorder {
        static isTypeSupported = () => true;
        state = 'inactive';
        ondataavailable?: (e: { data: Blob }) => void;
        onstop?: () => void;
        start() { this.state = 'recording'; starts++; recs.push(this); }
        stop() { if (this.state === 'inactive') return; this.state = 'inactive'; this.ondataavailable?.({ data: new Blob(['x']) }); this.onstop?.(); }
        pause() { if (this.state === 'recording') this.state = 'paused'; }
        resume() { if (this.state === 'paused') this.state = 'recording'; }
    }
    const querySelectorAll = (sel: string) => {
        const parts = sel.split(',').map((s) => s.trim());
        if (parts.some((p) => !p.startsWith('canvas'))) {
            return overlays.filter((o) => parts.some((p) =>
                (p === '[role=dialog]' && o.role === 'dialog') ||
                (p.startsWith('#') && o.id === p.slice(1)) ||
                (p.startsWith('.') && String(o.className || '').split(/\s+/).includes(p.slice(1)))));
        }
        return live.filter((c, i) => parts.some((p) =>
            p === 'canvas' || (p.startsWith('canvas#') && dom.boards[i].id === p.slice(7)) || (p === 'canvas[data-g9k-clip]' && dom.boards[i].marker)));
    };
    const window: Record<string, any> = { parent: { postMessage() {} } };
    window.window = window;
    window.MediaRecorder = MediaRecorder;
    const docListeners: Record<string, Array<() => void>> = {};
    const document = {
        readyState: 'complete', hidden: false,
        documentElement: { lang: 'vi' },
        body: element(),
        head: element(),
        currentScript: null as unknown,
        createElement: (tag: string) => {
            if (tag === 'canvas') return makeBoard({ id: '', label: 'small', marker: false, hidden: false, w: 540, h: 300 });
            if (tag === 'a') {
                const a: any = { href: '', download: '', click() { saved.push({ href: a.href, download: a.download }); } };
                return a;
            }
            return element();
        },
        querySelectorAll,
        getElementById: (id: string) => (id === 'veil' ? veil : overlays.find((o) => o.id === id) ?? null),
        addEventListener(type: string, fn: () => void) { (docListeners[type] ||= []).push(fn); },
        cookie: '',
    };
    const context = vm.createContext({
        window,
        navigator: { language: 'vi' },
        location: { pathname: '/g/' + page, origin: 'https://game9k.com', ancestorOrigins: ['https://game9k.com'] },
        document,
        console: { warn() {} },
        URL, Date, Blob, File, MediaRecorder,
        HTMLCanvasElement: { prototype: { captureStream() {} } },
        getComputedStyle: (e: { visibility?: string; display?: string; style?: { display?: string } }) => ({ display: e.display || e.style?.display || 'block', visibility: e.visibility || 'visible' }),
        localStorage: { getItem: () => '0', setItem() {} },
        requestAnimationFrame: (cb: (t: number) => void) => (raf.push(cb), raf.length),
        setTimeout, clearTimeout,
        MutationObserver: class { observe() {} },
    });
    document.currentScript = { src: 'https://game9k.com/g/g9k.js', hasAttribute: () => false };
    vm.runInContext(G9K, context);
    context.G9K = window.G9K; // clip.js reads the bare global as the page would see it
    document.currentScript = { src: dom.clipTag, getAttribute: (n: string) => (n === 'data-id' ? dom.dataId : n === 'data-slug' ? dom.dataSlug : null) };
    vm.runInContext(CLIP, context);
    const pump = (frames: number) => { for (let i = 0; i < frames; i++) { const cbs = raf; raf = []; now += 100; for (const cb of cbs) cb(now); } };
    return {
        w: window, pump, drawn, recs, saved, starts: () => starts, slug, veil: () => veil,
        overlay: (id: string) => overlays.find((o) => o.id === id),
        hideTab: () => { document.hidden = true; (docListeners.visibilitychange ?? []).forEach((f) => f()); },
        showTab: () => { document.hidden = false; (docListeners.visibilitychange ?? []).forEach((f) => f()); },
    };
}

const PAGES = Object.keys(EXPECT);

test('round videos: every canvas game records its own board, and only that board', async () => {
    assert.ok(PAGES.length >= 51, `the harness covers ${PAGES.length} pages`);
    for (const page of PAGES) {
        const dom = pageDom(page);
        // the tag is on the page exactly once, really on the page (not inside a comment), after the SDK
        const rawTags = dom.raw.match(/<script src="(?:\.\.\/)?clip\.js"/g)?.length ?? 0;
        assert.equal(rawTags, 1, `${page}: exactly one clip.js tag`);
        assert.match(dom.clipTag, /clip\.js$/, `${page}: the tag points at public/g/clip.js`);
        const scripts = [...dom.html.matchAll(/<script src="([^"]+)"/g)].map((s) => s[1]);
        assert.ok(scripts.indexOf('g9k.js') >= 0 || scripts.indexOf('../g9k.js') >= 0, `${page}: SDK first`);
        assert.ok(scripts.findIndex((s) => s.endsWith('clip.js')) > scripts.findIndex((s) => s.endsWith('g9k.js')), `${page}: clip.js after the SDK`);
        if (dom.dataId) assert.match(dom.dataId, /^g9k-[a-z0-9-]+$/, `${page}: shelf id shaped right`);

        const h = harness(page, dom);
        assert.ok(h.w.G9KClip, `${page}: the recorder is there`);
        assert.equal(h.w.G9KClip.state().on, false, `${page}: off by default`);
        h.w.G9KClip.toggle(); // the player turns it on
        assert.equal(h.starts(), 1, `${page}: the tape starts the moment it is turned on`);
        h.pump(2);
        assert.equal(h.drawn[0]?.label, EXPECT[page], `${page}: the video shows the ${EXPECT[page]} canvas, got ${h.drawn[0]?.label}`);

        // the shared menu pauses the tape; games without one keep rolling
        const veil = h.veil();
        if (veil) {
            veil.hidden = false;
            h.pump(1);
            assert.equal(h.recs.at(-1)?.state, 'paused', `${page}: paused while the menu is open`);
            veil.hidden = true;
            h.pump(1);
            assert.equal(h.recs.at(-1)?.state, 'recording', `${page}: rolling again when the menu shuts`);
        }

        h.w.G9K.roundStart(); // the round begins with the tape already rolling
        h.pump(2);
        assert.equal(h.starts(), 1, `${page}: the round does not restart the tape`);
        h.w.G9K.roundEnd();
        await new Promise((r) => setTimeout(r, 350));
        const link = h.w.G9KClip.state().link;
        // the challenge link is the address the site itself hands out (play-path, doc 46):
        // /play/g9k-snake, never the stored id that bounces through a permanent 301
        const pub = dom.dataId ? playPath(dom.dataId).slice(6) : 'g9k-' + slug(page);
        assert.equal(link, 'https://game9k.com/play/' + pub, `${page}: the challenge link is the shelf page`);
        const file = h.w.G9KClip.state().file;
        // the file carries the shelf id too: snake.html saves chip-ran-san-moi — and keeps one
        // chip- prefix only, so chip-drill saves chip-drill.mp4, never chip-chip-drill
        const base = (dom.dataId ? dom.dataId.replace(/^g9k-/, '') : slug(page)).replace(/^chip-/, '');
        assert.ok(file, `${page}: a clip is ready after the round`);
        assert.equal(file.name, 'chip-' + base + '.mp4', `${page}: the file is named after the game`);
        assert.ok(file.size > 0, `${page}: the clip is not empty`);

        // saving means downloading: the anchor carries the game's own file name, never a share sheet
        h.w.G9KClip.save();
        const a = h.saved[0];
        assert.ok(a, `${page}: saving hands the file over`);
        assert.equal(a.download, 'chip-' + base + '.mp4', `${page}: the saved file keeps the game's name`);
        assert.match(a.href, /^blob:/, `${page}: an object URL, not a share call`);

        // the next round sweeps the old clip away: Save dims until the new one lands
        h.w.G9K.roundStart();
        h.pump(2);
        assert.equal(h.w.G9KClip.state().file, null, `${page}: a new round clears the old clip`);
        h.w.G9K.roundEnd();
        await new Promise((r) => setTimeout(r, 350));
        const again = h.w.G9KClip.state().file;
        assert.ok(again, `${page}: the second round leaves a clip too`);
        assert.equal(again.name, 'chip-' + base + '.mp4', `${page}: same name every round`);
    }
});

test('round videos: starting under the shared menu keeps the tape paused until it closes', () => {
    const page = 'chip-runner/index.html';
    const h = harness(page, pageDom(page));
    const veil = h.veil();
    assert.ok(veil, `${page}: the shared menu is present`);
    veil.hidden = false;
    h.w.G9KClip.toggle();
    assert.equal(h.starts(), 1, `${page}: the tape is created`);
    assert.equal(h.recs.at(-1)?.state, 'paused', `${page}: a menu is not part of the clip`);
    veil.hidden = true;
    h.pump(1);
    assert.equal(h.recs.at(-1)?.state, 'recording', `${page}: rolling again when the menu shuts`);
});

test('round videos: returning from a hidden tab with the menu still open stays paused', () => {
    const page = 'chip-runner/index.html';
    const h = harness(page, pageDom(page));
    const veil = h.veil();
    assert.ok(veil, `${page}: the shared menu is present`);
    h.w.G9KClip.toggle();
    h.pump(1);
    veil.hidden = false;
    h.pump(1);
    assert.equal(h.recs.at(-1)?.state, 'paused', `${page}: the open menu pauses the tape`);
    h.hideTab();
    h.showTab();
    assert.equal(h.recs.at(-1)?.state, 'paused', `${page}: returning to the tab must not resume under the menu`);
    veil.hidden = true;
    h.pump(1);
    assert.equal(h.recs.at(-1)?.state, 'recording', `${page}: both menu and tab are clear, so recording resumes`);
});

test('round videos: real-page cards, pause screens and dialogs pause the tape', () => {
    const cases = [
        ['chip-zoo/index.html', 'card'],
        ['chip-spot-the-mistake/index.html', 'card'],
        ['star-raid.html', 'pause'],
        ['chain-fold.html', 'levels'],
        ['snow-maze.html', 'done'],
    ] as const;
    for (const [page, id] of cases) {
        const h = harness(page, pageDom(page));
        const overlay = h.overlay(id);
        assert.ok(overlay, `${page}: ${id} is in the page DOM`);
        overlay.hidden = false;
        h.w.G9KClip.toggle();
        assert.equal(h.recs.at(-1)?.state, 'paused', `${page}: ${id} pauses the recording`);
        overlay.hidden = true;
        h.pump(1);
        assert.equal(h.recs.at(-1)?.state, 'recording', `${page}: closing ${id} rolls again`);
    }
});

function slug(page: string) {
    return page.replace(/\/index\.html$/, '').replace(/\.html$/, '');
}
