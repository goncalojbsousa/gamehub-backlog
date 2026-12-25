import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'g9k-minesweeper',
    text: {
        vi: {
            title: 'Dò mìn',
            summary: 'Dò mìn là game suy luận: đọc các con số để biết ô nào có mìn, rồi mở hết những ô còn lại càng nhanh càng tốt.',
            body: `Dò mìn là game suy luận trên một bàn ô vuông. Dưới một số ô có mìn, và các con số cho bạn biết mìn nằm gần đâu. Bạn thắng khi mở hết mọi ô không có mìn.

## Cách chơi

Chọn mức "Dễ" (10 mìn), "Vừa" (25 mìn) hoặc "Khó" (45 mìn). Ô đầu tiên bạn mở luôn an toàn. Sau đó, mỗi con số là số mìn trong các ô chạm vào nó, kể cả ô chéo.

| Việc cần làm | Máy tính | Điện thoại |
| --- | --- | --- |
| Mở ô | Bấm chuột trái, hoặc phím mũi tên rồi phím cách | Chạm |
| Cắm cờ | Bấm chuột phải, hoặc phím F | Nhấn giữ, hoặc đổi nút sang "Cắm cờ" rồi chạm |
| Mở nhanh quanh một số | Bấm vào số đã đủ cờ | Chạm vào số đã đủ cờ |

Trúng mìn là hết ván và ván đó không có điểm.

## Mẹo cho người mới

- **So số với số ô còn đóng.** Số 2 mà quanh nó chỉ còn đúng hai ô đóng thì cả hai đều có mìn.
- **Đủ cờ rồi thì mở nốt.** Khi một số đã có đủ cờ, mọi ô khác quanh nó đều an toàn. Bạn chỉ cần chạm vào chính số đó.
- **Đọc hai số cạnh nhau.** Nếu số 2 chỉ có thêm đúng một ô đóng so với số 1 bên cạnh, ô thêm ra đó có mìn.
- **Cờ là để nhớ, không phải để thắng.** Ván kết thúc khi bạn mở hết ô an toàn, dù còn mìn chưa cắm cờ.
- **Soát cờ trước khi mở nhanh.** Một lá cờ cắm nhầm có thể làm cú mở nhanh trúng mìn.

## Dành cho ai

Game hợp với người thích ngồi nghĩ từng bước. Bạn mới nên chơi mức "Dễ", bàn 9×9, cho tới khi quen đọc số. Mức "Khó" hợp với người lớn muốn một bài toán dài hơn.

## Câu hỏi thường gặp

**Có phải ván nào cũng suy luận ra hết không?** Không. Mìn được xếp ngẫu nhiên, nên có ván bạn phải đoán một ô. Hãy tìm hết chỗ chắc chắn trước khi đoán.

**Điểm tính thế nào?** Điểm là thời gian giải xong, càng ngắn càng tốt. Mỗi mức có số mìn khác nhau, nên hãy so với chính mình ở cùng một mức.
`,
            infobox: { 'Chế độ': '1 người', 'Mức chơi': 'Dễ, Vừa, Khó', 'Điểm': 'Thời gian giải xong, càng ngắn càng tốt' },
        },
        en: {
            title: 'Minesweeper',
            summary: 'Minesweeper is a logic game: read the numbers to work out where the mines are, then open every other square as fast as you can.',
            body: `Minesweeper is a logic game on a board of squares. Some squares hide a mine, and the numbers tell you how close the mines are. You win when every square without a mine is open.

## How to play

Pick "Easy" (10 mines), "Medium" (25 mines) or "Hard" (45 mines). The first square you open is always safe. After that, each number counts the mines in the squares touching it, diagonals included.

| What to do | Computer | Phone |
| --- | --- | --- |
| Open a square | Left-click, or arrow keys then Space | Tap |
| Plant a flag | Right-click, or the F key | Press and hold, or switch the button to "Flag" and tap |
| Open around a number | Click a number that has all its flags | Tap a number that has all its flags |

Hitting a mine ends the round, and that round has no score.

## Tips for new players

- **Compare the number with the closed squares.** If a 2 has only two closed squares around it, both hide a mine.
- **Enough flags? Open the rest.** Once a number has all its flags, every other square around it is safe. Just tap the number itself.
- **Read two numbers side by side.** If a 2 touches just one more closed square than the 1 next to it, that extra square is a mine.
- **Flags help you remember, they do not win the game.** The round ends when the safe squares are open, even if some mines have no flag.
- **Check your flags before a quick open.** One flag in the wrong place can turn that tap into a hit.

## Who is it for?

Anyone who likes to think one step at a time. New players should stay on "Easy", a 9×9 board, until the numbers feel familiar. "Hard" suits grown-ups who want a longer puzzle.

## Common questions

**Can every board be solved by logic alone?** No. The mines are placed at random, so now and then you have to guess a square. Use up every sure move first.

**How is the score counted?** Your score is your finishing time, and shorter is better. Each level has a different number of mines, so compare yourself on the same level.
`,
            infobox: { Mode: '1 player', Levels: 'Easy, Medium, Hard', Score: 'Finishing time, shorter is better' },
        },
    },
    gameIds: ['g9k-do-min'],
    newsSlugs: ['minesweeper-guide'],
    related: ['games/explainable-minesweeper', 'games/g9k-sudoku', 'games/g9k-grid-reveal'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
