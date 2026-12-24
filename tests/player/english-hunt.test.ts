import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
import { isOwnGame, OWN_GAME_SKILLS, OWN_GAMES_LOWER_IS_BETTER, ownGames } from '../../src/data/own-games';
import { getPlayComboGame } from '../../src/data/playcombo-games';
import { OWN_GAME_PLAY } from '../../src/components/play/play-extras';
import { EDUCATION_GAMES } from '../../src/data/education';

// Chip Tìm Đồ Bằng Tiếng Anh: sáu tranh, từ, cụm từ, câu và giọng đọc đóng gói sẵn. docs/nghiep-vu/111-chip-tim-do-tieng-anh.md
const read = (f: string) => readFileSync(f, 'utf8'), require = createRequire(import.meta.url);
const ID = 'g9k-english-hunt', DIR = 'public/g/english-hunt/', DOC = 'docs/nghiep-vu/111-chip-tim-do-tieng-anh.md', SOURCES = 'docs/nghiep-vu/111b-nguon-tim-do-tieng-anh.md';
const FILES = ['index.html', 'game.css', 'scenes.js', 'core.js', 'art.js', 'stage.js', 'text.js', 'notes.js', 'voice.js', 'speech.js', 'game.js'].map((f) => DIR + f);
type Item = [string, (string | number)?, number?];
type Scene = { id: string; name: string[]; big: Record<string, { small?: boolean }>; slots: Record<string, unknown[]>; items: Record<string, Item>; at: Record<string, string>; words: string[]; phrases: string[][]; lines: string[][] };
type Task = { kind: 'words' | 'phrases' | 'lines'; n: number; text: string; vi: string; ok: string[]; word: string };
type Thing = { id: string; x: number; y: number; w: number; h: number; big: boolean; how?: string; cut: number; z: number };
type State = { stars: Record<string, number[]>; met: Record<string, number>; tips: Record<string, number>; ears: boolean; day: number; dayBest: number };
const D = require('../../' + DIR + 'scenes.js') as { WORDS: Record<string, string[]>; SCENES: Scene[]; SIZE: Record<string, number[]>; scene(id: string): Scene };
const C = require('../../' + DIR + 'core.js') as { TASKS: number; DAILY: number; round(id: string, stage: number, seed: number, met?: object): { at: Record<string, string>; tasks: Task[] }; daily(day: number): { scene: Scene; tasks: Task[] }; dayOf(ms: number): number; task(s: Scene, kind: string, n: number): Task; points(o: { tries: number; hint?: boolean; sec: number; ears?: boolean }): number; stars(first: number, n: number): number; clean(raw: unknown): State; reached(raw: unknown): number; again(s: State): State; isOpen(s: State, id: string, stage: number): boolean; next(s: State, id?: string): { id: string; stage: number }; halves(s: Scene): string[][] };
const S = require('../../' + DIR + 'stage.js') as { things(s: Scene, at: Record<string, string>, form: string, extra?: number): Thing[]; hit(l: Thing[], x: number, y: number, pad: number, want?: string[]): Thing | null; svg(s: Scene, at: Record<string, string>, form: string, live?: boolean): string };
const A = require('../../' + DIR + 'art.js') as { size(id: string): [number, number, (look?: string | number) => string]; one(id: string, look?: string): string };
const V = require('../../' + DIR + 'voice.js') as Record<string, { words: number[][]; lines: number[][] }>;
const N = require('../../' + DIR + 'notes.js') as { tips: Record<string, { title: string[]; text: string[] }>; found: Record<string, { title: string[]; text: string[] }>; tipFor(t: Task): string };
const X = require('../../' + DIR + 'text.js') as { TITLE: string[]; SAYS: Record<string, string[]> };
const every = D.SCENES.flatMap((s) => (['words', 'phrases', 'lines'] as const).flatMap((k) => s[k].map((_, n) => ({ s, t: C.task(s, k, n) }))));

test('the game is in the catalogue with its files, cover, skills, controls, subject and curation row', () => {
    const g = ownGames.find((x) => x.id === ID)!;
    assert.ok(isOwnGame(ID)); assert.equal(getPlayComboGame(ID)?.url, '/g/english-hunt/index.html'); assert.equal(g.title, X.TITLE[0]);
    for (const f of [...FILES, DIR + 'chip.svg', DOC, SOURCES, ...['.png', '.webp', '-320.webp'].map((e) => 'public/g/covers/english-hunt' + e)]) assert.ok(existsSync(f), f);
    assert.ok(statSync('public/g/covers/english-hunt.png').size < 80_000); assert.deepEqual(OWN_GAME_SKILLS[ID], ['LANGUAGE', 'MEMORY']); assert.ok(OWN_GAME_PLAY[ID].controls.includes('touch')); assert.ok(EDUCATION_GAMES.language.includes(ID));
    assert.equal(OWN_GAMES_LOWER_IS_BETTER.has(ID), false); assert.match(read('prisma/migrations/20261223180000_own_game_english_hunt/migration.sql'), /\('g9k-english-hunt', 'SHELF', 'ALL', 'LANGUAGE', 'MEMORY', 'DESC', true\)/);
});

test('the SDK loads first; the page, its fonts and the first picture’s voice are far under 1 MB', () => {
    const scripts = [...read(FILES[0]).matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]), fonts = [...read(DIR + 'game.css').matchAll(/url\(([^)]+)\)/g)].map((m) => m[1]);
    assert.equal(scripts[0], '../g9k.js'); assert.equal(fonts.length, 6);
    const gz = ['index.html', 'game.css', 'chip.svg', '../shell.css', ...scripts, ...fonts].reduce((n, f) => n + gzipSync(readFileSync(DIR + f)).length, 0); assert.ok(gz < 160_000, `${gz} bytes gzip`);
    for (const s of D.SCENES) { const sound = ['words', 'lines'].reduce((n, k) => n + statSync(`${DIR}voice/${s.id}-${k}.mp3`).size, 0); assert.ok(gz + sound < 500_000, `${s.id}: ${gz + sound}`); }
});

test('no outside network, no microphone or camera, no ads, nothing Game9K does not allow', () => {
    for (const f of FILES) {
        const text = read(f);
        for (const banned of [/WebSocket/, /XMLHttpRequest/, /sendBeacon/, /EventSource/, /import\s*\(/, /(?:https?:|wss?:)\/\/(?!www\.w3\.org\/2000\/svg)/i, /setInterval/, /getUserMedia|mediaDevices|SpeechRecognition|speechSynthesis/]) assert.doesNotMatch(text, banned, `${f} has ${banned}`);
        assert.doesNotMatch(text, /quỷ|demon|\bghosts?\b|(?<![\p{L}])giết|\bkill|zombie|\bcoins?\b|hộp quà|vòng quay|may mắn|\blucky\b|quảng cáo|Chíp|đừng bỏ lỡ|chỉ còn|nobel|duolingo|Đã kiểm chứng|\bwrong\b|sai rồi/iu, f);
    }
    const fetches = FILES.flatMap((f) => [...read(f).matchAll(/\bfetch\s*\([^)]*\)/g)].map((m) => m[0])); assert.deepEqual(fetches, ["fetch('voice/' + name + '.mp3')"], 'only the sound files in the game’s own folder');
});

test('one round opens once and closes once; leaving early or starting another sends no score', () => {
    const js = read(DIR + 'game.js'); assert.equal(js.match(/G9K\.roundStart\(\)/g)?.length, 1); assert.equal(js.match(/G9K\.roundEnd\(g\.sum\)/g)?.length, 1); assert.equal(js.match(/if \(g && !g\.over\)[^;]*G9K\.roundEnd\(\)|g\.over = true; G9K\.roundEnd\(\)/g)?.length, 2); assert.match(js, /G9K\.ready\(\)/);
    assert.doesNotMatch(js, /localStorage/); assert.equal(js.match(/G9K\.save\(/g)?.length, 1, 'one object, saved in one place'); assert.match(js, /^G9K\.load\(\{ old: 'g9k_english_hunt_v1', progress: HuntCore\.reached \}\)/m, 'the first version’s save is taken in');
});

test('six pictures; every word has its sounds, its meaning and a drawing, and belongs to one picture', () => {
    assert.equal(D.SCENES.length, 6); const all = D.SCENES.flatMap((s) => s.words); assert.equal(new Set(all).size, all.length); assert.deepEqual([...all].sort(), Object.keys(D.WORDS).sort()); assert.ok(all.length >= 80);
    for (const w of all) { const [en, ipa, vi, art] = D.WORDS[w]; assert.match(en, /^[A-Za-z][A-Za-z -]+$/); assert.match(ipa, /^\/[ˈˌa-zæɑɒɔəɜɪʊʌŋɡθðʃʒː ]+\/$/, w); assert.match(vi, /\p{L}/u); assert.ok(A.size(art), art); assert.ok(A.one(art, D.WORDS[w][4]).length > 200, art); }
    const sources = read(SOURCES); for (const w of all) assert.ok(sources.includes(D.WORDS[w][1]), `${w} has no line in 111b`);
});

test('every phrase and sentence names exactly one thing that is in the picture, and says it in the right English', () => {
    for (const { s, t } of every) {
        const here = [...Object.values(s.at), ...Object.keys(s.big)]; assert.ok(t.ok.length >= 1, `${s.id} ${t.text}`); for (const id of t.ok) assert.ok(here.includes(id), `${s.id} ${t.text}: ${id}`); assert.ok(D.WORDS[t.word], `${s.id} ${t.text} has no word`);
        if (t.kind === 'phrases') { const many = /^(two|three|four|five) /.test(t.text) || /shoes$/.test(t.text), m = /^(an?) (\w)/.exec(t.text); if (m) assert.equal(m[1] === 'an', /[aeiou]/.test(m[2]), t.text); assert.equal(many, /s$/.test(t.text) && !m, t.text); }
        if (t.kind === 'lines') assert.match(t.text, /^[A-Z].*\.$/);
        if (/^Find/.test(t.text)) { const noun = /^Find the (.+?) (on|in|under|next to|between) /.exec(t.text)![1], word = D.WORDS[t.word][0]; assert.ok(noun === word || noun === word + 's', t.text); assert.ok(Object.values(s.at).filter((id) => D.WORDS[t.word] && C.task(s, 'words', s.words.indexOf(t.word)).ok.includes(id)).length >= (word === 'carrot' ? 1 : 2), `${t.text}: another one stands elsewhere, so the place matters`); }
    }
    const numbers: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5 };
    for (const s of D.SCENES) for (const [text, , id] of s.phrases) { const n = numbers[text.split(' ')[0]]; if (n) assert.equal(s.items[id][1], n, text); }
});

test('the place in a sentence is true in both layouts', () => {
    for (const s of D.SCENES) for (const form of ['p', 'l']) for (const extra of form === 'p' ? [0, 300] : [0]) {
        const l = S.things(s, s.at, form, extra), at = (id: string) => l.find((t) => t.id === id)!, near = (word: string) => l.filter((t) => C.task(s, 'words', Math.max(0, s.words.indexOf(word))).ok.includes(t.id));
        for (const [text, , id] of s.lines) {
            const m = /^Find the .+? (on|in|under|next to|between|in front of) the ([\w ]+?)(?: and the ([\w ]+))?\.$/.exec(text); if (!m) continue; const me = at(id), label = `${s.id} ${form}${extra} ${text}`;
            const word = (n: string) => Object.keys(D.WORDS).find((w) => D.WORDS[w][0] === n), hosts = n(m[2]);
            function n(name: string) { const w = word(name); return w ? (s.words.includes(w) ? near(w) : l.filter((t) => t.id === w || t.id === 'lowtable' && w === 'table')) : []; }
            if (m[2] === 'sea') { assert.equal(me.how, 'sea', label); continue; } assert.ok(hosts.length, label);
            const over = (h: Thing) => Math.abs(me.x - h.x) < h.w / 2;
            if (m[1] === 'on') assert.ok(hosts.some((h) => over(h) && me.y <= h.y && me.y > h.y - h.h - 20), label);
            if (m[1] === 'under') assert.ok(hosts.some((h) => over(h) && me.y >= h.y - 10 && me.y < h.y + 40), label);
            if (m[1] === 'in') assert.ok(hosts.some((h) => over(h) && (me.how === 'in' || me.how === 'sea' || h.id === 'tree')), label);
            if (m[1] === 'next to') assert.ok(hosts.some((h) => Math.abs(me.x - h.x) - (me.w + h.w) / 2 < 60 && Math.abs(me.y - h.y) < 110), label);
            if (m[1] === 'in front of') assert.ok(hosts.some((h) => over(h) && me.y > h.y && me.z > h.z), label);
            if (m[1] === 'between') { const b = n(m[3]); assert.ok((hosts[0].x - me.x) * (b[0].x - me.x) < 0 && hosts[0].y === me.y && b[0].y === me.y, label); assert.ok(!l.some((t) => t !== me && !t.big && t.y === me.y && t !== hosts[0] && t !== b[0] && t.x > Math.min(hosts[0].x, b[0].x) && t.x < Math.max(hosts[0].x, b[0].x)), label); }
        }
    }
});

test('everything asked for can be seen and tapped, wherever the shuffle puts it, on every shape of screen', () => {
    const forms: [string, number, number][] = [['p', 0, 0.42], ['p', 0, 0.3], ['l', 0, 0.38], ['p', 300, 0.4875], ['l', 0, 0.6]];
    for (const s of D.SCENES) for (const stage of [0, 1, 2]) for (let seed = 1; seed <= 12; seed++) {
        const g = C.round(s.id, stage, seed);
        for (const [form, extra, k] of forms) {
            const [w, h] = D.SIZE[form], l = S.things(s, g.at, form, extra); for (const t of l) assert.ok(t.x - t.w / 2 > -8 && t.x + t.w / 2 < w + 8 && t.y - t.h > -12 && t.y < h + extra + 8, `${s.id} ${form} ${t.id} is outside`);
            for (const t of g.tasks) for (const id of t.ok) {
                const me = l.find((q) => q.id === id)!; let mine = 0; for (let i = 0.5; i < 10; i++) for (let j = 0.5; j < 10; j++) if (S.hit(l, me.x + (i / 10 - 0.5) * me.w, me.y - me.h * j / 10, 24 / k, t.ok)?.id === id) mine++;
                assert.ok(mine / 100 * me.w * me.h * k * k > (k > 0.4 ? 420 : 200) && mine >= 20, `${s.id} ${form} seed ${seed}: ${id} for "${t.text}" keeps only ${mine}%`);
            }
        }
    }
});

test('a round is eight different things, words not met yet first; a picture is learnt in two rounds', () => {
    for (const s of D.SCENES) { const a = C.round(s.id, 0, 4), met = Object.fromEntries(a.tasks.map((t) => [t.word, 1])), b = C.round(s.id, 0, 5, met); assert.equal(a.tasks.length, C.TASKS); assert.equal(new Set(a.tasks.map((t) => t.text)).size, C.TASKS); for (const t of b.tasks) (met as Record<string, number>)[t.word] = 1; assert.equal(Object.keys(met).length, s.words.length); for (const st of [1, 2]) assert.equal(C.round(s.id, st, 9).tasks.length, C.TASKS); assert.deepEqual(C.round(s.id, 2, 9).at, s.at); assert.deepEqual(Object.values(a.at).sort(), Object.values(s.at).sort()); }
    assert.deepEqual(C.round('park', 0, 7), C.round('park', 0, 7));
});

test('the picture of the day is the same for everybody, has ten things and changes at midnight in Vietnam', () => {
    for (let d = 20800; d < 20830; d++) { const g = C.daily(d); assert.equal(g.tasks.length, C.DAILY); assert.equal(new Set(g.tasks.map((t) => t.text)).size, C.DAILY); assert.notEqual(g.scene.id, C.daily(d + 1).scene.id); assert.deepEqual(g.tasks, C.daily(d).tasks); }
    assert.equal(C.dayOf(Date.UTC(2026, 11, 23, 16, 59)) + 1, C.dayOf(Date.UTC(2026, 11, 23, 17, 0)));
});

test('sooner and by ear is worth more; a hint or a second try is still worth something', () => {
    assert.equal(C.points({ tries: 1, sec: 2 }), 125); assert.equal(C.points({ tries: 1, sec: 2, ears: true }), 150); assert.equal(C.points({ tries: 1, sec: 99 }), 100, 'no hurry: slow still gets the full hundred');
    assert.equal(C.points({ tries: 2, sec: 1 }), 60); assert.equal(C.points({ tries: 5, sec: 1 }), 30); assert.equal(C.points({ tries: 1, sec: 1, hint: true }), 40); assert.equal(C.points({ tries: 4, sec: 1, hint: true }), 30);
    assert.deepEqual([8, 7, 5, 4, 0].map((n) => C.stars(n, 8)), [3, 3, 2, 1, 1]);
});

test('what is kept is one small object; a broken one is repaired; stages open one after another', () => {
    for (const bad of [null, 'x', [], { stars: 5, met: { nothing: 1 }, tips: { 'A B': 1 } }, { stars: { kitchen: [9, 'a'] }, day: 'x' }]) { const s = C.clean(bad); assert.deepEqual(s.stars.kitchen, [0, 0, 0]); assert.deepEqual(s.met, {}); assert.deepEqual(s.tips, {}); assert.equal(s.day, 0); }
    const full = C.clean({ stars: Object.fromEntries(D.SCENES.map((s) => [s.id, [3, 3, 3]])), met: Object.fromEntries(Object.keys(D.WORDS).map((w) => [w, 1])), tips: Object.fromEntries(Object.keys(N.tips).map((t) => [t, 1])), day: 20811, dayBest: 1100 }); assert.ok(JSON.stringify(full).length < 2500); assert.deepEqual(C.clean(JSON.parse(JSON.stringify(full))), full);
    assert.equal(C.reached(full), 54); assert.equal(C.reached('broken'), 0); const over = C.again(full); assert.equal(C.reached(over), 0); assert.deepEqual([over.met, over.tips, over.day, over.dayBest], [full.met, full.tips, full.day, full.dayBest], 'the word book, the tips and today’s best stay');
    const s = C.clean(null); assert.deepEqual(C.next(s), { id: 'kitchen', stage: 0 }); assert.ok(C.isOpen(s, 'beach', 0)); assert.ok(!C.isOpen(s, 'beach', 1)); s.stars.kitchen = [1, 2, 3]; assert.deepEqual(C.next(s), { id: 'classroom', stage: 0 }); assert.deepEqual(C.next(s, 'kitchen'), { id: 'kitchen', stage: 0 });
});

test('every word, phrase and sentence has its own stretch of sound, in order, inside the file', () => {
    for (const s of D.SCENES) for (const [kind, n] of [['words', s.words.length], ['lines', s.phrases.length + s.lines.length]] as const) {
        const spots = V[s.id][kind], bytes = statSync(`${DIR}voice/${s.id}-${kind}.mp3`).size, seconds = bytes / 5000; assert.equal(spots.length, n, `${s.id} ${kind}: run tools/games/english-hunt-voice.py`);
        spots.forEach(([from, long], i) => { assert.ok(long > 0.25 && long < 5, `${s.id} ${kind} ${i}: ${long}`); if (i) assert.ok(from >= spots[i - 1][0] + spots[i - 1][1] + 0.25); }); const last = spots[n - 1]; assert.ok(Math.abs(last[0] + last[1] + 0.3 - seconds) < 0.4, `${s.id} ${kind}: ${last} of ${seconds}`);
    }
    assert.match(read(DIR + 'voice.js'), /CC BY 4\.0/); assert.match(read(DIR + 'text.js'), /CC BY 4\.0/, 'the reader is thanked where players can see it');
});

test('study notebook: every task has a tip that gives nothing away, and all pages fit the Game9K standard', () => {
    for (const { s, t } of every) { const id = N.tipFor(t); assert.ok(N.tips[id] && X.SAYS[id], t.text); assert.ok(!X.SAYS[id][0].includes(t.vi) && !X.SAYS[id][1].toLowerCase().includes(' ' + t.text.toLowerCase()), `${s.id} ${t.text}`); }
    const pages = { ...N.tips, ...N.found }; assert.ok(Object.keys(pages).length <= 60); assert.equal(Object.keys(N.found).length, 12);
    for (const [id, p] of Object.entries(pages)) { assert.match(id, /^[a-z0-9][a-z0-9-]{0,39}$/); for (const i of [0, 1]) { assert.ok(p.title[i].length <= 80, id); assert.ok(p.text[i].length <= 500, `${id}: ${p.text[i].length}`); assert.doesNotMatch(p.title[i] + p.text[i], /[<>]|https?:/); } }
    for (const s of D.SCENES) assert.deepEqual(C.halves(s).flat(), s.words);
});

test('Game9K’s study notebook has these very pages, and Chip’s hints come from the shared coach', () => {
    const book = JSON.parse(read('src/data/learn/g9k-english-hunt.json')) as { notes: { id: string; kind: string; text: { vi: string; en: string } }[] };
    assert.deepEqual(book.notes.map((n) => n.id).sort(), [...Object.keys(N.tips), ...Object.keys(N.found)].sort()); for (const n of book.notes) assert.deepEqual([n.text.vi, n.text.en], (N.tips[n.id] ?? N.found[n.id]).text, `${n.id}: run tools/learn/build-notes.mts`);
    assert.match(read(FILES[0]), /<script src="\.\.\/chip-coach\.js">/); assert.match(read(DIR + 'game.js'), /ChipCoach\(\{/);
});

test('the drawings are true where a sentence counts: eight arms, six strings, two wheels', () => {
    const arms = /M-32 -42[^"]*/.exec(A.size('octopus')[2]())![0]; assert.equal(arms.match(/M/g)!.length, 8);
    assert.equal(/M-5 -168[^"]*/.exec(A.size('guitar')[2]())![0].match(/M/g)!.length, 6); assert.equal(A.size('bike')[2]().match(/r="31"[^>]*stroke-width="9"/g)!.length, 2);
    for (const s of D.SCENES) for (const f of ['p', 'l']) assert.ok(!/undefined|NaN/.test(S.svg(s, s.at, f, true)), s.id);
});
