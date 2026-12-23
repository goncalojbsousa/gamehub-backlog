import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

// Tính nhẩm 60 giây, hai người cùng máy: docs/nghiep-vu/97b-mental-math-two-players.md
const read = (f: string) => readFileSync(f, 'utf8');
type P = { typed: string; score: number; streak: number; best: number; right: number; wrong: number; locked: boolean; at: number };
type Q = { text: string; answer: number };
type Duo = {
    LEVELS: Array<{ id: string; name: string }>;
    problem(level: number): Q;
    decks(levels: number[]): Array<(i: number) => Q>;
    Player(level: number, cards: (i: number) => Q): P;
    press(p: P, key: string): string | null;
    next(p: P): void;
    keyOf(code: string): [number, string] | null;
    heading(p: P[]): string;
    praise(p: P): string;
    layout(w: number, h: number, touch: boolean): { stack: boolean; facing: boolean; wide: boolean; key: number };
};
function load(lang: 'vi' | 'en' = 'vi'): Duo {
    const window = {} as { MathDuo: Duo };
    vm.runInNewContext(read('public/g/mental-math-duo.js'), { window, T: (vi: string, en: string) => (lang === 'vi' ? vi : en) });
    return window.MathDuo;
}
const D = load();
const type = (p: P, n: number) => String(n).split('').map((d) => D.press(p, d)).pop();

test('every level stays inside what its name promises', () => {
    const calc = (t: string) => {
        const [a, op, b] = t.split(' ');
        const x = Number(a), y = Number(b);
        return op === '+' ? x + y : op === '−' ? x - y : op === '×' ? x * y : x / y;
    };
    const ops = ['+', '+−', '+−', '×÷', '+−×÷'], top = [10, 20, 100, 81, 100];
    D.LEVELS.forEach((_, level) => {
        const seen = new Set<string>();
        for (let i = 0; i < 1500; i++) {
            const q = D.problem(level);
            assert.equal(calc(q.text), q.answer, q.text);
            assert.ok(Number.isInteger(q.answer) && q.answer >= 0, q.text);
            for (const n of [...q.text.split(/ . /).map(Number), q.answer]) assert.ok(n <= top[level], `${level}: ${q.text}`);
            seen.add(q.text.split(' ')[1]);
        }
        assert.deepEqual([...seen].sort(), ops[level].split('').sort());
    });
});

test('the same level means the same questions for both, never one twice in a row', () => {
    const [a, b] = D.decks([1, 1]);
    for (let i = 0; i < 200; i++) assert.equal(a(i), b(i));
    for (let i = 1; i < 200; i++) assert.notEqual(a(i).text, a(i - 1).text);
    const [c, d] = D.decks([0, 3]);
    assert.notEqual(c, d);
});

test('an answer is judged at its last digit; a miss costs no points and only the player who missed', () => {
    const cards = () => ({ text: '7 + 5', answer: 12 });
    const p = D.Player(1, cards), other = D.Player(1, cards);
    assert.equal(D.press(p, '1'), 'typed');
    assert.equal(D.press(p, '3'), 'wrong');
    assert.equal(D.press(p, '1'), null, 'locked while the answer shows');
    assert.deepEqual([p.score, p.wrong, p.right], [0, 1, 0]);
    assert.equal(D.press(other, '1'), 'typed');
    D.next(p);
    D.press(p, '9'); D.press(p, 'erase');
    assert.equal(type(p, 12), 'right');
    for (let i = 0; i < 3; i++) { D.next(p); type(p, 12); }
    assert.equal(p.score, 10 + 10 + 10 + 20, 'the fourth in a row counts double');
    D.next(p);
    assert.equal(D.press(p, 'skip'), 'skip');
    assert.deepEqual([p.score, p.streak, p.best, p.wrong], [50, 0, 4, 1]);
});

test('on a computer the top row is the left player, the number pad the right one', () => {
    for (let n = 0; n <= 9; n++) {
        assert.equal(String(D.keyOf('Digit' + n)), `0,${n}`);
        assert.equal(String(D.keyOf('Numpad' + n)), `1,${n}`);
    }
    assert.equal(String(D.keyOf('Backspace')), '0,erase');
    assert.equal(String(D.keyOf('NumpadDecimal')), '1,erase');
    assert.equal(D.keyOf('Enter'), null);
    assert.equal(D.keyOf('KeyA'), null);
});

test('upright touch screens face each other, wide screens sit side by side, keys stay 44 px or more', () => {
    for (const [w, h, touch, stack, facing] of [[390, 844, true, true, true], [820, 1180, true, true, true], [357, 592, true, true, true], [320, 568, true, true, true], [844, 390, true, false, false], [1440, 900, false, false, false], [600, 900, false, true, false]] as const) {
        const l = D.layout(w, h, touch);
        assert.deepEqual([l.stack, l.facing], [stack, facing], `${w}×${h}`);
        assert.ok(l.key >= 44, `${w}×${h}`);
    }
});

test('the end tells what both did and never calls anyone a loser, in both languages', () => {
    for (const lang of ['vi', 'en'] as const) {
        const d = load(lang), mk = (o: Partial<P>) => Object.assign(d.Player(1, () => ({ text: '', answer: 1 })), o);
        const all = [mk({}), mk({ right: 9, best: 7, score: 200 }), mk({ right: 4, wrong: 1, best: 3, score: 50 }), mk({ right: 2, wrong: 6, best: 1, score: 20 })];
        for (const a of all) for (const b of all) {
            const text = [d.heading([a, b]), d.praise(a), d.praise(b)].join(' ');
            assert.doesNotMatch(text, /thua|kém|tệ|lose|loser|worse|bad/i);
        }
    }
    assert.match(D.heading([{ right: 5, score: 60 } as P, { right: 7, score: 80 } as P]), /12/);
});

test('a two-player game reports no end and no score; its play time still counts', () => {
    const shell = read('public/g/shell.js'), game = read('public/g/mental-math.js'), duo = read('public/g/mental-math-duo.js');
    assert.match(shell, /if \(!o\.silent\) \{ reported = false; G9K\.roundEnd\(/);
    assert.match(game, /round\.end\(undefined, \{\s*silent: true, chip: false/);
    assert.match(game, /two = false/, 'solo is the default');
    assert.doesNotMatch(duo, /G9K\.|postMessage|localStorage|fetch\(|https?:/);
    const sw = read('public/sw.js');
    for (const f of ['mental-math-duo.js', 'fx.js']) assert.ok(sw.includes(`'/g/${f}'`), `${f} is kept for offline play`);
});
