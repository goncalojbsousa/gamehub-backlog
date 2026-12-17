/**
 * J4 · What Chíp may say about the journey (docs/nghiep-vu/23-hanh-trinh-he-mat-troi.md
 * mục 10): only about stages the ship has opened, never made-up numbers. Pure and safe
 * on the client, for the chatbot and any page where Chíp talks.
 *
 * Every line is one or two short sentences (at most 20 words each), checked against NASA
 * facts listed in tài liệu 23 mục 6–7. Add a stage's lines in the same release as the stage.
 */

import { STAGES, type StageId } from '@/src/lib/journey/stages';

export const CHIP_LINES: Readonly<Partial<Record<StageId, readonly string[]>>> = {
    earth: [
        'Nắng làm nóng đất và biển không đều. Thế là gió thổi!',
        'Mây nặng nước quá rồi! Mưa rơi xuống rừng, rồi chảy thành sông.',
        'Trái Đất tự quay một vòng là hết một ngày đêm.',
        'Trục Trái Đất nghiêng khoảng 23,44 độ. Nhờ vậy mới có các mùa.',
        'Không khí có khoảng 78% nitơ và 21% ôxy.',
        'Cây lấy khí CO₂ và nhả ra ôxy cho chúng ta thở.',
    ],
    moon: [
        'Mặt Trăng luôn quay một mặt về phía Trái Đất.',
        'Trên Mặt Trăng, trọng lực chỉ khoảng một phần sáu Trái Đất.',
        'Không có khí quyển che chắn, nên hố va chạm còn nguyên rất lâu.',
        'Sức hút của Mặt Trăng kéo nước biển, làm thuỷ triều lên xuống.',
    ],
};

/**
 * Lines Chíp may use for a ship with `done` completed stages: the stages it has opened
 * (done + 1 at most) and whose content is out. Nothing about stages ahead.
 */
export function chipLinesFor(done: number): { stage: StageId; lines: readonly string[] }[] {
    const reached = Math.max(1, Math.floor(done) + 1);
    return STAGES.filter((s) => s.n <= reached && s.released && CHIP_LINES[s.id]?.length).map((s) => ({ stage: s.id, lines: CHIP_LINES[s.id]! }));
}
