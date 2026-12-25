import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'g9k-sudoku',
    text: {
        vi: {
            title: 'Sudoku 4 mức',
            summary: 'Sudoku 4 mức là game điền số từ 1 đến 9 sao cho không hàng, cột hay khối 3×3 nào có số trùng. Có ghi chú, hoàn tác và gợi ý.',
            body: `Sudoku 4 mức là game suy luận với con số. Lưới có 81 ô, một phần đã điền sẵn, và bạn điền nốt các ô còn lại. Mỗi hàng, mỗi cột và mỗi khối 3×3 phải có đủ các số từ 1 đến 9, không số nào lặp lại.

## Cách chơi

Chọn mức rồi bấm "Bắt đầu". Mức Dễ cho sẵn 62 số, Vừa 53, Khó 44 và Rất khó 35.

| Việc cần làm | Máy tính | Điện thoại |
| --- | --- | --- |
| Chọn ô | Phím mũi tên hoặc bấm chuột | Chạm vào ô |
| Điền số | Phím 1 tới 9 | Hàng số bên dưới |
| Xoá | Backspace hoặc 0 | Nút "Xoá" |
| Bật, tắt ghi chú | N | Nút "Ghi chú" |
| Hoàn tác | Ctrl + Z | Nút "Hoàn tác" |

Số sai hiện màu đỏ ngay. Kết quả là thời gian bạn giải, càng ngắn càng tốt.

## Mẹo cho người mới

- **Tìm ô chỉ còn một khả năng.** Nhìn hàng, cột và khối của một ô: nếu đã thấy tám số khác nhau, ô đó là số thứ chín. Ngay cả mức Rất khó thường cũng có vài ô như vậy lúc mở đầu.
- **Chạm vào một số để thấy các số giống nó.** Chúng cùng sáng lên, bạn dễ nhận ra khối nào còn thiếu số ấy.
- **Xem số nhỏ trên phím.** Nó cho biết số đó còn thiếu mấy ô. Còn 1 thì tìm rất nhanh.
- **Gợi ý khi thật sự bí.** Mỗi lần gợi ý, game điền đúng một ô và cộng 30 giây vào thời gian. "Hoàn tác" không lấy lại 30 giây này.

## Dành cho ai

Bạn nhỏ biết các số từ 1 đến 9 có thể thử mức Dễ. Người lớn thích yên tĩnh suy nghĩ sẽ hợp với mức Khó và Rất khó. Sudoku không cần tính toán, chỉ cần so và loại trừ.

## Câu hỏi thường gặp

**Điền sai có bị phạt giờ không?** Không. Game đếm số lỗi để bạn biết, còn kết quả chỉ tính thời gian.

**Có phải đoán không?** Không. Mỗi đề có đúng một lời giải, nên luôn suy luận ra được.
`,
            infobox: { 'Chế độ': '1 người', 'Số màn': '4 mức, mỗi ván một đề', 'Điểm': 'Thời gian giải, càng ngắn càng tốt' },
        },
        en: {
            title: 'Sudoku: 4 Levels',
            summary: 'Sudoku: 4 Levels is a number logic puzzle: fill in 1 to 9 with no repeats in any row, column or 3×3 box. Notes, undo and hints included.',
            body: `Sudoku: 4 Levels is a logic puzzle with numbers. The grid has 81 squares, some already filled in, and you complete the rest. Every row, column and 3×3 box must hold all the numbers from 1 to 9, with no repeats.

## How to play

Choose a level and press "Start". Easy gives you 62 numbers, Medium 53, Hard 44 and Very hard 35.

| What to do | Computer | Phone |
| --- | --- | --- |
| Pick a square | Arrow keys or click | Tap the square |
| Enter a number | Keys 1 to 9 | The number keys below |
| Erase | Backspace or 0 | "Erase" button |
| Notes on or off | N | "Notes" button |
| Undo | Ctrl + Z | "Undo" button |

A wrong number turns red straight away. Your result is your solving time, and shorter is better.

## Tips for new players

- **Look for squares with only one option.** Check a square's row, column and box: if you can see eight different numbers, the ninth goes there. Even Very hard usually opens with a few of these.
- **Tap a number to light up its twins.** You will quickly see which boxes still lack it.
- **Read the small figure on each key.** It tells you how many of that number are missing. When it says 1, the last one is quick to find.
- **Save hints for when you are truly stuck.** Each one fills a square correctly and adds 30 seconds to your time. "Undo" does not take those seconds back.

## Who is it for?

Children who know the numbers 1 to 9 can try Easy. Adults who enjoy a quiet think will like Hard and Very hard. Sudoku needs no arithmetic, only comparing and ruling out.

## Common questions

**Do mistakes add time?** No. The game counts them for you to see, but the result is only your time.

**Do I ever have to guess?** No. Every puzzle has exactly one solution, so it can always be worked out.
`,
            infobox: { Modes: '1 player', Stages: '4 levels, a puzzle per round', Score: 'Solving time, shorter is better' },
        },
    },
    gameIds: ['g9k-sudoku'],
    newsSlugs: ['sudoku-guide'],
    related: ['games/g9k-minesweeper', 'games/g9k-grid-reveal'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
