import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'g9k-chess-3d',
    text: {
        vi: {
            title: 'Cờ vua 3D',
            summary: 'Cờ vua 3D là game cờ vua với quân đá dưới trời sao: đấu máy ba mức hoặc hai người chung máy, có thêm bàn 2D cho dễ nhìn.',
            body: `Cờ vua 3D là game cờ vua đúng luật, với quân cờ bằng đá đặt dưới trời sao. Bạn xoay được bàn để ngắm từ nhiều phía, và quân bị ăn vỡ ra thành những mảnh đá nhỏ. Đích đến là chiếu hết vua của bên kia.

## Cách chơi

Chọn "Dễ", "Vừa" hoặc "Khó" rồi bấm "Bắt đầu". Bạn cầm quân trắng và đi trước.

| Việc cần làm | Máy tính | Điện thoại |
| --- | --- | --- |
| Chọn quân, chọn ô | Bấm chuột, hoặc phím mũi tên và Enter | Chạm |
| Xoay bàn | Kéo chuột | Kéo ngón tay |
| Đổi kiểu bàn | Nút "Bàn 2D" | Nút "Bàn 2D" |

Khi bạn chọn một quân, những ô đi được sẽ có chấm xanh. Chưa nhớ hết cách đi của từng quân thì cứ nhìn chấm mà chơi.

Thắng mức Dễ được 1.000 điểm, Vừa 2.000 và Khó 3.000, cộng 15 điểm cho mỗi nước dưới 80. Hoà được một phần năm số điểm của mức.

## Mẹo cho người mới

- **Trước mỗi nước, tìm quân đen không ai giữ.** Ở mức Dễ, máy hay để hở quân. Trong 25 ván máy thử, cứ khoảng bốn lượt lại có một lượt ăn được quân mà không mất gì.
- **Hơn quân rồi thì chừa đường cho vua đen, trừ khi chiếu hết.** Vua đen không bị chiếu mà bên đen hết nước đi thì ván hoà, dù bạn còn cả hậu.
- **Đừng đi qua đi lại mãi.** Một thế cờ lặp lại ba lần là hoà.
- **Khó nhìn quân thì bấm "Bàn 2D".** Bàn nhìn thẳng từ trên xuống, đổi được ngay giữa ván.

## Dành cho ai

Người mới học cờ có chấm chỉ đường và mức Dễ để làm quen. Người đã biết chơi có mức Khó. Muốn leo dần qua nhiều đối thủ, bạn thử Cờ vua Thang Đấu.

## Câu hỏi thường gặp

**Hai người chơi chung máy được không?** Được. Chọn "2 người cùng máy". Ngồi cạnh nhau thì bàn tự xoay về phía người sắp đi, không thích thì tắt "Tự xoay".

**Đi nhầm có lấy lại được không?** Không, game này không có nút đi lại. Cờ vua Thang Đấu thì có.
`,
            infobox: { 'Chế độ': 'Đấu máy 3 mức, hoặc 2 người cùng máy', 'Một lượt': 'Một ván cờ, không tính giờ', 'Điểm': 'Theo mức và số nước, càng ít nước càng cao' },
        },
        en: {
            title: 'Chess 3D',
            summary: 'Chess 3D is a chess game with stone pieces under the stars: play the computer at three levels or a friend on one device, in 3D or 2D.',
            body: `Chess 3D is a chess game with full rules and stone pieces set out under a starry sky. You can turn the board to look from many sides, and captured pieces break into small chips. The goal is to checkmate the other king.

## How to play

Choose "Easy", "Medium" or "Hard" and press "Start". You play White and move first.

| What to do | Computer | Phone |
| --- | --- | --- |
| Pick a piece and a square | Click, or arrow keys and Enter | Tap |
| Turn the board | Drag with the mouse | Drag with a finger |
| Change the board | "2D board" button | "2D board" button |

When you pick a piece, green dots mark the squares it can reach. If you have not learned every piece's move yet, just follow the dots.

A win is worth 1,000 points on Easy, 2,000 on Medium and 3,000 on Hard, plus 15 for every move under 80. A draw earns a fifth of the level's points.

## Tips for new players

- **Before each move, look for an unguarded black piece.** On Easy the computer often leaves one hanging. In 25 test games, there was a free piece to take on about one turn in four.
- **When you are ahead, leave the black king a move unless it is mate.** If Black is not in check but has no legal move, the game is a draw, even if you still have your queen.
- **Do not shuffle back and forth.** The same position three times is a draw.
- **If the pieces are hard to tell apart, press "2D board".** You look straight down, and you can switch in the middle of a game.

## Who is it for?

Beginners have the dots and the Easy level to start with. Experienced players can take on Hard. If you would rather climb through a series of opponents, try Chess Ladder.

## Common questions

**Can two people play on one device?** Yes, choose "2 players, 1 device". Side by side, the board turns to whoever moves next; switch "Auto-turn" off if you prefer it still.

**Can I take back a move?** No, this game has no undo button. Chess Ladder does.
`,
            infobox: { Modes: 'Computer at 3 levels, or 2 players on one device', 'One round': 'One chess game, no clock', Score: 'By level and moves, fewer moves score more' },
        },
    },
    gameIds: ['g9k-co-vua-3d'],
    newsSlugs: ['chess-3d-guide'],
    related: ['games/g9k-chess-ladder', 'games/g9k-gomoku'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
