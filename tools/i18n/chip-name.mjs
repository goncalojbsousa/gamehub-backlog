/**
 * Bảng thuật ngữ: tên linh vật (docs/quy-tac/01-san-pham.md, luật P12).
 *
 *   Chip: không dịch, không phiên âm, không dấu, ở cả 12 ngôn ngữ. Viết hoa toàn bộ là CHIP.
 *
 * Các cách viết cũ hay phiên âm bị chặn ở tools/i18n/add-keys.mjs (lúc thêm chữ mới) và ở
 * tests/player/chip-name.test.ts (quét src/ và public/g/).
 */
export const CHIP_NAME = 'Chip';

/** Cách viết sai, theo ngôn ngữ hay gặp. Mỗi mục: tên, regex, viết đúng là gì. */
export const CHIP_NAME_WRONG = [
    { name: 'Chíp (có dấu)', re: /ch[íÍ]p/iu, fix: 'Chip / CHIP' },
    { name: 'zh 奇普', re: /奇普/u, fix: 'Chip' },
    { name: 'ja チップ', re: /チップ/u, fix: 'Chip (Chipに, Chipと…)' },
    { name: 'ko 칩', re: /칩/u, fix: 'Chip (Chip이, Chip과, Chip에게…)' },
    { name: 'ru Чип', re: /(?<![\p{L}])Чип/u, fix: 'Chip, không biến cách (у Chip, с Chip)' },
    // "चिपकाएँ" (dán) và các dạng của "चिपकाना" là chữ khác, không phải tên linh vật.
    { name: 'hi चिप', re: /चिप(?!क)/u, fix: 'Chip' },
    { name: 'ar تشيب', re: /تشيب/u, fix: 'Chip' },
];

/** Danh sách cách viết sai mà chuỗi chứa, rỗng khi đúng. */
export function wrongChipNames(text) {
    return CHIP_NAME_WRONG.filter((w) => w.re.test(text)).map((w) => w.name);
}
