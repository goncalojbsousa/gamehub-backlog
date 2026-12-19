import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { CHIP_NAME_WRONG, wrongChipNames } from '../../tools/i18n/chip-name.mjs';

// Tên linh vật là "Chip" ở cả 12 ngôn ngữ: không dấu, không dịch, không phiên âm
// (docs/quy-tac/01-san-pham.md, luật P12; chủ dự án 19/12/2026).

const ROOTS = ['src', 'public/g'];
const EXT = /\.(?:ts|tsx|js|mjs|cjs|json|html|css|md|svg)$/;

/**
 * Ngoại lệ, mỗi cái có lý do. Khớp theo tệp và đoạn chữ trên dòng.
 * Chữ người dùng gõ có thể còn "chíp": regex khớp cả hai cách viết `ch[ií]p`, không chứa
 * "chíp" liền nhau nên không cần ngoại lệ. "चिपकाएँ" (tiếng Hindi: dán) đã được regex
 * trong tools/i18n/chip-name.mjs bỏ qua.
 */
const ALLOW: { file: string; text: string; why: string }[] = [];

function walk(dir: string, out: string[] = []): string[] {
    for (const name of readdirSync(dir)) {
        const p = path.join(dir, name);
        if (statSync(p).isDirectory()) walk(p, out);
        else if (EXT.test(name)) out.push(p);
    }
    return out;
}

test('src/ and public/g/ call the mascot "Chip", never "Chíp" or a transliteration', () => {
    const bad: string[] = [];
    for (const file of ROOTS.flatMap((r) => walk(r))) {
        readFileSync(file, 'utf8')
            .split('\n')
            .forEach((line, i) => {
                const wrong = wrongChipNames(line);
                if (!wrong.length) return;
                if (ALLOW.some((a) => a.file === file && line.includes(a.text))) return;
                bad.push(`${file}:${i + 1} ${wrong.join(', ')}: ${line.trim().slice(0, 120)}`);
            });
    }
    assert.deepEqual(bad, [], `viết "Chip" (docs/quy-tac/01-san-pham.md P12):\n${bad.join('\n')}`);
});

test('the guard catches every old spelling and leaves other words alone', () => {
    const caught = ['Hỏi Chíp', 'CHÍP', 'chíp', '奇普的故事', 'チップに聞く', '칩에게 묻기', 'Спросить Чипа', 'Чип', 'चिप की कहानी', 'اسأل تشيب'];
    for (const t of caught) assert.ok(wrongChipNames(t).length, t);
    const fine = ['Hỏi Chip', 'CHIP', 'ChipFox', 'Chipに聞く', 'Chip에게 묻기', 'Спросить Chip', 'Chip की कहानी', 'اسأل Chip', 'लिंक चिपकाएँ', 'ch[ií]p là người', 'чипсы'];
    for (const t of fine) assert.deepEqual(wrongChipNames(t), [], t);
    assert.equal(CHIP_NAME_WRONG.length, 7);
});

// Chip là chú cáo hoa tiêu (ChipFox), không phải máy (chủ dự án 19/12/2026, docs/nghiep-vu/41).
const ROBOT = /robot|robô|ロボット|机器人|機器人|로봇|робот|रोबोट|روبوت/iu;

test('no line in src/, public/g/ or the translation batches calls Chip a robot', () => {
    const bad: string[] = [];
    for (const file of [...ROOTS, 'tools/i18n/batches'].flatMap((r) => walk(r))) {
        readFileSync(file, 'utf8')
            .split('\n')
            .forEach((line, i) => {
                if (/\bChip\b/.test(line) && ROBOT.test(line)) bad.push(`${file}:${i + 1}: ${line.trim().slice(0, 120)}`);
            });
    }
    assert.deepEqual(bad, [], `Chip là chú cáo hoa tiêu, không phải robot:\n${bad.join('\n')}`);
});
