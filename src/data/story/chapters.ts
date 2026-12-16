/**
 * Storyline, Vòng 1 (design v5 T1; docs/nghiep-vu/16-mach-truyen.md).
 *
 * Chíp, the navigator robot of Trạm 9K, finds pieces of its memory as the
 * group's planet grows. Chapter n opens at planet level n. Each chapter is a
 * few short lines (under a minute to read), told by Chíp, then a closing line
 * that leads back to a game.
 *
 * Canon (Doc 11 §5.4): nobody dies; the Fog of Forgetting is boredom, never a
 * person or a side; no real religion, faith or country; no money, no prizes;
 * Chíp never blames anyone for taking a break. Each planet's culture is made
 * by its own group: the story only offers ideas.
 *
 * Text is Vietnamese; titleEn/summaryEn are shown to the other 11 languages.
 * `{group}` is replaced with the group's name (members only see it).
 */

export interface StoryChapter {
    /** 1, 2, 3 … in reading order. */
    n: number;
    /** Planet level that opens the chapter. */
    level: number;
    /** The arc the chapter belongs to, e.g. "Khúc 1 · Ánh sáng đầu tiên". */
    arc: string;
    arcEn: string;
    title: string;
    titleEn: string;
    summaryEn: string;
    /** What Chíp says, one paragraph each. */
    lines: readonly string[];
    /** The last line, leading to today's game. */
    closing: string;
}

export const STORY_ARC = { vi: 'Vòng 1 · Chíp tìm ký ức', en: 'Round 1 · Chíp’s lost memories' } as const;

export const STORY_CHAPTERS: readonly StoryChapter[] = [
    {
        n: 1,
        level: 1,
        arc: 'Khúc 1 · Ánh sáng đầu tiên',
        arcEn: 'Part 1 · The first light',
        title: 'Chíp thức dậy',
        titleEn: 'Chíp wakes up',
        summaryEn: 'At Trạm 9K, the navigator robot Chíp wakes up with its memory in pieces and spots a brand-new planet: yours.',
        lines: [
            'Bíp… bíp! Chào {group}! Mình là Chíp, robot hoa tiêu của Trạm 9K.',
            'Mình vừa ngủ một giấc thật dài. Lúc tỉnh dậy, ký ức của mình vỡ thành 9 mảnh nhỏ, bay tứ tung khắp vũ trụ 9K. Ngoài kia còn có Màn Sương Quên: nó không đáng sợ đâu, nó chỉ là sự chán, và chỗ nào lâu không có tiếng cười thì màu sắc nhạt dần.',
            'Nhưng nhìn kìa: một hành tinh mới vừa sáng lên trên bản đồ. Là hành tinh của các bạn đó!',
        ],
        closing: 'Mỗi ván game các bạn chơi cùng nhau là một chút ánh sáng. Mình đi tìm ký ức cùng các bạn nhé?',
    },
    {
        n: 2,
        level: 2,
        arc: 'Khúc 1 · Ánh sáng đầu tiên',
        arcEn: 'Part 1 · The first light',
        title: 'Ngọn đèn đầu tiên',
        titleEn: 'The first lamp',
        summaryEn: 'The planet’s glow reaches Trạm 9K and Chíp remembers its first memory: lighting the very first lamp, together with friends.',
        lines: [
            '{group} ơi, hành tinh của các bạn vừa lên cấp 2! Ánh sáng từ đó bay tới tận Trạm 9K.',
            'Và… ơ kìa, mình nhớ ra một mảnh ký ức! Ngày xưa, mình từng thắp ngọn đèn đầu tiên ở Trạm 9K. Một mình mình thì đèn cứ chập chờn. Phải đến khi có thêm mấy người bạn cùng thổi, cùng che gió, đèn mới sáng hẳn.',
            'Hoá ra ánh sáng mạnh nhất là ánh sáng làm cùng nhau.',
        ],
        closing: 'Mảnh ký ức số 1: tìm thấy! Hôm nay mình cùng chơi một ván cho đèn sáng thêm nhé.',
    },
    {
        n: 3,
        level: 3,
        arc: 'Khúc 1 · Ánh sáng đầu tiên',
        arcEn: 'Part 1 · The first light',
        title: 'Tấm bản đồ biết hát',
        titleEn: 'The singing map',
        summaryEn: 'Chíp finds a map that hums a little tune for every planet it has heard laughing, and {group} now has its own note.',
        lines: [
            'Cấp 3 rồi! Lúc dọn kho ở Trạm 9K, mình tìm thấy một tấm bản đồ cũ. Lạ lắm: mỗi khi có một hành tinh vui vẻ, bản đồ lại ngân lên một nốt nhạc.',
            'Mình áp tai vào nghe thử. Tinh… tang… tình! Có một nốt mới toanh, nghe là biết của {group}: hơi nhanh, hơi nghịch, giống tiếng cười khi ai đó vừa phá kỷ lục.',
            'Mỗi hành tinh một nốt, chẳng nốt nào giống nốt nào. Ghép lại thành bài hát của cả vũ trụ.',
        ],
        closing: 'Mảnh ký ức số 2: tìm thấy! Thử chơi game hôm nay xem nốt của nhóm mình vang đến đâu.',
    },
    {
        n: 4,
        level: 4,
        arc: 'Khúc 2 · Màn Sương Quên',
        arcEn: 'Part 2 · The Fog of Forgetting',
        title: 'Cơn mưa tiếng cười',
        titleEn: 'A shower of laughter',
        summaryEn: 'Chíp learns that the Fog of Forgetting is only boredom: it thins when friends laugh together, and when everyone gets a good night’s rest.',
        lines: [
            'Cấp 4! Hôm qua Màn Sương Quên trôi ngang qua hành tinh của các bạn. Mình hơi lo. Nhưng rồi có ai đó trong {group} cười to quá, sương tan ra như kẹo bông gặp mưa.',
            'Mình ghi vào sổ: sương không sợ ai mạnh, nó chỉ sợ những người vui cùng nhau.',
            'À, còn một điều nữa: nghỉ ngơi đúng lúc cũng làm sương mỏng đi. Hành tinh được ngủ đủ giấc thì sáng hôm sau mọc thêm hoa.',
        ],
        closing: 'Mảnh ký ức số 3: tìm thấy! Chơi một ván cho vui, rồi nghỉ cho khoẻ nhé.',
    },
    {
        n: 5,
        level: 5,
        arc: 'Khúc 2 · Màn Sương Quên',
        arcEn: 'Part 2 · The Fog of Forgetting',
        title: 'Ngày hội của riêng mình',
        titleEn: 'A festival of your own',
        summaryEn: 'Chíp notices every planet invents its own customs and festival days, and asks {group} what theirs will be.',
        lines: [
            'Cấp 5! Mình vừa bay một vòng quanh vũ trụ 9K và phát hiện một điều thú vị: hành tinh nào cũng có phong tục riêng do chính cư dân nghĩ ra.',
            'Có hành tinh chào nhau bằng cách nhảy hai cái. Có hành tinh mở hội mỗi khi ai đó giữ chuỗi bảy ngày. Có nơi lại thích ngồi yên ngắm sao, chẳng làm gì cả.',
            'Thế còn {group}? Ngày hội của hành tinh các bạn là ngày nào? Câu chào của các bạn là gì? Mình không chọn hộ đâu, đó là việc của các bạn!',
        ],
        closing: 'Mảnh ký ức số 4: tìm thấy! Có khi ván game hôm nay sẽ thành phong tục đầu tiên của nhóm.',
    },
    {
        n: 6,
        level: 6,
        arc: 'Khúc 3 · Tín hiệu từ xa',
        arcEn: 'Part 3 · A signal from afar',
        title: 'Lá thư từ rìa bản đồ',
        titleEn: 'A letter from the edge of the map',
        summaryEn: 'A blinking signal arrives from the edge of the map: another planet is waving back. The universe is bigger, and friendlier, than Chíp remembered.',
        lines: [
            'Cấp 6! Đêm qua máy thu của Trạm 9K kêu tít tít liên hồi. Có một tín hiệu nhấp nháy từ rìa bản đồ, nơi sương còn dày.',
            'Mình giải mã mất cả đêm. Nội dung chỉ có ba chữ: "Chào, có ai không?". Vậy là ngoài kia còn những hành tinh khác cũng đang thắp đèn, cũng đang tìm bạn.',
            'Mình đã gửi lại lời chào từ {group}. Hy vọng họ nghe thấy nốt nhạc của các bạn.',
        ],
        closing: 'Mảnh ký ức số 5: tìm thấy! Chơi thêm một ván để tín hiệu của nhóm bay xa hơn nào.',
    },
    {
        n: 7,
        level: 7,
        arc: 'Khúc 3 · Tín hiệu từ xa',
        arcEn: 'Part 3 · A signal from afar',
        title: 'Chíp nhớ ra mình là ai',
        titleEn: 'Chíp remembers why',
        summaryEn: 'With five memories back, Chíp finally understands why it was built: so that people play together. Four pieces are still out there.',
        lines: [
            'Cấp 7! Năm mảnh ký ức đã về, và chúng tự ghép lại thành một câu trả lời mình tìm mãi.',
            'Mình được làm ra không phải để thắng, cũng không phải để đếm điểm. Mình được làm ra để dẫn đường cho mọi người tìm thấy nhau, chơi cùng nhau, rồi cùng cười.',
            'Cảm ơn {group} đã cho mình nhớ lại điều quan trọng nhất. Vẫn còn bốn mảnh nữa đang trôi đâu đó trong sương. Mình có linh cảm chúng sẽ kể về nơi Màn Sương bắt đầu…',
        ],
        closing: 'Hẹn các bạn ở chương sau! Giờ thì chơi game hôm nay đã.',
    },
];
