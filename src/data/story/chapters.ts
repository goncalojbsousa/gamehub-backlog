/**
 * Storyline, Mùa 1 · Hệ Mặt Trời (docs/nghiep-vu/23-hanh-trinh-he-mat-troi.md mục 10;
 * J4, màn H6). Replaces Vòng 1 "Chip tìm 9 mảnh ký ức" and "Màn Sương Quên" of
 * docs/nghiep-vu/16-mach-truyen.md T1.
 *
 * Chip (brand name ChipFox) is the navigator fox of every ship and draws "tấm bản đồ sống" of the universe
 * with the players. One chapter per stage, opened when the group's ship reaches that
 * stage; at most 150 words, every sentence of Chip at most 20 words, true to NASA facts
 * (no made-up numbers), told by Chip, then a closing line that leads back to a game.
 *
 * Chapter codes are new (stage n → chapter 10 + n), so a read mark of an old Vòng 1
 * chapter never marks a new chapter read. Codes stay within 1..99 (StoryChapterRead check).
 *
 * Canon: nobody dies; no real religion, faith or country; no money, no prizes; Chip never
 * blames anyone for taking a break. Text is Vietnamese; titleEn/summaryEn are shown to the
 * other 11 languages. `{group}` is replaced with the group's name (members only see it).
 */

export interface StoryChapter {
    /** Chapter code: 10 + stage. Also the address /friends/[id]/story/[n]. */
    n: number;
    /** Journey stage (1..10) that opens the chapter: the ship has reached it. */
    stage: number;
    /** The part the chapter belongs to, e.g. "Chặng 1 · Trái Đất". */
    arc: string;
    arcEn: string;
    title: string;
    titleEn: string;
    summaryEn: string;
    /** What Chip says, one paragraph each. */
    lines: readonly string[];
    /** The last line, leading to today's game. */
    closing: string;
}

export const STORY_ARC = { vi: 'Mùa 1 · Hệ Mặt Trời', en: 'Season 1 · The Solar System' } as const;

/** Chapter code of a stage. */
export const chapterOfStage = (stage: number) => 10 + stage;

export const STORY_CHAPTERS: readonly StoryChapter[] = [
    {
        n: chapterOfStage(1),
        stage: 1,
        arc: 'Chặng 1 · Trái Đất',
        arcEn: 'Stage 1 · Earth',
        title: 'Con tàu tên Trái Đất',
        titleEn: 'A ship called Earth',
        summaryEn:
            'Chip, the navigator fox of the ship, meets {group}. The first stage is right under our feet: Earth, its wind, rain, forests and villages.',
        lines: [
            'Bíp bíp, bộ đàm của tàu bật rồi! Chào {group}! Mình là Chip, chú cáo hoa tiêu của con tàu này.',
            'Tàu của chúng ta đặc biệt lắm. Nó chính là Trái Đất! Trái Đất tự quay một vòng là hết một ngày đêm.',
            'Mình với các bạn sẽ cùng vẽ tấm bản đồ sống của vũ trụ. Chặng đầu ở ngay dưới chân: gió, mây, mưa, rừng và làng.',
            'Nắng sưởi ấm đất và biển không đều nhau, thế là gió thổi. Các bạn mở thứ gì, mình kể thứ đó chạy ra sao.',
        ],
        closing: 'Mỗi ván game là thêm năng lượng cho tàu. Mình xuất phát nhé?',
    },
    {
        n: chapterOfStage(2),
        stage: 2,
        arc: 'Chặng 2 · Mặt Trăng',
        arcEn: 'Stage 2 · The Moon',
        title: 'Người bạn đồng hành',
        titleEn: 'Our travelling companion',
        summaryEn:
            'A signal blinks from the next stage: the Moon. Chip tells {group} why we always see the same face, why its craters last, and how it pulls the tides.',
        lines: [
            '{group} ơi, nhìn lên kìa! Tín hiệu nhấp nháy từ chặng sau chính là Mặt Trăng.',
            'Mặt Trăng luôn quay một mặt về phía Trái Đất. Vì thế từ dưới này, ta chỉ thấy đúng mặt đó.',
            'Ở đó gần như không có không khí, nên hố va chạm còn nguyên rất lâu. Trọng lực chỉ khoảng một phần sáu Trái Đất.',
            'Sức hút của Mặt Trăng kéo nước biển, làm thuỷ triều lên xuống mỗi ngày.',
        ],
        closing: 'Cùng chơi để tàu bay tới Mặt Trăng nhé. Mình sẽ chỉ các bạn xem tuần trăng!',
    },
];
