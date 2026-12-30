// Thành tựu từng game (docs/nghiep-vu/154-thanh-tuu-tung-game.md): the SDK, the play page's filter, the two books, the
// two sets, and each of the twelve achievements fired by the real game files, at the right moment and not before.
import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import vm from 'node:vm';
import { IDBFactory } from 'fake-indexeddb';
import { localeCodes } from '../../src/constants/locales';
import { ownGames } from '../../src/data/own-games';
import { earnedIn } from '../../src/lib/achievements/book';
import { achievementGames, gameAchievements } from '../../src/lib/achievements/catalog';
import { addAchievements, keepAchievement, openBook, readAchievements } from '../../src/lib/achievements/device';
import { checkAchievements, type AchievementText } from '../../src/lib/achievements/standard';
import { mergeBooks } from '../../src/lib/learn/notes';
import { setIndexedDBFactory, inTx, getAllByPlayer } from '../../src/lib/player/db';
import { commitLink, getOrCreateGuest, resolveActiveIdentity, signOutDevice } from '../../src/lib/player/identity';
import { parseSdkMessage } from '../../src/lib/player/playSession';
import { recordEvent } from '../../src/lib/player/record';
import { syncEventSchema } from '../../src/lib/player/schema';
import type { ActiveIdentity, OutboxEvent } from '../../src/lib/player/types';

const read = (f: string) => readFileSync(f, 'utf8');
const MERGE = 'g9k-2048', MATH = 'g9k-tinh-nham', DIR = 'src/data/achievements';
const fileOf = (game: string) => JSON.parse(read(`${DIR}/${game}.json`)) as { achievements: AchievementText[] };
const plain = <X,>(x: X): X => JSON.parse(JSON.stringify(x));

// ─── The sets ────────────────────────────────────────────────────────────────
test('two games have a set: six each, 2 + 3 + 1, short names and a sentence in all twelve languages', async () => {
    assert.deepEqual(readdirSync(DIR).sort(), [`${MERGE}.json`, `${MATH}.json`]);
    for (const game of [MERGE, MATH]) {
        assert.deepEqual(checkAchievements(fileOf(game)), [], game);
        assert.ok(ownGames.some((g) => g.id === game), game);
        assert.doesNotMatch(read(`${DIR}/${game}.json`), /XP|%|Chíp|sắp mất|hết hạn|đừng bỏ lỡ/i, 'no reward, no share of players, no loss');
    }
    const words = (game: string) => fileOf(game).achievements.map((a) => `${a.tier} ${a.title.vi}: ${a.text.vi}`);
    // Section 8 of the spec, word for word.
    assert.deepEqual(words(MERGE), [
        'start Ô 128: Ghép được một ô 128', 'start Nghìn điểm đầu: Đạt 1.000 điểm trong một lượt', 'skilled Ô 512: Ghép được một ô 512',
        'skilled Giữ góc: Ô lớn nhất nằm ở một góc khi hết lượt, và từ 256 trở lên', 'skilled Ô 1024: Ghép được một ô 1024', 'master Ô 2048: Ghép được một ô 2048',
    ]);
    assert.deepEqual(words(MATH), [
        'start Năm câu liền: Đúng 5 câu liên tiếp', 'start Nhân đôi: Đưa hệ số điểm lên ×2', 'skilled Không sai câu nào: Hết 60 giây mà không sai, và đúng từ 10 câu',
        'skilled Hệ số ×5: Đưa hệ số điểm lên mức cao nhất', 'skilled Hai mươi câu: Đúng 20 câu trong một lượt', 'master Ba mươi câu sạch: Đúng 30 câu trong một lượt, không sai câu nào',
    ]);
});

test('the checker names what is wrong with a file', () => {
    const bad = plain(fileOf(MERGE));
    bad.achievements[0].id = 'Ô 128'; bad.achievements[1].title.fr = 'x'.repeat(25); delete (bad.achievements[2].text as Partial<Record<string, string>>).ko; bad.achievements[5].tier = 'start';
    const said = checkAchievements({ ...bad, version: 1 }).join('\n');
    for (const part of [/bad or repeated id/, /title in fr is over 24/, /no text in ko/, /tiers must be/]) assert.match(said, part);
    assert.equal(checkAchievements({ version: 2 }).length, 1);
});

test('the server hands a page the words of its own language, and nothing for a game without a set', async () => {
    for (const lang of localeCodes) assert.equal((await gameAchievements(MERGE, lang))[2].title, fileOf(MERGE).achievements[2].title[lang]);
    assert.deepEqual(Object.keys((await gameAchievements(MATH, 'en'))[0]), ['id', 'tier', 'title', 'text']);
    assert.deepEqual(await gameAchievements('g9k-snake', 'vi'), []);
    assert.deepEqual(await gameAchievements('../secret', 'vi'), []);
    assert.deepEqual((await achievementGames('vi')).map((g) => [g.id, g.set.length]).sort(), [[MERGE, 6], [MATH, 6]]);
});

// ─── SDK and play page ───────────────────────────────────────────────────────
function sdk(framed = true) {
    const posts: unknown[] = [], win: Record<string, unknown> = { console: { warn() {} }, document: { currentScript: null }, addEventListener() {} };
    win.window = win; win.parent = framed ? { postMessage: (m: unknown) => posts.push(m) } : win;
    vm.runInNewContext(read('public/g/g9k.js'), win);
    return { posts: () => plain(posts), G9K: win.G9K as { achieve(x: unknown): void; together(on: boolean): void; roundStart(): void; roundEnd(n?: number): void } };
}

test('G9K.achieve posts a valid id and nothing else; outside a frame it does nothing', () => {
    const { posts, G9K } = sdk();
    G9K.achieve('tile-512');
    for (const bad of ['Tile 512', '<b>', '', 7, null, undefined, 'x'.repeat(41), { id: 'a' }, '-a']) G9K.achieve(bad);
    assert.deepEqual(posts(), [{ type: 'g9k:achieve', id: 'tile-512' }]);
    const alone = sdk(false); alone.G9K.achieve('tile-512'); assert.deepEqual(alone.posts(), []);
});

test('two people on one device earn nothing; one player again earns again', () => {
    const { posts, G9K } = sdk();
    G9K.together(true); G9K.roundStart(); G9K.achieve('tile-512'); G9K.roundEnd(900);
    assert.deepEqual(posts(), [{ type: 'g9k:round_start' }]);
    G9K.together(false); G9K.achieve('tile-512');
    assert.deepEqual(posts().at(-1), { type: 'g9k:achieve', id: 'tile-512' });
});

test('the play page reads the id only, from the game’s own origin', () => {
    const at = (data: unknown, origin = 'https://a.example') => parseSdkMessage(data, origin, ['https://a.example']);
    assert.deepEqual(at({ type: 'g9k:achieve', id: 'tile-512', title: 'chữ lạ' }), { type: 'achieve', id: 'tile-512' });
    assert.equal(at({ type: 'g9k:achieve', id: 'tile-512' }, 'https://b.example'), null);
    for (const id of ['Không phải mã', 5, null, undefined]) assert.equal(at({ type: 'g9k:achieve', id }), null);
});

// ─── Device and account ──────────────────────────────────────────────────────
beforeEach(() => setIndexedDBFactory(new IDBFactory()));
async function player() {
    const identity = await resolveActiveIdentity(null);
    return { identity, record: (body: Parameters<typeof recordEvent>[1]) => recordEvent(identity.playerId, body) };
}
const outbox = (id: string) => inTx(['outbox'], 'readonly', (tx) => getAllByPlayer<OutboxEvent>(tx, 'outbox', id));

test('kept once, only when it is in that game’s own set, and sent as a valid sync event', async () => {
    const p = await player(), set = await gameAchievements(MERGE, 'vi');
    const at = await keepAchievement(p, MERGE, 'tile-512', set);
    assert.ok(at);
    assert.equal(await keepAchievement(p, MERGE, 'tile-512', set), null, 'the second time is not new');
    assert.equal(await keepAchievement({ ...p, identity: null }, MERGE, 'tile-512', set), null, 'nor when the player is not known yet');
    assert.equal(await keepAchievement(p, MERGE, 'made-up', set), null);
    assert.equal(await keepAchievement(p, MERGE, 'times-five', set), null, 'another game’s');
    assert.equal(await keepAchievement(p, 'g9k-snake', 'tile-512', await gameAchievements('g9k-snake', 'vi')), null, 'a game without a set');
    assert.deepEqual(await readAchievements(p.identity.playerId), { [`${MERGE}/tile-512`]: at });
    const [event] = await outbox(p.identity.playerId);
    assert.deepEqual(event.body, { kind: 'track', name: 'game_achievement', props: { gameSlug: MERGE, achievement: 'tile-512' } });
    assert.ok(syncEventSchema.safeParse({ clientEventId: event.clientEventId, originPlayerId: event.originPlayerId, occurredAt: event.occurredAt, ...event.body }).success);
});

test('two books joined lose nothing: every achievement stays, each with its first time', async () => {
    const phone = { [`${MERGE}/tile-128`]: '2026-12-28T01:00:00.000Z', [`${MERGE}/tile-512`]: '2026-12-29T01:00:00.000Z' };
    const laptop = { [`${MERGE}/tile-128`]: '2026-12-27T01:00:00.000Z', [`${MATH}/times-two`]: '2026-12-30T01:00:00.000Z' };
    const both = { [`${MERGE}/tile-128`]: '2026-12-27T01:00:00.000Z', [`${MERGE}/tile-512`]: '2026-12-29T01:00:00.000Z', [`${MATH}/times-two`]: '2026-12-30T01:00:00.000Z' };
    assert.deepEqual(mergeBooks(phone, laptop), both);
    assert.deepEqual(mergeBooks(laptop, phone), both);
    const { identity } = await player();
    await addAchievements(identity.playerId, phone);
    assert.deepEqual(await addAchievements(identity.playerId, laptop), both);
    assert.deepEqual(earnedIn(both, MERGE), { 'tile-128': '2026-12-27T01:00:00.000Z', 'tile-512': '2026-12-29T01:00:00.000Z' });
});

test('an account opens its book on a second device; offline it keeps what the device knows; a guest asks nothing', async () => {
    const me = { kind: 'account', playerId: '7d0e4a52-1111-4222-8333-444455556666', userId: 'u1', ephemeral: false } as ActiveIdentity;
    const here = { [`${MERGE}/tile-128`]: '2026-12-28T01:00:00.000Z' }, there = { [`${MATH}/times-two`]: '2026-12-27T01:00:00.000Z' };
    await addAchievements(me.playerId, here);
    const real = globalThis.fetch, asked: string[] = [], shown: Record<string, string>[] = [];
    try {
        globalThis.fetch = (async () => { throw new TypeError('offline'); }) as typeof fetch;
        await openBook(me, (b) => shown.push(b)); assert.deepEqual(shown[0], here); assert.equal(shown.length, 1);
        globalThis.fetch = (async (url: string) => { asked.push(url); return Response.json({ achievements: there }); }) as typeof fetch;
        await openBook(me, (b) => shown.push(b)); assert.deepEqual(shown.at(-1), { ...here, ...there });
        assert.deepEqual(await readAchievements(me.playerId), { ...here, ...there });
        await openBook((await player()).identity, () => undefined);
        assert.deepEqual(asked, ['/api/player/achievements']);
    } finally { globalThis.fetch = real; }
});

test('signing in brings them along; signing out takes them off a shared device once everything is sent', async () => {
    const p = await player(), guest = await getOrCreateGuest(), account = '7d0e4a52-1111-4222-8333-444455556666', set = await gameAchievements(MATH, 'vi');
    await addAchievements(account, { [`${MERGE}/tile-128`]: '2026-12-01T00:00:00.000Z' });
    await keepAchievement(p, MATH, 'times-two', set);
    await commitLink(guest.playerId, { playerId: account, userId: 'u1', linkedAt: new Date().toISOString() });
    assert.deepEqual(Object.keys(await readAchievements(account)).sort(), [`${MERGE}/tile-128`, `${MATH}/times-two`]);
    assert.deepEqual(await readAchievements(guest.playerId), {});
    await inTx(['outbox'], 'readwrite', (tx) => void tx.objectStore('outbox').clear());
    await signOutDevice();
    assert.deepEqual(await readAchievements(account), {});
});

// ─── The real games ──────────────────────────────────────────────────────────
type Node = { textContent: string; innerHTML: string; className: string; style: Record<string, string>; hidden: boolean; onclick: (() => void) | null; children: Node[]; [k: string]: unknown };
/** public/g/<game>.js with the real g9k.js and shell.js, in a page of plain objects, on a clock the test moves. */
function open(game: 'merge-2048' | 'mental-math') {
    const posts: { type: string; id?: string; score?: number }[] = [], byId = new Map<string, Node>(), keys: ((e: unknown) => void)[] = [];
    let now = 0, ids = 0, random = () => 0.5, duo: { onMode(on: boolean): void } | null = null;
    const timers = new Map<number, { at: number; every?: number; fn: () => void }>();
    const node = (): Node => {
        const n: Node = {
            textContent: '', className: '', style: {}, hidden: false, onclick: null, children: [],
            get innerHTML() { return ''; }, set innerHTML(_: string) { n.children = []; },
            appendChild(c: Node) { n.children.push(c); return c; }, insertBefore(c: Node) { n.children.push(c); return c; },
            addEventListener() {}, setAttribute() {}, focus() {}, remove() {}, classList: { toggle() {}, add() {}, remove() {} },
        };
        n.querySelector = (q: string) => n.children.findLast((c) => q === `.${c.className}`) ?? null;
        return n;
    };
    const stage = node(), Real = Math;
    const math = Object.create(Real); math.random = () => random();
    const win: Record<string, unknown> = {
        console: { warn() {} }, navigator: { language: 'vi' }, performance: { now: () => now }, Math: math,
        parent: { postMessage: (m: { type: string }) => posts.push(plain(m)), document: { documentElement: { lang: 'vi' } } },
        document: {
            currentScript: null, cookie: '', documentElement: {}, body: node(), head: node(), hidden: false, createElement: node, addEventListener() {},
            getElementById: (id: string) => byId.get(id) ?? byId.set(id, node()).get(id),
            querySelector: (q: string) => (q === '.stage' ? stage : q === '.cover' ? stage.children[0] : null),
        },
        addEventListener: (type: string, fn: (e: unknown) => void) => void (type === 'keydown' && keys.push(fn)),
        requestAnimationFrame() {},
        setTimeout: (fn: () => void, ms = 0) => { timers.set(++ids, { at: now + ms, fn }); return ids; },
        setInterval: (fn: () => void, ms: number) => { timers.set(++ids, { at: now + ms, every: ms, fn }); return ids; },
        clearTimeout: (id: number) => timers.delete(id), clearInterval: (id: number) => timers.delete(id),
        MathDuo: { setup: (o: { onMode(on: boolean): void }) => { duo = o; return node(); }, play() {} },
    };
    win.window = win;
    vm.createContext(win);
    for (const f of ['g9k', 'shell', game]) vm.runInContext(read(`public/g/${f}.js`), win, { filename: f });
    const wait = (ms: number) => {
        for (const end = now + ms; ; ) {
            const [id, t] = [...timers].filter(([, x]) => x.at <= end).sort((a, b) => a[1].at - b[1].at)[0] ?? [];
            if (!id || !t) { now = end; return; }
            now = t.at;
            if (t.every) t.at += t.every; else timers.delete(id);
            t.fn();
        }
    };
    const cover = stage.children[0];
    return {
        $: (id: string) => byId.get(id)!, wait, win,
        start: () => (cover.querySelector as (q: string) => Node)('.go').onclick!(),
        press: (key: string) => keys.forEach((fn) => fn({ key, preventDefault() {} })),
        two: (on: boolean) => duo!.onMode(on),
        luck: (fn: () => number) => { random = fn; },
        /** What was earned since the last look, in order. */
        got: () => posts.splice(0).flatMap((m) => (m.type === 'g9k:achieve' ? [m.id!] : m.type === 'g9k:round_end' ? ['end'] : [])),
        posts,
    };
}

/** 2048 with a board set by hand: `luck` puts each new tile (always a 2) in the last free cell, away from the play. */
function merge() {
    const g = open('merge-2048');
    g.start(); g.got();
    // The board is the game's own array; the cells on screen show it, and G9K.scene hands out a copy only. Reach it
    // through Array.prototype.fill, which the game calls to clear the board at every start.
    vm.runInContext('var __fill = Array.prototype.fill; Array.prototype.fill = function () { var a = __fill.apply(this, arguments); if (a.length === 16) window.__board = a; return a; };', g.win as vm.Context);
    const again = (cells: number[]) => {
        g.$('stop').onclick!(); g.start(); g.got();
        g.luck(() => 0.89);
        const board = g.win.__board as number[]; cells.forEach((v, i) => { board[i] = v; });
    };
    const shown = () => g.$('board').children.map((c) => Number(c.textContent) || 0);
    return { ...g, again, shown };
}
const row = (...first: number[]) => [...first, ...Array(16 - first.length).fill(0)];

test('2048: each tile is earned by the merge that makes it, not by a tile near it or already there', () => {
    const g = merge();
    for (const n of [128, 512, 1024, 2048]) {
        g.again(row(n / 2, 0, n / 2 / 2, 0));
        g.press('ArrowRight'); assert.deepEqual(g.got(), [], `half of ${n} next to a quarter merges nothing`);
        g.again(row(n / 2, n / 2)); g.press('ArrowLeft');
        assert.ok(g.shown().includes(n)); assert.deepEqual(g.got().filter((x) => x.startsWith('tile')), [`tile-${n}`]);
        g.press('ArrowRight'); assert.deepEqual(g.got().filter((x) => x.startsWith('tile')), [], 'sliding it is not making it');
    }
    g.again(row(128, 128)); g.press('ArrowLeft'); assert.deepEqual(g.got(), [], '256 has none of its own');
});

test('2048: a thousand points in one round, once, at the move that reaches it; points of two rounds never add up', () => {
    const g = merge();
    g.again(row(256, 256)); g.press('ArrowLeft'); assert.equal(g.$('score').textContent, '512'); assert.deepEqual(g.got(), ['tile-512']);
    g.again(row(256, 256)); g.press('ArrowLeft'); assert.deepEqual(g.got(), ['tile-512'], '512 + 512 over two rounds is not 1.000 in one');
    // One round: 256 + 256, 128 + 128 and 64 + 64 and 32 + 32 on four rows: 960, still short; then 32 + 32 again.
    g.again([256, 256, 0, 0, 128, 128, 0, 0, 64, 64, 0, 0, 32, 32, 0, 0]); g.press('ArrowLeft');
    assert.equal(g.$('score').textContent, '960'); assert.ok(!g.got().includes('first-thousand'), '960');
    // Right and left again until the small tiles bring the last 40; the message comes at that move alone.
    let seen = 0;
    for (let i = 0; i < 400 && seen < 1000; i++) {
        const before = seen || 960; g.press(['ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown'][i % 4]);
        seen = Number(g.$('score').textContent.replace(/\D/g, ''));
        assert.equal(g.got().includes('first-thousand'), before < 1000 && seen >= 1000, `${before} → ${seen}`);
    }
    assert.ok(seen >= 1000);
});

test('2048: the corner counts when the round is over: 256 or more, the biggest, in one of the four corners', () => {
    const g = merge(), put = (v: number, at: number, more: number[] = []) => { const b = row(...more); b[at] = v; return b; };
    const end = (b: number[]) => { g.again(b); assert.deepEqual(g.got(), []); g.$('stop').onclick!(); return g.got(); };
    for (const corner of [0, 3, 12, 15]) assert.deepEqual(end(put(256, corner)), ['keep-corner', 'end'], `corner ${corner}, said before the round ends`);
    for (const [why, b] of [['too small', put(128, 0)], ['on an edge', put(256, 1)], ['in the middle', put(512, 5)], ['a bigger one elsewhere', put(512, 6, [256])]] as const) assert.deepEqual(end(b), ['end'], why);
    // No move left: the round ends by itself half a second later.
    g.again([512, 4, 8, 16, 4, 8, 16, 32, 8, 16, 32, 64, 0, 4, 64, 128]);
    g.press('ArrowLeft'); assert.deepEqual(g.got(), [], 'the board is full, the round is not over yet');
    g.wait(499); assert.deepEqual(g.got(), []); g.wait(1); assert.deepEqual(g.got(), ['keep-corner', 'end']);
});

/** Answers the sum on screen: right, or with a wrong button. */
function maths() {
    const g = open('mental-math');
    g.start(); g.got();
    let seed = 7; g.luck(() => (seed = (seed * 16807) % 2147483647) / 2147483647);
    const answer = (right = true) => {
        const [a, op, b] = g.$('sum').textContent.split(' '), x = Number(a), y = Number(b);
        const sum = String(op === '+' ? x + y : op === '−' ? x - y : op === '×' ? x * y : x / y);
        const hit = g.$('answers').children.find((c) => (String(c.textContent) === sum) === right)!;
        assert.ok(hit, g.$('sum').textContent);
        hit.onclick!(); g.wait(right ? 160 : 900);
        return g.got();
    };
    return { ...g, answer, many: (n: number) => Array.from({ length: n }, () => answer()).flat() };
}

test('mental maths: ×2 at the third in a row, five in a row at the fifth, ×5 at the twelfth, twenty right at the twentieth', () => {
    const g = maths(), when: Record<string, number> = {};
    for (let n = 1; n <= 25; n++) for (const id of g.answer()) when[id] = n;
    assert.deepEqual(when, { 'times-two': 3, 'five-in-a-row': 5, 'times-five': 12, 'twenty-right': 20 });
    assert.equal(g.$('combo').textContent, '×5');
});

test('mental maths: a miss starts the row again, but the twenty right answers of a round need not be in a row', () => {
    const g = maths();
    assert.deepEqual(g.many(2), []); assert.deepEqual(g.answer(false), []);
    assert.deepEqual(g.many(2), [], 'two and two is not three in a row'); assert.deepEqual(g.answer(), ['times-two']);
    assert.deepEqual(g.many(1), []); g.answer(false); assert.deepEqual(g.many(4), ['times-two']); g.answer(false);
    // 10 right so far; ten more, broken once: never twelve in a row.
    assert.deepEqual(g.many(5), ['times-two', 'five-in-a-row']); g.answer(false);
    assert.deepEqual(g.many(4), ['times-two']); assert.deepEqual(g.many(1), ['five-in-a-row', 'twenty-right']);
});

test('mental maths: no mistakes and thirty clean are said when the 60 seconds are over, not before', () => {
    const rest = (g: ReturnType<typeof maths>) => { g.wait(60_000); return g.got(); };
    let g = maths(); g.many(9); assert.deepEqual(rest(g), ['end'], 'nine right is one short');
    g.start(); g.got(); assert.ok(!g.many(10).includes('no-mistakes'), 'the clock still runs'); assert.deepEqual(rest(g), ['no-mistakes', 'end']);
    g.start(); g.got(); g.many(29); assert.deepEqual(rest(g), ['no-mistakes', 'end'], 'twenty-nine is one short');
    g.start(); g.got(); assert.ok(!g.many(30).includes('thirty-clean')); assert.deepEqual(rest(g), ['no-mistakes', 'thirty-clean', 'end']);
    g = maths(); g.many(15); g.answer(false); g.many(20); assert.deepEqual(rest(g), ['end'], 'thirty-five right with one miss');
});

test('mental maths for two: the duo has its own rules, and the SDK is told, so nothing can be earned', () => {
    const g = open('mental-math'), say = () => { (g.win.G9K as { achieve(id: string): void }).achieve('times-two'); return g.got(); };
    g.two(true); g.start(); assert.deepEqual(say(), []);
    g.two(false); assert.deepEqual(say(), ['times-two']);
    assert.doesNotMatch(read('public/g/mental-math-duo.js'), /achieve/);
});

// ─── What the rules forbid ───────────────────────────────────────────────────
test('no XP, no gift, no rank, no countdown; every id a game says is in its set', () => {
    for (const f of readdirSync('src/components/achievements')) assert.doesNotMatch(read(`src/components/achievements/${f}`), /\bxp\b|reward|leaderboard|setInterval|percentile/i, f);
    const said = (f: string) => [...read(`public/g/${f}.js`).matchAll(/earned\('([a-z0-9-]+)'\)/g)].map((m) => m[1]);
    const ids = (game: string) => fileOf(game).achievements.map((a) => a.id).sort();
    assert.deepEqual([...said('merge-2048'), ...[128, 512, 1024, 2048].map((n) => `tile-${n}`)].sort(), ids(MERGE));
    assert.match(read('public/g/merge-2048.js'), /TILES = \[128, 512, 1024, 2048\]/);
    assert.deepEqual(said('mental-math').sort(), ids(MATH));
    assert.match(read('src/app/api/player/achievements/route.ts'), /resolveWriter\(request, null\)/);
});
