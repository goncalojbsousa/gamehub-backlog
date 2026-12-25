import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { createRequire } from 'node:module';
import vm from 'node:vm';

// Bộ khung Chip cho game tự làm: docs/nghiep-vu/43-bo-khung-chip.md
const read = (f: string) => readFileSync(f, 'utf8');
const KIT = 'public/g/chip-kit.js';
const BUDGET_GZIP = 30 * 1024;

/** Game đã áp Chip qua Round() của shell.js → có bong bóng gợi ý hay không. */
const VIA_ROUND: Record<string, boolean> = {
    'mental-math': true,
    'merge-2048': true,
    'memory-match': true,
    'quick-tap': false,
    'five-balls': true,
    'tower-stack': false,
    gomoku: true,
    'mandarin-square-capturing': false,
    'number-order': true,
    snake: false,
    'snow-maze': false,
    'star-raid': false,
    'snow-duel': false,
    sudoku: false,
    minesweeper: false,
    'chess-3d': false,
};
/** Không đụng tới: game có giao diện riêng hoặc đang được phiên khác sửa. */
const NOT_APPLIED = ['snow-plow', 'chess-ladder'];

// ─── Một DOM giả vừa đủ cho shell.js và chip-kit.js ─────────────────────────
type Node = {
    tagName: string; className: string; children: Node[]; parentNode: Node | null; hidden?: boolean; readonly firstChild: Node | null;
    textContent: string; innerHTML: string; attrs: Record<string, string>; style: Record<string, string>;
    listeners: Record<string, Array<(e: unknown) => void>>; onclick?: () => void; src?: string; onload?: () => void;
    classList: { add(c: string): void; contains(c: string): boolean; toggle(): void; remove(): void };
    appendChild(n: Node): Node; insertBefore(n: Node, ref: Node | null): Node; remove(): void;
    setAttribute(k: string, v: string): void; addEventListener(t: string, f: (e: unknown) => void): void;
    querySelector(sel: string): Node | null; querySelectorAll(sel: string): Node[]; focus(): void; click(): void;
};
function el(tag: string): Node {
    const n: Node = {
        tagName: tag.toUpperCase(), className: '', children: [], parentNode: null, textContent: '', attrs: {}, style: {}, listeners: {},
        get innerHTML() { return ''; },
        set innerHTML(_v: string) { n.children.forEach((c) => { c.parentNode = null; }); n.children = []; },
        classList: {
            add(c) { if (!n.className.split(' ').includes(c)) n.className = (n.className + ' ' + c).trim(); },
            contains(c) { return n.className.split(' ').includes(c); },
            toggle() {}, remove() {},
        },
        get firstChild() { return n.children[0] || null; },
        appendChild(c) { c.parentNode = n; n.children.push(c); return c; },
        insertBefore(c, ref) {
            c.parentNode = n;
            const i = ref ? n.children.indexOf(ref) : -1;
            if (i < 0) n.children.push(c); else n.children.splice(i, 0, c);
            return c;
        },
        remove() { if (n.parentNode) n.parentNode.children = n.parentNode.children.filter((c) => c !== n); n.parentNode = null; },
        setAttribute(k, v) { n.attrs[k] = v; },
        addEventListener(t, f) { (n.listeners[t] = n.listeners[t] || []).push(f); },
        querySelectorAll(sel) {
            const cls = sel.replace(/^\./, '');
            const out: Node[] = [];
            const walk = (x: Node) => x.children.forEach((c) => { if (c.classList.contains(cls)) out.push(c); walk(c); });
            walk(n);
            return out;
        },
        querySelector(sel) { return n.querySelectorAll(sel)[0] || null; },
        focus() {}, click() { if (n.onclick) n.onclick(); (n.listeners.click || []).forEach((f) => f({ stopPropagation() {} })); },
    };
    return n;
}

/** A page with g9k.js's round messages counted, shell.js, and the kit loaded when shell asks for it. */
function page(opts: { lang?: string; store?: Map<string, string>; path?: string } = {}) {
    const posts: Array<{ type: string; score?: number }> = [];
    const store = opts.store ?? new Map<string, string>();
    let timers: Array<{ f: () => void; at: number }> = [];
    let now = 0;
    const html = el('html'); (html as unknown as { lang: string }).lang = opts.lang ?? 'vi';
    const head = el('head'), body = el('body'), stage = el('div');
    stage.className = 'stage';
    body.appendChild(stage);
    const network: string[] = [];
    const block = (what: string) => () => { network.push(what); throw new Error(what + ' is not allowed'); };
    const loaded: string[] = [];
    const document = {
        documentElement: html, head, body, cookie: '', title: '', hidden: false, currentScript: { src: 'https://game9k.test/g/shell.js' },
        createElement: (t: string) => {
            const n = el(t);
            if (t === 'script') {
                // shell.js adds <script src=chip-kit.js>: run the real file, as the browser would.
                const add = n.appendChild;
                void add;
            }
            return n;
        },
        querySelector: (sel: string) => (sel === '.stage' ? stage : null),
    };
    head.appendChild = (c: Node) => {
        c.parentNode = head; head.children.push(c);
        if (c.tagName === 'SCRIPT') {
            loaded.push(String(c.src));
            assert.equal(c.src, 'https://game9k.test/g/chip-kit.js', 'the kit comes from the same folder as shell.js');
            vm.runInContext(read(KIT), ctx);
            if (c.onload) c.onload();
        }
        return c;
    };
    const win: Record<string, unknown> = {
        document, location: { pathname: opts.path ?? '/g/test-game.html' }, navigator: { language: opts.lang ?? 'vi' },
        matchMedia: () => ({ matches: false }),
        requestAnimationFrame: (f: () => void) => { timers.push({ f, at: now + 16 }); return 1; },
        setTimeout: (f: () => void, ms?: number) => { timers.push({ f, at: now + (ms || 0) }); return timers.length; }, clearTimeout: () => {}, setInterval: () => 1, clearInterval: () => {},
        performance: { now: () => now },
        localStorage: {
            getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => { store.set(k, v); },
            get length() { return store.size; }, key: (i: number) => [...store.keys()][i] ?? null,
        },
        fetch: block('fetch'), XMLHttpRequest: block('XMLHttpRequest'), WebSocket: block('WebSocket'), EventSource: block('EventSource'),
        Image: block('Image'), Audio: block('Audio'), AudioContext: block('AudioContext'),
        G9K: {
            roundStart: () => posts.push({ type: 'g9k:round_start' }),
            roundEnd: (score?: number) => posts.push(score === undefined ? { type: 'g9k:round_end' } : { type: 'g9k:round_end', score }),
        },
        console,
    };
    (win.navigator as Record<string, unknown>).sendBeacon = block('sendBeacon');
    win.window = win;
    const ctx = vm.createContext(win);
    vm.runInContext(read('public/g/shell.js'), ctx);
    /** Runs what is due in the next 100 ms (frames, short delays), never the 10-second hide. */
    const flush = () => {
        for (let step = 0; step < 4; step++) {
            now += 25;
            for (let due = timers.filter((t) => t.at <= now); due.length; due = timers.filter((t) => t.at <= now)) {
                timers = timers.filter((t) => t.at > now);
                due.forEach((t) => t.f());
            }
        }
    };
    return {
        win, posts, store, stage, body, network, loaded, flush,
        tick(ms: number) { now += ms; },
        run: (code: string) => vm.runInContext(code, ctx),
    };
}
const cover = (p: ReturnType<typeof page>) => p.stage.children.find((c) => c.className === 'cover')!;
const startButton = (p: ReturnType<typeof page>) => cover(p).children.find((c) => c.className === 'go')!;

// ─── Ngân sách, nguồn hình, không gọi mạng ──────────────────────────────────
test('chip-kit stays under its 30 kB gzip budget', () => {
    const size = gzipSync(readFileSync(KIT), { level: 9 }).length;
    assert.ok(size < BUDGET_GZIP, `chip-kit.js is ${size} B gzip, budget ${BUDGET_GZIP}`);
});

test('the kit pictures come from the one master drawing (tools/brand/chip-fox/kit.cjs)', () => {
    const require = createRequire(import.meta.url);
    const { build, POSES } = require('../../tools/brand/chip-fox/kit.cjs');
    const { kit, next } = build();
    assert.equal(kit, next, 'chip-kit.js differs from docs/brand/chip-fox: run node tools/brand/chip-fox/kit.cjs');
    for (const pose of Object.keys(POSES)) assert.match(kit, new RegExp(`"${pose}": "<svg`));
    // No game file carries its own copy of Chip.
    for (const g of [...Object.keys(VIA_ROUND), 'chain-fold', 'shell']) assert.doesNotMatch(read(`public/g/${g}.js`), /chip-fox|chip-(vay-tay|vui-mung|suy-nghi|chan-dung)\.svg/);
});

test('chip-kit makes no network request and plays no sound', () => {
    const src = read(KIT).replace(/xmlns=\\"http:\/\/www\.w3\.org\/2000\/svg\\"/g, '');
    assert.doesNotMatch(src, /https?:\/\//, 'no address outside this site');
    assert.doesNotMatch(src, /\b(fetch|XMLHttpRequest|sendBeacon|WebSocket|EventSource|import\(|new Image|Audio|postMessage)\b/);
    assert.doesNotMatch(src, /\burl\(/, 'no CSS that loads a file');
    // And at run time: every network or sound global throws in this page.
    const p = page();
    p.run(`Round({ title: 't', help: 'h', chip: { hint: 'x' }, start: function () {} })`);
    p.flush();
    startButton(p).click();
    p.flush();
    p.run(`G9KChip.result({ el: document.body, score: 5 })`);
    assert.deepEqual(p.network, []);
    assert.deepEqual(p.loaded, ['https://game9k.test/g/chip-kit.js']);
});

test('the kit is loaded lazily, after the first frame', () => {
    const p = page();
    p.run(`Round({ title: 't', help: 'h', chip: {}, start: function () {} })`);
    assert.deepEqual(p.loaded, [], 'nothing is requested while the game draws its first frame');
    p.flush();
    assert.equal(p.loaded.length, 1);
    assert.ok(cover(p).children[0].className.includes('g9kc-hello'), 'Chip waves at the top of the start cover');
    const games = page();
    games.run(`Round({ title: 't', help: 'h', start: function () {} })`);
    games.flush();
    assert.deepEqual(games.loaded, [], 'a game without chip: {} never loads the kit');
});

// ─── Một lần round_start và một lần round_end mỗi lượt ──────────────────────
test('with Chip on, each round still sends round_start and round_end exactly once', () => {
    const p = page();
    p.run(`var r = Round({ title: 't', help: 'h', chip: { hint: 'Mẹo' }, start: function () {} })`);
    p.flush();
    for (let i = 0; i < 3; i++) {
        startButton(p).click();
        p.flush();
        p.run('r.end(' + (100 + i) + ')');
        p.run('r.end(999)'); // a second end is ignored, as before
        p.flush();
        assert.ok(cover(p).children.some((c) => c.className.includes('g9kc-result')), 'Chip sits inside the end cover');
        assert.equal(cover(p).children.at(-1)!.className, 'go', 'the play-again button stays last');
    }
    assert.deepEqual(p.posts, [
        { type: 'g9k:round_start' }, { type: 'g9k:round_end', score: 100 },
        { type: 'g9k:round_start' }, { type: 'g9k:round_end', score: 101 },
        { type: 'g9k:round_start' }, { type: 'g9k:round_end', score: 102 },
    ]);
});

test('every applied game opts in through Round() and keeps its own round calls', () => {
    for (const [g, hint] of Object.entries(VIA_ROUND)) {
        const src = read(`public/g/${g}.js`);
        assert.match(src, /\bchip: \{/, `${g} has a chip block`);
        assert.equal(/chip: \{[^}\n]*hint:/.test(src), hint, `${g}: hint bubble ${hint ? 'on' : 'off'}`);
        assert.doesNotMatch(src, /G9K\.round(Start|End)\(/, `${g} leaves rounds to shell.js`);
        assert.doesNotMatch(src, /G9KChip\./, `${g} talks to Chip only through shell.js`);
    }
    // Gấp chuỗi has its own end cover: Chip goes in it after the round has been reported.
    const gap = read('public/g/chain-fold.js');
    assert.equal(gap.match(/G9K\.roundStart\(\)/g)?.length, 1);
    assert.equal(gap.match(/G9K\.roundEnd\(/g)?.length, 2);
    assert.match(gap, /Chip\(function \(\) \{ return cover === mine; \}, 'result'/);
    assert.doesNotMatch(gap, /'hint'/);
    for (const g of NOT_APPLIED) assert.doesNotMatch(read(`public/g/${g}.js`), /Chip\(|G9KChip|chip: \{/, `${g} is left alone`);
});

// ─── Gợi ý ──────────────────────────────────────────────────────────────────
test('the hint shows in the first round of a visit only, three visits at most, and a tap closes it', () => {
    const store = new Map<string, string>();
    for (let visit = 1; visit <= 4; visit++) {
        const p = page({ store });
        p.run(`var r = Round({ title: 't', help: 'h', chip: { hint: 'Mẹo nhỏ' }, start: function () {} })`);
        p.flush();
        startButton(p).click();
        p.flush();
        const tip = p.body.querySelector('.g9kc-tip');
        if (visit <= 3) {
            assert.ok(tip, 'visit ' + visit);
            assert.equal(tip!.tagName, 'BUTTON');
            tip!.click();
            p.tick(400);
            p.flush();
            assert.equal(p.body.querySelector('.g9kc-tip'), null, 'a tap closes it');
        } else assert.equal(tip, null, 'no hint after three visits');
        p.run('r.end(5)');
        p.flush();
        startButton(p).click();
        p.flush();
        assert.equal(p.body.querySelector('.g9kc-tip'), null, 'never in a second round');
    }
});

test('a hint that would arrive after its 10 seconds is dropped', () => {
    const p = page();
    p.run(`Round({ title: 't', help: 'h', chip: { hint: 'Mẹo' }, start: function () {} })`);
    startButton(p).click(); // before the kit is here
    p.tick(9000);
    p.flush();
    assert.equal(p.body.querySelector('.g9kc-tip'), null);
});

// ─── Màn kết thúc ───────────────────────────────────────────────────────────
function say(p: ReturnType<typeof page>, o: string) {
    return p.run(`G9KChip.result(${o})`) as { pose: string; text: string };
}
test('Chip cheers a new best and stays kind otherwise, in the game language', () => {
    const p = page();
    p.run(`Round({ title: 't', help: 'h', chip: {}, start: function () {} })`);
    p.flush();
    assert.equal(say(p, '{ score: 50 }').pose, 'cheer', 'first score is a first mark');
    assert.equal(say(p, '{ score: 40 }').pose, 'think');
    const rec = say(p, '{ score: 60 }');
    assert.equal(rec.pose, 'cheer');
    assert.match(rec.text, /Kỷ lục mới|Vượt mốc/);
    assert.equal(say(p, '{ score: 0 }').pose, 'think', 'zero is never a record');
    assert.equal(say(p, '{ score: 900, won: false }').pose, 'think', 'a lost game is not a record');
    assert.equal(p.store.get('g9kc_best_test-game'), '60');
    assert.equal(say(p, '{ score: 70, won: true }').pose, 'cheer');
    // Lower is better, kept per level.
    assert.equal(say(p, '{ score: 90, lower: true, key: "l1" }').pose, 'cheer');
    assert.equal(say(p, '{ score: 95, lower: true, key: "l1" }').pose, 'think');
    assert.equal(say(p, '{ score: 80, lower: true, key: "l1" }').pose, 'cheer');
    assert.equal(p.store.get('g9kc_best_test-game_l1'), '80');
    // A game that keeps its own best: Chip agrees with it.
    assert.equal(say(p, '{ score: 5, best: 3, isRecord: false }').pose, 'think');

    const en = page({ lang: 'en' });
    en.run(`Round({ title: 't', help: 'h', chip: {}, start: function () {} })`);
    en.flush();
    assert.match(say(en, '{ score: 10 }').text, /^First round/);
    assert.match(say(en, '{}').text, /tricky|Not this time|trips/);
});

test('Chip wording has no guilt, pressure or chance rewards', () => {
    const src = read(KIT).replace(/\/\* ART:BEGIN[\s\S]*ART:END \*\//, '');
    const lines = [...src.matchAll(/'([^'\n]{12,})'/g)].map((m) => m[1]).filter((l) => /[a-zà-ỹ] [a-zà-ỹ]/i.test(l));
    assert.ok(lines.length >= 20);
    const banned = /đừng bỏ|bỏ lỡ|sắp mất|chỉ còn|nhanh lên|đáng tiếc|thất vọng|thua kém|phần thưởng|quà|may mắn|quay|vòng quay|don't give up|miss out|hurry|disappoint|reward|prize|lucky|spin|loot/i;
    for (const l of lines) assert.doesNotMatch(l, banned, l);
});

// ─── Trang đổi tên sang tiếng Anh (doc 46): số đã nhớ đi theo ───────────────
test('a renamed game page keeps the hints seen, rounds played and bests stored under its old name', () => {
    const store = new Map<string, string>([
        ['g9kc_hint_co-vua-thang-dau', '2'],
        ['g9kc_plays_co-vua-thang-dau', '17'],
        ['g9kc_best_co-vua-thang-dau', '1200'],
        ['g9kc_best_co-vua-thang-dau_l3', '40'],
        ['g9kc_best_co-vua-3d', '999'], // another game: stays where it is
    ]);
    const p = page({ path: '/g/chess-ladder.html', store });
    p.run(`Round({ title: 't', help: 'h', chip: {}, start: function () {} })`);
    p.flush();
    assert.equal(store.get('g9kc_hint_chess-ladder'), '2');
    assert.equal(store.get('g9kc_best_chess-ladder'), '1200');
    assert.equal(store.get('g9kc_best_chess-ladder_l3'), '40');
    assert.ok(Number(store.get('g9kc_plays_chess-ladder')) >= 17);
    assert.equal(store.get('g9kc_moved_co-vua-thang-dau'), '1');
    assert.equal(store.get('g9kc_best_chess-3d'), undefined, 'only this page moves');
    assert.equal(store.get('g9kc_best_co-vua-thang-dau'), '1200', 'the old key is left alone');
    // An old best never overwrites one already set under the new name, and the move runs once.
    const again = new Map<string, string>([['g9kc_best_gap-chuoi', '5'], ['g9kc_best_chain-fold', '9']]);
    const q = page({ path: '/g/chain-fold.html', store: again });
    q.run(`Round({ title: 't', help: 'h', chip: {}, start: function () {} })`);
    q.flush();
    assert.equal(again.get('g9kc_best_chain-fold'), '9');
    again.set('g9kc_best_gap-chuoi_x', '7');
    const r = page({ path: '/g/chain-fold.html', store: again });
    r.run(`Round({ title: 't', help: 'h', chip: {}, start: function () {} })`);
    r.flush();
    assert.equal(again.get('g9kc_best_chain-fold_x'), undefined, 'moved once only');
});

test('the kit knows every own-game page renamed in doc 46', () => {
    const src = read(KIT);
    for (const [from, to] of [['caro', 'gomoku'], ['co-vua-3d', 'chess-3d'], ['co-vua-thang-dau', 'chess-ladder'], ['gap-chuoi', 'chain-fold'], ['o-an-quan', 'mandarin-square-capturing']]) {
        assert.match(src, new RegExp(`'?${from}'?: '${to}'`));
        assert.ok(readFileSync(`public/g/${to}.html`), to);
    }
});

// ─── Cầu g9kc_mood (Nuôi Chip, đợt 2) ───────────────────────────────────────
test('a sleepy Chip (from Nhà của Chip, last 3 hours) adds one break line; anything else adds nothing', () => {
    const at = (mood: string, agoMs: number) => new Map([['g9kc_mood', JSON.stringify({ m: mood, at: Date.now() - agoMs })]]);
    const run = (store: Map<string, string>, lang?: string) => {
        const p = page({ store, ...(lang ? { lang } : {}) });
        p.run(`Round({ title: 't', help: 'h', chip: {}, start: function () {} })`);
        p.flush();
        return say(p, '{ score: 50 }');
    };
    assert.match(run(at('sleepy', 60_000)).text, /nghỉ chút nhé\?$/);
    assert.match(run(at('asleep', 60_000), 'en').text, /short break\?$/);
    assert.doesNotMatch(run(at('sleepy', 4 * 3600_000)).text, /nghỉ chút/, 'an old mood is ignored');
    assert.doesNotMatch(run(at('happy', 60_000)).text, /nghỉ chút/);
    assert.doesNotMatch(run(new Map([['g9kc_mood', 'not json']])).text, /nghỉ chút/);
    assert.equal(run(at('sleepy', 60_000)).pose, 'cheer', 'the pose still follows the round');
});
