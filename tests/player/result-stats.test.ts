/**
 * The extra numbers of a round (docs/nghiep-vu/134 A): a game that sends none is told apart by
 * nothing, bad data is dropped entry by entry, words never travel, and the score stays alone in records.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { parseSdkMessage } from '../../src/lib/player/playSession';
import { MAX_STAT_VALUE, readStats, STAT_KEYS, statText } from '../../src/lib/player/result-stats';

const ROOT = path.join(import.meta.dirname ?? __dirname, '..', '..');
const read = (f: string) => readFileSync(path.join(ROOT, f), 'utf8');
const ME = 'https://game9k.com';
const parse = (data: unknown) => parseSdkMessage(data, ME, [ME]);

interface Sdk { roundStart(): void; roundEnd(score?: unknown, more?: unknown): void; together(on: boolean): void }
function sdk() {
    const sent: unknown[] = [], said: string[] = [];
    const log = { warn: (t: string) => said.push(t) };
    const window: Record<string, unknown> = { console: log, parent: { postMessage: (m: unknown) => sent.push(m) } };
    vm.runInContext(read('public/g/g9k.js'), vm.createContext({ window, document: { currentScript: null }, console: log }));
    const G9K = window.G9K as Sdk;
    return { G9K, said, end: (...args: unknown[]) => { G9K.roundStart(); G9K.roundEnd(...args); return JSON.parse(JSON.stringify(sent.at(-1))); } };
}

test('a game that sends no numbers posts and is read exactly as before', () => {
    const { end, said } = sdk();
    assert.deepEqual(end(12), { type: 'g9k:round_end', score: 12 });
    assert.deepEqual(end(), { type: 'g9k:round_end' });
    for (const more of [undefined, null, 5, 'x', {}, { stats: null }, { stats: {} }]) assert.deepEqual(end(12, more), { type: 'g9k:round_end', score: 12 });
    assert.deepEqual(said, []);
    assert.deepEqual(parse({ type: 'g9k:round_end', score: 12 }), { type: 'round_end', score: 12 });
    assert.deepEqual(parse({ type: 'g9k:round_end' }), { type: 'round_end', score: null });
});

test('the numbers travel as keys, in the game\'s order, three at most', () => {
    const { end, said } = sdk();
    const message = end(1250, { stats: { time: 83.4, cells: 214, collected: 7, level: 6 } });
    assert.deepEqual(message.stats, [{ key: 'time', value: 83 }, { key: 'cells', value: 214 }, { key: 'collected', value: 7 }]);
    assert.deepEqual(parse(message), { type: 'round_end', score: 1250, stats: message.stats });
    assert.deepEqual(end(undefined, { stats: { time: 5 } }), { type: 'g9k:round_end', stats: [{ key: 'time', value: 5 }] }, 'a round without a score too');
});

test('the SDK leaves out what is wrong, says so, and still ends the round', () => {
    const { end, said } = sdk();
    assert.deepEqual(end(3, { stats: { 'Bạn giỏi quá': 1, time: '83', moves: NaN, steps: Infinity, cells: -1, level: 4 } }), { type: 'g9k:round_end', score: 3, stats: [{ key: 'level', value: 4 }] });
    assert.equal(said.length, 5);
});

test('the page trusts none of it: types, keys, repeats, size and length are checked again', () => {
    for (const raw of [undefined, null, 'time', 3, {}, { time: 3 }, [null, 3, 'time', [], {}]]) assert.deepEqual(readStats(raw), []);
    const bad: unknown[] = [
        { key: 'grade', value: 1 }, { key: 'S', value: 1 }, { key: 'toString', value: 1 }, { key: '__proto__', value: 1 }, { key: 'time'.repeat(5000), value: 1 }, { key: ['time'], value: 1 },
        ...['1', null, NaN, Infinity, -1, MAX_STAT_VALUE + 1, { valueOf: () => 1 }].map((value) => ({ key: 'time', value })),
    ];
    for (const entry of bad) assert.deepEqual(readStats([entry, { key: 'level', value: 2 }]), [{ key: 'level', value: 2 }]);
    assert.deepEqual(readStats([{ key: 'time', value: 1, label: 'Chữ tự do' }, { key: 'time', value: 2 }]), [{ key: 'time', value: 1 }], 'no other field goes on, the first of two counts');
    assert.equal(readStats(STAT_KEYS.map((key) => ({ key, value: 1 }))).length, 3);
    assert.deepEqual(readStats([...Array(5000).fill(0), { key: 'time', value: 1 }]), []);
    // A bad list does not cost the round its score.
    assert.deepEqual(parse({ type: 'g9k:round_end', score: 9, stats: 'x' }), { type: 'round_end', score: 9 });
});

test('two players on one device: still not a word', () => {
    const sent: unknown[] = [];
    const window: Record<string, unknown> = { parent: { postMessage: (m: unknown) => sent.push(m) } };
    vm.runInContext(read('public/g/g9k.js'), vm.createContext({ window, document: { currentScript: null } }));
    const G9K = window.G9K as Sdk;
    G9K.together(true); G9K.roundStart(); G9K.roundEnd(5, { stats: { time: 5 } });
    assert.equal(sent.length, 1);
});

test('g9k.js and the page know the same keys; each has its words in 12 languages', () => {
    const list = /var STATS = '([a-z ]+)'\.split/.exec(read('public/g/g9k.js'))![1];
    assert.deepEqual(list.split(' '), [...STAT_KEYS]);
    for (const lang of ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it']) {
        const words = read(`src/constants/i18n/${lang}.ts`);
        for (const key of STAT_KEYS) assert.match(words, new RegExp(`"result\\.stat\\.${key}":\\s*"[^"]{1,24}"`), `${lang} ${key}`);
    }
});

test('no key grades the player (P8)', () => {
    for (const key of STAT_KEYS) assert.doesNotMatch(key, /grade|rank|star|correct|wrong|mistake|error|accura|percent/);
});

test('how a number is written', () => {
    assert.deepEqual([0, 83, 3725].map((value) => statText({ key: 'time', value }, 'vi')), ['0:00', '1:23', '1:02:05']);
    assert.equal(statText({ key: 'distance', value: 1200 }, 'en'), '1,200 m');
    assert.equal(statText({ key: 'cells', value: 1200 }, 'vi'), '1.200');
});

test('records, XP and ranks are worked out from the score alone', () => {
    const session = read('src/components/play/use-play-session.ts');
    const written = /await record\(\{ kind: 'play', type: 'ROUND_END'[^;]+;/.exec(session)![0];
    assert.doesNotMatch(written, /stats/);
    // `stats` reaches the card and nothing else.
    const card = session.indexOf('setResult({');
    assert.ok(session.indexOf('stats?.length') > card);
    assert.equal(session.match(/stats?\?\.length/g)!.length, 1);
});
