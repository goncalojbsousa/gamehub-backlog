import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import {
    BLOCK_FILE,
    BOARD_TOPICS,
    LICENSE_LINE,
    MIN_WORDS_PER_BOARD,
    TOPICS,
    WORDS_FILE,
    blockedPart,
    checkWords,
    findBlocked,
    findWords,
    makeBoard,
    readBlocklist,
    readWords,
    stats,
    syllableError,
    trialBoards,
} from '../../tools/ghep-tieng/kiem-tra.mjs';

// Danh sách từ "Ghép tiếng cùng Chip": docs/nghiep-vu/64-danh-sach-tu-ghep-tieng.md
const data = readWords();
const block = readBlocklist();

test('danh sách từ ở đúng chỗ, ghi rõ CC0, danh sách chặn không lộ ra public/', () => {
    assert.ok(existsSync(WORDS_FILE));
    assert.ok(data.lines[0].startsWith(LICENSE_LINE));
    assert.ok(existsSync(BLOCK_FILE));
    assert.ok(BLOCK_FILE.includes(`${path.sep}tools${path.sep}`));
    const walk = (dir: string): string[] =>
        readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(path.join(dir, d.name)) : [d.name]));
    assert.ok(!walk('public').some((f) => /chan|block/i.test(f) && f.endsWith('.txt')), 'danh sách chặn không được nằm trong public/');
});

test('mọi dòng đúng luật: NFC, chữ thường, 2–3 tiếng hợp lệ, 4 cột, độ khó, nghĩa, chủ đề, không trùng, không chặn, đã sắp', () => {
    assert.deepEqual(checkWords(data, block), []);
});

test('đủ từ: 2.000–2.500, phần lớn hai tiếng, 10–15% ba tiếng, đủ mọi chủ đề và độ khó', () => {
    const s = stats(data.rows);
    assert.ok(s.words >= 2000 && s.words <= 2500, `có ${s.words} từ`);
    const three = s.byLength[3] / s.words;
    assert.ok(three >= 0.1 && three <= 0.15, `ba tiếng chiếm ${(100 * three).toFixed(1)}%`);
    for (const t of Object.keys(TOPICS)) assert.ok(s.byTopic[t] >= 25, `chủ đề ${t} chỉ có ${s.byTopic[t]} từ`);
    for (const k of ['1', '2', '3']) assert.ok(s.byLevel[k] > 0, `thiếu độ khó ${k}`);
    assert.ok(s.byLevel[1] >= s.words * 0.4, 'phần lớn từ phải dễ với trẻ em');
});

test('bộ kiểm âm tiết nhận tiếng đúng và bắt tiếng sai, kể cả kiểu bỏ dấu cũ', () => {
    for (const ok of ['hoà', 'khoẻ', 'thuỷ', 'quýt', 'quả', 'gì', 'giếng', 'gìn', 'nghìn', 'khuỷu', 'thuyền', 'bát', 'mạt', 'ngoan', 'xoè', 'yêu', 'chuyện', 'cười', 'ơi'])
        assert.equal(syllableError(ok), null, ok);
    for (const bad of ['hòa', 'khỏe', 'thủy', 'kà', 'ghá', 'cét', 'bàt', 'hoaf', 'Hoa', 'xyz', 'ngé', 'quu', 'ab'])
        assert.notEqual(syllableError(bad), null, bad);
    assert.notEqual(syllableError('hoà'.normalize('NFD')), null, 'NFD phải bị bắt');
});

test('mục chặn bị bắt theo cả hai chiều', () => {
    const b = { syllables: new Set(['xấu']), sequences: new Set(['đỏ đen']) };
    assert.equal(blockedPart(['đen', 'đỏ'], b), 'đỏ đen');
    assert.equal(blockedPart(['màu', 'đỏ', 'đen'], b), 'đỏ đen');
    assert.equal(blockedPart(['xấu', 'xa'], b), 'xấu');
    assert.equal(blockedPart(['màu', 'đỏ'], b), null);
    const cells = ['đen', 'đỏ', ...Array(14).fill('a')];
    assert.deepEqual(findBlocked(cells, b), ['đen đỏ', 'đỏ đen'].filter((w) => b.sequences.has(w)));
});

test('bàn tạo từ hạt giống là tất định, sạch mục chặn, đủ 12 từ', () => {
    const a = makeBoard(data.rows, '2026-12-21', { block });
    const b = makeBoard(data.rows, '2026-12-21', { block });
    assert.deepEqual(a.cells, b.cells);
    assert.equal(a.cells.length, 16);
    assert.deepEqual(findBlocked(a.cells, block), []);
    const dict = new Set(data.rows.map((x: { tu: string }) => x.tu));
    assert.deepEqual(findWords(a.cells, dict).sort(), [...a.words].sort());
    assert.ok(a.words.length >= MIN_WORDS_PER_BOARD, `bàn ngày chỉ có ${a.words.length} từ`);
});

test('thử tạo bàn theo hạt giống: ít nhất 90% bàn đạt ≥ 12 từ, không bàn nào lọt mục chặn', () => {
    const t = trialBoards(data.rows, block, { n: 200 });
    assert.equal(t.blocked, 0);
    assert.ok(t.rate >= 0.9, `chỉ ${(100 * t.rate).toFixed(1)}% bàn đạt`);
});

test('chủ đề bàn: đủ mọi chủ đề từ, "Tính cách tốt" gộp với "Cảm xúc tốt" và không đứng riêng', () => {
    assert.deepEqual(Object.values(BOARD_TOPICS).flatMap((t) => t.topics).sort(), Object.keys(TOPICS).sort());
    assert.ok(!('tinh-cach' in BOARD_TOPICS));
    assert.deepEqual(BOARD_TOPICS['cam-xuc'].topics, ['cam-xuc', 'tinh-cach']);
    assert.throws(() => makeBoard(data.rows, 'x', { topic: 'tinh-cach', block }), /không phải chủ đề bàn/);
    const t = trialBoards(data.rows, block, { n: 30, topic: 'cam-xuc' });
    assert.equal(t.blocked, 0);
    assert.ok(t.rate >= 0.9, `chỉ ${(100 * t.rate).toFixed(1)}% bàn đạt`);
});

test('tiếng và cụm chủ dự án chốt chặn ngày 25/12/2026 có trong danh sách chặn', () => {
    for (const s of ['mày', 'cúng', 'bói', 'đâm', 'cút', 'lính']) assert.ok(block.syllables.has(s), s);
    const cum = [
        'tử hình', 'tử thi', 'tử trận', 'tử sĩ', 'mê gái', 'tán gái', 'cua gái', 'đại pháo', 'pháo kích', 'ông tiên', 'cô hồn', 'cầu hồn',
        'cờ vàng', 'bò đỏ', 'ba que', 'thắt cổ', 'cặp bồ', 'tiểu tam', 'ngoại tình', 'sinh dục', 'tổ tôm', 'tam cúc', 'xì tố',
    ];
    for (const c of cum) assert.ok(block.sequences.has(c), c);
});
