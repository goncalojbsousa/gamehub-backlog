// Bản lưu toàn cục, ba điểm bổ sung (docs/nghiep-vu/100 §1, §5): one question when two machines went apart and the older
// copy is clearly further; a challenge and the daily card start a new round; "Đang chơi dở". The real g9k.js in a pretend frame.
import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { IDBFactory } from 'fake-indexeddb';
import { freshReason } from '../../src/components/play/use-play-session';
import { setIndexedDBFactory } from '../../src/lib/player/db';
import { parseSdkMessage } from '../../src/lib/player/playSession';
import type { ActiveIdentity } from '../../src/lib/player/types';
import { readSave, unfinishedGames } from '../../src/lib/saves/device';
import { createSaveLink, type LinkOptions, type SaveSide } from '../../src/lib/saves/link';
import { labelOf, mergeSave, wentApart, type GameSave, type SaveCopy } from '../../src/lib/saves/rules';

const SDK = readFileSync('public/g/g9k.js', 'utf8');
const ME = '98000000-0000-4000-8000-000000000001', G = 'g9k-demo';
const ACCOUNT: ActiveIdentity = { kind: 'account', playerId: ME, userId: ME, ephemeral: false };
const timer = globalThis.setTimeout;
globalThis.setTimeout = ((f: () => void, ms?: number) => { const t = timer(f, ms); if ((ms ?? 0) >= 2000) t.unref(); return t; }) as typeof setTimeout;
const tick = (ms = 0) => new Promise((r) => setTimeout(r, ms));
const until = async (ok: () => boolean | Promise<boolean>) => { for (let i = 0; i < 200; i++) { if (await ok()) return; await tick(5); } assert.fail('waited too long'); };

/** The account, keeping copies by the rule of rules.ts as the database does. */
function account() {
    const kept = new Map<string, GameSave>();
    const a = { kept, online: true, fetch: (async (url: string, init?: RequestInit) => {
        if (!a.online) throw new Error('offline');
        if (init?.method !== 'POST') {
            const game = new URL(url, 'http://x').searchParams.get('game');
            return Response.json(game ? { save: kept.get(game) ?? null } : { saves: [...kept].map(([g, s]) => ({ ...labelOf(s.state), game: g, rev: s.rev, at: s.savedAt })) });
        }
        const b = JSON.parse(String(init.body));
        const { save } = mergeSave(kept.get(b.gameSlug) ?? null, b, b.base, b.keep);
        kept.set(b.gameSlug, save);
        return Response.json({ save });
    }) as unknown as typeof fetch };
    return a;
}
type State = Record<string, any>;
/** The game's frame with the real SDK on one browser (`idb`). */
function openGame(idb: IDBFactory, server = account(), options: LinkOptions = {}) {
    setIndexedDBFactory(idb);
    const listeners: Record<string, ((e: unknown) => void)[]> = {}, sent: State[] = [], parent: State = {};
    const link = createSaveLink(G, async () => ACCOUNT, (reply) => win.dispatch({ source: parent, data: reply }), { fetchImpl: server.fetch, waitMs: 60, ...options });
    parent.postMessage = (data: State) => {
        sent.push(data);
        const msg = parseSdkMessage(JSON.parse(JSON.stringify(data)), 'http://g', ['http://g']);
        if (msg?.type === 'load') win.dispatch({ source: parent, data: { type: 'g9k:loaded', wait: true } }); // as use-play-session.ts
        if (msg && (msg.type === 'load' || msg.type === 'save' || msg.type === 'restore')) void link.handle(msg);
    };
    const win: any = {
        dispatch: (e: unknown) => (listeners.message ?? []).forEach((f) => f(e)),
        addEventListener: (type: string, f: (e: unknown) => void) => (listeners[type] ??= []).push(f),
        location: { pathname: '/g/demo/index.html', origin: 'http://g', ancestorOrigins: ['http://g'] },
        localStorage: { getItem: () => null, setItem: () => undefined, removeItem: () => undefined }, console: { warn: () => undefined }, parent,
    };
    win.window = win;
    vm.runInNewContext(SDK, Object.assign(win, { document: { currentScript: null, referrer: '', hidden: false, addEventListener: () => undefined }, setTimeout, clearTimeout, URL, TextEncoder, Promise }));
    const plain = async (p: Promise<any>) => { const v = await p; return v === null ? null : JSON.parse(JSON.stringify(v)); };
    return { load: (o: object = far) => plain(win.G9K.load(o)), save: win.G9K.save as (s: unknown, o?: object) => boolean, restore: () => plain(win.G9K.restore()), sent, link, server };
}
const far = { progress: (s: State) => s.level, show: (s: State) => ({ level: s.level, score: s.score, done: s.level === 0 }), round: ['board'] };
const row = (idb: IDBFactory) => { setIndexedDBFactory(idb); return readSave(ME, G); };
const saved = (idb: IDBFactory, level: number) => until(async () => (await row(idb))?.progress === level);

beforeEach(() => setIndexedDBFactory(new IDBFactory()));

/** The laptop went far without a network, then the phone (which never saw that) was played: the laptop's copy arrives last. */
async function apart(laptopLevel: number, phoneLevel: number) {
    const server = account(), laptop = new IDBFactory(), phone = new IDBFactory();
    const a = openGame(laptop, server); await a.load(); server.online = false; a.save({ level: laptopLevel }); await saved(laptop, laptopLevel);
    await tick(5);
    server.online = true;
    const b = openGame(phone, server); await b.load(); b.save({ level: phoneLevel }); await saved(phone, phoneLevel); await b.link.leave();
    return { server, laptop, phone };
}

test('the older copy is clearly further: asked once, with the right side called "this machine"; either answer stands for good', async () => {
    for (const from of ['laptop', 'phone'] as const) for (const pick of ['here', 'there'] as const) {
        const w = await apart(9, 2), asked: [SaveSide, SaveSide][] = [];
        const ask = async (a: SaveSide, b: SaveSide) => (asked.push([a, b]), pick);
        // The laptop's copy reaches the account when that machine is opened; on the phone's turn it has been sent already.
        if (from === 'phone') { const l = openGame(w.laptop, w.server); await l.load(); await l.link.leave(); }
        const g = openGame(w[from], w.server, { ask }), here = from === 'laptop' ? 9 : 2, there = from === 'laptop' ? 2 : 9;
        const want = pick === 'here' ? here : there;
        assert.deepEqual(await g.load(), { level: want }, `${from} ${pick}`);
        assert.deepEqual(asked.map((q) => q.map((s) => s.level)), [[here, there]]);
        await g.link.leave();
        assert.equal(labelOf(w.server.kept.get(G)!.state).level, want);
        assert.equal(labelOf(w.server.kept.get(G)!.previous!.state).level, want === here ? there : here, 'the other one can still be brought back');
        for (const m of [w.laptop, w.phone]) assert.deepEqual(await openGame(m, w.server, { ask }).load(), { level: want });
        assert.equal(asked.length, 1, 'neither machine asks again');
    }
});

test('no question when the newer copy is as far, when the lead is small, after a restart, or on a machine that took no part', async () => {
    const never = async () => assert.fail('asked');
    for (const [l, p, want] of [[3, 5, 5], [21, 20, 21]]) { const w = await apart(l, p); assert.deepEqual(await openGame(w.laptop, w.server, { ask: never }).load(), { level: want }); }
    const w = await apart(9, 2); const l = openGame(w.laptop, w.server); await l.load(); await l.link.leave();
    assert.deepEqual(await openGame(new IDBFactory(), w.server, { ask: never }).load(), { level: 9 });
    const idb = new IDBFactory(), g = openGame(idb); await g.load(); g.save({ level: 9 }); await saved(idb, 9); g.save({ level: 1 }, { restart: true }); await saved(idb, 1); await g.link.leave();
    assert.deepEqual(await openGame(idb, g.server, { ask: never }).load(), { level: 1 });
    const c = (rev: string, progress: number | null, savedAt: string): SaveCopy => ({ rev, state: '{}', progress, savedAt });
    assert.equal(wentApart({ ...c('a', null, '2026-01-01T00:00:00Z'), previous: c('b', null, '2026-01-02T00:00:00Z') }, 'a'), null, 'a game that does not say how far');
});

test('while the player is choosing the game keeps waiting, past the 6 seconds it gives a silent page', async () => {
    const w = await apart(9, 2); let choose = (_: 'here' | 'there') => undefined as void;
    const g = openGame(w.laptop, w.server, { ask: () => new Promise((r) => (choose = r)) });
    const p = g.load(); let answered = false; void p.then(() => (answered = true));
    await new Promise((r) => timer(r, 6_500)); assert.equal(answered, false); // the test's own setTimeout lets go of waits this long
    choose('there'); assert.deepEqual(await p, { level: 2 });
});

test('a challenge or the daily card: a new round, lasting progress counts, the unfinished round waits', async () => {
    assert.equal(freshReason('?c=abcd1234'), 'challenge'); assert.equal(freshReason('?daily=1'), 'daily');
    for (const q of ['', '?c=x', '?daily=0', '?plan=1']) assert.equal(freshReason(q), null, q);
    const idb = new IDBFactory(), server = account(), a = openGame(idb, server);
    await a.load(); a.save({ level: 3, board: [2, 4] }); await saved(idb, 3);
    const b = openGame(idb, server, { fresh: true, ask: async () => assert.fail('not on such a visit') });
    assert.deepEqual(await b.load(), { level: 3 });
    assert.deepEqual(b.sent.map((m) => m.type), ['g9k:load', 'g9k:round_kept']);
    b.save({ level: 4, board: [8] }); await saved(idb, 4);
    assert.deepEqual(await openGame(idb, server).load(), { level: 4, board: [2, 4] });
    // Starting over on such a visit is starting over.
    const c = openGame(idb, server, { fresh: true }); await c.load(); c.save({ level: 1, board: [2] }, { restart: true }); await saved(idb, 1);
    assert.deepEqual(await openGame(idb, server).load(), { level: 1, board: [2] });
});

test('a first visit by a challenge is kept like any other', async () => {
    const idb = new IDBFactory(), a = openGame(idb, account(), { fresh: true });
    assert.equal(await a.load(), null); a.save({ level: 1, board: [2] }); await saved(idb, 1);
    assert.deepEqual(await openGame(idb).load(), { level: 1, board: [2] });
});

test('the label is whole numbers only, and the game never sees it', async () => {
    assert.deepEqual(labelOf('{"g9k":{"level":4,"score":12.7,"done":true},"x":1}'), { level: 4, score: 12, done: true });
    for (const s of ['[1]', 'null', '"a"', '{"g9k":"<b>"}', '{"g9k":{"level":"4","score":-1}}']) assert.deepEqual(labelOf(s), { level: null, score: null, done: false }, s);
    const idb = new IDBFactory(), a = openGame(idb); await a.load(); a.save({ level: 5, score: 70 }); await saved(idb, 5);
    assert.deepEqual(labelOf((await row(idb))!.state), { level: 5, score: 70, done: false });
    assert.deepEqual(await openGame(idb).load(), { level: 5, score: 70 });
});

test('"Đang chơi dở": this device and the account together, newest first, without what is done', async () => {
    const idb = new IDBFactory(), a = openGame(idb); await a.load(); a.server.online = false; a.save({ level: 5, score: 70 }); await saved(idb, 5);
    const s = (level: number, savedAt: string): GameSave => ({ rev: crypto.randomUUID(), state: `{"g9k":{"level":${level},"done":${level === 0}}}`, progress: level, savedAt, previous: null });
    a.server.kept.set(G, s(1, '2026-01-01T00:00:00Z')).set('g9k-old', s(3, '2026-01-02T00:00:00Z')).set('g9k-none', s(0, '2026-01-03T00:00:00Z'));
    a.server.online = true;
    const list = await unfinishedGames(ACCOUNT, { fetchImpl: a.server.fetch });
    assert.deepEqual(list.map((g) => [g.game, g.level, g.score]), [[G, 5, 70], ['g9k-old', 3, null]]);
    a.server.online = false;
    assert.deepEqual((await unfinishedGames(ACCOUNT, { fetchImpl: a.server.fetch })).map((g) => g.game), [G]);
});

test('the three model games: without the round keys they open on a new round and keep what lasts', () => {
    const require = createRequire(import.meta.url), without = (s: State, keys: string[]) => Object.fromEntries(Object.entries(JSON.parse(JSON.stringify(s))).filter(([k]) => !keys.includes(k)));
    const L = require('../../public/g/molecule-lab/core.js'), P = require('../../public/g/pond-drop/core.js'), R = require('../../public/g/river-detective/core.js');
    const l = L.fresh(); L.build(l, 'H2O'); L.finishTask(l); l.sessions = 2; l.pages = 3; l.total = 50; l.samples = 50;
    const l2 = L.load(JSON.stringify(without(l, L.SESSION)));
    assert.deepEqual([l2.sessions, l2.pages, l2.book.H2O, l2.stars, l2.samples, l2.built.H2O], [2, 3, 1, 0, 0, 0]);
    assert.deepEqual([L.label(l), L.label(L.fresh()).done], [{ level: 3, score: l.stars, done: false }, true]);
    const p = P.fresh(); p.drops = 4; p.total = 900; p.bio = 900; p.n.bacteria = 30; p.task = 2;
    const p2 = P.load(JSON.stringify(without(p, P.DROP)));
    assert.deepEqual([p2.drops, p2.bio, p2.n.bacteria, p2.stars], [4, 0, 1, 0]);
    assert.deepEqual([P.label(p).level, P.label(p).done, P.label(P.fresh()).done], [5, false, true]);
    // Each round key is one the game really has, so a renamed field cannot slip through.
    for (const k of L.SESSION.filter((x: string) => x !== 'at')) assert.ok(k in l, k);
    for (const k of P.DROP.filter((x: string) => x !== 'at')) assert.ok(k in p, k);
    assert.deepEqual(R.label({ stars: { kg: [3, 2] }, now: null }), { level: 3, done: false });
    assert.equal(R.label({ stars: {}, now: null }).done, true); assert.equal(R.label({ stars: {}, now: {} }).done, false);
});

test('light-city, earth-pin, music-hall, english-hunt: what is set aside, and the line of "Đang chơi dở"', () => {
    const require = createRequire(import.meta.url), copy = (s: State) => JSON.parse(JSON.stringify(s)), page = (g: string) => readFileSync(`public/g/${g}/game.js`, 'utf8');
    const L = require('../../public/g/light-city/core.js'), E = require('../../public/g/earth-pin/core.js'), M = require('../../public/g/music-hall/core.js'), H = require('../../public/g/english-hunt/core.js');
    const songs: string[] = require('../../public/g/music-hall/songs.js').STAGES.map((s: State) => s.id);
    // Two cities lit, the third being built: a challenge takes the building away and leaves the stars.
    const l = L.read({ stars: [3, 2], plays: 4, now: 'city', city: L.pack(L.solve(L.LEVELS[2])) });
    assert.ok(l.city, 'the city can be built again'); assert.deepEqual(L.label(l), { level: 3, score: 5, done: false });
    for (const k of L.ROUND) assert.ok(k in l, k);
    const l2 = copy(l); for (const k of L.ROUND) delete l2[k];
    assert.deepEqual([L.read(l2).now, L.read(l2).city, L.read(l2).run, L.reached(L.read(l2))], [null, null, null, 5]);
    assert.equal(L.label(L.read(null)).done, true); assert.equal(L.label({ stars: Array(L.LEVELS.length).fill(1) }).done, true); assert.equal(L.label({ now: 'city', city: l.city }).done, false);
    const trip = E.clean(null), id = require('../../public/g/earth-pin/places.js').JOURNEYS[0].id;
    assert.equal(E.label(trip).done, true); trip.stars[id] = 2; assert.deepEqual(E.label(trip), { level: 2, score: 2, done: false });
    const first = E.clean(null); first.now = { kind: 'journey', id, clues: 1, seen: false, pins: [[10, 100, 1]] }; assert.ok(E.resume(first.now, 1)); assert.deepEqual(E.label(first), { level: 1, score: 0, done: false });
    first.now = { kind: 'day', day: 1, clues: 1, seen: false, pins: [[10, 100, 1]] }; assert.equal(E.label(first).done, true, 'the five of a day long gone cannot be gone on with');
    assert.deepEqual(M.label({ stars: { [songs[0] + 1]: 2, [songs[1] + 0]: 0 } }, songs), { level: 3, score: 2, done: false }); assert.equal(M.label(null, songs).done, true);
    assert.deepEqual(H.label({ stars: { kitchen: [2, 1, 0] } }), { level: 3, score: 3, done: false }); assert.equal(H.label(null).done, true);
    assert.match(page('light-city'), /round: LightCore\.ROUND, show: LightCore\.label/); assert.match(page('earth-pin'), /round: \['now'\], show: EarthCore\.label/); assert.match(page('music-hall'), /show: function/); assert.match(page('english-hunt'), /show: HuntCore\.label/);
});

test('orbit-launch: the flight being aimed is set aside, the stars stay, and the line says the next mission', () => {
    const O = createRequire(import.meta.url)('../../public/g/orbit-launch/core.js'), levels: State[] = createRequire(import.meta.url)('../../public/g/orbit-launch/levels.js');
    const best = Object.fromEntries(levels.slice(0, 2).map((l, i) => [l.id, { used: 20, stars: 3 - i }])), k = { v: 1, best, record: 9, now: { n: 2, deg: 40, power: 50 } };
    assert.ok(O.check(k).now); assert.deepEqual(O.label(k), { level: 3, score: 5, done: false }, 'the stars in hand, not the record');
    const { now: _, ...rest } = k; assert.deepEqual([O.check(rest).now, Object.keys(O.check(rest).best).length], [null, 2]);
    assert.equal(O.label(null).done, true); assert.equal(O.label({ v: 1, now: { n: 0, deg: 40, power: 50 } }).done, false, 'a first flight not landed yet');
    assert.deepEqual(O.label({ v: 1, best: Object.fromEntries(levels.map((l) => [l.id, { used: 20, stars: 1 }])) }), { level: levels.length, score: levels.length, done: true });
});

test('two saves within a second: the later one goes when that second is over, not a second after itself', async () => {
    const g = openGame(new IDBFactory()); await g.load();
    const times = () => g.sent.filter((m) => m.type === 'g9k:save').length;
    g.save({ level: 1 }); const at = Date.now(); assert.equal(times(), 1);
    await tick(700); g.save({ level: 2 }); assert.equal(times(), 1);
    await until(() => times() === 2);
    assert.ok(Date.now() - at < 1_400, `${Date.now() - at} ms`);
});
