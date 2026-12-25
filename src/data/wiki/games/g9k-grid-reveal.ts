import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'g9k-grid-reveal',
    text: {
        vi: {
            title: 'Chip Tranh Ô Số',
            summary: 'Chip Tranh Ô Số là game suy luận: đọc các con số cạnh hàng và cột, tô đúng ô, và một bức tranh con vật hiện ra.',
            body: `Chip Tranh Ô Số là game suy luận trên một lưới ô vuông. Các con số bên lề cho biết phải tô ô nào. Tô đúng hết thì lưới biến thành tranh một con vật.

## Cách chơi

Mỗi số là độ dài một đoạn ô tô liền nhau, theo đúng thứ tự trong hàng hoặc cột. Ví dụ, "1 2" nghĩa là một ô, rồi ít nhất một ô trống, rồi hai ô liền nhau.

| Việc cần làm | Máy tính | Điện thoại |
| --- | --- | --- |
| Tô ô | Bấm chuột trái, hoặc phím cách | Chọn "Tô" rồi chạm hoặc kéo |
| Gạch ✕ ô chắc chắn trống | Bấm chuột phải, hoặc X | Chọn "Gạch" rồi chạm hoặc kéo |
| Gợi ý | H, hoặc nút "Gợi ý" | Nút "Gợi ý" |

Có 31 tranh, từ 5×5 tới 15×15 ô, và mỗi ngày có một "Tranh của ngày". Tranh nào cũng có đúng một lời giải.

## Mẹo cho người mới

- **Tìm số lớn hơn nửa hàng.** Hàng 10 ô có số 6: dù đẩy đoạn ấy sang trái hay sang phải, hai ô giữa vẫn luôn được tô.
- **Gạch thoải mái, tô cẩn thận.** Gạch nhầm không bị phạt. Tô nhầm bị cộng 10 giây và mất một sao.
- **Xong hàng thì nhìn cột.** Khi một hàng đã đủ, game tự gạch các ô còn lại. Những dấu ✕ đó thường là manh mối cho cột.
- **Kéo để tô cả đoạn.** Đường kéo luôn đi thẳng theo hàng hoặc cột bạn bắt đầu, nên không lệch sang bên.

## Dành cho ai

Game hợp với người thích câu đố và con số. Hai tranh đầu chỉ có 5×5 ô. Tranh 15×15 hợp với lúc bạn có nhiều thời gian hơn.

## Câu hỏi thường gặp

**Có khi nào phải đoán không?** Không. Mọi tranh đều giải được từng bước bằng suy luận.

**Dùng gợi ý có mất sao không?** Gợi ý cộng 15 giây chứ không trừ sao. Bạn vẫn được ba sao nếu kịp giờ và không tô nhầm ô nào.
`,
            infobox: { 'Chế độ': '1 người', 'Số màn': '31, thêm tranh của ngày', 'Điểm': 'Cỡ tranh và tốc độ, tô nhầm bị cộng giờ' },
        },
        en: {
            title: 'Chip Grid Reveal',
            summary: 'Chip Grid Reveal is a logic puzzle: read the numbers beside each row and column, fill the right squares and an animal picture appears.',
            body: `Chip Grid Reveal is a logic puzzle on a square grid. The numbers along the edges tell you which cells to fill. Get them all right and the grid turns into a picture of an animal.

## How to play

Each number is the length of a run of filled cells, in the same order as in the row or column. For example, "1 2" means one cell, then at least one empty cell, then two cells together.

| What to do | Computer | Phone |
| --- | --- | --- |
| Fill a cell | Left-click, or Space | Choose "Fill", then tap or drag |
| Cross ✕ a cell that must be empty | Right-click, or X | Choose "Cross", then tap or drag |
| Get a hint | H, or the "Hint" button | "Hint" button |

There are 31 puzzles, from 5×5 to 15×15 cells, and a "Puzzle of the day". Every puzzle has exactly one solution.

## Tips for new players

- **Look for a number bigger than half the row.** Take a row of 10 with a 6: push the run left or right, and the two middle cells are filled either way.
- **Cross freely, fill carefully.** A wrong cross costs nothing. A wrong fill adds 10 seconds and loses a star.
- **Finished a row? Look at the columns.** When a row is complete, the game crosses out the rest of it. Those ✕ marks are often clues for the columns.
- **Drag to fill a whole run.** The drag always stays in the row or column where you started, so it cannot slip sideways.

## Who is it for?

Anyone who likes puzzles and numbers. The first two pictures are only 5×5. Save the 15×15 ones for when you have more time.

## Common questions

**Will I ever have to guess?** No. Every puzzle can be solved step by step with logic.

**Does a hint cost a star?** A hint adds 15 seconds but takes no star away. You can still get all three if you are in time and never fill a wrong cell.
`,
            infobox: { Mode: '1 player', Levels: '31, plus a puzzle of the day', Score: 'Puzzle size and speed, wrong cells add time' },
        },
    },
    gameIds: ['g9k-grid-reveal'],
    newsSlugs: ['grid-reveal-guide'],
    related: ['games/g9k-forest-reveal', 'games/g9k-sudoku'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
