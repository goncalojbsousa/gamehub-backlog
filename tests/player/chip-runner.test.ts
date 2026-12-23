import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
import { isOwnGame, OWN_GAME_SKILLS, OWN_GAMES_LOWER_IS_BETTER, ownGames } from '../../src/data/own-games';
import { getPlayComboGame } from '../../src/data/playcombo-games';
import { OWN_GAME_PLAY } from '../../src/components/play/play-extras';

// Chip Khám Phá Cơ Thể: chạy, nhảy và phóng kháng thể qua sáu cơ quan. docs/nghiep-vu/93-chip-runner.md
const read = (f: string) => readFileSync(f, 'utf8');
const ID = 'g9k-chip-runner', DIR = 'public/g/chip-runner/', DOC = 'docs/nghiep-vu/93-chip-runner.md', SOURCES = 'docs/nghiep-vu/93b-chip-runner-sources.md';
const FILES = ['index.html', 'game.css', 'core.js', 'text.js', 'art.js', 'sound.js', 'game.js'].map((f) => DIR + f);
type Runner = { x: number; y: number; vy: number; dir: number; ground: boolean; gun: string; shots: number; shield: number; tired: boolean; ally: string | null; safe: number };
type Germ = { type: string; x: number; y: number; hp: number; held: number };
type Boss = { hp: number; of: number; x: number; y: number; live: boolean; phase: number; shell: number };
type Plat = { x: number; y: number; w: number; T: number; blink: boolean };
type World = { cols: (number | null)[]; pits: { x: number; w: number }[]; plats: Plat[]; springs: { x: number; y: number }[]; gifts: { kind: string; x: number; y: number }[]; germs: { type: string; x: number; y: number }[]; sparks: { x: number; y: number }[]; arena: number; end: number };
type State = { organ: number; phase: string; score: number; hearts: number; of: number; chain: number; cleared: number; t: number; runners: Runner[]; germs: Germ[]; asleep: unknown[]; sparks: unknown[]; gifts: { kind: string; x: number; y: number }[]; shots: { kind: string }[]; spit: unknown[]; boss: Boss | null; locked: boolean; w: World };
type Event = { type: string; points?: number; why?: string };
type Keys = { left?: boolean; right?: boolean; jump?: boolean; fire?: boolean; shield?: boolean; down?: boolean };
const require = createRequire(import.meta.url);
const P = require('../../' + DIR + 'core.js') as {
    HEARTS: number; ARENA: number; GERMS: Record<string, { hp: number; points: number }>; ANTIBODIES: Record<string, { arms: number[]; pair?: boolean; shots?: number }>; ORGANS: { id: string; boss: string; hp: number }[]; MOVES: Record<string, string[][]>;
    world(n: number): World; create(mode: string, organ: number): State; step(s: State, dt: number, inputs?: Keys[]): Event[]; next(s: State): boolean; germ(s: State, type: string, x: number, y: number): Germ; spit(s: State, x: number, y: number, vx: number, vy: number): unknown; bot(s: State, k: number, skill: number, mem: object): Keys;
};
const X = require('../../' + DIR + 'text.js') as { TITLE: string[]; SHORT: string[]; FINE: string[]; ORGANS: Record<string, Record<string, string[]>>; GERMS: Record<string, { name: string[]; kind: string[]; text: string[] }>; TEAM: Record<string, { name: string[]; text: string[] }>; HISTORY: [string, string[]][] };
/** The first organ with nobody in it, so one rule can be looked at alone. */
const quiet = (organ = 0, mode = 'solo') => { const s = P.create(mode, organ); s.asleep = []; s.gifts = []; s.sparks = []; return s; };
const run = (s: State, sec: number, keys: Keys[] = []) => { const all: Event[] = []; for (let i = 0; i < Math.round(sec * 60); i++) all.push(...P.step(s, 1 / 60, keys)); return all; };

test('the game is in the catalogue with its files, cover, skill, controls and curation row', () => {
    const g = ownGames.find((x) => x.id === ID)!; assert.ok(isOwnGame(ID)); assert.equal(getPlayComboGame(ID)?.url, '/g/chip-runner/index.html'); assert.equal(g.title, X.TITLE[0]); assert.equal(g.category, 'platform');
    for (const f of [...FILES, DIR + 'chip.svg', DIR + 'friend.svg', DOC, SOURCES, 'public/g/covers/chip-runner.png', 'public/g/covers/chip-runner.webp', 'public/g/covers/chip-runner-320.webp']) assert.ok(existsSync(f), f);
    assert.ok(statSync('public/g/covers/chip-runner.png').size < 90_000, 'cover too heavy for a card'); assert.deepEqual(OWN_GAME_SKILLS[ID], ['REFLEX', 'LOGIC']); assert.ok(OWN_GAME_PLAY[ID].controls.includes('touch')); assert.equal(OWN_GAMES_LOWER_IS_BETTER.has(ID), false);
    assert.match(read('prisma/migrations/20261223100000_own_game_chip_runner/migration.sql'), /\('g9k-chip-runner', 'SHELF', 'ALL', 'REFLEX', 'LOGIC', 'DESC', true\)/);
});

test('the SDK loads first and everything with its fonts is far under 1 MB', () => {
    const scripts = [...read(FILES[0]).matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]), fonts = [...read(DIR + 'game.css').matchAll(/url\(([^)]+woff2)\)/g)].map((m) => m[1]); assert.equal(scripts[0], '../g9k.js'); assert.equal(fonts.length, 6);
    const gz = ['index.html', 'game.css', 'chip.svg', 'friend.svg', '../shell.css', ...scripts, ...fonts].reduce((n, f) => n + gzipSync(readFileSync(DIR + f)).length, 0); assert.ok(gz < 170_000, `${gz} bytes gzip`);
});

test('no camera, no microphone, no network, no gore, no other game’s name, no urging', () => {
    for (const f of FILES) {
        const text = read(f).replace('http://www.w3.org/2000/svg', '');
        for (const banned of [/WebSocket/, /\bfetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /EventSource/, /import\s*\(/, /(?:https?:|wss?:)\/\//i, /getUserMedia|mediaDevices|webcam|mediapipe|SpeechRecognition/i, /tailwind|cdn/i, /ethereum|web3|wallet|crypto|\bnft\b|\btoken|affiliate|airdrop/i]) assert.doesNotMatch(text, banned, `${f} has ${banned}`);
        assert.doesNotMatch(text, /contra\b|konami|metal slug|cuphead|mega ?man|ung thư|cancer|(?<![\p{L}])chết(?![\p{L}])|\bkill|giết|\bdead\b|\bcoins?\b|hộp quà|vòng quay|\bloot\b|lucky|may mắn|quảng cáo|jackpot|Chíp|đừng bỏ lỡ|chỉ còn|Nobel|Đã kiểm chứng/iu, f);
    }
    assert.doesNotMatch(JSON.stringify(X), /súng|đạn|\bguns?\b|bullet|weapon|vũ khí|máu me/i, 'antibodies, not weapons');
    assert.doesNotMatch(read(DIR + 'core.js').replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, ''), /Math\.random/, 'the rules use no chance'); assert.match(X.SHORT[0], /tưởng tượng.*không phải lời khuyên y tế/); assert.match(X.FINE[1], /make-believe.*not medical advice/); assert.match(read(DIR + 'game.js'), /'fine', tx\(X\.SHORT\)/);
});

test('one round: one start, a score only from the one-player mode, and it stops with the tab', () => {
    const js = read(DIR + 'game.js'); assert.equal(js.match(/G9K\.roundStart\(\)/g)?.length, 1); assert.equal(js.match(/G9K\.roundEnd\(/g)?.length, 1); assert.match(js, /G9K\.roundEnd\(solo \? s\.score : undefined\)/); assert.match(js, /if \(!inRound\) return;/); assert.match(js, /G9K\.ready\(\)/); assert.match(js, /if \(document\.hidden\) \{ last = 0; return; \}/); assert.match(js, /visibilitychange.*pause\(\)/);
});

test('every organ, germ and helper has its words in two languages and its source; a virus is never called a species', () => {
    const src = read(SOURCES), seen = new Set<string>(); assert.equal(P.ORGANS.length, 6);
    P.ORGANS.forEach((o, i) => { for (const k of ['name', 'sys', 'fact', 'game']) assert.ok(X.ORGANS[o.id][k][0] && X.ORGANS[o.id][k][1], o.id + k); assert.ok(src.includes(X.ORGANS[o.id].name[0]), o.id); seen.add(o.boss); P.world(i).germs.forEach((g) => { if (g.type !== 'film') seen.add(g.type); }); });
    assert.deepEqual([...seen].sort(), Object.keys(X.GERMS).sort(), 'each germ in the notebook can be met, and the other way round');
    for (const g of Object.values(X.GERMS)) { assert.ok(g.name[1] && g.text[1]); assert.ok(src.includes(g.name[0]), g.name[0]); if (g.kind[1] === 'Virus') assert.doesNotMatch(g.text[0] + g.name[0], /loài|vi khuẩn/); }
    for (const t of Object.values(X.TEAM)) assert.ok(src.includes(t.name[0]) && t.text[1], t.name[0]); for (const [year] of X.HISTORY) assert.ok(src.includes(year));
});

test('running, jumping twice, and a short press for a short jump', () => {
    const s = quiet(), p = s.runners[0], x = p.x; run(s, 1, [{ right: true }]); assert.ok(p.x > x + 5 && p.dir === 1);
    const top = (keys: (i: number) => Keys) => { const q = quiet(); let y = 0; for (let i = 0; i < 90; i++) { P.step(q, 1 / 60, [keys(i)]); y = Math.max(y, q.runners[0].y); } return y; };
    const short = top((i) => ({ jump: i < 3 })), long = top(() => ({ jump: true })), twice = top((i) => ({ jump: i !== 20 })); assert.ok(short < long - 0.6, `${short} ${long}`); assert.ok(long > 2.4 && twice > long + 1, `${long} ${twice}`);
});

test('a fall costs one heart and brings the runner back to firm ground', () => {
    const s = quiet(), pit = s.w.pits[0]; s.runners[0].x = pit.x - 2; const ev = run(s, 1.6, [{ right: true }]); assert.ok(ev.some((e) => e.type === 'hurt' && e.why === 'fall')); assert.equal(s.hearts, P.HEARTS - 1); assert.ok(s.runners[0].x < pit.x); assert.ok(s.runners[0].safe > 0);
});

test('antibodies pop a germ, chains raise the points, a hit ends the chain', () => {
    const s = quiet(); P.germ(s, 'pneumo', 8, 0); const ev = run(s, 0.8, [{ fire: true }]); assert.equal(ev.find((e) => e.type === 'pop')?.points, 10); assert.equal(s.score, 10); s.chain = 12; P.germ(s, 'pneumo', 8, 0); assert.equal(run(s, 0.8, [{ fire: true }]).find((e) => e.type === 'pop')?.points, 30);
    P.germ(s, 'flu', s.runners[0].x, 0.8); run(s, 0.1); assert.equal(s.chain, 0); assert.equal(s.hearts, P.HEARTS - 1);
});

test('the shield sends a bubble back, gets tired, and rests', () => {
    const s = quiet(), p = s.runners[0]; P.spit(s, p.x + 3, 0.8, -6, 0); const ev = run(s, 0.7, [{ shield: true }]); assert.ok(ev.some((e) => e.type === 'block')); assert.equal(s.hearts, P.HEARTS); run(s, 3, [{ shield: true }]); assert.ok(p.tired || p.shield < 0.5); run(s, 4); assert.equal(p.shield, 1); assert.equal(p.tired, false);
});

test('a plasma cell hands over IgM or IgA for a number of shots, white cells help for a while', () => {
    assert.equal(P.ANTIBODIES.igm.arms.length, 5, 'IgM is five Ys'); assert.ok(P.ANTIBODIES.iga.pair, 'IgA comes in twos');
    const s = quiet(), p = s.runners[0]; s.gifts = [{ kind: 'igm', x: p.x, y: 0 }]; run(s, 0.05); assert.equal(p.gun, 'igm'); P.step(s, 1 / 60, [{ fire: true }]); assert.equal(s.shots.length, 5); run(s, 20, [{ fire: true }]); assert.equal(p.gun, 'igg');
    s.gifts = [{ kind: 'neu', x: p.x, y: 0 }]; const g = P.germ(s, 'film', p.x + 5, 0); run(s, 0.6); assert.equal(p.ally, 'neu'); assert.ok(g.held > 0, 'the net holds it'); s.germs = []; run(s, 13); assert.equal(p.ally, null);
});

test('six organs: every pit can be crossed, things stand on something, the same germs every time', () => {
    P.ORGANS.forEach((o, n) => {
        const w = P.world(n); assert.equal(P.world(n), w); assert.ok(w.pits.length >= 4, o.id); assert.ok(w.gifts.some((g) => g.kind === 'glu')); assert.ok(w.gifts.some((g) => g.kind === 'igm' || g.kind === 'iga')); assert.equal(w.cols.length, w.end + 12);
        for (const p of w.pits) { let at = p.x; for (const q of w.plats.filter((k) => k.x + k.w > p.x && k.x < p.x + p.w).sort((a, b) => a.x - b.x)) { assert.ok(q.x - at <= 5, `${o.id} pit ${p.x}`); at = q.x + q.w; } assert.ok(p.x + p.w - at <= 5, `${o.id} pit ${p.x}`); }
        for (const g of w.gifts) if (g.kind !== 'glu') assert.equal(w.cols[Math.floor(g.x)] ?? 99, w.plats.find((q) => Math.abs(q.y - g.y) < 0.01 && g.x > q.x && g.x < q.x + q.w) ? w.cols[Math.floor(g.x)] : g.y, `${o.id} ${g.kind}`);
    });
});

test('the crowd at the end: it locks the way, takes hits, changes its moves twice, and leaves a bonus', () => {
    const s = quiet(); s.runners[0].x = s.w.arena + 2; const ev = run(s, 3); assert.ok(ev.some((e) => e.type === 'boss')); assert.ok(s.locked && s.boss?.live);
    const seen = new Set<number>(), all: Event[] = [], mem = {}; for (let i = 0; i < 60 * 120 && s.phase === 'play'; i++) { s.hearts = P.HEARTS; all.push(...P.step(s, 1 / 60, [P.bot(s, 0, 0.8, mem)])); if (s.boss) seen.add(s.boss.phase); assert.ok(s.runners[0].x >= s.w.arena); } assert.equal(s.phase, 'clear'); assert.deepEqual([...seen], [0, 1, 2]); assert.equal(all.find((e) => e.type === 'clear')?.points, 400); for (const o of P.ORGANS) assert.equal(P.MOVES[o.boss].length, 3);
});

test('a machine player gets through every organ; standing still earns nothing; starting later does not earn more', () => {
    const play = (organ: number, skill: number, immortal = false) => { const s = P.create('solo', organ), mem = {}; let cleared = 0; for (let i = 0; i < 60 * 900; i++) { if (immortal) s.hearts = P.HEARTS; P.step(s, 1 / 60, [P.bot(s, 0, skill, mem)]); if (s.phase === 'clear') { cleared++; if (!P.next(s)) break; } else if (s.phase !== 'play') break; } return { cleared, score: s.score, phase: s.phase }; };
    const all = play(0, 0.6, true); assert.equal(all.cleared, 6); assert.equal(all.phase, 'won'); assert.ok(play(0, 0).cleared < 6, 'a clumsy player does not win'); assert.ok(play(4, 0.6, true).score < all.score); const idle = quiet(); run(idle, 20); assert.equal(idle.score, 0);
});

test('two on one device share the hearts and stay in one picture', () => {
    const s = quiet(0, 'coop'); assert.equal(s.runners.length, 2); assert.equal(s.hearts, P.HEARTS + 2); s.sparks = []; run(s, 5, [{ right: true, jump: true }, {}]); assert.ok(Math.abs(s.runners[0].x - s.runners[1].x) <= 9.01); s.runners.forEach((p) => { p.safe = 0; }); const h = s.hearts; P.germ(s, 'flu', s.runners[1].x, 0.8); run(s, 0.1); assert.equal(s.hearts, h - 1);
});
