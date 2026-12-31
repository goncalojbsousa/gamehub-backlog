import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

// Mỗi câu đố trong ngày phải giải được, và đối thủ chưa có sẵn đường thắng.
const window: Record<string, any> = {};
new Function('window', readFileSync('public/g/gomoku-knit.js', 'utf8'))(window);
const knit = window.GomokuKnit;

function longest(b: number[], i: number, who: number) {
    return [[0, 1], [1, 0], [1, 1], [1, -1]].map(([dr, dc]) => {
        let n = 1, open = 0;
        for (const s of [1, -1]) {
            let r = Math.floor(i / 11) + dr * s, c = (i % 11) + dc * s;
            while (r >= 0 && c >= 0 && r < 11 && c < 11 && b[r * 11 + c] === who) { n++; r += dr * s; c += dc * s; }
            if (r >= 0 && c >= 0 && r < 11 && c < 11 && !b[r * 11 + c]) open++;
        }
        return { n, open };
    });
}

test('cờ caro áo len: câu đố nào cũng có nước thắng chắc', () => {
    knit.puzzles.forEach((p: number[][][], k: number) => {
        const b: number[] = new Array(121).fill(0);
        p.forEach((list, who) => list.forEach(([r, c]) => { assert.equal(b[r * 11 + c], 0); b[r * 11 + c] = who + 1; }));
        let wins = 0;
        for (let i = 0; i < 121; i++) {
            if (b[i]) continue;
            assert.ok(!longest(b, i, 2).some((l) => l.n >= 5 || (l.n === 4 && l.open === 2)), `câu ${k}: đối thủ đang đe thắng`);
            const mine = longest(b, i, 1);
            const fours = mine.filter((l) => l.n === 4 && l.open > 0).length;
            const threes = mine.filter((l) => l.n === 3 && l.open === 2).length;
            if (mine.some((l) => l.n >= 5 || (l.n === 4 && l.open === 2)) || fours >= 2 || (fours && threes)) wins++;
        }
        assert.ok(wins > 0, `câu ${k} không giải được`);
    });
});
