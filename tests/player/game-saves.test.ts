// Bản lưu toàn cục (docs/nghiep-vu/100-ban-luu-toan-cuc.md): the real g9k.js in a pretend frame, the page's own parser
// and link, IndexedDB, and an account shared by two machines that keeps copies by the rule of rules.ts.
import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import vm from 'node:vm';
import { IDBFactory } from 'fake-indexeddb';
import { setIndexedDBFactory } from '../../src/lib/player/db';
import { commitLink, getOrCreateGuest, signOutDevice } from '../../src/lib/player/identity';
import { parseSdkMessage } from '../../src/lib/player/playSession';
import { keepSave, openSave, pushAll, pushSave, readSave } from '../../src/lib/saves/device';
import { createSaveLink } from '../../src/lib/saves/link';
import { answerSaves } from '../../src/lib/studio/preview';
import { MAX_SAVE_BYTES, goodState, mergeSave, type GameSave } from '../../src/lib/saves/rules';
import type { ActiveIdentity } from '../../src/lib/player/types';

const SDK = readFileSync('public/g/g9k.js', 'utf8');
const ME = '98000000-0000-4000-8000-000000000001';
const ACCOUNT: ActiveIdentity = { kind: 'account', playerId: ME, userId: ME, ephemeral: false };
// The SDK's and the page's long timers must not hold the test run open.
const timer = globalThis.setTimeout;
globalThis.setTimeout = ((f: () => void, ms?: number) => { const t = timer(f, ms); if ((ms ?? 0) >= 2000) t.unref(); return t; }) as typeof setTimeout;
const tick = (ms = 0) => new Promise((r) => setTimeout(r, ms));
const until = async (ok: () => boolean | Promise<boolean>) => { for (let i = 0; i < 200; i++) { if (await ok()) return; await tick(5); } assert.fail('waited too long'); };

/** One browser: its own IndexedDB and the game's localStorage. Only one is "in use" at a time. */
function machine() { return { idb: new IDBFactory(), storage: new Map<string, string>() }; }
type Machine = ReturnType<typeof machine>;
const use = (m: Machine) => setIndexedDBFactory(m.idb);

/** The account's side: POST and GET of /api/player/saves, or no network. */
function account() {
    const kept = new Map<string, GameSave>(), posts: Record<string, unknown>[] = [];
    const a = { kept, posts, online: true, fetch: (async (url: string, init?: RequestInit) => {
        if (!a.online) throw new Error('offline');
        if (init?.method !== 'POST') return Response.json({ save: kept.get(new URL(url, 'http://x').searchParams.get('game')!) ?? null });
        const b = JSON.parse(String(init.body)); posts.push(b);
        const { save } = mergeSave(kept.get(b.gameSlug) ?? null, b, b.base, b.keep);
        kept.set(b.gameSlug, save);
        return Response.json({ save });
    }) as unknown as typeof fetch };
    return a;
}

interface Sdk { load(o?: object): Promise<any>; save(s: unknown, o?: object): boolean; restore(): Promise<any>; canRestore(): boolean }
/** The game's frame with the real SDK. `who` undefined: opened on its own, no page around it. */
function openGame(m: Machine, who?: ActiveIdentity, server = account(), game = 'g9k-demo', sender?: (win: unknown) => unknown) {
    use(m);
    const listeners: Record<string, ((e: unknown) => void)[]> = {}, sent: any[] = [], warned: string[] = [];
    const parent = {} as Record<string, unknown>;
    const link = who && createSaveLink(game, async () => who, (reply) => win.dispatch('message', { source: sender ? sender(win) : parent, data: reply }), { fetchImpl: server.fetch, waitMs: 60 });
    parent.postMessage = (data: unknown) => {
        const msg = parseSdkMessage(JSON.parse(JSON.stringify(data)), 'http://g', ['http://g']);
        sent.push(data);
        if (msg && (msg.type === 'load' || msg.type === 'save' || msg.type === 'restore')) {
            if (msg.type === 'load') win.dispatch('message', { source: parent, data: { type: 'g9k:loaded', wait: true } });
            void link!.handle(msg);
        }
    };
    const win: any = {
        dispatch: (type: string, e: unknown) => (listeners[type] ?? []).forEach((f) => f(e)),
        addEventListener: (type: string, f: (e: unknown) => void) => (listeners[type] ??= []).push(f),
        location: { pathname: '/g/demo/index.html', origin: 'http://g', ancestorOrigins: ['http://g'] },
        localStorage: { getItem: (k: string) => m.storage.get(k) ?? null, setItem: (k: string, v: string) => void m.storage.set(k, v), removeItem: (k: string) => void m.storage.delete(k) },
        console: { warn: (t: string) => warned.push(t) },
    };
    win.window = win; win.parent = who ? parent : win;
    const doc = { currentScript: null, referrer: '', hidden: false, addEventListener: () => undefined };
    vm.runInNewContext(SDK, Object.assign(win, { document: doc, setTimeout, clearTimeout, URL, TextEncoder, Promise }));
    const plain = async (p: Promise<any>) => { const v = await p; return v === null ? null : JSON.parse(JSON.stringify(v)); };
    const G: Sdk = win.G9K;
    return { load: (o?: object) => plain(G.load(o)), save: G.save, restore: () => plain(G.restore()), canRestore: G.canRestore, sent, warned, doc, link: link!, server };
}
const guest = async (m: Machine): Promise<ActiveIdentity> => { use(m); const g = await getOrCreateGuest(); return { kind: 'guest', playerId: g.playerId, secret: g.secret, registered: false, ephemeral: false }; };
const far = { progress: (s: { level: number }) => s.level };
const row = (m: Machine, id = ME) => { use(m); return readSave(id, 'g9k-demo'); };

beforeEach(() => setIndexedDBFactory(new IDBFactory()));

test('a guest comes back to the same level, on this device only', async () => {
    const m = machine(), who = await guest(m), a = openGame(m, who);
    assert.equal(await a.load(far), null);
    assert.equal(a.save({ level: 4, coins: 120 }), true);
    await until(async () => (await row(m, who.playerId))?.progress === 4);
    const b = openGame(m, who, a.server);
    assert.deepEqual(await b.load(far), { level: 4, coins: 120 });
    assert.deepEqual(a.server.posts, [], 'nothing of a guest goes to the account API');
    assert.equal([...m.storage.keys()].length, 0, 'the page keeps it, not the game');
});

test('32 KB is the limit, in the SDK and again on the page; data that is not JSON is refused', async () => {
    const m = machine(), a = openGame(m, await guest(m));
    assert.equal(a.save({ level: 1 }), false, 'before load() has answered');
    await a.load();
    assert.equal(a.save('x'.repeat(MAX_SAVE_BYTES - 2)), true);
    assert.equal(a.save('x'.repeat(MAX_SAVE_BYTES - 1)), false);
    assert.equal(a.save('ạ'.repeat(11_000)), false, 'bytes, not letters');
    assert.equal(a.save(undefined), false);
    assert.match(a.warned.join(' '), /32 KB/);
    const post = (state: unknown) => parseSdkMessage({ type: 'g9k:save', state }, 'http://g', ['http://g']);
    assert.equal(post(JSON.stringify('x'.repeat(MAX_SAVE_BYTES))), null);
    assert.equal(post('{oops'), null);
    assert.equal(post({ level: 1 }), null);
    assert.equal(parseSdkMessage({ type: 'g9k:save', state: '1' }, 'http://evil', ['http://g']), null, 'another origin');
    assert.ok(goodState('{"a":1}'));
});

test('the old localStorage is taken in once, and stays where it was', async () => {
    const m = machine(), who = await guest(m); m.storage.set('old-key', '{"level":7,"at":1700000000000}');
    const a = openGame(m, who);
    assert.equal((await a.load({ old: 'old-key', ...far })).level, 7);
    assert.equal(m.storage.get('old-key'), '{"level":7,"at":1700000000000}');
    a.save({ level: 8 }); await until(async () => (await row(m, who.playerId))?.progress === 8);
    const b = openGame(m, who); assert.equal((await b.load({ old: 'old-key', ...far })).level, 8);
    assert.equal(b.sent[0].old, null, 'not sent a second time');
    // Kept in a cookie or many keys: the game hands it over with a function, also once.
    const n = machine(), id = await guest(n); let asked = 0; const old = () => { asked++; return { level: 3 }; };
    assert.equal((await openGame(n, id).load({ old, ...far })).level, 3); assert.equal((await openGame(n, id).load({ old, ...far })).level, 3); assert.equal(asked, 1);
    assert.equal((await openGame(machine()).load({ old })).level, 3, 'also outside Game9K');
    // The next person on this browser does not get it.
    const c = openGame(m, { ...ACCOUNT, playerId: '98000000-0000-4000-8000-00000000000c' }); assert.equal(await c.load({ old: 'old-key', ...far }), null);
});

test('old progress on a laptop meets a phone that is further, or not as far', async () => {
    for (const [phone, laptop, want] of [[9, 5, 9], [3, 5, 5]]) {
        const server = account(), p = openGame(machine(), ACCOUNT, server);
        await p.load(far); p.save({ level: phone }); await until(async () => Boolean(await readSave(ME, 'g9k-demo'))); await p.link.leave();
        const m = machine(); m.storage.set('k', JSON.stringify({ level: laptop, at: Date.now() + 1e6 }));
        const l = openGame(m, ACCOUNT, server); assert.equal((await l.load({ old: 'k', ...far })).level, want);
        assert.equal(JSON.parse(server.kept.get('g9k-demo')!.state).level, want);
        assert.equal(JSON.parse(server.kept.get('g9k-demo')!.previous!.state).level, want === phone ? laptop : phone, 'the other one is kept behind');
        assert.equal(l.canRestore(), true);
    }
});

test('two machines of one account: the second opens where the first stopped', async () => {
    const server = account(), phone = machine(), laptop = machine();
    const a = openGame(phone, ACCOUNT, server); await a.load(far); a.save({ level: 2 }); await until(async () => (await row(phone))?.progress === 2); await a.link.leave();
    const b = openGame(laptop, ACCOUNT, server); assert.equal((await b.load(far)).level, 2);
    b.save({ level: 3 }); await until(async () => (await row(laptop))?.progress === 3); await b.link.leave();
    const c = openGame(phone, ACCOUNT, server); assert.equal((await c.load(far)).level, 3);
    assert.equal(server.kept.get('g9k-demo')!.previous, null, 'one after the other is no conflict');
});

test('played apart without a network: the further copy stays, the other can be brought back', async () => {
    const server = account(), phone = machine(), laptop = machine();
    for (const m of [phone, laptop]) { const g = openGame(m, ACCOUNT, server); await g.load(far); if (m === phone) { g.save({ level: 1 }); await until(async () => (await row(m))?.progress === 1); await g.link.leave(); } }
    server.online = false;
    for (const [m, level] of [[phone, 6], [laptop, 4]] as const) { const g = openGame(m, ACCOUNT, server); await g.load(far); g.save({ level }); await until(async () => (await row(m))?.progress === level); await g.link.leave(); }
    server.online = true;
    use(phone); await pushAll(ACCOUNT, { fetchImpl: server.fetch });
    use(laptop); await pushAll(ACCOUNT, { fetchImpl: server.fetch });
    const b = openGame(laptop, ACCOUNT, server); assert.equal((await b.load(far)).level, 6);
    assert.deepEqual(await b.restore(), { level: 4 }); await until(() => server.kept.get('g9k-demo')!.progress === 4);
    assert.equal(server.kept.get('g9k-demo')!.previous!.progress, 6, 'swapped, not thrown away');
    assert.deepEqual(await b.restore(), { level: 6 });
});

test('a game that does not say how far: the newer save stays', () => {
    const at = (h: number) => new Date(Date.UTC(2026, 11, 23, h)).toISOString(), copy = (rev: string, h: number, progress: number | null = null) => ({ rev, state: `"${rev}"`, progress, savedAt: at(h) });
    const first = mergeSave(null, copy('a', 5), null).save;
    assert.equal(mergeSave(first, copy('b', 4), null).save.rev, 'a');
    assert.equal(mergeSave(first, copy('b', 6, 3), null).save.rev, 'b', 'one side silent: by time');
    assert.equal(mergeSave(first, copy('b', 6), null).save.previous?.rev, 'a');
    assert.equal(mergeSave(first, copy('b', 4), 'a').save.rev, 'b', 'it follows: a wrong clock changes nothing');
    assert.equal(mergeSave(mergeSave(first, copy('b', 4), null).save, copy('b', 4), null).save.previous?.rev, 'b', 'a retry changes nothing');
});

test('a slow account: the game starts from this device, and the later answer does not undo what was played', async () => {
    const server = account(), m = machine(); server.kept.set('g9k-demo', { rev: crypto.randomUUID(), state: '{"level":5}', progress: 5, savedAt: new Date().toISOString(), previous: null });
    const slow = { ...server, fetch: (async (...a: Parameters<typeof fetch>) => { await tick(150); return server.fetch(...a); }) as typeof fetch };
    const g = openGame(m, ACCOUNT, slow); assert.equal(await g.load(far), null, 'not a long wait');
    await until(async () => (await row(m))?.progress === 5);
    g.save({ level: 1 }); await until(async () => (await row(m))?.previous?.progress === 1); await g.link.leave();
    assert.equal(server.kept.get('g9k-demo')!.progress, 5); assert.equal((await openGame(m, ACCOUNT, server).load(far)).level, 5);
});

test('start over: less progress is allowed, and the old run can come back, here and on the account', async () => {
    const server = account(), m = machine(), g = openGame(m, ACCOUNT, server);
    await g.load(far); g.save({ level: 9 }); assert.equal(g.canRestore(), false); g.save({ level: 0 }, { restart: true }); g.save({ level: 1 });
    assert.equal(g.canRestore(), true); await tick(1100); await g.link.leave();
    assert.equal(server.kept.get('g9k-demo')!.progress, 1);
    const other = openGame(machine(), ACCOUNT, server); assert.equal((await other.load(far)).level, 1); assert.equal(server.kept.get('g9k-demo')!.previous!.progress, 9);
    use(m); assert.equal((await readSave(ME, 'g9k-demo'))!.previous!.progress, 9);
    assert.deepEqual(await openGame(m, ACCOUNT, server).load(far).then(() => readSave(ME, 'g9k-demo')).then((r) => r!.previous!.state), '{"level":9}');
});

test('a guest signs in: the saves join the account by the same rule, and leave with it', async () => {
    const m = machine(), who = await guest(m), server = account(), save = (id: string, game: string, n: number) => keepSave(id, game, { rev: crypto.randomUUID(), state: `{"level":${n}}`, progress: n, savedAt: new Date().toISOString() }, null);
    server.kept.set('g9k-demo', { rev: crypto.randomUUID(), state: '{"level":2}', progress: 2, savedAt: new Date().toISOString(), previous: null });
    server.kept.set('g9k-far', { rev: crypto.randomUUID(), state: '{"level":20}', progress: 20, savedAt: '2026-01-01T00:00:00.000Z', previous: null });
    for (const [game, n] of [['g9k-demo', 6], ['g9k-far', 3], ['g9k-new', 1]] as const) await save(who.playerId, game, n);
    await commitLink(who.playerId, { playerId: ME, userId: ME, linkedAt: new Date().toISOString() });
    assert.equal(await readSave(who.playerId, 'g9k-demo'), null);
    await pushAll(ACCOUNT, { fetchImpl: server.fetch });
    assert.deepEqual([...server.kept].map(([k, v]) => [k, v.progress, v.previous?.progress ?? null]), [['g9k-demo', 6, 2], ['g9k-far', 20, 3], ['g9k-new', 1, null]]);
    // A save the account has not got stays on sign-out; the others go.
    server.online = false; await save(ME, 'g9k-late', 1); await pushSave(ACCOUNT, 'g9k-late', { fetchImpl: server.fetch }); await signOutDevice();
    assert.equal(await readSave(ME, 'g9k-demo'), null); assert.ok(await readSave(ME, 'g9k-late'));
});

test('a page that cannot keep anything, and a game opened on its own: localStorage, under the old key', async () => {
    for (const who of [undefined, { kind: 'ephemeral', playerId: ME, ephemeral: true } as ActiveIdentity]) {
        const m = machine(), a = openGame(m, who); m.storage.set('old', '{"level":2}');
        assert.equal((await a.load({ old: 'old', ...far })).level, 2); a.save({ level: 3 }); assert.equal(m.storage.get('old'), '{"level":3}');
        a.save({ level: 0 }, { restart: true }); assert.deepEqual(await a.restore(), { level: 3 }); assert.equal(m.storage.get('old'), '{"level":3}');
    }
});

test('a save just inside the second goes when that second is over, not a second later', async () => {
    const m = machine(), a = openGame(m, await guest(m)), count = () => a.sent.filter((x) => x.type === 'g9k:save').length;
    await a.load(far); a.save({ level: 1 }); await tick(800); a.save({ level: 2 }); assert.equal(count(), 1);
    await tick(450); assert.equal(count(), 2);
});

test('WebKit names the frame itself as the sender of the page’s answer: it is taken; another window’s is not', async () => {
    const m = machine(), who = await guest(m), first = openGame(m, who); await first.load(far); first.save({ level: 5 }); await until(async () => (await row(m, who.playerId))?.progress === 5);
    const g = openGame(m, who, first.server, 'g9k-demo', (win) => vm.runInContext('window', win as vm.Context)), t = Date.now();
    const back = await Promise.race([g.load(far), tick(1000).then(() => 'waited')]);
    assert.deepEqual(back, { level: 5 }); assert.ok(Date.now() - t < 1000, 'at once, not after the wait');
    const stranger = openGame(m, who, first.server, 'g9k-demo', () => ({})); let said = false; void stranger.load(far).then(() => (said = true)); await tick(200); assert.equal(said, false);
});

test('the studio testers keep nothing and say so at once', () => {
    const said: unknown[] = [], source = { postMessage: (m: unknown) => said.push(m) } as unknown as Window;
    for (const data of [{ type: 'g9k:save' }, null, 'x', { type: 'g9k:load' }]) answerSaves({ data, source });
    assert.deepEqual(said, [{ type: 'g9k:loaded', kept: false, state: null, previous: false }]);
});

test('one game never reaches the save of another, whatever it sends', async () => {
    const m = machine(), a = openGame(m, ACCOUNT); await a.load(far); a.save({ level: 4 }); await until(async () => Boolean(await row(m)));
    const other = openGame(m, ACCOUNT, a.server, 'st-other'); assert.equal(await other.load({ ...far, game: 'g9k-demo', slug: 'g9k-demo' }), null);
    assert.ok(await openSave(ACCOUNT, 'g9k-demo', null, { fetchImpl: a.server.fetch }));
});

test('no ranking, score or public page reads a save', () => {
    const files = (dir: string): string[] => readdirSync(dir).flatMap((f) => { const p = path.join(dir, f); return statSync(p).isDirectory() ? files(p) : /\.tsx?$/.test(f) ? [p] : []; });
    const users = files('src').filter((f) => !f.startsWith('src/lib/saves/') && /playerGameSave|PlayerGameSave|save_player_game|lib\/saves/.test(readFileSync(f, 'utf8')));
    assert.deepEqual(users.sort(), ['src/app/api/player/saves/route.ts', 'src/components/play/use-play-session.ts',
        // The player's own questions and list (doc 100 §1, §5): labels only.
        'src/components/saves/brief.ts', 'src/components/saves/save-panel.tsx', 'src/components/saves/unfinished-games.tsx',
        'src/lib/chip-items/paint-store.ts', 'src/lib/player/carry.ts', 'src/lib/player/playSession.ts']);
});

test('the three model games: how far, start over, and a case put back move by move', () => {
    const load = createRequire(import.meta.url), L = load('../../public/g/molecule-lab/core.js'), P = load('../../public/g/pond-drop/core.js'), R = load('../../public/g/river-detective/core.js');
    const s = L.fresh(); s.sessions = 2; s.stars = 7; s.best = 30; s.pages = 5; s.known.fes = 1; assert.equal(L.reached(s), 207);
    const again = L.again(s); assert.deepEqual([again.best, again.known.fes, again.pages, again.sessions, L.reached(again)], [30, 1, 0, 0, 0]);
    assert.ok(L.MAX_STARS < 100 && P.MAX_STARS < 100, 'a finished session is always further than an open one');
    const d = P.fresh(); d.drops = 1; d.cysts = 9; d.best = 12; d.seen.algae = 1; const q = P.again(d); assert.deepEqual([P.reached(d), P.reached(q), q.cysts, q.best, q.seen.algae], [100, 0, 0, 12, 1]);
    const c = R.create(R.LEVELS.kg[2]), first = c.answer.path[0]; for (let i = 0; i < c.p.who.length; i++) if (first >> i & 1) R.toggle(c, i); R.row(c);
    const now = { type: 'kg', n: 2, log: c.log.map((x: number[]) => x[3]), hints: 1 }, back = R.resume(now);
    assert.deepEqual([back.far, back.side, back.cost, back.trips, back.hints], [c.far, c.side, c.cost, 1, 1]);
    for (const bad of [null, {}, { ...now, type: '__proto__' }, { ...now, n: 999 }, { ...now, log: [0] }, { ...now, log: [1e9] }]) assert.equal(R.resume(bad), null);
    for (const [g, state] of [['molecule-lab', L.fresh()], ['pond-drop', P.fresh()]] as const) assert.ok(JSON.stringify(state).length < 6000, g);
});
