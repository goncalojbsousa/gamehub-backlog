/**
 * Bộ mẫu khởi đầu cho studio (docs/nghiep-vu/72-bo-mau-khoi-dau-studio.md §4): the zip has every
 * file and the site's own g9k.js; the sample calls the SDK once per round with a numeric score and
 * reaches no other site; MIT licence; the page and its links are in place; never in the catalogue.
 */
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';
import { KIT_DIR, PLAY_FILES, ZIP_FOLDER, ZIP_PATH, kitFiles, makeZip, readZip } from '../../tools/studio/build-starter-kit.mjs';
import { ownGames } from '../../src/data/own-games';
import { SITEMAP_PAGES, isPrivatePath } from '../../src/lib/seo/sitemap';

const read = (p: string) => readFileSync(p, 'utf8');
const files = kitFiles() as Map<string, Buffer>;
const text = (name: string) => files.get(name)!.toString('utf8');
const CODE = ['index.html', 'host.html', 'style.css', 'game.js'];

test('the zip holds every kit file, unchanged, under one folder, and is under 50 kB', async () => {
    const zip = makeZip(files) as Buffer;
    assert.ok(zip.length < 50 * 1024, `${zip.length} bytes`);
    assert.deepEqual(makeZip(files), zip, 'same files, same bytes');
    const out = (await readZip(zip)) as Map<string, Buffer>;
    const expected = ['AGENTS.md', 'CHECKLIST.md', 'CLAUDE.md', 'LICENSE', 'README.md', 'g9k-notes.json', 'g9k.js', 'game.js', 'host.html', 'index.html', 'style.css'];
    assert.deepEqual([...out.keys()].sort(), expected.map((f) => `${ZIP_FOLDER}/${f}`).sort());
    for (const [name, data] of files) assert.ok(out.get(`${ZIP_FOLDER}/${name}`)!.equals(data), name);
    for (const f of PLAY_FILES) assert.ok(files.has(f), f);
});

test('g9k.js in the kit is the one the site serves, and is not kept twice in git', async () => {
    const out = (await readZip(makeZip(files))) as Map<string, Buffer>;
    assert.ok(out.get(`${ZIP_FOLDER}/g9k.js`)!.equals(readFileSync('public/g/g9k.js')));
    assert.ok(!readdirSync(KIT_DIR).includes('g9k.js'));
});

test('MIT licence, and a copyright line at the top of each file', () => {
    assert.match(text('LICENSE'), /^MIT License/);
    assert.match(text('LICENSE'), /Copyright \(c\) 2026 Game9K/);
    for (const f of [...CODE, 'README.md', 'CHECKLIST.md', 'AGENTS.md']) {
        assert.match(text(f).slice(0, 400), /Copyright \(c\) 2026 Game9K · MIT License/, f);
    }
});

test('the code calls no other site: no outside address, request, socket, ad or tracker', () => {
    for (const f of CODE) {
        // Comments may name game9k.com; what runs may not.
        const code = text(f).replace(/<!--[\s\S]*?-->/g, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
        assert.doesNotMatch(code, /(?:https?|wss?):|["'(]\/\//, `${f}: outside address`);
        assert.doesNotMatch(code, /\bfetch\s*\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon|@import|\bimport\s*\(|new Image\b/, `${f}: request`);
        assert.doesNotMatch(code, /gtag|googletag|adsbygoogle|analytics|fbq\(/i, `${f}: ads or tracking`);
    }
    // g9k.js goes first, so an error in the game itself is reported.
    assert.ok(text('index.html').indexOf('src="g9k.js"') < text('index.html').indexOf('src="game.js"'));
});

/** Runs game.js on a tiny fake page and a clock the test drives. */
function runGame() {
    const calls: Array<[string, unknown?]> = [];
    const listeners: Record<string, Array<(e?: unknown) => void>> = {};
    let next: ((now: number) => void) | null = null;
    let now = 0;
    // The basket is the last thing moved into place (translate) before it is squashed (scale).
    let moved = 0;
    let basketX = 0;
    const ctx: unknown = new Proxy({}, {
        get: (_t, k) => {
            if (k === 'createLinearGradient') return () => ({ addColorStop() {} });
            if (k === 'translate') return (x: number) => void (moved = x);
            if (k === 'scale') return () => void (basketX = moved);
            return () => undefined;
        },
        set: () => true,
    });
    const element = (id: string) => ({
        textContent: '',
        classList: { add() {}, remove() {}, toggle() {} },
        setAttribute() {},
        focus() {},
        getContext: () => ctx,
        addEventListener: (type: string, fn: () => void) => void (listeners[`${id}:${type}`] ??= []).push(fn),
    });
    const elements = new Map<string, ReturnType<typeof element>>();
    const window: Record<string, unknown> = {
        innerWidth: 390,
        innerHeight: 844,
        devicePixelRatio: 3,
        addEventListener: (type: string, fn: () => void) => void (listeners[`window:${type}`] ??= []).push(fn),
        G9K: {
            loading: (n: number) => calls.push(['loading', n]),
            ready: () => calls.push(['ready']),
            roundStart: () => calls.push(['roundStart']),
            roundEnd: (score: number) => calls.push(['roundEnd', score]),
        },
    };
    const document = {
        hidden: false,
        documentElement: {},
        getElementById: (id: string) => elements.get(id) ?? (elements.set(id, element(id)), elements.get(id)),
        addEventListener: (type: string, fn: () => void) => void (listeners[`document:${type}`] ??= []).push(fn),
    };
    vm.runInNewContext(text('game.js'), {
        window,
        document,
        navigator: { language: 'vi' },
        location: { search: '?lang=vi' },
        localStorage: { getItem: () => null, setItem() {} },
        performance: { now: () => now },
        URLSearchParams,
        requestAnimationFrame: (fn: (now: number) => void) => void (next = fn),
    });
    return {
        calls,
        document,
        basketX: () => basketX,
        fire: (name: string, e?: unknown) => listeners[name].forEach((fn) => fn(e)),
        play(seconds: number) {
            for (let i = 0; i < seconds * 25; i++) {
                now += 40;
                const fn = next!;
                next = null;
                fn(now);
            }
        },
    };
}

test('the sample reports ready once, then one start and one end with a whole score per round', () => {
    const g = runGame();
    const names = () => g.calls.map(([n]) => n).filter((n) => n !== 'loading');
    assert.deepEqual(names(), ['ready']);
    assert.deepEqual(g.calls.filter(([n]) => n === 'loading').at(-1), ['loading', 100]);
    g.fire('play:click');
    g.fire('play:click'); // a double tap starts one round
    g.play(65);
    assert.deepEqual(names(), ['ready', 'roundStart', 'roundEnd']);
    g.fire('again:click');
    g.play(65);
    assert.deepEqual(names(), ['ready', 'roundStart', 'roundEnd', 'roundStart', 'roundEnd']);
    for (const [name, score] of g.calls) if (name === 'roundEnd') assert.ok(Number.isInteger(score) && (score as number) >= 0, String(score));
});

test('the pointer moves the basket only while a round is on', () => {
    const g = runGame();
    const move = { clientX: 0, pointerType: 'mouse', buttons: 0 };
    g.fire('stage:pointermove', move);
    g.play(1);
    assert.equal(g.basketX(), 195, 'waits in the middle on the menu');
    g.fire('play:click');
    g.fire('stage:pointermove', move);
    g.play(1);
    assert.ok(g.basketX() < 50, 'follows the pointer in a round');
});

test('the sample stops its clock while the tab is hidden (G9K-7)', () => {
    const g = runGame();
    g.fire('play:click');
    g.play(30);
    g.document.hidden = true;
    g.fire('document:visibilitychange');
    g.play(60);
    assert.ok(!g.calls.some(([n]) => n === 'roundEnd'), 'no end while hidden');
    g.document.hidden = false;
    g.fire('document:visibilitychange');
    g.play(35);
    assert.equal(g.calls.filter(([n]) => n === 'roundEnd').length, 1);
});

test('/studio/starter-kit is public, links the real files and is linked from the studio pages', () => {
    assert.ok((SITEMAP_PAGES as readonly string[]).includes('/studio/starter-kit'));
    assert.equal(isPrivatePath('/studio/starter-kit'), false);
    const view = read('src/app/[lang]/studio/starter-kit/starter-kit-view.tsx');
    assert.ok(ZIP_PATH.replaceAll('\\', '/').endsWith(`public${/ZIP_URL = '([^']+)'/.exec(view)![1]}`));
    for (const k of ['/kits/starter-html5/host.html', '/studio/submit', '/studio/rules']) assert.ok(view.includes(k), k);
    // Owner 22/12/2026: no "view on GitHub" link on this page.
    assert.ok(!/github\.com/i.test(view), 'no GitHub link');
    for (const f of ['studio-guide.tsx', 'submit/criteria.tsx']) assert.ok(read(`src/app/[lang]/studio/${f}`).includes('/studio/starter-kit'), f);
    // Written before every build, so the download is never missing.
    assert.match(JSON.parse(read('package.json')).scripts.build, /^node tools\/studio\/build-starter-kit\.mjs && /);
});

test('the sample is an example, never a game of the catalogue', () => {
    for (const g of ownGames) assert.ok(!JSON.stringify(g).includes('starter-html5'), g.id);
});
