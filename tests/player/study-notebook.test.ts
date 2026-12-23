// Chip gợi ý khi kẹt, chuẩn g9k-notes.json và Sổ tay học tập (docs/nghiep-vu/101-chip-goi-y-va-so-tay-hoc-tap.md).
import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { IDBFactory } from 'fake-indexeddb';
import { setIndexedDBFactory, inTx, getAllByPlayer } from '../../src/lib/player/db';
import { commitLink, getOrCreateGuest, resolveActiveIdentity, signOutDevice } from '../../src/lib/player/identity';
import { recordEvent } from '../../src/lib/player/record';
import { parseSdkMessage } from '../../src/lib/player/playSession';
import { syncEventSchema } from '../../src/lib/player/schema';
import { readFrameEvent } from '../../src/lib/playground/inspector';
import { keepNote, readNotebook } from '../../src/lib/learn/device';
import { gameNotes } from '../../src/lib/learn/catalog';
import { byGame, formulaParts, mergeBooks, splitKey } from '../../src/lib/learn/notes';
import { checkNotes, NOTE_LIMITS } from '../../src/lib/learn/standard';
import type { OutboxEvent } from '../../src/lib/player/types';

const read = (f: string) => readFileSync(f, 'utf8');
const LAB = 'g9k-molecule-lab';
const catalogues = readdirSync('src/data/learn').filter((f) => f.endsWith('.json'));

// ─── chip-coach.js ───────────────────────────────────────────────────────────
type El = { tag: string; className: string; text: string; children: El[]; parent: El | null; attrs: Record<string, string>; onclick?: () => void; [k: string]: unknown };
function el(tag: string): El {
    const n = {
        tag, className: '', text: '', children: [] as El[], parent: null as El | null, attrs: {} as Record<string, string>, style: {},
        classList: { add(c: string) { n.className += ' ' + c; } },
        setAttribute(k: string, v: string) { n.attrs[k] = v; },
        appendChild(c: El) { c.parent = n as unknown as El; n.children.push(c); return c; },
        remove() { if (n.parent) n.parent.children = n.parent.children.filter((c) => c !== (n as unknown as El)); n.parent = null; },
        set textContent(v: string) { n.text = v; },
        get textContent() { return n.text + n.children.map((c) => c.textContent as string).join(''); },
    };
    return n as unknown as El;
}
function coachPage(store = new Map<string, string>()) {
    const sent: string[] = [], body = el('body'), slot = el('div');
    const win: Record<string, unknown> = {
        document: { hidden: false, head: el('head'), body, createElement: el, createTextNode: (t: string) => { const n = el('#text'); n.text = t; return n; } },
        T: (vi: string) => vi, setInterval: () => 1, Date,
        localStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) },
        G9K: { learn: (id: string) => sent.push(id) },
    };
    win.window = win;
    vm.runInNewContext(read('public/g/chip-coach.js'), win);
    let quiet = false;
    const coach = (win.ChipCoach as (o: unknown) => Record<string, (...a: unknown[]) => unknown>)({ game: 'demo', notes: { a: { title: ['A', 'A'], text: ['Vì a', 'a'] }, b: { title: ['B', 'B'], text: ['Vì b', 'b'] } }, slot, quiet: () => quiet });
    return { coach, slot, sent, store, setQuiet: (q: boolean) => (quiet = q) };
}
const hint = (note: string) => ({ note, say: (n: number) => `${note}${n}` });

test('coach: silent at the first slip, speaks at the second of a kind or the third in a row, and keeps the note', () => {
    const { coach, slot, sent } = coachPage();
    assert.equal(coach.miss('x', hint('a')), false); assert.equal(slot.children.length, 0);
    assert.equal(coach.miss('x', hint('a')), true); assert.match(slot.textContent as string, /a0/);
    assert.deepEqual([...(coach.noted() as string[])], ['a']); assert.deepEqual(sent, ['a'], 'only the id leaves the game');
    coach.good(); assert.equal(slot.children.length, 0, 'done: Chip leaves');
    coach.step(11);
    assert.equal(coach.miss('x', hint('a')), false); assert.equal(coach.miss('y', hint('b')), false); assert.equal(coach.miss('z', hint('b')), true, 'three in a row');
});

test('coach: closed by hand it stays away; switched off it neither speaks nor waits, and remembers that', () => {
    const { coach, slot, store } = coachPage();
    coach.miss('x', hint('a')); coach.miss('x', hint('a'));
    const close = slot.children[0].children.at(-1)!; assert.equal(close.attrs['aria-label'], 'Đóng gợi ý'); close.onclick!();
    assert.equal(slot.children.length, 0); coach.step(60);
    coach.miss('x', hint('a')); assert.equal(coach.miss('x', hint('a')), false);
    const button = coach.toggle() as El; assert.match(button.textContent as string, /đang bật/); button.onclick!(); assert.match(button.textContent as string, /đang tắt/);
    const again = coachPage(store); again.coach.miss('y', hint('b')); assert.equal(again.coach.miss('y', hint('b')), false);
    again.coach.wait('y', 1, hint('b')); again.coach.step(5); assert.equal(again.slot.children.length, 0);
    assert.deepEqual([...(again.coach.noted() as string[])], ['a'], 'the notebook stays');
});

test('coach: waiting counts only while the game runs, any action cancels it, the bubble leaves by itself', () => {
    const p = coachPage();
    p.coach.wait('x', 10, hint('a')); p.setQuiet(true); p.coach.step(60); assert.equal(p.slot.children.length, 0, 'paused');
    p.setQuiet(false); p.coach.step(6); p.coach.still(); p.coach.step(20); assert.equal(p.slot.children.length, 0, 'cancelled');
    p.coach.wait('x', 10, hint('a')); p.coach.step(11); assert.equal(p.slot.children.length, 1); p.coach.step(26); assert.equal(p.slot.children.length, 0);
});

test('coach: no network, no clock on screen, no blame', () => {
    const js = read('public/g/chip-coach.js');
    assert.doesNotMatch(js, /\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|https?:\/\//);
    for (const f of ['public/g/chip-coach.js', 'public/g/molecule-lab/notes.js']) assert.doesNotMatch(read(f), /Chíp|sai rồi|kém|thua|wrong|failed/i, f);
});

// ─── The standard ────────────────────────────────────────────────────────────
const good = { id: 'vitamin-c', kind: 'found', title: { vi: 'Cam', en: 'Orange' }, text: { vi: 'Có vitamin C', en: 'Has vitamin C' } };
const codes = (notes: unknown) => checkNotes({ version: 1, notes }).errors.map((e) => e.code);

test('standard: accepts a right file, names every problem of a wrong one', () => {
    assert.deepEqual(checkNotes(JSON.stringify({ version: 1, notes: [good] })), { errors: [], notes: [good] });
    assert.deepEqual(checkNotes('{').errors, [{ code: 'json' }]);
    assert.deepEqual(checkNotes({ version: 2, notes: [good] }).errors, [{ code: 'version' }]);
    assert.deepEqual(codes([]), ['empty']);
    assert.deepEqual(codes(Array.from({ length: NOTE_LIMITS.notes + 1 }, (_, i) => ({ ...good, id: `n${i}` }))), ['many']);
    assert.deepEqual(codes([good, good]), ['twice']);
    assert.deepEqual(codes([{ ...good, id: 'Vitamin C' }]), ['id']);
    assert.deepEqual(codes([{ ...good, kind: 'x' }]), ['kind']);
    assert.deepEqual(checkNotes({ version: 1, notes: [{ ...good, text: { vi: 'Chỉ có tiếng Việt' } }] }).errors, [{ code: 'words', note: 'vitamin-c', field: 'text.en' }]);
    assert.deepEqual(codes([{ ...good, title: { vi: 'x'.repeat(81), en: 'x' } }]), ['long']);
    for (const bad of ['<b>x</b>', 'xem https://a.b', 'www.a.b']) assert.deepEqual(codes([{ ...good, title: { vi: bad, en: 'x' } }]), ['plain'], bad);
    assert.deepEqual(codes([{ ...good, html: 1 }]), ['field']);
    assert.deepEqual(codes([{ ...good, text: { vi: 'Về ung thư', en: 'x' } }]), ['illness']);
    for (const junk of [null, 3, 'x', []]) assert.ok(codes([junk]).length, String(junk));
});

test('standard: every approved file passes it, belongs to a real place, and own files match their games', () => {
    assert.ok(catalogues.includes(`${LAB}.json`));
    for (const f of catalogues) {
        const { errors } = checkNotes(read(`src/data/learn/${f}`));
        assert.deepEqual(errors, [], f);
        assert.doesNotMatch(read(`src/data/learn/${f}`), /Chíp|\bUFO\b/);
    }
    execFileSync(process.execPath, ['--import', 'tsx', 'tools/learn/build-notes.mts', '--check'], { stdio: 'pipe' });
});

test('the starter kit carries a right sample file, and its game says an id that is in it', () => {
    const { errors, notes } = checkNotes(read('kits/starter-html5/g9k-notes.json'));
    assert.deepEqual(errors, []);
    for (const [, id] of read('kits/starter-html5/game.js').matchAll(/SDK\.learn\('([^']+)'\)/g)) assert.ok(notes.some((n) => n.id === id), id);
    assert.ok(notes.every((n) => n.source), 'a source for the reviewer');
});

// ─── SDK and play page ───────────────────────────────────────────────────────
test('G9K.learn posts an id and nothing else; anything that is not an id is dropped with a warning', () => {
    const posts: unknown[] = [], parent = { postMessage: (m: unknown) => posts.push(m) };
    const win: Record<string, unknown> = { parent, console: { warn() {} }, document: { currentScript: null }, addEventListener() {} };
    win.window = win;
    vm.runInNewContext(read('public/g/g9k.js'), win);
    const { learn } = win.G9K as { learn(x: unknown): void };
    learn('vitamin-c'); for (const bad of ['Vitamin C', '<b>', '', 7, null, 'x'.repeat(41), { id: 'a' }]) learn(bad);
    assert.deepEqual(JSON.parse(JSON.stringify(posts)), [{ type: 'g9k:learn', id: 'vitamin-c' }]);
});

test('the play page and the tester read the id only, from the game’s own origin', () => {
    const at = (data: unknown, origin = 'https://a.example') => parseSdkMessage(data, origin, ['https://a.example']);
    assert.deepEqual(at({ type: 'g9k:learn', id: 'hands-o', text: 'chữ lạ' }), { type: 'learn', id: 'hands-o' });
    assert.equal(at({ type: 'g9k:learn', id: 'hands-o' }, 'https://b.example'), null);
    assert.equal(at({ type: 'g9k:learn', id: 'Không phải mã' }), null);
    assert.deepEqual(readFrameEvent({ type: 'g9k:learn', id: 'a' }, 5), { type: 'learn', at: 5, note: 'a' });
});

// ─── Device and account ──────────────────────────────────────────────────────
beforeEach(() => setIndexedDBFactory(new IDBFactory()));
async function player() {
    const identity = await resolveActiveIdentity(null);
    return { identity, record: (body: Parameters<typeof recordEvent>[1]) => recordEvent(identity.playerId, body) };
}
const outbox = (id: string) => inTx(['outbox'], 'readonly', (tx) => getAllByPlayer<OutboxEvent>(tx, 'outbox', id));

test('a note is kept once, only when Game9K approved it for that game, and goes out as a valid sync event', async () => {
    const p = await player();
    assert.equal(await keepNote(p, LAB, 'hands-o'), true);
    assert.equal(await keepNote(p, LAB, 'hands-o'), false);
    assert.equal(await keepNote(p, LAB, 'made-up'), false);
    assert.equal(await keepNote(p, 'st-unknown', 'hands-o'), false, 'a studio game without an approved file');
    assert.equal(await keepNote(p, '../secret', 'hands-o'), false);
    assert.deepEqual(Object.keys(await readNotebook(p.identity.playerId)), [`${LAB}/hands-o`]);
    const [event, ...more] = await outbox(p.identity.playerId); assert.equal(more.length, 0);
    assert.deepEqual(event.body, { kind: 'track', name: 'learn_note', props: { gameSlug: LAB, note: 'hands-o' } });
    assert.ok(syncEventSchema.safeParse({ clientEventId: event.clientEventId, originPlayerId: event.originPlayerId, occurredAt: event.occurredAt, ...event.body }).success);
});

test('signing in brings the notebook along; signing out takes it off a shared device once everything is sent', async () => {
    const p = await player(), guest = await getOrCreateGuest(), account = '7d0e4a52-1111-4222-8333-444455556666';
    await keepNote(p, LAB, 'hands-o');
    await commitLink(guest.playerId, { playerId: account, userId: 'u1', linkedAt: new Date().toISOString() });
    assert.deepEqual(Object.keys(await readNotebook(account)), [`${LAB}/hands-o`]);
    assert.deepEqual(await readNotebook(guest.playerId), {});
    await inTx(['outbox'], 'readwrite', (tx) => void tx.objectStore('outbox').clear());
    await signOutDevice();
    assert.deepEqual(await readNotebook(account), {});
});

test('books merge to the first time a note was met; games come newest first; bad keys fall out', () => {
    const book = mergeBooks({ 'a/x': '2026-01-02', 'b/y': '2026-01-05' }, { 'a/x': '2026-01-01', 'a/z': '2026-01-03', 'a/b/c': '2026', 'A/x': '2026' }, null);
    assert.deepEqual(book, { 'a/x': '2026-01-01', 'b/y': '2026-01-05', 'a/z': '2026-01-03' });
    assert.deepEqual(byGame(book), [{ game: 'b', notes: ['y'] }, { game: 'a', notes: ['z', 'x'] }]);
    assert.equal(splitKey('a'), null);
});

test('formulas: small numbers go down, numbers in front stay', () => {
    const show = (f: string) => formulaParts(f).map(([t, small]) => (small ? `_${t}` : t)).join('');
    assert.equal(show('2H2O → 2H2 + O2'), '2H_2O → 2H_2 + O_2');
    assert.equal(show('Ca(OH)2 + CO2 → CaCO3 + H2O'), 'Ca(OH)_2 + CO_2 → CaCO_3 + H_2O');
});

test('the lab: every note a hint names exists, and everything found has a page', async () => {
    const L = createRequire(import.meta.url)('../../public/g/molecule-lab/core.js'), N = createRequire(import.meta.url)('../../public/g/molecule-lab/notes.js');
    const js = read('public/g/molecule-lab/game.js');
    const named = [...js.matchAll(/hint\('([a-z-]+)'(?: \+ e\.toLowerCase\(\))?,/g)].map((m) => m[1]);
    assert.ok(named.length >= 7);
    for (const id of named) if (id === 'hands-') for (const e of Object.keys(L.HANDS)) assert.ok(N.tips[id + e.toLowerCase()], e); else assert.ok(N.tips[id], id);
    const ids = new Set((await gameNotes(LAB)).map((n) => n.id));
    for (const m of L.MOLECULES) assert.ok(ids.has(N.idOf('mol', m.id)), m.id);
    for (const id of L.IDS) assert.ok(ids.has(N.idOf('rea', id)), id);
    // Beside heat, acid and base the warning travels with the page.
    for (const n of await gameNotes(LAB)) assert.equal(Boolean(n.care), n.id.startsWith('rea-') && n.id !== 'rea-photo', n.id);
    // C with two O by single links: the right atoms, hands still free.
    const t = L.table(); ['C', 'O', 'O'].forEach((e: string) => L.addAtom(t, e)); L.join(t, 0, 1); assert.equal(L.nearly(t, 0), null); L.join(t, 0, 2);
    assert.equal(L.nearly(t, 0), 'CO2'); assert.equal(L.spare(t, 'O'), 'C'); assert.equal(L.spare(L.table(), 'O'), '');
    const doc = read('docs/nghiep-vu/81b-nguon-khoa-hoc-ghep-phan-tu.md'); for (const id of Object.keys(N.tips)) assert.ok(doc.includes('`' + id + '`'), `${id} has a source line`);
});

test('/me/notebook: private, linked from the profile and the station, words from the approved list, no count and no claim', () => {
    const view = read('src/app/[lang]/me/notebook/my-notebook-view.tsx');
    assert.match(read('src/app/[lang]/me/notebook/page.tsx'), /robots: \{ index: false \}/);
    for (const f of ['src/app/[lang]/gamification/gamification-view.tsx', 'src/app/[lang]/chip/station/station-view.tsx']) assert.match(read(f), /\/me\/notebook/, f);
    assert.doesNotMatch(view, /dangerouslySetInnerHTML|\.length\s*\}|claim\(|bg-red/i);
    assert.match(read('src/app/api/player/notes/route.ts'), /resolveWriter\(request, null\)/);
    assert.ok(existsSync('tools/db-test/study_notebook.test.sql'));
});
